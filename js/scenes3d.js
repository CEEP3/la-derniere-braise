// Les lieux en volume : forge, boutique, taverne, carte, accueil. (Les combats : arenes3d.js ; le geste de forge : geste3d.js.)
import { T, objet, souder, nouvelleScene, avancerScene, cadrer, peindre, projeter, installer, maille, mat, lumineux, halo, vider, boite } from './monde.js';
import { fabriquer, tresor } from './pieces3d.js';
import { heros, client, marteau, couronne, signe } from './gens3d.js';
import { COULEURS_GUILDE, OBJETS, BOSS, VITRINE } from './donnees.js';
import { trophee } from './trophees3d.js';
import { imageEmbleme, LIEUX, lieuxVus } from './dessin.js';
import { blesse, aVendre, exposees } from './moteur.js';

const D = (n, x, y, z, r, s) => objet('donjon', n, x, y, z, r, s), C = (n, x, y, z, r, s) => objet('carte', n, x, y, z, r, s), H = (n, x, y, z, r, s) => objet('cimetiere', n, x, y, z, r, s);
export const alea = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

// --- Des morceaux communs ---
export function salle(mur, solNom, { l = 5, prof = 3, murs = {}, cotes = true } = {}) {
  const g = new T.Group(), d = (l - 1) / 2; for (let i = 0; i < l; i++) { g.add(D(murs[i] || mur, (i - d) * 4, 0, -4), D(mur, (i - d) * 4, 4, -4)); for (let j = 0; j < prof; j++) g.add(D(solNom, (i - d) * 4, 0, -2 + j * 4)); }
  if (cotes) for (const c of [-1, 1]) for (let j = 0; j < prof; j++) g.add(D(mur, c * l * 2, 0, -2 + j * 4, Math.PI / 2)); return g;
}
export function enclume(s = 1) {
  const g = new T.Group(), f = new T.Shape(); for (const [i, [x, y]] of [[-0.95, 0.62], [-0.45, 0.42], [-0.4, 0.34], [-0.2, 0.22], [-0.32, 0], [0.42, 0], [0.3, 0.22], [0.46, 0.36], [0.62, 0.42], [0.62, 0.66], [-0.5, 0.66]].entries()) i ? f.lineTo(x, y) : f.moveTo(x, y);
  const a = new T.ExtrudeGeometry(f, { depth: 0.42, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }); a.translate(0, 0, -0.21); g.add(maille(a, mat('#6d747d', { metalness: 0.75, roughness: 0.4 }), 0, 0.62, 0), maille(new T.CylinderGeometry(0.5, 0.56, 0.62, 9), mat('#6b4327'), 0, 0.31, 0)); for (const y of [0.16, 0.46]) g.add(maille(new T.TorusGeometry(0.53, 0.025, 4, 14), mat('#3a3a40', { metalness: 0.7, roughness: 0.5 }), 0, y, 0, Math.PI / 2)); g.scale.setScalar(s); return g;
}
export function foyer(niv = 0) { // le fourneau : un âtre de pierre et sa hotte
  const g = new T.Group(), p = mat('#7d7672'), q = mat('#5d5855'), b = (l, h, r, m, x, y, z) => g.add(maille(new T.BoxGeometry(l, h, r), m, x, y, z));
  b(2.9, 0.85, 1.9, q, 0, 0.42, 0); b(3.1, 0.18, 2.1, p, 0, 0.93, 0); for (const d of [-1, 1]) b(0.42, 1.25, 1.7, p, d * 1.28, 1.62, -0.05); b(2.6, 1.3, 0.3, q, 0, 1.6, -0.85); b(3.2, 0.26, 2, p, 0, 2.34, 0);
  const h = maille(new T.CylinderGeometry(0.62, 2.05, 1.5, 4), q, 0, 3.2, -0.1, 0, Math.PI / 4); h.scale.z = 0.66; g.add(h); b(1, 1.6, 0.8, p, 0, 4.5, -0.1);
  for (let i = 0; i < 26; i++) { const r = maille(new T.DodecahedronGeometry(0.13 + alea(i) * 0.08, 0), i % 3 ? mat('#2a1a18') : lumineux(i % 2 ? '#ff6a1e' : '#ffb040', 1.3), (alea(i + 9) - 0.5) * 1.9, 1.05 + alea(i + 3) * 0.08, (alea(i + 5) - 0.4) * 1.1); r.castShadow = false; g.add(r); }
  for (let i = 0; i < niv; i++) g.add(maille(new T.TorusGeometry(0.2, 0.05, 5, 10), mat('#d6a13c', { metalness: 0.8, roughness: 0.3 }), -0.8 + i * 0.8, 2.36, 1.05)); return g;
}
const tapis = (n, x, z, r, s, y = 0.06, teinte = '#8c5a5c') => souder(objet('meubles', n, x, y, z, r, s), { ombre: false, teinte });
export function banniere(g, s = 1) { // la bannière de la guilde, avec son emblème
  const o = new T.Group(), k = document.createElement('canvas'); k.width = 128; k.height = 192; const c = k.getContext('2d'), co = COULEURS_GUILDE[g.couleur], t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; const peins = (im) => { c.fillStyle = co; c.fillRect(0, 0, 128, 192); c.strokeStyle = '#d6a13c'; c.lineWidth = 7; c.strokeRect(8, -10, 112, 196); if (im) c.drawImage(im, 22, 46, 84, 84); t.needsUpdate = true; }; peins(); const im = new Image(); im.onload = () => peins(im); im.src = imageEmbleme(g.embleme);
  const f = new T.Shape(); f.moveTo(-0.6, 0); f.lineTo(0.6, 0); f.lineTo(0.6, -1.7); f.lineTo(0, -2.05); f.lineTo(-0.6, -1.7); const a = new T.ShapeGeometry(f), p = a.attributes.position, u = a.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 1.2 + 0.5, 1 + p.getY(i) / 2.05);
  o.add(maille(a, new T.MeshStandardMaterial({ map: t, side: T.DoubleSide, roughness: 0.9 })), maille(new T.CylinderGeometry(0.05, 0.05, 1.5, 6), mat('#8a5a34'), 0, 0.02, 0.02, 0, 0, Math.PI / 2)); o.scale.setScalar(s); return o;
}
// Un groupe dont le contenu n'est refait que si sa description change.
export function variable(s) { const g = new T.Group(); s.add(g); let c = null; const acteurs = new Set(); return { g, acteurs, maj(cle, faire) { if (cle === c) return false; c = cle; for (const a of acteurs) s.acteurs.delete(a); acteurs.clear(); for (const o of [...g.children]) vider(o); faire(g, (a, x, z, ry = 0) => { a.racine.position.set(x, 0, z); a.racine.rotation.y = ry; g.add(a.racine); s.acteurs.add(a); acteurs.add(a); return a; }); return true; } }; }
const allure = (h) => `${h.id}${JSON.stringify(h.app)}${h.metier}${h.niv}`;
const equipement = (e, h) => { const p = (i) => (i && e.pieces.find((x) => x.id === i)) || null; return { arme: p(h.arme), bouclier: p(h.bouclier), armure: p(h.armure) }; };
const cleEq = (q) => Object.values(q).map((p) => (p ? signe(p) : '-')).join();

