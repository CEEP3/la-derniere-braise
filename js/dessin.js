// Tous les dessins du jeu, faits au canevas 2D (aucune image).
import { APPARENCE, POMMEAUX, QUALITES, MONSTRES } from './donnees.js';

const TAU = Math.PI * 2;
const ENCRE = '#241712';
function forme(c, pts, ferme = true) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (ferme) c.closePath(); }
function rond(c, x, y, r, ry = r, rot = 0) { c.beginPath(); c.ellipse(x, y, r, ry, rot, 0, TAU); }
function peindre(c, couleur, trait = 3) { c.fillStyle = couleur; c.fill(); if (trait) { c.lineWidth = trait; c.strokeStyle = ENCRE; c.lineJoin = 'round'; c.stroke(); } }
function boite(c, x, y, l, h, r) { c.beginPath(); c.roundRect(x, y, l, h, r); }
export function nuance(hex, n) {
  const v = parseInt(hex.slice(1), 16), f = (d) => Math.max(0, Math.min(255, ((v >> d) & 255) + n));
  return `rgb(${f(16)},${f(8)},${f(0)})`;
}

// --- Les pièces forgées. Repère : 100 unités de haut, garde au centre. ---
const METAL = ['#8d8782', '#a9b0b5', '#bcc8d0', '#cfe0ea', '#eef4f6'];
export const silhouettes = {
  epee: [[-6, 14], [-7, -40], [0, -54], [7, -40], [6, 14]],
  hache: [[-4, -46], [4, -46], [8, -42], [30, -50], [36, -26], [30, -4], [8, -16], [-4, -12], [-12, -28]],
  bouclier: [[-30, -36], [0, -44], [30, -36], [29, 6], [0, 42], [-29, 6]],
};
export function dessinerPiece(c, p, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const m = METAL[p.qualite], pom = POMMEAUX[p.pommeau] || POMMEAUX[0], gros = p.style === 'lourd' ? 1.18 : p.style === 'leger' ? 0.86 : 1;
  if (p.qualite >= 3) { c.shadowColor = QUALITES[p.qualite].couleur; c.shadowBlur = 14; }
  if (p.type === 'epee') {
    c.save(); c.scale(gros, 1); forme(c, silhouettes.epee); peindre(c, m); c.restore();
    c.shadowBlur = 0;
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-4 * gros, -40, 3, 52);
    boite(c, -5, 16, 10, 24, 3); peindre(c, '#6b4227', 2.5);
    c.strokeStyle = '#3f2616'; c.lineWidth = 1.5; for (let i = 21; i < 38; i += 5) { c.beginPath(); c.moveTo(-5, i); c.lineTo(5, i - 3); c.stroke(); }
    boite(c, -18, 11, 36, 7, 3); peindre(c, p.qualite >= 2 ? '#c99a3f' : '#6f6a66', 2.5);
    rond(c, 0, 44, 6); peindre(c, pom, 2.5);
  } else if (p.type === 'hache') {
    boite(c, -4, -48, 8, 98, 3); peindre(c, '#7a4d2c', 2.5);
    c.save(); c.scale(gros, gros); forme(c, silhouettes.hache); peindre(c, m); c.restore();
    c.shadowBlur = 0;
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(27 * gros, -44 * gros); c.lineTo(32 * gros, -26 * gros); c.lineTo(27 * gros, -9 * gros); c.stroke();
    boite(c, -5, 26, 10, 14, 2); peindre(c, pom, 2);
    if (p.qualite >= 2) { rond(c, 6, -28, 4); peindre(c, '#c99a3f', 2); }
  } else {
    c.save(); c.scale(gros, gros); forme(c, silhouettes.bouclier); peindre(c, m); c.shadowBlur = 0;
    c.save(); c.scale(0.8, 0.8); forme(c, silhouettes.bouclier); peindre(c, pom, 2); c.restore();
    c.strokeStyle = m; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -33); c.lineTo(0, 31); c.moveTo(-23, -8); c.lineTo(23, -8); c.stroke();
    rond(c, 0, -8, 9); peindre(c, p.qualite >= 2 ? '#c99a3f' : m, 2.5); c.restore();
  }
  if (p.etat < 70) { // marques d'usure
    c.strokeStyle = 'rgba(36,23,18,.75)'; c.lineWidth = 1.6; const n = p.etat < 35 ? 5 : 3;
    for (let i = 0; i < n; i++) { const yy = -38 + i * 10, xx = p.type === 'hache' ? 14 : -4; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 8, yy + 5); c.stroke(); }
  }
  c.restore();
}

