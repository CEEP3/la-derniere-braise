// Les pièces forgées en volume, d'après les mêmes tracés que les dessins 2D. Origine : la poignée ; y vers le haut.
import { T, mat, lumineux, maille, halo } from './monde.js';
import { LAMES, TETES, ECUS, TEINTES, GLYPHES, grain, trace, nuance } from './dessin.js';
import { RARES, RUNES, GEMMES, POMMEAUX, GARNITURES, TEINTES_MONTURE, montureDe, teinteDe } from './donnees.js';

const geos = new Map(), textures = new Map();
const geo = (cle, f) => { if (!geos.has(cle)) geos.set(cle, f()); return geos.get(cle); };
// Du tracé 2D (y vers le bas) vers une forme 3D : `k` échelle, `oy` le point du tracé posé à zéro.
function forme(d, k, oy = 0, sx = 1) { const s = new T.Shape(), Y = (y) => (oy - y) * k, X = (x) => x * k * sx; for (const [o, ...a] of d) { if (o === 'M') s.moveTo(X(a[0]), Y(a[1])); else if (o === 'L') s.lineTo(X(a[0]), Y(a[1])); else if (o === 'Q') s.quadraticCurveTo(X(a[0]), Y(a[1]), X(a[2]), Y(a[3])); else s.bezierCurveTo(X(a[0]), Y(a[1]), X(a[2]), Y(a[3]), X(a[4]), Y(a[5])); } return s; }
const relief = (s, e, b = 0.012, n = 6) => { const g = new T.ExtrudeGeometry(s, { depth: e, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b * 0.5, bevelSegments: 1, curveSegments: n }); g.translate(0, 0, -e / 2); return g; };
const vif = (g) => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };

// Le métal : brillant selon la qualité, avec le grain des matériaux rares.
export function metalDe(metal, q) {
  const rare = RARES[metal], c = TEINTES[metal]?.[q] || '#a5afb8';
  if (!rare) return mat(nuanceHex(c, metal === 'acier' ? 12 : 6), { metalness: 0.82, roughness: [0.62, 0.45, 0.34, 0.25, 0.18][q] });
  const cle = `grain${metal}${q}`; if (!textures.has(cle)) { const k = document.createElement('canvas'); k.width = k.height = 256; const x = k.getContext('2d'); x.scale(2.56, 2.56); x.translate(50, 60); x.fillStyle = c; x.fillRect(-50, -60, 100, 100); trace(x, [['M', -50, -60], ['L', 50, -60], ['L', 50, 40], ['L', -50, 40]]); grain(x, metal, c); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; textures.set(cle, t); }
  const cle2 = `m${cle}`; if (!textures.has(cle2)) textures.set(cle2, new T.MeshStandardMaterial({ map: textures.get(cle), bumpMap: textures.get(cle), bumpScale: 1.2, flatShading: true, metalness: { os: 0.05, obsidienne: 0.7, chitine: 0.35, pierre: 0.1, dragon: 0.45, argent: 0.95 }[metal] ?? 0.3, roughness: { os: 0.7, obsidienne: 0.12, chitine: 0.3, pierre: 0.75, dragon: 0.35 }[metal] ?? 0.4 }));
  return textures.get(cle2);
}
function nuanceHex(c, n) { const m = nuance(c, n).match(/\d+/g).map(Number); return `#${m.map((v) => v.toString(16).padStart(2, '0')).join('')}`; }
// Les coordonnées de texture suivent le tracé (−50…50) pour que le grain garde son échelle.
function plaquer(g, k) { const p = g.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = p.getX(i) / k / 100 + 0.5; u[i * 2 + 1] = p.getY(i) / k / 100 + 0.5; } g.setAttribute('uv', new T.BufferAttribute(u, 2)); return g; }

