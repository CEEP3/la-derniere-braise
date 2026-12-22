import { jouer } from './joueur-robot.mjs';
import * as M from '../js/moteur.js';
const moy = (l) => (l.length ? (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1) : '-');
for (const adresse of [0.45, 0.65, 0.85]) for (const plan of ['mixte', 'vendeur']) {
  const r = Array.from({ length: 60 }, (_, i) => jouer({ graine: i + 1, adresse, plan, jours: 40 }));
  const dix = Array.from({ length: 60 }, (_, i) => jouer({ graine: i + 1, adresse, plan, jours: 10 }));
  const f = (k) => { const l = r.map((x) => x.suivi[k]).filter(Boolean); return `${l.length}/60 au jour ${moy(l)}`; };
  console.log(`adresse ${adresse} ${plan.padEnd(8)} | or gagné j10 ${moy(dix.map((x) => x.e.stats.or))} j40 ${moy(r.map((x) => x.e.stats.or))} | rép. j10 ${moy(dix.map((x) => x.e.rep))} j40 ${moy(r.map((x) => x.e.rep))} | morts ${moy(r.map((x) => x.suivi.morts))} | Croc ${f('croc')} | Grumbar ${f('grumbar')}`);
}
// Danger de chaque mission selon l'équipe
for (const [niv, q] of [[1, 1], [2, 1], [2, 2], [3, 2], [3, 3]]) for (const n of [1, 2]) {
  const e = M.nouvellePartie(5); e.vaincus = {}; e.fer = 20; e.outils.reserve = 3; e.outils.fourneau = 3; e.or = 0;
  const ids = [];
  for (let i = 0; i < n; i++) {
    e.forgees = 0; const h = M.creerHeros(e, niv); h.metier = i ? 'rodeur' : 'guerrier'; h.trait = 'chanceux'; h.pv = M.pvMax(h); e.heros.push(h); ids.push(h.id);
    const s = [0, 0.4, 0.63, 0.81, 0.93][q];
    M.equiper(e, h.id, 'arme', M.forger(e, { type: 'epee', style: 'solide', score: s }).id);
    M.equiper(e, h.id, 'bouclier', M.forger(e, { type: 'bouclier', style: 'solide', score: s }).id);
  }
  const l = ['lisiere', 'route', 'croc', 'mine', 'galeries'].map((k) => { const s = M.estimer(e, M.mission(e, k), ids, 'equilibre', 200); return `${k} ${Math.round(s.succes * 100)}%/${Math.round(s.mort * 100)}%†`; });
  console.log(`niv ${niv} qualité ${q} ×${n} : ${l.join('  ')}`);
}