// --- Les héros. Repère : pieds en (0,0), environ 100 unités de haut. ---
export function dessinerHeros(c, h, x, y, s, o = {}) {
  const A = APPARENCE, peau = A.peau[h.app.peau], chev = A.cheveux[h.app.cheveux], tenue = A.tenue[h.app.tenue], coif = A.coiffure[h.app.coiffure];
  const souffle = Math.sin((o.t || 0) * 2.4 + h.id) * 1.2, bras = o.coup || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.28)'; rond(c, 0, 1, 26, 6); c.fill();
  if (o.couche) { c.translate(-34, -10); c.rotate(-Math.PI / 2); c.translate(0, 34); }
  if (h.metier === 'rodeur' || coif === 'capuche') { forme(c, [[-19, -44 + souffle], [19, -44 + souffle], [25, -9], [-25, -9]]); peindre(c, nuance(tenue, -38)); }
  for (const d of [-8, 8]) { boite(c, d - 6, -18, 12, 17, 4); peindre(c, '#4a3426'); }
  c.translate(0, souffle * 0.5);
  if (o.bouclier) { c.save(); c.translate(24, -28); dessinerPiece(c, o.bouclier, 0, 0, 0.42); c.restore(); }
  boite(c, -18, -48, 36, 35, 11); peindre(c, tenue);
  c.fillStyle = nuance(tenue, 26); boite(c, -5, -46, 10, 31, 3); c.fill();
  if (h.metier === 'guerrier') { boite(c, -22, -49, 14, 12, 5); peindre(c, '#9aa1a6', 2.5); boite(c, 8, -49, 14, 12, 5); peindre(c, '#9aa1a6', 2.5); }
  if (h.metier === 'soigneur') { c.fillStyle = '#f3e7cd'; c.fillRect(-2.5, -41, 5, 15); c.fillRect(-7, -36, 14, 5); }
  c.fillStyle = '#3a2417'; c.fillRect(-18, -23, 36, 5); c.fillStyle = '#d5a243'; c.fillRect(-4, -24, 8, 7);
  // bras droit + arme
  c.save(); c.translate(-19, -40); c.rotate(-0.15 - bras * 1.9);
  if (o.arme) dessinerPiece(c, o.arme, -7, 6, 0.62, -0.35);
  boite(c, -6, -2, 11, 22, 5); peindre(c, nuance(tenue, -16)); rond(c, -1, 21, 6); peindre(c, peau, 2.5);
  c.restore();
  if (!o.bouclier) { boite(c, 14, -42, 11, 22, 5); peindre(c, nuance(tenue, -16)); rond(c, 19, -19, 6); peindre(c, peau, 2.5); }
  // tête
  if (coif === 'long') { boite(c, -23, -84, 46, 46, 17); peindre(c, chev); }
  if (coif === 'tresses') for (const d of [-20, 20]) { for (let i = 0; i < 3; i++) { rond(c, d, -56 + i * 9, 6 - i); peindre(c, chev, 2.5); } }
  rond(c, 0, -67, 21, 20); peindre(c, peau);
  if (h.app.barbe) { c.beginPath(); c.moveTo(-19, -65); c.quadraticCurveTo(-15, -38, 0, -37); c.quadraticCurveTo(15, -38, 19, -65); c.quadraticCurveTo(9, -56, 0, -58); c.quadraticCurveTo(-9, -56, -19, -65); peindre(c, chev, 2.5); }
  const cligne = ((o.t || 0) + h.id) % 4 < 0.12 || o.couche;
  c.fillStyle = ENCRE;
  for (const d of [-7, 8]) { if (cligne) c.fillRect(d - 3, -67, 6, 2); else { rond(c, d, -67, 2.6, o.peur ? 4 : 3.4); c.fill(); } }
  c.strokeStyle = ENCRE; c.lineWidth = 2; c.beginPath();
  if (o.peur) c.ellipse(1, -54, 3, 4, 0, 0, TAU); else c.arc(1, -58, 5, 0.3, Math.PI - 0.3);
  c.stroke();
  if (coif !== 'chauve' && coif !== 'capuche') {
    c.beginPath(); c.moveTo(-22, -66); c.quadraticCurveTo(-25, -91, 0, -92); c.quadraticCurveTo(25, -91, 22, -66); c.quadraticCurveTo(15, -79, 3, -77); c.quadraticCurveTo(-8, -82, -22, -66); peindre(c, chev);
    if (coif === 'crete') { forme(c, [[-10, -87], [-8, -104], [-1, -94], [4, -107], [8, -93], [16, -99], [13, -84]]); peindre(c, chev); }
  }
  if (coif === 'capuche') { c.beginPath(); c.moveTo(-23, -52); c.quadraticCurveTo(-31, -92, 2, -97); c.quadraticCurveTo(31, -90, 23, -52); c.quadraticCurveTo(21, -81, 0, -82); c.quadraticCurveTo(-21, -81, -23, -52); peindre(c, nuance(tenue, -22)); }
  c.restore();
}

