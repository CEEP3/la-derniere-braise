// Tous les dessins du jeu, faits au canevas 2D (aucune image importée).
// Principe : chaque volume a un dégradé éclairé d'en haut à gauche et un contour de sa propre teinte. Les décors fixes sont
// peints une seule fois dans un calque, puis on ajoute par-dessus ce qui bouge (feu, neige, brume, lumière).
import { TEINTES_MONTURE, montureDe, teinteDe, RARES, GEMMES, RUNES, GARNITURES, APPARENCE, POMMEAUX, QUALITES, MONSTRES, COULEURS_GUILDE, EMBLEMES, BOSS } from './donnees.js';

const TAU = Math.PI * 2;
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const canaux = (hex) => (hex[0] === '#' ? [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) : hex.match(/\d+/g).slice(0, 3).map(Number));
export function nuance(hex, n) { const [r, v, b] = canaux(hex).map((x) => Math.max(0, Math.min(255, Math.round(x + n)))); return `rgb(${r},${v},${b})`; }
export function trace(c, d) { c.beginPath(); for (const [k, ...a] of d) c[{ M: 'moveTo', L: 'lineTo', Q: 'quadraticCurveTo', C: 'bezierCurveTo' }[k]](...a); c.closePath(); }
const poly = (c, p) => trace(c, p.map((q, i) => [i ? 'L' : 'M', ...q]));
const rond = (c, x, y, r, ry = r, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0, r), Math.max(0, ry), rot, 0, TAU); };
const boite = (c, x, y, l, h, r = 3) => { c.beginPath(); c.roundRect(x, y, l, h, r); };
// Remplit le tracé courant comme un volume de centre (x, y) et de rayon r.
function vol(c, coul, x, y, r, trait = 2, f = 1) {
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.55, r * 0.05, x, y, r * 1.35);
  g.addColorStop(0, nuance(coul, 38 * f)); g.addColorStop(0.45, coul); g.addColorStop(1, nuance(coul, -58 * f));
  c.fillStyle = g; c.fill(); if (trait) { c.lineWidth = trait; c.lineJoin = 'round'; c.strokeStyle = nuance(coul, -112); c.stroke(); }
}
function metal(c, coul, x0, y0, x1, y1, trait = 2) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [k, n] of [[0, -34], [0.28, 34], [0.44, 8], [0.52, -26], [0.72, 6], [1, -48]]) g.addColorStop(k, nuance(coul, n));
  c.fillStyle = g; c.fill(); if (trait) { c.lineWidth = trait; c.lineJoin = 'round'; c.strokeStyle = nuance(coul, -125); c.stroke(); }
}
function trait(c, coul, l, ...pts) { c.strokeStyle = coul; c.lineWidth = l; c.lineCap = 'round'; c.beginPath(); pts.forEach(([x, y, a, b], i) => (!i ? c.moveTo(x, y) : a === undefined ? c.lineTo(x, y) : c.quadraticCurveTo(x, y, a, b))); c.stroke(); }
export function lueur(c, x, y, r, coul = '255,150,60', a = 0.5) {
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${coul},${a * 0.75})`); g.addColorStop(0.4, `rgba(${coul},${a * 0.27})`); g.addColorStop(1, `rgba(${coul},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function vignettage(c, l, h, a = 0.6) { const g = c.createRadialGradient(l / 2, h * 0.48, Math.min(l, h) * 0.3, l / 2, h * 0.5, Math.max(l, h) * 0.72); g.addColorStop(0, 'rgba(8,4,6,0)'); g.addColorStop(1, `rgba(8,4,6,${a})`); c.fillStyle = g; c.fillRect(0, 0, l, h); }

// Calques : un décor fixe n'est peint qu'une fois.
const calques = new Map();
function calque(c, cle, l, h, f) {
  const e = Math.max(0.5, c.getTransform().a), k = `${cle}|${Math.round(l)}|${Math.round(h)}|${e.toFixed(2)}`;
  let t = calques.get(k);
  if (!t) { if (calques.size > 9) calques.delete(calques.keys().next().value); t = document.createElement('canvas'); t.width = Math.ceil(l * e); t.height = Math.ceil(h * e); const d = t.getContext('2d'); d.scale(e, e); f(d); calques.set(k, t); }
  c.drawImage(t, 0, 0, t.width / e, t.height / e);
}

// --- Matières ---
function murPierre(c, x, y, l, h, coul, g = 1, taille = 1) {
  const H = 22 * taille; c.save(); c.beginPath(); c.rect(x, y, l, h); c.clip(); c.fillStyle = nuance(coul, -62); c.fillRect(x, y, l, h);
  for (let j = 0; j * H < h; j++) for (let i = 0, X = x - rnd(j + g) * 40; X < x + l; i++) {
    const L = (32 + rnd(i * 7 + j * 13 + g) * 30) * taille, n = (rnd(i * 3 + j * 17 + g) - 0.5) * 30, Y = y + j * H;
    boite(c, X + 1.2, Y + 1.2, L - 2.4, H - 2.4, 4); const d = c.createLinearGradient(0, Y, 0, Y + H); d.addColorStop(0, nuance(coul, n + 14)); d.addColorStop(1, nuance(coul, n - 20)); c.fillStyle = d; c.fill();
    c.fillStyle = 'rgba(255,235,210,.1)'; c.fillRect(X + 5, Y + 2, L - 11, 1.3);
    if (rnd(i * 5 + j + g) > 0.66) { c.fillStyle = 'rgba(0,0,0,.16)'; rond(c, X + L * rnd(i + j), Y + H * 0.6, 2.4, 1.4); c.fill(); }
    X += L;
  }
  c.restore();
}
function bois(c, x, y, l, h, coul, vertical, g = 1, pas = 21) {
  c.save(); c.beginPath(); c.rect(x, y, l, h); c.clip();
  const n = Math.ceil((vertical ? l : h) / pas);
  for (let i = 0; i < n; i++) {
    const a = x + (vertical ? i * pas : 0), b = y + (vertical ? 0 : i * pas), L = vertical ? pas : l, H = vertical ? h : pas, t = (rnd(i + g) - 0.5) * 24;
    const d = vertical ? c.createLinearGradient(a, 0, a + pas, 0) : c.createLinearGradient(0, b, 0, b + pas); d.addColorStop(0, nuance(coul, t + 15)); d.addColorStop(0.82, nuance(coul, t - 6)); d.addColorStop(1, nuance(coul, t - 48)); c.fillStyle = d; c.fillRect(a, b, L, H);
    c.lineWidth = 0.8; for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(20,8,4,${0.1 + rnd(i + k) * 0.13})`; const o = pas * (0.2 + k * 0.25); c.beginPath(); if (vertical) { c.moveTo(a + o, y); c.bezierCurveTo(a + o + 4, y + h * 0.3, a + o - 4, y + h * 0.6, a + o + 2, y + h); } else { c.moveTo(x, b + o); c.bezierCurveTo(x + l * 0.3, b + o + 3, x + l * 0.6, b + o - 3, x + l, b + o + 1); } c.stroke(); }
    if (rnd(i * 9 + g) > 0.55) { const u = vertical ? a + pas / 2 : x + rnd(i + 3) * l, v = vertical ? y + rnd(i + 5) * h : b + pas / 2; rond(c, u, v, 2.6, 3.6); c.fillStyle = nuance(coul, -50); c.fill(); }
  }
  c.restore();
}
function poutre(c, x, y, l, h, coul = '#5a3822') { c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 9; c.shadowOffsetY = 4; c.fillStyle = coul; c.fillRect(x, y, l, h); c.restore(); bois(c, x, y, l, h, coul, h > l, x + y, Math.min(l, h) + 1); c.strokeStyle = nuance(coul, -60); c.lineWidth = 1.5; c.strokeRect(x, y, l, h); }
function tonneau(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.35)'; rond(c, 0, 0, 24, 5); c.fill();
  trace(c, [['M', -16, 0], ['Q', -24, -24, -16, -48], ['L', 16, -48], ['Q', 24, -24, 16, 0]]); const g = c.createLinearGradient(-22, 0, 22, 0); g.addColorStop(0, '#5e3819'); g.addColorStop(0.35, '#b27a43'); g.addColorStop(1, '#4d2d15'); c.fillStyle = g; c.fill(); c.strokeStyle = '#2f1a0c'; c.lineWidth = 1.8; c.stroke();
  for (const X of [-9, 0, 9]) trait(c, 'rgba(40,20,8,.45)', 1, [X, -47], [X * 1.4, -24, X, -1]);
  for (const Y of [-39, -10]) { c.beginPath(); c.moveTo(-19, Y); c.quadraticCurveTo(0, Y + 4, 19, Y); c.lineTo(19, Y + 5); c.quadraticCurveTo(0, Y + 9, -19, Y + 5); c.closePath(); metal(c, '#77726e', -19, 0, 19, 0, 1.2); }
  rond(c, 0, -48, 16, 4.5); vol(c, '#8f6034', 0, -48, 15, 1.5); c.restore();
}
function lanterne(c, x, y, t) { trait(c, '#1f1512', 1.6, [x, y - 24], [x, y - 9]); lueur(c, x, y, 74, '255,185,90', 0.5 + Math.sin(t * 6 + x) * 0.03); boite(c, x - 6, y - 7, 12, 15, 3); c.fillStyle = '#ffdf8c'; c.fill(); c.strokeStyle = '#2b1c12'; c.lineWidth = 2; c.stroke(); poly(c, [[x - 8, y - 7], [x, y - 14], [x + 8, y - 7]]); metal(c, '#6a625c', x - 8, y, x + 8, y, 1.2); }
function fenetre(c, x, y, soir, t) {
  c.save(); trace(c, [['M', x, y + 64], ['L', x, y + 26], ['Q', x, y, x + 27, y], ['Q', x + 54, y, x + 54, y + 26], ['L', x + 54, y + 64]]); c.lineWidth = 9; c.strokeStyle = '#3c2516'; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#7a4f2e'; c.stroke(); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + 64); if (soir) { g.addColorStop(0, '#141d42'); g.addColorStop(1, '#3f4d84'); } else { g.addColorStop(0, '#7fa9d6'); g.addColorStop(1, '#e8dfd0'); } c.fillStyle = g; c.fillRect(x, y, 54, 64);
  c.fillStyle = soir ? '#1b2347' : '#8fa3b8'; poly(c, [[x, y + 64], [x, y + 48], [x + 16, y + 33], [x + 30, y + 50], [x + 42, y + 38], [x + 54, y + 52], [x + 54, y + 64]]); c.fill();
  c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 12; i++) { const p = (t * (0.08 + rnd(i) * 0.08) + rnd(i + 9)) % 1; rond(c, x + ((rnd(i) * 54 + Math.sin(t + i) * 5) + 54) % 54, y + p * 64, 0.8 + rnd(i + 2) * 1.2); c.fill(); }
  c.fillStyle = '#eef4fb'; c.beginPath(); c.moveTo(x, y + 64); c.quadraticCurveTo(x + 16, y + 54, x + 30, y + 60); c.quadraticCurveTo(x + 44, y + 55, x + 54, y + 60); c.lineTo(x + 54, y + 64); c.fill();
  c.restore(); trait(c, '#4b2f1c', 3, [x + 27, y], [x + 27, y + 64]); trait(c, '#4b2f1c', 3, [x, y + 32], [x + 54, y + 32]); if (!soir) { c.save(); c.globalCompositeOperation = 'lighter'; const r = c.createLinearGradient(x, y + 40, x - 70, y + 190); r.addColorStop(0, 'rgba(170,195,230,.15)'); r.addColorStop(1, 'rgba(170,195,230,0)'); c.fillStyle = r; poly(c, [[x, y + 10], [x + 54, y + 50], [x - 10, y + 210], [x - 120, y + 190]]); c.fill(); c.restore(); }
}
export function flamme(c, x, y, s, t, force = 1) {
  c.save(); lueur(c, x, y - 22 * s, 62 * s, '255,110,30', 0.6); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    const p = (t * (0.85 + rnd(i) * 0.5) + rnd(i + 4)) % 1, L = (15 - p * 11) * s, H = (26 - p * 10) * s * force, X = x + (rnd(i + 8) - 0.5) * 34 * s * (1 - p * 0.75) + Math.sin(t * 7 + i * 2 + p * 5) * 3.5 * s, Y = y - p * 46 * s * force;
    const g = c.createRadialGradient(X, Y, 0, X, Y - H * 0.25, H); g.addColorStop(0, `rgba(255,${Math.round(190 - p * 110)},${Math.round(80 - p * 65)},${0.72 * (1 - p) / Math.max(1, s)})`); g.addColorStop(1, 'rgba(190,30,0,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(X, Y - H * 1.15); c.quadraticCurveTo(X + L * 1.3, Y - H * 0.1, X, Y + H * 0.18); c.quadraticCurveTo(X - L * 1.3, Y - H * 0.1, X, Y - H * 1.15); c.fill();
  }
  c.restore();
  for (const [coul, k, d] of [['rgba(236,84,20,.88)', 1, 0], ['rgba(255,150,38,.95)', 0.7, 1.3], ['#ffe79a', 0.38, 2.6]]) {
    const h = 48 * k * s * force * (1 + Math.sin(t * 9 + d) * 0.1), l = 17 * k * s, u = Math.sin(t * 6 + d) * 5 * s;
    trace(c, [['M', x, y + 2 * s], ['C', x - l * 1.7, y, x - l * 1.3, y - h * 0.45, x - l * 0.35 + u * 0.4, y - h * 0.62], ['Q', x + u * 0.3, y - h * 0.8, x + u, y - h], ['Q', x + l * 0.5 + u * 0.3, y - h * 0.66, x + l * 0.9, y - h * 0.42], ['C', x + l * 1.6, y - h * 0.1, x + l, y + s, x, y + 2 * s]]); c.fillStyle = coul; c.fill();
  }
}
function braises(c, x, y, t, n = 14, h = 160) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const p = (t * (0.16 + rnd(i) * 0.2) + rnd(i + 3)) % 1; c.fillStyle = `rgba(255,${160 + Math.round(rnd(i) * 70)},70,${(1 - p) * 0.95})`; rond(c, x + Math.sin(i * 7 + t * 1.6 + p * 4) * (12 + p * 44), y - p * h, 0.7 + rnd(i + 6) * 1.2); c.fill(); } c.restore(); }
function brume(c, l, y, h, coul, t, a = 0.2) { for (let i = 0; i < 6; i++) { const x = ((i * 97 + t * (5 + i * 1.4)) % (l + 240)) - 120, r = 90 + rnd(i) * 50, g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${coul},${a})`); g.addColorStop(1, `rgba(${coul},0)`); c.save(); c.translate(x, y + rnd(i + 2) * h); c.scale(1, 0.3); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); } }
function neige(c, l, h, t, n = 34) { c.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const p = (t * (0.05 + rnd(i) * 0.07) + rnd(i + 5)) % 1; c.globalAlpha = 0.35 + rnd(i + 1) * 0.5; rond(c, ((rnd(i + 7) * l + Math.sin(t * 0.8 + i) * 20 + p * 24) + l) % l, p * h, 0.8 + rnd(i + 3) * 1.7); c.fill(); } c.globalAlpha = 1; }

// --- Les pièces forgées. Repère : 100 unités de haut. ---
export const silhouettes = {
  epee: [[-6, 14], [-7, -40], [0, -54], [7, -40], [6, 14]],
  hache: [[-4, -46], [4, -46], [8, -42], [30, -50], [36, -26], [30, -4], [8, -16], [-4, -12], [-12, -28]],
  baton: [[-4, 42], [-5, -34], [-14, -44], [-9, -58], [0, -64], [9, -58], [14, -44], [5, -34], [4, 42]],
  bouclier: [[-30, -36], [0, -44], [30, -36], [29, 6], [0, 42], [-29, 6]],
  armure: [[-32, -34], [-14, -40], [0, -28], [14, -40], [32, -34], [28, -8], [24, 34], [0, 40], [-24, 34], [-28, -8]],
};
export const TEINTES = { fer: ['#77706b', '#9198a0', '#a5afb8', '#b6c5d2', '#d3dde4'], acier: ['#5f6a7c', '#7387a3', '#86a0c4', '#94b8e4', '#b5d4ff'],
  os: ['#a99a7c', '#c4b696', '#d6caac', '#e6dcc2', '#f6efda'], obsidienne: ['#26212e', '#302a3c', '#3a3249', '#463b5c', '#574a78'], chitine: ['#46602f', '#567a35', '#67943c', '#79ae44', '#93cf55'],
  pierre: ['#4c6d6b', '#588280', '#659894', '#74aea8', '#8fcbc3'], dragon: ['#7d2a20', '#982f22', '#b23626', '#cf412b', '#ec5a35'], argent: ['#8f949c', '#aab0ba', '#c4ccd8', '#dfe7f2', '#f6fbff'], mithril: ['#5f8f96', '#6fb0b4', '#7fcfd0', '#96eae4', '#c4fff4'] };
