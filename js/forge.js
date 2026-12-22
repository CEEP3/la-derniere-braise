// La forge au doigt : chauffer, marteler, tremper. Renvoie un score de 0 à 1.
import { silhouettes, enclume, flamme, lueur, nuance, fondGeste, litBraises, cuve, gros_marteau } from './dessin.js';
import { OBJETS } from './donnees.js';
import { jouer } from './son.js';
import { etat as monde } from './monde.js';
import { geste3d } from './geste3d.js';

const POINTS = {
  epee: [[0, 8], [0, -6], [0, -20], [0, -33], [0, -46], [0, -14]],
  hache: [[2, -30], [18, -34], [28, -44], [28, -12], [31, -27]],
  baton: [[0, -46], [0, 18], [0, -16], [0, -46], [0, 2]],
  bouclier: [[0, -30], [22, -24], [18, 12], [0, 30], [-18, 12], [-22, -24]],
  armure: [[-20, -26], [20, -26], [-16, -4], [16, -4], [-14, 20], [14, 20], [0, 32]],
};
const RYTHME = { epee: 0.82, hache: 1.15, baton: 0.88, bouclier: 0.95, armure: 0.9 };
const borne = (x) => Math.max(0, Math.min(1, x));

// Couleur du métal selon sa chaleur (0 à 1).
export function chaleur(t) {
  const p = [[0, 90, 88, 92], [0.35, 130, 40, 30], [0.6, 225, 80, 25], [0.78, 255, 160, 45], [1, 255, 245, 200]];
  const i = Math.max(1, p.findIndex((x) => x[0] >= t)), a = p[i - 1], b = p[i], k = borne((t - a[0]) / (b[0] - a[0]));
  return '#' + [1, 2, 3].map((n) => Math.round(a[n] + (b[n] - a[n]) * k).toString(16).padStart(2, '0')).join('');
}