// --- Les monstres. Pieds en (0,0), tournés vers la gauche. ---
export function dessinerMonstre(c, k, x, y, s, t = 0, o = {}) {
  const m = MONSTRES[k], b = Math.sin(t * 3 + x) * 1.5;
  c.save(); c.translate(x, y); c.scale(s * m.taille, s * m.taille);
  c.fillStyle = 'rgba(0,0,0,.3)'; rond(c, 0, 1, 32, 7); c.fill();
  c.translate(0, b * 0.4);
  if (k === 'rat' || k === 'loup' || k === 'croc') {
    const f = { rat: '#7a6a62', loup: '#737b86', croc: '#e6e8ea' }[k], loup = k !== 'rat';
    c.strokeStyle = loup ? ENCRE : '#c98f88'; c.lineCap = 'round'; c.lineWidth = loup ? 15 : 6;
    c.beginPath(); c.moveTo(28, -26); c.quadraticCurveTo(48, -24 - b * 4, 46, loup ? -46 : -14); c.stroke();
    if (loup) { c.strokeStyle = f; c.lineWidth = 9; c.stroke(); }
    for (const [d, n] of [[-16, -20], [16, -20], [-22, 0], [22, 0]]) { boite(c, d - 4, -18, 9, 18, 4); peindre(c, nuance(f, n - 12), 2.5); }
    rond(c, 4, -29, 32, loup ? 18 : 20); peindre(c, f);
    if (loup) { forme(c, [[-24, -42], [-14, -54], [-6, -45], [4, -55], [10, -45], [20, -50], [20, -38]]); peindre(c, nuance(f, 18), 2.5); }
    c.save(); c.translate(-29, -42 + b);
    if (loup) { forme(c, [[2, -10], [6, -28], [15, -9]]); peindre(c, f); forme(c, [[-10, -10], [-8, -27], [3, -12]]); peindre(c, f); }
    else { rond(c, 8, -13, 9); peindre(c, '#c98f88'); }
    rond(c, 0, 0, 17, 14); peindre(c, f);
    forme(c, [[-10, -5], [-30, 3], [-28, 9], [-6, 11]]); peindre(c, nuance(f, 20));
    rond(c, -29, 4, 3.5); peindre(c, ENCRE, 0);
    c.fillStyle = '#fff'; for (const d of [-24, -17, -11]) { forme(c, [[d, 8], [d + 4, 8], [d + 2, 15]]); c.fill(); }
    rond(c, -6, -5, 3.4); peindre(c, k === 'croc' ? '#59c8f5' : '#f2c63c', 2);
    if (k === 'croc') { c.strokeStyle = '#a34b45'; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, -13); c.lineTo(0, 5); c.stroke(); }
    c.restore();
  } else if (k === 'ombre') {
    c.globalAlpha = 0.9; c.shadowColor = '#7f6bff'; c.shadowBlur = 18;
    c.beginPath(); c.moveTo(-26, 0); for (let i = 0; i <= 6; i++) c.lineTo(-26 + i * 9, i % 2 ? -12 + b : 2 + b);
    c.quadraticCurveTo(40, -80, 0, -92); c.quadraticCurveTo(-42, -80, -26, 0); peindre(c, '#2b2447', 2);
    c.shadowBlur = 0; c.strokeStyle = '#2b2447'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-20, -48); c.quadraticCurveTo(-40, -44 + b * 3, -44, -62 + b * 3); c.moveTo(20, -48); c.quadraticCurveTo(38, -38, 42, -54 - b * 3); c.stroke();
    c.fillStyle = '#c9f0ff'; rond(c, -14, -66, 4, 6); c.fill(); rond(c, 3, -66, 4, 6); c.fill();
  } else { // gobelins
    const roi = k === 'grumbar', gros = roi || k === 'brute', f = roi ? '#5f8f45' : gros ? '#77944b' : '#7fae4f', L = gros ? 27 : 17;
    if (roi) { forme(c, [[-26, -58], [26, -58], [36, -3], [-34, -3]]); peindre(c, '#8c2f2f'); }
    for (const d of [-10, 10]) { boite(c, d - 7, -16, 14, 16, 4); peindre(c, '#54392a'); }
    boite(c, -L, -56, L * 2, 44, 14); peindre(c, f);
    boite(c, -L, -34, L * 2, 22, 7); peindre(c, roi ? '#5b3a6e' : '#7a5230');
    if (gros) { boite(c, -L - 5, -60, 18, 14, 6); peindre(c, '#8f8a84'); boite(c, L - 13, -60, 18, 14, 6); peindre(c, '#8f8a84'); }
    c.save(); c.translate(-L, -46); c.rotate(-0.4 + (o.coup || 0) * -1.6 + b * 0.02);
    boite(c, -5, -46, 9, 60, 4); peindre(c, '#6d4527');
    if (gros) { rond(c, 0, -48, 14); peindre(c, '#8f8a84'); c.fillStyle = '#d8d2c4'; for (let i = 0; i < 5; i++) { const a = i * 1.25; rond(c, Math.cos(a) * 14, -48 + Math.sin(a) * 14, 3); c.fill(); } }
    else { forme(c, [[-5, -46], [-9, -66], [2, -74], [6, -46]]); peindre(c, '#a9b0b5'); }
    rond(c, 0, 8, 8); peindre(c, f); c.restore();
    boite(c, L - 4, -48, 13, 26, 6); peindre(c, f);
    c.save(); c.translate(-3, -70);
    forme(c, [[-14, -4], [-44, -17], [-15, 9]]); peindre(c, f); forme(c, [[14, -4], [42, -17], [15, 9]]); peindre(c, f);
    rond(c, 0, 0, gros ? 22 : 20, 18); peindre(c, f);
    forme(c, [[-8, -2], [-23, 8], [-5, 8]]); peindre(c, nuance(f, -18), 2.5);
    for (const d of [-11, 6]) { rond(c, d, -5, 4.6); peindre(c, o.rage ? '#ff5a36' : '#ffe35c', 2); c.fillStyle = ENCRE; rond(c, d - 1, -5, 1.7); c.fill(); }
    c.strokeStyle = ENCRE; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-9, 12); c.quadraticCurveTo(2, 16, 12, 9); c.stroke();
    c.fillStyle = '#fff'; forme(c, [[-3, 13], [2, 13], [0, 6]]); c.fill(); forme(c, [[6, 12], [11, 10], [8, 4]]); c.fill();
    if (roi) { forme(c, [[-19, -13], [-23, -36], [-10, -23], [0, -40], [10, -23], [23, -36], [19, -13]]); peindre(c, '#e6b13e'); rond(c, 0, -20, 4); peindre(c, '#c9483a', 2); }
    c.restore();
  }
  c.restore();
}