// --- La forge ---
function forge() {
  const s = nouvelleScene({ fond: '#20120e', brume: [13, 30], ciel: '#ffd9b0', sol: '#4a2c20', ambiance: 1.15, soleil: '#ffe2b8', force: 1.7, d: [3, 8, 7], lampes: [[-3.4, 1.9, -1.2, '#ff7a28', 40, 13], [3.4, 3, -2.4, '#ffb060', 12, 9], [0.8, 3.2, 3, '#ffb070', 5, 10]] });
  const g = salle('wall', 'floor_tile_large', { murs: { 1: 'wall_pillar', 3: 'wall_window_closed' } }); g.add(D('barrel_large', -5.6, 0, -2.4, 0.4), D('box_large', 5.9, 0, -2.6, 0.2), D('barrel_small', 5.4, 1.5, -2.6), D('torch_mounted', 2.05, 2.5, -3.35), C('resource_stone', -1.75, 0, -2.7, 0.5, 2.6), D('stool', -1.6, 0, 1.2, 0.5), D('shelf_large', 0.35, 1.35, -3.35, 0, [1.35, 1, 1]), D('shelf_large', 0.35, 3.05, -3.35, 0, [1.35, 1, 1]), D('trunk_large_A', 4.35, 0, -2.6, -0.25, 1.05));
  s.add(souder(g), tapis('rug_rectangle_A', 1.3, 1, 0, [1.5, 1, 1.4])); s.feux = [[-3.5, 1.15, -2.45, 1.15], [2.05, 3.3, -3.05, 0.34]];
  const four = variable(s), rack = variable(s), gens = variable(s), magie = variable(s); const en = enclume(1.15); en.position.set(1.45, 0, 0.7); en.rotation.y = 0.35; s.add(en); const ma = marteau(1.1); ma.position.set(1.8, 1.6, 0.75); ma.rotation.set(0, 0.4, 1.45); s.add(ma);
  s.vue = { p: [0, 3.4, 9], v: [0, 1.75, -1.2], l: 9.6 };
  s.maj = (e, dt) => {
    four.maj(`${e.outils.fourneau}`, (o) => { const f = foyer(e.outils.fourneau); f.position.set(-3.5, 0, -2.5); o.add(f); });
    const l = e.pieces.filter((p) => !p.perdue && !p.porteur).slice(-6); rack.maj(l.map(signe).join(), (o) => l.forEach((p, i) => { const q = fabriquer(p), haut = i < 3, x = -0.75 + (i % 3) * 1.1; if (p.type === 'bouclier' || p.type === 'armure') { q.position.set(x, haut ? 2.15 : 3.75, -3.25); q.scale.setScalar(0.88); } else { q.position.set(x, haut ? 1.92 : 3.55, -3.2); q.rotation.z = p.type === 'baton' ? 0 : 0.12; q.scale.setScalar(p.type === 'baton' ? 0.55 : 0.78); } o.add(q); }));
    magie.maj(`${Object.values(e.parchemins).join()}`, (o) => { const n = Object.values(e.parchemins).reduce((a, b) => a + b, 0); o.add(D('table_small', 3, 0, -0.9, 0.2, 0.9)); const b = maille(new T.IcosahedronGeometry(0.3, 3), mat('#7fb8ff', { emissive: '#5a7bff', emissiveIntensity: 0.7, roughness: 0.08, flatShading: false }), 3.2, 1.28, -0.95); o.add(b, maille(new T.CylinderGeometry(0.16, 0.24, 0.12, 8), mat('#d6a13c', { metalness: 0.8, roughness: 0.3 }), 3.2, 0.98, -0.95)); const l = halo('#6f9bff', 1.7, 0.5); l.position.copy(b.position); o.add(l); for (let i = 0; i < Math.min(5, n); i++) o.add(maille(new T.CylinderGeometry(0.075, 0.075, 0.62, 7), mat('#ecd8a8'), 2.72 + (i % 2) * 0.05, 1.0 + (i >> 1) * 0.13, -0.95 + (i % 2) * 0.16 + (i >> 1) * 0.05, Math.PI / 2 - 0.1, 0, 0.3)); });
    const f = e.forgeron; gens.maj(`${f ? allure(f) + f.actif : ''}|${e.apprentis.map((a) => allure(a) + a.type).join()}`, (o, pose) => {
      if (f) { const a = pose(heros(f), -0.35, 0.35, 1.0); a.frappe = f.actif ? 0.8 : 1e9; a.vivre = (d) => { if ((a.frappe -= d) < 0) { a.frappe = 1.7; a.jouer('coup', 1.15); a.eclat = 0.42; } if (a.eclat > 0 && (a.eclat -= d) <= 0) s.part.gerbe(1.0, 1.6, 0.95, '#ffb040', 9, 2.4, { t: 0.09 }); }; if (!f.actif) a.poser('chaise', 0); }
      e.apprentis.forEach((x, i) => { const a = pose(heros(x), 3.35 + i * 1.05, 1 - i * 0.5, -0.6); a.t0 = i; a.vivre = (d) => { if (x.type && (a.t0 += d) > 2.4) { a.t0 = 0; a.jouer('travaille'); } }; });
    });
    if (s.t < 0.1) s.part.maj(0); avancerScene(s, dt); if (Math.random() < dt * 3) s.part.jeter((Math.random() - 0.5) * 8, 0.5 + Math.random() * 2, -1 + Math.random() * 3, 0.1, 0.12, 0, 4, 0.05, 0.05, '#ffcf90', '#ff9a50', 0.45);
  };
  s.zones = (e) => [['outils', 'Le fourneau : outils', -3.5, 1.7, -1.6, 3, 3.1], ['pieces', 'Le râtelier : pièces', 0.35, 2.6, -3.2, 3.4, 2.4], ['forger', 'L’enclume : forger', 1.5, 1.05, 0.9, 1.9, 1.7], ['magie', 'L’orbe : magie', 3.2, 1.2, -1, 1.5, 1.6], ...(e.forgeron ? [['equipe', 'Le forgeron : équipe', -0.35, 1.1, 0.35, 1.3, 2.2]] : []), ['equipe', 'Les apprentis : équipe', 3.8, 0.9, 0.8, 1.7, 1.9]];
  return s;
}

