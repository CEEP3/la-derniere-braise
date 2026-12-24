// Les trophées de la taverne : la tête (ou la dépouille) de chaque boss, montée sur un écusson de bois.
import { T, maille, mat, halo, boite } from './monde.js';
import { monstre } from './gens3d.js';

// Ce qu'on garde du monstre, en part de sa taille : `y` au-dessus de, `z` en avant de, `x` au plus loin du milieu.
// `l` et `h` : place prise une fois monté ; `rx` : penché, pour le voir de dessus ; `d` : décalage [x, y].
const COUPES = {
  croc: { z: 0.36, y: 0.52, l: 1, h: 1.15, d: [0.04, 0.06] }, grumbar: { y: 0.5, x: 0.3, l: 1.25, h: 1.35, d: [0, 0.08] }, soie: { l: 1.5, h: 1.6, rx: 1.05, d: [0, 0.02] },
  gorm: { y: 0.5, x: 0.3, l: 1.25, h: 1.15 }, dragon: { y: 0.44, x: 0.3, z: -0.02, l: 1.2, h: 1.25 }, roi: { y: 0.3, l: 1.2, h: 1.3 }, mere: { y: 0.4, x: 0.42, z: -0.02, l: 1.45, h: 1.35 },
};
let formes = null;
function ecusson(vide) {
  formes ||= [1, 0.86].map((k) => { const s = new T.Shape(); s.moveTo(-0.5 * k, 0.55 * k); s.quadraticCurveTo(-0.25 * k, 0.5 * k, 0, 0.64 * k); s.quadraticCurveTo(0.25 * k, 0.5 * k, 0.5 * k, 0.55 * k); s.quadraticCurveTo(0.62 * k, -0.2 * k, 0, -0.72 * k); s.quadraticCurveTo(-0.62 * k, -0.2 * k, -0.5 * k, 0.55 * k); const g = new T.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }); g.translate(0, 0, -0.1); return g; });
  const g = new T.Group(); g.add(maille(formes[0], vide ? mat('#4a3426') : mat('#e0ab3e', { metalness: 0.75, roughness: 0.32, emissive: '#6a3f08', emissiveIntensity: 0.5 })), maille(formes[1], mat(vide ? '#2e2019' : '#8c5630'), 0, 0, 0.05));
  if (vide) for (const [x, y, r] of [[0, 0.2, 0], [0.13, 0.13, -0.9], [0.1, 0, 0.6], [0, -0.1, 0], [0, -0.3, 0]]) g.add(maille(new T.BoxGeometry(y === -0.3 ? 0.08 : 0.17, 0.08, 0.04), mat('#8a6a50'), x - 0.04, y, 0.09, 0, 0, r));
  else g.add(maille(new T.BoxGeometry(0.6, 0.15, 0.06), mat('#ffd670', { metalness: 0.8, roughness: 0.3, emissive: '#7a5210', emissiveIntensity: 0.6 }), 0, -0.6, 0.1));
  return g;
}
// Une fois le trophée à sa place, `caler` pose les plans de coupe (ils sont en coordonnées du monde).
export function trophee(k, vaincu = true) {
  const g = new T.Group(); g.add(ecusson(!vaincu)); g.caler = () => {}; if (!vaincu) return g;
  const q = COUPES[k], a = monstre(k), o = a.racine, plans = []; a.maj(0.3); if (q.rx) o.rotation.x = q.rx; o.traverse((x) => { if (x.isSprite) x.visible = false; });
  const h = a.haut, coupe = (n, p) => plans.push({ n: new T.Vector3(...n), p: new T.Vector3(...p), normal: new T.Vector3(), constant: 0 });
  if (q.y) coupe([0, 1, 0], [0, h * q.y, 0]); if (q.z) coupe([0, 0, 1], [0, 0, h * q.z]); if (q.x) { coupe([1, 0, 0], [-h * q.x, 0, 0]); coupe([-1, 0, 0], [h * q.x, 0, 0]); }
  o.traverse((x) => { if (!x.isMesh) return; const f = (m) => { m = m.clone(); m.side = T.DoubleSide; m.clippingPlanes = plans; return m; }; x.material = Array.isArray(x.material) ? x.material.map(f) : f(x.material); x.castShadow = false; });
  const B = boite(o); if (q.y) B.min.y = Math.max(B.min.y, h * q.y); if (q.z) B.min.z = Math.max(B.min.z, h * q.z); if (q.x) { B.min.x = Math.max(B.min.x, -h * q.x); B.max.x = Math.min(B.max.x, h * q.x); }
  const c = B.getCenter(new T.Vector3()), t = B.getSize(new T.Vector3()), s = Math.min(q.l / t.x, q.h / t.y), sup = new T.Group(); sup.add(o); o.position.set(-c.x, -c.y, -B.min.z); sup.scale.setScalar(s); sup.position.set(q.d?.[0] || 0, 0.08 + (q.d?.[1] || 0), 0.1); g.add(sup);
  const l = halo('#ffcf80', 2, 0.32); l.position.z = -0.02; g.add(l);
  g.caler = () => { g.updateMatrixWorld(true); const n3 = new T.Matrix3().getNormalMatrix(o.matrixWorld), p = new T.Vector3(); for (const x of plans) { x.normal.copy(x.n).applyMatrix3(n3).normalize(); x.constant = -x.normal.dot(p.copy(x.p).applyMatrix4(o.matrixWorld)); } }; return g;
}