// --- Les clients : un buste au comptoir ---
export function dessinerClient(c, cl, x, y, s, t) {
  const a = cl.allure, noble = cl.type === 'noble', garde = cl.type === 'garde';
  dessinerHeros(c, { id: a, metier: garde ? 'guerrier' : 'client', app: { peau: a % 5, cheveux: (a >> 3) % 7, coiffure: garde ? 0 : [0, 1, 2, 5, 0, 1][(a >> 2) % 6], tenue: noble ? 3 : garde ? 2 : [1, 4, 0][a % 3], barbe: a % 4 === 1 ? 1 : 0 } }, x, y, s, { t });
  c.save(); c.translate(x, y + Math.sin(t * 2.4 + a) * 0.6 * s); c.scale(s, s);
  if (garde) { c.beginPath(); c.arc(0, -72, 23, Math.PI, 0); c.closePath(); peindre(c, '#9aa1a6'); boite(c, -26, -75, 52, 6, 3); peindre(c, '#7f868b', 2.5); }
  else if (noble) { boite(c, -18, -106, 36, 22, 5); peindre(c, '#41264f'); boite(c, -27, -87, 54, 7, 3); peindre(c, '#41264f'); c.strokeStyle = '#e8dcc4'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, -88); c.quadraticCurveTo(32, -100, 27, -118); c.stroke(); }
  else { rond(c, 0, -84, 34, 6); peindre(c, '#d9b161'); c.beginPath(); c.arc(0, -86, 16, Math.PI, 0); c.closePath(); peindre(c, '#d9b161'); }
  c.restore();
}