// --- La boutique, vue depuis le comptoir : le client nous fait face ---
function boutique() {
  const s = nouvelleScene({ fond: '#2a1a14', brume: [15, 32], ciel: '#ffeed2', sol: '#5a3a26', ambiance: 1.35, soleil: '#fff0d0', force: 2, d: [-4, 8, 6], lampes: [[-2.6, 3.3, -2.6, '#ffb868', 15, 9], [3.2, 3.2, -2.6, '#ffb868', 15, 9], [0, 3.6, 2.4, '#ffd9a8', 12, 10]] });
  const g = salle('wall', 'floor_wood_large', { murs: { 1: 'wall_doorway', 3: 'wall_shelves', 0: 'wall_shelves' } }); g.add(D('torch_mounted', -2.05, 2.5, -3.35), D('torch_mounted', 2.05, 2.5, -3.35), D('barrel_small_stack', 5.9, 0, -2.1, 0.4), D('trunk_large_A', -5.3, 0, -2.4, 0.5));
  for (let i = -1; i < 2; i++) g.add(D('table_long', i * 3.9, 0, 1.55, Math.PI / 2, [1, 1, 1.02])); g.add(D('shelf_large', 1.2, 1.3, -3.35, 0, [1.05, 1, 1])); s.add(souder(g), tapis('rug_oval_A', -0.9, -1.2, 0, [1.3, 1, 1.1])); s.feux = [[-2.05, 3.3, -3.05, 0.34], [2.05, 3.3, -3.05, 0.34]];
  const papier = maille(new T.BoxGeometry(0.72, 0.03, 0.95), mat('#ecd8a8'), 3.5, 1.06, 1.75, 0, 0.25); s.add(papier); for (let i = 0; i < 4; i++) s.add(maille(new T.BoxGeometry(0.46, 0.012, 0.035), mat('#8a5f2c'), 3.45 + i * 0.05, 1.08, 1.5 + i * 0.16, 0, 0.25)); s.add(maille(new T.CylinderGeometry(0.09, 0.09, 0.05, 8), mat('#c23a26'), 3.72, 1.09, 2.08));
  const vitre = variable(s), etal = variable(s), file = variable(s), or = variable(s), dehors = halo('#ffe2b0', 4.6, 0.55); dehors.position.set(-4, 1.7, -4.6); s.add(dehors);
  s.vue = { p: [0.2, 3.1, 9], v: [0, 1.7, -1], l: 9.4 };
  s.maj = (e, dt) => {
    const l = aVendre(e).slice(-7); etal.maj(l.map(signe).join(), (o) => l.forEach((p, i) => { const q = fabriquer(p), x = -3.9 + i * 1.02, m = p.type === 'bouclier' || p.type === 'armure'; q.position.set(x, m ? 1.5 : 1.12, 1.45); q.scale.setScalar(m ? 0.72 : 0.7); if (m) q.rotation.set(-0.35, 0.15, 0); else { q.rotation.set(-1.25, 0, -0.35); q.position.set(x + 0.18, 1.1, 1.95); } o.add(q); }));
    // La vitrine, au mur entre les deux torches : autant de cases que de places achetées.
    const V = exposees(e), n = e.outils.vitrine; vitre.maj(`${n}|${V.map(signe).join()}`, (o) => {
      if (!n) return; const L = n * 1.08 + 0.2, bois = mat('#7a4a28'), or = mat('#d6a13c', { metalness: 0.8, roughness: 0.3 }); const b = (l, h, r, m, x, y, z) => o.add(maille(new T.BoxGeometry(l, h, r), m, x, y, z));
      b(L, 1.5, 0.08, mat('#3a1c2c'), 0, 3.02, -3.5); for (const y of [2.22, 3.82]) { b(L + 0.24, 0.14, 0.55, bois, 0, y, -3.3); b(L + 0.24, 0.04, 0.57, or, 0, y + (y > 2.8 ? -0.08 : 0.08), -3.3); } for (let i = 0; i <= n; i++) b(0.09, 1.5, 0.45, bois, (i - n / 2) * 1.08, 3.02, -3.3);
      const g = maille(new T.PlaneGeometry(L, 1.45), new T.MeshStandardMaterial({ color: '#dff0ff', transparent: true, opacity: 0.12, roughness: 0.02, metalness: 0.2, depthWrite: false }), 0, 3.02, -3.04); g.castShadow = false; o.add(g);
      for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 1.08, h = halo(V[i] ? '#ffd890' : '#7a5a4a', 1.7, V[i] ? 0.55 : 0.2); h.position.set(x, 3.02, -3.4); o.add(h); const p = V[i]; if (!p) continue; const q = fabriquer(p), m = p.type === 'bouclier' || p.type === 'armure', B = boite(q), t = B.getSize(new T.Vector3()), c = B.getCenter(new T.Vector3()), s2 = Math.min(0.9 / t.x, 1.28 / t.y), k = new T.Group(); q.position.sub(c); k.add(q); k.scale.setScalar(s2); k.position.set(x, 3.02, -3.24); if (!m) k.rotation.z = 0.12; o.add(k); }
    });
    const c = e.clients.slice(0, 4); file.maj(c.map((x) => x.type + x.allure).join(), (o, pose) => c.forEach((x, i) => { const a = pose(client(x), i ? 0.9 + i * 1.15 : -0.9, i ? -2 - (i % 2) * 0.5 : -0.7, i ? -0.35 : 0.05); a.poser('attente', 0); a.vivre = () => {}; if (!i) { a.racine.position.z = -3.1; a.poser('marche', 0); a.vivre = (d) => { const p = a.racine.position; if (p.z < -0.7) { p.z += d * 2.1; if (p.z >= -0.7) { a.poser('attente'); a.jouer('travaille'); } } }; } }));
    or.maj(`${Math.min(3, Math.floor(e.or / 120))}`, (o) => { const n = Math.min(3, Math.floor(e.or / 120)); for (let i = 0; i <= n; i++) o.add(D(['coin_stack_medium', 'coin_stack_large'][i % 2], 4.6 + (i % 2) * 0.5, 1, 1.4 + (i >> 1) * 0.5, i, 0.6)); });
    avancerScene(s, dt);
  };
  s.zones = (e) => [...(e.rep >= VITRINE.rep || e.outils.vitrine ? [['vitrine', 'La vitrine', 0, 3.02, -3.2, 3.6, 1.6]] : []), ['reserve', 'Les étagères : réserve', 3.9, 1.9, -3.4, 4, 2.6], ['comptoir', 'Le client : comptoir', -0.9, 1.3, -0.7, 1.9, 2.5], ['commandes', 'Le parchemin : commandes', 3.5, 1.06, 1.75, 1.4, 0.9]];
  return s;
}

