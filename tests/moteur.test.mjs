import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/moteur.js';
import { MISSIONS, MONSTRES } from '../js/donnees.js';
import { jouer } from './joueur-robot.mjs';

function guilde(niv = 1, score = 0.5, n = 1) {
  const e = M.nouvellePartie(3); e.or = 0;
  const ids = [];
  for (let i = 0; i < n; i++) {
    e.fer = 12; e.forgees = 0; const h = M.creerHeros(e, niv); e.heros.push(h); ids.push(h.id);
    M.equiper(e, h.id, 'arme', M.forger(e, { type: 'epee', style: 'solide', score }).id);
    M.equiper(e, h.id, 'bouclier', M.forger(e, { type: 'bouclier', style: 'solide', score }).id);
  }
  return { e, ids };
}
const finir = (e) => { while (!e.expedition.fin) M.avancer(e.expedition); return M.terminer(e); };

test('même graine, même partie', () => {
  const a = jouer({ graine: 9, jours: 8 }).e, b = jouer({ graine: 9, jours: 8 }).e;
  assert.deepEqual(a, b);
});
test('une réussite donne le niveau 2, et les livres se remplissent', () => {
  const { e, ids } = guilde(1, 0.95); assert.equal(M.partir(e, 'lisiere', ids, 'equilibre'), null);
  const b = finir(e); assert.equal(b.fin, 'victoire'); assert.equal(e.heros[0].niv, 2);
  const p = M.pieceDe(e, e.heros[0].arme); assert.equal(p.livre.porteurs[0].id, ids[0]); assert.ok(Object.keys(p.livre.tues).length);
});
test('la lisière ne tue jamais', () => {
  for (let g = 0; g < 200; g++) {
    const { e, ids } = guilde(1, 0); e.graine = g; e.heros[0].pv = 14; const c = M.creerCombat(e, M.mission(e, 'lisiere'), ids, 'audacieux', g);
    while (!c.fin) M.avancer(c); assert.ok(!c.heros[0].mort);
  }
});
test('mort définitive : crypte, arme perdue, puis retrouvée', () => {
  const { e, ids } = guilde(1, 0); const arme = e.heros[0].arme;
  M.partir(e, 'route', ids, 'audacieux'); const b = finir(e);
  assert.equal(b.fin, 'aneanti'); assert.equal(e.heros.length, 0); assert.equal(e.morts.length, 1); assert.ok(e.morts[0].mort.par);
  assert.ok(M.pieceDe(e, arme).perdue); assert.ok(!M.aVendre(e).some((p) => p.id === arme));
  const q = M.missions(e)[0]; assert.match(q.id, /^retrouver:/);
  const x = M.creerHeros(e, 3); e.heros.push(x); const y = M.creerHeros(e, 3); e.heros.push(y); e.fer = 30; e.outils.reserve = 3;
  for (const h of [x, y]) for (const [t, s] of [['epee', 'arme'], ['bouclier', 'bouclier']]) { e.forgees = 0; M.equiper(e, h.id, s, M.forger(e, { type: t, style: 'lourd', score: 1 }).id); }
  assert.equal(M.partir(e, q.id, [x.id, y.id], 'equilibre'), null); assert.equal(finir(e).fin, 'victoire');
  assert.ok(!M.pieceDe(e, arme).perdue); assert.equal(e.perdus.length, 0);
});
test('un boss exige un héros du bon niveau, et ne revient pas', () => {
  const { e, ids } = guilde(1, 1); assert.match(M.empechement(e, M.mission(e, 'croc'), ids), /niveau 2/);
  e.heros[0].niv = 2; assert.equal(M.empechement(e, M.mission(e, 'croc'), ids), null);
  e.vaincus.croc = { jour: 1, par: [] }; assert.ok(!M.missions(e).some((m) => m.id === 'croc')); assert.ok(M.missions(e).some((m) => m.id === 'mine'));
  assert.ok(M.missions(e).some((m) => !m.unique && !m.niveau), 'il reste toujours une mission répétable');
});
test('le courage protège de la peur', () => {
  const { e, ids } = guilde(2, 0.7); const h = e.heros[0]; h.trait = 'costaud'; e.boissons = 1;
  const peur = () => { const c = M.creerCombat(e, M.mission(e, 'croc'), ids, 'equilibre', 1); c.salle = 0; return M.avancer(c).some((x) => x.t === 'peur'); };
  assert.ok(peur()); assert.equal(M.servir(e, 'chope', h.id), null); assert.ok(!peur());
});
test('la retraite et la potion ne servent qu’une fois', () => {
  const { e, ids } = guilde(2, 0.7); const c = M.creerCombat(e, M.mission(e, 'route'), ids, 'equilibre', 4); M.avancer(c);
  assert.ok(M.lancerPotion(c).length); assert.equal(M.lancerPotion(c).length, 0); assert.equal(M.sonnerRetraite(c).length, 0);
});
test('vendre : la pièce part, l’or arrive', () => {
  const e = M.nouvellePartie(1), p = M.forger(e, { type: 'hache', style: 'solide', score: 0.5 }); e.ouverte = true;
  e.clients = [{ type: 'fermier', objet: 'hache', budget: 200, patience: 2, contre: null }]; const or = e.or;
  const r = M.proposer(e, p.id, 'juste'); assert.equal(r.res, 'oui'); assert.equal(e.or, or + r.prix); assert.equal(e.pieces.length, 0);
});
test('jamais bloqué : fer offert et recrue gratuite', () => {
  const e = M.nouvellePartie(1); e.or = 0; e.fer = 0; M.passerNuit(e); assert.ok(e.fer >= 3); assert.equal(M.recruter(e, e.candidats[0].id), null);
});
test('la réserve ne déborde pas et rien ne devient négatif', () => {
  for (let g = 1; g <= 25; g++) jouer({ graine: g, jours: 30, surJour: (e) => { assert.ok(M.placesPrises(e) <= M.placesMax(e) + 4, `réserve ${M.placesPrises(e)}/${M.placesMax(e)}`); for (const k of ['or', 'fer', 'vivres', 'boissons', 'potions', 'rep']) assert.ok(e[k] >= 0 && Number.isInteger(e[k]), k); JSON.parse(JSON.stringify(e)); } });
});
test('équilibre : l’histoire est faisable, mais pas en deux jours', () => {
  const r = Array.from({ length: 30 }, (_, i) => jouer({ graine: i + 100, adresse: 0.65, jours: 40 }).suivi);
  const boss = r.map((x) => x.grumbar).filter(Boolean); assert.ok(boss.length >= 18, `${boss.length}/30`);
  assert.ok(boss.reduce((a, b) => a + b, 0) / boss.length >= 9);
});
test('toutes les missions utilisent des monstres connus', () => { for (const m of Object.values(MISSIONS)) for (const k of m.salles.flat()) assert.ok(MONSTRES[k]); });