// --- Le feu, les étincelles et les décors ---
export function flamme(c, x, y, s, t, force = 1) {
  for (const [coul, k, d] of [['#c8371c', 1, 0], ['#f07f23', 0.74, 1.3], ['#ffd65a', 0.44, 2.6]]) {
    const h = 62 * k * s * force * (1 + Math.sin(t * 9 + d) * 0.09), l = 25 * k * s;
    c.beginPath(); c.moveTo(x - l, y);
    c.quadraticCurveTo(x - l * 1.25, y - h * 0.45, x - l * 0.25 + Math.sin(t * 7 + d) * 5 * s, y - h * 0.62);
    c.quadraticCurveTo(x + Math.sin(t * 5 + d) * 5 * s, y - h * 0.8, x + Math.sin(t * 6 + d) * 7 * s, y - h);
    c.quadraticCurveTo(x + l * 0.5, y - h * 0.6, x + l * 1.05, y - h * 0.35);
    c.quadraticCurveTo(x + l * 1.2, y, x, y + 4 * s); c.closePath(); c.fillStyle = coul; c.fill();
  }
}
export function lueur(c, x, y, r, coul = '255,150,60', a = 0.5) {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${coul},${a})`); g.addColorStop(1, `rgba(${coul},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
function braises(c, x, y, t, n = 12, h = 150) {
  for (let i = 0; i < n; i++) { const p = (t * 0.28 + i * 0.37) % 1; c.globalAlpha = (1 - p) * 0.9; c.fillStyle = i % 3 ? '#ffb347' : '#ffe08a'; c.fillRect(x + Math.sin(i * 7 + t * 1.6 + p * 4) * (14 + p * 34), y - p * h, 2.6, 2.6); }
  c.globalAlpha = 1;
}
function mur(c, l, h, a, b) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, l, h);
}
function pierres(c, l, h, coul) {
  c.strokeStyle = coul; c.lineWidth = 2;
  for (let y = 0, i = 0; y < h; y += 26, i++) for (let x = (i % 2) * -28; x < l; x += 56) { c.beginPath(); c.roundRect(x + 2, y + 2, 52, 22, 5); c.stroke(); }
}
function planches(c, l, y, h, a) { c.fillStyle = a; c.fillRect(0, y, l, h - y); c.fillStyle = 'rgba(0,0,0,.22)'; for (let i = y + 12; i < h; i += 15) c.fillRect(0, i, l, 2); }
function poutre(c, x, y, l, h) { boite(c, x, y, l, h, 3); peindre(c, '#4b2f1f', 2.5); }
function fenetre(c, x, y, nuit, t) {
  boite(c, x, y, 62, 66, 30); peindre(c, nuit ? '#1b2a52' : '#8fb9d9', 5);
  c.save(); boite(c, x, y, 62, 66, 30); c.clip();
  c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { const p = (t * 0.12 + i * 0.29) % 1; rond(c, x + ((i * 23 + Math.sin(t + i) * 5) % 62), y + p * 68, 1.8); c.fill(); }
  c.restore(); c.strokeStyle = '#4b2f1f'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 31, y); c.lineTo(x + 31, y + 66); c.moveTo(x, y + 36); c.lineTo(x + 62, y + 36); c.stroke();
}
function tonneau(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); boite(c, -19, -46, 38, 46, 9); peindre(c, '#8a5a32'); c.fillStyle = '#4c4a48'; c.fillRect(-19, -38, 38, 5); c.fillRect(-19, -13, 38, 5); c.restore(); }