// Une lame à arête centrale : on coupe le tracé par tranches, et chaque tranche devient un losange.
function lame(d, k, oy, large) {
  const pts = forme(d, k, oy).getPoints(14), haut = Math.max(...pts.map((p) => p.y)), bas = Math.min(...pts.map((p) => p.y)), N = 22, tr = [];
  for (let i = 0; i <= N; i++) { const y = bas + (haut - bas) * (i === N ? 0.999 : i / N) + (i === 0 ? 1e-4 : 0), xs = []; pts.forEach((a, j) => { const b = pts[(j + 1) % pts.length]; if ((a.y - y) * (b.y - y) < 0) xs.push(a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y)); }); const g = xs.length ? Math.min(...xs) : 0, dr = xs.length ? Math.max(...xs) : 0; tr.push([y, g * large, dr * large]); }
  const v = [], quad = (a, b, c, e) => v.push(...a, ...b, ...c, ...a, ...c, ...e);
  for (let i = 0; i < N; i++) { const S = [tr[i], tr[i + 1]].map(([y, g, e]) => { const m = (g + e) / 2, t = Math.min(0.034, (e - g) * 0.2); return { g: [g, y, 0], f: [m, y, t], d: [e, y, 0], a: [m, y, -t] }; }), [b, h] = S; quad(b.g, b.f, h.f, h.g); quad(b.f, b.d, h.d, h.f); quad(b.d, b.a, h.a, h.d); quad(b.a, b.g, h.g, h.a); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return plaquer(g, k);
}
// Un bouclier bombé : anneaux du même contour, de plus en plus hauts vers le centre.
function bombe(d, k, oy, r0, r1, dome, ep = 0) {
  const pts = forme(d, k, oy).getPoints(9).slice(0, -1), n = pts.length, A = 5, v = [], P = (j, r) => { const p = pts[(j + n) % n]; return [p.x * r, p.y * r, dome * (1 - r * r) + ep]; };
  let aire = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % n]; aire += p.x * q.y - q.x * p.y; }); const s = aire > 0;
  for (let a = 0; a < A; a++) { const ra = r1 + (r0 - r1) * a / A, rb = r1 + (r0 - r1) * (a + 1) / A; for (let j = 0; j < n; j++) { const q = [P(j, ra), P(j + 1, ra), P(j + 1, rb), P(j, rb)]; if (!s) q.reverse(); v.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return plaquer(g, k);
}
function rune(groupe, k, places, s, z) {
  const m = lumineux(RUNES[k].coul, 1.5), tige = geo('tige', () => new T.BoxGeometry(1, 1, 1));
  for (const [x, y, f = 1] of places) for (const l of GLYPHES[k]) for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1], [bx, by] = l[i], e = s * f, dx = (bx - ax) * e, dy = -(by - ay) * e; for (const c of z) { const o = new T.Mesh(tige, m); o.position.set(x + (ax + bx) / 2 * e, y - (ay + by) / 2 * e, c); o.rotation.z = Math.atan2(dy, dx); o.scale.set(Math.hypot(dx, dy) + 0.8 * e, 1.3 * e, 0.012); groupe.add(o); } }
}
function gemme(k, r) { const g = new T.Mesh(geo('gemme', () => new T.IcosahedronGeometry(1, 0)), mat(GEMMES[k].coul, { emissive: GEMMES[k].coul, emissiveIntensity: 0.45, metalness: 0.1, roughness: 0.05 })); g.scale.set(r, r * 1.15, r * 0.8); const o = new T.Group(); o.add(g); const h = halo(GEMMES[k].coul, r * 6, 0.35); o.add(h); return o; }

const GARDES = [
  [['M', -18, 11], ['L', 18, 11], ['L', 18, 18], ['L', -18, 18]],
  [['M', -20, 9], ['Q', -10, 14, 0, 11], ['Q', 10, 14, 20, 9], ['L', 19, 16], ['Q', 8, 21, 0, 19], ['Q', -8, 21, -19, 16]],
  [['M', 0, 20], ['L', -8, 19], ['L', -13, 17], ['L', -19, 16], ['L', -23, 11], ['L', -29, 1], ['Q', -16, 3, -6, 11], ['L', 6, 11], ['Q', 16, 3, 29, 1], ['L', 23, 11], ['L', 19, 16], ['L', 13, 17], ['L', 8, 19]],
  [['M', -6, 11], ['L', -16, 11], ['L', -24, 0], ['L', -23, 14], ['L', -14, 19], ['L', -10, 27], ['L', -6, 19], ['L', 6, 19], ['L', 10, 27], ['L', 14, 19], ['L', 23, 14], ['L', 24, 0], ['L', 16, 11], ['L', 6, 11]],
  null,
  [['M', -20, 25], ['Q', -23, 11, 0, 10], ['Q', 23, 11, 20, 25], ['Q', 13, 17, 0, 19.5], ['Q', -13, 17, -20, 25]],
];
const PLASTRON = [['M', -31, -32], ['Q', -22, -41, -13, -40], ['Q', 0, -22, 13, -40], ['Q', 22, -41, 31, -32], ['Q', 22, -12, 26, 6], ['L', 22, 32], ['Q', 0, 43, -22, 32], ['L', -26, 6], ['Q', -22, -12, -31, -32]];
export const orDe = (p) => mat(TEINTES_MONTURE[teinteDe(p)], { metalness: 0.85, roughness: 0.3 });
const cyl = (a, b, h, n = 8) => geo(`c${a}|${b}|${h}|${n}`, () => new T.CylinderGeometry(a, b, h, n));
const boule = (r, n = 1) => geo(`b${r}|${n}`, () => new T.IcosahedronGeometry(r, n));

