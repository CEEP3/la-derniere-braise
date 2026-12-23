// Le geste de forge en volume : le foyer, l'enclume et la cuve, dans la même pièce ; la caméra glisse de l'un à l'autre.
import { T, objet, souder, nouvelleScene, avancerScene, cadrer, peindre, projeter, installer, retirer, maille, mat, halo, vider } from './monde.js';
import { salle, enclume, foyer } from './scenes3d.js';
import { marteau } from './gens3d.js';
import { fabriquer } from './pieces3d.js';

const D = (n, x, y, z, r, s) => objet('donjon', n, x, y, z, r, s);
const VUES = { foyer: { p: [-8, 3.3, 7], v: [-8, 1.95, -2], l: 4.4, h: 6.6 }, enclume: { p: [0.3, 6.4, 5.6], v: [0, 1.95, 0.1], l: 3.9, h: 5.6 }, cuve: { p: [8, 4.8, 7], v: [8, 1.9, 0], l: 4.6, h: 6.8 } };
// Du dessin d'une pièce (x, y vers le bas) vers son modèle : échelle et origine.
const PLANS = { epee: [0.0165, 29], hache: [0.0165, 22], baton: [0.0165, 22], bouclier: [0.0135, -2], armure: [0.0145, 0] };
let decor = null;
function atelier(niv) {
  if (decor && decor.niv === niv) return decor.s;
  const s = nouvelleScene({ fond: '#1a0f0c', brume: [14, 34], ciel: '#ffdcb8', sol: '#4a2c20', ambiance: 1.15, soleil: '#ffe6c4', force: 1.9, d: [3, 9, 6], ombre: 13, lampes: [[-8, 1.9, 0.2, '#ff7a28', 34, 9], [0.6, 4, 2, '#ffa860', 14, 9], [8, 3.6, 1.6, '#9ad0ff', 14, 9]] });
  const g = salle('wall', 'floor_tile_large', { l: 7, prof: 4, murs: { 2: 'wall_pillar', 5: 'wall_shelves' }, cotes: false }); g.add(D('barrel_large', 3.6, 0, -2.4, 0.4), D('crates_stacked', -4, 0, -2.6, 0.3), D('torch_mounted', 2, 2.5, -3.35), D('keg', 11, 0, -2.4, 0.8), D('box_large', 5.2, 0, -2.6, 0.3)); s.add(souder(g));
  const f = foyer(niv); f.position.set(-8, 0, -1); f.scale.setScalar(1.35); s.add(f); const en = enclume(1.55); en.scale.z *= 1.5; s.add(en);
  const bois = mat('#6b4327'), cu = maille(new T.CylinderGeometry(1.45, 1.2, 1.7, 14, 1, true), new T.MeshStandardMaterial({ color: '#7a4e2e', roughness: 0.9, side: T.DoubleSide, flatShading: true }), 8, 0.85, 0); s.add(cu); for (const [y, r] of [[0.35, 1.29], [1.35, 1.43]]) s.add(maille(new T.TorusGeometry(r, 0.06, 5, 20), mat('#4a4c54', { metalness: 0.7, roughness: 0.4 }), 8, y, 0, Math.PI / 2)); s.add(maille(new T.CylinderGeometry(1.2, 1.2, 0.1, 14), bois, 8, 0.05, 0));
  const eau = maille(new T.CircleGeometry(1.4, 28), new T.MeshStandardMaterial({ color: '#2f7a9c', roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.88 }), 8, 1.5, 0, -Math.PI / 2); eau.castShadow = false; s.add(eau); s.feux = [[2, 3.3, -3.05, 0.34]]; decor = { niv, s }; return s;
}
export function geste3d(boite, toile, { type, style, metal, outils, marque = {} }, points) {
  const s = atelier(outils.fourneau), [k, oy] = PLANS[type], porte = new T.Group(), piece = fabriquer({ type, style, metal, qualite: 2, pommeau: 0, etat: 100, ...marque, rune: null, gemme: null }), matieres = [], c0 = new T.Color(), ech = type === 'baton' ? 1.55 : 1.8;
  s.part.l.length = 0; piece.traverse((o) => { if (o.isSprite) o.visible = false; if (o.isMesh && o.material.emissive) { o.material = o.material.clone(); o.material.froid = o.material.emissive.clone(); o.material.force = o.material.emissiveIntensity; matieres.push(o.material); } });
  const lingot = maille(new T.BoxGeometry(1.15, 0.42, 0.5), new T.MeshStandardMaterial({ color: '#8d969e', roughness: 0.6, metalness: 0.4 }), 0, 0, 0); matieres.push(lingot.material); lingot.material.froid = new T.Color(0); lingot.material.force = 1;
  const eclat = halo('#ff7a28', 4, 0.4); porte.add(piece, lingot, eclat); s.add(porte); const ma = marteau(2.1); s.add(ma); const manche = new T.Vector3(0.55, 0.42, 0.75).normalize(), tourne = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, -1, 0), manche); ma.quaternion.copy(tourne);
  const cam = { p: [...VUES.foyer.p], v: [...VUES.foyer.v], l: VUES.foyer.l, h: VUES.foyer.h }, tete = new T.Vector3(), but = new T.Vector3(); let dernier = 0;
  // Le point à frapper, en volume. Les armes longues sont couchées en travers de l'enclume.
  const couche = type === 'bouclier' || type === 'armure' ? 0 : Math.PI / 2;
  const enVrai = (i) => { const [x, y] = points[i % points.length]; return piece.localToWorld(new T.Vector3(x * k, (oy - y) * k, 0.08)); };
  const poser = (etape, plonge) => {
    porte.rotation.set(0, 0, 0); piece.rotation.set(0, 0, 0); piece.position.set(0, 0, 0); const milieu = type === 'epee' ? 0.5 : type === 'baton' ? 0.35 : type === 'hache' ? 0.2 : 0;
    if (etape === 'foyer') { porte.position.set(-8, 1.72, -0.35); piece.rotation.set(-1.1, 0, couche); piece.position.x = couche ? milieu * ech : 0; }
    else if (etape === 'enclume') { porte.position.set(0, 2.12, 0); piece.rotation.set(-Math.PI / 2 + 0.12, 0, couche); piece.position.x = couche ? milieu * ech : 0; }
    else { porte.position.set(8, 4.1 - plonge * 2.5, 0.1); piece.rotation.set(0, 0.5, type === 'epee' || type === 'baton' ? Math.PI : 0); piece.position.y = type === 'epee' || type === 'baton' ? milieu * ech : 0; }
  };
  const G = {
    point(i) { const p = enVrai(i), q = projeter(s, p.x, p.y, p.z), f = 360 / Math.max(1, toile.clientWidth); return [q.x * f, q.y * f]; },
    frappe(i, n) { const p = enVrai(i); s.part.gerbe(p.x, p.y, p.z, '#ffd070', Math.round(8 + n * 26), 2.5 + n * 3, { t: 0.13, c1: '#ff5a10', vie: 0.6 }); dernier = i; },
    maj(dt, { etape, temp, appui, av, coup, marteau: m, plonge, secousse, approche }) {
      const lieu = etape === 'chauffe' || etape === 'attente1' ? 'foyer' : etape === 'marteau' || etape === 'attente2' ? 'enclume' : 'cuve', V = VUES[lieu], q = 1 - Math.pow(0.0009, dt); for (const c of ['p', 'v']) for (let i = 0; i < 3; i++) cam[c][i] += (V[c][i] - cam[c][i]) * q; for (const c of ['l', 'h']) cam[c] += (V[c] - cam[c]) * q;
      poser(lieu, plonge); const a = lieu === 'foyer' ? 0.06 : av; piece.scale.set(ech * (0.5 + 0.5 * a), ech * (0.38 + 0.62 * a), ech * (2.4 - 1.4 * a)); piece.visible = a > 0.12; lingot.visible = a < 0.55; lingot.scale.setScalar(Math.max(0.01, 1.25 * (1 - a * 1.5))); lingot.rotation.y = lieu === 'foyer' ? 0.25 : 0; porte.updateMatrixWorld(true);
      const T0 = lieu === 'foyer' ? temp : lieu === 'enclume' ? Math.max(0.5, temp - coup * 0.03) : Math.max(0, 0.55 * (1 - plonge * 1.25)); c0.set(T0 < 0.35 ? '#5a1006' : T0 < 0.6 ? '#d83a0c' : T0 < 0.8 ? '#ff8a24' : '#ffe0a0'); const f = Math.max(0, T0 - 0.1) * 1.55;
      for (const x of matieres) { x.emissive.copy(x.froid).multiplyScalar(x.force * (1 - Math.min(1, T0 * 2))).add(tmp(c0, f)); x.emissiveIntensity = 1; } eclat.material.opacity = T0 * 0.55; eclat.scale.setScalar(2.4 + T0 * 2.4);
      if (lieu === 'foyer') { const e = appui ? 1.55 : 0.95; for (const x of [-0.95, -0.35, 0.3, 0.9]) s.part.feu(-8 + x, 1.35, -1.35 + (x > 0 ? 0.3 : 0), e, dt * 0.9); s.part.feu(-8, 1.35, 0.05, e * 0.55, dt * 0.6); s.lampes[0].force = appui ? 60 : 34; }
      ma.visible = lieu === 'enclume'; if (ma.visible) { const frappe = m > 0.02; but.copy(enVrai(frappe ? Math.max(0, coup - 1) : coup)); const h = frappe ? (1 - m) * 1.3 : 1.3 - Math.max(0, Math.min(1, (approche - 0.55) / 0.45)) * 0.35; but.y += h + 0.24; but.addScaledVector(manche, h * 0.35); if (frappe && m > 0.9) tete.copy(but); else tete.lerp(but, Math.min(1, dt * 16)); ma.position.copy(tete).addScaledVector(manche, 0.74 * 2.1); }
      if (lieu === 'cuve' && plonge > 0.15) { if (Math.random() < dt * 34) s.part.fumee(8 + (Math.random() - 0.5) * 2, 1.6, (Math.random() - 0.5) * 1.6, '#eef6fa', 1.9, 0.34); if (plonge < 0.8 && Math.random() < dt * 16) s.part.gerbe(8 + (Math.random() - 0.5) * 1.2, 1.55, 0.3, '#9fd8f4', 2, 2.4, { t: 0.1, add: 0, vie: 0.4 }); }
      avancerScene(s, dt); installer(boite, toile); cadrer(s, { ...cam, fov: 34 }); if (secousse > 0.4) { s.camera.position.x += (Math.random() - 0.5) * secousse * 0.012; s.camera.position.y += (Math.random() - 0.5) * secousse * 0.012; } s.camera.updateMatrixWorld(); peindre(s);
    },
    fermer() { for (const x of matieres) x.dispose(); vider(porte); vider(ma); retirer(); },
  };
  const t0 = new T.Color(); function tmp(c, f) { return t0.copy(c).multiplyScalar(f); }
  installer(boite, toile); poser('foyer', 0); cadrer(s, { ...cam, fov: 34 }); piece.scale.setScalar(ech); porte.updateMatrixWorld(true); return G;
}