// --- La taverne ---
const PLACES = [[-1.5, -1.5, 0.35], [1.45, -1.35, -0.3], [-0.1, -2, 0.05], [-2.75, 0.1, 0.8], [2.55, 0.2, -0.75], [0.75, 0.75, -2.7], [-1.1, 0.8, 2.6], [3.35, -1.15, -0.6]];
// Où pend chaque trophée : [x, y, z, taille]. Le dernier trône sur la hotte de la cheminée.
const MUR = [...[-3.42, -2.2, -0.98, 0.24, 1.46, 2.68].map((x) => [x, 3.05, -3.3, 1]), [4.42, 3.2, -1.95, 1.15]];
function taverne() {
  const s = nouvelleScene({ fond: '#22130d', brume: [14, 30], ciel: '#ffdcae', sol: '#5a3220', ambiance: 1.2, soleil: '#ffdfb0', force: 1.6, d: [2, 8, 7], lampes: [[3.9, 1.6, -1.6, '#ff7a28', 34, 13], [-3.9, 3, -2.4, '#ffb060', 14, 9], [-0.6, 4.3, 0.2, '#ffd9a0', 19, 10]] });
  const g = salle('wall', 'floor_wood_large_dark', { murs: { 0: 'wall_window_closed', 3: 'wall_arched' } }); g.add(D('keg', -4.5, 0, -2.5, Math.PI / 2 - 0.9), D('keg_decorated', -5.8, 0, -0.6, 0.9), D('barrel_large', -2.95, 0, -2.9, 0.3), D('table_long_decorated_A', 0, 0, -0.35, Math.PI / 2, [0.85, 1, 0.92]), D('stool', 2.7, 0, -2.2), D('box_small_decorated', 5.7, 0, -0.5, -0.5));
  s.add(souder(g), tapis('rug_rectangle_A', 0, -0.2, 0, [2, 1, 1.9])); const a = foyer(0); a.scale.set(0.92, 0.92, 0.92); a.position.set(4.35, 0, -2.6); a.rotation.y = -0.18; s.add(a); s.feux = [[4.25, 1.1, -2.3, 1.1]];
  const gens = variable(s), ban = variable(s), tro = variable(s), nouveaux = variable(s);
  s.vue = { p: [0, 4.2, 9], v: [0, 1.5, -1.1], l: 9.8 }; s.vues = { souvenirs: { p: [0.35, 3.3, 9], v: [0.35, 2.55, -3], l: 9.6 } }; // l'onglet Souvenirs regarde le mur des trophées
  s.maj = (e, dt) => {
    ban.maj(`${e.guilde.embleme}${e.guilde.couleur}`, (o) => { const b = banniere(e.guilde, 0.95); b.position.set(-4.72, 3.85, -3.35); o.add(b); });
    // Un écusson par boss, même pas encore vaincu : on voit ce qui manque au mur.
    tro.maj(Object.keys(e.vaincus).join(), (o) => BOSS.forEach((k, i) => { const g = trophee(k, !!e.vaincus[k]), [x, y, z, c] = MUR[i]; g.position.set(x, y, z); g.scale.setScalar(c); o.add(g); g.caler(); }));
    gens.maj(e.heros.map((h) => allure(h) + cleEq(equipement(e, h)) + blesse(h)).join(), (o, pose) => e.heros.slice(0, 8).forEach((h, i) => { const [x, z, r] = PLACES[i], a = pose(heros(h, { ...equipement(e, h), bouclier: null }), x, z, r); if (blesse(h)) { a.poser('assis', 0); a.racine.position.y = 0.1; } else a.poser('attente', 0); a.id = h.id; a.t0 = 2 + Math.random() * 9; a.vivre = (d) => { if ((a.t0 -= d) < 0) { a.t0 = 6 + Math.random() * 10; if (!blesse(h)) a.jouer(Math.random() < 0.5 ? 'joie' : 'travaille'); } }; }));
    nouveaux.maj(e.candidats.map(allure).join(), (o, pose) => e.candidats.slice(0, 2).forEach((h, i) => pose(heros(h), -3.55 - i * 1.05, -1.35 + i * 0.75, 0.55)));
    avancerScene(s, dt);
  };
  s.zones = (e) => [['cellier', 'Les tonneaux : cellier', -4.9, 0.95, -2, 1.9, 1.7], ['recruter', 'Les voyageurs : recruter', -4, 1.2, -1, 2, 2.4], ['souvenirs', 'La cheminée : souvenirs', 4.3, 1.3, -1.8, 2.6, 1.8], ['trophees!', 'Le mur des trophées', -0.4, 3.05, -3.3, 7.3, 1.6], ['guilde!', 'La bannière', -4.72, 2.95, -3.3, 1.2, 2]].concat(e.heros.slice(0, 8).map((h, i) => [`heros:${h.id}`, h.nom, PLACES[i][0], 1.15, PLACES[i][1], 1.15, 2.2]));
  return s;
}