// Une vue fait toujours 360 unités de large ; h est sa hauteur dans la même unité.
export function decorForge(c, h, t, e) {
  mur(c, 360, h, '#2c1f22', '#4a2f27'); pierres(c, 360, h - 46, 'rgba(0,0,0,.2)'); planches(c, 360, h - 46, h, '#3a261c');
  fenetre(c, 270, 30, e.ouverte && !e.clients.length, t);
  const n = e.outils.fourneau, L = 122 + n * 10, y = h - 40;
  boite(c, 22, y - 128 - n * 6, L, 128 + n * 6, 14); peindre(c, ['#6d5a52', '#74625c', '#6c6a72', '#7c6f86'][n]); pierres2(c, 22, y - 128 - n * 6, L);
  boite(c, 50 + n * 2, -10, 62 + n * 6, h - 158 - n * 6, 4); peindre(c, '#5b4a44');
  c.beginPath(); c.moveTo(42, y - 8); c.lineTo(42, y - 58); c.quadraticCurveTo(22 + L / 2, y - 112, 2 + L, y - 58); c.lineTo(2 + L, y - 8); c.closePath(); peindre(c, '#1a0f0d', 4);
  flamme(c, 22 + L / 2, y - 10, 1.05, t, 1 + n * 0.08); lueur(c, 22 + L / 2, y - 40, 210, '255,140,50', 0.42 + Math.sin(t * 8) * 0.04); braises(c, 22 + L / 2, y - 40, t);
  enclume(c, 232, y + 6, 1);
  tonneau(c, 328, y + 8, 0.95); c.fillStyle = '#4d8fb5'; rond(c, 328, y - 35, 15, 4); c.fill();
  e.pieces.filter((p) => !p.porteur && !p.perdue).slice(-3).forEach((p, i) => dessinerPiece(c, p, 188 + i * 32, h - 182, 0.5, 0));
}
function pierres2(c, x, y, l) { c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + 6, y + 18 + i * 17); c.lineTo(x + l - 6, y + 18 + i * 17); c.stroke(); } }
export function enclume(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); boite(c, -20, -26, 40, 28, 4); peindre(c, '#5d3b24');
  forme(c, [[-46, -58], [34, -58], [34, -46], [16, -40], [14, -28], [22, -22], [-22, -22], [-14, -28], [-16, -40], [-30, -46]]); peindre(c, '#565b63');
  c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-40, -56, 72, 3); c.restore();
}
export function decorBoutique(c, h, t, e) {
  mur(c, 360, h, '#3c2a22', '#6a4730'); for (let i = 0; i < 360; i += 45) { c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(i, 0, 3, h); }
  poutre(c, -5, 6, 370, 13); fenetre(c, 22, 34, e.ouverte && !e.clients.length, t);
  boite(c, 118, 94, 222, 9, 2); peindre(c, '#7d5232'); boite(c, 118, 156, 222, 9, 2); peindre(c, '#7d5232');
  e.pieces.filter((p) => !p.porteur && !p.perdue && !p.garde).slice(0, 12).forEach((p, i) => dessinerPiece(c, p, 136 + (i % 6) * 37, i < 6 ? 66 : 128, 0.5, 0));
  lueur(c, 300, 30, 170, '255,190,100', 0.35);
  if (e.clients[0]) dessinerClient(c, e.clients[0], 82, h - 26, 1.18, t);
  boite(c, -8, h - 48, 376, 60, 6); peindre(c, '#8a5a34'); boite(c, -8, h - 55, 376, 13, 4); peindre(c, '#a87042');
  c.fillStyle = '#e6b13e'; for (let i = 0; i < Math.min(9, Math.ceil(e.or / 30)); i++) { rond(c, 306 + (i % 3) * 13, h - 58 - Math.floor(i / 3) * 5, 6.5, 3); peindre(c, '#e6b13e', 1.5); }
  if (e.clients.length > 1) { c.save(); c.globalAlpha = 0.55; e.clients.slice(1, 4).forEach((k, i) => dessinerClient(c, k, 20 - i * 18, h - 50, 0.72, t + i)); c.restore(); }
}
export function decorTaverne(c, h, t, e) {
  mur(c, 360, h, '#2d1f1c', '#5e3c28'); poutre(c, -5, 0, 370, 14); poutre(c, 172, 10, 14, h); planches(c, 360, h - 44, h, '#4a3021');
  boite(c, 206, h - 172, 136, 134, 10); peindre(c, '#6a5a55'); c.beginPath(); c.moveTo(228, h - 40); c.lineTo(228, h - 98); c.quadraticCurveTo(274, h - 138, 320, h - 98); c.lineTo(320, h - 40); c.closePath(); peindre(c, '#1a0f0d', 4);
  flamme(c, 274, h - 42, 0.95, t); lueur(c, 274, h - 80, 230, '255,150,60', 0.45 + Math.sin(t * 7) * 0.04); braises(c, 274, h - 70, t, 8, 90);
  boite(c, 200, h - 180, 148, 11, 3); peindre(c, '#7d5232');
  const tro = Object.keys(e.vaincus); tro.forEach((k, i) => { c.save(); c.beginPath(); c.rect(212 + i * 66, 16, 64, h - 196); c.clip(); dessinerMonstre(c, k, 250 + i * 62, h - 158, 0.42, 0); c.restore(); });
  tonneau(c, 24, h - 38); tonneau(c, 62, h - 38); tonneau(c, 43, h - 82, 0.9);
  const g = e.heros.slice(0, 4); g.forEach((k, i) => dessinerHeros(c, k, 96 + i * 52, h - 10 + (i % 2) * -8, 0.86, { t, arme: e.pieces.find((p) => p.id === k.arme), bouclier: e.pieces.find((p) => p.id === k.bouclier) }));
}
export function decorCarte(c, h, t, e) {
  c.fillStyle = '#4b2f1f'; c.fillRect(0, 0, 360, h); boite(c, 10, 10, 340, h - 20, 6); peindre(c, '#dcc08d', 3);
  c.fillStyle = 'rgba(120,80,40,.13)'; for (let i = 0; i < 24; i++) { rond(c, (i * 73) % 340 + 10, (i * 47) % (h - 30) + 14, 10 + (i % 4) * 6, 7); c.fill(); }
  const L = { forge: [54, h - 44], lisiere: [122, h - 82], route: [196, h - 48], croc: [178, 58], mine: [288, 74], galeries: [306, h - 60] };
  c.strokeStyle = '#8c5a35'; c.setLineDash([6, 6]); c.lineWidth = 3; c.beginPath(); c.moveTo(...L.forge); for (const k of ['lisiere', 'croc']) c.lineTo(...L[k]); c.moveTo(...L.forge); for (const k of ['route', 'mine']) c.lineTo(...L[k]); c.stroke(); c.setLineDash([]);
  for (let i = 0; i < 9; i++) { const x = 88 + (i % 5) * 19 + (i > 4 ? 9 : 0), y = h - 100 - (i > 4 ? 18 : 0); forme(c, [[x - 9, y], [x, y - 23], [x + 9, y]]); peindre(c, '#5d7d4a', 2); }
  for (const [x, y, s] of [[254, 82, 1], [290, 62, 1.4], [320, 84, 0.9]]) { forme(c, [[x - 25 * s, y], [x, y - 34 * s], [x + 25 * s, y]]); peindre(c, '#8d8782', 2.5); forme(c, [[x - 9 * s, y - 22 * s], [x, y - 34 * s], [x + 9 * s, y - 22 * s]]); peindre(c, '#f4f1ea', 1.5); }
  boite(c, 36, h - 58, 36, 24, 2); peindre(c, '#a4683c', 2.5); forme(c, [[30, h - 56], [54, h - 76], [78, h - 56]]); peindre(c, '#8c2f2f', 2.5); flamme(c, 54, h - 35, 0.2, t);
  const noms = { lisiere: 'La lisière', route: 'La vieille route', croc: 'Tanière', mine: 'La mine' };
  c.font = 'italic 700 12px Georgia,serif'; c.textAlign = 'center';
  for (const [k, n] of Object.entries(noms)) { const ok = k === 'mine' ? e.vaincus.grumbar : e.vaincus[k]; rond(c, ...L[k], 6); peindre(c, ok ? '#4f9d69' : '#c9483a', 2.5); c.fillStyle = '#4a2c18'; c.fillText(n, L[k][0], L[k][1] + 20); }
}
export function decorDonjon(c, l, h, nom, t, sol) {
  if (nom === 'mine') {
    mur(c, l, h, '#14121d', '#33283a');
    c.fillStyle = '#1f1a29'; for (let i = 0; i < 9; i++) { forme(c, [[i * 52 - 30, 0], [i * 52 + 26, 0], [i * 52 - 4 + (i % 3) * 5, 50 + (i * 37) % 70]]); c.fill(); }
    for (const x of [26, l - 38]) { poutre(c, x, 60, 14, sol - 58); lueur(c, x + 7, 128, 120, '255,160,70', 0.42); flamme(c, x + 7, 134, 0.34, t + x); } poutre(c, 10, 52, l - 20, 15);
    for (let i = 0; i < 5; i++) { const x = 70 + i * 55, y = sol - 90 - (i * 31) % 60; forme(c, [[x, y], [x + 7, y - 13], [x + 14, y]]); c.fillStyle = ['#59c8f5', '#b77af0', '#6fe0a0'][i % 3]; c.fill(); }
    c.fillStyle = '#241d2b';
  } else {
    mur(c, l, h, '#16203f', nom === 'route' ? '#6b4a5e' : '#33516a'); c.fillStyle = '#f3ecd2'; rond(c, l - 66, 74, 23); c.fill(); lueur(c, l - 66, 74, 120, '243,236,210', 0.25);
    for (let i = 0; i < 26; i++) { c.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(t + i)); c.fillRect((i * 67) % l, (i * 41) % (sol * 0.5), 2, 2); } c.globalAlpha = 1;
    for (const [n, coul, dy] of [[11, '#1a2c3c', 70], [8, '#12202a', 22]]) for (let i = 0; i < n; i++) { const x = (i + 0.4) * l / n, H = 92 + (i * 53) % 60, y = sol - dy + 30; c.fillStyle = coul; for (let k = 0; k < 3; k++) { forme(c, [[x - 27 + k * 6, y - k * H * 0.27], [x, y - H * 0.5 - k * H * 0.27], [x + 27 - k * 6, y - k * H * 0.27]]); c.fill(); } }
    if (nom === 'route') { for (let i = 0; i < 6; i++) { boite(c, 12 + i * 64, sol - 42, 8, 36, 2); peindre(c, '#4b3527', 2); } boite(c, -5, sol - 34, l + 10, 6, 2); peindre(c, '#4b3527', 2); }
    c.fillStyle = nom === 'route' ? '#4d3d35' : '#22352c';
  }
  c.fillRect(0, sol - 14, l, h); c.fillStyle = 'rgba(0,0,0,.22)'; for (let i = 0; i < 24; i++) { rond(c, (i * 71) % l, sol + 8 + (i * 29) % Math.max(20, h - sol), 9, 3); c.fill(); }
  if (nom !== 'mine') { c.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { const p = (t * 0.07 + i * 0.137) % 1; c.globalAlpha = 0.6; rond(c, (i * 57 + Math.sin(t + i) * 16) % l, p * h, 1.8); c.fill(); } c.globalAlpha = 1; }
}

