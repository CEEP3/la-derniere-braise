// Les petites images des boutons. En 3D, elles se fabriquent une à une entre deux images de l'écran ; sinon, ce sont les dessins de dessin.js.
import * as D from './dessin.js';
import { etat, vignette, objet, tourner } from './monde.js';
import { T } from './monde.js';
import { fabriquer, tresor } from './pieces3d.js';
import { heros, monstre, signe } from './gens3d.js';
import { trophee } from './trophees3d.js';

const VIDE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', faites = new Map(), attente = new Map();
function image(cle, faire, secours) {
  if (!etat.pret) return secours();
  if (faites.has(cle)) return faites.get(cle);
  attente.set(cle, faire); return `v3:${cle}`;
}
const propre = (s) => s.replace(/[^\w.:-]/g, '_');
export const balise = (src, l, h = l) => (src.startsWith('v3:') ? `<img data-v3="${propre(src.slice(3))}" src="${VIDE}" width="${l}" height="${h}" alt="">` : `<img src="${src}" width="${l}" height="${h}" alt="">`);
// À appeler à chaque image : quelques millisecondes de travail, pas plus.
export function avancerImages(budget = 9) {
  if (!etat.pret || !attente.size) return;
  const t0 = performance.now(), demandees = new Map([...document.querySelectorAll('img[data-v3]')].map((x) => [x.dataset.v3, x]));
  for (const [cle, faire] of attente) {
    attente.delete(cle); const p = propre(cle); if (!demandees.has(p)) continue;
    let u = VIDE; try { u = faire().toDataURL(); } catch (x) { console.warn('image', cle, x.message); }
    if (faites.size > 320) faites.delete(faites.keys().next().value); faites.set(cle, u);
    for (const x of document.querySelectorAll(`img[data-v3="${p}"]`)) { x.src = u; delete x.dataset.v3; }
    if (performance.now() - t0 > budget) return;
  }
}
const PENCHE = { epee: -0.7, hache: -0.35, baton: -0.6, bouclier: 0, armure: 0 };
const penchee = (p) => { const g = new T.Group(), o = fabriquer(p); o.rotation.z = PENCHE[p.type]; g.add(o); return g; };
export const imagePiece = (p) => image(`p${signe({ ...p, id: 0 })}`, () => vignette(penchee(p), { dir: [0.45, 0.12, 1], marge: 0.84 }), () => D.imagePiece(p));
export const imageHeros = (h, gris) => image(`h${Object.values(h.app).join('.')}-${h.metier}${Math.max(3, h.niv)}${gris ? 'g' : ''}`, () => { const a = heros(h); a.maj(0.3); return vignette(a.racine, { cadre: h.metier === 'mage' && h.app.coiffure !== 4 ? [[-0.9, 0.95, -0.2], [0.9, 2.75, 0.2]] : [[-0.72, 0.95, -0.2], [0.72, 2.4, 0.2]], dir: [0.42, 0.1, 1], marge: 0.95, gris: !!gris }); }, () => D.imageHeros(h, gris));
// En pied, avec son équipement.
export const imageEnPied = (h, eq, gris) => image(`e${Object.values(h.app).join('.')}-${h.metier}${Math.max(3, h.niv)}${gris ? 'g' : ''}${Object.values(eq).map((p) => (p ? signe(p) : '-')).join('_')}`, () => { const a = heros(h, eq); a.maj(0.3); return vignette(a.racine, { cadre: [[-1, 0, -0.2], [1, 2.4, 0.2]], dir: [0.38, 0.12, 1], marge: 0.94, gris: !!gris }); }, () => D.imageHeros(h, gris));
export const imageMonstre = (k, cache) => image(`m${k}${cache ? 1 : 0}`, () => { const a = monstre(k); a.maj(0.3); if (a.haut > 3) { const e = 3 / a.haut; a.racine.scale.multiplyScalar(e); } return vignette(a.racine, { dir: [0.45, 0.12, 1], marge: 0.86, ombre: cache ? '#6b5548' : null }); }, () => D.imageMonstre(k, cache));
export const imageTrophee = (k, vide) => image(`b${vide ? '' : k}`, () => { const g = trophee(k, !vide); g.caler(); return vignette(g, { cadre: [[-0.72, -0.78, 0], [0.72, 0.86, 0.2]], dir: [0.3, 0.08, 1], marge: 1 }); }, () => D.imageMonstre(k, vide));
export const imageTresor = (k) => image(`r${k}`, () => vignette(tresor(k), { dir: [0.3, 0.35, 1], marge: 0.8 }), () => D.imageTresor(k));
export const imageTombe = (h) => image(`t${h.id || 0}${h.bougie ? 1 : 0}${h.niv}`, () => { const g = new T.Group(); g.add(objet('cimetiere', h.niv >= 4 ? 'grave_A' : h.niv >= 2 ? 'gravestone' : 'gravemarker_A')); if (h.bougie) g.add(objet('donjon', 'candle_triple', 0.75, 0, 0.7, 0, 1.3)); return vignette(g, { l: 96, h: 116, dir: [0.3, 0.25, 1] }); }, () => D.imageTombe(h));
export { imageBanniere, imageEmbleme } from './dessin.js';
let vue = null;
// La pièce de la fiche tourne doucement.
export function tournerPiece(toile, p, t) { const c = signe(p); if (vue?.c !== c) vue = { c, o: fabriquer(p) }; tourner(toile, vue.o, Math.sin(t * 0.8) * 1.05 + 0.2); }
