import { jouer } from './joueur-robot.mjs';
import * as M from '../js/moteur.js';
const moy = (l) => (l.length ? (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1) : '-');
for (const adresse of [0.45, 0.65, 0.85]) for (const plan of ['mixte', 'vendeur']) {
  const r = Array.from({ length: 60 }, (_, i) => jouer({ graine: i + 1, adresse, plan, jours: 60 }));
  const dix = Array.from({ length: 60 }, (_, i) => jouer({ graine: i + 1, adresse, plan, jours: 10 }));
  const f = (k) => { const l = r.map((x) => x.suivi[k]).filter(Boolean); return `${l.length}/60 au jour ${moy(l)}`; };
  console.log(`adresse ${adresse} ${plan.padEnd(8)} | or gagné j10 ${moy(dix.map((x) => x.e.stats.or))} j60 ${moy(r.map((x) => x.e.stats.or))} | rép. j10 ${moy(dix.map((x) => x.e.rep))} j60 ${moy(r.map((x) => x.e.rep))} | morts ${moy(r.map((x) => x.suivi.morts))} | Croc ${f('croc')} | Grumbar ${f('grumbar')} | Soie ${f('soie')} | Gorm ${f('gorm')} | Dragon ${f('dragon')} | forgeron ${f('forgeron')} | clients/j ${moy(r.map((x) => x.suivi.clients / 60))}, repartis ${moy(r.map((x) => x.suivi.repartis / 60))}, stock du soir ${moy(r.map((x) => x.suivi.reste / 60))}, étal vide ${moy(r.map((x) => x.suivi.vides))} j | commandes ${moy(r.map((x) => x.suivi.commandes))}`);
}
// Danger de chaque mission selon l'équipe
for (const [niv, q, metal] of [[1, 1, 'fer'], [2, 2, 'fer'], [3, 2, 'fer'], [3, 2, 'acier'], [4, 2, 'acier'], [4, 3, 'acier'], [5, 3, 'acier'], [5, 4, 'acier']]) for (const n of [2, 3]) {
  const e = M.nouvellePartie(5); e.vaincus = metal === 'acier' ? { croc: 1, grumbar: 1 } : {}; e.acier = 60; e.fer = 20; e.outils.reserve = 9; e.outils.fourneau = 3; e.or = 0;
  const ids = [];
  for (let i = 0; i < n; i++) {
    e.forgees = 0; const h = M.creerHeros(e, niv); h.metier = ['guerrier', 'rodeur', 'soigneur'][i]; h.trait = 'chanceux'; h.pv = M.pvMax(h); e.heros.push(h); ids.push(h.id);
    const s = [0, 0.4, 0.63, 0.81, 0.93][q];
    e.fer = 20; e.outils.fourneau = 9; M.equiper(e, h.id, 'arme', M.forger(e, { type: i ? 'epee' : 'hache', style: 'solide', score: s, metal }).id);
    M.equiper(e, h.id, 'bouclier', M.forger(e, { type: 'bouclier', style: 'solide', score: s, metal }).id);
    if (metal === 'acier') { e.forgees = 0; M.equiper(e, h.id, 'armure', M.forger(e, { type: 'armure', style: 'solide', score: s, metal }).id); }
  }
  const l = ['lisiere', 'route', 'croc', 'mine', 'galeries', 'marais', 'soie', 'pont', 'col', 'grotte', 'cretes', 'antre'].map((k) => { const s = M.estimer(e, M.mission(e, k), ids, 'equilibre', 200); return `${k} ${Math.round(s.succes * 100)}%/${Math.round(s.mort * 100)}%†`; });
  console.log(`niv ${niv} qualité ${q} ${metal} ×${n} : ${l.join('  ')}`);
}