export function forgeAuDoigt(toile, { type, style, metal: matiere, outils, marque }) {
  return new Promise((fini) => {
    const c = toile.getContext('2d'); let vue = null;
    const ouvrir3d = () => { try { return geste3d(toile.parentElement, toile, { type, style, metal: matiere, outils, marque }, POINTS[type]); } catch (x) { console.warn('Geste simple :', x.message); return null; } };
    let L, H, ech, avant = 0, temps = 0, etape = 'chauffe', debut = 0, vivant = true;
    let temp = 0.08, appui = false, dansFeu = false, coup = 0, frappes = [], messages = [], etincelles = [], secousse = 0, trempe = 0, marteau = 0, plonge = 0;
    const notes = { chauffe: 0, marteau: 0, trempe: 0 }, coups = OBJETS[type].coups;
    const largeurFeu = 0.075 + outils.fourneau * 0.014, tolerance = 0.17 + outils.enclume * 0.035, largeurBac = 0.1 + outils.bac * 0.025;
    const IDEAL = 0.78, S = 2.5;
    function taille() { const r = toile.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); toile.width = r.width * d; toile.height = r.height * d; ech = toile.width / 360; L = 360; H = toile.height / ech; }
    taille(); addEventListener('resize', taille);
    if (monde.pret) vue = ouvrir3d();
    const dire = (txt, coul, x = 180, y = H * 0.3) => messages.push({ txt, coul, x, y, t: temps });
    const position = (i) => { if (vue) return vue.point(i); const [x, y] = POINTS[type][i % POINTS[type].length]; return [180 + x * S, H * 0.5 + y * S]; };
    const mot = (n) => (n > 0.88 ? ['Parfait !', '#ffd65a'] : n > 0.6 ? ['Bien', '#8fd18a'] : n > 0.3 ? ['Moyen', '#e8dcc4'] : ['Raté…', '#e0705a']);
    function passer(e) { etape = e; debut = temps; }

    function finChauffe() {
      const ecart = Math.abs(temp - IDEAL);
      notes.chauffe = borne(1 - Math.max(0, ecart - largeurFeu * 0.35) / 0.32);
      dire(temp > IDEAL + 0.13 ? 'Trop chaud !' : temp < IDEAL - 0.16 ? 'Trop froid…' : mot(notes.chauffe)[0], mot(notes.chauffe)[1]);
      passer('attente1'); jouer(notes.chauffe > 0.6 ? 'soin' : 'rate');
    }
    function frapper(x, y) {
      const [px, py] = position(coup), dt = temps - debut - RYTHME[type], loin = Math.hypot(x - px, y - py);
      if (dt < -RYTHME[type] * 0.6) return;
      const n = borne(1.12 - Math.abs(dt) / (tolerance * 2)) * borne(1.35 - loin / 75);
      noter(n, px, py);
    }
    function noter(n, px, py) {
      frappes.push(n); marteau = 1; secousse = n > 0.3 ? 5 : 2; jouer(n > 0.3 ? 'marteau' : 'rate'); navigator.vibrate?.(n > 0.6 ? 25 : 10);
      dire(...mot(n), px, py - 40); vue?.frappe(coup, n);
      if (!vue) for (let i = 0; i < 6 + n * 18; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 190; etincelles.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, t: 0 }); }
      coup++; debut = temps;
      if (coup >= coups) { notes.marteau = frappes.reduce((a, b) => a + b, 0) / coups; passer('attente2'); }
    }
    const curseur = () => 0.5 + 0.5 * Math.sin((temps - debut) * 2.7 - Math.PI / 2);
    function bas(ev) {
      ev.preventDefault();
      const r = toile.getBoundingClientRect(), x = (ev.clientX - r.left) * 360 / r.width, y = (ev.clientY - r.top) * 360 / r.width;
      if (etape === 'chauffe') { appui = true; dansFeu = true; jouer('feu'); }
      else if (etape === 'marteau') frapper(x, y);
      else if (etape === 'trempe') {
        const e = Math.abs(curseur() - 0.62); notes.trempe = borne(1 - Math.max(0, e - largeurBac * 0.35) / 0.36);
        dire(...mot(notes.trempe)); plonge = 0.001; passer('fin'); jouer('trempe');
      }
    }
    function haut() { if (etape === 'chauffe' && appui) { appui = false; if (temp > 0.3) finChauffe(); } }
    toile.addEventListener('pointerdown', bas); addEventListener('pointerup', haut); addEventListener('pointercancel', haut);
    function terminer() {
      vivant = false; vue?.fermer(); removeEventListener('resize', taille); toile.removeEventListener('pointerdown', bas); removeEventListener('pointerup', haut); removeEventListener('pointercancel', haut);
      fini({ score: notes.chauffe * 0.25 + notes.marteau * 0.5 + notes.trempe * 0.25, notes });
    }

    // La pièce brûlante : du lingot vers sa forme finale, coup après coup.
    function metal(av) {
      const f = silhouettes[type], n = f.length, coul = chaleur(etape === 'chauffe' ? temp : Math.max(0.52, temp - coup * 0.03));
      c.save(); c.translate(180, H * 0.5); c.scale(S, S); c.beginPath();
      f.forEach(([x, y], i) => {
        const a = Math.atan2(y - (type === 'hache' ? -28 : -8), x - (type === 'hache' ? 10 : 0)), r = 1 / Math.max(Math.abs(Math.cos(a)) / 17, Math.abs(Math.sin(a)) / 24);
        const lx = (type === 'hache' ? 10 : 0) + Math.cos(a) * r, ly = (type === 'hache' ? -28 : -8) + Math.sin(a) * r, X = lx + (x - lx) * av, Y = ly + (y - ly) * av;
        i ? c.lineTo(X, Y) : c.moveTo(X, Y);
      });
      c.closePath(); const gm = c.createLinearGradient(-26, -40, 26, 30); gm.addColorStop(0, nuance(coul, 55)); gm.addColorStop(0.4, nuance(coul, 12)); gm.addColorStop(0.55, nuance(coul, -28)); gm.addColorStop(1, nuance(coul, -8)); c.fillStyle = gm; c.fill(); c.lineWidth = 1.8; c.strokeStyle = nuance(coul, -100); c.lineJoin = 'round'; c.stroke(); c.clip(); c.lineWidth = 3; c.strokeStyle = nuance(coul, 85); c.globalAlpha = 0.6; c.translate(1.6, 1.6); c.stroke(); c.restore(); lueur(c, 180, H * 0.5 - 30, 130, '255,120,30', 0.25 + temp * 0.4);
      return n;
    }
    function texte(t, y, taille = 22, coul = '#f6e7c8') { c.font = `700 ${taille}px Georgia,serif`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = 'rgba(20,10,8,.8)'; c.strokeText(t, 180, y); c.fillStyle = coul; c.fillText(t, 180, y); }
    function jauge(v, centre, demi, degrade) {
      const x = 40, y = H - 118, l = 280, g = c.createLinearGradient(x, 0, x + l, 0); degrade.forEach((k, i) => g.addColorStop(i / (degrade.length - 1), k));
      c.fillStyle = '#160d0b'; c.beginPath(); c.roundRect(x - 6, y - 6, l + 12, 38, 12); c.fill(); c.fillStyle = g; c.beginPath(); c.roundRect(x, y, l, 26, 8); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(x + (centre - demi) * l, y - 5, demi * 2 * l, 36);
      const X = x + borne(v) * l; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(X, y + 2); c.lineTo(X - 10, y - 16); c.lineTo(X + 10, y - 16); c.fill(); c.fillRect(X - 1.5, y, 3, 26);
    }
    function image(ms) {
      if (!vivant) return;
      const dt = Math.min(0.05, (ms - (avant || ms)) / 1000); avant = ms; temps += dt; const t = temps;
      if (etape === 'chauffe') { if (appui) { temp += dt * (0.2 + temp * 0.33); if (temp >= 1.02) { appui = false; temp = 1; finChauffe(); } } else if (temp > 0.08) temp -= dt * 0.1; }
      if (etape === 'attente1' && t - debut > 0.9) passer('marteau');
      if (etape === 'marteau' && t - debut > RYTHME[type] + tolerance * 2.3) noter(0, ...position(coup));
      if (etape === 'attente2' && t - debut > 0.8) passer('trempe');
      if (etape === 'fin') { plonge = Math.min(1, plonge + dt * 2.2); if (t - debut > 1.5) return terminer(); }
      secousse *= 0.85; marteau = Math.max(0, marteau - dt * 5);

      c.setTransform(ech, 0, 0, ech, 0, 0);
      if (vue && !monde.pret) vue = null; // la 3D vient d'être perdue : on finit avec les dessins
      if (vue) { c.clearRect(0, 0, L, H); c.save(); vue.maj(dt, { etape, temp, appui, av: 0.08 + 0.92 * coup / coups, coup, marteau, plonge, secousse, approche: (t - debut) / RYTHME[type] }); const o = c.createRadialGradient(180, H * 0.5, H * 0.3, 180, H * 0.5, H * 0.72); o.addColorStop(0, 'rgba(14,6,6,0)'); o.addColorStop(1, 'rgba(14,6,6,.72)'); c.fillStyle = o; c.fillRect(0, 0, L, H); }
      else {
      const foyer = etape === 'chauffe' || etape === 'attente1'; fondGeste(c, H, foyer, t);
      c.save(); c.translate((Math.random() - 0.5) * secousse, (Math.random() - 0.5) * secousse);
      if (etape === 'chauffe' || etape === 'attente1') {
        lueur(c, 180, H * 0.62, 300, '255,130,45', 0.35 + (appui ? 0.25 : 0));
        for (const [d, s] of [[-118, 1.7], [118, 1.8], [-58, 2.5], [62, 2.4]]) flamme(c, 180 + d, H * 0.75, s * (appui ? 1.4 : 1), t + d, 1);
        metal(0.08); c.globalAlpha = 0.85; flamme(c, 180, H * 0.78, 2.1, t, appui ? 1.35 : 0.8); c.globalAlpha = 1; litBraises(c, H, t);
      } else {
        lueur(c, 180, H * 0.5, 280, '255,130,45', 0.45);
        enclume(c, 188, H * 0.5 + 250, 3.6);
        const av = 0.08 + 0.92 * coup / coups;
        if (etape === 'fin') {
          cuve(c, H * 0.57, t, plonge);
          c.save(); c.beginPath(); c.rect(0, 0, L, H * 0.57 + 8); c.clip(); c.translate(0, -60 + plonge * 190); metal(1); c.restore();
          for (let i = 0; i < 16; i++) { const p = (t * 0.7 + i * 0.13) % 1; c.globalAlpha = (1 - p) * 0.28 * plonge; c.fillStyle = '#eef4f6'; c.beginPath(); c.arc(100 + (i * 37) % 160 + Math.sin(t * 2 + i) * 12, H * 0.55 - p * 230, 16 + p * 34, 0, 6.3); c.fill(); } c.globalAlpha = 1;
        } else metal(av);
      }
      }
      if (etape === 'marteau') {
        const [x, y] = position(coup), p = (t - debut) / RYTHME[type];
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x, y, 15, 0, 6.3); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
        c.strokeStyle = Math.abs(p - 1) < 0.2 ? '#ffd65a' : '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 15 + Math.max(0, 1 - p) * 72, 0, 6.3); c.stroke();
      }
      if (!vue && marteau > 0 && coup) { const [x, y] = position(coup - 1); gros_marteau(c, x + 12, y - 34 - (1 - marteau) * 60, -0.35 - (1 - marteau) * 0.5); }
      etincelles = etincelles.filter((s) => (s.t += dt) < 0.7);
      for (const s of etincelles) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 420 * dt; c.globalAlpha = 1 - s.t / 0.7; c.strokeStyle = '#ffd98a'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.vx * 0.035, s.y - s.vy * 0.035); c.stroke(); } c.globalAlpha = 1;
      c.restore();

      const haut1 = Math.max(74, H * 0.11);
      if (etape === 'chauffe') { texte('1. Chauffer', haut1); texte(dansFeu ? 'Relâche dans la zone blanche !' : 'Garde le doigt appuyé pour souffler', haut1 + 28, 16); jauge(temp, IDEAL, largeurFeu, ['#5a585c', '#82281e', '#e15019', '#ffa02d', '#fff5c8']); }
      else if (etape === 'marteau' || etape === 'attente1') { texte('2. Marteler', haut1); texte('Touche le point quand le cercle se referme', haut1 + 28, 16); for (let i = 0; i < coups; i++) { c.fillStyle = i < frappes.length ? mot(frappes[i])[1] : 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(180 + (i - (coups - 1) / 2) * 24, H - 60, 8, 0, 6.3); c.fill(); } }
      else { texte('3. Tremper', haut1); texte(etape === 'fin' ? 'Pschhhh…' : 'Touche quand la flèche est dans la zone', haut1 + 28, 16); if (etape === 'trempe') jauge(curseur(), 0.62, largeurBac, ['#ffa02d', '#a86a5a', '#3f86ad', '#a86a5a', '#5a585c']); }
      messages = messages.filter((m) => t - m.t < 0.95);
      for (const m of messages) { const k = (t - m.t) / 0.95; c.globalAlpha = 1 - k * k; c.font = '800 27px Georgia,serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#1b0f0c'; const X = Math.max(70, Math.min(290, m.x)); c.strokeText(m.txt, X, m.y - k * 34); c.fillStyle = m.coul; c.fillText(m.txt, X, m.y - k * 34); c.globalAlpha = 1; }
      requestAnimationFrame(image);
    }
    requestAnimationFrame(image);
    toile.__forge = { etat: () => ({ etape, temp, coup, dt: temps - debut - RYTHME[type], point: position(coup), curseur: etape === 'trempe' ? curseur() : 0 }) }; // pour les essais
  });
}