// --- Le titre : un feu de camp, la nuit ---
function accueil() {
  const s = nouvelleScene({ fond: '#060a1c', bas: '#1d2a4a', brume: [12, 36], ciel: '#6a86c8', sol: '#2a1c18', ambiance: 0.95, soleil: '#8fb0ff', force: 1.1, d: [-5, 9, -3], lampes: [[0, 1.1, 0.3, '#ff7a28', 60, 15]] }), g = new T.Group();
  s.add(sol('#2c3a2c', '#3a4a30', 26)); for (let i = 0; i < 46; i++) { const a = alea(i) * Math.PI * 2, r = 6 + alea(i + 50) * 13, x = Math.cos(a) * r, z = Math.sin(a) * r - 3; if (z > 2.2 || (Math.abs(x) < 2.4 && z > -5)) continue; g.add(C(i % 3 ? 'tree_single_A' : 'tree_single_B', x, 0, z, alea(i) * 6, 3.4 + alea(i + 9) * 2.6)); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; g.add(C(`rock_single_${'ABCDE'[i % 5]}`, Math.cos(a) * 0.85, 0, Math.sin(a) * 0.85, i, 1.5)); } g.add(C('tent', -4.4, 0, -3.6, 0.7, 3.4), D('barrel_small', 3.1, 0, -1.6, 0.4, 0.8), D('trunk_large_A', -2.6, 0, -2.2, 0.6, 0.7)); s.add(souder(g));
  for (let i = 0; i < 5; i++) { const a = i * 1.256; s.add(maille(new T.CylinderGeometry(0.1, 0.12, 1.15, 6), mat('#4a2c1a'), Math.cos(a) * 0.28, 0.28, Math.sin(a) * 0.28, Math.sin(a) * 0.95, 0, -Math.cos(a) * 0.95 + Math.PI / 2 * 0)); } s.feux = [[0, 0.3, 0, 1.5]];
  const P = (t, o) => ({ id: 0, type: t, style: 'solide', metal: 'acier', qualite: 3, pommeau: 0, forme: 0, garniture: 0, monture: 1, teinte: 0, gemme: null, rune: null, etat: 100, ...o });
  const pose = (h, q, x, z, r, ge) => { const a = heros(h, q); a.racine.position.set(x, 0, z); a.racine.rotation.y = r; a.poser(ge, 0); s.add(a.racine); s.acteurs.add(a); return a; };
  pose({ id: 1, niv: 4, metier: 'guerrier', app: { peau: 1, cheveux: 4, coiffure: 1, tenue: 0, barbe: 0 } }, { armure: P('armure', { monture: 1 }) }, -1.75, 0.35, 1.25, 'assis'); pose({ id: 2, niv: 1, metier: 'mage', app: { peau: 3, cheveux: 5, coiffure: 0, tenue: 3, barbe: 1 } }, { arme: P('baton', { rune: 'glace', pommeau: 3, garniture: 0 }) }, 1.95, -0.35, -0.55, 'attente'); pose({ id: 3, niv: 1, metier: 'rodeur', app: { peau: 0, cheveux: 1, coiffure: 4, tenue: 1, barbe: 0 } }, {}, 0.55, -1.7, -0.15, 'assis');
  const ep = fabriquer(P('epee', { rune: 'feu', qualite: 4 })); ep.position.set(-0.95, 1.35, 1.15); ep.rotation.set(Math.PI, 0.5, 0.12); s.add(ep); const lune = halo('#cfe0ff', 5, 0.9); lune.position.set(6, 15, -26); s.add(lune, maille(new T.CircleGeometry(1.3, 24), lumineux('#f2f6ff', 1), 6, 15, -26.2));
  for (let i = 0; i < 40; i++) s.add(maille(new T.OctahedronGeometry(0.05 + alea(i) * 0.06, 0), lumineux('#dfe8ff', 0.9), (alea(i + 1) - 0.5) * 50, 11 + alea(i + 2) * 20, -30));
  s.vue = { p: [0, 3.1, 9], v: [0, 1.75, 0], l: 5.6, fov: 36 }; s.maj = (e, dt) => { avancerScene(s, dt); }; return s;
}
// Un sol dehors, légèrement bosselé et tacheté.
export function sol(a, b, r = 24, bosse = 0.12, plat = 4.5) {
  const g = new T.CircleGeometry(r, 48, 0, Math.PI * 2), n = [], q = new T.PlaneGeometry(r * 2, r * 2, 44, 44); q.rotateX(-Math.PI / 2); g.dispose(); const p = q.attributes.position, A = new T.Color(a), B = new T.Color(b), c = new T.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z), k = Math.min(1, Math.max(0, (d - plat) / 5)); p.setY(i, (Math.sin(x * 0.9 + z * 0.4) + Math.sin(z * 1.3 - x * 0.5)) * bosse * k * 2 - 0.01); c.copy(A).lerp(B, alea(i)); n.push(c.r, c.g, c.b); }
  q.setAttribute('color', new T.Float32BufferAttribute(n, 3)); const f = q.toNonIndexed(); f.computeVertexNormals(); const m = new T.Mesh(f, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })); m.receiveShadow = true; return m;
}