export function fabriquer(p) {
  const g = new T.Group(), q = p.qualite, F = p.forme || 0, G = montureDe(p), or = orDe(p), pom = mat(POMMEAUX[p.pommeau] || POMMEAUX[0], { roughness: 0.35, metalness: 0.2 }), gar = GARNITURES[p.type].choix[p.garniture || 0], fer = metalDe(p.metal || 'fer', q), gros = p.style === 'lourd' ? 1.2 : p.style === 'leger' ? 0.84 : 1;
  const incr = lumineux(q === 4 ? '#ffd06a' : '#a8dcff', 1.1);
  if (p.type === 'epee') {
    const k = 0.0165, oy = 29, y = (v) => (oy - v) * k;
    g.add(maille(geo(`lame${F}${gros}`, () => lame(LAMES[F], k, oy, gros * 1.25)), fer));
    g.add(maille(cyl(0.055, 0.05, 0.4), mat(gar, { roughness: 0.9 }), 0, y(29), 0)); for (let i = 0; i < 4; i++) g.add(maille(geo('spire', () => new T.TorusGeometry(0.056, 0.011, 4, 8)), mat('#d8b070', { roughness: 0.7 }), 0, y(22.5 + i * 4.4), 0, Math.PI / 2 + 0.25));
    if (G === 4) g.add(maille(cyl(0.27, 0.27, 0.06, 14), or, 0, y(14.5), 0)); else g.add(maille(geo(`garde${G}`, () => vif(relief(forme(GARDES[G], k, oy), 0.1, 0.022))), or));
    g.add(maille(boule(0.105), pom, 0, y(45), 0)); g.add(maille(cyl(0.065, 0.05, 0.05), or, 0, y(40), 0));
    if (p.gemme) for (const z of [0.085, -0.085]) { const o = gemme(p.gemme, 0.075); o.position.set(0, y(15), z); g.add(o); }
    const cx = (i) => (F === 2 ? [0.01, 0.02, 0.055, 0.1][i] : F === 3 ? [-1, 1, -1, 1][i] * 0.01 : 0);
    if (p.rune) rune(g, p.rune, [0, 1, 2, 3].map((i) => [cx(i), y(2 - i * 12)]), 0.0115, [0.036, -0.036]); else if (q >= 3) for (const z of [0.03, -0.03]) for (let i = 0; i < 4; i++) g.add(maille(geo('entaille', () => new T.OctahedronGeometry(0.024, 0)), incr, cx(i), y(2 - i * 10), z));
  } else if (p.type === 'hache') {
    const k = 0.0165, oy = 22, y = (v) => (oy - v) * k;
    g.add(maille(cyl(0.05, 0.058, 1.62), mat(gar, { roughness: 0.9 }), 0, y(0), 0));
    const tete = geo(`tete${F}`, () => { const a = relief(forme(TETES[F][0], k, oy), 1, 0, 8), P = a.attributes.position; for (let i = 0; i < P.count; i++) { const x = Math.abs(P.getX(i)); P.setZ(i, P.getZ(i) * Math.max(0.006, 0.17 * (1 - x / 0.62))); } return plaquer(vif(a), k); });
    const t = new T.Group(); t.position.y = y(-28); t.scale.setScalar(gros * 1.12); const bouge = (o) => { o.position.y -= y(-28); return o; };
    t.add(bouge(maille(tete, fer))); if (F === 1) { const o = bouge(maille(tete, fer)); o.rotation.y = Math.PI; t.add(o); }
    t.add(maille(cyl(0.1, 0.1, 0.36), or)); g.add(t);
    if (p.gemme) for (const z of [0.1, -0.1]) { const o = gemme(p.gemme, 0.075); o.position.set(0.02, 0, z); t.add(o); }
    if (p.rune) rune(t, p.rune, [[0.27, 0.1], [0.28, -0.12], ...(F === 1 ? [[-0.27, 0.1], [-0.28, -0.12]] : [])], 0.0145, [0.085, -0.085]); else if (q >= 3) for (const z of [0.085, -0.085]) for (const v of [-0.13, 0, 0.13]) t.add(maille(geo('entaille', () => new T.OctahedronGeometry(0.024, 0)), incr, 0.27, v, z));
    if (G === 1) g.add(maille(geo('pique', () => new T.ConeGeometry(0.075, 0.42, 4)), or, 0, y(-60), 0)); else if (G === 2) g.add(maille(geo('crochet', () => vif(relief(forme([['M', 0, -40], ['Q', -16, -44, -25, -28], ['Q', -23, -23, -24, -17], ['Q', -15, -29, 0, -26]], k, oy), 0.06, 0.014))), or)); else if (G === 3) g.add(maille(boule(0.12), or, 0, y(-54), 0));
    g.add(maille(cyl(0.075, 0.068, 0.27), pom, 0, y(30), 0)); g.add(maille(boule(0.08), or, 0, y(50), 0));
  } else if (p.type === 'baton') {
    const h = 1.95, bois = mat(gar, { roughness: 0.95 }), haut = 1.28, orbe = p.gemme ? GEMMES[p.gemme].coul : p.rune ? RUNES[p.rune].coul : POMMEAUX[p.pommeau] || '#57c4c0';
    if (F === 0) g.add(maille(geo('noueux', () => new T.TubeGeometry(new T.CatmullRomCurve3([[0, -0.68], [0.05, -0.3], [-0.04, 0.1], [0.05, 0.5], [-0.02, 0.95], [0, haut]].map((v) => new T.Vector3(v[0], v[1], v[0] * 0.6))), 14, 0.058, 6)), bois));
    else g.add(maille(cyl(0.045, 0.055, h, F === 2 ? 6 : 8), bois, 0, haut - h / 2, 0));
    if (F === 2) for (let i = 0; i < 5; i++) g.add(maille(geo('anneau', () => new T.TorusGeometry(0.06, 0.018, 4, 8)), fer, 0, -0.35 + i * 0.36, 0, Math.PI / 2)); if (F === 3) g.add(maille(geo('spirale', () => new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 26 }, (_, i) => new T.Vector3(Math.cos(i) * 0.062, -0.6 + i * 0.072, Math.sin(i) * 0.062))), 70, 0.016, 4)), fer));
    g.add(maille(cyl(0.09 * gros, 0.055, 0.16), fer, 0, haut, 0), maille(cyl(0.06, 0.03, 0.12), or, 0, -0.7, 0));
    const c = haut + 0.27, O = maille(boule(0.135 * gros, p.gemme ? 0 : 2), mat(orbe, { emissive: orbe, emissiveIntensity: 0.75 + q * 0.12, roughness: 0.1 }), 0, c, 0); g.add(O); const l = halo(orbe, 0.75 + q * 0.12, 0.55); l.position.y = c; g.add(l);
    if (G === 0) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.add(maille(geo('griffe', () => { const s = new T.TubeGeometry(new T.CatmullRomCurve3([[0.05, 0], [0.2, 0.13], [0.2, 0.31], [0.07, 0.47]].map((v) => new T.Vector3(v[0], v[1], 0))), 8, 0.024, 5); return s; }), or, 0, haut + 0.05, 0, 0, a)); }
    else if (G === 1) g.add(maille(geo('lune', () => { const a = new T.TorusGeometry(0.27, 0.04, 6, 18, Math.PI * 1.35); a.rotateZ(-Math.PI * 1.175 + Math.PI / 2 + Math.PI / 2); return a; }), or, 0, c, 0)); else if (G === 2) for (const d of [-1, 1]) g.add(maille(geo(`aile${d}`, () => vif(relief(forme([['M', 0, 0], ['Q', d * 14, -6, d * 26, -28], ['L', d * 23, -14], ['L', d * 25, -12], ['L', d * 17, -3], ['L', d * 18, 1], ['L', d * 4, 8]], 0.0165, 0), 0.05, 0.012))), or, d * 0.07, haut + 0.1, 0)); else for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.add(maille(geo('rayon', () => new T.ConeGeometry(0.035, 0.18, 4)), or, Math.cos(a) * 0.25, c + Math.sin(a) * 0.25, 0, 0, 0, a - Math.PI / 2)); }
    if (p.rune) rune(g, p.rune, [[0, 0.85], [0, 0.5]], 0.012, [0.075, -0.075]); else if (q >= 3) for (const v of [0.4, 0.6, 0.8]) g.add(maille(geo('entaille', () => new T.OctahedronGeometry(0.024, 0)), incr, 0, v, 0.06));
  } else if (p.type === 'bouclier') {
    const k = 0.0135 * gros, oy = -2, b = ECUS[F], M = p.garniture || 0, rare = !!RARES[p.metal], fond = POMMEAUX[p.pommeau] || POMMEAUX[0], clair = rare ? fond : nuance(fond, 60);
    const cle = `ecu${M}${p.pommeau}${rare ? p.metal + q : ''}`; if (!textures.has(cle)) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.scale(2.56, 2.56); x.translate(50, 52); const m = rare ? TEINTES[p.metal][q] : fond; x.fillStyle = m; x.fillRect(-50, -52, 100, 100); if (rare) { x.beginPath(); x.rect(-50, -52, 100, 100); grain(x, p.metal, m); } else { x.strokeStyle = nuance(fond, -22); x.lineWidth = 1.2; for (let i = -40; i < 50; i += 11) { x.beginPath(); x.moveTo(i, -52); x.lineTo(i, 50); x.stroke(); } }
      x.fillStyle = x.strokeStyle = clair; if (rare) x.globalAlpha = 0.85; if (M === 0) { x.lineWidth = 7; x.beginPath(); x.moveTo(-40, -20); x.lineTo(0, 6); x.lineTo(40, -20); x.stroke(); } else if (M === 2) { x.fillRect(-6, -60, 12, 120); x.fillRect(-50, -14, 100, 12); } else if (M === 3) { x.fillRect(-50, -60, 50, 53); x.fillRect(0, -7, 50, 70); } else if (M === 4) for (const X of [-30, -12, 6, 24]) x.fillRect(X, -60, 8, 120); else if (M === 5) { x.rotate(-0.72); x.fillRect(-70, -9, 140, 14); }
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; textures.set(cle, new T.MeshStandardMaterial({ map: t, roughness: rare ? 0.35 : 0.6, metalness: rare ? 0.3 : 0.05 })); }
    g.add(maille(geo(`champ${F}${gros}`, () => bombe(b, k, oy, 0, 0.88, 0.16)), textures.get(cle))); g.add(maille(geo(`bord${F}${gros}`, () => vif(bombe(b, k, oy, 0.82, 1, 0.16, 0.035))), rare ? or : fer)); const dos = maille(geo(`dos${F}${gros}`, () => { const a = new T.ShapeGeometry(forme(b, k, oy), 8); a.rotateY(Math.PI); a.translate(0, 0, -0.01); return a; }), mat('#4a2e1c')); g.add(dos);
    const u = new T.Group(); u.position.set(0, 4 * k, 0.17); g.add(u); if (G === 0) u.add(maille(boule(0.13 * gros, 1), or)); else if (G === 1) { u.add(maille(cyl(0.16, 0.18, 0.06, 4), or, 0, 0, 0, Math.PI / 2)); u.add(maille(geo('pointe', () => { const a = new T.ConeGeometry(0.1, 0.34, 4); a.rotateX(Math.PI / 2); return a; }), or, 0, 0, 0.17)); } else if (G === 2) { const o = maille(geo('losange', () => new T.OctahedronGeometry(0.2, 0)), or); o.scale.set(0.85, 1.1, 0.5); u.add(o); } else for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; u.add(maille(boule(0.11, 1), or), maille(geo('rayon', () => new T.ConeGeometry(0.035, 0.18, 4)), or, Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0.02, 0, 0, a - Math.PI / 2)); }
    if (p.gemme) { const o = gemme(p.gemme, 0.085); o.position.z = 0.13; u.add(o); }
    if (p.rune) rune(g, p.rune, [[0, 0.36 * gros], [-0.24 * gros, 0.05], [0.24 * gros, 0.05], [0, -0.26 * gros]], 0.015, [0.17]); else if (q >= 3) for (const [X, Y] of [[0, 0.4], [-0.27, 0.1], [0.27, 0.1], [0, -0.3]]) g.add(maille(geo('entaille2', () => new T.OctahedronGeometry(0.035, 0)), incr, X * gros, Y * gros, 0.15));
    if (!F) for (const [X, Y] of [[-24, -29], [24, -29], [-24, 2], [24, 2], [0, 35]]) g.add(maille(boule(0.035), or, X * k, (oy - Y) * k, 0.06));
  } else {
    const k = 0.0145, m = fer, tors = geo(`plastron${gros}`, () => { const a = relief(forme(PLASTRON, k, 0, gros), 0.02, 0.02, 10), P = a.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) / (0.46 * gros), y = P.getY(i); P.setZ(i, P.getZ(i) * 1 + 0.2 * (1 - x * x) + (y > -0.1 ? 0.05 * (1 - Math.abs(x)) : 0)); } return plaquer(vif(a), k); });
    g.add(maille(tors, m)); const dos = maille(tors, m); dos.rotation.y = Math.PI; g.add(dos);
    if (F) for (let j = 0; j < (F === 3 ? 6 : 5); j++) { const Y = 0.28 - j * (F === 3 ? 0.13 : 0.15), L = 0.36 + (j > 2 ? 0.02 : -0.03) * 1; if (F === 3) g.add(maille(geo(`lamelle${gros}`, () => { const a = new T.CylinderGeometry(0.42 * gros, 0.45 * gros, 0.11, 14, 1, true, -1.15, 2.3); a.scale(1, 1, 0.55); return a; }), m, 0, Y, 0.02)); else for (let i = -3; i < 4; i++) { const x = (i + (j % 2) * 0.5) * 0.11; if (Math.abs(x) < L) g.add(F === 1 ? maille(geo('ecaille', () => { const a = new T.CylinderGeometry(0.07, 0.02, 0.17, 5); a.scale(1, 1, 0.4); return a; }), m, x, Y, 0.21 - x * x * 0.9) : maille(geo('maillon', () => new T.TorusGeometry(0.045, 0.014, 4, 7)), m, x, Y, 0.23 - x * x * 0.9)); } }
    g.add(maille(geo(`ceinture${gros}`, () => { const a = new T.CylinderGeometry(0.39 * gros, 0.38 * gros, 0.13, 16, 1, true); a.scale(1, 1, 0.62); return a; }), new T.MeshStandardMaterial({ color: pom.color, roughness: 0.6, side: T.DoubleSide }), 0, -0.2, 0)); g.add(maille(boule(0.08), or, 0, -0.2, 0.25));
    if (p.gemme) { const o = gemme(p.gemme, 0.1); o.position.set(0, -0.19, 0.29); g.add(o); }
    if (q >= 2 || p.garniture) g.add(maille(geo(`col${gros}`, () => { const a = new T.TorusGeometry(0.19, 0.03, 5, 12, Math.PI); a.rotateZ(Math.PI); return a; }), mat(gar, { metalness: 0.7, roughness: 0.35 }), 0, 0.52, 0.17));
    if (p.rune) rune(g, p.rune, [[-0.2, 0.2], [0, 0.12], [0.2, 0.2]], 0.015, [0.29]); else if (q >= 3) for (const X of [-0.18, 0, 0.18]) g.add(maille(geo('entaille2', () => new T.OctahedronGeometry(0.035, 0)), incr, X, 0.18, 0.27));
    for (const o of epaulieres(p, 1)) g.add(o);
  }
  const lueur = p.rune ? RUNES[p.rune].coul : q === 4 ? '#ffb43c' : q === 3 ? '#5aa0ff' : null;
  if (lueur) { const h = halo(lueur, p.type === 'bouclier' || p.type === 'armure' ? 2 : 1.7, p.rune ? 0.32 : 0.16); h.position.set(0, p.type === 'epee' ? 0.75 : p.type === 'hache' ? 0.75 : p.type === 'baton' ? 0.7 : 0, -0.05); g.add(h); }
  return g;
}
// Les épaulières se voient aussi sur le héros qui porte l'armure.
export function epaulieres(p, s = 1) {
  const G = montureDe(p), or = orDe(p); if (!G) return [];
  return [-1, 1].map((d) => { const o = new T.Group(); o.position.set(d * 0.46 * s, 0.5 * s, 0); o.scale.setScalar(s);
    if (G === 1) { const m = maille(boule(0.2, 1), or); m.scale.set(1, 0.75, 1); o.add(m); } else if (G === 2) { const m = maille(boule(0.18, 1), or); m.scale.set(1, 0.7, 1); o.add(m, maille(geo('pic', () => new T.ConeGeometry(0.07, 0.34, 5)), or, d * 0.08, 0.17, 0, 0, 0, -d * 0.35), maille(geo('pic2', () => new T.ConeGeometry(0.05, 0.22, 5)), or, d * 0.18, 0.07, 0, 0, 0, -d * 1)); }
    else o.add(maille(geo(`epaule${d}`, () => vif(relief(forme([['M', d * -10, 4], ['Q', d * 6, -8, d * 24, -24], ['L', d * 19, -11], ['L', d * 22, -8], ['L', d * 14, 0], ['L', d * 16, 4], ['L', d * 6, 12]], 0.0165, 0), 0.12, 0.02))), or)); return o; });
}
// Un trésor de quête : gemme, fiole d'essence ou morceau de matière.
export function tresor(k) {
  const g = new T.Group();
  if (k === 'gemme') { ['rubis', 'saphir', 'emeraude'].forEach((q, i) => { const o = gemme(q, 0.2); o.position.set([-0.22, 0.22, 0][i], [0, 0, 0.32][i], 0); g.add(o); }); return g; }
  if (k === 'essence') { ['feu', 'foudre', 'glace'].forEach((q, i) => { const o = tresor(q); o.scale.setScalar(0.62); o.position.set([-0.3, 0.3, 0][i], [0, 0, 0.42][i], [0, 0, -0.2][i]); g.add(o); }); return g; }
  if (GEMMES[k]) { g.add(gemme(k, 0.4)); return g; }
  if (RUNES[k]) { const c = RUNES[k].coul; g.add(maille(boule(0.36, 2), new T.MeshStandardMaterial({ color: '#cfe8f0', roughness: 0.05, transparent: true, opacity: 0.32 }))); const l = maille(boule(0.3, 2), mat(c, { emissive: c, emissiveIntensity: 0.9, roughness: 0.3 })); l.scale.y = 0.85; l.position.y = -0.03; g.add(l, maille(cyl(0.11, 0.13, 0.22), mat('#cfe8f0', { roughness: 0.1 }), 0, 0.4, 0), maille(cyl(0.12, 0.1, 0.16), mat('#8a5a34'), 0, 0.54, 0)); rune(g, k, [[0, -0.02]], 0.03, [0.37]); g.add(halo(c, 1.6, 0.4)); return g; }
  const m = metalDe(k, 3);
  if (k === 'os') { const a = maille(cyl(0.085, 0.085, 0.7), m, 0, 0, 0, 0, 0, -0.8); g.add(a); for (const d of [-1, 1]) for (const e of [-1, 1]) g.add(maille(boule(0.13, 1), m, d * 0.27 + e * 0.07, d * 0.25 - e * 0.08, 0)); }
  else if (k === 'dragon' || k === 'chitine') for (const [x, y, z, r] of [[-0.18, 0, 0, 0.5], [0.2, 0.02, 0.08, -0.4], [0, -0.05, 0.2, 0]]) { const o = maille(geo('ecailleG', () => plaquer(vif(relief(forme([['M', -14, -10], ['Q', 0, -19, 14, -10], ['Q', 13, 8, 0, 17], ['Q', -13, 8, -14, -10]], 0.022, 0), 0.05, 0.03)), 0.022)), m, x, y, z, 0.1, 0, r); g.add(o); }
  else if (k === 'argent' || k === 'mithril' || k === 'fer' || k === 'acier') for (const [x, y, z] of [[-0.24, 0, 0], [0.24, 0, 0], [0, 0.2, 0]]) g.add(maille(geo('lingot', () => { const a = new T.CylinderGeometry(0.16, 0.24, 0.19, 4); a.rotateY(Math.PI / 4); a.scale(1, 1, 1.9); return vif(a); }), m, x, y, z));
  else for (const [x, y, z, s] of [[-0.12, 0, 0, 0.34], [0.24, -0.08, 0.1, 0.22], [0.05, -0.16, 0.26, 0.16]]) g.add(maille(geo(`caillou${s}`, () => plaquer(new T.DodecahedronGeometry(s, 0), 0.0145)), m, x, y, z, s * 9, s * 5));
  return g;
}