// Le grain des matériaux rares, posé dans le tracé courant.
export function grain(c, k, m) {
  if (!RARES[k]) return;
  c.save(); c.clip(); c.lineCap = 'round'; c.lineWidth = 1.1; c.strokeStyle = nuance(m, -70); c.beginPath();
  if (k === 'dragon') { for (let j = 0; j < 15; j++) for (let i = -6; i < 7; i++) { const X = i * 7 + (j % 2) * 3.5, Y = -60 + j * 7.4; c.moveTo(X - 3.5, Y); c.quadraticCurveTo(X, Y + 10, X + 3.5, Y); } c.stroke(); }
  else if (k === 'chitine') { for (let j = 0; j < 13; j++) { c.moveTo(-44, -56 + j * 8.5); c.quadraticCurveTo(0, -47 + j * 8.5, 44, -56 + j * 8.5); } c.stroke(); c.strokeStyle = 'rgba(230,255,170,.45)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-3, -60); c.lineTo(-3, 44); c.stroke(); }
  else if (k === 'obsidienne') for (let i = 0; i < 16; i++) { const X = -36 + rnd(i) * 72, Y = -56 + rnd(i + 5) * 96; poly(c, [[X, Y], [X + 9 + rnd(i + 2) * 9, Y + 5], [X + 2, Y + 15 + rnd(i + 3) * 8]]); c.fillStyle = i % 3 ? 'rgba(190,170,255,.16)' : 'rgba(255,255,255,.34)'; c.fill(); }
  else if (k === 'pierre') for (let i = 0; i < 60; i++) { rond(c, -36 + rnd(i) * 74, -58 + rnd(i + 5) * 102, 0.7 + rnd(i + 2) * 1.9); c.fillStyle = i % 2 ? 'rgba(20,50,50,.4)' : 'rgba(225,255,245,.42)'; c.fill(); }
  else { for (let i = 0; i < 13; i++) { const X = -34 + rnd(i) * 68, Y = -56 + i * 8; c.moveTo(X, Y); c.lineTo(X + 4, Y + 5); c.lineTo(X + 2, Y + 11); } for (const X of [-2, 1.5]) { c.moveTo(X, 10); c.lineTo(X, -32); } c.globalAlpha *= 0.55; c.stroke(); }
  c.restore();
}
export function dessinerGemme(c, k, x, y, r) {
  const q = GEMMES[k].coul, p = [[-0.55, -0.85], [0.55, -0.85], [1, -0.2], [0.5, 0.85], [-0.5, 0.85], [-1, -0.2]].map(([a, b]) => [x + a * r, y + b * r]);
  lueur(c, x, y, r * 2, canaux(q).join(','), 0.5); poly(c, p); vol(c, q, x, y, r, r * 0.24); poly(c, [[x - r * 0.4, y - r * 0.6], [x + r * 0.35, y - r * 0.6], [x + r * 0.1, y], [x - r * 0.5, y - r * 0.05]]); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
}
export const GLYPHES = {
  feu: [[[0, 5], [0, -5]], [[0, -5], [3.4, -1.5]], [[0, 0], [-3.4, -3.5]]], foudre: [[[2.4, -5], [-2.2, 0], [2.2, 0.6], [-2.4, 5]]], poison: [[[0, -5.4], [-3.2, 1], [-2, 4.4], [2, 4.4], [3.2, 1], [0, -5.4]], [[0, 0.4], [0, 1.6]]],
  glace: [[[0, -5], [0, 5]], [[-3.4, -2.6], [3.4, 2.6]], [[3.4, -2.6], [-3.4, 2.6]]], tenebres: [[[2.6, -4.6], [-2.6, -1.5], [2.6, 1.5], [-2.6, 4.6]], [[-2.8, -4.6], [-2.8, 0]]], lumiere: [[[0, -5.4], [0, 5.4]], [[-4.4, 0], [4.4, 0]], [[-2.4, -2.4], [2.4, 2.4]], [[2.4, -2.4], [-2.4, 2.4]]],
};
function glyphe(c, k, x, y, s, t) {
  const f = 0.72 + Math.sin(t * 2.6 + y * 0.12) * 0.28, L = GLYPHES[k].map((l) => l.map(([a, b]) => [x + a * s, y + b * s]));
  for (const l of L) trait(c, 'rgba(16,8,14,.72)', 3.1 * Math.sqrt(s), ...l);
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= f; for (const l of L) trait(c, `rgba(${RUNES[k].rvb},.55)`, 3.6 * Math.sqrt(s), ...l); c.restore();
  for (const l of L) trait(c, RUNES[k].coul, 1.35 * Math.sqrt(s), ...l);
}
// L'aura d'une rune : derrière la pièce (avant = 0), puis devant (avant = 1).
const ZONES = { epee: [-9, 9, -54, 10], hache: [-6, 34, -52, -4], baton: [-14, 14, -66, 10], bouclier: [-30, 30, -40, 38], armure: [-28, 28, -36, 36] };
function aura(c, k, type, t, avant) {
  const [x0, x1, y0, y1] = ZONES[type], l = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rvb = RUNES[k].rvb, n = l > 30 ? 12 : 9;
  c.save();
  if (!avant) {
    if (k === 'tenebres') for (let i = 0; i < n; i++) { const p = (t * 0.35 + rnd(i)) % 1, X = x0 + rnd(i + 3) * l + Math.sin(t * 1.4 + i * 2) * 6, Y = y1 - rnd(i + 6) * h - p * 20, r = 8 + p * 11, g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(34,8,60,${0.75 * (1 - p)})`); g.addColorStop(1, 'rgba(34,8,60,0)'); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); }
    lueur(c, cx, cy, Math.min(50, Math.max(l, h) * 0.8), rvb, 0.62 + Math.sin(t * 3) * 0.1); c.globalCompositeOperation = 'lighter';
    if (k === 'feu') for (let i = 0; i < n + 5; i++) { const p = (t * (0.9 + rnd(i) * 0.5) + rnd(i + 4)) % 1, X = x0 - 3 + rnd(i + 8) * (l + 6) + Math.sin(t * 6 + i) * 2, Y = y1 - rnd(i + 2) * h - p * 17, H = (15 - p * 9), L = (6 - p * 4); trace(c, [['M', X, Y - H], ['Q', X + L * 1.4, Y, X, Y + H * 0.4], ['Q', X - L * 1.4, Y, X, Y - H]]); c.fillStyle = `rgba(255,${Math.round(170 - p * 110)},40,${0.6 * (1 - p)})`; c.fill(); }
  } else {
    if (k !== 'tenebres') c.globalCompositeOperation = 'lighter';
    if (k === 'feu') for (let i = 0; i < 6; i++) { const p = (t * 0.8 + rnd(i)) % 1; c.fillStyle = `rgba(255,205,90,${1 - p})`; rond(c, x0 + rnd(i + 1) * l + Math.sin(t * 5 + i) * 3, y1 - rnd(i + 5) * h - p * 30, 1.3); c.fill(); }
    else if (k === 'foudre') for (let i = 0; i < 3; i++) { const g = Math.floor(t * 9 + i * 3.3), f = (t * 9 + i * 3.3) % 1; if (rnd(g + i) < 0.35) continue; const a = rnd(g) * h * 0.6 + y0, pts = []; for (let j = 0; j < 5; j++) pts.push([cx + (rnd(g + j * 3 + i) - 0.5) * (l * 0.6 + 12), a + j * h * 0.16]); trait(c, `rgba(255,225,90,${0.45 * (1 - f)})`, 3.4, ...pts); trait(c, `rgba(255,255,230,${1 - f})`, 1.2, ...pts); }
    else if (k === 'poison') for (let i = 0; i < n; i++) { const p = (t * (0.4 + rnd(i) * 0.3) + rnd(i + 4)) % 1, X = x0 - 2 + rnd(i + 8) * (l + 4), Y = y0 + rnd(i + 2) * h * 0.8; if (i % 3) { rond(c, X + Math.sin(t * 3 + i) * 2, Y - p * 14, 1.2 + rnd(i) * 2.2); c.strokeStyle = `rgba(170,250,90,${0.9 * (1 - p)})`; c.lineWidth = 1; c.stroke(); } else { rond(c, X, Y + p * 26, 1.5, 2.6); c.fillStyle = `rgba(130,230,50,${0.85 * (1 - p)})`; c.fill(); } }
    else if (k === 'glace') { for (let i = 0; i < 7; i++) { const X = i % 2 ? x1 - 1 - rnd(i) * 3 : x0 + 1 + rnd(i) * 3, Y = y0 + 6 + i * h / 7.5, d = i % 2 ? 1 : -1, H = 5 + rnd(i + 3) * 5; poly(c, [[X, Y - 2.4], [X + d * H, Y - 3], [X, Y + 2.4]]); c.fillStyle = 'rgba(190,240,255,.72)'; c.fill(); } for (let i = 0; i < 6; i++) { const f = Math.max(0, Math.sin(t * 2.2 + i * 2.1)), X = x0 + rnd(i + 1) * l, Y = y0 + rnd(i + 5) * h; trait(c, `rgba(240,252,255,${f})`, 1, [X - 3 * f, Y], [X + 3 * f, Y]); trait(c, `rgba(240,252,255,${f})`, 1, [X, Y - 3 * f], [X, Y + 3 * f]); } }
    else for (let i = 0; i < 7; i++) { const p = (t * 0.45 + rnd(i)) % 1; c.globalAlpha = (1 - p) * 0.9; rond(c, x0 + rnd(i + 3) * l + Math.sin(t * 2 + i) * 5, y1 - rnd(i + 6) * h - p * 22, 1.5 + rnd(i) * 1.2); c.fillStyle = i % 2 ? '#c58bff' : '#1a0730'; c.fill(); }
  }
  c.restore();
}
const OR = '#d6a13c';
// Les formes au choix : lames, têtes de hache (tête, tranchant) et boucliers.
export const LAMES = [
  [['M', -6, 14], ['L', -6.5, -38], ['Q', -4, -49, 0, -56], ['Q', 4, -49, 6.5, -38], ['L', 6, 14]],
  [['M', -7, 14], ['Q', -4, 0, -10, -26], ['Q', -10, -42, 0, -54], ['Q', 10, -42, 10, -26], ['Q', 4, 0, 7, 14]],
  [['M', -6, 14], ['Q', -10, -24, 14, -55], ['Q', 11, -18, 7, 14]],
  [['M', -6, 14], ['Q', -11, 7, -6, 0], ['Q', -2, -8, -6, -16], ['Q', -11, -24, -6, -32], ['Q', -2, -42, 0, -57], ['Q', 8, -46, 6, -34], ['Q', 2, -26, 6, -18], ['Q', 11, -10, 6, -2], ['Q', 2, 6, 6, 14]],
];
export const TETES = [
  [[['M', -5, -44], ['L', 7, -42], ['Q', 18, -44, 29, -53], ['Q', 41, -27, 29, -1], ['Q', 18, -13, 7, -15], ['L', -5, -13], ['L', -14, -28]], [['M', 29, -53], ['Q', 41, -27, 29, -1], ['Q', 33, -27, 25, -50]]],
  [[['M', 0, -42], ['L', 7, -40], ['Q', 18, -42, 27, -51], ['Q', 38, -27, 27, -3], ['Q', 18, -14, 7, -16], ['L', 0, -14]], [['M', 27, -51], ['Q', 38, -27, 27, -3], ['Q', 30, -27, 23, -48]]],
  [[['M', -5, -44], ['L', 7, -43], ['Q', 18, -45, 29, -50], ['Q', 41, -18, 28, 14], ['Q', 24, -8, 7, -17], ['L', -5, -15], ['L', -11, -29]], [['M', 29, -50], ['Q', 41, -18, 28, 14], ['Q', 33, -18, 25, -48]]],
  [[['M', -5, -36], ['L', 8, -36], ['Q', 16, -42, 18, -56], ['Q', 48, -27, 18, 4], ['Q', 16, -12, 8, -19], ['L', -5, -19]], [['M', 18, -56], ['Q', 48, -27, 18, 4], ['Q', 36, -27, 18, -56]]],
];
export const ECUS = [
  [['M', -29, -34], ['Q', -14, -35, 0, -44], ['Q', 14, -35, 29, -34], ['Q', 32, 18, 0, 43], ['Q', -32, 18, -29, -34]],
  [['M', 0, -40], ['C', 46, -40, 46, 30, 0, 30], ['C', -46, 30, -46, -40, 0, -40]],
  [['M', -26, -42], ['Q', 0, -49, 26, -42], ['L', 28, 36], ['Q', 0, 45, -28, 36]],
  [['M', 0, -45], ['C', 40, -45, 32, 2, 0, 46], ['C', -32, 2, -40, -45, 0, -45]],
];
export function dessinerPiece(c, p, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const T = performance.now() / 1000, mat = p.metal || 'fer', m = TEINTES[mat][p.qualite], rare = !!RARES[mat], pom = POMMEAUX[p.pommeau] || POMMEAUX[0], gros = p.style === 'lourd' ? 1.2 : p.style === 'leger' ? 0.84 : 1, q = p.qualite, F = p.forme || 0,
    gar = GARNITURES[p.type].choix[p.garniture || 0], G = montureDe(p), or = TEINTES_MONTURE[teinteDe(p)], decor = q === 4 ? '#ffd87a' : '#d4ecff';
  if (p.rune) aura(c, p.rune, p.type, T, 0); else if (q >= 3) lueur(c, 0, -4, 62, q === 4 ? '255,190,80' : '110,180,255', 0.5);
  if (p.type === 'epee') {
    c.save(); c.scale(gros, 1); trace(c, LAMES[F]); metal(c, m, -8, 0, 8, 0); trace(c, LAMES[F]); grain(c, mat, m);
    if (F === 2) { if (!rare) trait(c, nuance(m, -60), 1.4, [2, 10], [2, -20, 9, -42]); trait(c, 'rgba(255,255,255,.75)', 1, [-4.2, 8], [-5.5, -20, 8, -48]); }
    else { if (!rare) trait(c, nuance(m, -70), 1.6, [0, 10], [0, -36]); if (F !== 3) trait(c, 'rgba(255,255,255,.75)', 1, [-4.4, 8], [F === 1 ? -7.4 : -4.8, F === 1 ? -30 : -36]); }
    if (p.rune) for (let i = 0; i < 4; i++) glyphe(c, p.rune, F === 2 ? [0, 0.6, 2, 5][i] : F === 3 ? [-1, 1, -1, 1][i] * 0.6 : 0, 3 - i * 12, 0.8, T);
    else if (q >= 3) for (let i = 0; i < 4; i++) trait(c, decor, 1.2, [-2, 4 - i * 9], [2.4, 0 - i * 9], [-1.4, -3 - i * 9]);
    c.restore();
    boite(c, -4.5, 18, 9, 23, 3); vol(c, gar, 0, 29, 12, 1.6); for (let i = 21; i < 39; i += 4) trait(c, 'rgba(255,220,170,.35)', 1, [-4, i + 1], [4, i - 1.5]);
    if (G === 0) boite(c, -18, 11, 36, 7.5, 3);
    else if (G === 1) trace(c, [['M', -20, 9], ['Q', -10, 14, 0, 11], ['Q', 10, 14, 20, 9], ['L', 19, 16], ['Q', 8, 21, 0, 19], ['Q', -8, 21, -19, 16]]);
    else if (G === 2) trace(c, [['M', 0, 20], ['L', -8, 19], ['L', -13, 17], ['L', -19, 16], ['L', -23, 11], ['L', -29, 1], ['Q', -16, 3, -6, 11], ['L', 6, 11], ['Q', 16, 3, 29, 1], ['L', 23, 11], ['L', 19, 16], ['L', 13, 17], ['L', 8, 19]]);
    else if (G === 3) trace(c, [['M', -6, 11], ['L', -16, 11], ['L', -24, 0], ['L', -23, 14], ['L', -14, 19], ['L', -10, 27], ['L', -6, 19], ['L', 6, 19], ['L', 10, 27], ['L', 14, 19], ['L', 23, 14], ['L', 24, 0], ['L', 16, 11], ['L', 6, 11]]);
    else if (G === 4) rond(c, 0, 14.5, 16, 6.5); else trace(c, [['M', -20, 25], ['Q', -23, 11, 0, 10], ['Q', 23, 11, 20, 25], ['Q', 13, 17, 0, 19.5], ['Q', -13, 17, -20, 25]]);
    metal(c, or, -22, 4, 22, 20, 1.8); if (G === 2) for (const d of [-1, 1]) { trait(c, nuance(or, -80), 1, [d * 9, 13], [d * 21, 7]); trait(c, nuance(or, -80), 1, [d * 8, 16], [d * 17, 13]); }
    if (p.gemme) dessinerGemme(c, p.gemme, 0, 15, 6.4); else if (q >= 3) { rond(c, 0, 15, 3.4); vol(c, pom, 0, 15, 4, 1); }
    rond(c, 0, 45, 6.2); vol(c, pom, 0, 45, 6.5, 1.8);
  } else if (p.type === 'hache') {
    if (G === 1) { poly(c, [[-5, -46], [0, -68], [5, -46]]); metal(c, or, -5, 0, 5, 0, 1.6); } else if (G === 2) { trace(c, [['M', 0, -40], ['Q', -16, -44, -25, -28], ['Q', -23, -23, -24, -17], ['Q', -15, -29, 0, -26]]); metal(c, or, -25, -40, 0, -20, 1.6); }
    boite(c, -3.6, -50, 7.2, 100, 3); const g = c.createLinearGradient(-4, 0, 4, 0); g.addColorStop(0, nuance(gar, 52)); g.addColorStop(1, nuance(gar, -28)); c.fillStyle = g; c.fill(); c.strokeStyle = '#2e190b'; c.lineWidth = 1.6; c.stroke();
    if (G === 3) { rond(c, 0, -54, 7); vol(c, or, 0, -54, 7.5, 1.6); }
    c.save(); c.scale(gros, gros); const [tete, fil] = TETES[F]; for (const sens of F === 1 ? [-1, 1] : [1]) { c.save(); c.scale(sens, 1); trace(c, tete); metal(c, m, -14, -50, 36, -6); trace(c, tete); grain(c, mat, m); trace(c, fil); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); c.restore(); }
    if (p.rune) { glyphe(c, p.rune, 17, F === 3 ? -29 : -35, 1, T); if (F !== 3) glyphe(c, p.rune, 18, -20, 0.9, T + 1); if (F === 1) { glyphe(c, p.rune, -17, -35, 1, T); glyphe(c, p.rune, -18, -20, 0.9, T + 1); } }
    else if (q >= 3) trait(c, decor, 1.4, [17, -38], [22, -28, 17, -18]);
    if (p.gemme) { rond(c, 2, -28, 8); metal(c, or, -6, -36, 10, -20, 1.4); dessinerGemme(c, p.gemme, 2, -28, 5.6); } else if (q >= 2) { rond(c, 2, -28, 4.6); metal(c, or, -3, -33, 7, -23, 1.3); } c.restore();
    boite(c, -5, 22, 10, 17, 2); vol(c, pom, 0, 30, 10, 1.4); for (const i of [26, 30, 34]) trait(c, 'rgba(0,0,0,.35)', 1, [-5, i], [5, i - 2]);
    rond(c, 0, 50, 4.5); vol(c, or, 0, 50, 5, 1.4);
  } else if (p.type === 'baton') {
    const o = p.gemme ? GEMMES[p.gemme].coul : p.rune ? RUNES[p.rune].coul : pom; trace(c, F ? [['M', -3, -40], ['L', 3, -40], ['L', 3.4, 52], ['L', -3.4, 52]] : [['M', -3, -40], ['Q', 5, -18, -1, 4], ['Q', -6, 26, -2, 52], ['L', 4, 52], ['Q', 0, 26, 5, 4], ['Q', 10, -18, 3, -40]]); vol(c, gar, 0, 0, 40, 1.6);
    if (F >= 2) for (let i = -28; i < 44; i += F === 2 ? 14 : 8) trait(c, or, 2, [-4, i], [4, i - (F === 3 ? 4 : 0)]);
    if (G === 1) trait(c, or, 4, [-8, -40], [-24, -56, -8, -70]); else if (G === 3) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; trait(c, or, 2.4, [Math.cos(a) * 11, -54 + Math.sin(a) * 11], [Math.cos(a) * 17, -54 + Math.sin(a) * 17]); } else for (const d of [-1, 1]) trait(c, or, 3.6, [d * 2, -38], [d * (G === 2 ? 24 : 15), -46, d * (G === 2 ? 22 : 7), -68]);
    lueur(c, 0, -54, 28, canaux(o).join(','), 0.6); rond(c, 0, -54, 9 * gros); vol(c, o, 0, -54, 10, 1.4);
  } else if (p.type === 'armure') {
    c.save(); c.scale(gros, 1); const b = [['M', -31, -32], ['Q', -22, -41, -13, -40], ['Q', 0, -22, 13, -40], ['Q', 22, -41, 31, -32], ['Q', 22, -12, 26, 6], ['L', 22, 32], ['Q', 0, 43, -22, 32], ['L', -26, 6], ['Q', -22, -12, -31, -32]]; trace(c, b); metal(c, m, -30, -20, 30, 20); if (!F) { trace(c, b); grain(c, mat, m); } trace(c, b);
    if (!F) { if (!rare) { trait(c, nuance(m, -80), 1.8, [0, -28], [0, 12]); trait(c, nuance(m, -70), 1.4, [-19, -14], [-10, 0, 0, -6]); trait(c, nuance(m, -70), 1.4, [19, -14], [10, 0, 0, -6]); } }
    else { c.save(); c.clip(); c.strokeStyle = nuance(m, -75); c.lineWidth = F === 2 ? 1 : 1.5; c.beginPath();
      if (F === 1) for (let j = 0; j < 8; j++) for (let i = -4; i < 5; i++) { const X = i * 9 + (j % 2) * 4.5, Y = -34 + j * 9; c.moveTo(X - 4.5, Y); c.quadraticCurveTo(X, Y + 13, X + 4.5, Y); }
      else if (F === 2) for (let j = 0; j < 13; j++) for (let i = -6; i < 7; i++) { const X = i * 5.6 + (j % 2) * 2.8, Y = -36 + j * 6; c.moveTo(X + 2.4, Y); c.arc(X, Y, 2.4, 0, TAU); }
      else for (let j = 0; j < 7; j++) { c.moveTo(-34, -24 + j * 9); c.quadraticCurveTo(0, -13 + j * 9, 34, -24 + j * 9); }
      c.stroke(); c.restore(); }
    trace(c, [['M', -26, 8], ['Q', 0, 19, 26, 8], ['L', 25, 17], ['Q', 0, 28, -25, 17]]); vol(c, pom, 0, 14, 26, 1.4); if (p.gemme) dessinerGemme(c, p.gemme, 0, 18, 6.6); else { rond(c, 0, 18, 4.6); metal(c, or, -4, 14, 4, 22, 1.2); }
    trait(c, 'rgba(255,255,255,.5)', 1.6, [-24, -30], [-17, -36, -12, -35]); if (q >= 2 || p.garniture) { trait(c, gar, 2.4, [-13, -38], [0, -21, 13, -38]); trait(c, gar, 2.4, [-21, 33], [0, 42, 21, 33]); }
    if (p.rune) for (const [X, Y] of [[-13, -13], [0, -8], [13, -13]]) glyphe(c, p.rune, X, Y, 1.05, T + X * 0.05);
    if (G) for (const d of [-1, 1]) { if (G === 1) trace(c, [['M', d * 15, -40], ['Q', d * 32, -47, d * 38, -27], ['Q', d * 28, -20, d * 19, -26]]); else if (G === 2) trace(c, [['M', d * 14, -39], ['L', d * 24, -43], ['L', d * 33, -58], ['L', d * 34, -40], ['L', d * 45, -40], ['L', d * 37, -25], ['L', d * 20, -25]]); else trace(c, [['M', d * 14, -39], ['Q', d * 28, -46, d * 48, -56], ['L', d * 43, -44], ['L', d * 46, -42], ['L', d * 39, -34], ['L', d * 41, -31], ['L', d * 33, -24], ['L', d * 19, -25]]); metal(c, or, d * 14, -50, d * 40, -24, 1.7); }
    c.restore();
  } else {
    c.save(); c.scale(gros, gros); const b = ECUS[F], M = p.garniture || 0, clair = rare ? pom : nuance(pom, 60); trace(c, b); metal(c, rare ? nuance(m, -26) : m, -30, -30, 30, 26);
    c.save(); c.scale(0.81, 0.81); trace(c, b); vol(c, rare ? m : pom, -4, -8, 38, 1.6); trace(c, b); grain(c, mat, m); c.restore();
    c.save(); c.scale(0.81, 0.81); trace(c, b); c.clip(); c.fillStyle = clair; if (rare) c.globalAlpha *= 0.82;
    if (M === 0) trait(c, clair, rare ? 6 : 2.4, [-34, -14], [0, 4], [34, -14]); else if (M === 2) { c.fillRect(-6, -60, 12, 120); c.fillRect(-50, -14, 100, 12); } else if (M === 3) { c.fillRect(-50, -60, 50, 53); c.fillRect(0, -7, 50, 70); }
    else if (M === 4) for (const X of [-30, -12, 6, 24]) c.fillRect(X, -60, 8, 120); else if (M === 5) { c.rotate(-0.72); c.fillRect(-70, -9, 140, 14); c.rotate(0.72); }
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, -50, 50, 110); c.restore();
    if (M === 0 && !rare) { c.save(); trace(c, b); c.clip(); c.lineCap = 'butt'; trait(c, nuance(m, 10), 5, [0, -36], [0, 34]); c.restore(); }
    if (p.rune) for (const [X, Y] of [[0, -27], [-17, -6], [17, -6], [0, 17]]) glyphe(c, p.rune, X, Y, 1.15, T + X * 0.05);
    const etoile = (n, R, r0) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, R2 = i % 2 ? r0 : R; c.lineTo(Math.cos(a) * R2, -6 + Math.sin(a) * R2); } c.closePath(); };
    if (G === 0) rond(c, 0, -6, 9.5); else if (G === 1) etoile(4, 17, 6); else if (G === 2) poly(c, [[0, -21], [12, -6], [0, 9], [-12, -6]]); else etoile(10, 14, 8.5);
    metal(c, or, -10, -16, 10, 5, 1.8); if (p.gemme) dessinerGemme(c, p.gemme, 0, -6, 6.6); else if (q >= 3 || G) { rond(c, 0, -6, 4); vol(c, nuance(or, 26), 0, -6, 4.5, 1); }
    if (!F) for (const [X, Y] of [[-24, -29], [24, -29], [-24, 2], [24, 2], [0, 37]]) { rond(c, X, Y, 1.9); c.fillStyle = nuance(m, 50); c.fill(); } c.restore();
  }
  if (p.rune) aura(c, p.rune, p.type, T, 1);
  if (p.etat < 70) for (let i = 0; i < (p.etat < 35 ? 6 : 3); i++) { const yy = -38 + i * 10, xx = p.type === 'epee' ? -4 : -14 + i * 6; trait(c, 'rgba(24,14,10,.7)', 1.3, [xx, yy], [xx + 5, yy + 2], [xx + 8, yy + 6]); }
  c.restore();
}
export function dessinerEmbleme(c, n, x, y, s, coul = '#f1d38a') {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = coul; const k = EMBLEMES[n];
  if (k === 'flamme') { trace(c, [['M', 0, 12], ['C', -13, 10, -10, -3, -3, -6], ['Q', 0, -9, -1, -15], ['Q', 8, -8, 9, 2], ['Q', 9, 11, 0, 12]]); c.fill(); }
  else if (k === 'epee') { poly(c, [[-2, 4], [-2, -11], [0, -15], [2, -11], [2, 4], [8, 4], [8, 7], [2, 7], [2, 13], [-2, 13], [-2, 7], [-8, 7], [-8, 4]]); c.fill(); }
  else if (k === 'loup') { poly(c, [[-11, -13], [-4, -6], [4, -6], [11, -13], [10, 1], [3, 12], [-3, 12], [-10, 1]]); c.fill(); }
  else if (k === 'couronne') { poly(c, [[-11, 8], [-12, -8], [-5, 0], [0, -12], [5, 0], [12, -8], [11, 8]]); c.fill(); }
  else if (k === 'etoile') { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 13, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); }
  else { poly(c, [[-14, -8], [11, -8], [11, -3], [5, 0], [4, 5], [8, 10], [-8, 10], [-4, 5], [-5, 0], [-10, -3]]); c.fill(); }
  c.restore();
}
export function banniere(c, g, x, y, s, t = 0) {
  const coul = COULEURS_GUILDE[g.couleur], o = Math.sin(t * 1.6) * 1.6; c.save(); c.translate(x, y); c.scale(s, s); boite(c, -24, -3, 48, 5, 2); vol(c, '#7a4f2e', 0, 0, 24, 1.3);
  trace(c, [['M', -20, 0], ['L', 20, 0], ['Q', 21 + o, 26, 20 + o, 56], ['L', 0 + o, 44], ['L', -20 + o, 56], ['Q', -19 + o, 26, -20, 0]]); const d = c.createLinearGradient(-20, 0, 20, 0); d.addColorStop(0, nuance(coul, 6)); d.addColorStop(0.3 + o * 0.03, nuance(coul, 40)); d.addColorStop(0.62, nuance(coul, -12)); d.addColorStop(1, nuance(coul, 14)); c.fillStyle = d; c.fill(); c.lineWidth = 2; c.strokeStyle = '#d6a13c'; c.stroke(); dessinerEmbleme(c, g.embleme, o * 0.4, 23, 0.95); c.restore();
}

// --- Les personnages. Pieds en (0,0), environ 105 unités de haut. ---
export function dessinerHeros(c, h, x, y, s, o = {}) {
  const A = APPARENCE, peau = A.peau[h.app.peau], chev = A.cheveux[h.app.cheveux], tenue = o.tenue || A.tenue[h.app.tenue], coif = A.coiffure[h.app.coiffure], t = (o.t || 0) + h.id * 1.7;
  const res = Math.sin(t * 2.2), pas = o.marche ? Math.sin(t * 11) : 0, bras = o.coup || 0, R = o.regard ?? 0, cuir = '#5b3822';
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.36)'; rond(c, 0, 1, 25, 5.5); c.fill();
  if (o.couche) { c.translate(-40, -9); c.rotate(-Math.PI / 2); c.translate(0, 40); }
  c.rotate(bras * 0.1 * Math.sign(R || 1));
  // cape, au second plan
  if (h.metier === 'rodeur' || coif === 'capuche' || h.niv >= 4) { const cp = h.niv >= 4 && h.metier !== 'rodeur' ? '#8c2f2f' : nuance(tenue, -34), v = Math.sin(t * 1.9) * 2.5 - bras * 9; trace(c, [['M', -14, -51], ['L', 14, -51], ['Q', 23, -28, 24 + v, -5], ['Q', 12 + v, -9, 2 + v, -4], ['Q', -12 + v, -9, -24 + v, -6], ['Q', -23, -28, -14, -51]]); vol(c, cp, 0, -34, 34); trait(c, 'rgba(0,0,0,.25)', 1.4, [11, -42], [14, -22, 15 + v, -8]); trait(c, 'rgba(0,0,0,.25)', 1.4, [-13, -42], [-15, -22, -15 + v, -9]); }
  // jambes et bottes
  for (const d of [-1, 1]) { c.save(); c.translate(d * 7, -20); c.rotate(pas * d * 0.4); boite(c, -5.5, -3, 11, 14, 4); vol(c, '#4b4250', 0, 2, 11, 1.6); trace(c, [['M', -6, 7], ['L', 6, 7], ['L', 6 + d * 1.5, 17], ['Q', 7 + d * 2, 21, 2, 21], ['L', -6, 21], ['Q', -8 + d, 18, -6, 7]]); vol(c, cuir, 0, 13, 11, 1.8); trait(c, nuance(cuir, 30), 1.6, [-5.5, 9], [5.5, 9]); c.restore(); }
  c.translate(0, res * 0.7);
  if (o.bouclier) dessinerPiece(c, o.bouclier, 22, -29 + res * 0.4, 0.42);
  // tunique
  trace(c, [['M', -14, -51], ['Q', 0, -47, 14, -51], ['Q', 18, -39, 15, -27], ['L', 19, -13], ['Q', 0, -7, -19, -13], ['L', -15, -27], ['Q', -18, -39, -14, -51]]); vol(c, tenue, 0, -32, 25);
  trait(c, 'rgba(0,0,0,.22)', 1.4, [-7, -24], [-9, -12]); trait(c, 'rgba(0,0,0,.22)', 1.4, [7, -24], [9, -12]); trait(c, nuance(tenue, 45), 1.5, [-17, -13.5], [0, -8, 17, -13.5]);
  if (o.armure) { c.save(); c.translate(0, -36); c.scale(0.5, 0.42); dessinerPiece(c, { ...o.armure, style: '' }, 0, 0, 1); c.restore(); }
  else if (h.metier === 'soigneur') { trace(c, [['M', -7, -49], ['L', 7, -49], ['L', 8, -11], ['L', -8, -11]]); vol(c, '#e9dcc2', 0, -32, 21, 1.4, 0.6); c.fillStyle = '#b3432f'; c.fillRect(-1.8, -42, 3.6, 12); c.fillRect(-5.5, -38, 11, 3.6); }
  else if (h.metier === 'apprenti') { trace(c, [['M', -9, -43], ['L', 9, -43], ['L', 13, -11], ['L', -13, -11]]); vol(c, '#7b5231', 0, -28, 20, 1.4); }
  else { trait(c, nuance(cuir, -6), 4.4, [-12, -49], [11, -27]); trait(c, 'rgba(255,225,180,.3)', 1, [-12, -50.5], [11, -28.5]); }
  boite(c, -16.5, -28, 33, 5.6, 2); vol(c, cuir, 0, -26, 17, 1.4); boite(c, -4, -29, 8, 7.6, 2); metal(c, OR, -4, -29, 4, -21, 1.2);
  if (h.metier === 'rodeur') { trace(c, [['M', -16, -50], ['Q', 0, -57, 16, -50], ['Q', 10, -41, 0, -42], ['Q', -10, -41, -16, -50]]); vol(c, nuance(tenue, -30), 0, -48, 17, 1.6); }
  // bras
  const manche = (sx, an, tenir) => { c.save(); c.translate(sx * 15, -46); c.rotate(an); if (tenir) dessinerPiece(c, tenir, -4 * sx * -1 - 4, 9, 0.6, -0.12); trace(c, [['M', -5, -3], ['Q', 0, -6, 5, -3], ['L', 4.6, 14], ['L', -4.6, 14]]); vol(c, nuance(tenue, -10), 0, 3, 11, 1.7); boite(c, -5, 11, 10, 6.5, 2); vol(c, cuir, 0, 14, 7, 1.4); rond(c, 0, 20, 4.8); vol(c, peau, 0, 20, 5.4, 1.6); c.restore(); };
  if (!o.bouclier) manche(1, -0.16 - res * 0.03);
  if (R > 0 || !R) manche(-1, 0.2 + res * 0.03 - bras * 2.3, o.arme); else manche(-1, 0.25 + bras * 1.7, o.arme);
  if (h.metier === 'guerrier') for (const d of [-1, 1]) { trace(c, [['M', d * 6, -51], ['Q', d * 16, -59, d * 23, -47], ['Q', d * 19, -40, d * 9, -43]]); metal(c, '#99a2ab', d * 6, -56, d * 22, -40, 1.7); }
  // tête
  const Y = -70 + res * 0.4;
  if (coif === 'long') { trace(c, [['M', -19, Y - 6], ['Q', -23, Y + 20, -17, Y + 27], ['Q', 0, Y + 20, 17, Y + 27], ['Q', 23, Y + 20, 19, Y - 6]]); vol(c, nuance(chev, -14), 0, Y + 6, 25); }
  boite(c, -5, Y + 12, 10, 9, 3); c.fillStyle = nuance(peau, -42); c.fill();
  for (const d of [-1, 1]) { rond(c, d * 17.5 - R * 0.5, Y + 2, 3.6, 4.6); vol(c, peau, d * 17.5, Y + 2, 5, 1.5); }
  trace(c, [['M', -17.5, Y - 4], ['Q', -18, Y - 20, 0, Y - 20], ['Q', 18, Y - 20, 17.5, Y - 4], ['Q', 17.5, Y + 9, 8, Y + 15], ['Q', 0, Y + 19, -8, Y + 15], ['Q', -17.5, Y + 9, -17.5, Y - 4]]); vol(c, peau, 0, Y, 22, 1.9, 0.75);
  c.fillStyle = 'rgba(214,84,60,.2)'; for (const d of [-1, 1]) { rond(c, d * 10 + R * 0.7, Y + 6.5, 4, 2.6); c.fill(); }
  if (h.app.barbe) { trace(c, [['M', -17, Y - 1], ['Q', -13, Y + 6, -7, Y + 6.5], ['Q', 0 + R, Y + 3.5, 7, Y + 6.5], ['Q', 13, Y + 6, 17, Y - 1], ['Q', 19, Y + 17, 8, Y + 26], ['Q', 2, Y + 31, 0, Y + 32], ['Q', -4, Y + 30, -9, Y + 25], ['Q', -19, Y + 16, -17, Y - 1]]); vol(c, chev, 0, Y + 12, 20, 1.7); for (const d of [-7, 0, 7]) trait(c, nuance(chev, -38), 1.2, [d, Y + 15], [d * 0.9, Y + 20, d * 0.6, Y + 26]); trait(c, nuance(chev, 28), 1.6, [-9 + R, Y + 8], [-4 + R, Y + 5.5, R, Y + 8]); trait(c, nuance(chev, 28), 1.6, [9 + R, Y + 8], [4 + R, Y + 5.5, R, Y + 8]); }
  const ferme = (t % 4.3) < 0.13 || o.couche;
  for (const d of [-1, 1]) {
    const X = d * 7 + R * 1.1;
    if (ferme) trait(c, '#2a1710', 1.8, [X - 3, Y], [X, Y + 1.6, X + 3, Y]);
    else { rond(c, X, Y, 3.9, o.peur ? 5.2 : 4.4); c.fillStyle = '#fdf8ee'; c.fill(); rond(c, X + R * 0.25, Y + 0.4, o.peur ? 1.7 : 2.7, o.peur ? 1.9 : 3.3); c.fillStyle = '#33201a'; c.fill(); rond(c, X + R * 0.25 - 0.9, Y - 1, 1); c.fillStyle = '#fff'; c.fill(); trait(c, '#2a1710', 1.7, [X - 4, Y - 2.6], [X, Y - 5.4, X + 4, Y - 2.6]); }
    trait(c, nuance(coif === 'chauve' ? '#5b4030' : chev, -30), 2.1, [X - 4, Y - (o.peur ? 9 - d * -1 : 7 + (bras ? d : 0))], [X, Y - (o.peur ? 11 : 9), X + 4, Y - (o.peur ? 9 + d * -1 : 7 - (bras ? d : 0))]);
  }
  trait(c, nuance(peau, -56), 1.6, [R * 1.4 + 0.5, Y + 2], [R * 1.7 + 2.2, Y + 5, R * 1.3, Y + 5.4]);
  if (o.peur) { rond(c, R, Y + 10.5, 2.6, 3.2); c.fillStyle = '#4e1d18'; c.fill(); } else trait(c, h.app.barbe ? '#5b2a20' : nuance(peau, -88), 1.7, [R - 3.6, Y + 9.6], [R, Y + (bras ? 9 : 12.4), R + 3.8, Y + 9.2]);
  if (h.metier === 'mage' && coif !== 'capuche') { trace(c, [['M', -30, Y - 8], ['Q', 0, Y - 19, 30, Y - 8], ['Q', 14, Y - 16, 12, Y - 26], ['Q', 8, Y - 44, 13, Y - 52], ['Q', -4, Y - 48, -12, Y - 26], ['Q', -14, Y - 16, -30, Y - 8]]); vol(c, tenue, 0, Y - 20, 28); trait(c, OR, 3, [-12, Y - 17], [0, Y - 21, 12, Y - 17]); }
  else if (coif === 'capuche') { trace(c, [['M', -19, Y + 18], ['Q', -27, Y - 20, -3, Y - 28], ['Q', 27, Y - 28, 20, Y + 18], ['Q', 14, Y + 20, 13, Y + 8], ['Q', 19, Y - 15, 0, Y - 17], ['Q', -19, Y - 15, -13, Y + 8], ['Q', -14, Y + 20, -19, Y + 18]]); vol(c, nuance(tenue, -20), 0, Y - 6, 27); trait(c, nuance(tenue, 24), 1.5, [-14, Y + 6], [-19, Y - 15, 0, Y - 18.5], [19, Y - 15, 14, Y + 6]); }
  else if (coif !== 'chauve') {
    if (coif === 'tresses') for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { rond(c, d * (18 + (i % 2)), Y + 7 + i * 7, 5 - i * 0.6, 4.6); vol(c, i === 3 ? '#b3432f' : chev, d * 18, Y + 7 + i * 7, 6, 1.5); }
    trace(c, [['M', -19, Y + 3], ['Q', -25, Y - 25, 1, Y - 26], ['Q', 25, Y - 25, 19, Y + 3], ['Q', 17, Y - 7, 12, Y - 10], ['Q', 5, Y - 7, -2, Y - 13], ['Q', -8, Y - 5, -14, Y - 6], ['Q', -17, Y - 3, -19, Y + 3]]); vol(c, chev, 0, Y - 14, 24);
    if (coif === 'crete') { trace(c, [['M', -13, Y - 20], ['L', -15, Y - 33], ['L', -6, Y - 27], ['L', -2, Y - 40], ['L', 5, Y - 28], ['L', 14, Y - 35], ['L', 14, Y - 19], ['Q', 0, Y - 25, -13, Y - 20]]); vol(c, chev, 0, Y - 28, 18); }
    for (const [a, b, d, e] of [[-14, -14, -8, -22], [-5, -17, 1, -23], [6, -14, 10, -21]]) trait(c, nuance(chev, 46), 1.5, [a, Y + b], [a, Y + e, d, Y + e]);
  } else { c.fillStyle = 'rgba(255,255,255,.28)'; rond(c, -7, Y - 13, 5, 2.6, -0.5); c.fill(); }
  c.restore();
}
export function dessinerClient(c, cl, x, y, s, t) {
  const a = cl.allure, noble = cl.type === 'noble' || cl.type === 'envoye', garde = cl.type === 'garde';
  dessinerHeros(c, { id: a % 9, niv: noble ? 4 : 1, metier: garde ? 'guerrier' : 'client', app: { peau: a % 5, cheveux: (a >> 3) % 7, coiffure: garde ? 0 : [0, 1, 2, 5, 0, 1][(a >> 2) % 6], tenue: noble ? 3 : garde ? 2 : [1, 4, 0][a % 3], barbe: a % 4 === 1 ? 1 : 0 } }, x, y, s, { t, regard: 1.5 });
  c.save(); c.translate(x, y + Math.sin((t + (a % 9) * 1.7) * 2.2) * 1.1 * s); c.scale(s, s);
  if (garde) { trace(c, [['M', -21, -75], ['Q', -22, -99, 0, -100], ['Q', 22, -99, 21, -75], ['Q', 0, -81, -21, -75]]); metal(c, '#939ca6', -20, -95, 20, -76); trace(c, [['M', -24, -73], ['Q', 0, -82, 24, -73], ['L', 23, -78], ['Q', 0, -87, -23, -78]]); metal(c, '#767f88', -22, 0, 22, 0, 1.4); boite(c, -2, -101, 4, 21, 2); metal(c, OR, -2, 0, 2, 0, 1); }
  else if (noble) { trace(c, [['M', -21, -82], ['Q', -24, -104, 2, -103], ['Q', 28, -102, 21, -82], ['Q', 0, -88, -21, -82]]); vol(c, '#5b2f73', 0, -93, 23); trait(c, OR, 3, [-21, -83], [0, -89, 21, -83]); trace(c, [['M', 12, -92], ['Q', 34, -102, 32, -122], ['Q', 18, -118, 10, -94]]); vol(c, '#efe6d3', 22, -108, 18, 1.3); }
  else { rond(c, 0, -85, 33, 7); vol(c, '#cfa24f', 0, -86, 32, 1.8); trace(c, [['M', -17, -87], ['Q', -16, -104, 0, -104], ['Q', 16, -104, 17, -87], ['Q', 0, -82, -17, -87]]); vol(c, '#dcb25f', 0, -95, 18, 1.8); trait(c, '#8c2f2f', 3.4, [-17, -88], [0, -83, 17, -88]); for (let i = -2; i < 3; i++) trait(c, 'rgba(110,70,20,.35)', 1, [i * 6, -90], [i * 12, -82]); }
  c.restore();
}

// --- Les monstres. Pieds en (0,0), tournés vers la gauche. ---
function pattes(c, l, coul, t, vit = 3) { for (const [x, n, d] of l) { const u = Math.sin(t * vit + d) * 1.2; trace(c, [['M', x - 5, -24], ['L', x + 6, -24], ['Q', x + 5, -12, x + 2 + u, -7], ['L', x + 2 + u, -1], ['L', x - 8 + u, -1], ['Q', x - 9 + u, -5, x - 3, -8]]); vol(c, nuance(coul, n), x, -14, 13, 1.8); for (const k of [-6, -3]) trait(c, '#efe6d3', 1.4, [x + k + u, -2], [x + k - 2 + u, 0]); } }
function bete(c, k, t, o) {
  const loup = k !== 'rat', f = { rat: '#75635a', loup: '#66707e', croc: '#d5dbe2' }[k], b = Math.sin(t * 2.6) * 1.4, ventre = nuance(f, 26);
  if (loup) { trace(c, [['M', 26, -34], ['Q', 46, -34, 50, -52 + b * 2], ['Q', 62, -30 + b, 42, -18], ['Q', 34, -16, 26, -22]]); vol(c, nuance(f, -8), 42, -34, 22); } else trait(c, '#a8716a', 5, [28, -20], [46, -8 + b, 58, -18 + b * 2]);
  pattes(c, [[-14, -34, 0], [24, -34, 1]], f, t);
  trace(c, [['M', -26, -40], ['Q', -10, -53, 8, loup ? -46 : -52], ['Q', 34, -48, 35, -28], ['Q', 32, -13, 14, -15], ['Q', 0, -11, -14, -15], ['Q', -28, -18, -26, -40]]); vol(c, f, 2, -32, 37);
  trace(c, [['M', -20, -20], ['Q', 0, -26, 26, -19], ['Q', 14, -13, 0, -13], ['Q', -14, -12, -20, -20]]); c.fillStyle = ventre; c.globalAlpha *= 0.55; c.fill(); c.globalAlpha /= 0.55;
  if (loup) { const cr = [['M', -27, -36]]; for (let i = 0; i < 9; i++) cr.push(['L', -24 + i * 6, -47 - (i % 2 ? 0 : 9 - i * 0.5)]); cr.push(['L', 24, -38], ['Q', 0, -40, -27, -36]); trace(c, cr); vol(c, nuance(f, -24), -4, -44, 28, 1.4); } else for (let i = 0; i < 6; i++) trait(c, nuance(f, -34), 1.3, [-12 + i * 7, -44 + (i % 2) * 6], [-8 + i * 7, -39 + (i % 2) * 6]);
  pattes(c, [[-19, 0, 2], [18, 0, 3]], f, t);
  c.save(); c.translate(-30 - (o.coup || 0) * 5, -42 + b); c.rotate((o.coup || 0) * 0.16);
  if (loup) { for (const [x, n] of [[8, -26], [-3, 0]]) { trace(c, [['M', x - 5, -9], ['L', x + 1, -27], ['L', x + 9, -8]]); vol(c, nuance(f, n), x, -14, 13, 1.7); } } else { for (const x of [9, -3]) { rond(c, x, -13, 8, 9); vol(c, f, x, -13, 9, 1.7); rond(c, x, -12, 4.6, 5.5); c.fillStyle = '#c48d84'; c.fill(); } }
  if (loup) { trace(c, [['M', 14, -8], ['L', 22, 6], ['L', 14, 7], ['L', 14, 17], ['L', 4, 11], ['Q', 0, 0, 14, -8]]); vol(c, ventre, 10, 3, 16, 1.4); }
  trace(c, [['M', -8, 7], ['L', -26, 9], ['Q', -24, 15, -8, 14 + (o.coup || 0) * 4]]); vol(c, nuance(f, -26), -16, 10, 11, 1.5); c.fillStyle = '#7c211f'; poly(c, [[-9, 6], [-26, 7], [-24, 10], [-9, 11]]); c.fill();
  trace(c, [['M', 13, -4], ['Q', 8, -16, -5, -13], ['Q', -14, -8, -29, -3], ['Q', -33, 2, -28, 6], ['Q', -14, 8, -4, 8], ['Q', 12, 10, 13, -4]]); vol(c, f, -6, -3, 21, 1.9);
  c.fillStyle = '#fffaf0'; for (const x of [-26, -20, -14]) { poly(c, [[x, 5], [x + 4, 5.5], [x + 1.4, 12]]); c.fill(); }
  rond(c, -29, -1, 3.6, 3); vol(c, loup ? '#241b1d' : '#b86d68', -29, -1, 4, 1); trait(c, nuance(f, -60), 2.2, [-13, -8.5], [-3, -5]);
  const oeil = k === 'croc' ? '90,210,255' : '255,190,60'; rond(c, -7, -4, 2.9, 2.3); c.fillStyle = `rgb(${oeil})`; c.fill(); rond(c, -7.6, -4, 1.1, 2); c.fillStyle = '#120a0a'; c.fill(); if (loup) lueur(c, -7, -4, 11, oeil, 0.7);
  if (k === 'croc') { trait(c, '#9c4a45', 2, [-14, -11], [-5, 0], [-2, 7]); trait(c, '#9c4a45', 1.5, [-9, -11], [-1, -1]); }
  if (!loup) for (const i of [-1, 0, 1]) trait(c, 'rgba(235,225,210,.55)', 0.8, [-25, 1 + i], [-37, 1 + i * 5]);
  c.restore();
}
function gobelin(c, k, t, o) {
  const roi = k === 'grumbar', gros = roi || k === 'brute', f = roi ? '#5c8b3d' : gros ? '#75913f' : '#7ba845', L = gros ? 25 : 15, b = Math.sin(t * 2.6) * 1.3, a = o.coup || 0, cuir = '#5e3a22';
  if (roi) { trace(c, [['M', -22, -60], ['L', 24, -60], ['Q', 40, -26, 42 + b * 2, -2], ['Q', 6, -10, -34, -2], ['Q', -34, -28, -22, -60]]); vol(c, '#8a2a2c', 0, -32, 40); c.lineCap = 'butt'; trait(c, '#efe3cd', 5, [-33, -4], [6, -12, 41 + b * 2, -4]); for (let i = 0; i < 6; i++) { rond(c, -26 + i * 13, -6 - Math.sin(i / 5 * 3) * 3, 1.4); c.fillStyle = '#2a1a18'; c.fill(); } }
  for (const d of [-1, 1]) { trace(c, [['M', d * L * 0.5 - 7, -22], ['L', d * L * 0.5 + 7, -22], ['L', d * L * 0.5 + 6, -4], ['Q', d * L * 0.5 - 4, 1, d * L * 0.5 - 13, -1], ['Q', d * L * 0.5 - 12, -7, d * L * 0.5 - 6, -8]]); vol(c, gros ? cuir : f, d * L * 0.5, -12, 14, 1.8); }
  c.save(); c.translate(L - 1, -50 + b); c.rotate(-0.2 - a * 0.3); trace(c, [['M', -6, -5], ['Q', 5, -9, 8, 0], ['L', 8, 20], ['L', -3, 22]]); vol(c, f, 2, 6, 16, 1.8); rond(c, 3, 25, gros ? 8 : 6); vol(c, f, 3, 25, 8, 1.7); c.restore();
  trace(c, [['M', -L, -52], ['Q', 0, -63, L, -52], ['Q', L + 6, -34, L - 1, -16], ['Q', 0, -9, -L + 1, -16], ['Q', -L - 6, -34, -L, -52]]); vol(c, f, -3, -38, L + 13);
  if (gros) { trace(c, [['M', -L + 4, -38], ['Q', 0, -27, L - 4, -38], ['Q', L + 2, -24, L - 5, -17], ['Q', 0, -11, -L + 5, -17], ['Q', -L - 2, -24, -L + 4, -38]]); vol(c, nuance(f, 24), 0, -26, 24, 0); }
  trace(c, [['M', -L - 1, -29], ['Q', 0, -20, L + 1, -29], ['L', L + 3, -12], ['L', L * 0.5, -7], ['L', 0, -13], ['L', -L * 0.5, -6], ['L', -L - 3, -12]]); vol(c, roi ? '#54306b' : cuir, 0, -20, L + 7, 1.8); trait(c, roi ? OR : '#3a2213', 3.4, [-L - 1, -29], [0, -20, L + 1, -29]);
  trait(c, cuir, 4, [L - 5, -55], [-L + 4, -30]); for (const [x, y] of gros ? [[-L, -54], [L, -54]] : [[-L, -52]]) { trace(c, [['M', x - 12, y + 6], ['Q', x - 9, y - 11, x + 3, y - 10], ['Q', x + 14, y - 5, x + 12, y + 8], ['Q', x, y + 1, x - 12, y + 6]]); metal(c, roi ? OR : '#7f7a76', x - 10, y - 8, x + 10, y + 6, 1.7); if (gros) for (const d of [-4, 5]) { poly(c, [[x + d - 3, y - 6], [x + d, y - 17], [x + d + 3, y - 6]]); vol(c, '#d9cfbd', x + d, y - 10, 6, 1.2); } }
  c.save(); c.translate(-L + 1, -48 + b * 0.6); c.rotate(0.35 - a * 1.7 + b * 0.02); c.save(); c.translate(-2, 18); c.rotate(-0.75);
  boite(c, -3, -44, 6.5, 62, 3); vol(c, '#6a4224', 0, -12, 28, 1.7);
  if (gros) { rond(c, 0, -46, 13, 14); vol(c, roi ? '#8a7a55' : '#77706c', 0, -46, 15); for (let i = 0; i < 7; i++) { const q = i * TAU / 7; poly(c, [[Math.cos(q - 0.2) * 12, -46 + Math.sin(q - 0.2) * 13], [Math.cos(q) * 22, -46 + Math.sin(q) * 23], [Math.cos(q + 0.2) * 12, -46 + Math.sin(q + 0.2) * 13]]); metal(c, '#c8c2b6', -10, -56, 10, -36, 1); } } else { trace(c, [['M', -4, -42], ['Q', -13, -58, -4, -71], ['Q', 1, -58, 6, -54], ['L', 5, -42]]); metal(c, '#8d8f90', -8, -60, 6, -48, 1.7); trait(c, '#5b3a2a', 1.4, [-5, -52], [1, -49]); }
  c.restore(); trace(c, [['M', -6, -4], ['Q', 2, -9, 7, -2], ['L', 5, 16], ['L', -6, 16]]); vol(c, f, 0, 4, 14, 1.8); rond(c, -1, 19, gros ? 8 : 6.2); vol(c, f, -1, 19, 8, 1.7); c.restore();
  c.save(); c.translate(-4, (gros ? -73 : -69) + b * 0.7); const G = gros ? 1.14 : 1; c.scale(G, G);
  for (const d of [-1, 1]) { trace(c, [['M', d * 13, -8], ['Q', d * 28, -20 - b, d * 43, -19 - b], ['Q', d * 34, 0, d * 14, 6]]); vol(c, f, d * 25, -8, 18, 1.8); trace(c, [['M', d * 17, -5], ['Q', d * 27, -13 - b, d * 36, -15 - b], ['Q', d * 28, -2, d * 17, 3]]); c.fillStyle = 'rgba(150,60,50,.45)'; c.fill(); }
  trace(c, [['M', -18, -4], ['Q', -17, -20, 0, -20], ['Q', 18, -20, 18, -3], ['Q', 18, 10, 7, 16], ['Q', -4, 20, -13, 13], ['Q', -19, 6, -18, -4]]); vol(c, f, -2, -3, 21, 2);
  trace(c, [['M', -15, 7], ['Q', -2, 14, 12, 6], ['Q', 8, 15, -3, 15], ['Q', -12, 14, -15, 7]]); c.fillStyle = '#3f1414'; c.fill(); c.fillStyle = '#f3ead6'; for (const [x, y, z] of [[-11, 9, 3], [-5, 10.5, 4], [2, 10.5, 3], [7, 9, 4]]) { poly(c, [[x - 2, y - 1], [x + 2, y - 1], [x, y + z]]); c.fill(); } for (const x of [-9, 6]) { poly(c, [[x - 2, 14], [x + 2, 14], [x, 5]]); c.fill(); }
  trace(c, [['M', -4, -5], ['Q', -14, -3, -25, 6], ['Q', -20, 9, -12, 5], ['Q', -4, 8, 0, 2]]); vol(c, nuance(f, -10), -12, 1, 12, 1.7);
  const y0 = o.rage ? '255,80,40' : '255,214,70'; for (const d of [-9, 6]) { rond(c, d, -6, 4.6, 4); c.fillStyle = `rgb(${y0})`; c.fill(); c.strokeStyle = nuance(f, -90); c.lineWidth = 1.4; c.stroke(); rond(c, d - 1.4, -6, 1.3, 2.8); c.fillStyle = '#160b08'; c.fill(); trait(c, nuance(f, -70), 2.6, [d - 5 + (d > 0 ? 0 : 0), -11 + (d > 0 ? 3 : -1)], [d + 5, -11 + (d > 0 ? -1 : 3)]); lueur(c, d, -6, o.rage ? 17 : 9, y0, 0.6); }
  if (!roi) for (const [x, y] of [[11, 2], [13, -3], [-1, -14]]) { rond(c, x, y, 1.3); c.fillStyle = nuance(f, -40); c.fill(); }
  if (roi) { trace(c, [['M', -18, -12], ['L', -23, -33], ['L', -11, -24], ['L', -1, -39], ['L', 10, -24], ['L', 22, -33], ['L', 18, -12], ['Q', 0, -20, -18, -12]]); metal(c, '#e0a938', -20, -30, 20, -14, 2); for (const [x, y, q] of [[0, -21, '#c9382f'], [-11, -19, '#4a83c4'], [11, -19, '#4f9d69']]) { rond(c, x, y, 3); vol(c, q, x, y, 3.4, 1); } }
  c.restore();
}
function araignee(c, k, t, o) {
  const reine = k === 'soie', f = reine ? '#5a3a63' : '#4b4238', a = o.coup || 0, h = reine ? 6 : 0;
  c.lineJoin = 'round'; const patte = (i, d, av) => { const p = Math.sin(t * 5 + i * 1.9) * 2.5, X = -8 + d * (6 + i * 3), G = d * (30 + i * 9) - 4, H = -50 - (3 - i) * 5 - h; for (const [q, w] of [[nuance(f, -70), 7], [nuance(f, av ? 14 : -22), 4.2]]) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, -30 - h); c.quadraticCurveTo(G * 0.55, H - 8 + p, G * 0.86, H + 12 + p); c.lineTo(G * 1.18 - a * 6, -1); c.stroke(); } };
  for (let i = 0; i < 4; i++) patte(i, i % 2 ? 1 : -1, false);
  trace(c, [['M', 4, -34 - h], ['C', 6, -66 - h, 50, -70 - h, 52, -38 - h], ['C', 52, -14, 14, -10, 4, -34 - h]]); vol(c, f, 28, -40 - h, 31); for (let i = 0; i < 4; i++) { rond(c, 20 + i * 8, -52 - h + Math.abs(i - 1.5) * 3, 3.6, 5); c.fillStyle = reine ? '#d9b8f0' : '#b0713a'; c.globalAlpha *= 0.75; c.fill(); c.globalAlpha /= 0.75; } for (let i = 0; i < 12; i++) trait(c, nuance(f, 34), 0.9, [10 + i * 3.4, -56 - h + Math.abs(i - 6) * 2.4], [11 + i * 3.6, -62 - h + Math.abs(i - 6) * 2.6]);
  if (reine) { // buste de la reine
    trace(c, [['M', -20, -42], ['Q', -24, -62, -17, -74], ['L', 0, -74], ['Q', 6, -58, 4, -38]]); vol(c, '#7b5a86', -9, -58, 22); trace(c, [['M', -30, -84], ['Q', -34, -120, -8, -120], ['Q', 16, -116, 14, -78], ['Q', 16, -58, 8, -46], ['Q', 4, -66, 3, -84]]); vol(c, '#e6e2ee', -6, -96, 28); rond(c, -13, -92, 13.5, 15); vol(c, '#cdb9d6', -13, -92, 17, 1.8);
    for (const [x, y, r] of [[-20, -92, 2.9], [-9, -92, 2.9], [-18, -99, 1.7], [-11, -99, 1.7], [-22, -86, 1.4], [-7, -86, 1.4]]) { rond(c, x, y, r); c.fillStyle = '#ff4f78'; c.fill(); lueur(c, x, y, r * 2.2, '255,60,110', 0.35); } trait(c, '#5a2140', 1.8, [-18, -82], [-14, -80, -10, -82]); for (const x of [-17, -11]) { poly(c, [[x - 1.4, -82], [x + 1.4, -82], [x, -76]]); c.fillStyle = '#fff'; c.fill(); }
    trace(c, [['M', -30, -106], ['L', -34, -124], ['L', -22, -115], ['L', -15, -131], ['L', -7, -116], ['L', 6, -124], ['L', 4, -106], ['Q', -13, -114, -30, -106]]); metal(c, '#b7bfd0', -30, -120, 4, -106, 1.6); for (const d of [0, 1]) { c.save(); c.translate(d ? 0 : -19, -70); c.rotate(0.7 + Math.sin(t * 2 + d) * 0.1 - a * 1.2); boite(c, -4, 0, 7, 24, 3); vol(c, '#7b5a86', 0, 10, 13, 1.6); c.restore(); }
  } else { rond(c, -10, -33, 17, 14); vol(c, nuance(f, 10), -10, -34, 18); for (const [x, y, r] of [[-20, -36, 3], [-13, -38, 3.6], [-22, -30, 2], [-6, -41, 2], [-15, -31, 2]]) { rond(c, x, y, r); c.fillStyle = '#d3222a'; c.fill(); rond(c, x - 0.8, y - 0.8, r * 0.3); c.fillStyle = '#fff'; c.fill(); lueur(c, x, y, r * 3, '255,40,40', 0.45); } }
  for (const d of [-19, -11]) { trace(c, [['M', d - 3, -24 - h], ['Q', d - 7, -14, d - 1 - a * 3, -7], ['Q', d + 1, -15, d + 4, -24 - h]]); vol(c, '#2c1f22', d, -16, 9, 1.3); rond(c, d - 1 - a * 3, -5 + ((t * 9) % 6), 1.5, 2.2); c.fillStyle = '#9ce35a'; c.fill(); }
  for (let i = 0; i < 4; i++) patte(i, i % 2 ? -1 : 1, true);
}
function troll(c, k, t, o) {
  const roi = k === 'gorm', f = roi ? '#5f7f86' : '#6f8b78', b = Math.sin(t * 1.9) * 1.6, a = o.coup || 0;
  for (const d of [-1, 1]) { trace(c, [['M', d * 13 - 10, -28], ['L', d * 13 + 10, -28], ['L', d * 13 + 9, -4], ['Q', d * 13 - 3, 2, d * 13 - 17, 0], ['Q', d * 13 - 16, -8, d * 13 - 9, -9]]); vol(c, nuance(f, -12), d * 13, -14, 18); for (const q of [-13, -9, -5]) { rond(c, d * 13 + q, -1.5, 1.9, 1.5); c.fillStyle = '#d9cfbd'; c.fill(); } }
  c.save(); c.translate(26, -62 + b); c.rotate(-0.25 - a * 0.2); trace(c, [['M', -9, -8], ['Q', 9, -14, 12, 4], ['Q', 14, 24, 9, 42], ['L', -5, 42], ['Q', -4, 16, -9, -8]]); vol(c, nuance(f, -10), 3, 12, 28); rond(c, 3, 45, 10, 9); vol(c, f, 3, 45, 11); c.restore();
  trace(c, [['M', -27, -66], ['Q', 0, -88, 28, -66], ['Q', 38, -42, 29, -20], ['Q', 0, -10, -28, -20], ['Q', -39, -42, -27, -66]]); vol(c, f, -4, -46, 42); trace(c, [['M', -21, -48], ['Q', 0, -56, 20, -48], ['Q', 26, -30, 17, -20], ['Q', 0, -14, -18, -20], ['Q', -27, -30, -21, -48]]); c.globalAlpha *= 0.6; vol(c, nuance(f, 36), 0, -34, 26, 0); c.globalAlpha /= 0.6; trait(c, nuance(f, -50), 1.6, [-2, -31], [0, -28, 2, -31]);
  c.fillStyle = '#5b7a3a'; for (const [x, y, r] of [[18, -70, 9], [25, -62, 7], [9, -74, 7], [-19, -69, 6]]) { rond(c, x, y, r, r * 0.6); c.fill(); }
  trace(c, [['M', -29, -26], ['Q', 0, -15, 30, -26], ['L', 28, -7], ['L', 15, -12], ['L', 5, -4], ['L', -7, -11], ['L', -18, -4], ['L', -28, -9]]); vol(c, '#6b4a30', 0, -16, 30, 1.8); if (roi) { trait(c, '#8d8377', 3, [-29, -26], [0, -14, 30, -26]); for (const x of [-15, 0, 15]) { rond(c, x, -17 + Math.abs(x) * -0.12, 5.4, 6); vol(c, '#ded4c0', x, -18, 7, 1.4); c.fillStyle = '#2a1c18'; rond(c, x - 2, -18, 1.3); c.fill(); rond(c, x + 2, -18, 1.3); c.fill(); } }
  c.save(); c.translate(-5, -83 + b);
  for (const d of [-1, 1]) { trace(c, [['M', d * 15, -4], ['Q', d * 27, -13, d * 32, -5], ['Q', d * 26, 4, d * 15, 5]]); vol(c, f, d * 22, -3, 11, 1.7); }
  trace(c, [['M', -19, -5], ['Q', -17, -21, 1, -21], ['Q', 19, -20, 19, -3], ['Q', 21, 14, 8, 19], ['Q', -9, 23, -19, 13], ['Q', -23, 5, -19, -5]]); vol(c, f, -3, -1, 23); trace(c, [['M', -20, 9], ['Q', -2, 16, 17, 7], ['Q', 12, 19, -4, 19], ['Q', -16, 19, -20, 9]]); c.fillStyle = '#3b1a1c'; c.fill();
  for (const x of [-14, 9]) { trace(c, [['M', x - 4, 14], ['Q', x - 4, 2, x + 1, -3], ['Q', x + 4, 6, x + 4, 14]]); vol(c, '#eadfc8', x, 6, 9, 1.4); } trace(c, [['M', -6, -8], ['Q', -23, -2, -22, 6], ['Q', -12, 11, 0, 5], ['Q', 3, -3, -6, -8]]); vol(c, nuance(f, 12), -11, 0, 13, 1.8);
  for (const d of [-9, 7]) { rond(c, d, -8, 3.7, 3); c.fillStyle = '#ffd44f'; c.fill(); rond(c, d - 1, -8, 1.4); c.fillStyle = '#170d0a'; c.fill(); lueur(c, d, -8, 9, '255,190,60', 0.5); } trace(c, [['M', -18, -10], ['Q', -2, -16, 16, -11], ['L', 14, -17], ['Q', -2, -21, -16, -16]]); vol(c, nuance(f, -20), 0, -14, 17, 1.4);
  if (roi) { for (const d of [-1, 1]) { trace(c, [['M', d * 8, -18], ['Q', d * 17, -30, d * 32, -31], ['Q', d * 26, -20, d * 17, -12]]); vol(c, '#c8b795', d * 20, -23, 14, 1.8); } trait(c, '#3a2b20', 1.6, [-4, 9], [-6, 15]); rond(c, -7, 12, 3); c.strokeStyle = OR; c.lineWidth = 1.8; c.stroke(); } else { c.fillStyle = '#3f4a35'; for (let i = 0; i < 5; i++) { poly(c, [[-10 + i * 5, -16], [-8 + i * 5, -28 - rnd(i) * 7], [-3 + i * 5, -16]]); c.fill(); } }
  c.restore();
  c.save(); c.translate(-27, -62 + b); c.rotate(0.28 - a * 1.5); c.save(); c.translate(-1, 42); c.rotate(-0.95);
  if (roi) { boite(c, -8, -78, 16, 92, 5); vol(c, '#7f7a74', 0, -36, 44); for (let i = 0; i < 4; i++) { trait(c, '#4d4945', 1.4, [-8, -66 + i * 22], [8, -62 + i * 22]); } boite(c, -14, -92, 28, 24, 5); vol(c, '#8d8880', 0, -80, 20); c.fillStyle = '#5b7a3a'; rond(c, -5, -90, 8, 3); c.fill(); } else { trace(c, [['M', -4, 14], ['L', -10, -52], ['Q', -7, -66, 3, -64], ['Q', 12, -60, 10, -46], ['L', 5, 14]]); vol(c, '#75512f', 0, -28, 38); for (const y of [-50, -36, -20]) { rond(c, 1, y, 3, 2); c.fillStyle = '#4a2f18'; c.fill(); } }
  c.restore(); trace(c, [['M', 9, -9], ['Q', -10, -14, -12, 4], ['Q', -14, 22, -8, 40], ['L', 6, 40], ['Q', 6, 14, 9, -9]]); vol(c, f, -2, 10, 28); rond(c, -1, 43, 10.5, 9.5); vol(c, f, -1, 43, 12); c.restore();
}
function golem(c, t, o) {
  const b = Math.sin(t * 1.6) * 1.5, a = o.coup || 0, roche = '#4d5468', bloc = (x, y, r, g) => { c.beginPath(); for (let i = 0; i < 7; i++) { const u = i * TAU / 7 + g, R = r * (0.84 + rnd(i + g * 9) * 0.3); c.lineTo(x + Math.cos(u) * R, y + Math.sin(u) * R); } c.closePath(); vol(c, roche, x, y, r, 1.8); };
  const cristal = (x, y, u, H, q) => { c.save(); c.translate(x, y); c.rotate(u); poly(c, [[-5, 0], [-6, -H * 0.7], [0, -H], [6, -H * 0.7], [5, 0]]); metal(c, q, -6, 0, 6, 0, 1.3); trait(c, 'rgba(255,255,255,.6)', 1, [-1, -2], [-1.5, -H * 0.7]); c.restore(); };
  lueur(c, 0, -45, 62, '90,190,255', 0.35 + Math.sin(t * 2) * 0.08); for (const d of [-1, 1]) { bloc(d * 12, -9, 11, d + 2); bloc(d * 11, -22, 9, d + 5); }
  for (const [x, u, H, q] of [[-14, -0.5, 30, '#5ac4f0'], [16, 0.6, 34, '#a070ea'], [4, 0.1, 40, '#5ac4f0'], [-5, -0.2, 34, '#58d6a8']]) cristal(x, -62 + b, u, H, q);
  bloc(0, -46 + b, 25, 1.3); cristal(6, -34 + b, 0.35, 15, '#a070ea'); cristal(-9, -36 + b, -0.3, 12, '#58d6a8');
  c.save(); c.translate(27, -56 + b); bloc(0, 4, 10, 3); bloc(3, 20, 9, 4); bloc(4, 35, 12, 6); c.restore();
  bloc(-7, -73 + b, 14, 2.2); for (const d of [-13, -3]) { rond(c, d, -74 + b, 3, 2.2); c.fillStyle = '#d8fbff'; c.fill(); lueur(c, d, -74 + b, 13, '120,225,255', 0.9); } trait(c, '#20242f', 2, [-14, -66 + b], [-8, -64 + b, -3, -66 + b]);
  c.save(); c.translate(-26, -56 + b); c.rotate(a * 1.5); bloc(0, 4, 10, 1); bloc(-3, 20, 9, 2); bloc(-4, 36, 13, 7); cristal(-8, 32, -0.9, 16, '#5ac4f0'); c.restore();
}
function dragon(c, k, t, o) {
  const roi = k === 'dragon', f = roi ? '#a8301f' : '#b8642c', v = roi ? '#e8b25c' : '#efd08a', b = Math.sin(t * 1.7) * 1.8, a = o.coup || 0, W = Math.sin(t * 2.1) * 0.12 + a * 0.25;
  const aile = (x, y, sombre) => { c.save(); c.translate(x, y); c.rotate(W * (sombre ? 0.8 : 1)); const q = sombre ? nuance(f, -56) : nuance(f, -22); trace(c, [['M', 0, 0], ['Q', 4, -34, 22, -56], ['Q', 46, -52, 66, -36], ['Q', 53, -33, 51, -20], ['Q', 41, -25, 37, -8], ['Q', 28, -15, 21, 5], ['Q', 12, -2, 0, 0]]); vol(c, q, 24, -28, 42, 1.8); for (const [X, Y] of [[66, -36], [51, -20], [37, -8]]) trait(c, nuance(f, sombre ? -80 : 14), 2.6, [22, -56], [(22 + X) / 2 + 5, (Y - 56) / 2 - 5, X, Y]); trait(c, nuance(f, sombre ? -70 : 24), 5, [0, 0], [4, -34, 22, -56]); poly(c, [[19, -56], [20, -66], [26, -56]]); c.fillStyle = '#efe2c4'; c.fill(); c.restore(); };
  aile(12, -54 + b, true);
  trace(c, [['M', 20, -36], ['Q', 48, -34, 58, -12], ['Q', 62, -2, 76, -8], ['Q', 68, 7, 52, 2], ['Q', 38, -8, 18, -13]]); vol(c, f, 40, -18, 34, 1.9); poly(c, [[72, -9], [86, -20], [84, -3], [74, -3]]); vol(c, nuance(f, -30), 78, -9, 9, 1.4);
  const patte = (x, q) => { trace(c, [['M', x - 9, -28], ['Q', x + 10, -34, x + 13, -20], ['Q', x + 9, -9, x + 4, -5], ['L', x + 5, 0], ['L', x - 11, 0], ['Q', x - 11, -6, x - 4, -9], ['Q', x - 10, -16, x - 9, -28]]); vol(c, nuance(f, q), x, -16, 17, 1.8); for (const d of [-9, -4, 1]) { poly(c, [[x + d - 2, -2], [x + d - 4, 2.5], [x + d + 1.5, 0]]); c.fillStyle = '#efe2c4'; c.fill(); } }; patte(25, -32); patte(-9, -32);
  trace(c, [['M', -22, -48], ['Q', -4, -66, 20, -54], ['Q', 38, -44, 32, -22], ['Q', 12, -8, -12, -14], ['Q', -29, -26, -22, -48]]); vol(c, f, 2, -38, 36, 2);
  c.save(); trace(c, [['M', -23, -44], ['Q', -12, -28, -4, -26], ['Q', 14, -20, 29, -20], ['Q', 12, -7, -12, -13], ['Q', -28, -24, -23, -44]]); vol(c, v, -4, -24, 24, 1.2); c.clip(); for (let i = 0; i < 9; i++) trait(c, nuance(v, -60), 1.2, [-27 + i * 7, -34 + i * 2.6], [-21 + i * 7, -8]); c.restore();
  for (let i = 0; i < 5; i++) { const X = 26 - i * 9, Y = -53 - Math.sin(i * 0.8) * 5 + b * 0.3; poly(c, [[X - 4, Y + 3], [X + 2, Y - 8], [X + 5, Y + 4]]); vol(c, '#e6cf9c', X, Y, 7, 1.2); }
  patte(16, 0); patte(-17, 4);
  c.save(); c.translate(-a * 12, a * 5 + b); trace(c, [['M', -24, -36], ['Q', -36, -56, -28, -76], ['L', -12, -78], ['Q', -16, -62, -2, -50]]); vol(c, f, -18, -58, 24, 1.9); trace(c, [['M', -24, -36], ['Q', -36, -56, -28, -76], ['L', -23, -76], ['Q', -29, -56, -15, -40]]); c.fillStyle = v; c.fill();
  c.translate(-24, -84); for (const d of [0, 1]) { trace(c, [['M', 6 + d * 4, -7], ['Q', 20 + d * 3, -17, 30 + d * 3, -10 - d * 9], ['Q', 20 + d * 2, -7 - d * 2, 10 + d * 3, 1]]); vol(c, '#e6cf9c', 18, -9, 12, 1.5); }
  if (roi && a > 0.25) { lueur(c, -40, 14, 62, '255,120,30', a); for (let i = 0; i < 3; i++) flamme(c, -34 - i * 15, 24 + i * 6, 0.7 + i * 0.22, t + i, 1); }
  trace(c, [['M', -8, 6], ['Q', -20, 9 + a * 9, -31, 9 + a * 11], ['Q', -26, 15 + a * 9, -8, 15 + a * 4], ['L', 6, 10]]); vol(c, nuance(f, -20), -14, 10, 14, 1.6);
  trace(c, [['M', 12, -6], ['Q', 5, -15, -8, -11], ['Q', -20, -6, -34, -2], ['Q', -39, 3, -34, 8], ['Q', -20, 8, -8, 9], ['Q', 9, 13, 12, -6]]); vol(c, f, -8, -2, 22, 1.9); for (let i = 0; i < 5; i++) { poly(c, [[-32 + i * 5, 7], [-30.5 + i * 5, 12.5], [-28 + i * 5, 7]]); c.fillStyle = '#fbf3dc'; c.fill(); }
  rond(c, -32, 1, 1.5, 1); c.fillStyle = '#2b0d0a'; c.fill(); rond(c, -7, -4, 4.4, 3.4, -0.2); c.fillStyle = '#ffd84a'; c.fill(); rond(c, -8, -4, 1.1, 3); c.fillStyle = '#1a0a06'; c.fill(); lueur(c, -7, -4, 11, '255,200,60', 0.6); trait(c, nuance(f, -70), 2.4, [-14, -6], [-8, -11, 0, -8]);
  for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i / 3) % 1; c.fillStyle = `rgba(90,80,80,${0.4 * (1 - p)})`; rond(c, -36 - p * 9, -p * 18, 1.5 + p * 4); c.fill(); } c.restore();
  aile(4, -55 + b, false);
}
export function dessinerMonstre(c, k, x, y, s, t = 0, o = {}) {
  const m = MONSTRES[k]; c.save(); c.translate(x, y); c.scale(s * m.taille, s * m.taille); c.fillStyle = 'rgba(0,0,0,.38)'; rond(c, 0, 1, m.troll ? 42 : 33, 6.5); c.fill();
  if (k === 'rat' || k === 'loup' || k === 'croc') bete(c, k, t, o);
  else if (k === 'araignee' || k === 'soie') araignee(c, k, t, o);
  else if (m.troll) troll(c, k, t, o);
  else if (k === 'golem' || k === 'sentinelle') golem(c, t, o);
  else if (m.mortvivant && k !== 'spectre') { // un corps habillé, un crâne par-dessus
    dessinerHeros(c, { id: Math.round(x) % 5, niv: k === 'roi' ? 4 : 1, metier: 'guerrier', app: { peau: 0, cheveux: 6, coiffure: 5, tenue: 5, barbe: 0 } }, 0, 0, 1, { t, regard: -3.4, coup: o.coup, tenue: { squelette: '#5b5648', gardien: '#6b3a34', necromant: '#3c2550', roi: '#241a44' }[k], arme: { type: k === 'necromant' ? 'baton' : k === 'gardien' ? 'hache' : 'epee', qualite: 2, pommeau: 3, etat: 60, metal: 'fer' } }); const Y = -70 + Math.sin((t + (Math.round(x) % 5) * 1.7) * 2.2) * 0.8;
    trace(c, [['M', -17, Y - 4], ['Q', -18, Y - 21, 0, Y - 21], ['Q', 18, Y - 21, 17, Y - 4], ['Q', 16, Y + 6, 9, Y + 8], ['L', 8, Y + 17], ['L', -8, Y + 17], ['L', -9, Y + 8], ['Q', -16, Y + 6, -17, Y - 4]]); vol(c, '#e4dcc6', -3, Y - 4, 22); for (const d of [-9, 4]) { rond(c, d, Y - 1, 4.8, 5.4); c.fillStyle = '#1a1014'; c.fill(); lueur(c, d, Y - 1, 11, k === 'roi' ? '90,180,255' : k === 'necromant' ? '157,255,90' : '255,170,70', 0.9); } for (const d of [-5, -1, 3]) trait(c, '#3a2c28', 1.2, [d, Y + 10], [d, Y + 16]);
    if (k === 'roi') { trace(c, [['M', -15, Y - 16], ['L', -18, Y - 34], ['L', -8, Y - 24], ['L', 0, Y - 38], ['L', 8, Y - 24], ['L', 18, Y - 34], ['L', 15, Y - 16]]); metal(c, OR, -15, Y - 30, 15, Y - 16, 1.4); } }
  else if (k === 'dragon' || k === 'dragonnet' || k === 'wyverne' || k === 'mere') dragon(c, k, t, o);
  else if (k === 'bandit') { dessinerHeros(c, { id: Math.round(x) % 5, niv: 1, metier: 'rodeur', app: { peau: Math.round(x) % 4, cheveux: 0, coiffure: 4, tenue: 5, barbe: 0 } }, 0, 0, 1, { t, regard: -3.4, coup: o.coup, tenue: '#4a3440', arme: { type: 'epee', qualite: 1, pommeau: 0, etat: 60, metal: 'fer' } }); const Y = -70 + Math.sin((t + (Math.round(x) % 5) * 1.7) * 2.2) * 1.1; trace(c, [['M', -15, Y + 3], ['Q', -3, Y - 1, 15, Y + 3], ['Q', 14, Y + 13, 3, Y + 19], ['Q', -3, Y + 20, -9, Y + 16], ['Q', -15, Y + 11, -15, Y + 3]]); vol(c, '#7d2a2a', -2, Y + 8, 16, 1.6); }
  else if (k === 'ombre' || k === 'spectre') {
    c.globalAlpha *= 0.92; lueur(c, 0, -50, 82, '120,95,255', 0.55); const b = Math.sin(t * 2) * 4; c.translate(0, b - 6);
    for (let q = 2; q >= 0; q--) { const d = [['M', -27 - q * 4, 0]]; for (let i = 1; i <= 7; i++) d.push(['L', -27 - q * 4 + i * (54 + q * 8) / 7, (i % 2 ? -13 : 5) + Math.sin(t * 4 + i + q) * 4]); d.push(['C', 46 + q * 4, -62, 20, -98 - q * 4, -2, -98 - q * 5], ['C', -28, -98 - q * 4, -46 - q * 4, -58, -27 - q * 4, 0]); trace(c, d); if (q) { c.fillStyle = `rgba(74,56,150,${0.18})`; c.fill(); } else { const g = c.createLinearGradient(0, -98, 0, 4); g.addColorStop(0, '#40366f'); g.addColorStop(0.5, '#1d1738'); g.addColorStop(1, 'rgba(30,22,60,.15)'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(160,140,255,.6)'; c.lineWidth = 1.5; c.stroke(); } }
    for (const d of [-1, 1]) { const q = -52 + Math.sin(t * 2.4 + d) * 5; trait(c, '#30275a', 7, [d * 20 - 4, -52], [d * 38 - 4, -44, d * 41 - 8 - (o.coup || 0) * 14, q - 12]); for (const e of [-5, 0, 5]) trait(c, '#8d7fd0', 2, [d * 41 - 8 - (o.coup || 0) * 14, q - 12], [d * 41 - 8 + e - 4 - (o.coup || 0) * 14, q - 24]); }
    rond(c, -7, -72, 13, 15); c.fillStyle = '#080512'; c.fill(); for (const d of [-12, -1]) { rond(c, d, -74, 3, 4.6, d * 0.04); c.fillStyle = '#d6f6ff'; c.fill(); lueur(c, d, -74, 17, '150,230,255', 0.85); } trait(c, '#8fd7f0', 1.4, [-13, -64], [-10, -61], [-7, -64], [-4, -61], [-1, -64]);
  } else gobelin(c, k, t, o);
  c.restore();
}

// --- Les lieux. Une vue fait 360 unités de large et h de haut. ---
export function enclume(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.4)'; rond(c, 0, 3, 36, 6); c.fill(); boite(c, -21, -25, 42, 28, 4); const g = c.createLinearGradient(-21, 0, 21, 0); g.addColorStop(0, '#8a5a34'); g.addColorStop(0.4, '#6d4426'); g.addColorStop(1, '#3a2212'); c.fillStyle = g; c.fill(); c.strokeStyle = '#26150a'; c.lineWidth = 1.6; c.stroke(); for (const X of [-12, -3, 8]) trait(c, 'rgba(30,14,6,.5)', 1, [X, -22], [X + 2, 0]); boite(c, -22, -20, 44, 4.5, 1); metal(c, '#5e5b5a', -22, 0, 22, 0, 1);
  trace(c, [['M', -50, -57], ['Q', -38, -60, -26, -60], ['L', 35, -60], ['L', 35, -47], ['Q', 18, -45, 15, -36], ['Q', 14, -29, 24, -24], ['L', -23, -24], ['Q', -13, -29, -14, -36], ['Q', -17, -46, -32, -48], ['Q', -44, -50, -50, -57]]); const m = c.createLinearGradient(0, -60, 0, -23); m.addColorStop(0, '#a3adb8'); m.addColorStop(0.12, '#6a737e'); m.addColorStop(0.5, '#474e58'); m.addColorStop(1, '#23272e'); c.fillStyle = m; c.fill(); c.strokeStyle = '#14161a'; c.lineWidth = 1.8; c.stroke(); trait(c, 'rgba(255,240,215,.75)', 1.6, [-30, -58.4], [34, -58.4]); boite(c, 23, -58, 5, 4, 1); c.fillStyle = '#16181c'; c.fill(); c.restore();
}
function outils(c, x, y) { trait(c, '#3a2416', 5, [x - 6, y], [x + 78, y]); for (let i = 0; i < 4; i++) { const X = x + 4 + i * 21; trait(c, '#8d8882', 1.5, [X, y - 2], [X, y + 5]); if (i === 0) { trait(c, '#6d4527', 4, [X, y + 6], [X, y + 42]); boite(c, X - 9, y + 38, 18, 10, 2); metal(c, '#7d838b', X - 9, y, X + 9, y, 1.4); } else if (i === 1) { for (const d of [-1, 1]) trait(c, '#6a6f76', 2.4, [X + d * 4, y + 5], [X - d * 3, y + 34], [X + d * 5, y + 48]); } else if (i === 2) { trait(c, '#6d4527', 4, [X, y + 6], [X, y + 36]); rond(c, X, y + 40, 8, 6); metal(c, '#7d838b', X - 8, y, X + 8, y, 1.4); } else { trait(c, '#7d838b', 2.6, [X, y + 5], [X, y + 48]); trait(c, '#7d838b', 2.6, [X, y + 48], [X + 6, y + 50, X + 6, y + 43]); } } }
function fourneau(c, x, y, l, h, n) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 16; c.shadowOffsetX = 6; trace(c, [['M', x, y], ['L', x, y - h + 18], ['Q', x + 4, y - h, x + 20, y - h], ['L', x + l - 20, y - h], ['Q', x + l - 4, y - h, x + l, y - h + 18], ['L', x + l, y]]); c.fillStyle = '#4c3f3a'; c.fill(); c.restore(); c.save(); c.clip(); murPierre(c, x, y - h, l, h, ['#87766b', '#8c8077', '#7d808a', '#8a7da0'][n], 5, 0.86); const g = c.createLinearGradient(x, 0, x + l, 0); g.addColorStop(0, 'rgba(255,230,190,.08)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = g; c.fillRect(x, y - h, l, h); c.restore();
  const X = x + 18, L = l - 36, H = h * 0.68; trace(c, [['M', X, y], ['L', X, y - H * 0.5], ['Q', X + L / 2, y - H * 1.24, X + L, y - H * 0.5], ['L', X + L, y]]); c.lineWidth = 13; c.strokeStyle = '#5b4a42'; c.stroke(); c.save(); c.setLineDash([12, 2]); c.lineWidth = 11; c.strokeStyle = nuance('#9a8375', n * 5); c.stroke(); c.restore(); const f = c.createRadialGradient(x + l / 2, y, 5, x + l / 2, y - 20, H); f.addColorStop(0, '#a93c0d'); f.addColorStop(0.45, '#4c1508'); f.addColorStop(1, '#120605'); c.fillStyle = f; c.fill();
  for (let i = 0; i < 15; i++) { rond(c, X + 4 + rnd(i) * (L - 8), y - 3 - rnd(i + 3) * 9, 6 + rnd(i + 1) * 4, 5); vol(c, i % 3 ? '#37231f' : '#b8481a', X + rnd(i) * L, y - 6, 8, 1); }
}
export function fondForge(c, h) {
  murPierre(c, 0, 0, 360, h - 40, '#5d4b48', 3); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(14,8,14,.72)'); g.addColorStop(0.6, 'rgba(20,10,12,.18)'); g.addColorStop(1, 'rgba(20,10,8,.3)'); c.fillStyle = g; c.fillRect(0, 0, 360, h);
  bois(c, 0, h - 42, 360, 42, '#553624', false, 2, 13); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(0, h - 43, 360, 4);
}
function coffre(d, x, y) { // posé sur une étagère, sous la fenêtre
  poutre(d, x - 32, y, 64, 7, '#7b5030'); boite(d, x - 21, y - 17, 42, 17, 2); vol(d, '#7d5230', x, y - 9, 20, 1.4);
  trace(d, [['M', x - 21, y - 17], ['Q', x - 20, y - 30, x, y - 30], ['Q', x + 20, y - 30, x + 21, y - 17]]); vol(d, '#8f6038', x, y - 23, 20, 1.4);
  for (const X of [x - 14, x + 11]) { d.fillStyle = '#3a3034'; d.fillRect(X, y - 28, 3, 28); } boite(d, x - 4, y - 20, 8, 8, 2); vol(d, '#e0ad45', x, y - 16, 5, 1);
}
export function decorForge(c, h, t, e) {
  const n = e.outils.fourneau, L = 132 + n * 8, y = h - 32, soir = e.ouverte && !e.clients.length;
  calque(c, `forge${n}${e.outils.enclume}`, 360, h, (d) => {
    fondForge(d, h); poly(d, [[52, -5], [118 + n * 5, -5], [134 + n * 6, h - 176 - n * 5], [36, h - 176 - n * 5]]); d.save(); d.clip(); murPierre(d, 20, -5, 140, h, '#6d5c54', 9, 0.8); d.restore(); fourneau(d, 18, y, L, 146 + n * 6, n);
    outils(d, 176, h - 186); coffre(d, 301, h - 106); for (let i = 0; i < 9; i++) { rond(d, 166 + rnd(i) * 26, y + 2 - rnd(i + 4) * 8, 6, 5); vol(d, '#2f2728', 170, y, 8, 1); } tonneau(d, 330, y + 14, 1.05); rond(d, 330, y - 36, 15, 4); d.fillStyle = '#3f7da3'; d.fill(); d.fillStyle = 'rgba(255,255,255,.4)'; rond(d, 326, y - 37, 6, 1.3); d.fill(); poutre(d, -5, -3, 370, 13); vignettage(d, 360, h, 0.55);
  });
  fenetre(c, 288, 26, soir, t); const F = 18 + L / 2; flamme(c, F - 18, y - 6, 0.85, t + 3, 1); flamme(c, F + 18, y - 6, 0.8, t + 1.4, 1); flamme(c, F, y - 5, 1.35 + n * 0.06, t); enclume(c, 236, y + 8, 1.02); if (e.outils.enclume) trait(c, 'rgba(255,200,90,.8)', 1.6, [208, y - 53], [270, y - 53]);
  e.pieces.filter((p) => !p.porteur && !p.perdue).slice(-1).forEach((p) => { c.save(); c.translate(238, y - 58); dessinerPiece(c, p, 0, p.type === 'bouclier' || p.type === 'armure' ? -17 : 0, 0.44, p.type === 'bouclier' || p.type === 'armure' ? 0 : 1.45); c.restore(); });
  if (e.forgeron) dessinerHeros(c, e.forgeron, 182, y + 14, 0.86, { t, regard: 2, coup: e.forgeron.actif ? Math.max(0, Math.sin(t * 2.4)) * 0.6 : 0 });
  e.apprentis?.forEach((a, i) => dessinerHeros(c, a, 290 + i * 40, y + 14, 0.72, { t, coup: a.type ? Math.max(0, Math.sin(t * 3 + i)) * 0.5 : 0 }));
  const v = 0.5 + Math.sin(t * 8) * 0.035 + Math.sin(t * 13) * 0.02; lueur(c, F, y - 46, 235, '255,125,40', v); lueur(c, F, y + 6, 130, '255,150,60', v * 0.7); braises(c, F, y - 40, t, 18, 190);
}
export function decorBoutique(c, h, t, e) {
  const soir = e.ouverte && !e.clients.length;
  calque(c, 'boutique', 360, h, (d) => {
    bois(d, 0, 0, 360, h, '#75502f', true, 4, 27); const g = d.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(20,10,8,.62)'); g.addColorStop(1, 'rgba(30,14,8,.22)'); d.fillStyle = g; d.fillRect(0, 0, 360, h); poutre(d, 104, 0, 12, h); poutre(d, -5, 0, 370, 15);
    for (const Y of [98, 162]) { d.fillStyle = 'rgba(0,0,0,.4)'; d.fillRect(126, Y + 9, 222, 9); poutre(d, 122, Y, 230, 9, '#8a5b34'); for (const X of [140, 332]) { trace(d, [['M', X - 3, Y + 9], ['L', X + 3, Y + 9], ['Q', X + 2, Y + 18, X - 3, Y + 23]]); vol(d, '#4a2f1c', X, Y + 14, 10, 1.2); } }
  });
  fenetre(c, 26, 32, soir, t); lanterne(c, 236, 42, t); if (e.guilde) banniere(c, e.guilde, 336, 20, 0.62, t);
  e.pieces.filter((p) => !p.porteur && !p.perdue && !p.garde).slice(0, 12).forEach((p, i) => { const X = 142 + (i % 6) * 37, Y = i < 6 ? 98 : 162; c.fillStyle = 'rgba(0,0,0,.35)'; rond(c, X, Y, 11, 2.4); c.fill(); dessinerPiece(c, p, X, Y - (p.type === 'epee' || p.type === 'hache' ? 26 : 22), 0.5, 0); });
  if (e.clients.length > 1) { c.save(); c.filter = 'brightness(.55)'; e.clients.slice(1, 3).reverse().forEach((k, i, l) => dessinerClient(c, k, 26 - (l.length - 1 - i) * 26, h - 40, 0.84, t + i)); c.restore(); }
  if (e.clients[0]) dessinerClient(c, e.clients[0], 84, h - 24, 1.2, t);
  calque(c, 'comptoir', 360, h, (d) => { d.save(); d.shadowColor = 'rgba(0,0,0,.6)'; d.shadowBlur = 12; d.shadowOffsetY = -3; d.fillStyle = '#5a3820'; d.fillRect(-5, h - 48, 370, 52); d.restore(); bois(d, 0, h - 45, 360, 45, '#7b5030', true, 8, 40); const g = d.createLinearGradient(0, h - 57, 0, h - 43); g.addColorStop(0, '#d29a5e'); g.addColorStop(0.5, '#a36d3c'); g.addColorStop(1, '#4e2d16'); boite(d, -6, h - 57, 372, 14, 4); d.fillStyle = g; d.fill(); d.strokeStyle = '#2f1a0c'; d.lineWidth = 1.5; d.stroke(); d.fillStyle = 'rgba(0,0,0,.35)'; d.fillRect(0, h - 43, 360, 5); boite(d, 176, h - 72, 44, 16, 2); vol(d, '#7d2f2a', 198, h - 65, 24, 1.5); d.fillStyle = '#efe3c8'; d.fillRect(179, h - 61, 40, 4); vignettage(d, 360, h, 0.5); });
  for (let i = 0, n = Math.min(15, Math.ceil(e.or / 40)); i < n; i++) { const X = 282 + (i % 5) * 14, Y = h - 58 - Math.floor(i / 5) * 4 - (i % 2); rond(c, X, Y, 7, 2.8); metal(c, '#e3ab3a', X - 7, 0, X + 7, 0, 1); }
  lueur(c, 236, 60, 190, '255,190,100', 0.34 + Math.sin(t * 6) * 0.015);
}
export function decorTaverne(c, h, t, e) {
  const y = h - 34;
  calque(c, 'taverne', 360, h, (d) => {
    d.fillStyle = '#a8875f'; d.fillRect(0, 0, 360, h); for (let i = 0; i < 190; i++) { d.fillStyle = `rgba(${i % 2 ? '60,30,14' : '255,225,180'},${0.03 + rnd(i) * 0.05})`; rond(d, rnd(i) * 360, rnd(i + 200) * h, 5 + rnd(i + 5) * 24, 3 + rnd(i + 9) * 9, rnd(i)); d.fill(); }
    const g = d.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(26,12,10,.86)'); g.addColorStop(1, 'rgba(40,18,10,.5)'); d.fillStyle = g; d.fillRect(0, 0, 360, h); bois(d, 0, h - 96, 208, 60, '#5e3d25', true, 6, 19); poutre(d, -4, h - 100, 212, 8); poutre(d, 64, 12, 11, h - 110); poutre(d, 186, 0, 13, h); poutre(d, -5, 0, 370, 14); bois(d, 0, h - 38, 360, 38, '#61402a', false, 5, 11); d.fillStyle = 'rgba(0,0,0,.4)'; d.fillRect(0, h - 38, 360, 4);
    fourneau(d, 212, y, 138, 136, 1); poutre(d, 204, y - 146, 154, 12, '#7b5030'); tonneau(d, 22, y + 2); tonneau(d, 60, y + 2); tonneau(d, 41, y - 43, 0.92); for (let i = 0; i < 4; i++) { const X = 92 + i * 22, Y = h - 122; trait(d, '#8a7a68', 1.3, [X, Y - 10], [X, Y - 4]); boite(d, X - 6, Y - 4, 11, 13, 2); vol(d, '#a5794a', X, Y, 9, 1.4); d.strokeStyle = '#5b3a1c'; d.lineWidth = 2; d.beginPath(); d.arc(X + 6, Y + 2, 4, -1.4, 1.4); d.stroke(); } trait(d, '#4a2f1c', 4, [82, h - 132], [170, h - 132]); vignettage(d, 360, h, 0.6);
  });
  if (e.guilde) banniere(c, e.guilde, 126, 20, 0.92, t); flamme(c, 268, y - 5, 0.75, t + 2); flamme(c, 295, y - 5, 0.75, t + 5); flamme(c, 281, y - 4, 1.2, t);
  // Le mur des trophées : un écusson par boss, vide tant qu'il court encore.
  BOSS.forEach((k, i) => { const X = 172 + (i % 4) * 47 + (i > 3 ? 23 : 0), Y = 36 + (i > 3 ? 46 : 0), ok = !!e.vaincus[k]; trace(c, [['M', X - 19, Y - 20], ['Q', X, Y - 27, X + 19, Y - 20], ['Q', X + 21, Y + 10, X, Y + 24], ['Q', X - 21, Y + 10, X - 19, Y - 20]]); vol(c, ok ? '#a5713f' : '#3a271c', X, Y, 22, 1.6); if (ok) { c.lineWidth = 2.6; c.strokeStyle = '#ffd06a'; c.stroke(); lueur(c, X, Y, 34, '255,205,120', 0.3); }
    if (!ok) { c.fillStyle = '#8a6a50'; c.font = '700 20px Georgia,serif'; c.textAlign = 'center'; c.fillText('?', X, Y + 7); return; } c.save(); c.beginPath(); c.rect(X - 23, Y - 30, 46, 50); c.clip(); dessinerMonstre(c, k, X + 2, Y + 24, 0.5 / Math.max(1, MONSTRES[k].taille / 1.4), 0); c.restore(); });
  const n = Math.min(6, e.heros.length), ec = Math.min(50, 190 / Math.max(1, n)); e.heros.slice(0, 6).forEach((k, i) => dessinerHeros(c, k, 92 + i * ec, h - 9 - (i % 2) * 9, 0.86, { t, arme: e.pieces.find((p) => p.id === k.arme), bouclier: e.pieces.find((p) => p.id === k.bouclier), armure: e.pieces.find((p) => p.id === k.armure) }));
  const v = 0.52 + Math.sin(t * 7) * 0.04; lueur(c, 281, y - 40, 250, '255,135,50', v); braises(c, 281, y - 50, t, 9, 70); lanterne(c, 34, 44, t);
}
export const BOSS_LIEU = { croc: 'croc', mine: 'grumbar', soie: 'soie', pont: 'gorm', antre: 'dragon', crypte: 'roi', sommet: 'mere' };
export const LIEUX = { lisiere: [104, -78, 'La lisière'], route: [150, -40, 'Vieille route'], croc: [66, 70, 'La tanière'], mine: [186, 86, 'La mine'], marais: [236, -52, 'Le marais'], soie: [286, -84, 'Le nid'], pont: [296, 100, 'Le vieux pont'], col: [272, 50, 'Le col'], grotte: [136, 48, 'La grotte'], cretes: [206, 138, 'Les crêtes'], antre: [244, 112, 'L’antre'], galeries: [150, 106, 'Les galeries'], cimetiere: [226, 24, 'Le cimetière'], ossuaire: [176, 28, 'L’ossuaire'], crypte: [128, 22, 'La crypte'], nains: [84, 34, 'Cité engloutie'], aires: [326, 26, 'Les aires'], sommet: [316, 66, 'Le sommet'], gouffre: [262, 82, 'Le gouffre'] };
export const lieuxVus = (e) => ['lisiere', 'route', 'croc', ...(e.vaincus.croc ? ['mine', 'grotte'] : []), ...(e.vaincus.grumbar ? ['marais', 'soie', 'galeries'] : []), ...(e.vaincus.soie ? ['pont', 'cretes'] : []), ...(e.vaincus.gorm ? ['col', 'antre', 'cimetiere', 'ossuaire', 'crypte'] : []), ...(e.vaincus.roi ? ['nains', 'aires'] : []), ...(e.vaincus.dragon ? ['gouffre'] : []), ...(e.vaincus.roi && e.vaincus.dragon ? ['sommet'] : [])];
// La carte est dessinée pour 215 de haut, puis étirée : les lieux s'écartent, les dessins grandissent un peu.
const surCarte = (k, h) => [LIEUX[k][0], (LIEUX[k][1] < 0 ? 215 + LIEUX[k][1] : LIEUX[k][1]) * h / 215];
export const lieuxCarte = (e, h) => lieuxVus(e).map((k) => [k, ...surCarte(k, h), LIEUX[k][2]]);
export function decorCarte(c, h, t, e, choisi) {
  const etire = h / 215, Y = (v) => v * etire, z = Math.min(1.5, Math.max(1, Math.sqrt(etire)));
  const suite = !!e.vaincus.grumbar, P = (k) => surCarte(k, h), arbre = (d, x, y, s, q) => { d.fillStyle = 'rgba(60,35,15,.3)'; rond(d, x + 3 * s, y, 8 * s, 2 * s); d.fill(); for (let i = 0; i < 3; i++) { poly(d, [[x - (9 - i * 2) * s, y - i * 7 * s], [x, y - (14 + i * 6) * s], [x + (9 - i * 2) * s, y - i * 7 * s]]); vol(d, q, x, y - 8 * s, 12 * s, 0.9); } }, mont = (d, x, y, s) => { poly(d, [[x - 26 * s, y], [x - 9 * s, y - 24 * s], [x, y - 36 * s], [x + 13 * s, y - 20 * s], [x + 27 * s, y]]); vol(d, '#9a8f82', x - 5 * s, y - 14 * s, 27 * s, 1.4); poly(d, [[x, y - 36 * s], [x + 13 * s, y - 20 * s], [x + 27 * s, y], [x + 6 * s, y], [x + 2 * s, y - 18 * s]]); d.fillStyle = 'rgba(50,30,30,.3)'; d.fill(); poly(d, [[x - 9 * s, y - 24 * s], [x, y - 36 * s], [x + 9 * s, y - 25 * s], [x + 4 * s, y - 22 * s], [x, y - 27 * s], [x - 4 * s, y - 20 * s]]); d.fillStyle = '#fbf5ea'; d.fill(); };
  calque(c, `carte${suite}`, 360, h, (d) => {
    bois(d, 0, 0, 360, h, '#4b2f1c', false, 7, 24); d.save(); d.shadowColor = 'rgba(0,0,0,.7)'; d.shadowBlur = 14; const b = [['M', 12, 13]]; for (let i = 1; i < 24; i++) b.push(['L', 12 + i * 14.6, 11 + rnd(i) * 5]); for (let i = 1; i < 15; i++) b.push(['L', 348 - rnd(i + 30) * 5, 12 + i * (h - 24) / 15]); for (let i = 0; i < 24; i++) b.push(['L', 348 - i * 14.6, h - 11 - rnd(i + 60) * 5]); for (let i = 1; i < 15; i++) b.push(['L', 11 + rnd(i + 90) * 5, h - 12 - i * (h - 24) / 15]); trace(d, b); const g = d.createRadialGradient(180, h / 2, 30, 180, h / 2, 230); g.addColorStop(0, '#efdcae'); g.addColorStop(0.7, '#d9bb80'); g.addColorStop(1, '#a87c46'); d.fillStyle = g; d.fill(); d.restore(); d.save(); d.clip();
    for (let i = 0; i < 80; i++) { d.fillStyle = `rgba(110,65,25,${rnd(i) * 0.08})`; rond(d, rnd(i + 1) * 360, rnd(i + 2) * h, 4 + rnd(i + 3) * 22, 3 + rnd(i + 4) * 13, rnd(i) * 3); d.fill(); } trait(d, 'rgba(70,120,140,.55)', 9, [360, Y(74)], [318, Y(96), 326, Y(130)], [334, Y(164), 262, Y(123)], [236, Y(139), 226, h]); trait(d, 'rgba(150,200,205,.5)', 4, [360, Y(74)], [318, Y(96), 326, Y(130)], [334, Y(164), 262, Y(123)], [236, Y(139), 226, h]);
    for (const [x, y, s] of [[222, 58, 0.9], [252, 42, 1.15], [198, 72, 0.95], [310, 46, 1.2], [286, 62, 0.85], [172, 62, 0.7], [336, 66, 0.8]]) mont(d, x, Y(y), s * z); for (let i = 0; i < Math.round(17 * etire / z); i++) arbre(d, 42 + (i * 37) % 104 + rnd(i) * 8, Y(73) + Math.floor(i / 5) * 16 * z + rnd(i + 4) * 5, 0.85 * z, '#57743f'); for (let i = 0; i < 7; i++) arbre(d, 34 + i * 12, Y(58) + (i % 2) * 9, 0.75 * z, '#4b6552');
    for (let i = 0; i < Math.round(13 * etire); i++) { const x = 222 + rnd(i) * 104, y = Y(141) + rnd(i + 7) * 44 * etire; for (const k of [-3, 0, 3]) trait(d, '#6b7a3f', 1.2, [x, y], [x + k, y - 9]); rond(d, x, y + 2, 9, 2); d.fillStyle = 'rgba(70,110,110,.35)'; d.fill(); } d.save(); d.translate(0, Y(113) - 113); trace(d, [['M', 300, 116], ['Q', 312, 104, 340, 116], ['L', 340, 122], ['Q', 320, 111, 300, 122]]); vol(d, '#8d8377', 320, 113, 20, 1.2); d.restore();
    d.save(); d.translate(330, h - 32); for (let i = 0; i < 8; i++) { d.rotate(Math.PI / 4); poly(d, [[-3, 0], [0, i % 2 ? -10 : -17], [3, 0]]); d.fillStyle = i % 2 ? '#a87c46' : '#7a3a1e'; d.fill(); } d.restore(); d.restore();
    for (const [x, y, s] of [[34, h - 44, 1], [56, h - 34, 0.8], [58, h - 54, 0.7]]) { boite(d, x - 9 * s, y - 9 * s, 18 * s, 13 * s, 1); vol(d, '#d3a873', x, y - 3, 12 * s, 1.1); poly(d, [[x - 13 * s, y - 8 * s], [x, y - 21 * s], [x + 13 * s, y - 8 * s]]); vol(d, '#8c2f2f', x, y - 13 * s, 12 * s, 1.1); } vignettage(d, 360, h, 0.3);
  });
  const o = [44, h - 40], vus = lieuxVus(e), chemin = (...l) => { const p = l.filter((k) => !LIEUX[k] || vus.includes(k)).map((k) => (k === 'forge' ? o : P(k))); if (p.length < 2) return; c.beginPath(); p.forEach((q, i) => (i ? c.quadraticCurveTo((p[i - 1][0] + q[0]) / 2 + 10, (p[i - 1][1] + q[1]) / 2 - 7, ...q) : c.moveTo(...q))); c.stroke(); };
  c.strokeStyle = '#8a3b1f'; c.lineWidth = 2.6; c.lineCap = 'round'; c.setLineDash([5, 6]); c.lineDashOffset = -t * 5; chemin('forge', 'lisiere', 'croc'); chemin('forge', 'route', 'mine'); chemin('route', 'marais', 'soie'); chemin('mine', 'pont', 'col'); chemin('lisiere', 'grotte'); chemin('mine', 'cretes', 'antre'); chemin('mine', 'galeries'); c.setLineDash([]);
  c.textAlign = 'center'; c.font = 'italic 700 12.5px Georgia,serif'; for (const k of vus) { const [x, y] = P(k), boss = BOSS_LIEU[k], fini = BOSS_LIEU[k], ok = fini && e.vaincus[fini], r = boss && !ok ? 7 + Math.sin(t * 3) : 5.5; if (boss && !ok) { rond(c, x, y, r + 4); c.strokeStyle = 'rgba(190,40,20,.5)'; c.lineWidth = 2; c.stroke(); } if (k === choisi) { rond(c, x, y, 13 + Math.sin(t * 5) * 1.5); c.strokeStyle = '#7a2b0e'; c.lineWidth = 3; c.stroke(); } rond(c, x, y, r); vol(c, ok ? '#4f9d69' : boss ? '#c23a26' : '#d18a2c', x, y, 8, 1.6); if (ok) trait(c, '#fff', 2, [x - 3, y], [x - 0.6, y + 2.6], [x + 3.2, y - 2.6]); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = 'rgba(245,226,180,.92)'; c.strokeText(LIEUX[k][2], x, y + 19); c.fillStyle = '#43230f'; c.fillText(LIEUX[k][2], x, y + 19); }
  for (let i = 0; i < 3; i++) { const p = (t * 0.17 + i / 3) % 1; c.fillStyle = `rgba(90,70,60,${0.4 * (1 - p)})`; rond(c, 34 + Math.sin(p * 5 + i) * 4 + p * 8, h - 66 - p * 26, 2.5 + p * 5); c.fill(); }
}

// Le fond des gestes de la forge : le foyer ou l'établi, de tout près.
export function fondGeste(c, h, foyer, t) {
  calque(c, `geste${foyer ? 1 : 0}`, 360, h, (d) => {
    murPierre(d, 0, 0, 360, h, foyer ? '#5a4038' : '#574848', 40, 1.9); const g = d.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(12,6,10,.93)'); g.addColorStop(0.5, 'rgba(16,8,8,.6)'); g.addColorStop(1, 'rgba(10,5,5,.72)'); d.fillStyle = g; d.fillRect(0, 0, 360, h);
    if (foyer) for (let i = 0; i < 90; i++) { const y = h * 0.7 + rnd(i + 3) * h * 0.13, x = rnd(i) * 400 - 20, r = 11 + rnd(i + 5) * 12; poly(d, [[x - r, y], [x - r * 0.5, y - r * 0.8], [x + r * 0.5, y - r * 0.7], [x + r, y], [x + r * 0.4, y + r * 0.7], [x - r * 0.5, y + r * 0.6]]); vol(d, rnd(i + 7) > 0.55 ? '#c4511a' : '#3a2521', x, y, r, 1); }
    else { bois(d, 0, h * 0.84, 360, h * 0.16, '#50321f', false, 3, 24); d.fillStyle = 'rgba(0,0,0,.45)'; d.fillRect(0, h * 0.84, 360, 6); outils(d, 26, h * 0.2 + 30); outils(d, 262, h * 0.2 + 30); }
    vignettage(d, 360, h, 0.75);
  });
  if (foyer) lueur(c, 180, h * 0.75, 260, '255,90,20', 0.55 + Math.sin(t * 6) * 0.04);
}
// Les braises du premier plan : elles cachent le pied des flammes.
export function litBraises(c, h, t) {
  calque(c, 'lit-braises', 360, h, (d) => {
    for (let i = 0; i < 230; i++) { const v = i / 230, y = h * (0.77 + v * 0.26), x = rnd(i) * 400 - 20, r = 13 + rnd(i + 5) * 12 + v * 8; poly(d, [[x - r, y], [x - r * 0.5, y - r * 0.8], [x + r * 0.5, y - r * 0.7], [x + r, y], [x + r * 0.4, y + r * 0.7], [x - r * 0.5, y + r * 0.6]]); vol(d, rnd(i + 7) > 0.35 + v * 0.75 ? '#d65a1c' : '#33211e', x, y, r, 1); }
    d.globalCompositeOperation = 'source-atop'; const g = d.createLinearGradient(0, h * 0.78, 0, h); g.addColorStop(0, 'rgba(255,170,60,.25)'); g.addColorStop(0.35, 'rgba(20,8,6,.25)'); g.addColorStop(1, 'rgba(12,6,6,.85)'); d.fillStyle = g; d.fillRect(0, 0, 360, h);
  });
  lueur(c, 180, h * 0.79, 210, '255,120,30', 0.34 + Math.sin(t * 5) * 0.05);
}
export function cuve(c, y, t, eclat) { trace(c, [['M', 56, y], ['L', 304, y], ['Q', 316, y + 110, 296, y + 225], ['L', 64, y + 225], ['Q', 44, y + 110, 56, y]]); const g = c.createLinearGradient(50, 0, 310, 0); g.addColorStop(0, '#4d2d15'); g.addColorStop(0.3, '#a8713e'); g.addColorStop(1, '#3d220f'); c.fillStyle = g; c.fill(); for (let i = 1; i < 7; i++) trait(c, 'rgba(30,14,6,.5)', 1.6, [56 + i * 35, y], [52 + i * 36, y + 110, 64 + i * 33, y + 225]); for (const q of [46, 168]) { c.beginPath(); c.moveTo(50, y + q); c.quadraticCurveTo(180, y + q + 16, 310, y + q); c.lineTo(310, y + q + 15); c.quadraticCurveTo(180, y + q + 31, 50, y + q + 15); c.closePath(); metal(c, '#77726e', 50, 0, 310, 0, 1.6); } rond(c, 180, y, 125, 23); metal(c, '#8a5a32', 55, 0, 305, 0, 2); rond(c, 180, y, 114, 18); const w = c.createLinearGradient(0, y - 18, 0, y + 18); w.addColorStop(0, '#1b4a66'); w.addColorStop(1, '#5aa8cc'); c.fillStyle = w; c.fill(); for (let i = 0; i < 3; i++) { const p = (t * 0.9 + i / 3) % 1; rond(c, 180, y, 20 + p * 88, 3 + p * 13); c.strokeStyle = `rgba(230,248,255,${(1 - p) * 0.7 * eclat})`; c.lineWidth = 2; c.stroke(); } }
export function gros_marteau(c, x, y, rot) { c.save(); c.translate(x, y); c.rotate(rot); boite(c, 0, -8, 134, 15, 6); const g = c.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, '#a8713e'); g.addColorStop(1, '#4a2a13'); c.fillStyle = g; c.fill(); c.strokeStyle = '#2a160a'; c.lineWidth = 2; c.stroke(); boite(c, -25, -36, 44, 68, 6); metal(c, '#7a838e', -25, -36, 19, 30, 2.4); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-20, -31, 5, 56); c.restore(); }

// --- Les expéditions ---
function sapin(c, x, y, H, coul, givre) { for (let k = 0; k < 5; k++) { const L = H * (0.27 - k * 0.043), Y = y - k * H * 0.17; trace(c, [['M', x - L, Y], ['Q', x - L * 0.4, Y - H * 0.12, x, Y - H * 0.33], ['Q', x + L * 0.4, Y - H * 0.12, x + L, Y], ['Q', x, Y - H * 0.05, x - L, Y]]); c.fillStyle = coul; c.fill(); if (givre) { trace(c, [['M', x - L * 0.55, Y - H * 0.08], ['Q', x - L * 0.2, Y - H * 0.17, x, Y - H * 0.33], ['Q', x + L * 0.05, Y - H * 0.18, x - L * 0.55, Y - H * 0.08]]); c.fillStyle = givre; c.fill(); } } }
function crete(c, l, y, amp, coul, g, neigeux) { const p = [[0, y + 200], [0, y]]; for (let i = 0; i <= 12; i++) p.push([i * l / 12, y - (i % 2 ? amp * (0.5 + rnd(i + g) * 0.5) : amp * rnd(i + g) * 0.3)]); p.push([l, y + 200]); poly(c, p); c.fillStyle = coul; c.fill(); if (neigeux) for (let i = 3; i < p.length - 1; i++) if (p[i][1] < p[i - 1][1]) { const [x, Y] = p[i]; poly(c, [[x, Y], [x - 11, Y + 20], [x - 4, Y + 16], [x + 1, Y + 25], [x + 6, Y + 15], [x + 12, Y + 21]]); c.fillStyle = neigeux; c.fill(); } }
export function decorDonjon(c, l, h, nom, t, sol) {
  nom = { cimetiere: 'marais', ossuaire: 'mine', crypte: 'mine', nains: 'mine', aires: 'col', sommet: 'volcan', gouffre: 'grotte' }[nom] || nom;
  const ciel = { foret: ['#0b1230', '#24407a', '#5f7fa8'], route: ['#1a1436', '#6a3b62', '#d98a5e'], marais: ['#0a1716', '#1f3f38', '#5d7d58'], pont: ['#0d1430', '#2d4272', '#8a94b8'], col: ['#081028', '#1c4468', '#79b3c4'], mine: ['#0b0913', '#1c1626', '#2f2336'], grotte: ['#060a16', '#10203a', '#1d3a56'], volcan: ['#14060a', '#57191a', '#d8602a'] }[nom], creux = nom === 'mine' || nom === 'grotte';
  calque(c, `d${nom}${Math.round(sol)}`, l, h, (d) => {
    const g = d.createLinearGradient(0, 0, 0, sol); ciel.forEach((q, i) => g.addColorStop(i / 2, q)); d.fillStyle = g; d.fillRect(0, 0, l, h);
    if (creux) {
      murPierre(d, 0, 0, l, sol, nom === 'mine' ? '#43384c' : '#33425e', 21, 1.9); const o = d.createRadialGradient(l / 2, sol - 90, 20, l / 2, sol - 90, 170); o.addColorStop(0, '#0a0710'); o.addColorStop(0.55, 'rgba(12,8,18,.88)'); o.addColorStop(1, 'rgba(14,9,20,.3)'); d.fillStyle = o; d.fillRect(0, 0, l, sol); const v = d.createLinearGradient(0, 0, 0, sol * 0.6); v.addColorStop(0, 'rgba(6,4,10,.95)'); v.addColorStop(1, 'rgba(6,4,10,0)'); d.fillStyle = v; d.fillRect(0, 0, l, sol);
      for (let i = 0; i < 13; i++) { const x = rnd(i + 2) * l, H = 34 + rnd(i) * 90; trace(d, [['M', x - 13, -4], ['Q', x - 5, H * 0.5, x, H], ['Q', x + 6, H * 0.5, x + 15, -4]]); vol(d, nom === 'mine' ? '#3b3145' : '#2c3a54', x, H * 0.2, 26, 1.2); }
      if (nom === 'grotte') for (let i = 0; i < 16; i++) { const cote = i % 2 ? 1 : 0, x = cote ? l - rnd(i) * 74 : rnd(i) * 74, y = sol - 4 - rnd(i + 3) * 26, H = 34 + rnd(i + 5) * 78, q = ['#4fb8e8', '#a46de8', '#58d69a', '#e86d9e'][i % 4]; lueur(d, x, y - H * 0.5, H, canaux(q).join(','), 0.28); d.save(); d.translate(x, y); d.rotate((cote ? -1 : 1) * (0.1 + rnd(i + 7) * 0.45)); poly(d, [[-8, 0], [-10, -H * 0.76], [-1, -H], [9, -H * 0.7], [8, 0]]); metal(d, q, -10, 0, 10, 0, 1.4); poly(d, [[-8, 0], [-10, -H * 0.76], [-1, -H], [-2, 0]]); d.fillStyle = 'rgba(255,255,255,.2)'; d.fill(); d.restore(); }
      else for (const x of [22, l - 40]) poutre(d, x, 66, 18, sol - 62, '#6d482c'); if (nom === 'mine') poutre(d, 4, 54, l - 8, 19, '#6d482c'); if (nom === 'mine') for (const [x, d1] of [[40, 1], [l - 40, -1]]) { d.save(); d.translate(x, 74); d.rotate(d1 * 0.8); poutre(d, -4, 0, 9, 36, '#5a3a22'); d.restore(); }
      for (let i = 0; i < 6; i++) { const x = [70, 92, 126, 236, 262, 288][i], y = sol - 6 - (i % 3) * 5, q = ['#4fb8e8', '#a46de8', '#58d69a'][i % 3]; for (const [a, H] of [[-0.4, 20], [0.05, 32], [0.45, 17]]) { d.save(); d.translate(x, y); d.rotate(a); poly(d, [[-4, 0], [-5, -H * 0.7], [0, -H], [5, -H * 0.7], [4, 0]]); metal(d, q, -5, 0, 5, 0, 1); d.restore(); } }
    } else {
      for (let i = 0; i < 90; i++) { d.fillStyle = `rgba(255,255,240,${rnd(i) * 0.8})`; rond(d, rnd(i + 1) * l, rnd(i + 2) * sol * 0.55, 0.4 + rnd(i + 3) * 0.9); d.fill(); }
      const mx = l - 72, my = 104; lueur(d, mx, my, 140, '240,235,215', 0.55); rond(d, mx, my, 25); vol(d, '#f2ead2', mx, my, 30, 0, 0.5); for (const [a, b, r] of [[-8, -5, 5], [7, 6, 6], [4, -11, 3]]) { rond(d, mx + a, my + b, r); d.fillStyle = 'rgba(170,160,140,.3)'; d.fill(); }
      if (nom === 'col') { crete(d, l, sol - 70, 210, '#2d5270', 3, '#cfe4ee'); crete(d, l, sol - 30, 130, '#1b3850', 8, '#8fb4c8'); } else crete(d, l, sol - 86, nom === 'pont' ? 140 : 84, nuance(ciel[1], -8), 5, nom === 'pont' ? 'rgba(200,215,240,.45)' : null);
      const b = d.createLinearGradient(0, sol - 130, 0, sol); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(1, ciel[2]); d.globalAlpha = 0.45; d.fillStyle = b; d.fillRect(0, sol - 130, l, 130); d.globalAlpha = 1;
      if (nom === 'marais') { for (let i = 0; i < 9; i++) { const x = i * 44 + rnd(i) * 22, H = 150 + rnd(i + 2) * 120, q = i % 2 ? '#132a26' : '#0b1a18', y = sol + 2; d.strokeStyle = q; d.lineCap = 'round'; const br = (X, Y, a, L, w) => { if (L < 11) return; const x2 = X + Math.cos(a) * L, y2 = Y + Math.sin(a) * L; d.lineWidth = w; d.beginPath(); d.moveTo(X, Y); d.lineTo(x2, y2); d.stroke(); br(x2, y2, a - 0.35 - rnd(L + i) * 0.4, L * 0.68, w * 0.64); br(x2, y2, a + 0.3 + rnd(L + i + 3) * 0.4, L * 0.62, w * 0.6); }; br(x, y, -Math.PI / 2 + (rnd(i) - 0.5) * 0.3, H * 0.36, 11); } d.strokeStyle = 'rgba(220,235,230,.24)'; d.lineWidth = 0.9; for (const [x, y, r] of [[52, 128, 62], [298, 214, 54]]) { for (let i = 0; i < 9; i++) { const a = i * TAU / 9; d.beginPath(); d.moveTo(x, y); d.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); d.stroke(); } for (let k = 1; k < 6; k++) { d.beginPath(); for (let i = 0; i <= 9; i++) { const a = i * TAU / 9, q = (a + (i - 1) * TAU / 9) / 2, R = r * k / 6; i ? d.quadraticCurveTo(x + Math.cos(q) * R * 0.82, y + Math.sin(q) * R * 0.82, x + Math.cos(a) * R, y + Math.sin(a) * R) : d.moveTo(x + R, y); } d.stroke(); } } }
      else if (nom === 'volcan') { crete(d, l, sol - 40, 150, '#3b1518', 11, null); crete(d, l, sol - 6, 74, '#1f0d12', 4, null); poly(d, [[l * 0.16, sol - 30], [l * 0.4, sol - 236], [l * 0.52, sol - 236], [l * 0.8, sol - 30]]); vol(d, '#2c1216', l * 0.4, sol - 130, 130, 1.6); lueur(d, l * 0.46, sol - 240, 130, '255,110,30', 0.8); for (const [x, u] of [[0.42, -26], [0.46, 8], [0.5, 36]]) { trait(d, '#a82a12', 7, [l * x, sol - 236], [l * x + u * 0.2, sol - 170, l * x + u, sol - 110], [l * x + u * 1.3, sol - 70, l * x + u * 1.2, sol - 34]); trait(d, '#ffb24a', 2.6, [l * x, sol - 236], [l * x + u * 0.2, sol - 170, l * x + u, sol - 110], [l * x + u * 1.3, sol - 70, l * x + u * 1.2, sol - 34]); } for (let i = 0; i < 6; i++) { const x = i * 70 + rnd(i) * 30; trait(d, '#120709', 7, [x, sol], [x + 4, sol - 34, x - 3, sol - 62 - rnd(i) * 30]); trait(d, '#120709', 3.4, [x + 1, sol - 38], [x + 14, sol - 56]); trait(d, '#120709', 3, [x, sol - 48], [x - 13, sol - 66]); } }
      else { const givre = nom === 'route' ? null : 'rgba(205,225,245,.28)', n = nom === 'pont' ? [7, 5] : [13, 9]; for (let i = 0; i < n[0]; i++) sapin(d, (i + rnd(i) * 0.8) * l / n[0], sol - 26, 118 + rnd(i + 4) * 62, nom === 'route' ? '#3a2844' : '#19304a', givre && 'rgba(190,215,240,.13)'); for (let i = 0; i < n[1]; i++) sapin(d, nom === 'pont' ? [-6, 26, l - 22, l + 6, 6][i] : (i + rnd(i + 9) * 0.7) * l / n[1], sol + 4, 150 + rnd(i + 7) * 90, nom === 'route' ? '#1f1629' : '#0c1c2c', givre); }
      if (nom === 'route') { for (let i = 0; i < 8; i++) { const x = i * 52 - 8; poutre(d, x, sol - 40 + rnd(i) * 6, 7, 42, '#4a3022'); } poutre(d, -5, sol - 32, l + 10, 5, '#5b3c29'); poutre(d, -5, sol - 18, l + 10, 5, '#5b3c29'); }
    }
    const q = { foret: '#2a3d3a', route: '#58423a', marais: '#2b3d2c', pont: '#6d6a70', col: '#b7cbda', mine: '#352c3a', grotte: '#2b3650', volcan: '#3a2523' }[nom], s = d.createLinearGradient(0, sol - 14, 0, h); s.addColorStop(0, nuance(q, 26)); s.addColorStop(0.25, q); s.addColorStop(1, nuance(q, -48));
    d.fillStyle = s; d.beginPath(); d.moveTo(0, sol - 8); for (let i = 0; i <= 12; i++) d.lineTo(i * l / 12, sol - 9 - rnd(i + 5) * (nom === 'pont' ? 0 : 7)); d.lineTo(l, h); d.lineTo(0, h); d.fill();
    if (nom === 'pont') { murPierre(d, 0, sol - 8, l, h - sol + 8, '#77747c', 31, 1.25); const o = d.createLinearGradient(0, sol, 0, h); o.addColorStop(0, 'rgba(255,240,220,.1)'); o.addColorStop(1, 'rgba(8,6,18,.75)'); d.fillStyle = o; d.fillRect(0, sol - 8, l, h); for (let i = 0; i < 8; i++) { boite(d, i * 48 - 4, sol - 34, 30, 30, 3); vol(d, '#7d7a82', i * 48 + 10, sol - 20, 24, 1.8); } boite(d, -5, sol - 14, l + 10, 9, 2); vol(d, '#8f8c94', l / 2, sol - 10, l * 0.6, 1.5); }
    else for (let i = 0; i < 70; i++) { const y = sol + 2 + Math.pow(rnd(i + 3), 1.4) * (h - sol), z = 0.6 + (y - sol) / (h - sol + 1), x = rnd(i) * l; if (nom === 'foret' || nom === 'marais' || (nom === 'route' && i % 3 === 0)) for (const k of [-3, 0, 3]) trait(d, nuance(q, 14 + rnd(i) * 26), 1.1 * z, [x + k * 0.5, y], [x + k * z * 1.4, y - (6 + rnd(i + k + 5) * 5) * z]); else { rond(d, x, y, 5 * z * (0.5 + rnd(i + 6)), 2.2 * z); vol(d, nuance(q, (rnd(i) - 0.5) * 24), x, y, 6 * z, 0); } }
    if (nom === 'mine') { for (let i = 0; i < 9; i++) { d.save(); d.translate(i * 46 - 10, sol + 62); d.transform(1, 0, -0.5, 1, 0, 0); poutre(d, 0, 0, 9, 32, '#4d3322'); d.restore(); } for (const y of [sol + 66, sol + 87]) { d.fillStyle = '#17131b'; d.fillRect(0, y + 3, l, 3); d.fillStyle = '#8b8792'; d.fillRect(0, y, l, 3); } }
    if (nom === 'marais') for (const [x, y, r] of [[70, 74, 66], [282, 112, 80], [168, 160, 54]]) { rond(d, x, sol + y, r, r * 0.2); const w = d.createLinearGradient(0, sol + y - 14, 0, sol + y + 14); w.addColorStop(0, '#12211f'); w.addColorStop(1, '#4b7768'); d.fillStyle = w; d.fill(); }
    if (nom === 'volcan') for (const [x, y, u] of [[40, 60, 90], [210, 96, 130], [120, 150, 100]]) { const l1 = [[x, sol + y], [x + u * 0.4, sol + y - 9, x + u * 0.6, sol + y + 4], [x + u * 0.8, sol + y + 12, x + u, sol + y + 5]]; trait(d, '#8c2410', 9, ...l1); trait(d, '#ffae42', 3.4, ...l1); lueur(d, x + u / 2, sol + y, 70, '255,100,30', 0.4); }
    vignettage(d, l, h, 0.62);
  });
  if (nom === 'grotte') { for (const [x, y, q] of [[50, -60, '90,190,255'], [l - 46, -70, '170,110,255'], [l / 2, -16, '90,220,170']]) lueur(c, x, sol + y, 96, q, 0.42 + Math.sin(t * 1.4 + x) * 0.12); for (let i = 0; i < 22; i++) { const f = Math.max(0, Math.sin(t * 1.8 + i * 2.3)); c.fillStyle = `rgba(220,245,255,${f * 0.85})`; rond(c, rnd(i + 3) * l, rnd(i + 8) * sol, 1.3 * f); c.fill(); } }
  else if (nom === 'volcan') { lueur(c, l * 0.46, sol - 240, 150, '255,110,30', 0.4 + Math.sin(t * 3) * 0.12); brume(c, l, sol - 30, 40, '230,110,50', t, 0.16); braises(c, l * 0.3, sol + 60, t, 22, sol); braises(c, l * 0.75, sol + 40, t + 5, 22, sol); }
  else if (nom === 'mine') { for (const x of [31, l - 31]) { flamme(c, x, 142, 0.42, t + x); boite(c, x - 3, 140, 6, 20, 2); vol(c, '#6d4527', x, 150, 9, 1); lueur(c, x, 134, 190, '255,140,55', 0.5 + Math.sin(t * 8 + x) * 0.04); } for (const [x, q] of [[92, '90,190,255'], [262, '170,110,255']]) lueur(c, x, sol - 18, 62, q, 0.38 + Math.sin(t * 1.5 + x) * 0.1); for (let i = 0; i < 20; i++) { const p = (t * 0.035 + rnd(i)) % 1; c.fillStyle = `rgba(255,220,170,${0.3 * Math.sin(p * 3.14)})`; rond(c, rnd(i + 3) * l + Math.sin(t * 0.5 + i) * 16, sol * (0.35 + p * 0.65), 1); c.fill(); } }
  else if (nom === 'marais') { brume(c, l, sol - 36, 80, '150,190,150', t, 0.24); for (let i = 0; i < 13; i++) lueur(c, rnd(i) * l + Math.sin(t * 0.6 + i * 2) * 26, sol - 130 + rnd(i + 5) * 170 + Math.cos(t * 0.5 + i) * 16, 9, '190,255,110', 0.5 + 0.5 * Math.sin(t * 2 + i * 3)); }
  else { if (nom === 'col') { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(i * l / 20, 66 + k * 24 + Math.sin(i * 0.5 + t * 0.35 + k * 2) * 20); c.lineWidth = 34; c.strokeStyle = ['rgba(60,220,160,.09)', 'rgba(80,170,240,.08)', 'rgba(170,100,230,.07)'][k]; c.stroke(); } c.restore(); } brume(c, l, sol - 28, 34, nom === 'route' ? '230,150,110' : '190,210,240', t, 0.14); if (nom !== 'route') neige(c, l, h, t, nom === 'col' ? 80 : 34); else for (let i = 0; i < 13; i++) { const p = (t * 0.06 + rnd(i)) % 1; c.save(); c.translate(((rnd(i + 2) * l + p * 120) % (l + 20)), p * sol * 1.15); c.rotate(t * 1.3 + i); c.fillStyle = ['#c9682c', '#a83f22', '#d99a3c'][i % 3]; rond(c, 0, 0, 3.6, 1.7); c.fill(); c.restore(); } }
}

// --- Vignettes ---
const vues = new Map();
function vignette(cle, l, h, f) { if (vues.has(cle)) return vues.get(cle); const k = document.createElement('canvas'); k.width = l * 2.5; k.height = h * 2.5; const c = k.getContext('2d'); c.scale(2.5, 2.5); f(c); const u = k.toDataURL(); if (vues.size > 260) vues.clear(); vues.set(cle, u); return u; }
export const imagePiece = (p) => vignette(`p${p.type}${p.style}${p.metal}${p.qualite}-${p.pommeau}-${p.forme || 0}${p.garniture || 0}${montureDe(p)}${teinteDe(p)}${p.gemme || ''}${p.rune || ''}${p.etat < 35 ? 2 : p.etat < 70 ? 1 : 0}`, 56, 56, (c) => dessinerPiece(c, p, p.type === 'hache' ? 24 : 28, 29, 0.52, p.type === 'epee' ? 0.7 : p.type === 'hache' ? 0.4 : 0));
export const imageHeros = (h, gris) => vignette(`h${JSON.stringify(h.app)}${h.metier}${h.niv >= 4}${gris ? 1 : 0}`, 60, 64, (c) => { dessinerHeros(c, { ...h, id: 0 }, 30, 92, 0.86, { t: 1 }); if (gris) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(84,88,104,.62)'; c.fillRect(0, 0, 60, 64); } });
export const imageMonstre = (k, cache) => vignette(`m${k}${cache ? 1 : 0}`, 60, 60, (c) => { const m = MONSTRES[k], haut = k === 'soie' ? 132 : k === 'dragon' || k === 'dragonnet' ? 142 : k === 'golem' ? 108 : m.troll ? 112 : m.gobelin || m.mortvivant || k === 'ombre' || k === 'bandit' ? 100 : 72; dessinerMonstre(c, k, m.troll ? 33 : k.startsWith('dragon') ? 26 : 32, 56, Math.min(0.62, 54 / haut) / m.taille); if (cache) { c.globalCompositeOperation = 'source-in'; c.fillStyle = '#6b5548'; c.fillRect(0, 0, 60, 60); } });
export const imageTresor = (k) => vignette(`r${k}`, 40, 40, (c) => {
  if (k === 'essence') k = 'foudre';
  if (k === 'gemme') { dessinerGemme(c, 'rubis', 14, 23, 8); dessinerGemme(c, 'saphir', 26, 24, 7.4); dessinerGemme(c, 'emeraude', 20, 14, 7); }
  else if (GEMMES[k]) dessinerGemme(c, k, 20, 20, 9.8);
  else if (RUNES[k]) { lueur(c, 20, 21, 20, RUNES[k].rvb, 0.8); boite(c, 16, 4, 8, 7, 2); vol(c, '#8a5a34', 20, 7, 6, 1.4); rond(c, 20, 23, 12.5); vol(c, nuance(RUNES[k].coul, -70), 20, 23, 13, 1.8); c.save(); c.translate(20, 23.5); c.scale(1.35, 1.35); glyphe(c, k, 0, 0, 1, 1); c.restore(); rond(c, 15, 17, 3, 1.7, -0.6); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); }
  else { const m = TEINTES[k][3], b = k === 'dragon' ? [['M', -14, -10], ['Q', 0, -19, 14, -10], ['Q', 13, 8, 0, 17], ['Q', -13, 8, -14, -10]] : k === 'os' ? [['M', -15, 6], ['Q', -19, 14, -11, 15], ['Q', -6, 14, -4, 9], ['L', 8, -3], ['Q', 14, -3, 17, -8], ['Q', 17, -15, 9, -14], ['Q', 5, -12, 4, -7], ['L', -9, 5]] : [['M', -13, 8], ['L', -15, -4], ['L', -4, -15], ['L', 9, -12], ['L', 15, 1], ['L', 8, 14]]; c.translate(20, 20); trace(c, b); vol(c, m, 0, 0, 16, 1.8); trace(c, b); grain(c, k, m); }
});
export const imageBanniere = (g) => vignette(`b${g.embleme}${g.couleur}`, 60, 74, (c) => banniere(c, g, 30, 6, 1.12));
export const imageEmbleme = (n) => vignette(`e${n}`, 34, 34, (c) => dessinerEmbleme(c, n, 17, 18, 1));
export const imageTombe = (h) => vignette(`t${h.id}${JSON.stringify(h.app)}${h.bougie ? 1 : 0}`, 96, 116, (c) => {
  c.fillStyle = 'rgba(0,0,0,.45)'; rond(c, 48, 108, 45, 7); c.fill(); trace(c, [['M', 11, 107], ['L', 11, 46], ['Q', 12, 7, 48, 7], ['Q', 84, 7, 85, 46], ['L', 85, 107]]); vol(c, '#7f7d8a', 40, 50, 60, 2.2); for (let i = 0; i < 9; i++) trait(c, 'rgba(40,38,50,.35)', 1, [16 + rnd(i) * 60, 18 + rnd(i + 4) * 84], [20 + rnd(i) * 60, 23 + rnd(i + 4) * 84]);
  c.save(); rond(c, 48, 49, 27); c.fillStyle = '#45434f'; c.fill(); c.clip(); dessinerHeros(c, { ...h, id: 0 }, 48, 114, 0.88, { t: 1 }); c.fillStyle = 'rgba(84,88,104,.35)'; c.fillRect(0, 0, 96, 116); c.restore(); rond(c, 48, 49, 27); c.strokeStyle = '#b9b5c2'; c.lineWidth = 3; c.stroke(); boite(c, 22, 83, 52, 13, 3); c.fillStyle = 'rgba(30,28,38,.55)'; c.fill(); for (let i = 0; i < h.niv; i++) { c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 1.8 : 4.2, a = k * Math.PI / 5 - Math.PI / 2; c.lineTo(48 + (i - (h.niv - 1) / 2) * 10 + Math.cos(a) * r, 89.5 + Math.sin(a) * r); } c.fillStyle = '#e6b74c'; c.fill(); }
  c.fillStyle = '#4c6b3c'; for (const [x, y, r] of [[17, 104, 11], [30, 107, 8], [80, 105, 9], [14, 60, 5]]) { rond(c, x, y, r, r * 0.45); c.fill(); } if (h.bougie) { boite(c, 73, 90, 8, 17, 2); vol(c, '#f0e6cf', 77, 98, 10, 1.2); flamme(c, 77, 91, 0.26, 1); lueur(c, 77, 86, 44, '255,180,80', 0.7); }
});