// --- La carte : une maquette d'hexagones, dont les régions inconnues dorment sous les nuages ---
const CASES = { forge: [1.5, 9], lisiere: [2, 7], route: [4.5, 8], croc: [0.5, 5], grotte: [2.5, 4], mine: [4, 6], galeries: [4.5, 4], marais: [7, 7], soie: [8, 9], pont: [6.5, 5], col: [6, 2], cretes: [8, 4], antre: [8, 1], cimetiere: [4, 1], ossuaire: [2, 1], crypte: [0.5, 2], nains: [2.4, 2.6], aires: [6, 0.3], sommet: [8.4, -0.6], gouffre: [6.4, 3.5] };
export const surMaquette = (k) => { const [q, r] = CASES[k]; return [(q - 4.25) * 2, 0, (r - 5) * 1.732]; };
const CHEMINS = [['forge', 'lisiere'], ['lisiere', 'croc'], ['lisiere', 'grotte'], ['forge', 'route'], ['route', 'mine'], ['route', 'marais'], ['marais', 'soie'], ['mine', 'galeries'], ['mine', 'pont'], ['pont', 'col'], ['pont', 'cretes'], ['cretes', 'antre'], ['col', 'cimetiere'], ['cimetiere', 'ossuaire'], ['ossuaire', 'crypte'], ['crypte', 'nains'], ['col', 'aires'], ['aires', 'sommet'], ['antre', 'gouffre']];
function carte() {
  const s = nouvelleScene({ fond: '#3f7fa6', bas: '#7fb6cc', brume: [44, 90], ciel: '#fff6e0', sol: '#6a7a5a', ambiance: 1.7, soleil: '#fff0cc', force: 2.6, d: [-7, 14, 6], ombre: 13 }), g = new T.Group(), pre = new T.Group(), sites = Object.fromEntries(Object.keys(CASES).map((k) => [k, surMaquette(k)]));
  const proche = (x, z) => Object.entries(sites).map(([k, p]) => [k, Math.hypot(p[0] - x, p[2] - z)]).sort((a, b) => a[1] - b[1])[0], teint = { neige: new T.Group(), brule: new T.Group(), marais: new T.Group(), mort: new T.Group() };
  for (let r = -2; r <= 12; r++) for (let q = -2; q <= 10; q++) {
    const x = (q + (r % 2 ? 0.5 : 0) - 4) * 2 - 0.5, z = (r - 5) * 1.732, n = q * 31 + r * 7 + 400, a = alea(n), [k, d] = proche(x, z), bord = q < -0.5 || q > 8.6 || r > 10.4 || r < -0.6; if (Math.hypot(x / 12.4, z / 13) > 1) continue;
    const eau = (r > 10 && a < 0.8) || (q < 0 && r > 7) || (q > 8 && r > 8 && a < 0.6), zone = r <= 2 && q >= 7 ? 'brule' : q >= 7 && r <= 4 && k !== 'pont' ? 'brule' : r <= 1 && q <= 5 ? 'mort' : r <= 3 ? 'neige' : q >= 6 && r >= 6 ? 'marais' : null, dans = zone ? teint[zone] : pre;
    dans.add(C(eau ? 'hex_water' : 'hex_grass', x, eau ? -0.16 : -0.03 + (alea(n + 3) - 0.5) * 0.05, z)); if (eau || d < 1.15) continue; const o = (nom, sc = 1) => dans.add(C(nom, x + (alea(n + 1) - 0.5) * 0.4, 0, z + (alea(n + 2) - 0.5) * 0.4, Math.floor(a * 6) * Math.PI / 3, sc));
    if (zone === 'brule') o(a < 0.55 ? 'mountain_A' : a < 0.8 ? 'mountain_C' : 'rock_single_C', a < 0.8 ? 1 : 2); else if (zone === 'neige') o(a < 0.45 ? 'mountain_B' : a < 0.7 ? 'mountain_A' : 'trees_A_small'); else if (zone === 'mort') { if (a < 0.6) dans.add(H(a < 0.3 ? 'tree_dead_medium' : 'gravestone', x, 0, z, a * 9, a < 0.3 ? 0.36 : 0.42)); } else if (zone === 'marais') o(a < 0.5 ? 'waterplant_A' : a < 0.7 ? 'waterplant_B' : 'trees_B_medium', a < 0.7 ? 1.6 : 0.9);
    else if (bord) o(a < 0.6 ? 'mountain_C_grass' : 'trees_A_large'); else if (r >= 8 && q <= 3) { if (a < 0.4) o(a < 0.15 ? 'building_home_A_red' : a < 0.28 ? 'building_home_B_red' : 'building_windmill_red'); } else o(a < 0.34 ? 'trees_A_large' : a < 0.5 ? 'trees_A_medium' : a < 0.64 ? 'trees_B_large' : a < 0.74 ? 'hills_B_trees' : a < 0.84 ? 'hills_A' : 'tree_single_B', a >= 0.84 ? 0.8 : 1);
  }
  const poser = (k, nom, dx = 0, dz = -0.45, r = 0, sc = 1, dans = g, F = C) => dans.add(F(nom, sites[k][0] + dx, 0, sites[k][2] + dz, r, sc));
  poser('forge', 'building_blacksmith_red', 0, -0.2, 0.2, 1.25); poser('forge', 'building_tavern_red', 1.7, 0.3, -0.3, 1.05); poser('forge', 'building_market_red', -1.5, 0.5, 0.4); poser('forge', 'building_well_red', 0.8, 1.2, 0, 0.8); poser('lisiere', 'trees_A_medium', 0.2, -0.7); poser('route', 'tent', 0.5, -0.5, 0.6, 1.1); poser('route', 'wheelbarrow', -0.5, -0.4, 0.4, 1.5);
  poser('croc', 'hills_C', 0, -0.5, 0, 1, pre); poser('grotte', 'mountain_B_grass_trees', 0, -0.9, 0, 1, pre); poser('mine', 'building_mine_yellow', 0, -0.5, 0, 1.15); poser('galeries', 'mountain_A_grass_trees', 0, -0.9, 0, 1, pre); poser('marais', 'waterlily_A', 0, 0.3, 0, 2, teint.marais); poser('soie', 'tree_dead_large', 0, -0.6, 0.5, 0.36, teint.marais, H); poser('pont', 'building_bridge_A', 0, -0.2, Math.PI / 2, 1.1, pre); poser('col', 'mountain_B', -0.9, -0.5, 0, 1, teint.neige); poser('col', 'mountain_C', 1, -0.7, 0, 1, teint.neige); poser('cretes', 'mountain_C', 0.3, -0.8, 0, 1.1, teint.brule); poser('antre', 'mountain_A', 0, -0.8, 0, 1.5, teint.brule);
  poser('cimetiere', 'fence_gate', 0, -0.6, 0, 0.36, teint.mort, H); poser('cimetiere', 'gravestone', -0.6, -0.1, 0.2, 0.36, teint.mort, H); poser('cimetiere', 'gravestone', 0.6, -0.1, -0.2, 0.36, teint.mort, H); poser('ossuaire', 'skull', 0, -0.4, 0, 0.85, teint.mort, H); poser('crypte', 'crypt', 0, -0.7, 0, 0.27, teint.mort, H);
  poser('nains', 'building_castle_blue', 0, -0.6, 0.3, 0.9, teint.neige); poser('aires', 'mountain_C', 0, -0.6, 0, 1.25, teint.neige); poser('sommet', 'mountain_A', 0, -0.7, 0, 1.7, teint.brule); poser('gouffre', 'rock_single_C', -0.6, -0.3, 0, 3, teint.brule); poser('gouffre', 'rock_single_D', 0.6, -0.4, 1, 3, teint.brule);
  s.add(souder(g), souder(pre, { teinte: '#a6dcc0' }), souder(teint.neige, { teinte: '#e6f2ff' }), souder(teint.brule, { teinte: '#a8786a' }), souder(teint.marais, { teinte: '#93a878' }), souder(teint.mort, { teinte: '#98a0b4' })); for (const o of s.children.slice(-4)) o.traverse((x) => { if (x.isMesh && s.children.indexOf(o) === s.children.length - 3) { x.material.emissive = new T.Color('#3a2018'); } });
  const neige = s.children.at(-4); neige.traverse((x) => { if (x.isMesh) { x.material.emissive = new T.Color('#8fa8c0'); x.material.emissiveIntensity = 0.55; } });
  const mer = maille(new T.CircleGeometry(60, 32), mat('#4f9bbd', { roughness: 0.35 }), 0, -0.32, 0, -Math.PI / 2); mer.castShadow = false; s.add(mer);
  const pts = mat('#fff0c8', { emissive: '#c88a3a', emissiveIntensity: 0.5 }), voies = variable(s), nuages = []; const trou = maille(new T.CircleGeometry(0.62, 20), lumineux('#1a0c2c', 1), sites.gouffre[0], 0.06, sites.gouffre[2], -Math.PI / 2); trou.castShadow = false; s.add(trou); const volcan = halo('#ff5a20', 3.4, 0.7); volcan.position.set(sites.antre[0], 2.2, sites.antre[2] - 0.8); s.add(volcan);
  for (const [k, p] of Object.entries(sites)) if (k !== 'forge') { const n = new T.Group(); for (let i = 0; i < 4; i++) n.add(C(i % 2 ? 'cloud_small' : 'cloud_big', (alea(i + p[0]) - 0.5) * 2, 0.9 + alea(i) * 0.5, (alea(i + p[2]) - 0.5) * 1.7, i, 0.95 + alea(i + 4) * 0.5)); const o = souder(n, { ombre: false }); o.traverse((x) => { if (x.isMesh) { x.material = x.material.clone(); x.material.transparent = true; x.material.color.set('#ffffff'); x.material.emissive = new T.Color('#c8d4e0'); x.material.emissiveIntensity = 0.45; } }); o.position.set(p[0], 0, p[2]); o.k = k; o.op = -1; s.add(o); nuages.push(o); }
  s.feux = []; s.vue = { p: [0, 12, 7.6], v: [-0.45, 0, -0.1], l: 18.8, h: 15.5, fov: 26 }; s.vueNord = { p: [0, 12, 6.4], v: [-0.45, 0, -1.3], l: 18.8, h: 18.4, fov: 26 }; // le chapitre 4 ouvre les terres du Nord
  s.maj = (e, dt) => {
    const vus = lieuxVus(e); for (const o of nuages) { const but = vus.includes(o.k) ? 0 : 0.94; o.op = o.op < 0 ? but : o.op + Math.sign(but - o.op) * Math.min(dt * 0.6, Math.abs(but - o.op)); o.visible = o.op > 0.02; o.position.x = surMaquette(o.k)[0] + Math.sin(s.t * 0.25 + o.position.z) * 0.18 + (but ? 0 : (0.94 - o.op) * 3); o.traverse((x) => { if (x.isMesh) x.material.opacity = o.op; }); }
    volcan.visible = vus.includes('antre'); volcan.material.opacity = 0.5 + Math.sin(s.t * 2) * 0.15;
    voies.maj(vus.join(), (o) => { for (const [a, b] of CHEMINS) if ((a === 'forge' || vus.includes(a)) && vus.includes(b)) { const A = sites[a], B = sites[b], c = new T.QuadraticBezierCurve3(new T.Vector3(A[0], 0.1, A[2]), new T.Vector3((A[0] + B[0]) / 2 + 0.5, 0.16, (A[2] + B[2]) / 2 + 0.35), new T.Vector3(B[0], 0.1, B[2])), n = Math.round(c.getLength() / 0.36); for (let i = 1; i < n; i++) { const p = c.getPoint(i / n); const m = maille(new T.CylinderGeometry(0.085, 0.085, 0.07, 6), pts, p.x, 0.08, p.z); m.castShadow = false; o.add(m); } } const f = souder(o); for (const x of [...o.children]) o.remove(x); o.add(f); });
    avancerScene(s, dt); if (Math.random() < dt * 5) s.part.fumee(sites.forge[0] + 0.32, 1.35, sites.forge[2] - 0.3, '#e8e0d8', 0.42, 0.4); if (volcan.visible && Math.random() < dt * 8) s.part.fumee(sites.antre[0], 1.8, sites.antre[2] - 0.8, '#5a4a48', 0.6, 0.5);
  };
  s.points = (e) => lieuxVus(e).map((k) => [k, ...sites[k], LIEUX[k][2]]); return s;
}

