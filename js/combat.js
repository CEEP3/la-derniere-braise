// L'expédition à l'écran : déroule les événements du moteur, avec retraite et potion.
import { MONSTRES, TRESORS, GOUFFRE, RUNES, PARCHEMINS, PARCHEMINS_PAR_MISSION } from './donnees.js';
import { decorDonjon, dessinerHeros, dessinerMonstre, lueur } from './dessin.js';
import { avancer, sonnerRetraite, lancerPotion, retraitePossible, pieceDe, parcheminPossible, lancerParchemin, nombreParchemins, descendre, remonter } from './moteur.js';
import { etat as monde } from './monde.js';
import { theatre } from './arenes3d.js';
import { jouer } from './son.js';
import { noterSigne, semis } from './signe.js';

export function jouerExpedition(boite, e, sauver) {
  return new Promise((fini) => {
    const x = e.expedition;
    boite.innerHTML = `<div class="cadre combat"><canvas></canvas><div class="coin g"><button class="b s p" id="x-vite">×1</button></div><div class="coin d"><button class="b s p" id="x-fin">Résultat</button></div><div id="grimoire" hidden></div><div class="cmd"><div id="recit" aria-live="polite"></div><div id="x-choix" hidden></div><div class="trois">
      <button class="b danger" id="x-retraite">Retraite !</button><button class="b" id="x-potion"></button><button class="b magie" id="x-magie"></button></div></div></div>`;
    boite.hidden = false;
    const toile = boite.querySelector('canvas'), c = toile.getContext('2d'), recit = boite.querySelector('#recit');
    const bR = boite.querySelector('#x-retraite'), bP = boite.querySelector('#x-potion'), bV = boite.querySelector('#x-vite'), bF = boite.querySelector('#x-fin'), bM = boite.querySelector('#x-magie'), gri = boite.querySelector('#grimoire'), cadre = boite.querySelector('.cadre');
    let vite = 1, attente = 0.9, avant = 0, t = 0, vivant = true, H = 500, ech = 1, sortie = 0;
    const anim = {}, chiffres = [], eclats = [], arcs = [], eclairs = [], voiles = { noir: 1, rouge: 0 }; let secousse = 0, entree = 0;
    const reel = (id) => e.heros.find((h) => h.id === id);
    const A = (k) => (anim[k] ||= { coup: 0, touche: 0, mort: 0 });
    const corps = x.heros.map((u) => reel(u.id)), nom = (id) => x.heros.find((h) => h.id === id).nom;
    const equipement = (u, h) => ({ arme: u.arme && !u.arme.casse ? pieceDe(e, h.arme) : null, bouclier: u.bouclier && !u.bouclier.casse ? pieceDe(e, h.bouclier) : null, armure: u.armure && !u.armure.casse ? pieceDe(e, h.armure) : null });
    let vue = null, signe = null; const plusTard = [];
    // Les pieds et la hauteur de chacun, sur 360 de large : [x, y, hauteur].
    const placeH = (i) => { if (vue) return vue.placeH(i); const n = x.heros.length; return [n > 2 ? 34 + i * 48 : n > 1 ? 56 + i * 62 : 88, H * 0.72 + (i % 2) * 28, 88]; };
    const placeM = (i, n = x.monstres.length) => (vue ? vue.placeM(i) : [n > 2 ? 212 + i * 54 : n > 1 ? 236 + i * 74 : 264, H * 0.72 + (i % 2) * 26, 88]);
    const semer = ([px, py, h], coul, n, v = 130) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, u = v * (0.3 + Math.random()); eclats.push({ x: px, y: py - h * 0.55, vx: Math.cos(a) * u, vy: Math.sin(a) * u - 50, t: 0, d: 0.35 + Math.random() * 0.4, coul, r: 1.4 + Math.random() * 2 }); } };
    const gerbeH = (i, coul, n, v = 130) => (vue ? vue.gerbeH(i, coul, n, v / 45) : semer(placeH(i), coul, n, v)), gerbeM = (i, coul, n, v = 130) => (vue ? vue.gerbeM(i, coul, n, v / 45) : semer(placeM(i), coul, n, v));
    const taille = () => { const r = toile.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); toile.width = r.width * d; toile.height = r.height * d; ech = toile.width / 360; H = toile.height / ech; };
    taille(); addEventListener('resize', taille);
    const dire = (s) => { const d = document.createElement('div'); d.textContent = s; recit.append(d); while (recit.children.length > 3) recit.firstChild.remove(); };
    const chiffre = (txt, [px, py, h], coul, gros = 24) => chiffres.push({ txt, x: Math.max(26, Math.min(334, px + (Math.random() - 0.5) * 12)), y: Math.max(96, py - h * 1.02 - 6), coul, gros, t });
    if (monde.pret) try { vue = theatre(cadre, toile, x, corps, equipement); } catch (z) { console.warn('Combat simple :', z.message); }
    dire(x.salle < 0 ? `L’équipe arrive ${x.mission.lieu}.` : 'L’expédition reprend là où elle en était.');

    function boutons() {
      bR.disabled = !retraitePossible(x);
      bP.disabled = !!x.fin || x.aide || !e.potions || x.salle < 0; bP.textContent = `Potion (${e.potions})`;
      const n = nombreParchemins(e); bM.disabled = !parcheminPossible(x) || !n; bM.textContent = `Magie (${Math.min(n, PARCHEMINS_PAR_MISSION - (x.sorts || 0))})`;
      // Le gouffre : entre deux étages, on choisit de descendre encore ou de remonter avec le butin.
      const ch = boite.querySelector('#x-choix'), choix = !!x.decision && !plusTard.length && !x.fin; ch.hidden = !choix; for (const q of ['.trois', '#x-fin']) if (boite.querySelector(q)) boite.querySelector(q).hidden = choix;
      if (choix && ch.dataset.n !== String(x.salle)) { ch.dataset.n = x.salle; const B = x.butin; ch.innerHTML = `<p class="petit centre"><b class="dore">Butin : ${B.or} or${B.tresors.map(([k, n]) => `, ${n} × ${TRESORS[k].nom.toLowerCase()}`).join('')}</b><br>En fuyant, on n’en garde que la moitié de l’or. Si tout le monde tombe, rien.</p><div class="grille deux"><button class="b danger" data-g="bas">Descendre<br><small>étage ${x.salle + 2}${(x.salle + 2) % GOUFFRE.palier ? '' : ' : un gardien'}</small></button><button class="b" data-g="haut">Remonter<br><small>avec tout le butin</small></button></div>`; }
      if (x.fin && bF.textContent !== 'Continuer') { bF.textContent = 'Continuer'; bF.className = 'b large'; boite.querySelector('.trois').replaceChildren(bF); boite.querySelector('.trois').className = ''; fermerGrimoire(); }
    }
    const iH = (id) => x.heros.findIndex((h) => h.id === id);
    // Le geste part tout de suite ; ce qu'il provoque arrive quand il touche. Renvoie ce délai.
    function geste(k) {
      if (k.t === 'frappe') { A('h' + k.de).coup = 1; vue?.attaqueH(iH(k.de), Math.sqrt(vite)); return 0.17; }
      if (k.t === 'coup') { A('m' + k.de).coup = 1; vue?.attaqueM(k.de, Math.sqrt(vite)); return 0.2; }
      if (k.t === 'sort') { A('h' + k.de).coup = 0.5; vue?.sortH(iH(k.de), Math.sqrt(vite)); vue?.trait(iH(k.de), k.sur, k.q); jouer('sort'); return 0.36; }
      if (k.t === 'parchemin') { dire(`${k.nom} ! ${k.note > 0.85 ? 'Le signe est parfait.' : k.note > 0.6 ? 'Le signe s’illumine.' : 'Le signe tremble un peu.'}`); chiffres.push({ txt: k.nom, x: 180, y: H * 0.3, coul: PARCHEMINS[k.q].coul, gros: 30, t }); secousse = 8; if (vue) { vue.secouer(10); vue.vague(PARCHEMINS[k.q].coul); vue.trait(null, k.sur, k.q); } else for (const i of k.sur) semer(placeM(i), PARCHEMINS[k.q].coul, 24, 160); if (k.q === 'foudre') for (const i of k.sur) { const [px, py, h] = placeM(i); eclairs.push({ x: px, y: py - h * 0.5, t: -0.3 }); } jouer('sort'); attente = 1.5; return 0.38; }
      if (k.t === 'souffle') { vue?.souffle(); return 0.45; }
      return 0;
    }
    function montrer(ev) { let d = 0; for (const k of ev) { const g = geste(k); if (g) d = g; if (d) plusTard.push({ d, k }); else effet(k); } boutons(); }
    function effet(k) {
      const h = k.h ? nom(k.h) : '';
      if (k.t === 'etage') { const f = k.tresors.map(([q, n]) => `${n > 1 ? `${n} × ` : ''}${TRESORS[q].nom.toLowerCase()}`); dire(`Étage ${k.n} nettoyé : +${k.or} or${f.length ? `, ${f.join(', ')}` : ''}.`); if (k.repos) dire('Un palier sûr : potion et parchemins sont de nouveau prêts.'); vue?.joie(); jouer(f.length ? 'gagne' : 'or'); }
      else if (k.t === 'salle') { for (const q of Object.keys(anim)) if (q[0] === 'm') delete anim[q]; vue?.nouvelleSalle(); const l = x.monstres.map((q) => MONSTRES[q.k].nom + (q.chef ? ' redoutable' : '')); dire(`${x.mission.sansfin ? `Étage ${k.n + 1}` : `Salle ${k.n + 1} sur ${x.mission.salles.length}`} : ${l.join(', ')}.`); if (x.monstres.some((q) => q.chef)) { dire(x.mission.sansfin && x.monstres.length === 1 ? 'Un gardien barre l’escalier !' : 'Un ennemi redoutable mène la troupe !'); jouer('peur'); } attente = 1.5; voiles.noir = 1; entree = 1; }
      else if (k.t === 'peur') { dire(`${h} tremble de peur !`); chiffre('Peur !', placeH(iH(k.h)), '#c9a6ff', 20); jouer('peur'); attente = 1; }
      else if (k.t === 'frappe') { const q = placeM(k.sur); A('m' + k.sur).touche = 1; vue?.toucheM(k.sur); arcs.push({ p: q, t: 0, dir: 1, crit: k.crit, coul: k.rune && RUNES[k.rune].coul }); gerbeM(k.sur, k.rune ? RUNES[k.rune].coul : k.crit ? '#ffd65a' : '#fff2d0', k.crit ? 20 : k.rune ? 14 : 8); if (k.crit) { secousse = 7; vue?.secouer(9); } chiffre(k.crit ? `${k.d} !` : k.d, q, k.crit ? '#ffd65a' : '#fff', k.crit ? 34 : 24); jouer('frappe'); if (k.crit) dire(`Coup magistral de ${nom(k.de)} !`); }
      else if (k.t === 'touche') { const q = placeM(k.m), R = RUNES[k.q]?.coul || PARCHEMINS.arcane.coul; A('m' + k.m).touche = 1; vue?.toucheM(k.m); gerbeM(k.m, R, 12); chiffre(k.d, q, R, 26); if (k.q === 'foudre' && !vue) eclairs.push({ x: q[0], y: q[1] - 40, t: 0 }); jouer('impact'); }
      else if (k.t === 'tue') { A('m' + k.m).mort = 0.01; vue?.mortM(k.m); gerbeM(k.m, '#b8a8c8', 22, 90); if (MONSTRES[k.k].unique) { secousse = 14; vue?.secouer(16); attente = 1.8; } dire(`${k.de ? nom(k.de) : 'La magie'} abat ${MONSTRES[k.k].le}.`); }
      else if (k.t === 'ranime') { vue?.mortM(k.m); plusTard.push({ d: 0.7, f: () => { vue?.releveM(k.m); chiffre('Se relève !', placeM(k.m), '#9dffc0', 21); jouer('peur'); } }); if (!x.ditMorts) { x.ditMorts = true; dire('Les morts se relèvent ! L’argent et la lumière les en empêchent.'); } attente = 1.5; }
      else if (k.t === 'appel') { dire('Le roi rappelle un soldat du sol !'); vue?.appel(k.m); delete anim['m' + k.m]; jouer('peur'); attente = 1.2; }
      else if (k.t === 'coup') { const i = iH(k.sur), q = placeH(i); if (!k.d) return; A('h' + k.sur).touche = 1; vue?.toucheH(i, !!x.heros[i].bouclier && !x.heros[i].bouclier.casse); arcs.push({ p: q, t: 0, dir: -1, crit: k.d > 18 }); gerbeH(i, '#ff7a5c', 8); secousse = Math.min(9, 2 + k.d / 4); vue?.secouer(Math.min(12, k.d / 3)); chiffre(`-${k.d}`, q, '#ff8d76'); jouer('coup'); }
      else if (k.t === 'absorbe') { chiffre('Absorbé', placeH(iH(k.h)), PARCHEMINS.arcane.coul, 20); gerbeH(iH(k.h), PARCHEMINS.arcane.coul, 14); jouer('frappe'); if (!k.reste) dire('Le bouclier arcanique vole en éclats.'); }
      else if (k.t === 'voile') { dire('Un voile bleu enveloppe l’équipe.'); for (let i = 0; i < x.heros.length; i++) gerbeH(i, PARCHEMINS.arcane.coul, 14, 70); }
      else if (k.t === 'soin') { dire(`${nom(k.de)} soigne ${h}.`); vue?.leveH(iH(k.de), Math.sqrt(vite)); chiffre(`+${k.s}`, placeH(iH(k.h)), '#8fd18a'); gerbeH(iH(k.h), '#9df0a0', 14, 60); jouer('soin'); }
      else if (k.t === 'element') { const q = placeM(k.m), R = RUNES[k.q]; A('m' + k.m).touche = 0.7; gerbeM(k.m, R.coul, 16, 100); chiffres.push({ txt: `${k.d}`, x: Math.min(334, q[0] + 26), y: q[1] - q[2] * 0.75, coul: R.coul, gros: 20, t }); if (k.q === 'foudre') { eclairs.push({ x: q[0], y: q[1] - q[2] * 0.45, t: 0 }); jouer('frappe'); } }
      else if (k.t === 'gel') { chiffre('Ralenti', placeM(k.m), RUNES.glace.coul, 18); }
      else if (k.t === 'vol') { const R = (RUNES[k.q] || RUNES.tenebres).coul; chiffre(`+${k.s}`, placeH(iH(k.h)), R, 20); gerbeH(iH(k.h), R, 10, 60); }
      else if (k.t === 'souffle') { dire(`${MONSTRES[x.monstres[k.m].k].le} crache un torrent de flammes !`); voiles.rouge = 0.9; secousse = 12; vue?.secouer(14); for (let i = 0; i < x.heros.length; i++) gerbeH(i, '#ff8a2a', 22, 150); jouer('coup'); attente = 1.2; }
      else if (k.t === 'brulure') { A('h' + k.h).touche = 1; vue?.toucheH(iH(k.h)); chiffre(`-${k.d}`, placeH(iH(k.h)), '#ff9a4a', 20); }
      else if (k.t === 'venin') { dire(`${h} : le venin agit !`); chiffre('Venin', placeH(iH(k.h)), '#a8e85a', 20); }
      else if (k.t === 'poison') { chiffre(`-${k.d}`, placeH(iH(k.h)), '#a8e85a', 18); }
      else if (k.t === 'toile') { dire(`Une toile emprisonne ${h} !`); chiffre('Toile !', placeH(iH(k.h)), '#eef4f6', 22); attente = 1; }
      else if (k.t === 'debat') { dire(`${h} se débat dans la toile.`); A('h' + k.h).touche = 1; vue?.toucheH(iH(k.h)); }
      else if (k.t === 'regenere') { chiffre(`+${k.s}`, placeM(k.m), '#8fd18a', 20); if (!x.ditRegen) { x.ditRegen = true; dire('Les plaies du troll se referment ! Une hache l’en empêcherait.'); attente = 1.2; } }
      else if (k.t === 'protege') { dire(`${nom(k.de)} s’interpose pour sauver ${h} !`); A('h' + k.de).coup = 1; vue?.attaqueH(iH(k.de), 1); chiffre('Protégé !', placeH(iH(k.h)), '#ffd65a', 22); jouer('gagne'); attente = 1.3; }
      else if (k.t === 'tombe') { voiles.rouge = 1; vue?.tombeH(iH(k.h)); dire(`${h} est à terre !`); jouer('tombe'); navigator.vibrate?.(80); attente = 1.3; }
      else if (k.t === 'agonie') { dire(`${h} faiblit… Vite !`); chiffre(k.reste, placeH(iH(k.h)), '#ff8d76', 32); attente = 1.25; }
      else if (k.t === 'mort') { voiles.rouge = 1; dire(`${h} ne se relèvera pas.`); jouer('mort'); attente = 2.4; }
      else if (k.t === 'releve') { vue?.debout(iH(k.h)); dire(k.par ? `${nom(k.par)} relève ${h} !` : `${h} se relève.`); jouer('soin'); }
      else if (k.t === 'tenace') { dire(`${h} refuse de tomber !`); jouer('soin'); }
      else if (k.t === 'brise') { dire(`« ${k.nom} » se brise !`); chiffre('Brisé !', placeH(iH(k.h)), '#ffb347', 22); jouer('brise'); attente = 1; }
      else if (k.t === 'rage') { dire(`${MONSTRES[x.monstres[k.m].k].le} entre dans une rage folle !`); vue?.secouer(12); jouer('peur'); attente = 1.2; }
      else if (k.t === 'potion') { vue?.debout(iH(k.h)); dire(`La potion remet ${h} sur pied !`); chiffre('Potion', placeH(iH(k.h)), '#8fd18a'); jouer('soin'); }
      else if (k.t === 'retraite') { dire('Le cor sonne : tout le monde se replie !'); jouer('cor'); }
      else if (k.t === 'victoire') { dire('Mission réussie !'); vue?.joie(); jouer('gagne'); }
      else if (k.t === 'echec') dire('L’équipe est repoussée et rentre en boitant.');
      else if (k.t === 'aneanti') dire('Personne ne reviendra cette nuit.');
    }
    function quitter() { if (!vivant) return; vivant = false; vue?.fermer(); removeEventListener('resize', taille); boite.hidden = true; boite.innerHTML = ''; fini(); }
    bR.onclick = () => { montrer(sonnerRetraite(x)); sauver(); };
    bP.onclick = () => { if (!e.potions) return; const ev = lancerPotion(x); if (ev.length) { e.potions--; attente = 1; montrer(ev); sauver(); } };
    bV.onclick = () => { vite = vite === 1 ? 2 : vite === 2 ? 3 : 1; bV.textContent = `×${vite}`; };
    bF.onclick = () => {
      while (!x.fin && !x.decision) avancer(x); sauver(); if (x.fin) return quitter();
      plusTard.length = 0; for (const k of Object.keys(anim)) delete anim[k]; x.monstres.forEach((m, i) => m.pv <= 0 && vue?.mortM(i)); x.heros.forEach((u, i) => (u.mort || u.tombe ? vue?.tombeH(i) : vue?.debout(i))); dire(`Étage ${x.salle + 1} nettoyé.`); boutons();
    };
    boite.querySelector('#x-choix').onclick = (ev) => { const q = ev.target.closest('[data-g]')?.dataset.g; if (!q || !x.decision) return; const haut = q === 'haut'; dire(haut ? 'L’équipe remonte vers la lumière.' : 'L’équipe s’enfonce encore.'); montrer(haut ? remonter(x) : descendre(x)); sauver(); };

    // --- Le grimoire : choisir un parchemin, puis tracer son signe. Le combat attend pendant ce temps. ---
    function fermerGrimoire() { gri.hidden = true; gri.innerHTML = ''; signe = null; toile.style.touchAction = ''; }
    bM.onclick = () => {
      if (!gri.hidden || signe) return fermerGrimoire(); if (!parcheminPossible(x)) return;
      gri.innerHTML = `<b>Quel parchemin lancer ?</b><div class="grille deux">${Object.entries(PARCHEMINS).filter(([k]) => e.parchemins[k] > 0).map(([k, P]) => `<button class="choix" data-k="${k}"><svg viewBox="-1.2 -1.2 2.4 2.4" width="38" height="38" aria-hidden="true"><polyline points="${P.trace.map((p) => p.join()).join(' ')}" fill="none" stroke="${P.coul}" stroke-width=".16" stroke-linejoin="round" stroke-linecap="round"/></svg><b>${P.nom} ×${e.parchemins[k]}</b><span class="petit">${P.effet}</span></button>`).join('')}</div><button class="b s large p" data-k="">Annuler</button>`; gri.hidden = false; gri.className = '';
    };
    gri.onclick = (ev) => {
      const b = ev.target.closest('[data-k]'), s = ev.target.closest('[data-s]'); if (s) return signe && lancer(0.45); if (!b) return; const k = b.dataset.k; if (!k) return fermerGrimoire();
      signe = { k, l: [], actif: false, t: 0 }; gri.className = 'bas'; gri.innerHTML = '<div class="rang"><button class="b s p" data-s="1">Lancer sans dessiner</button><button class="b s p" data-k="">Annuler</button></div>';
    };
    const centreS = () => [180, H * 0.46, 104], versSigne = (ev) => { const r = toile.getBoundingClientRect(), [cx, cy, R] = centreS(); return [((ev.clientX - r.left) * 360 / r.width - cx) / R, ((ev.clientY - r.top) * 360 / r.width - cy) / R]; };
    function lancer(note) { const k = signe.k; fermerGrimoire(); if (!parcheminPossible(x) || !(e.parchemins[k] > 0)) return; const ev = lancerParchemin(x, k, note); if (ev.length) { e.parchemins[k]--; navigator.vibrate?.(40); montrer(ev); sauver(); } }
    toile.addEventListener('pointerdown', (ev) => { if (!signe) return; ev.preventDefault(); toile.setPointerCapture?.(ev.pointerId); signe.actif = true; signe.l = [versSigne(ev)]; signe.rate = false; });
    toile.addEventListener('pointermove', (ev) => { if (signe?.actif) for (const q of ev.getCoalescedEvents?.() || [ev]) signe.l.push(versSigne(q)); });
    const leve = () => { if (!signe?.actif) return; signe.actif = false; const n = noterSigne(PARCHEMINS[signe.k].trace, signe.l); if (n < 0.35) { signe.rate = true; signe.l = []; jouer('rate'); } else lancer(Math.min(1, n * 1.04)); };
    toile.addEventListener('pointerup', leve); toile.addEventListener('pointercancel', leve);
    boutons();
    function dessinerSigne(dt) {
      signe.t += dt; const [cx, cy, R] = centreS(), P = PARCHEMINS[signe.k], ligne = (l) => { c.beginPath(); l.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](cx + a * R, cy + b * R)); };
      c.fillStyle = 'rgba(8,5,16,.62)'; c.fillRect(0, 0, 360, H); lueur(c, cx, cy, 190, RUNES[signe.k]?.rvb || '111,182,255', 0.3); c.lineJoin = c.lineCap = 'round';
      ligne(P.trace); c.lineWidth = 26; c.strokeStyle = 'rgba(255,255,255,.13)'; c.stroke(); c.setLineDash([3, 11]); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); c.setLineDash([]);
      const s = semis(P.trace, 80), g = s[Math.floor(signe.t * 38) % 80]; if (!signe.actif) { lueur(c, cx + g[0] * R, cy + g[1] * R, 26, '255,255,255', 0.9); const [a, b] = P.trace[0]; c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.arc(cx + a * R, cy + b * R, 13 + Math.sin(signe.t * 5) * 3, 0, 6.3); c.stroke(); }
      if (signe.l.length > 1) { ligne(signe.l); c.lineWidth = 16; c.globalAlpha = 0.4; c.strokeStyle = P.coul; c.stroke(); c.globalAlpha = 1; c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke(); const q = signe.l.at(-1); lueur(c, cx + q[0] * R, cy + q[1] * R, 34, '255,255,255', 0.9); }
      c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#120a0b'; c.font = '700 23px Georgia,serif'; c.strokeText(P.nom, 180, cy - R - 46); c.fillStyle = P.coul; c.fillText(P.nom, 180, cy - R - 46); c.font = '700 15px system-ui,sans-serif'; const m = signe.rate ? 'Le signe s’efface… Recommence !' : 'Trace le signe d’un seul geste'; c.strokeText(m, 180, cy - R - 22); c.fillStyle = '#f6e7c8'; c.fillText(m, 180, cy - R - 22);
    }
    function mana(px, py, u) { const l = 46 / u.manaMax; for (let i = 0; i < u.manaMax; i++) { c.fillStyle = '#120a0b'; c.fillRect(px - 24 + i * l, py + 17, l, 6); c.fillStyle = i < u.mana ? '#6fb6ff' : '#2b3850'; c.fillRect(px - 23 + i * l, py + 18, l - 2, 4); } }

    function vie(px, py, v, max, l, coul) { c.fillStyle = '#120a0b'; c.fillRect(px - l / 2 - 2, py - 2, l + 4, 9); c.fillStyle = coul; c.fillRect(px - l / 2, py, l * Math.max(0, v / max), 5); }
    function image(ms) {
      if (!vivant) return;
      const dt = Math.min(0.06, (ms - (avant || ms)) / 1000); avant = ms; t += dt;
      if (!document.hidden) {
        for (let i = plusTard.length - 1; i >= 0; i--) if ((plusTard[i].d -= dt * Math.sqrt(vite)) <= 0) plusTard[i].pret = true; if (plusTard.some((q) => q.pret)) { const l = plusTard.filter((q) => q.pret); for (const q of l) plusTard.splice(plusTard.indexOf(q), 1); for (const q of l) q.f ? q.f() : effet(q.k); boutons(); }
        if (signe || !gri.hidden) { /* le temps retient son souffle */ } else if (x.fin) { if (!plusTard.length) sortie += dt; } else if (x.decision) { /* on attend le choix */ } else if ((attente -= dt * vite) <= 0) { attente = 0.62; const ev = avancer(x); montrer(ev); sauver(); }
      }
      for (const a of Object.values(anim)) { a.coup = Math.max(0, a.coup - dt * 4 * vite); a.touche = Math.max(0, a.touche - dt * 4 * vite); if (a.mort) a.mort = Math.min(1, a.mort + dt * 2.5); }
      entree = Math.max(0, entree - dt * 1.4); voiles.noir = Math.max(0, voiles.noir - dt * 2); voiles.rouge = Math.max(0, voiles.rouge - dt * 1.1); secousse *= Math.pow(0.002, dt);
      if (vue && !monde.pret) vue = null; // la 3D vient d'être perdue : on finit avec les dessins
      c.setTransform(ech, 0, 0, ech, 0, 0);
      const marche = x.fin === 'victoire' || x.fin === 'retraite' ? Math.min(1, sortie / 1.6) * (x.fin === 'victoire' ? 260 : -230) : 0;
      if (vue) { c.clearRect(0, 0, 360, H); vue.maj(signe || !gri.hidden ? dt * 0.12 : dt * (vite > 1 ? 1.25 : 1), { entree, marche: Math.max(-7, Math.min(9, marche / 34)), voile: x.voile || 0, equipe: (u, i) => equipement(u, corps[i]) }); }
      c.save(); if (!vue) { c.translate((Math.random() - 0.5) * secousse, (Math.random() - 0.5) * secousse); decorDonjon(c, 360, H, x.mission.decor, t, H * 0.68);
      x.monstres.forEach((m, i) => {
        const a = A('m' + i); if (a.mort >= 1 || (m.pv <= 0 && !a.mort)) return;
        const [px, py] = placeM(i); c.globalAlpha = 1 - a.mort;
        if (m.chef && m.pv > 0) lueur(c, px, py - 44, 64, '255,60,30', 0.36 + Math.sin(t * 4) * 0.08); const s = (m.chef ? 1.2 : 1) * (x.monstres.length > 2 ? 0.86 : 1.08) / Math.max(1, MONSTRES[m.k].taille / 1.55); dessinerMonstre(c, m.k, px - a.coup * 26 + a.touche * 9 + entree * entree * 70, py + a.mort * 12, s, t, { coup: a.coup, rage: m.rage }); c.globalAlpha = 1;
        for (const q of ['feu', 'poison']) if (m.pv > 0 && m[q]?.n > 0) lueur(c, px, py - 42, 52, RUNES[q].rvb, 0.34 + Math.sin(t * 7) * 0.1);
        if (m.pv > 0 && m.gel) lueur(c, px, py - 20, 46, RUNES.glace.rvb, 0.3);
              });
      x.heros.forEach((u, i) => {
        const [px, py] = placeH(i), a = A('h' + u.id), h = corps[i];
        if (u.mort) c.globalAlpha = 0.45;
        dessinerHeros(c, h, px + a.coup * 26 - a.touche * 8 + (u.tombe ? 0 : marche - entree * entree * 150), py, x.heros.length > 2 ? 0.98 : 1.1, { t, regard: 3, marche: !u.tombe && (entree > 0.03 || Math.abs(marche) > 0), armure: u.armure && !u.armure.casse ? pieceDe(e, h.armure) : null, coup: a.coup, couche: u.tombe, peur: u.peur > 0, arme: u.arme && !u.arme.casse ? pieceDe(e, h.arme) : null, bouclier: u.bouclier && !u.bouclier.casse ? pieceDe(e, h.bouclier) : null });
        c.globalAlpha = 1;
        if (u.toile) { c.strokeStyle = 'rgba(238,244,246,.75)'; c.lineWidth = 1.4; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(px - 24, py - 8 - k * 10); c.quadraticCurveTo(px, py - 2 - ((k * 37) % 90), px + 24, py - 14 - ((k * 23) % 84)); c.stroke(); } }
        if (u.venin) lueur(c, px, py - 45, 34, '130,230,60', 0.3 + Math.sin(t * 5) * 0.1);
        if (u.bravoure) lueur(c, px, py - 45, 48, '255,190,80', 0.22);
      });
      }
      x.monstres.forEach((m, i) => { if (m.pv <= 0) return; const [px, py, h] = placeM(i), l = MONSTRES[m.k].unique ? 110 : m.chef ? 60 : 44; vie(Math.max(l / 2 + 6, Math.min(354 - l / 2, px)), vue ? Math.max(74, py - h * 1.02 - 6) : py + 10, m.pv, m.max, l, m.chef ? '#ff4a2a' : '#e0705a'); });
      x.heros.forEach((u, i) => { const [px, py] = placeH(i);
        if (!marche && !u.mort) { const bas = u.manaMax ? 38 : 31; if (u.manaMax) mana(px, py, u); vie(px, py + 10, u.pv, u.max, 46, u.pv < u.max * 0.3 ? '#ffb347' : '#8fd18a'); c.font = '700 13px system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#120a0b'; c.strokeText(u.nom.slice(0, 11), px, py + bas); c.fillStyle = '#f6e7c8'; c.fillText(u.nom.slice(0, 11), px, py + bas); }
      });
      for (let i = arcs.length - 1; i >= 0; i--) { const a = arcs[i]; a.t += dt * 4.5 * Math.sqrt(vite); if (a.t >= 1) { arcs.splice(i, 1); continue; } const [px, py, hh] = a.p, R = a.crit ? 58 : 42; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(px - a.dir * 8, py - hh * 0.55); c.scale(a.dir, 1); c.globalAlpha = 1 - a.t; c.fillStyle = a.coul ? a.coul : a.dir > 0 ? (a.crit ? '#ffd65a' : '#dbeeff') : '#ff8a66'; const u = -1.5 + a.t * 1.1, v = u + 1.7; c.beginPath(); c.arc(0, 0, R, u, v); c.arc(-9, 0, R * 0.86, v, u, true); c.fill(); c.restore(); }
      for (let i = eclairs.length - 1; i >= 0; i--) { const q = eclairs[i]; q.t += dt * 3; if (q.t < 0) continue; if (q.t > 1) { eclairs.splice(i, 1); continue; } c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - q.t; c.lineJoin = 'round'; for (const [w, coul] of [[8, 'rgba(255,220,80,.5)'], [2.6, '#fffbe0']]) { c.lineWidth = w; c.strokeStyle = coul; c.beginPath(); c.moveTo(q.x + 20, 0); for (let j = 1; j < 8; j++) c.lineTo(q.x + Math.sin(j * 5.3 + q.x) * 18, q.y * j / 7); c.stroke(); } c.restore(); }
      for (let i = eclats.length - 1; i >= 0; i--) { const q = eclats[i]; q.t += dt; if (q.t > q.d) { eclats.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 260 * dt; c.globalAlpha = 1 - q.t / q.d; c.fillStyle = q.coul; c.beginPath(); c.arc(q.x, q.y, q.r, 0, 6.3); c.fill(); } c.globalAlpha = 1;
      c.restore();
      if (voiles.rouge > 0) { const g = c.createRadialGradient(180, H / 2, 80, 180, H / 2, H * 0.62); g.addColorStop(0, 'rgba(150,10,0,0)'); g.addColorStop(1, `rgba(150,10,0,${voiles.rouge * 0.6})`); c.fillStyle = g; c.fillRect(0, 0, 360, H); }
      if (voiles.noir > 0) { c.fillStyle = `rgba(8,4,6,${voiles.noir})`; c.fillRect(0, 0, 360, H); }
      for (const k of chiffres) { const q = (t - k.t) / 0.9; if (q > 1) continue; c.globalAlpha = 1 - q * q; c.font = `800 ${k.gros}px Georgia,serif`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#120a0b'; c.strokeText(k.txt, k.x, k.y - q * 32); c.fillStyle = k.coul; c.fillText(k.txt, k.x, k.y - q * 32); c.globalAlpha = 1; }
      c.font = '700 19px Georgia,serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#120a0b'; if (!signe) { c.strokeText(x.mission.nom, 160, 38, 186); c.fillStyle = '#f6e7c8'; c.fillText(x.mission.nom, 160, 38, 186); }
      if (signe) dessinerSigne(dt);
      if (x.fin === 'victoire' || x.fin === 'aneanti') { c.fillStyle = x.fin === 'victoire' ? '#ffc04d' : '#c9b0b0'; c.font = '700 44px Georgia,serif'; const s = x.fin === 'victoire' ? 'Victoire' : 'Silence…'; c.strokeText(s, 180, H * 0.32); c.fillText(s, 180, H * 0.32); }
      requestAnimationFrame(image);
    }
    requestAnimationFrame(image);
  });
}
