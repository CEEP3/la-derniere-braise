// La 3D du jeu : le moteur de rendu, les modèles, les particules et la projection vers l'écran.
// Si WebGL manque ou si le joueur choisit les graphismes simples, `pret` reste faux et le jeu garde ses dessins 2D.
import { REGLES3D } from './donnees.js';
export let T = null; // Three.js, chargé seulement si la 3D sert
export const etat = { pret: false, echec: false, avance: 0 };
export const modeles = {};
const FICHIERS = ['gens', 'loup', 'araignee', 'orc', 'demonbleu', 'yeti', 'geant', 'fantome', 'dragon1', 'dragon2', 'donjon', 'cimetiere', 'carte', 'meubles'];
let moteur = null, atelier = null, finesse = 2, ombres = true, lent = 0, vus = 0, precedent = 0, hote = null, taille = [0, 0], vueActuelle = null, muet = false;

export async function charger(progres = () => {}) {
  try {
    const essai = document.createElement('canvas'); if (!essai.getContext('webgl2')) throw new Error('WebGL absent');
    T = await import('../vendor/trois.js');
    moteur = creerMoteur(); moteur.domElement.className = 'gl'; moteur.domElement.setAttribute('aria-hidden', 'true');
    moteur.domElement.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); etat.pret = false; etat.echec = true; moteur.domElement.remove(); etat.perdue?.(); });
    const l = new T.GLTFLoader(); l.setMeshoptDecoder(T.MeshoptDecoder); let n = 0;
    await Promise.all(FICHIERS.map(async (f) => { const g = await l.loadAsync(new URL(`../modeles/${f}.glb`, import.meta.url).href); modeles[f] = g; etat.avance = ++n / FICHIERS.length; progres(etat.avance); }));
    for (const f of ['donjon', 'cimetiere', 'carte', 'meubles']) { const d = {}; for (const o of modeles[f].scene.children) d[o.name] = o; modeles[f] = d; }
    etat.pret = true;
  } catch (x) { etat.echec = true; console.warn('Graphismes simples :', x.message); }
  return etat.pret;
}
function creerMoteur() {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.toneMapping = T.NeutralToneMapping; r.localClippingEnabled = true; /* les trophées sont des bustes coupés */ r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.setClearColor(0, 0);
  // Un petit décor lumineux que les métaux reflètent : feu à gauche, ciel froid à droite.
  const s = new T.Scene(); s.background = new T.Color('#1a1512');
  for (const [c, f, x, y, z, l, h] of [['#ff9a4a', 5, -6, 1, 2, 3, 5], ['#bcd4ff', 4, 6, 3, 1, 3, 5], ['#fff2d8', 5, 0, 7, 0, 6, 1], ['#ffd9a0', 1.5, 0, 0, 8, 7, 2], ['#7f9cc8', 1.2, 0, 1, -8, 8, 4]]) { const m = new T.Mesh(new T.BoxGeometry(l, h, 0.2), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
  const p = new T.PMREMGenerator(r); r.reflets = p.fromScene(s, 0.03).texture; p.dispose();
  return r;
}

// --- Une scène : lumières fixes en nombre (les mêmes programmes servent partout), brouillard, ciel ---
export function nouvelleScene({ fond = '#1a1012', bas, brume = [14, 34], ciel = '#ffe2c0', sol = '#5a3a2a', ambiance = 1.5, soleil = '#fff0d8', force = 2, d = [4, 8, 5], lampes = [], ombre = 9 } = {}) {
  const s = new T.Scene(), f = new T.Color(fond); s.fog = new T.Fog(f, ...brume);
  s.background = f; if (bas) { s.background = null; s.add(dome(fond, bas)); s.fog.color.set(bas); }
  s.add(new T.HemisphereLight(ciel, sol, ambiance));
  const l = new T.DirectionalLight(soleil, force); l.position.set(...d); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03; l.shadow.radius = 3;
  Object.assign(l.shadow.camera, { left: -ombre, right: ombre, top: ombre, bottom: -ombre, near: 0.5, far: 40 }); s.add(l, l.target); s.soleil = l;
  s.lampes = [0, 1, 2].map((i) => { const q = lampes[i], p = new T.PointLight(q ? q[3] : '#000', q ? q[4] : 0, q ? q[5] || 12 : 1, 1.6); if (q) p.position.set(q[0], q[1], q[2]); p.force = q ? q[4] : 0; p.feu = q ? q[6] !== false : false; s.add(p); return p; });
  s.camera = new T.PerspectiveCamera(36, 1, 0.1, 90); s.part = new Particules(s); s.acteurs = new Set(); s.t = 0;
  return s;
}
function dome(haut, bas) {
  const g = new T.SphereGeometry(60, 20, 12), p = g.attributes.position, c = [], a = new T.Color(haut), b = new T.Color(bas), q = new T.Color();
  for (let i = 0; i < p.count; i++) { q.copy(b).lerp(a, Math.max(0, Math.min(1, p.getY(i) / 34))); c.push(q.r, q.g, q.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false })); m.renderOrder = -5; return m;
}
// Un pas de temps commun : flammes qui vacillent, personnages, particules.
export function avancerScene(s, dt) {
  s.t += dt; for (const [i, l] of s.lampes.entries()) if (l.feu) l.intensity = l.force * (0.9 + Math.sin(s.t * 9 + i * 2) * 0.06 + Math.sin(s.t * 23 + i) * 0.04);
  for (const a of s.acteurs) a.maj(dt); for (const f of s.feux || []) s.part.feu(...f, dt); s.part.maj(dt);
}

// --- Particules : une seule poignée de points par scène, additifs (feu) ou couvrants (fumée, neige) ---
const MAX = 520;
class Particules {
  constructor(s) {
    const g = this.g = new T.BufferGeometry(), at = (n, t) => { const a = new T.BufferAttribute(new Float32Array(MAX * t), t); a.setUsage(35048); g.setAttribute(n, a); return a; };
    this.pos = at('position', 3); this.coul = at('teinte', 4); this.tail = at('taille', 1); this.l = []; g.setDrawRange(0, 0);
    this.m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { h: { value: 600 } },
      vertexShader: 'attribute vec4 teinte;attribute float taille;varying vec4 v;uniform float h;void main(){v=teinte;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(220.,taille*h*projectionMatrix[1][1]/-p.z);}',
      fragmentShader: 'varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);a*=a;gl_FragColor=vec4(v.rgb*a,v.a*a);\n#include <colorspace_fragment>\n}' });
    const p = this.o = new T.Points(g, this.m); p.frustumCulled = false; p.renderOrder = 9; s.add(p); this.c = new T.Color(); this.d = new T.Color();
  }
  // add : 1 = lumière, 0 = matière. c0 → c1 et t0 → t1 au fil de la vie.
  jeter(x, y, z, vx, vy, vz, vie, t0, t1, c0, c1, a = 1, add = 1, g = 0) { if (this.l.length < MAX) this.l.push({ x, y, z, vx, vy, vz, vie, t: 0, t0, t1, c0: new T.Color(c0), c1: new T.Color(c1), a, add, g }); }
  feu(x, y, z, f = 1, dt = 0.033) {
    for (let n = dt * 30 * Math.min(1.3, 0.6 + f * 0.4); n > 0; n--) if (Math.random() < n) { const a = Math.random() * 6.28, r = Math.random() * 0.24 * f; this.jeter(x + Math.cos(a) * r, y, z + Math.sin(a) * r, -Math.cos(a) * r * 0.9, (0.9 + Math.random()) * f, -Math.sin(a) * r * 0.9, 0.45 + Math.random() * 0.4, 0.5 * f, 0.08 * f, '#ff9c30', '#c8240a', 0.5); }
    if (Math.random() < dt * 3 * f) this.jeter(x, y + 0.3 * f, z, (Math.random() - 0.5) * 0.7, 1.4 + Math.random(), (Math.random() - 0.5) * 0.5, 1.2 + Math.random(), 0.07, 0.03, '#ffd080', '#ff5a10', 1);
  }
  gerbe(x, y, z, c0, n = 14, v = 3, o = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, b = Math.random() * 2 - 0.7, u = v * (0.4 + Math.random() * 0.8); this.jeter(x, y, z, Math.cos(a) * u, b * u * 0.8 + 1, Math.sin(a) * u, (o.vie || 0.5) * (0.6 + Math.random() * 0.8), o.t || 0.2, 0.03, c0, o.c1 || c0, 1, o.add ?? 1, o.g ?? 6); } }
  fumee(x, y, z, c = '#8a8480', t = 1, a = 0.25) { this.jeter(x, y, z, (Math.random() - 0.5) * 0.4, 0.5 + Math.random() * 0.5, (Math.random() - 0.5) * 0.4, 1.6 + Math.random(), t * 0.5, t * 1.6, c, c, a, 0); }
  maj(dt) {
    const l = this.l; let n = 0;
    for (let i = 0; i < l.length; i++) { const q = l[i]; q.t += dt; if (q.t >= q.vie) continue; l[n] = q; const k = q.t / q.vie, a = q.a * Math.min(1, q.t * 9) * (1 - k); q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; this.c.copy(q.c0).lerp(q.c1, k); this.pos.setXYZ(n, q.x, q.y, q.z); this.coul.setXYZW(n, this.c.r * a, this.c.g * a, this.c.b * a, a * (1 - q.add)); this.tail.setX(n, q.t0 + (q.t1 - q.t0) * k); n++; }
    l.length = n; this.g.setDrawRange(0, n); this.pos.needsUpdate = this.coul.needsUpdate = this.tail.needsUpdate = true;
  }
}