// --- Ce que l'application appelle ---
const FAIRE = { forge, boutique, taverne, missions: carte, accueil }, scenes = {};
export const scene = (n) => (scenes[n] ||= FAIRE[n]());
// `onglet` : certains lieux ont un point de vue par onglet ; la caméra y glisse.
const viser = (s, onglet, e) => s.vues?.[onglet] || (e?.vaincus.roi && s.vueNord) || s.vue;
export function montrer(nom, element, ref, e, dt, onglet) {
  installer(element, ref); const s = scene(nom), but = viser(s, onglet, e), k = !s.oeil || matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : Math.min(1, dt * 5);
  if (!s.vues) cadrer(s, but); else { const m = (a, b) => a.map((x, i) => x + (b[i] - x) * k); s.oeil = s.oeil ? { p: m(s.oeil.p, but.p), v: m(s.oeil.v, but.v), l: s.oeil.l + (but.l - s.oeil.l) * k } : but; cadrer(s, s.oeil); }
  s.maj(e, dt); peindre(s); return s;
}
// Les endroits à toucher, en pixels : [cible, nom, x, y, largeur, hauteur].
export function zones(nom, element, ref, e, onglet) {
  installer(element, ref); const s = scene(nom); cadrer(s, viser(s, onglet, e));
  if (nom === 'missions') return s.points(e).map(([k, x, y, z, n]) => { const p = projeter(s, x, 0.2, z), t = Math.max(38, Math.min(48, p.k * 1.9)); return [k, n, p.x - t / 2, p.y - t / 2, t, t, p]; });
  return s.zones(e).map(([k, n, x, y, z, l, h]) => { const p = projeter(s, x, y, z); return [k, n, p.x - l * p.k / 2, p.y - h * p.k / 2, l * p.k, h * p.k]; });
}
