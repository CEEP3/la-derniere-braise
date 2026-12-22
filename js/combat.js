// L'expédition à l'écran : déroule les événements du moteur, avec retraite et potion.
import { MONSTRES, METIERS, RUNES } from './donnees.js';
import { decorDonjon, dessinerHeros, dessinerMonstre, lueur } from './dessin.js';
import { avancer, sonnerRetraite, lancerPotion, retraitePossible, pieceDe } from './moteur.js';
import { jouer } from './son.js';

export function jouerExpedition(boite, e, sauver) {
  return new Promise((fini) => {
    const x = e.expedition;
    boite.innerHTML = `<div class="cadre"><canvas></canvas><div class="cmd"><div id="recit" aria-live="polite"></div><div class="rang">
      <button class="b danger" id="x-retraite">Retraite !</button><button class="b" id="x-potion"></button><button class="b s" id="x-vite">×1</button><button class="b s" id="x-fin">Résultat</button></div></div></div>`;
    boite.hidden = false;
    const toile = boite.querySelector('canvas'), c = toile.getContext('2d'), recit = boite.querySelector('#recit');
    const bR = boite.querySelector('#x-retraite'), bP = boite.querySelector('#x-potion'), bV = boite.querySelector('#x-vite'), bF = boite.querySelector('#x-fin');
    let vite = 1, attente = 0.9, avant = 0, t = 0, vivant = true, H = 500, ech = 1, sortie = 0;
    const anim = {}, chiffres = [], eclats = [], arcs = [], eclairs = [], voiles = { noir: 1, rouge: 0 }; let secousse = 0, entree = 0;
    const reel = (id) => e.heros.find((h) => h.id === id);
    const A = (k) => (anim[k] ||= { coup: 0, touche: 0, mort: 0 });
    const corps = x.heros.map((u) => reel(u.id)), nom = (id) => x.heros.find((h) => h.id === id).nom;
    const placeH = (i) => { const n = x.heros.length; return [n > 2 ? 34 + i * 48 : n > 1 ? 56 + i * 62 : 88, H * 0.72 + (i % 2) * 28]; };
    const placeM = (i, n) => [n > 2 ? 212 + i * 54 : n > 1 ? 236 + i * 74 : 264, H * 0.72 + (i % 2) * 26];
    const gerbe = ([px, py], coul, n, v = 130) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, u = v * (0.3 + Math.random()); eclats.push({ x: px, y: py - 48, vx: Math.cos(a) * u, vy: Math.sin(a) * u - 50, t: 0, d: 0.35 + Math.random() * 0.4, coul, r: 1.4 + Math.random() * 2 }); } };
    const taille = () => { const r = toile.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); toile.width = r.width * d; toile.height = r.height * d; ech = toile.width / 360; H = toile.height / ech; };
    taille(); addEventListener('resize', taille);
    const dire = (s) => { const d = document.createElement('div'); d.textContent = s; recit.append(d); while (recit.children.length > 3) recit.firstChild.remove(); };
    const chiffre = (txt, [px, py], coul, gros = 24) => chiffres.push({ txt, x: px, y: py - 92, coul, gros, t });
    dire(x.salle < 0 ? `L’équipe arrive ${x.mission.lieu}.` : 'L’expédition reprend là où elle en était.');

    function boutons() {
      bR.disabled = !retraitePossible(x);
      bP.disabled = !!x.fin || x.aide || !e.potions || x.salle < 0; bP.textContent = `Potion (${e.potions})`;
      bF.textContent = x.fin ? 'Continuer' : 'Résultat';
    }
    function montrer(ev) {
      const iH = (id) => x.heros.findIndex((h) => h.id === id), M = x.monstres;
      for (const k of ev) {
        const h = k.h ? nom(k.h) : '', u = k.h && x.heros[iH(k.h)];
        if (k.t === 'salle') { for (const q of Object.keys(anim)) if (q[0] === 'm') delete anim[q]; const l = x.monstres.map((q) => MONSTRES[q.k].nom + (q.chef ? ' redoutable' : '')); dire(`Salle ${k.n + 1} sur ${x.mission.salles.length} : ${l.join(', ')}.`); if (x.monstres.some((q) => q.chef)) { dire('Un ennemi redoutable mène la troupe !'); jouer('peur'); } attente = 1.5; voiles.noir = 1; entree = 1; }
        else if (k.t === 'peur') { dire(`${h} tremble de peur !`); chiffre('Peur !', placeH(iH(k.h)), '#c9a6ff', 20); jouer('peur'); attente = 1; }
        else if (k.t === 'frappe') { A('h' + k.de).coup = 1; A('m' + k.sur).touche = 1; arcs.push({ p: placeM(k.sur, M.length), t: 0, dir: 1, crit: k.crit, coul: k.rune && RUNES[k.rune].coul }); gerbe(placeM(k.sur, M.length), k.rune ? RUNES[k.rune].coul : k.crit ? '#ffd65a' : '#fff2d0', k.crit ? 20 : k.rune ? 14 : 8); if (k.crit) secousse = 7; chiffre(k.crit ? `${k.d} !` : k.d, placeM(k.sur, M.length), k.crit ? '#ffd65a' : '#fff', k.crit ? 34 : 24); jouer('frappe'); if (k.crit) dire(`Coup magistral de ${nom(k.de)} !`); }
        else if (k.t === 'tue') { A('m' + k.m).mort = 0.01; gerbe(placeM(k.m, M.length), '#b8a8c8', 22, 90); if (MONSTRES[k.k].unique) { secousse = 14; attente = 1.8; } dire(`${nom(k.de)} abat ${MONSTRES[k.k].le}.`); }
        else if (k.t === 'coup') { A('m' + k.de).coup = 1; A('h' + k.sur).touche = 1; arcs.push({ p: placeH(iH(k.sur)), t: 0, dir: -1, crit: k.d > 18 }); gerbe(placeH(iH(k.sur)), '#ff7a5c', 8); secousse = Math.min(9, 2 + k.d / 4); chiffre(`-${k.d}`, placeH(iH(k.sur)), '#ff8d76'); jouer('coup'); }
        else if (k.t === 'soin') { dire(`${nom(k.de)} soigne ${h}.`); chiffre(`+${k.s}`, placeH(iH(k.h)), '#8fd18a'); gerbe(placeH(iH(k.h)), '#9df0a0', 14, 60); jouer('soin'); }
        else if (k.t === 'element') { const q = placeM(k.m, M.length), R = RUNES[k.q]; A('m' + k.m).touche = 0.7; gerbe(q, R.coul, 16, 100); chiffres.push({ txt: `${k.d}`, x: q[0] + 26, y: q[1] - 66, coul: R.coul, gros: 20, t }); if (k.q === 'foudre') { eclairs.push({ x: q[0], y: q[1] - 40, t: 0 }); jouer('frappe'); } }
        else if (k.t === 'gel') { chiffre('Ralenti', placeM(k.m, M.length), RUNES.glace.coul, 18); }
        else if (k.t === 'vol') { chiffre(`+${k.s}`, placeH(iH(k.h)), RUNES.tenebres.coul, 20); gerbe(placeH(iH(k.h)), RUNES.tenebres.coul, 10, 60); }
        else if (k.t === 'souffle') { dire('Cendrefeu crache un torrent de flammes !'); voiles.rouge = 0.9; secousse = 12; for (let i = 0; i < x.heros.length; i++) gerbe(placeH(i), '#ff8a2a', 22, 150); jouer('coup'); attente = 1.2; }
        else if (k.t === 'brulure') { A('h' + k.h).touche = 1; chiffre(`-${k.d}`, placeH(iH(k.h)), '#ff9a4a', 20); }
        else if (k.t === 'venin') { dire(`${h} : le venin le brûle !`.replace(' le brûle', ' agit')); chiffre('Venin', placeH(iH(k.h)), '#a8e85a', 20); }
        else if (k.t === 'poison') { chiffre(`-${k.d}`, placeH(iH(k.h)), '#a8e85a', 18); }
        else if (k.t === 'toile') { dire(`Une toile emprisonne ${h} !`); chiffre('Toile !', placeH(iH(k.h)), '#eef4f6', 22); attente = 1; }
        else if (k.t === 'debat') { dire(`${h} se débat dans la toile.`); A('h' + k.h).touche = 1; }
        else if (k.t === 'regenere') { chiffre(`+${k.s}`, placeM(k.m, M.length), '#8fd18a', 20); if (!x.ditRegen) { x.ditRegen = true; dire('Les plaies du troll se referment ! Une hache l’en empêcherait.'); attente = 1.2; } }
        else if (k.t === 'protege') { dire(`${nom(k.de)} s’interpose pour sauver ${h} !`); A('h' + k.de).coup = 1; chiffre('Protégé !', placeH(iH(k.h)), '#ffd65a', 22); jouer('gagne'); attente = 1.3; }
        else if (k.t === 'tombe') { voiles.rouge = 1; dire(`${h} est à terre !`); jouer('tombe'); navigator.vibrate?.(80); attente = 1.3; }
        else if (k.t === 'agonie') { dire(`${h} faiblit… Vite !`); chiffre(k.reste, placeH(iH(k.h)), '#ff8d76', 32); attente = 1.25; }
        else if (k.t === 'mort') { voiles.rouge = 1; dire(`${h} ne se relèvera pas.`); jouer('mort'); attente = 2.4; }
        else if (k.t === 'releve') { dire(k.par ? `${nom(k.par)} relève ${h} !` : `${h} se relève.`); jouer('soin'); }
        else if (k.t === 'tenace') { dire(`${h} refuse de tomber !`); jouer('soin'); }
        else if (k.t === 'brise') { dire(`« ${k.nom} » se brise !`); chiffre('Brisé !', placeH(iH(k.h)), '#ffb347', 22); jouer('brise'); attente = 1; }
        else if (k.t === 'rage') { dire('Grumbar entre dans une rage folle !'); jouer('peur'); attente = 1.2; }
        else if (k.t === 'potion') { dire(`La potion remet ${h} sur pied !`); chiffre('Potion', placeH(iH(k.h)), '#8fd18a'); jouer('soin'); }
        else if (k.t === 'retraite') { dire('Le cor sonne : tout le monde se replie !'); jouer('cor'); }
        else if (k.t === 'victoire') { dire('Mission réussie !'); jouer('gagne'); }
        else if (k.t === 'echec') dire('L’équipe est repoussée et rentre en boitant.');
        else if (k.t === 'aneanti') dire('Personne ne reviendra cette nuit.');
        if (u) u.vu = true;
      }
      boutons();
    }
    function quitter() { if (!vivant) return; vivant = false; removeEventListener('resize', taille); boite.hidden = true; boite.innerHTML = ''; fini(); }
    bR.onclick = () => { montrer(sonnerRetraite(x)); sauver(); };
    bP.onclick = () => { if (!e.potions) return; const ev = lancerPotion(x); if (ev.length) { e.potions--; attente = 1; montrer(ev); sauver(); } };
    bV.onclick = () => { vite = vite === 1 ? 2 : vite === 2 ? 3 : 1; bV.textContent = `×${vite}`; };
    bF.onclick = () => { while (!x.fin) avancer(x); sauver(); quitter(); };
    boutons();

    function vie(px, py, v, max, l, coul) { c.fillStyle = '#120a0b'; c.fillRect(px - l / 2 - 2, py - 2, l + 4, 9); c.fillStyle = coul; c.fillRect(px - l / 2, py, l * Math.max(0, v / max), 5); }
    function image(ms) {
      if (!vivant) return;
      const dt = Math.min(0.06, (ms - (avant || ms)) / 1000); avant = ms; t += dt;
      if (!document.hidden) {
        if (x.fin) { sortie += dt; } else if ((attente -= dt * vite) <= 0) { attente = 0.62; const ev = avancer(x); montrer(ev); sauver(); }
      }
      for (const a of Object.values(anim)) { a.coup = Math.max(0, a.coup - dt * 4 * vite); a.touche = Math.max(0, a.touche - dt * 4 * vite); if (a.mort) a.mort = Math.min(1, a.mort + dt * 2.5); }
      entree = Math.max(0, entree - dt * 1.4); voiles.noir = Math.max(0, voiles.noir - dt * 2); voiles.rouge = Math.max(0, voiles.rouge - dt * 1.1); secousse *= Math.pow(0.002, dt);
      c.setTransform(ech, 0, 0, ech, 0, 0); c.save(); c.translate((Math.random() - 0.5) * secousse, (Math.random() - 0.5) * secousse); decorDonjon(c, 360, H, x.mission.decor, t, H * 0.68);
      const marche = x.fin === 'victoire' || x.fin === 'retraite' ? Math.min(1, sortie / 1.6) * (x.fin === 'victoire' ? 260 : -230) : 0;
      x.monstres.forEach((m, i) => {
        const a = A('m' + i); if (a.mort >= 1 || (m.pv <= 0 && !a.mort)) return;
        const [px, py] = placeM(i, x.monstres.length); c.globalAlpha = 1 - a.mort;
        if (m.chef && m.pv > 0) lueur(c, px, py - 44, 64, '255,60,30', 0.36 + Math.sin(t * 4) * 0.08); const s = (m.chef ? 1.2 : 1) * (x.monstres.length > 2 ? 0.86 : 1.08) / Math.max(1, MONSTRES[m.k].taille / 1.55); dessinerMonstre(c, m.k, px - a.coup * 26 + a.touche * 9 + entree * entree * 70, py + a.mort * 12, s, t, { coup: a.coup, rage: m.rage }); c.globalAlpha = 1;
        for (const q of ['feu', 'poison']) if (m.pv > 0 && m[q]?.n > 0) lueur(c, px, py - 42, 52, RUNES[q].rvb, 0.34 + Math.sin(t * 7) * 0.1);
        if (m.pv > 0 && m.gel) lueur(c, px, py - 20, 46, RUNES.glace.rvb, 0.3);
        if (m.pv > 0) vie(px, py + 10, m.pv, m.max, MONSTRES[m.k].unique ? 110 : m.chef ? 60 : 42, m.chef ? '#ff4a2a' : '#e0705a');
      });
      x.heros.forEach((u, i) => {
        const [px, py] = placeH(i), a = A('h' + u.id), h = corps[i];
        if (u.mort) c.globalAlpha = 0.45;
        dessinerHeros(c, h, px + a.coup * 26 - a.touche * 8 + (u.tombe ? 0 : marche - entree * entree * 150), py, x.heros.length > 2 ? 0.98 : 1.1, { t, regard: 3, marche: !u.tombe && (entree > 0.03 || Math.abs(marche) > 0), armure: u.armure && !u.armure.casse ? pieceDe(e, h.armure) : null, coup: a.coup, couche: u.tombe, peur: u.peur > 0, arme: u.arme && !u.arme.casse ? pieceDe(e, h.arme) : null, bouclier: u.bouclier && !u.bouclier.casse ? pieceDe(e, h.bouclier) : null });
        c.globalAlpha = 1;
        if (u.toile) { c.strokeStyle = 'rgba(238,244,246,.75)'; c.lineWidth = 1.4; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(px - 24, py - 8 - k * 10); c.quadraticCurveTo(px, py - 2 - ((k * 37) % 90), px + 24, py - 14 - ((k * 23) % 84)); c.stroke(); } }
        if (u.venin) lueur(c, px, py - 45, 34, '130,230,60', 0.3 + Math.sin(t * 5) * 0.1);
        if (u.bravoure) lueur(c, px, py - 45, 48, '255,190,80', 0.22);
        if (!marche && !u.mort) { vie(px, py + 10, u.pv, u.max, 46, u.pv < u.max * 0.3 ? '#ffb347' : '#8fd18a'); c.font = '700 13px system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#120a0b'; c.strokeText(u.nom.slice(0, 11), px, py + 31); c.fillStyle = '#f6e7c8'; c.fillText(u.nom.slice(0, 11), px, py + 31); }
      });
      for (let i = arcs.length - 1; i >= 0; i--) { const a = arcs[i]; a.t += dt * 4.5 * Math.sqrt(vite); if (a.t >= 1) { arcs.splice(i, 1); continue; } const [px, py] = a.p, R = a.crit ? 58 : 42; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(px - a.dir * 8, py - 50); c.scale(a.dir, 1); c.globalAlpha = 1 - a.t; c.fillStyle = a.coul ? a.coul : a.dir > 0 ? (a.crit ? '#ffd65a' : '#dbeeff') : '#ff8a66'; const u = -1.5 + a.t * 1.1, v = u + 1.7; c.beginPath(); c.arc(0, 0, R, u, v); c.arc(-9, 0, R * 0.86, v, u, true); c.fill(); c.restore(); }
      for (let i = eclairs.length - 1; i >= 0; i--) { const q = eclairs[i]; q.t += dt * 3; if (q.t > 1) { eclairs.splice(i, 1); continue; } c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - q.t; c.lineJoin = 'round'; for (const [w, coul] of [[8, 'rgba(255,220,80,.5)'], [2.6, '#fffbe0']]) { c.lineWidth = w; c.strokeStyle = coul; c.beginPath(); c.moveTo(q.x + 20, 0); for (let j = 1; j < 8; j++) c.lineTo(q.x + Math.sin(j * 5.3 + q.x) * 18, q.y * j / 7); c.stroke(); } c.restore(); }
      for (let i = eclats.length - 1; i >= 0; i--) { const q = eclats[i]; q.t += dt; if (q.t > q.d) { eclats.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 260 * dt; c.globalAlpha = 1 - q.t / q.d; c.fillStyle = q.coul; c.beginPath(); c.arc(q.x, q.y, q.r, 0, 6.3); c.fill(); } c.globalAlpha = 1;
      c.restore();
      if (voiles.rouge > 0) { const g = c.createRadialGradient(180, H / 2, 80, 180, H / 2, H * 0.62); g.addColorStop(0, 'rgba(150,10,0,0)'); g.addColorStop(1, `rgba(150,10,0,${voiles.rouge * 0.6})`); c.fillStyle = g; c.fillRect(0, 0, 360, H); }
      if (voiles.noir > 0) { c.fillStyle = `rgba(8,4,6,${voiles.noir})`; c.fillRect(0, 0, 360, H); }
      for (const k of chiffres) { const q = (t - k.t) / 0.9; if (q > 1) continue; c.globalAlpha = 1 - q * q; c.font = `800 ${k.gros}px Georgia,serif`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#120a0b'; c.strokeText(k.txt, k.x, k.y - q * 32); c.fillStyle = k.coul; c.fillText(k.txt, k.x, k.y - q * 32); c.globalAlpha = 1; }
      c.font = '700 20px Georgia,serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#120a0b'; c.strokeText(x.mission.nom, 180, 44, 320); c.fillStyle = '#f6e7c8'; c.fillText(x.mission.nom, 180, 44, 320);
      if (x.fin === 'victoire' || x.fin === 'aneanti') { c.fillStyle = x.fin === 'victoire' ? '#ffc04d' : '#c9b0b0'; c.font = '700 44px Georgia,serif'; const s = x.fin === 'victoire' ? 'Victoire' : 'Silence…'; c.strokeText(s, 180, H * 0.32); c.fillText(s, 180, H * 0.32); }
      requestAnimationFrame(image);
    }
    requestAnimationFrame(image);
  });
}