// --- Le décor : cloner un modèle, puis souder tout ce qui ne bouge pas en un seul objet par matière ---
export function objet(paquet, nom, x = 0, y = 0, z = 0, ry = 0, s = 1) {
  const o = modeles[paquet][nom]; if (!o) { console.warn('modèle absent', paquet, nom); return new T.Group(); }
  const g = new T.Group(); g.add(o.clone()); g.position.set(x, y, z); g.rotation.y = ry; if (Array.isArray(s)) g.scale.set(...s); else g.scale.setScalar(s); return g;
}
export function souder(groupe, { ombre = true, teinte } = {}) {
  groupe.updateMatrixWorld(true); const tas = new Map(), v = new T.Vector3(), n3 = new T.Matrix3();
  groupe.traverse((o) => { if (!o.isMesh) return; const m = o.material; if (!tas.has(m)) tas.set(m, []); tas.get(m).push(o); });
  const g = new T.Group();
  for (const [m, l] of tas) {
    const pos = [], nor = [], uv = [], ix = [];
    for (const o of l) { const a = o.geometry, p = a.attributes.position, n = a.attributes.normal, u = a.attributes.uv, d = pos.length / 3; n3.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); if (u) uv.push(u.getX(i), u.getY(i)); else uv.push(0, 0); }
      const inv = o.matrixWorld.determinant() < 0, I = a.index, N = I ? I.count : p.count; for (let i = 0; i < N; i += 3) { const t = [0, 1, 2].map((k) => (I ? I.getX(i + k) : i + k) + d); if (inv) t.reverse(); ix.push(...t); } }
    const a = new T.BufferGeometry(); a.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); a.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); a.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); a.setIndex(ix);
    let mat = m; if (teinte) { mat = m.clone(); mat.color.multiply(new T.Color(teinte)); } if (mat.roughness !== undefined && mat.map) mat.roughness = Math.max(mat.roughness, 0.8);
    const q = new T.Mesh(a, mat); q.castShadow = ombre; q.receiveShadow = true; g.add(q);
  }
  return g;
}
const mats = new Map();
export function mat(coul, o = {}) { const k = coul + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: coul, roughness: 0.85, metalness: 0, flatShading: true, ...o })); return mats.get(k); }
export const lumineux = (coul, f = 1) => { const k = `l${coul}${f}`; if (!mats.has(k)) mats.set(k, new T.MeshBasicMaterial({ color: new T.Color(coul).multiplyScalar(f), toneMapped: false })); return mats.get(k); };
export function maille(g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; return o; }
let doux = null;
export function halo(coul, taille = 1, a = 0.6) {
  if (!doux) { const k = document.createElement('canvas'); k.width = k.height = 64; const c = k.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.3, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); doux = new T.CanvasTexture(k); }
  const s = new T.Sprite(new T.SpriteMaterial({ map: doux, color: coul, opacity: a, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(taille); return s;
}
export function vider(o) { o.traverse((x) => { if (x.isMesh && x.propre) x.geometry.dispose(); if (x.isSkinnedMesh) x.skeleton.dispose(); }); o.removeFromParent(); }

// --- Montrer une scène dans un élément de la page ---
export function installer(element, ref) {
  if (hote !== element) { hote = element; element.append(moteur.domElement); taille = [0, 0]; }
  const l = ref.clientWidth, h = ref.clientHeight, d = Math.min(finesse, devicePixelRatio || 1);
  if (taille[0] !== l || taille[1] !== h || taille[2] !== d) { taille = [l, h, d]; moteur.setPixelRatio(d); moteur.setSize(l, h, false); Object.assign(moteur.domElement.style, { left: `${ref.offsetLeft}px`, top: `${ref.offsetTop}px`, width: `${l}px`, height: `${h}px` }); }
}
export function retirer() { moteur?.domElement.remove(); hote = null; }
// `cadre` : { p: position, v: point visé, l: largeur à montrer au point visé, h: hauteur minimale à montrer }
export function cadrer(s, { p, v, l, h, fov = 32 }, ratio = taille[0] / Math.max(1, taille[1])) {
  const c = s.camera, a = new T.Vector3(...v), d = new T.Vector3(...p).sub(a).normalize(), tan = Math.tan(fov * Math.PI / 360), dist = Math.max((l || 0) / (2 * tan * ratio), (h || 0) / (2 * tan));
  c.fov = fov; c.aspect = ratio; c.position.copy(a).addScaledVector(d, dist); c.lookAt(a); c.updateProjectionMatrix(); c.updateMatrixWorld(); return dist;
}
export function peindre(s) {
  s.environment = moteur.reflets; s.environmentIntensity = s.reflets ?? 0.35; moteur.shadowMap.enabled = ombres; s.part.m.uniforms.h.value = taille[1] * taille[2] * 0.5; vueActuelle = s;
  if (!muet) { moteur.render(s, s.camera); mesurer(); }
}
// Le téléphone peine ? On baisse la finesse, puis les ombres. Jamais l'inverse, pour ne pas osciller.
function mesurer() {
  const n = performance.now(), dt = n - precedent; precedent = n; if (dt > 250 || dt < 1) return;
  vus++; lent += dt; if (vus < 50) return; const moy = lent / vus; vus = lent = 0;
  if (moy > (REGLES3D.lent)) { if (finesse > 1.5) finesse = 1.5; else if (ombres) ombres = false; else if (finesse > 1) finesse = 1; etat.finesse = finesse; }
}
const V = () => new T.Vector3();
// D'un point du décor vers l'écran : x, y en pixels de la page, k = pixels par unité à cette distance.
export function projeter(s, x, y, z) {
  const v = V().set(x, y, z), w = v.clone().applyMatrix4(s.camera.matrixWorldInverse).z; v.project(s.camera);
  return { x: (v.x + 1) / 2 * taille[0], y: (1 - v.y) / 2 * taille[1], k: taille[1] * s.camera.projectionMatrix.elements[5] / (2 * Math.max(0.1, -w)) };
}

// --- L'atelier : un petit rendu à part, pour les images des boutons ---
const COTE = 224;
export function vignette(sujet, { l = 1, h = 1, dir = [0.35, 0.18, 1], marge = 1.08, cadre, fond = null, gris = false, ombre = null, reflet = 0.9 } = {}) {
  if (!atelier) { atelier = creerMoteur(); atelier.shadowMap.enabled = false; atelier.setPixelRatio(1); atelier.setSize(COTE, COTE, false);
    const s = atelier.scene = new T.Scene(); s.environment = atelier.reflets; s.add(new T.HemisphereLight('#fff3e2', '#7a5a48', 1.7)); const a = new T.DirectionalLight('#fff4e0', 2.6), b = new T.DirectionalLight('#ffa050', 1.6), c = new T.DirectionalLight('#8fb4ff', 1.4); a.position.set(2, 4, 5); b.position.set(-4, 1, -2); c.position.set(4, 2, -3); s.add(a, b, c); atelier.cam = new T.PerspectiveCamera(24, 1, 0.05, 100); }
  const s = atelier.scene, c = atelier.cam; s.environmentIntensity = reflet; s.add(sujet); sujet.updateMatrixWorld(true);
  const b = cadre ? new T.Box3(new T.Vector3(...cadre[0]), new T.Vector3(...cadre[1])) : boite(sujet), m = b.getCenter(V()), gr = b.getSize(V()).length() * 0.85; sujet.traverse((o) => { if (o.isSprite) { const e = o.getWorldScale(V()).x; if (e > gr) o.scale.multiplyScalar(gr / e); } }); const d = new T.Vector3(...dir).normalize(), r = l / h; c.aspect = r;
  c.position.copy(m).add(d); c.lookAt(m); c.updateMatrixWorld(); let mx = 0, my = 0, mz = 0; const q = V();
  for (let i = 0; i < 8; i++) { q.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(c.matrixWorldInverse); mx = Math.max(mx, Math.abs(q.x)); my = Math.max(my, Math.abs(q.y)); mz = Math.max(mz, q.z + 1); }
  const tan = Math.tan(12 * Math.PI / 180), dist = Math.max(my, mx / r) * marge / tan + mz; c.position.copy(m).addScaledVector(d, dist); c.updateProjectionMatrix(); c.updateMatrixWorld();
  const L = r >= 1 ? COTE : Math.round(COTE * r), H = r >= 1 ? Math.round(COTE / r) : COTE; atelier.setViewport(0, 0, L, H); atelier.setScissor(0, 0, L, H); atelier.setScissorTest(true); atelier.render(s, c); s.remove(sujet);
  const k = document.createElement('canvas'); k.width = L; k.height = H; const x = k.getContext('2d'); fond?.(x, L, H); x.drawImage(atelier.domElement, 0, COTE - H, L, H, 0, 0, L, H);
  if (gris) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(84,88,104,.62)'; x.fillRect(0, 0, L, H); } if (ombre) { x.globalCompositeOperation = 'source-in'; x.fillStyle = ombre; x.fillRect(0, 0, L, H); }
  return k;
}
// La boîte exacte, sans les halos, et en tenant compte de la pose des squelettes.
export function boite(o) { const b = new T.Box3(), c = new T.Box3(); o.updateMatrixWorld(true); o.traverse((x) => { if (!x.isMesh || !x.visible || x.horsCadre) return; if (x.isSkinnedMesh) { x.computeBoundingBox(); c.copy(x.boundingBox); } else { if (!x.geometry.boundingBox) x.geometry.computeBoundingBox(); c.copy(x.geometry.boundingBox); } b.union(c.applyMatrix4(x.matrixWorld)); }); return b; }
export const infos = () => ({ finesse, ombres, dessins: moteur?.info.render.calls, triangles: moteur?.info.render.triangles, geometries: moteur?.info.memory.geometries, textures: moteur?.info.memory.textures, taille });
export function regler(q) { if (q.finesse) finesse = q.finesse; if (q.ombres !== undefined) ombres = q.ombres; if (q.muet !== undefined) muet = q.muet; }

// La pièce qui tourne dans les fiches.
export function tourner(toile, sujet, angle) { const g = new T.Group(); sujet.rotation.y = angle; g.add(sujet); const k = vignette(g, { cadre: sujet.cadre ||= (() => { sujet.rotation.y = 0; const b = boite(sujet), r = Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z); sujet.rotation.y = angle; return [[-r, b.min.y, -r * 0.4], [r, b.max.y, r * 0.4]]; })(), dir: [0, 0.12, 1] }); const c = toile.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, toile.width, toile.height); c.drawImage(k, 0, 0, toile.width, toile.height); }