// --- Vignettes (images mises en réserve) ---
const vues = new Map();
function vignette(cle, l, h, f) {
  if (vues.has(cle)) return vues.get(cle);
  const k = document.createElement('canvas'); k.width = l * 2; k.height = h * 2; const c = k.getContext('2d'); c.scale(2, 2); f(c);
  const u = k.toDataURL(); if (vues.size > 300) vues.clear(); vues.set(cle, u); return u;
}
export const imagePiece = (p) => vignette(`p${p.type}${p.style}${p.qualite}${p.pommeau}${p.etat < 35 ? 2 : p.etat < 70 ? 1 : 0}`, 56, 56, (c) => dessinerPiece(c, p, 28, p.type === 'epee' ? 30 : 28, 0.5, p.type === 'bouclier' ? 0 : 0.6));
export const imageHeros = (h, gris) => vignette(`h${JSON.stringify(h.app)}${h.metier}${gris ? 1 : 0}`, 60, 64, (c) => { if (gris) c.filter = 'grayscale(.8)'; dessinerHeros(c, { ...h, id: 0 }, 30, 88, 0.86, { t: 1 }); });
export const imageMonstre = (k, cache) => vignette(`m${k}${cache ? 1 : 0}`, 60, 60, (c) => { dessinerMonstre(c, k, 32, 55, 0.56 / Math.max(0.85, MONSTRES[k].taille)); if (cache) { c.globalCompositeOperation = 'source-in'; c.fillStyle = '#6b5548'; c.fillRect(0, 0, 60, 60); } });
export const imageTombe = (h) => vignette(`t${h.id}${JSON.stringify(h.app)}${h.bougie ? 1 : 0}`, 96, 116, (c) => {
  c.fillStyle = '#1d2a24'; rond(c, 48, 106, 44, 9); c.fill();
  c.beginPath(); c.moveTo(12, 106); c.lineTo(12, 46); c.quadraticCurveTo(12, 8, 48, 8); c.quadraticCurveTo(84, 8, 84, 46); c.lineTo(84, 106); c.closePath(); peindre(c, '#8a8791');
  c.save(); rond(c, 48, 52, 27); c.fillStyle = '#5f5c68'; c.fill(); c.clip(); dessinerHeros(c, { ...h, id: 0 }, 48, 116, 0.86, { t: 1 }); c.restore(); rond(c, 48, 52, 27); c.strokeStyle = ENCRE; c.lineWidth = 3; c.stroke();
  if (h.bougie) { lueur(c, 78, 90, 26); boite(c, 74, 92, 8, 16, 2); peindre(c, '#f0e6cf', 2); flamme(c, 78, 92, 0.18, 1); }
});
