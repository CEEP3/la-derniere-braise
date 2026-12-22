// L'expédition à l'écran : déroule les événements du moteur, avec retraite et potion.
import { MONSTRES, METIERS } from './donnees.js';
import { decorDonjon, dessinerHeros, dessinerMonstre } from './dessin.js';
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
    const anim = {}, chiffres = [], reel = (id) => e.heros.find((h) => h.id === id);
    const A = (k) => (anim[k] ||= { coup: 0, touche: 0, mort: 0 });
    const corps = x.heros.map((u) => reel(u.id)), nom = (id) => x.heros.find((h) => h.id === id).nom;
    const placeH = (i) => [x.heros.length > 1 ? 58 + i * 62 : 88, H * 0.72 + (i % 2) * 26];
    const placeM = (i, n) => [n > 1 ? 232 + i * (n > 2 ? 46 : 74) : 272, H * 0.72 + (i % 2) * 24];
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
        if (k.t === 'salle') { for (const q of Object.keys(anim)) if (q[0] === 'm') delete anim[q]; const l = x.mission.salles[k.n].map((q) => MONSTRES[q].nom); dire(`Salle ${k.n + 1} sur ${x.mission.salles.length} : ${l.join(', ')}.`); attente = 1.3; }
        else if (k.t === 'peur') { dire(`${h} tremble de peur !`); chiffre('Peur !', placeH(iH(k.h)), '#c9a6ff', 20); jouer('peur'); attente = 1; }
        else if (k.t === 'frappe') { A('h' + k.de).coup = 1; A('m' + k.sur).touche = 1; chiffre(k.crit ? `${k.d} !` : k.d, placeM(k.sur, M.length), k.crit ? '#ffd65a' : '#fff', k.crit ? 34 : 24); jouer('frappe'); if (k.crit) dire(`Coup magistral de ${nom(k.de)} !`); }
        else if (k.t === 'tue') { A('m' + k.m).mort = 0.01; dire(`${nom(k.de)} abat ${MONSTRES[k.k].le}.`); }
        else if (k.t === 'coup') { A('m' + k.de).coup = 1; A('h' + k.sur).touche = 1; chiffre(`-${k.d}`, placeH(iH(k.sur)), '#ff8d76'); jouer('coup'); }
        else if (k.t === 'soin') { dire(`${nom(k.de)} soigne ${h}.`); chiffre(`+${k.s}`, placeH(iH(k.h)), '#8fd18a'); jouer('soin'); }
        else if (k.t === 'tombe') { dire(`${h} est à terre !`); jouer('tombe'); navigator.vibrate?.(80); attente = 1.3; }
        else if (k.t === 'agonie') { dire(`${h} faiblit… Vite !`); chiffre(k.reste, placeH(iH(k.h)), '#ff8d76', 32); attente = 1.25; }
        else if (k.t === 'mort') { dire(`${h} ne se relèvera pas.`); jouer('mort'); attente = 2.4; }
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
      c.setTransform(ech, 0, 0, ech, 0, 0); decorDonjon(c, 360, H, x.mission.decor, t, H * 0.68);
      const marche = x.fin === 'victoire' || x.fin === 'retraite' ? Math.min(1, sortie / 1.6) * (x.fin === 'victoire' ? 260 : -230) : 0;
      x.monstres.forEach((m, i) => {
        const a = A('m' + i); if (a.mort >= 1 || (m.pv <= 0 && !a.mort)) return;
        const [px, py] = placeM(i, x.monstres.length); c.globalAlpha = 1 - a.mort;
        const s = x.monstres.length > 2 ? 0.98 : 1.18; dessinerMonstre(c, m.k, px - a.coup * 26 + a.touche * 9, py + a.mort * 12, s, t, { coup: a.coup, rage: m.rage }); c.globalAlpha = 1;
        if (m.pv > 0) vie(px, py + 10, m.pv, m.max, MONSTRES[m.k].unique ? 110 : 42, '#e0705a');
      });
      x.heros.forEach((u, i) => {
        const [px, py] = placeH(i), a = A('h' + u.id), h = corps[i];
        if (u.mort) c.globalAlpha = 0.45;
        dessinerHeros(c, h, px + a.coup * 26 - a.touche * 8 + (u.tombe ? 0 : marche), py, 1.12, { t, coup: a.coup, couche: u.tombe, peur: u.peur > 0, arme: u.arme && !u.arme.casse ? pieceDe(e, h.arme) : null, bouclier: u.bouclier && !u.bouclier.casse ? pieceDe(e, h.bouclier) : null });
        c.globalAlpha = 1;
        if (!marche && !u.mort) { vie(px, py + 10, u.pv, u.max, 46, u.pv < u.max * 0.3 ? '#ffb347' : '#8fd18a'); c.font = '700 13px system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#120a0b'; c.strokeText(u.nom.slice(0, 11), px, py + 31); c.fillStyle = '#f6e7c8'; c.fillText(u.nom.slice(0, 11), px, py + 31); }
      });
      for (const k of chiffres) { const q = (t - k.t) / 0.9; if (q > 1) continue; c.globalAlpha = 1 - q * q; c.font = `800 ${k.gros}px Georgia,serif`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#120a0b'; c.strokeText(k.txt, k.x, k.y - q * 32); c.fillStyle = k.coul; c.fillText(k.txt, k.x, k.y - q * 32); c.globalAlpha = 1; }
      c.font = '700 20px Georgia,serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#120a0b'; c.strokeText(x.mission.nom, 180, 44, 320); c.fillStyle = '#f6e7c8'; c.fillText(x.mission.nom, 180, 44, 320);
      if (x.fin === 'victoire' || x.fin === 'aneanti') { c.fillStyle = x.fin === 'victoire' ? '#ffc04d' : '#c9b0b0'; c.font = '700 44px Georgia,serif'; const s = x.fin === 'victoire' ? 'Victoire' : 'Silence…'; c.strokeText(s, 180, H * 0.32); c.fillText(s, 180, H * 0.32); }
      requestAnimationFrame(image);
    }
    requestAnimationFrame(image);
  });
}
