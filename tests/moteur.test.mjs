import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/moteur.js';
import { MISSIONS, MONSTRES, DIFFICULTE, PARCHEMINS, COUT_PARCHEMIN, PARCHEMINS_PAR_MISSION, EVEIL, BOSS, GOUFFRE } from '../js/donnees.js';
import { noterSigne } from '../js/signe.js';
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
const finir = (e) => { M.derouler(e.expedition); return M.terminer(e); };

test('même graine, même partie', () => {
  const a = jouer({ graine: 9, jours: 8 }).e, b = jouer({ graine: 9, jours: 8 }).e;
  assert.deepEqual(a, b);
});
test('deux réussites donnent le niveau 2, et les livres se remplissent', () => {
  const { e, ids } = guilde(1, 0.95); assert.equal(M.partir(e, 'lisiere', ids, 'equilibre'), null);
  let b = finir(e); assert.equal(b.fin, 'victoire'); assert.equal(e.heros[0].niv, 1); e.heros[0].pv = M.pvMax(e.heros[0]);
  M.partir(e, 'lisiere', ids, 'equilibre'); b = finir(e); assert.equal(b.fin, 'victoire'); assert.equal(e.heros[0].niv, 2);
  e.heros[0].pv = M.pvMax(e.heros[0]); M.partir(e, 'lisiere', ids, 'equilibre'); finir(e); assert.equal(e.heros[0].xp, 2, 'la lisière n’apprend plus rien ensuite');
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
  const { e, ids } = guilde(2, 0.7); const h = e.heros[0]; h.trait = 'costaud'; e.boissons = 1; h.passifs = [];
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
test('équilibre : l’histoire est faisable, lente, et coûte des vies', () => {
  const r = Array.from({ length: 24 }, (_, i) => jouer({ graine: i + 100, adresse: 0.7, audace: 2.5, jours: 45 }).suivi);
  const boss = r.map((x) => x.grumbar).filter(Boolean), moy = (l) => l.reduce((a, b) => a + b, 0) / l.length;
  assert.ok(boss.length >= 14, `Grumbar ${boss.length}/24`); assert.ok(moy(boss) >= 14, `jour ${moy(boss)}`); assert.ok(moy(r.map((x) => x.morts)) >= 3.5, `morts ${moy(r.map((x) => x.morts))}`);
});
test('toutes les missions utilisent des monstres connus', () => { for (const m of Object.values(MISSIONS)) for (const k of m.salles.flat()) assert.ok(MONSTRES[k]); });

// --- Lot 2 ---
import fs from 'node:fs';
test('une partie du lot 1 reprend, même en pleine expédition', () => {
  const v1 = JSON.parse(fs.readFileSync(new URL('./partie-v1.json', import.meta.url))); assert.equal(v1.version, 1); assert.ok(M.verifierPartie(v1));
  const heros = v1.heros.map((h) => h.nom), or = v1.or, e = M.migrer(structuredClone(v1));
  assert.equal(e.version, 2); assert.deepEqual(e.heros.map((h) => h.nom), heros); assert.equal(e.or, or);
  finir(e); for (let i = 0; i < 5; i++) { M.ouvrir(e); M.passerNuit(e); }
  const l = e.heros.filter((h) => !M.blesse(h)).slice(0, 2).map((h) => h.id); if (l.length) { M.partir(e, 'lisiere', l, 'equilibre'); finir(e); }
  assert.ok(Number.isFinite(e.or) && Number.isFinite(e.acier)); assert.ok(!JSON.stringify(e).includes('null,null,null,null'));
});
test('mentor : double leçon, protection, talent transmis', () => {
  const { e } = guilde(1, 0.95, 2); const [m, x] = e.heros; m.niv = 4; m.xp = 7; m.pv = M.pvMax(m); m.passifs = ['rempart'];
  assert.equal(M.prendreEleve(e, m.id, x.id), null); assert.equal(M.elevesPossibles(e, m).length, 0);
  M.partir(e, 'lisiere', [m.id, x.id], 'equilibre'); assert.equal(finir(e).fin, 'victoire'); assert.equal(x.xp, 2);
  for (let i = 0; i < 2; i++) { x.repos = m.repos = 0; x.pv = M.pvMax(x); m.pv = M.pvMax(m); assert.equal(M.partir(e, 'route', [m.id, x.id], 'equilibre'), null); e.expedition.heros.forEach((u) => { u.pv = u.max = 999; }); finir(e); }
  assert.equal(x.niv, 3); assert.ok(x.choixPassif.includes('rempart')); assert.equal(m.eleve, null); assert.equal(x.mentor, null);
});
test('la mort du mentor laisse un serment', () => {
  const { e } = guilde(1, 0.5, 2); const [m, x] = e.heros; m.niv = 4; M.prendreEleve(e, m.id, x.id);
  M.partir(e, 'route', [m.id], 'audacieux'); const u = e.expedition.heros[0]; u.mort = true; u.par = 'gobelin'; e.expedition.fin = 'aneanti'; M.terminer(e);
  assert.equal(x.serment, 'gobelin'); assert.equal(x.mentor, null);
});
test('commande : livrée elle paie, oubliée elle coûte', () => {
  const e = M.nouvellePartie(2); e.rep = 40; e.fer = 20; const c = { id: 900, client: 'Test', type: 'epee', metal: 'fer', qmin: 1, nombre: 2, livrees: 0, duree: 3, prise: false, prix: 90 };
  e.commandes = [c]; M.accepterCommande(e, 900); const or = e.or;
  for (let i = 0; i < 2; i++) M.livrer(e, 900, M.forger(e, { type: 'epee', style: 'solide', score: 0.6 }).id);
  assert.equal(e.or, or + 90); assert.equal(e.commandes.length, 0);
  e.commandes = [{ ...c, id: 901, prise: true, limite: e.jour }]; const rep = e.rep; M.passerNuit(e); assert.ok(e.rep < rep); assert.ok(!e.commandes.some((x) => x.id === 901));
});
test('apprenti : seulement ce qu’on maîtrise, et il paie son métal', () => {
  const e = M.nouvellePartie(2); e.rep = 70; e.or = 200; assert.equal(M.embaucher(e), null); const a = e.apprentis[0];
  assert.ok(M.confier(e, a.id, 'epee', 'fer')); e.maitrise.epee = 2; assert.equal(M.confier(e, a.id, 'epee', 'fer'), null);
  const fer = e.fer; M.passerNuit(e); assert.equal(e.fer, fer - 3); assert.equal(e.pieces[0].par, a.nom);
});
test('la hache empêche les trolls de guérir', () => {
  const { e, ids } = guilde(3, 0.9); e.vaincus = { grumbar: 1, soie: 1 }; const regen = (type) => { const c = M.creerCombat(e, { ...MISSIONS.pont, id: 'pont', salles: [['trollin']] }, ids, 'equilibre', 5); c.heros[0].arme.type = type; c.heros[0].pv = c.heros[0].max = 9999; let n = 0; while (!c.fin) n += M.avancer(c).filter((x) => x.t === 'regenere').length; return n; };
  assert.ok(regen('epee') > 0); assert.equal(regen('hache'), 0);
});
test('l’acier et l’armure s’ouvrent avec l’histoire', () => {
  const e = M.nouvellePartie(1); e.acier = 9; assert.ok(M.peutForger(e, 'epee', 'acier')); assert.ok(M.peutForger(e, 'armure'));
  e.vaincus = { croc: 1, grumbar: 1 }; assert.equal(M.peutForger(e, 'epee', 'acier'), null); assert.equal(M.peutForger(e, 'armure'), null); assert.equal(M.tailleEquipe(e), 3);
});

// --- 0.3.0 ---
test('affluence : des jours calmes et des jours de foule', () => {
  const n = { calme: [], normal: [], foule: [], marche: [] }; let juste = 0;
  const e = M.nouvellePartie(8); for (let i = 0; i < 400; i++) { M.passerNuit(e); juste += e.presage === e.affluence; M.ouvrir(e); n[e.affluence].push(e.clients.length); }
  const m = (l) => l.reduce((a, b) => a + b, 0) / l.length; assert.ok(m(n.calme) < 2.2 && m(n.calme) >= 1); assert.ok(m(n.marche) > 5.5); assert.ok(m(n.foule) > m(n.normal)); assert.ok(juste > 280 && juste < 390, `${juste}/400`);
});
test('le stock non vendu reste, les clients non servis sont comptés', () => {
  const e = M.nouvellePartie(1); M.forger(e, { type: 'epee', style: 'solide', score: 0.5 }); M.ouvrir(e); const n = e.clients.length; M.renvoyer(e); M.fermerBoutique(e);
  assert.equal(e.comptoir.repartis, n); M.passerNuit(e); assert.equal(M.aVendre(e).length, 1);
});
test('le forgeron double la forge, avec son métal et sa solde', () => {
  const e = M.nouvellePartie(1); assert.ok(M.embaucherForgeron(e)); e.rep = 15; e.or = 100; assert.equal(M.embaucherForgeron(e), null); assert.ok(M.embaucherForgeron(e));
  const p = M.forger(e, { type: 'epee', style: 'leger', score: 0.9, pommeau: 3, forme: 2, monture: 3, nom: 'Aube' }), d = M.seconder(e, p).piece;
  assert.equal(e.fer, 4); assert.equal(e.or, 6); assert.equal(e.forgees, 1); assert.equal(d.qualite, 2); assert.equal(d.forme, 2); assert.equal(d.monture, 3); assert.equal(d.nom, ''); assert.notEqual(d.id, p.id); assert.notEqual(d.livre, p.livre);
  const q = M.forger(e, { type: 'epee', style: 'solide', score: 0.5 }); assert.ok(M.seconder(e, q).raison); e.forgeron.actif = false; assert.equal(M.seconder(e, q), null);
});
test('une partie de la 0.2.0 est complétée', () => {
  const e = M.nouvellePartie(4); M.forger(e, { type: 'epee', style: 'solide', score: 0.5 }); for (const k of ['affluence', 'presage', 'affluenceDemain', 'presageDemain', 'comptoir', 'forgeron', 'marque']) delete e[k]; delete e.pieces[0].forme;
  M.migrer(e); assert.equal(e.pieces[0].forme, 0); M.orner(e, e.pieces[0], 'forme', 3); assert.equal(e.marque.epee.forme, 3); M.ouvrir(e); M.passerNuit(e); assert.ok(e.affluence);
});

import { RARES, RUNES, GEMMES } from '../js/donnees.js';
test('matériaux de quête : gagnés, dépensés, jamais par le forgeron', () => {
  const { e } = guilde(5, 1, 2); e.heros.forEach((h) => { h.pv = M.pvMax(h); }); e.graine = 11; const ids = e.heros.map((h) => h.id);
  M.partir(e, 'croc', ids, 'equilibre'); const b = finir(e); assert.equal(b.fin, 'victoire'); assert.equal(e.tresor.os, 4); assert.equal(e.tresor.glace, 1);
  e.fer = 20; e.or = 100; e.outils.reserve = 3; e.forgeron = { nom: 'X', actif: true, faites: 0 };
  const p = M.forger(e, { type: 'bouclier', style: 'solide', score: 0.7, metal: 'os' }), d = M.seconder(e, p).piece; assert.equal(e.tresor.os, 2); assert.equal(e.fer, 14); assert.equal(d.metal, 'fer'); assert.ok(M.defense(p) > M.defense(d));
  assert.match(M.peutForger(e, 'epee', 'dragon'), /écailles/); assert.equal(M.refondre(e, p.id), null); assert.equal(e.tresor.os, 3);
});
test('gemmes récupérables, runes à usage unique', () => {
  const e = M.nouvellePartie(1), p = M.forger(e, { type: 'epee', style: 'solide', score: 0.7 }); e.or = 100; e.tresor = { rubis: 1, diamant: 1, feu: 1 }; const v = M.valeur(e, p);
  assert.equal(M.sertir(e, p, 'rubis'), null); assert.equal(M.sertir(e, p, 'diamant'), null); assert.equal(e.tresor.rubis, 1); assert.equal(e.tresor.diamant, 0); assert.ok(M.sertir(e, p, 'saphir'));
  assert.equal(M.enchanter(e, p, 'feu'), null); assert.equal(e.or, 70); assert.ok(M.enchanter(e, p, 'glace')); assert.ok(M.valeur(e, p) > v + 80);
});
test('chaque rune aide au combat, sur une arme comme sur un bouclier', () => {
  const essai = (rune, quoi) => { const { e, ids } = guilde(3, 0.7, 2); e.vaincus = { croc: 1, grumbar: 1 }; let pris = 0, gagnes = 0; for (const h of e.heros) { h.metier = 'guerrier'; h.trait = 'courageux'; h.pv = M.pvMax(h); if (rune) M.pieceDe(e, h[quoi]).rune = rune; }
    for (let g = 1; g <= 200; g++) { const c = M.creerCombat(e, { ...MISSIONS.galeries, id: 'x', salles: [['bandit', 'bandit'], ['brute', 'loup']] }, ids, 'equilibre', g * 7919); while (!c.fin) M.avancer(c); gagnes += c.fin === 'victoire'; pris += c.heros.reduce((n, h) => n + Math.max(0, h.pv), 0); } return gagnes * 1000 + pris; };
  for (const q of ['arme', 'bouclier']) { const nu = essai(null, q); for (const k of Object.keys(RUNES)) assert.ok(essai(k, q) > nu, `${k} sur ${q}`); }
});
test('les trésors annoncés existent', () => { const ok = { ...RARES, ...RUNES, ...GEMMES, gemme: 1, essence: 1 }; for (const m of Object.values(MISSIONS)) for (const [k] of m.tresor || []) assert.ok(ok[k], k); });

// --- 0.4.0 ---
test('un lieu trop visité se défend, puis se calme', () => {
  const e = M.nouvellePartie(1); e.menaces = { route: [2, e.jour] }; const m = M.mission(e, 'route'); assert.equal(m.menace, 2); assert.ok(m.or[0] > MISSIONS.route.or[0]);
  const pv = (n) => { const c = M.creerCombat(e, { ...m, menace: n, mortel: false }, [], 'equilibre', 5); M.avancer(c); return c.monstres[0].max; }; assert.ok(pv(2) > pv(0));
  e.jour += DIFFICULTE.menace.repos; assert.equal(M.menace(e, 'route'), 1); e.jour += 9; assert.equal(M.menace(e, 'route'), 0);
});
test('une chute au combat demande du repos', () => {
  const { e, ids } = guilde(3, 1, 2); M.partir(e, 'route', ids, 'equilibre'); const c = e.expedition; c.fin = 'victoire'; c.heros[0].chutes = 1; M.terminer(e);
  const h = e.heros[0]; h.pv = M.pvMax(h); assert.ok(M.blesse(h)); assert.ok(!M.blesse(e.heros[1])); M.passerNuit(e); assert.ok(M.blesse(h)); M.passerNuit(e); h.pv = M.pvMax(h); assert.ok(!M.blesse(h));
});
test('ennemis redoutables : jamais à la lisière ni avec un boss, et ils paient', () => {
  const { e, ids } = guilde(3, 1); const chefs = (k, salle) => { let n = 0; for (let g = 1; g <= 150; g++) { const c = M.creerCombat(e, M.mission(e, k), ids, 'equilibre', g * 7919); c.salle = salle - 1; M.avancer(c); n += c.monstres.some((m) => m.chef); } return n; };
  assert.equal(chefs('lisiere', 0), 0); assert.equal(chefs('croc', 1), 0); const n = chefs('route', 0); assert.ok(n > 15 && n < 70, `${n}/150`);
});

// --- 0.5.0 ---
const arene = (salles, metier = 'guerrier', n = 1) => { const { e, ids } = guilde(5, 0.9, n); for (const h of e.heros) { h.metier = metier; h.trait = 'courageux'; h.pv = M.pvMax(h); } return { e, ids, lancer: (g = 7) => { const c = M.creerCombat(e, { ...MISSIONS.galeries, id: 'x', salles }, ids, 'equilibre', g * 7919); M.avancer(c); return c; } }; };
test('écrire un parchemin coûte une essence et de l’or', () => {
  const e = M.nouvellePartie(1); e.or = 100; e.parchemins = {}; assert.match(M.peutEcrire(e, 'feu'), /essence/); e.tresor.feu = 1; assert.equal(M.ecrire(e, 'feu'), null);
  assert.equal(e.parchemins.feu, COUT_PARCHEMIN.nombre); assert.equal(e.tresor.feu, 0); assert.equal(e.or, 100 - COUT_PARCHEMIN.or); assert.equal(M.ecrire(e, 'arcane'), null); assert.match(M.ecrire(e, 'arcane'), /or/); assert.equal(e.parchemins.arcane, 1);
});
test('chaque signe se reconnaît, et pas un autre à sa place', () => {
  for (const [k, P] of Object.entries(PARCHEMINS)) { assert.ok(noterSigne(P.trace, P.trace) > 0.95, k); const tremble = P.trace.map(([x, y], i) => [x + (i % 2 ? 0.08 : -0.08), y + 0.06]); assert.ok(noterSigne(P.trace, tremble) > 0.7, `${k} tremblé`); assert.ok(noterSigne(P.trace, [[-0.9, 0.9], [-0.8, 0.9]]) < 0.35, `${k} gribouillé`); }
  assert.equal(noterSigne(PARCHEMINS.feu.trace, []), 0);
});
test('parchemins au combat : deux au plus, et un beau signe frappe plus fort', () => {
  const { lancer } = arene([['trollin', 'trollin']]), pertes = (note) => { const c = lancer(), a = c.monstres.reduce((n, m) => n + m.pv, 0); M.lancerParchemin(c, 'feu', note); return a - c.monstres.reduce((n, m) => n + m.pv, 0); };
  assert.ok(pertes(1) > pertes(0.45)); const c = lancer(); for (let i = 0; i < PARCHEMINS_PAR_MISSION; i++) assert.ok(M.lancerParchemin(c, 'glace', 0.5).length); assert.equal(M.lancerParchemin(c, 'glace', 0.5).length, 0);
});
test('le bouclier arcanique absorbe, la lumière relève', () => {
  const { lancer } = arene([['brute', 'brute']], 'guerrier', 2), c = lancer(); M.lancerParchemin(c, 'arcane', 1); const v = c.voile; assert.ok(v > 0);
  let vu = false; for (let i = 0; i < 40 && !vu && !c.fin; i++) vu = M.avancer(c).some((x) => x.t === 'absorbe'); assert.ok(vu && c.voile < v);
  const h = c.heros[0]; h.tombe = true; h.pv = 0; M.lancerParchemin(c, 'lumiere', 1); assert.ok(!h.tombe && h.pv > 1);
});
test('l’argent empêche les morts de se relever', () => {
  const releves = (metal) => { const { e, lancer } = arene([['squelette', 'squelette', 'squelette']], 'guerrier', 3); for (const p of e.pieces) p.metal = metal; let n = 0; for (let g = 1; g <= 60; g++) { const c = lancer(g); while (!c.fin) n += M.avancer(c).filter((x) => x.t === 'ranime').length; } return n; };
  assert.equal(releves('argent'), 0); assert.ok(releves('acier') > 20);
});
test('un mage à bâton lance des sorts tant qu’il a du mana', () => {
  const { e, lancer } = arene([['trollin', 'trollin'], ['trollin']], 'mage'); M.pieceDe(e, e.heros[0].arme).type = 'baton'; const c = lancer(), plein = c.heros[0].mana; assert.ok(plein > 0); let sorts = 0;
  while (!c.fin && c.salle === 0) sorts += M.avancer(c).filter((x) => x.t === 'sort').length; assert.ok(sorts > 0 && sorts <= plein); assert.ok(arene([['rat']], 'mage').lancer().heros[0].mana === 0, 'pas de mana sans bâton');
});
test('une arme s’éveille avec ses victoires', () => {
  const e = M.nouvellePartie(1), p = M.forger(e, { type: 'epee', style: 'solide', score: 0.7 }), a = M.attaque(p); assert.equal(M.eveil(p), 0); assert.equal(M.titrePiece(p), '');
  p.livre.tues = { rat: 4, loup: EVEIL.paliers[0] - 4 }; assert.equal(M.eveil(p), 1); assert.equal(M.titrePiece(p), 'Fléau des loups'); assert.ok(M.attaque(p) > a);
});
test('le roi sans nom rappelle ses soldats', () => {
  const { lancer } = arene([['roi']], 'guerrier', 3), c = lancer(); let vu = 0; while (!c.fin) { vu += M.avancer(c).filter((x) => x.t === 'appel').length; assert.ok(c.monstres.filter((m) => m.pv > 0).length <= 3); } assert.ok(vu > 0);
});
test('une partie 0.4.0 reçoit la magie sans rien perdre', () => {
  const e = M.nouvellePartie(1); e.or = 77; delete e.parchemins; delete e.argent; M.migrer(e); assert.equal(e.or, 77); assert.deepEqual(e.parchemins, M.nouvellePartie(1).parchemins); assert.equal(e.argent, 0); assert.ok(M.verifierPartie(e) !== false);
});

// --- Lot 4 : chapitre 4, vitrine, gouffre ---
const heros5 = (n = 3) => { const { e, ids } = guilde(5, 0.95, n); e.outils.reserve = 4; for (const p of e.pieces) p.metal = 'mithril'; return { e, ids }; };
test('le chapitre 4 s’ouvre avec le roi, le sommet demande aussi le dragon', () => {
  const e = M.nouvellePartie(1); assert.ok(M.peutForger(e, 'epee', 'mithril')); e.vaincus = { croc: 1, grumbar: 1, soie: 1, gorm: 1, roi: 1 };
  assert.equal(M.chapitre(e), 4); assert.equal(M.tailleGuilde(e), 8); e.mithril = 5; assert.equal(M.peutForger(e, 'epee', 'mithril'), null);
  const l = () => M.missions(e).map((m) => m.id); assert.ok(l().includes('nains') && l().includes('aires')); assert.ok(!l().includes('sommet') && !l().includes('gouffre'));
  e.vaincus.dragon = 1; assert.ok(l().includes('sommet') && l().includes('gouffre')); assert.deepEqual([...BOSS].sort(), Object.keys(MONSTRES).filter((k) => MONSTRES[k].unique).sort());
});
test('vaincre Brasenoire rend la dernière lame du grand-père', () => {
  const { e, ids } = heros5(); Object.assign(e.vaincus, { roi: 1, dragon: 1 }); assert.equal(M.partir(e, 'sommet', ids, 'equilibre'), null); e.expedition.fin = 'victoire';
  const b = M.terminer(e), p = e.pieces.find((x) => x.legende); assert.ok(p && b.legende === p.nom && p.garde); assert.ok(b.mithril > 0 && e.vaincus.mere); assert.ok(!M.aVendre(e).includes(p));
});
test('vitrine : une pièce exposée ne se vend, ne se porte ni ne se refond', () => {
  const { e, ids } = guilde(1, 0.95); e.fer = 9; e.forgees = 0; const p = M.forger(e, { type: 'hache', style: 'solide', score: 0.99 });
  assert.ok(M.exposer(e, p.id)); e.outils.vitrine = 1; assert.equal(M.exposer(e, p.id), null);
  assert.ok(!M.enReserve(e).includes(p) && M.refondre(e, p.id) && M.equiper(e, ids[0], 'arme', p.id)); assert.ok(M.prestigeTotal(e) >= 8);
  const rep = e.rep; let vu = null; for (let i = 0; i < 40 && !vu; i++) { M.passerNuit(e); vu = e.offre; } assert.ok(e.rep > rep && vu.prix > M.valeur(e, p));
  const or = e.or; assert.equal(M.accepterOffre(e), vu.prix); assert.equal(e.or, or + vu.prix); assert.ok(!e.pieces.includes(p));
});
test('gouffre : on choisit à chaque étage, on garde tout en remontant, la moitié en fuyant', () => {
  const pret = () => { const x = heros5(); Object.assign(x.e.vaincus, { dragon: 1, roi: 1 }); M.partir(x.e, 'gouffre', x.ids, 'equilibre'); const c = x.e.expedition; for (const h of c.heros) { h.pv = h.max = 9999; h.atk = 500; } return { ...x, c }; };
  const etage = (c) => { let n = 0; while (!c.decision && !c.fin && n++ < 3000) M.avancer(c); assert.ok(c.decision); };
  const a = pret(); etage(a.c); assert.deepEqual(M.avancer(a.c), []); assert.ok(!M.retraitePossible(a.c) && !M.parcheminPossible(a.c));
  for (let i = 0; i < GOUFFRE.palier - 1; i++) { M.descendre(a.c); etage(a.c); } assert.equal(a.c.salle, GOUFFRE.palier - 1); assert.ok(a.c.butin.tresors.length >= 2);
  const total = a.c.butin.or; M.remonter(a.c); const b = M.terminer(a.e); assert.ok(b.or >= total && b.etage === GOUFFRE.palier && b.record && a.e.gouffre.record === GOUFFRE.palier);
  const f = pret(); etage(f.c); M.descendre(f.c); const moitie = Math.round(f.c.butin.or / 2); M.sonnerRetraite(f.c); assert.equal(M.terminer(f.e).or, moitie);
});
test('gouffre : tout le monde finit par s’arrêter, et le danger est annoncé', () => {
  const { e, ids } = heros5(); Object.assign(e.vaincus, { dragon: 1 }); const s = M.estimer(e, M.mission(e, 'gouffre'), ids, 'equilibre'); assert.ok(s.etage >= 1 && s.etage < 60, `étage ${s.etage}`);
  const c = M.creerCombat(e, M.mission(e, 'gouffre'), ids, 'equilibre', 5); let n = 0; while (!c.fin && n++ < 1e5) c.decision ? M.descendre(c) : M.avancer(c); assert.ok(c.fin && c.fin !== 'victoire');
});
test('une partie 0.5.0 est complétée pour le lot 4', () => {
  const e = M.nouvellePartie(1); for (const k of ['mithril', 'offre', 'gouffre']) delete e[k]; delete e.outils.vitrine; M.migrer(e); assert.equal(e.mithril, 0); assert.equal(e.outils.vitrine, 0); assert.ok(Number.isFinite(M.placesPrises(e)));
});
test('un achat refusé dit pourquoi, et n’y touche pas', () => {
  const e = M.nouvellePartie(1); e.or = 500; e.fer = 0; assert.equal(M.refusAchat(e, 'fer'), null); assert.equal(M.acheter(e, 'fer'), null); assert.equal(e.fer, 4); assert.equal(e.or, 484);
  e.or = 3; assert.match(M.refusAchat(e, 'fer'), /or/); e.or = 500; e.vivres = 400; assert.match(M.acheter(e, 'fer'), /pleine/); assert.equal(e.fer, 4); assert.equal(e.or, 500); assert.match(M.refusAchat(e, 'mithril'), /disponible/);
});
