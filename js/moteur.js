// La Dernière Braise : le moteur, sans affichage. L'état est un simple objet JSON ; le hasard est à graine.
import { DIFFICULTE, AFFLUENCES, PRESAGE_JUSTE, CLIENTS_MAX, FORGERON, RARES, RARES_PAR_PIECE, TOUS_METAUX, GEMMES, RUNES, PRIX_RUNE, RIPOSTE, METAUX, NIVEAU_MENTOR, TITRES, COMMANDES, APPRENTIS, OBJETS, QUALITES, OUTILS, PIECES_PAR_JOUR, PLACES, DENREES, PRIX, CLIENTS, RUMEURS, PALIERS, METIERS, TRAITS, PASSIFS,
  NIVEAUX, PV_NIVEAU, ATK_NIVEAU, TAILLE_GUILDE, TAILLE_EQUIPE, PRIX_RECRUE, CELLIER, NOMS, APPARENCE, MONSTRES, MISSIONS, CONSIGNES, MAGIE, PARCHEMINS, COUT_PARCHEMIN, PARCHEMINS_PAR_MISSION, RELEVE, EVEIL, FLEAUX, HASARDS, VITRINE, GOUFFRE, LEGENDE } from './donnees.js';

// --- Hasard ---
export function alea(e) {
  e.graine = (e.graine + 0x6D2B79F5) | 0;
  let t = e.graine;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const entre = (e, [a, b]) => a + Math.floor(alea(e) * (b - a + 1));
const choix = (e, l) => l[Math.floor(alea(e) * l.length)];
function pondere(e, poids) {
  let r = alea(e) * Object.values(poids).reduce((a, b) => a + b, 0);
  for (const [k, p] of Object.entries(poids)) { r -= p; if (r < 0) return k; }
  return Object.keys(poids)[0];
}
const plus = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };

// --- Partie ---
export function nouvellePartie(graine = 1) {
  const e = { version: 2, graine: graine | 0, prochain: 1, jour: 1, or: 30, rep: 0, fer: 10, acier: 0, argent: 0, mithril: 0, vivres: 2, boissons: 0, potions: 1,
    forgees: 0, ouverte: false, clients: [], pieces: [], heros: [], morts: [], perdus: [], candidats: [], vaincus: {}, bestiaire: {},
    outils: { fourneau: 0, enclume: 0, bac: 0, reserve: 0, vitrine: 0 }, rumeur: 0, rumeurDemain: 1, expedition: null, bilan: null, aide: null, commandes: [], apprentis: [], maitrise: {}, nouvelles: [],
    guilde: { nom: 'La Dernière Braise', embleme: 0, couleur: 0 },
    stats: { ventes: 0, or: 0, forgees: 0, missions: 0 } };
  e.candidats = [creerHeros(e, 1), creerHeros(e, 1)];
  return completer(e);
}
export function verifierPartie(e) {
  return !!e && [1, 2].includes(e.version) && Number.isInteger(e.jour) && Array.isArray(e.pieces) && Array.isArray(e.heros)
    && Array.isArray(e.morts) && Array.isArray(e.candidats) && !!e.outils && Number.isFinite(e.or);
}

// Ce qui a été ajouté depuis la 0.2.0 : on complète sans toucher au reste.
function completer(e) {
  e.affluence ??= 'normal'; e.presage ??= 'normal'; e.affluenceDemain ??= 'normal'; e.presageDemain ??= 'normal';
  e.comptoir ??= { ventes: 0, or: 0, repartis: 0 }; e.forgeron ??= null; e.menaces ??= {}; for (const h of e.heros) h.xp = Math.max(h.xp, NIVEAUX[h.niv - 1].xp); e.marque ??= {}; e.tresor ??= {}; e.argent ??= 0; e.mithril ??= 0; e.outils.vitrine ??= 0; e.offre ??= null; e.gouffre ??= null; e.parchemins ??= { feu: 1, arcane: 1 };
  if (e.expedition) { e.expedition.sorts ??= 0; e.expedition.voile ??= 0; for (const u of e.expedition.heros) { u.mana ??= 0; u.manaMax ??= 0; } } if (e.bilan) { e.bilan.argent ??= 0; e.bilan.mithril ??= 0; }
  for (const p of e.pieces) { p.forme ??= 0; p.garniture ??= 0; p.monture ??= null; p.teinte ??= null; p.gemme ??= null; p.rune ??= null; }
  return e;
}
// Une partie d'une version précédente continue sans rien perdre.
export function migrer(e) {
  if (e.version >= 2) return completer(e);
  Object.assign(e, { version: 2, acier: 0, commandes: [], apprentis: [], maitrise: {}, nouvelles: [], guilde: { nom: 'La Dernière Braise', embleme: 0, couleur: 0 } });
  for (const p of e.pieces) { p.metal = 'fer'; if (p.qualite >= 2) plus(e.maitrise, p.type); }
  for (const h of [...e.heros, ...e.morts, ...e.candidats]) { h.passifs = h.passif ? [h.passif] : []; delete h.passif; Object.assign(h, { armure: null, eleve: null, mentor: null, serment: null, titre: null, devise: '' }); }
  for (const u of e.expedition?.heros || []) { u.passifs = u.passif ? [u.passif] : []; Object.assign(u, { armure: null, eleve: null, serment: null, venin: 0, toile: 0, aProtege: false }); if (u.arme) u.arme.type = pieceDe(e, u.arme.id)?.type; }
  if (e.bilan) e.bilan.acier = 0;
  return completer(e);
}
// `apres` : le boss à avoir vaincu (ou plusieurs).
export const ouvert = (e, x) => !x.apres || [].concat(x.apres).every((k) => e.vaincus[k]);
export const chapitre = (e) => (e.vaincus.roi ? 4 : e.vaincus.gorm ? 3 : e.vaincus.grumbar ? 2 : 1);
export const tailleGuilde = (e) => TAILLE_GUILDE[chapitre(e) - 1];
export const tailleEquipe = (e) => TAILLE_EQUIPE[chapitre(e) - 1];

export const palier = (e) => PALIERS.filter((p) => e.rep >= p.rep).at(-1);
export const palierSuivant = (e) => PALIERS.find((p) => e.rep < p.rep);
export const placesMax = (e) => PLACES + 5 * e.outils.reserve;
export const enReserve = (e) => e.pieces.filter((p) => !p.porteur && !p.perdue && !p.expose);
export function placesPrises(e) {
  return enReserve(e).length + Object.entries(DENREES).reduce((s, [k, d]) => s + Math.ceil(e[k] / d.place), 0);
}
export const piecesParJour = (e) => PIECES_PAR_JOUR + e.outils.fourneau;

// Pourquoi on ne peut pas acheter, ou null.
export function refusAchat(e, k) {
  const d = DENREES[k];
  if (!ouvert(e, d)) return 'Pas encore disponible.';
  if (e.or < d.prix) return 'Pas assez d’or.';
  const avant = Math.ceil(e[k] / d.place), apres = Math.ceil((e[k] + d.lot) / d.place);
  if (placesPrises(e) - avant + apres > placesMax(e)) return 'La réserve est pleine.';
  return null;
}
export function acheter(e, k) {
  const non = refusAchat(e, k), d = DENREES[k]; if (non) return non;
  e.or -= d.prix; e[k] += d.lot;
  return null;
}
export const prixOutil = (e, k) => OUTILS[k].prix[e.outils[k]] ?? null;
export function ameliorer(e, k) {
  const p = prixOutil(e, k);
  if (p === null) return 'Déjà au maximum.';
  if (e.or < p) return 'Pas assez d’or.';
  e.or -= p; e.outils[k]++;
  return null;
}

// --- Forge ---
export function peutForger(e, type, metal = 'fer') {
  if (!ouvert(e, OBJETS[type]) || !ouvert(e, TOUS_METAUX[metal])) return 'Pas encore disponible.';
  if (e.forgees >= piecesParJour(e)) return 'Le feu a assez travaillé pour aujourd’hui.';
  return manque(e, type, metal);
}
// Le métal de base d'une pièce, et ce qu'elle coûte.
export const baseDe = (metal) => (RARES[metal] ? 'fer' : metal);
export const coutMetal = (type, metal) => (RARES[metal] ? Math.ceil(OBJETS[type].fer / 2) : OBJETS[type].fer);
function manque(e, type, metal) {
  const base = baseDe(metal), n = coutMetal(type, metal), f = DENREES[base].place;
  if (RARES[metal] && (e.tresor[metal] || 0) < RARES_PAR_PIECE) return `Il faut ${RARES_PAR_PIECE} × ${RARES[metal].nom.toLowerCase()}.`;
  if (e[base] < n) return { fer: 'Pas assez de fer.', acier: 'Pas assez d’acier.', argent: 'Pas assez d’argent.', mithril: 'Pas assez de mithril.' }[base];
  if (placesPrises(e) - Math.ceil(e[base] / f) + Math.ceil((e[base] - n) / f) + 1 > placesMax(e)) return 'La réserve est pleine.';
  return null;
}
function payer(e, type, metal) { e[baseDe(metal)] -= coutMetal(type, metal); if (RARES[metal]) e.tresor[metal] -= RARES_PAR_PIECE; }
export const qualiteDe = (score) => QUALITES.reduce((q, x, i) => (score >= x.seuil ? i : q), 0);
export function forger(e, { type, style, score, nom, pommeau, forme, garniture, monture, teinte, metal = 'fer' }) {
  if (peutForger(e, type, metal)) return null;
  payer(e, type, metal); e.forgees++; e.stats.forgees++;
  const p = creerPiece(e, { type, style, metal, qualite: qualiteDe(score), nom, pommeau, forme, garniture, monture, teinte });
  if (p.qualite >= 2) plus(e.maitrise, type);
  return p;
}
// Le forgeron embauché refait la pièce sur la seconde enclume, avec son propre métal et contre sa solde.
// Il ne touche jamais aux matériaux rares : sa copie est en fer.
export function seconder(e, p) {
  const f = e.forgeron;
  if (!f?.actif) return null;
  const metal = baseDe(p.metal), non = manque(e, p.type, metal) || (e.or < FORGERON.solde ? 'Plus assez d’or pour sa solde.' : null);
  if (non) return { raison: non };
  payer(e, p.type, metal); e.or -= FORGERON.solde; e.stats.forgees++; f.faites++;
  return { piece: creerPiece(e, { ...p, metal, nom: '', qualite: FORGERON.seconde[p.qualite], par: f.nom }) };
}
export function embaucherForgeron(e) {
  if (e.forgeron || e.rep < FORGERON.rep) return 'Personne ne se présente pour l’instant.';
  if (e.or < FORGERON.prix) return 'Pas assez d’or.';
  const app = {}; for (const [k, l] of Object.entries(APPARENCE)) app[k] = Math.floor(alea(e) * l.length); app.barbe = 1;
  e.or -= FORGERON.prix; e.forgeron = { id: e.prochain++, nom: choix(e, FORGERON.noms), metier: 'apprenti', app, actif: true, faites: 0 };
  return null;
}
// L'aspect d'une pièce. Le dernier choix devient la marque de la maison pour ce type de pièce.
export function orner(e, p, k, v) {
  p[k] = v; e.marque[p.type] = { pommeau: p.pommeau, forme: p.forme, garniture: p.garniture, monture: p.monture, teinte: p.teinte };
}
// Sertir une gemme (l'ancienne revient au coffre) ; graver une rune (l'ancienne est perdue).
export function sertir(e, p, k) {
  if (k && !((e.tresor[k] || 0) > 0 && GEMMES[k])) return 'Tu n’as pas cette gemme.';
  if (p.gemme) plus(e.tresor, p.gemme);
  if (k) e.tresor[k]--;
  p.gemme = k || null;
  return null;
}
export function enchanter(e, p, k) {
  if (!RUNES[k] || p.rune === k) return 'Cette rune y brille déjà.';
  if (!((e.tresor[k] || 0) > 0)) return 'Il te faut une essence de cet élément.';
  if (e.or < PRIX_RUNE) return 'Pas assez d’or.';
  e.or -= PRIX_RUNE; e.tresor[k]--; p.rune = k;
  p.livre.lignes.push([e.jour, `Reçoit une rune ${RUNES[k].de}.`]);
  return null;
}
// --- Parchemins ---
export function peutEcrire(e, k) {
  const c = COUT_PARCHEMIN;
  if (!PARCHEMINS[k] || (e.parchemins[k] || 0) >= c.max) return 'Tu en as déjà bien assez.';
  if (k !== 'arcane' && !((e.tresor[k] || 0) > 0)) return 'Il te faut une essence de cet élément.';
  return e.or < (k === 'arcane' ? c.arcane : c.or) ? 'Pas assez d’or.' : null;
}
export function ecrire(e, k) {
  const non = peutEcrire(e, k), c = COUT_PARCHEMIN; if (non) return non;
  if (k === 'arcane') e.or -= c.arcane; else { e.or -= c.or; e.tresor[k]--; }
  plus(e.parchemins, k, k === 'arcane' ? 1 : c.nombre); return null;
}
export const nombreParchemins = (e) => Object.values(e.parchemins).reduce((a, b) => a + b, 0);

// L'éveil d'une arme, d'après son livre : 0 (endormie) à 3 (légendaire).
export const victoires = (p) => Object.values(p.livre.tues).reduce((a, b) => a + b, 0);
export const eveil = (p) => (OBJETS[p.type].emplacement === 'arme' ? EVEIL.paliers.filter((n) => victoires(p) >= n).length : 0);
export const titrePiece = (p) => { const k = eveil(p) && Object.entries(p.livre.tues).sort((a, b) => b[1] - a[1])[0]; return k ? `Fléau ${FLEAUX[k[0]]}` : ''; };
const masculin = (p) => p.type === 'bouclier' || p.type === 'baton';
function creerPiece(e, { type, style, metal, qualite, nom, pommeau, forme, garniture, monture, teinte, par = null }) {
  const p = { id: e.prochain++, type, style, metal, par, qualite, nom: nom || '', pommeau: pommeau || 0, forme: forme || 0, garniture: garniture || 0, monture: monture ?? null, teinte: teinte ?? null, gemme: null, rune: null, etat: 100, porteur: null, perdue: false, garde: false,
    livre: { jour: e.jour, porteurs: [], tues: {}, lignes: [] } };
  e.pieces.push(p);
  return p;
}
export const nomQualite = (p) => (masculin(p) ? QUALITES[p.qualite].nomM : QUALITES[p.qualite].nom);
export const nomPiece = (p) => p.nom || `${OBJETS[p.type].nom} ${['grossière', 'correcte', 'fine', 'remarquable', 'de maître'][p.qualite].replace('grossière', masculin(p) ? 'grossier' : 'grossière').replace('correcte', masculin(p) ? 'correct' : 'correcte').replace(/^fine$/, masculin(p) ? 'fin' : 'fine')}`;
export const metalDe = (p) => TOUS_METAUX[p.metal || 'fer'];
export const coutReparation = (p) => (p.etat >= 100 ? 0 : p.etat < 50 ? 2 : 1);
export function reparer(e, id) {
  const p = e.pieces.find((x) => x.id === id), c = coutReparation(p);
  if (!c) return 'Cette pièce est en parfait état.';
  if (e.fer < c) return 'Pas assez de fer.';
  e.fer -= c; p.etat = 100;
  return null;
}
export function refondre(e, id) {
  const i = e.pieces.findIndex((x) => x.id === id && !x.porteur && !x.perdue && !x.expose);
  if (i < 0) return 'Cette pièce est prise.';
  const p = e.pieces[i], metal = p.metal || 'fer';
  e[baseDe(metal)] += Math.floor(coutMetal(p.type, metal) / 2);
  if (RARES[metal]) plus(e.tresor, metal);
  if (p.gemme) plus(e.tresor, p.gemme);
  e.pieces.splice(i, 1);
  return null;
}
export const attaque = (p) => OBJETS[p.type].atk * QUALITES[p.qualite].force * metalDe(p).force * (p.style === 'lourd' ? 1.18 : 1) * (1 + eveil(p) * EVEIL.force) * (p.legende ? LEGENDE.force : 1);
export const defense = (p) => OBJETS[p.type].def * QUALITES[p.qualite].force * metalDe(p).force * (p.style === 'lourd' ? 1.25 : 1);

export const vieEnPlus = (p) => Math.round(OBJETS[p.type].pv * QUALITES[p.qualite].force * metalDe(p).force * (p.style === 'lourd' ? 1.2 : 1));

// --- Boutique ---
export function valeur(e, p) {
  const gloire = Object.values(p.livre.tues).reduce((a, b) => a + b, 0);
  return Math.round((p.gemme ? GEMMES[p.gemme].prix : 0) + (p.rune ? 1.4 : 1) * OBJETS[p.type].prix * QUALITES[p.qualite].prix * metalDe(p).prix * (0.4 + 0.6 * p.etat / 100)
    * (RUMEURS[e.rumeur].objet === p.type ? 1.3 : 1) * (1 + Math.min(0.6, gloire * 0.02)));
}
export function ouvrir(e) {
  if (e.ouverte) return;
  e.ouverte = true; e.comptoir = { ventes: 0, or: 0, repartis: 0 };
  const jour = AFFLUENCES[e.affluence], nombre = Math.max(1, Math.min(CLIENTS_MAX, Math.round(palier(e).clients * jour.clients * (1 + prestigeTotal(e) * VITRINE.clients) + (alea(e) - 0.5) * 2)));
  const types = Object.keys(CLIENTS).filter((k) => e.rep >= CLIENTS[k].rep);
  for (let i = 0; i < nombre; i++) {
    const type = choix(e, types), c = CLIENTS[type], veut = { ...c.veut }, r = RUMEURS[e.rumeur].objet;
    if (r) veut[r] *= 3;
    for (const k of Object.keys(veut)) if (!ouvert(e, OBJETS[k])) delete veut[k];
    const objet = pondere(e, veut);
    e.clients.push({ type, objet, budget: Math.round(entre(e, c.budget) * (chapitre(e) > 1 ? 1.5 : 1) * jour.bourse), patience: 2, contre: null, allure: Math.floor(alea(e) * 1000),
      dit: choix(e, c.dit).replace('{o}', OBJETS[objet].le) });
  }
}
export const aVendre = (e) => enReserve(e).filter((p) => !p.garde);
function conclure(e, p, prix, rep) {
  e.or += prix; e.rep += rep + (p.qualite >= 2 ? 1 : 0); e.stats.ventes++; e.stats.or += prix; e.comptoir.ventes++; e.comptoir.or += prix;
  e.pieces.splice(e.pieces.indexOf(p), 1); e.clients.shift();
  return { res: 'oui', prix };
}
export function proposer(e, id, niveau) {
  const c = e.clients[0], p = aVendre(e).find((x) => x.id === id);
  if (!c || !p) return null;
  const t = CLIENTS[c.type];
  let raison = null;
  if (p.type !== c.objet) raison = `Ce n’est pas ce que je cherche, il me faut ${OBJETS[c.objet].le}.`;
  else if (p.qualite < t.qmin) raison = 'La finition n’est pas à la hauteur.';
  if (!raison) {
    const prix = Math.max(1, Math.round(valeur(e, p) * PRIX[niveau].mult)), max = Math.round(Math.min(c.budget, valeur(e, p) * t.tol));
    if (prix <= max) return conclure(e, p, prix, PRIX[niveau].rep);
    if (prix <= max * 1.45) { c.contre = { id, prix: max }; return { res: 'marchande', prix: max }; }
    raison = c.budget < valeur(e, p) ? 'C’est trop beau pour ma bourse.' : 'À ce prix-là ? Vous plaisantez !';
  }
  c.contre = null; c.patience--;
  if (c.patience <= 0) { renvoyer(e); return { res: 'parti', raison }; }
  return { res: 'non', raison };
}
export function accepterContre(e) {
  const c = e.clients[0], p = c?.contre && aVendre(e).find((x) => x.id === c.contre.id);
  return p ? conclure(e, p, c.contre.prix, 1) : null;
}
export function renvoyer(e) { if (e.clients.shift()) e.comptoir.repartis++; }
export function fermerBoutique(e) { e.comptoir.repartis += e.clients.length; e.clients = []; }

// --- Vitrine ---
export const exposees = (e) => e.pieces.filter((p) => p.expose);
// Le prestige d'une pièce : sa beauté, sa matière, ses pouvoirs, et ce qu'elle a vécu.
export function prestige(e, p) {
  return p.qualite * 2 + eveil(p) * 2 + (p.gemme ? 1 : 0) + (p.rune ? 1 : 0) + (RARES[p.metal] || p.metal === 'mithril' ? 2 : 0) + (p.legende ? 6 : 0) + (p.livre.porteurs.some((x) => e.morts.some((h) => h.id === x.id)) ? 3 : 0);
}
export const prestigeTotal = (e) => exposees(e).reduce((n, p) => n + prestige(e, p), 0);
export function exposer(e, id) {
  const p = enReserve(e).find((x) => x.id === id);
  if (!p) return 'Cette pièce est prise.';
  if (exposees(e).length >= e.outils.vitrine) return 'La vitrine est pleine.';
  p.expose = true; return null;
}
export function retirerVitrine(e, id) {
  const p = exposees(e).find((x) => x.id === id);
  if (!p) return 'Elle n’est plus là.';
  if (placesPrises(e) + 1 > placesMax(e)) return 'La réserve est pleine.';
  p.expose = false; if (e.offre?.id === id) e.offre = null; return null;
}
// Un collectionneur passe parfois : il paie bien plus que la valeur, mais la pièce s'en va pour toujours.
export function accepterOffre(e) {
  const o = e.offre, p = o && e.pieces.find((x) => x.id === o.id && x.expose); e.offre = null;
  if (!p) return null;
  e.pieces.splice(e.pieces.indexOf(p), 1); e.or += o.prix; e.rep += 4; e.stats.or += o.prix; e.stats.ventes++; return o.prix;
}
export function refuserOffre(e) { if (e.offre) { e.offre = null; e.rep += 2; } }

// --- Taverne ---
export function creerHeros(e, niv) {
  const f = alea(e) < 0.5, pris = new Set([...e.heros || [], ...e.candidats || [], ...e.morts || []].map((h) => h.nom));
  const libres = NOMS[f ? 'f' : 'm'].filter((n) => !pris.has(n));
  const metier = choix(e, Object.keys(METIERS)), trait = choix(e, Object.keys(TRAITS));
  const app = {};
  for (const [k, l] of Object.entries(APPARENCE)) app[k] = Math.floor(alea(e) * l.length);
  if (f) app.barbe = 0;
  const h = { id: e.prochain++, nom: libres.length ? choix(e, libres) : choix(e, NOMS[f ? 'f' : 'm']) + ' le Jeune', f, metier, trait, niv, xp: NIVEAUX[niv - 1].xp, pv: 0, app,
    arme: null, bouclier: null, armure: null, courage: false, bravoure: false, passifs: [], choixPassif: null, eleve: null, mentor: null, serment: null, titre: null, devise: '',
    livre: { jour: e.jour, missions: 0, reussites: 0, tues: {}, blessures: 0, armes: [], compagnons: [], lignes: [] } };
  if (h.nom.endsWith('le Jeune') && f) h.nom = h.nom.replace('le Jeune', 'la Jeune');
  h.pv = pvMax(h);
  return h;
}
export const pvMax = (h) => METIERS[h.metier].pv + (h.niv - 1) * PV_NIVEAU + (h.trait === 'costaud' ? 6 : 0);
export const nomNiveau = (h) => { const n = NIVEAUX[h.niv - 1]; return (h.f && n.nomF) || n.nom; };
export function prixRecrue(e, h) {
  const p = PRIX_RECRUE[h.niv - 1];
  return !e.heros.length && e.or < p ? 0 : p;
}
export function recruter(e, id) {
  const i = e.candidats.findIndex((h) => h.id === id), h = e.candidats[i];
  if (!h) return 'Trop tard.';
  if (e.heros.length >= tailleGuilde(e)) return 'Toutes les chambres sont prises.';
  const p = prixRecrue(e, h);
  if (e.or < p) return 'Pas assez d’or.';
  e.or -= p; e.candidats.splice(i, 1); h.livre.jour = e.jour;
  h.livre.lignes.push([e.jour, `Rejoint la guilde${p ? ` pour ${p} pièces d’or` : ' contre la promesse d’une bonne arme'}.`]);
  e.heros.push(h);
  return null;
}
export const pieceDe = (e, id) => e.pieces.find((p) => p.id === id) || null;
export function equiper(e, herosId, emplacement, pieceId) {
  const h = e.heros.find((x) => x.id === herosId);
  const p = pieceId ? pieceDe(e, pieceId) : null;
  if (p && (p.perdue || p.expose || OBJETS[p.type].emplacement !== emplacement || (p.porteur && p.porteur !== h.id))) return 'Cette pièce est prise.';
  const vieille = h[emplacement] && pieceDe(e, h[emplacement]);
  if (vieille && !p && placesPrises(e) + 1 > placesMax(e)) return 'La réserve est pleine.';
  if (vieille) vieille.porteur = null;
  h[emplacement] = p ? p.id : null;
  if (p) p.porteur = h.id;
  return null;
}
export function servir(e, k, herosId) {
  const c = CELLIER[k], h = e.heros.find((x) => x.id === herosId);
  const mult = k === 'repas' && h?.trait === 'gourmand' ? 2 : 1;
  if (e.vivres < c.vivres * mult || e.boissons < c.boissons) return 'Le cellier est trop vide.';
  if (k === 'festin') {
    if (!e.heros.length) return 'Un festin sans invités serait bien triste.';
    if (e.heros.every((x) => x.bravoure && x.pv >= pvMax(x))) return 'Toute la guilde est déjà en pleine forme.';
    for (const x of e.heros) { x.pv = Math.min(pvMax(x), x.pv + Math.ceil(pvMax(x) / 2)); x.bravoure = true; }
  } else if (k === 'repas') {
    if (h.pv >= pvMax(h)) return `${h.nom} n’a pas faim.`;
    h.pv = Math.min(pvMax(h), h.pv + Math.ceil(pvMax(h) / 2));
  } else {
    if (h.courage || h.bravoure) return `${h.nom} a déjà du courage à revendre.`;
    h.courage = true;
  }
  e.vivres -= c.vivres * mult; e.boissons -= c.boissons;
  return null;
}
export function choisirPassif(e, herosId, k) {
  const h = e.heros.find((x) => x.id === herosId);
  if (!h?.choixPassif?.includes(k)) return;
  h.passifs.push(k); h.choixPassif = null;
  h.livre.lignes.push([e.jour, `Apprend un talent : ${PASSIFS[k].nom}.`]);
  offrirTalent(e, h);
}
function offrirTalent(e, h, deMentor = []) {
  if (h.choixPassif || (h.niv >= 3) + (h.niv >= 5) <= h.passifs.length) return;
  const l = Object.keys(PASSIFS).filter((k) => !h.passifs.includes(k)), a = choix(e, l), b = choix(e, l.filter((k) => k !== a));
  h.choixPassif = [...new Set([a, b, ...deMentor.filter((k) => l.includes(k))])];
}

// --- Mentor et élève ---
export const elevesPossibles = (e, m) => (m.niv >= NIVEAU_MENTOR && !m.eleve ? e.heros.filter((h) => h !== m && h.niv < 3 && !h.mentor) : []);
export function prendreEleve(e, mentorId, eleveId) {
  const m = e.heros.find((h) => h.id === mentorId), x = m && elevesPossibles(e, m).find((h) => h.id === eleveId);
  if (!x) return 'Impossible.';
  m.eleve = x.id; x.mentor = m.id;
  m.livre.lignes.push([e.jour, `Prend ${x.nom} sous son aile.`]); x.livre.lignes.push([e.jour, `Devient l’élève de ${m.nom}.`]);
  return null;
}

// --- Commandes ---
export const livrables = (e, c) => aVendre(e).filter((p) => p.type === c.type && p.qualite >= c.qmin && (p.metal || 'fer') === c.metal);
export function accepterCommande(e, id) { const c = e.commandes.find((x) => x.id === id); if (c && !c.prise) { c.prise = true; c.limite = e.jour + c.duree; } }
export function refuserCommande(e, id) { e.commandes = e.commandes.filter((c) => c.id !== id || c.prise); }
export function livrer(e, id, pieceId) {
  const c = e.commandes.find((x) => x.id === id), p = c?.prise && livrables(e, c).find((x) => x.id === pieceId);
  if (!p) return null;
  e.pieces.splice(e.pieces.indexOf(p), 1); c.livrees++;
  if (c.livrees < c.nombre) return { reste: c.nombre - c.livrees };
  e.or += c.prix; e.rep += COMMANDES.repGain; e.stats.or += c.prix; e.stats.ventes += c.nombre;
  e.commandes.splice(e.commandes.indexOf(c), 1);
  return { reste: 0, prix: c.prix };
}
function nouvelleCommande(e) {
  const types = Object.keys(OBJETS).filter((k) => ouvert(e, OBJETS[k])), type = choix(e, types), r = ouvert(e, METAUX.acier) ? alea(e) : 1, metal = r < 0.12 && ouvert(e, METAUX.mithril) ? 'mithril' : r < 0.28 && ouvert(e, METAUX.argent) ? 'argent' : r < 0.5 ? 'acier' : 'fer';
  const qmin = alea(e) < 0.5 ? 1 : 2, nombre = 1 + Math.floor(alea(e) * 3), duree = nombre + 1 + Math.floor(alea(e) * 2);
  return { id: e.prochain++, client: choix(e, COMMANDES.clients), type, metal, qmin, nombre, livrees: 0, duree, limite: null, prise: false,
    prix: Math.round(nombre * OBJETS[type].prix * QUALITES[qmin].prix * METAUX[metal].prix * COMMANDES.prime) };
}

// --- Apprentis ---
export const apprentisMax = (e) => APPRENTIS.rep.filter((r) => e.rep >= r).length;
export const prixApprenti = (e) => APPRENTIS.prix[e.apprentis.length] ?? null;
export const maitrise = (e, type) => (e.maitrise[type] || 0) >= APPRENTIS.maitrise;
export function embaucher(e) {
  const p = prixApprenti(e);
  if (p === null || e.apprentis.length >= apprentisMax(e)) return 'Personne ne se présente pour l’instant.';
  if (e.or < p) return 'Pas assez d’or.';
  const app = {}; for (const [k, l] of Object.entries(APPARENCE)) app[k] = Math.floor(alea(e) * l.length); app.barbe = 0;
  e.or -= p; e.apprentis.push({ id: e.prochain++, nom: choix(e, APPRENTIS.noms.filter((n) => !e.apprentis.some((a) => a.nom === n))), metier: 'apprenti', app, type: null, metal: 'fer', faites: 0 });
  return null;
}
export function confier(e, id, type, metal) { const a = e.apprentis.find((x) => x.id === id); if (type && !maitrise(e, type)) return 'Montre-lui d’abord en réussissant deux belles pièces.'; a.type = type; a.metal = metal; return null; }

// --- Missions ---
export const blesse = (h) => h.repos > 0 || h.pv < pvMax(h) * 0.35;
export function menace(e, id) { const [n, jour] = e.menaces?.[id] || [0, 0]; return Math.max(0, n - Math.floor((e.jour - jour) / DIFFICULTE.menace.repos)); }
export function mission(e, id) {
  if (!id.startsWith('retrouver:')) { const m = MISSIONS[id], n = menace(e, id), g = 1 + n * DIFFICULTE.menace.or; return { id, ...m, menace: n, or: m?.or.map((x) => Math.round(x * g)) }; }
  const q = e.perdus.find((x) => x.id === Number(id.slice(10)));
  if (!q) return null;
  const m = MISSIONS[q.mission], noms = q.pieces.map((i) => nomPiece(pieceDe(e, i)));
  return { ...m, id, menace: 0, nom: `Retrouver ${noms.join(' et ')}`, salles: m.salles.slice(0, 2).map((s) => [...s]), or: [8, 15], rep: 3, unique: null, niveau: 0, apres: null, sansfin: false, tresor: null, xp: 1,
    texte: `${noms.length > 1 ? 'Elles sont restées' : 'Resté'} ${m.lieu} avec ${q.noms}. Quelqu’un doit y retourner.`.replace(/^Resté /, `${pieceDe(e, q.pieces[0]).type === 'bouclier' ? 'Il est resté' : 'Elle est restée'} `) };
}
export function missions(e) {
  const l = Object.keys(MISSIONS).filter((k) => { const m = MISSIONS[k]; return !(m.unique && e.vaincus[m.unique]) && ouvert(e, m); });
  return [...e.perdus.map((q) => `retrouver:${q.id}`), ...l].map((id) => mission(e, id));
}
export function empechement(e, m, ids) {
  const eq = ids.map((i) => e.heros.find((h) => h.id === i));
  if (!eq.length) return 'Choisis qui part.';
  if (eq.length > tailleEquipe(e)) return 'Équipe trop grande.';
  if (eq.some(blesse)) return 'Un membre de l’équipe est trop mal en point.';
  if (m.niveau && !eq.some((h) => h.niv >= m.niveau)) return `Il faut un héros de niveau ${m.niveau} pour mener cette mission.`;
  return null;
}

// --- Combat ---
export function creerCombat(e, m, ids, consigne, graine) {
  return { graine, mission: m, consigne, sorts: 0, voile: 0, salle: -1, fin: null, ...(m.sansfin ? { decision: false, butin: { or: 0, rep: 0, tresors: [] }, mithril: ouvert(e, METAUX.mithril) } : {}), aide: false, tour: 0, monstres: [], tues: [], degats: 0,
    heros: ids.map((id) => {
      const h = e.heros.find((x) => x.id === id), arme = pieceDe(e, h.arme), bou = pieceDe(e, h.bouclier), arm = pieceDe(e, h.armure), plusVie = arm && arm.etat > 0 ? vieEnPlus(arm) : 0, met = METIERS[h.metier];
      const portees = [arme, bou, arm].filter((p) => p && p.etat > 0), gemme = (k) => portees.reduce((n, p) => n + ((p.gemme && GEMMES[p.gemme][k]) || 0), 0), pvG = gemme('pv');
      return { id, nom: h.nom, f: h.f, metier: h.metier, trait: h.trait, passifs: h.passifs, serment: h.serment, eleve: ids.includes(h.eleve) ? h.eleve : null, niv: h.niv, pv: h.pv + plusVie + pvG, max: pvMax(h) + plusVie + pvG, plusVie: plusVie + pvG,
        base: met.atk + (h.niv - 1) * ATK_NIVEAU + gemme('atk'), atk: arme ? attaque(arme) : 0, def: (bou ? defense(bou) : 0) + gemme('def'),
        vit: met.vit + (arme ? OBJETS[arme.type].vit + (arme.style === 'leger' ? 2 : 0) : 0) + (bou?.style === 'leger' ? 1 : 0) + gemme('vit') + portees.reduce((n, p) => n + (metalDe(p).vit || 0), 0),
        arme: usage(arme, h), bouclier: usage(bou, h), armure: usage(arm, h), venin: 0, toile: 0, aProtege: false, brave: h.courage || h.bravoure || h.trait === 'courageux' || gemme('brave') > 0, bravoure: h.bravoure,
        mana: h.metier === 'mage' && arme?.type === 'baton' ? MAGIE.mana + h.niv : 0, manaMax: h.metier === 'mage' && arme?.type === 'baton' ? MAGIE.mana + h.niv : 0, jauge: 0, terre: 0, mort: false, tombe: false, peur: 0, tenace: h.passifs.includes('tenace'), tues: {}, par: null, chutes: 0, eutPeur: false };
    }) };
}
function usage(p, h) {
  if (!p) return null;
  return { id: p.id, type: p.type, metal: p.metal || 'fer', rune: p.rune || null, nom: nomPiece(p), etat: p.etat, usure: QUALITES[p.qualite].usure * metalDe(p).usure * (p.style === 'solide' ? 0.6 : 1) * (h.passifs.includes('soigneux') ? 0.5 : 1), casse: p.etat <= 0 };
}
const debout = (c) => c.heros.filter((h) => !h.tombe && !h.mort);
export const retraitePossible = (c) => !c.fin && !c.decision && !c.aide && c.salle >= 0 && debout(c).length > 0;

export function sonnerRetraite(c) {
  if (!retraitePossible(c)) return [];
  c.aide = true; c.fin = 'retraite';
  return [{ t: 'retraite' }];
}
export function lancerPotion(c) {
  if (c.fin || c.aide || c.decision) return [];
  const h = c.heros.filter((x) => !x.mort).sort((a, b) => a.pv / a.max - b.pv / b.max)[0];
  if (!h) return [];
  c.aide = true; h.tombe = false; h.pv = Math.min(h.max, h.pv + Math.ceil(h.max * 0.6));
  return [{ t: 'potion', h: h.id, pv: h.pv }];
}

// Un monstre tombe. Un mort-vivant se relève parfois, sauf si le coup est `pur` (argent ou lumière).
function abattre(c, ev, m, h, pur) {
  const i = c.monstres.indexOf(m);
  if (MONSTRES[m.k].mortvivant && !MONSTRES[m.k].unique && !m.ranime && !pur && alea(c) < RELEVE) { m.ranime = true; m.pv = Math.ceil(m.max * 0.4); m.feu = m.poison = null; ev.push({ t: 'ranime', m: i, pv: m.pv }); return; }
  plus(h.tues, m.k); c.tues.push(m.k); ev.push({ t: 'tue', de: h.id, m: i, k: m.k });
}
const vifs = (c) => c.monstres.filter((m) => m.pv > 0);
const soigner = (ev, h, s, q = 'lumiere') => { s = Math.min(h.max - h.pv, Math.max(0, Math.round(s))); if (s > 0) { h.pv += s; ev.push({ t: 'vol', h: h.id, s, pv: h.pv, q }); } };
const faible = (l) => l.reduce((x, y) => (y.pv / y.max < x.pv / x.max ? y : x));

// Le sort d'un mage : la rune de son bâton le choisit.
function lancerSort(c, ev, a, m, d) {
  const q = a.arme.rune || 'arcane', i = (x) => c.monstres.indexOf(x), l = vifs(c), S = MAGIE.sorts[q]; a.mana--; d *= MAGIE.puissance * S.mult;
  const touches = q === 'feu' || q === 'poison' || q === 'lumiere' ? l : q === 'foudre' ? [m, ...l.filter((x) => x !== m)].slice(0, 3) : [m];
  ev.push({ t: 'sort', de: a.id, q, sur: touches.map(i), nom: S.nom }); let vole = 0;
  touches.forEach((x, n) => {
    if (x.pv <= 0) return; const X = MONSTRES[x.k];
    let s = d * (q === 'foudre' ? 0.65 ** n : 1) * (X.craint === q ? 1.35 : 1) * (X.resiste === q ? 0.35 : 1) * (q === 'lumiere' ? (X.mortvivant ? 1.1 : 0.35) : 1);
    s = Math.min(x.pv, Math.max(1, Math.round(s))); x.pv -= s; vole += s; ev.push({ t: 'touche', m: i(x), q, d: s, pv: x.pv });
    if (x.pv <= 0) return abattre(c, ev, x, a, q === 'lumiere' || a.arme.metal === 'argent');
    if (X.resiste !== q) { if (q === 'feu') { x.feu = { n: 2, d: d * 0.16, de: a.id }; x.plaie = 2; } else if (q === 'poison') x.poison = { n: 6, d: d * 0.24, de: a.id }; else if (q === 'glace') { x.jauge -= 40; if (!x.gel) ev.push({ t: 'gel', m: i(x) }); x.gel = true; } }
  });
  if (q === 'tenebres') soigner(ev, faible(debout(c)), vole * 0.4, q); else if (q === 'lumiere') for (const h of debout(c)) soigner(ev, h, 3 + a.niv * 1.5, q);
}

// Le joueur lance un parchemin en traçant son signe. `note` (0 à 1) : la qualité du tracé.
export const parcheminPossible = (c) => !c.fin && !c.decision && c.salle >= 0 && (c.sorts || 0) < PARCHEMINS_PAR_MISSION && vifs(c).length > 0;
export function lancerParchemin(c, k, note) {
  const P = PARCHEMINS[k]; if (!P || !parcheminPossible(c)) return [];
  c.sorts = (c.sorts || 0) + 1; const ev = [], l = vifs(c), niv = Math.max(...c.heros.map((h) => h.niv)), f = (8 + niv * 8) * (0.55 + 0.75 * note), auteur = debout(c)[0] || c.heros.find((h) => !h.mort), gros = l.reduce((x, y) => (y.pv > x.pv ? y : x)), i = (x) => c.monstres.indexOf(x);
  const touches = k === 'arcane' ? [] : k === 'tenebres' ? [gros] : k === 'foudre' ? [gros, ...l.filter((x) => x !== gros)] : l;
  ev.push({ t: 'parchemin', q: k, nom: P.nom, sur: touches.map(i), note }); let vole = 0;
  touches.forEach((x, n) => {
    const X = MONSTRES[x.k]; let s = f * { feu: 1, foudre: 1.9 * 0.6 ** n, glace: 0.7, poison: 0.4, tenebres: 1.7, lumiere: X.mortvivant ? 1.6 : 0.3 }[k] * (X.craint === k ? 1.35 : 1) * (X.resiste === k ? 0.35 : 1);
    s = Math.min(x.pv, Math.max(1, Math.round(s))); x.pv -= s; vole += s; ev.push({ t: 'touche', m: i(x), q: k, d: s, pv: x.pv });
    if (x.pv <= 0) return abattre(c, ev, x, auteur, k === 'lumiere');
    if (X.resiste !== k) { if (k === 'feu') { x.feu = { n: 3, d: f * 0.18, de: auteur.id }; x.plaie = 3; } else if (k === 'poison') x.poison = { n: 8, d: f * 0.2, de: auteur.id }; else if (k === 'glace') { x.jauge -= 70 * (0.6 + note * 0.6) / (X.unique ? 1.7 : 1); if (!x.gel) ev.push({ t: 'gel', m: i(x) }); x.gel = true; } }
  });
  if (k === 'arcane') { c.voile = (c.voile || 0) + Math.round(f * 1.5); ev.push({ t: 'voile', n: c.voile }); }
  if (k === 'tenebres') { const v = debout(c); for (const h of v) soigner(ev, h, vole * 0.7 / v.length, k); }
  if (k === 'lumiere') for (const h of c.heros) if (!h.mort) { if (h.tombe) { h.tombe = false; h.pv = 1; ev.push({ t: 'releve', h: h.id, pv: 1 }); } soigner(ev, h, f * 0.9, k); }
  return ev;
}

// Dégâts d'un élément sur un monstre ; `de` est le héros à qui revient la victoire.
function subir(c, ev, m, s, q, de) {
  if (m.pv <= 0 || MONSTRES[m.k].resiste === q) return;
  const i = c.monstres.indexOf(m); s = Math.min(m.pv, Math.max(1, Math.round(s))); m.pv -= s;
  ev.push({ t: 'element', m: i, q, d: s, pv: m.pv });
  if (m.pv <= 0) abattre(c, ev, m, c.heros.find((x) => x.id === de), q === 'lumiere');
}
// --- Le gouffre : après chaque étage, c.decision attend que le joueur choisisse ---
function etageDuGouffre(c, n) { // n : étage à partir de 0
  const G = GOUFFRE, garde = (n + 1) % G.palier === 0, l = G.troupes.filter(([a]) => n >= a).at(-1)[1], nombre = garde ? 1 : 2 + (alea(c) < Math.min(0.75, n * 0.07) ? 1 : 0);
  return { garde, salle: Array.from({ length: nombre }, () => choix(c, l)) };
}
function finirEtage(c, ev) {
  const G = GOUFFRE, n = c.salle, gros = (n + 1) % G.palier === 0, B = c.butin, gagne = [], donner = (k, q = 1) => { const x = B.tresors.find((y) => y[0] === k); if (x) x[1] += q; else B.tresors.push([k, q]); gagne.push([k, q]); };
  const or = Math.round((G.or[0] + G.or[1] * n) * (gros ? 1.8 : 1) * CONSIGNES[c.consigne].or); B.or += or; B.rep += G.rep;
  if (gros) { donner(choix(c, ['obsidienne', 'chitine', 'pierre', 'dragon']), 2); donner(choix(c, HASARDS.gemme)); if ((n + 1) % (G.palier * 2) === 0) { donner('diamant', 2); if (c.mithril) donner('mithril', 4); } }
  else if (alea(c) < G.tresor) donner(choix(c, HASARDS[alea(c) < 0.5 ? 'gemme' : 'essence']));
  for (const h of c.heros) if (!h.mort) { const bas = h.tombe; h.tombe = false; h.pv = Math.min(h.max, Math.max(1, h.pv + Math.ceil(h.max * G.soin * (gros ? 2.5 : 1)))); if (bas) ev.push({ t: 'releve', h: h.id, pv: h.pv }); }
  if (gros) { c.sorts = 0; c.aide = false; }
  c.decision = true; ev.push({ t: 'etage', n: n + 1, or, tresors: gagne, repos: gros });
}
export function descendre(c) { if (c.fin || !c.decision) return []; c.decision = false; c.tour = 0; return avancer(c); }
export function remonter(c) { if (c.fin || !c.decision) return []; c.decision = false; c.fin = 'victoire'; return [{ t: 'victoire' }]; }
// Déroule le combat d'un trait. Dans le gouffre, une équipe raisonnable remonte dès qu'elle fatigue.
export const fatiguee = (c) => c.heros.some((h) => h.mort || h.chutes > 1) || c.heros.reduce((n, h) => n + h.pv / h.max, 0) / c.heros.length < 0.6;
export function derouler(c) { while (!c.fin) if (c.decision) { if (fatiguee(c)) remonter(c); else descendre(c); } else avancer(c); return c; }

// Avance d'une action et renvoie ce qui s'est passé.
export function avancer(c) {
  if (c.fin || c.decision) return [];
  const ev = [], cons = CONSIGNES[c.consigne];
  if (!c.monstres.some((m) => m.pv > 0)) {
    if (c.mission.sansfin && c.salle >= 0 && c.monstres.length && !c.passe) { c.passe = true; finirEtage(c, ev); return ev; }
    c.passe = false;
    for (const h of c.heros) if (h.tombe && !h.mort) { h.tombe = false; h.pv = Math.ceil(h.max * 0.2); ev.push({ t: 'releve', h: h.id, pv: h.pv }); }
    if (!c.mission.sansfin && c.salle >= c.mission.salles.length - 1) { c.fin = 'victoire'; ev.push({ t: 'victoire' }); return ev; }
    c.salle++;
    const D = DIFFICULTE, n = c.mission.menace || 0, F = c.mission.sansfin ? etageDuGouffre(c, c.salle) : null, salle = F ? F.salle : c.mission.salles[c.salle], G = GOUFFRE, gp = F ? (1 + c.salle * G.pv) * (F.garde ? G.gardien.pv : 1) : 1, ga = F ? (1 + c.salle * G.atk) * (F.garde ? G.gardien.atk : 1) : 1;
    // Parfois, un ennemi redoutable mène la troupe (jamais à la lisière, ni auprès d'un boss).
    const chef = F?.garde ? 0 : c.mission.mortel && !salle.some((k) => MONSTRES[k].unique) && alea(c) < D.chef.chance ? Math.floor(alea(c) * salle.length) : -1;
    c.monstres = salle.map((k, i) => {
      const m = MONSTRES[k], q = i === chef, pv = Math.round(m.pv * D.pv * gp * (1 + n * D.menace.pv) * (q ? D.chef.pv : 1));
      return { k, chef: q, pv, max: pv, atk: m.atk * D.atk * ga * (1 + n * D.menace.atk) * (q ? D.chef.atk : 1), vit: m.vit, def: m.def, jauge: alea(c) * 40 };
    });
    if (chef >= 0) c.chefs = (c.chefs || 0) + 1;
    ev.push({ t: 'salle', n: c.salle });
    for (const h of c.heros) {
      h.jauge = alea(c) * 60; if (c.salle && h.manaMax) h.mana = Math.min(h.manaMax, h.mana + MAGIE.regain);
      const effraye = c.monstres.some((m) => MONSTRES[m.k].peur) || (h.trait === 'noir' && c.mission.sombre);
      if (!h.mort && effraye && !h.brave) { h.peur = 4; h.eutPeur = true; ev.push({ t: 'peur', h: h.id }); }
    }
    return ev;
  }
  if (++c.tour > 600) { c.fin = 'retraite'; return [{ t: 'retraite' }]; }
  const vivants = debout(c);
  const acteurs = [...c.heros.filter((h) => !h.mort), ...(vivants.length ? c.monstres.filter((m) => m.pv > 0) : [])];
  while (!acteurs.some((a) => a.jauge >= 100)) for (const a of acteurs) a.jauge += a.vit;
  const a = acteurs.reduce((x, y) => (y.jauge > x.jauge ? y : x));
  a.jauge -= 100;

  if (a.k) { // un monstre frappe
    const m = MONSTRES[a.k];
    for (const q of ['feu', 'poison']) if (a[q]?.n > 0) { a[q].n--; if (q === 'feu') a.plaie = Math.max(a.plaie || 0, 1); subir(c, ev, a, a[q].d, q, a[q].de); if (a.pv <= 0) return ev; }
    if (a.k === 'roi' && (a.appel = (a.appel || 0) + 1) % 3 === 0 && vifs(c).length < 3) { // il rappelle un soldat
      const S = MONSTRES.squelette, pv = Math.round(S.pv * DIFFICULTE.pv * 0.7), neuf = { k: 'squelette', chef: false, ranime: true, pv, max: pv, atk: S.atk * DIFFICULTE.atk, vit: S.vit, def: S.def, jauge: 0 }, libre = c.monstres.findIndex((x) => x.pv <= 0);
      if (libre >= 0) c.monstres[libre] = neuf; else c.monstres.push(neuf); ev.push({ t: 'appel', m: c.monstres.indexOf(neuf) }); return ev;
    }
    let cible = vivants[Math.floor(alea(c) * vivants.length)];
    const garde = vivants.find((h) => h.passifs.includes('rempart'));
    if (m.troll && a.pv < a.max) { if (a.plaie > 0) a.plaie--; else { const s = m.unique ? 9 : 4; a.pv = Math.min(a.max, a.pv + s); ev.push({ t: 'regenere', m: c.monstres.indexOf(a), s, pv: a.pv }); } }
    if (garde && cible.pv < cible.max / 2 && garde.pv > garde.max * 0.3) cible = garde;
    const rage = m.rage && a.pv < a.max / 2;
    if (rage && !a.rage) { a.rage = true; ev.push({ t: 'rage', m: c.monstres.indexOf(a) }); }
    let d = Math.max(1, Math.round(a.atk * (0.8 + alea(c) * 0.4) * cons.recu * (rage ? 1.25 : 1) - (cible.bouclier?.casse ? 0 : cible.def * (m.magique ? 0.35 : 1))));
    if (c.voile > 0) { const s = Math.min(c.voile, d); c.voile -= s; d -= s; ev.push({ t: 'absorbe', h: cible.id, d: s, reste: c.voile }); if (!d) { ev.push({ t: 'coup', de: c.monstres.indexOf(a), sur: cible.id, d: 0, pv: cible.pv }); return ev; } }
    cible.pv = Math.max(0, cible.pv - d); c.degats += d;
    ev.push({ t: 'coup', de: c.monstres.indexOf(a), sur: cible.id, d, pv: cible.pv });
    user(cible, 'bouclier', ev); user(cible, 'armure', ev);
    if (m.souffle && (a.souffle = (a.souffle || 0) + 1) % 3 === 0) { // le souffle blesse les autres sans pouvoir les abattre
      ev.push({ t: 'souffle', m: c.monstres.indexOf(a) });
      for (const h of vivants) if (h !== cible) { const s = Math.min(h.pv - 1, Math.round(d * 0.4)); if (s > 0) { h.pv -= s; c.degats += s; ev.push({ t: 'brulure', h: h.id, d: s, pv: h.pv }); } }
    }
    for (const quoi of ['bouclier', 'armure']) if (cible[quoi]?.rune && !cible[quoi].casse) { if (cible[quoi].rune === 'glace' && m.resiste !== 'glace') a.jauge -= 10; subir(c, ev, a, d * RIPOSTE + 1, cible[quoi].rune, cible.id); }
    if (m.venin && cible.pv > 0 && !cible.passifs.includes('coriace')) {
      if (!cible.venin) ev.push({ t: 'venin', h: cible.id });
      cible.venin = 3;
      if (a.k === 'soie' && !cible.toile && alea(c) < 0.3) { cible.toile = 1; ev.push({ t: 'toile', h: cible.id }); }
    }
    if (cible.pv <= 0) {
      cible.par = a.k;
      const mentor = vivants.find((h) => h.eleve === cible.id && !h.aProtege);
      if (!mentor) cible.chutes++;
      if (mentor) { mentor.aProtege = true; cible.pv = 1; mentor.pv = Math.max(1, mentor.pv - Math.ceil(d / 2)); ev.push({ t: 'protege', de: mentor.id, h: cible.id, pv: 1 }); }
      else if (cible.tenace) { cible.tenace = false; cible.pv = Math.ceil(cible.max * 0.25); ev.push({ t: 'tenace', h: cible.id, pv: cible.pv }); }
      else {
        cible.tombe = true; cible.terre = DIFFICULTE.agonie; ev.push({ t: 'tombe', h: cible.id, par: m.le });
        if (!c.mission.mortel && !debout(c).length) { c.fin = 'echec'; ev.push({ t: 'echec' }); return ev; }
      }
    }
    if (c.consigne === 'prudent' && debout(c).length && c.heros.some((h) => !h.mort && h.pv < h.max * 0.3)) { c.fin = 'retraite'; ev.push({ t: 'retraite' }); }
    return ev;
  }
  if (a.tombe) { // à terre : le temps presse
    if (!c.mission.mortel) return avancer(c);
    a.terre--;
    if (a.terre > 0) { ev.push({ t: 'agonie', h: a.id, reste: a.terre }); return ev; }
    a.mort = true; ev.push({ t: 'mort', h: a.id });
    if (c.heros.every((h) => h.mort)) { c.fin = 'aneanti'; ev.push({ t: 'aneanti' }); }
    return ev;
  }
  if (a.venin > 0) { a.venin--; const d = Math.min(a.pv - 1, 3); if (d > 0) { a.pv -= d; ev.push({ t: 'poison', h: a.id, d, pv: a.pv }); } }
  if (a.toile > 0) { a.toile--; ev.push({ t: 'debat', h: a.id }); return ev; }
  const allie = c.heros.find((h) => h.tombe && !h.mort);
  if (allie && (a.metier === 'soigneur' || alea(c) < DIFFICULTE.secours)) {
    allie.tombe = false; allie.pv = Math.ceil(allie.max * (a.metier === 'soigneur' ? 0.35 : 0.2));
    ev.push({ t: 'releve', h: allie.id, par: a.id, pv: allie.pv });
    return ev;
  }
  if (a.metier === 'soigneur') {
    const b = vivants.reduce((x, y) => (y.pv / y.max < x.pv / x.max ? y : x));
    if (b.pv < b.max * 0.55 && alea(c) < 0.55) {
      const s = Math.round((6 + a.niv * 2) * (a.arme?.type === 'baton' && !a.arme.casse ? MAGIE.soinBaton : 1)); b.pv = Math.min(b.max, b.pv + s);
      ev.push({ t: 'soin', de: a.id, h: b.id, s, pv: b.pv });
      return ev;
    }
  }
  const cibles = c.monstres.filter((m) => m.pv > 0), m = cibles.reduce((x, y) => (y.pv < x.pv ? y : x));
  const arme = a.arme && !a.arme.casse ? a.atk : 0;
  let d = (a.base + arme) * (0.8 + alea(c) * 0.4) * cons.force * (a.bravoure ? 1.2 : 1) * (a.passifs.includes('chasseur') && MONSTRES[m.k].gobelin ? 1.3 : 1)
    * (a.passifs.includes('bourreau') && MONSTRES[m.k].unique ? 1.2 : 1) * (a.serment === m.k ? 1.3 : 1) * (arme && MONSTRES[m.k].mortvivant ? metalDe(a.arme).pur || 1 : 1);
  const rune = arme ? a.arme.rune : null;
  if (arme && a.mana > 0 && a.arme.type === 'baton') { if (a.peur > 0) { d *= 0.5; a.peur--; } lancerSort(c, ev, a, m, d); user(a, 'arme', ev); return ev; }
  if (rune && MONSTRES[m.k].craint === rune) d *= 1.2;
  const crit = alea(c) < 0.09;
  if (crit) d *= 1.8;
  if (a.peur > 0) { d *= 0.5; a.peur--; }
  d = Math.max(1, Math.round(d - m.def));
  m.pv = Math.max(0, m.pv - d);
  if (arme && a.arme.type === 'hache') m.plaie = 2;
  ev.push({ t: 'frappe', de: a.id, sur: c.monstres.indexOf(m), d, crit, pv: m.pv, rune });
  user(a, 'arme', ev);
  if (m.pv <= 0) abattre(c, ev, m, a, rune === 'lumiere' || (arme && a.arme.metal === 'argent'));
  if (rune) {
    const ok = m.pv > 0 && MONSTRES[m.k].resiste !== rune;
    if (rune === 'feu' && ok) { m.feu = { n: 3, d: d * 0.14, de: a.id }; m.plaie = 2; }
    else if (rune === 'poison' && ok) m.poison = { n: 6, d: d * 0.1, de: a.id };
    else if (rune === 'glace' && ok) { m.jauge -= 18; if (!m.gel) ev.push({ t: 'gel', m: c.monstres.indexOf(m) }); m.gel = true; }
    else if (rune === 'foudre' && alea(c) < 0.45) { const autre = c.monstres.find((x) => x !== m && x.pv > 0) || m; subir(c, ev, autre, d * 0.55, 'foudre', a.id); }
    else if (rune === 'lumiere') soigner(ev, faible(debout(c)), d * 0.14, rune);
    else if (rune === 'tenebres' && MONSTRES[m.k].resiste !== rune && a.pv < a.max) { const s = Math.min(a.max - a.pv, Math.ceil(d * 0.18)); a.pv += s; ev.push({ t: 'vol', h: a.id, s, pv: a.pv }); }
  }
  return ev;
}
function user(h, quoi, ev) {
  const p = h[quoi];
  if (!p || p.casse) return;
  p.etat = Math.max(0, p.etat - p.usure * (quoi === 'arme' ? 1 : quoi === 'armure' ? 0.8 : 1.2));
  if (p.etat <= 0) { p.casse = true; ev.push({ t: 'brise', h: h.id, quoi, nom: p.nom }); }
}

// Essaie la mission à blanc pour annoncer honnêtement le danger.
export function estimer(e, m, ids, consigne, essais = 60) {
  let ok = 0, mort = 0; const etages = [];
  for (let i = 0; i < essais; i++) {
    const c = creerCombat(e, m, ids, consigne, 7919 * (i + 1) + e.jour * 31);
    derouler(c); etages.push(c.salle + (c.fin === 'victoire' ? 1 : 0));
    if (c.fin === 'victoire') ok++;
    if (c.heros.some((h) => h.mort)) mort++;
  }
  return { succes: ok / essais, mort: mort / essais, etage: etages.sort((a, b) => a - b)[essais >> 1] };
}

// Range du métal dans la réserve ; ce qui ne tient pas reste sur place.
function ranger(e, k, n) { const pl = DENREES[k].place, x = Math.max(0, Math.min(n, (placesMax(e) - placesPrises(e) + Math.ceil(e[k] / pl)) * pl - e[k])); e[k] += x; return x; }
export function partir(e, missionId, ids, consigne) {
  const m = mission(e, missionId);
  const non = !m || e.expedition ? 'Impossible.' : empechement(e, m, ids);
  if (non) return non;
  e.expedition = creerCombat(e, m, ids, consigne, Math.floor(alea(e) * 2 ** 31));
  return null;
}

// Fin de l'expédition : butin, expérience, livres, morts. Puis la nuit passe.
export function terminer(e) {
  const c = e.expedition;
  if (!c?.fin) return null;
  const m = c.mission, gagne = c.fin === 'victoire', survivants = c.heros.filter((x) => !x.mort);
  const b = { fin: c.fin, mission: m.nom, or: 0, rep: 0, fer: 0, acier: 0, argent: 0, mithril: 0, tresors: [], lignes: [], morts: [], niveaux: [], retrouve: [], conseil: null, unique: null };
  e.stats.missions++;
  for (const k of c.tues) plus(e.bestiaire, k);
  if (gagne) {
    const part = survivants.some((h) => h.passifs.includes('flair')) ? 1.5 : 1, chance = survivants.some((h) => h.trait === 'chanceux') ? 1.25 : 1;
    const G = m.sansfin && c.butin;
    b.or = Math.round((G ? G.or : entre(e, m.or)) * part * chance * (G ? 1 : CONSIGNES[c.consigne].or * (1 + (c.chefs || 0) * DIFFICULTE.chef.or)));
    b.chefs = G ? 0 : c.chefs || 0; if (m.mortel && !m.unique && !m.sansfin && MISSIONS[m.id]) (e.menaces ||= {})[m.id] = [Math.min(DIFFICULTE.menace.max, menace(e, m.id) + 1), e.jour];
    b.rep = m.rep + (G ? G.rep : 0);
    for (const k of Object.keys(METAUX)) if (m[k]) b[k] = ranger(e, k, entre(e, m[k]));
    const recevoir = (q, n) => { if (METAUX[q]) { b[q] += ranger(e, q, n); return; } const x = b.tresors.find((y) => y[0] === q); plus(e.tresor, q, n); if (x) x[1] += n; else b.tresors.push([q, n]); };
    if (G) { for (const [k, n] of G.tresors) recevoir(k, n); b.etage = c.salle + 1; if (b.etage > (e.gouffre?.record || 0)) { b.record = true; e.gouffre = { record: b.etage, jour: e.jour, par: survivants.map((h) => h.nom) }; } }
    else for (const [k, min, max, ch] of m.tresor || []) if (alea(e) < ch * chance) for (let n = entre(e, [min, max]); n > 0; n--) recevoir(HASARDS[k] ? choix(e, HASARDS[k]) : k, 1);
    if (m.unique) { e.vaincus[m.unique] = { jour: e.jour, par: survivants.map((h) => h.nom) }; b.unique = m.unique; }
    if (m.unique === 'mere') { const p = creerPiece(e, { ...LEGENDE, par: 'ton grand-père' }); Object.assign(p, { legende: true, garde: true, rune: 'feu', gemme: 'diamant' }); p.livre.lignes.push([e.jour, 'Retrouvée sous Brasenoire, encore tiède.']); b.legende = p.nom; }
    if (m.id.startsWith('retrouver:')) {
      const q = e.perdus.find((x) => x.id === Number(m.id.slice(10)));
      for (const i of q.pieces) { const p = pieceDe(e, i); p.perdue = false; p.livre.lignes.push([e.jour, `Retrouvée ${m.lieu} par ${survivants.map((h) => h.nom).join(' et ')}.`.replace('Retrouvée', p.type === 'bouclier' ? 'Retrouvé' : 'Retrouvée')]); b.retrouve.push(nomPiece(p)); }
      e.perdus.splice(e.perdus.indexOf(q), 1);
    }
  }
  if (c.fin === 'retraite' && m.sansfin && c.butin) { b.or = Math.round(c.butin.or / 2); b.etage = c.salle + 1; } // en fuyant, on perd le reste en route
  e.or += b.or; e.rep += b.rep;

  const laisses = [], nomsMorts = [];
  for (const u of c.heros) {
    const h = e.heros.find((x) => x.id === u.id), L = h.livre, noms = c.heros.filter((x) => x !== u).map((x) => x.nom);
    L.missions++;
    for (const [k, n] of Object.entries(u.tues)) plus(L.tues, k, n);
    for (const n of noms) if (!L.compagnons.includes(n)) L.compagnons.push(n);
    for (const quoi of ['arme', 'bouclier', 'armure']) {
      const p = u[quoi] && pieceDe(e, u[quoi].id);
      if (!p) continue;
      p.etat = Math.round(u[quoi].etat);
      if (!L.armes.some((x) => x.id === p.id)) L.armes.push({ id: p.id, nom: nomPiece(p) });
      if (!p.livre.porteurs.some((x) => x.id === h.id)) p.livre.porteurs.push({ id: h.id, nom: h.nom });
      const avant = eveil(p);
      if (quoi === 'arme') for (const [k, n] of Object.entries(u.tues)) {
        plus(p.livre.tues, k, n);
        if (MONSTRES[k].unique) p.livre.lignes.push([e.jour, `Abat ${MONSTRES[k].le} dans les mains de ${h.nom}.`]);
      }
      const ap = eveil(p); if (ap > avant) { const n = (masculin(p) ? EVEIL.nomsM : EVEIL.noms)[ap]; p.livre.lignes.push([e.jour, `S’éveille : ${masculin(p) ? 'le' : 'la'} voilà ${n}. On ${masculin(p) ? 'le' : 'la'} surnomme « ${titrePiece(p)} ».`]); (b.eveils ||= []).push([nomPiece(p), n, titrePiece(p)]); }
    }
    for (const k of Object.keys(u.tues)) if (MONSTRES[k].unique) L.lignes.push([e.jour, `Porte le coup fatal à ${MONSTRES[k].le}.`]);
    h.courage = false; h.bravoure = false;
    if (u.mort) {
      h.pv = 0; h.mort = { jour: e.jour, lieu: m.lieu, par: MONSTRES[u.par].le, avec: noms }; h.epitaphe = ''; h.bougie = 0;
      L.lignes.push([e.jour, `Tombe ${m.lieu}, ${h.f ? 'vaincue' : 'vaincu'} par ${MONSTRES[u.par].le}.`]);
      b.morts.push(h.nom); nomsMorts.push(h.nom);
      const eleve = h.eleve && e.heros.find((x) => x.id === h.eleve), mentor = h.mentor && e.heros.find((x) => x.id === h.mentor);
      if (eleve) { eleve.mentor = null; eleve.serment = u.par; eleve.livre.lignes.push([e.jour, `Perd ${h.nom}, qui lui avait tout appris, et jure de l’honorer. Frappera plus fort ${MONSTRES[u.par].le}.`.replace('plus fort ', 'plus fort contre ')]); b.lignes.push(`${eleve.nom} jure de venger ${h.nom}.`); }
      if (mentor) { mentor.eleve = null; mentor.livre.lignes.push([e.jour, `Perd ${h.nom}, son élève.`]); }
      for (const quoi of ['arme', 'bouclier', 'armure']) {
        const p = h[quoi] && pieceDe(e, h[quoi]);
        if (p) { p.porteur = null; p.livre.lignes.push([e.jour, `${h.nom} tombe en ${p.type === 'bouclier' ? 'le' : 'la'} portant.`]); if (!survivants.length) { p.perdue = true; laisses.push(p.id); } }
      }
      e.heros.splice(e.heros.indexOf(h), 1); e.morts.push(h);
      continue;
    }
    h.pv = Math.max(1, Math.round(u.tombe ? h.pv * 0.15 : u.pv / u.max * pvMax(h)));
    if (u.chutes) { L.blessures++; h.pv = Math.min(h.pv, Math.round(pvMax(h) * 0.5)); if (m.mortel) h.repos = DIFFICULTE.convalescence; }
    if (gagne) {
      L.reussites++; if (!m.plafond || h.niv < m.plafond) h.xp += (m.xp + (m.sansfin ? Math.floor(c.salle / GOUFFRE.palier) : 0)) * (h.mentor && c.heros.some((x) => x.id === h.mentor && !x.mort) ? 2 : 1);
      L.lignes.push([e.jour, `Réussit « ${m.nom} »${noms.length ? ` avec ${noms.join(' et ')}` : ''}.`]);
      while (h.niv < NIVEAUX.length && h.xp >= NIVEAUX[h.niv].xp) {
        h.niv++; h.pv += PV_NIVEAU; b.niveaux.push([h.nom, h.niv]);
        L.lignes.push([e.jour, `Atteint le niveau ${h.niv} : ${nomNiveau(h)}.`]);
        const men = h.niv >= 3 && h.mentor && e.heros.find((x) => x.id === h.mentor);
        offrirTalent(e, h, men ? men.passifs : []);
        if (men) { men.eleve = null; h.mentor = null; L.lignes.push([e.jour, `Termine son apprentissage auprès de ${men.nom}.`]); men.livre.lignes.push([e.jour, `${h.nom} n’a plus rien à apprendre de ses leçons.`]); b.lignes.push(`${h.nom} vole maintenant de ses propres ailes.`); }
        if (h.niv === 5) { const k = Object.entries(L.tues).filter(([x]) => TITRES[x]).sort((x, y) => y[1] - x[1])[0]; h.titre = k ? TITRES[k[0]] : 'Main de la Braise'; L.lignes.push([e.jour, `On l’appelle désormais « ${h.titre} ».`]); }
      }
    } else L.lignes.push([e.jour, `Revient ${h.f ? 'battue' : 'battu'} de « ${m.nom} ».`]);
  }
  if (laisses.length) e.perdus.push({ id: e.prochain++, mission: m.id.startsWith('retrouver:') ? Object.keys(MISSIONS).find((k) => MISSIONS[k].lieu === m.lieu) : m.id, pieces: laisses, noms: nomsMorts.join(' et ') });

  // Le conseil : dire au joueur quoi forger ou servir la prochaine fois.
  const u = c.heros;
  const casse = u.map((h) => (h.arme?.casse ? h.arme.nom : h.bouclier?.casse ? h.bouclier.nom : null)).find(Boolean);
  const nu = u.find((h) => !h.arme), sans = u.find((h) => !h.bouclier), peur = u.find((h) => h.eutPeur);
  if (casse) b.conseil = `« ${casse} » s’est brisé en plein combat. Pense à réparer, ou à forger plus solide.`;
  else if (nu) b.conseil = `${nu.nom} se battait à mains nues.`;
  else if (!gagne && peur) b.conseil = `${peur.nom} a été ${peur.f ? 'paralysée' : 'paralysé'} par la peur. Une chope ou un festin l’en protégerait.`;
  else if (!gagne && sans) b.conseil = `${sans.nom} n’avait aucun bouclier pour encaisser les coups.`;
  else if (!gagne) b.conseil = 'Un meilleur acier, un compagnon ou un festin feraient la différence.';
  const partis = u.map((h) => h.id);
  e.expedition = null; e.bilan = b;
  passerNuit(e, partis);
  return b;
}

export function passerNuit(e, partis = []) {
  e.jour++; e.forgees = 0; e.ouverte = false; e.clients = [];
  for (const h of e.heros) if (h.repos > 0) h.repos--;
  for (const h of e.heros) h.pv = Math.min(pvMax(h), h.pv + Math.ceil(pvMax(h) * (partis.includes(h.id) ? 0.15 : 0.3) * (h.trait === 'gourmand' ? 1.5 : 1)));
  e.rumeur = e.rumeurDemain; e.rumeurDemain = Math.floor(alea(e) * RUMEURS.length);
  e.affluence = e.affluenceDemain; e.presage = e.presageDemain;
  const poids = Object.fromEntries(Object.entries(AFFLUENCES).map(([k, a]) => [k, a.poids]));
  e.affluenceDemain = pondere(e, poids); e.presageDemain = alea(e) < PRESAGE_JUSTE ? e.affluenceDemain : pondere(e, poids);
  e.nouvelles = []; e.offre = null;
  const V = exposees(e);
  if (V.length) {
    e.rep += Math.round(prestigeTotal(e) / VITRINE.parRep);
    if (alea(e) < VITRINE.chance) { const p = choix(e, V); e.offre = { id: p.id, nom: choix(e, VITRINE.noms), prix: Math.round(valeur(e, p) * (VITRINE.offre[0] + alea(e) * (VITRINE.offre[1] - VITRINE.offre[0]))) }; e.nouvelles.push(`${e.offre.nom} veut acheter ${nomPiece(p)}, dans ta vitrine.`); }
  }
  for (const a of e.apprentis) {
    if (!a.type || e[a.metal] < OBJETS[a.type].fer) { if (a.type) e.nouvelles.push(`${a.nom} n’avait plus assez de métal pour travailler.`); continue; }
    if (placesPrises(e) >= placesMax(e)) { e.nouvelles.push(`${a.nom} n’a rien pu ranger : la réserve est pleine.`); continue; }
    e[a.metal] -= OBJETS[a.type].fer; a.faites++;
    const p = creerPiece(e, { type: a.type, style: 'solide', metal: a.metal, qualite: 1, pommeau: a.id % 6, ...e.marque[a.type], par: a.nom }); e.nouvelles.push(`${a.nom} a forgé ${OBJETS[p.type].le} ${metalDe(p).de}.`);
  }
  for (const c of e.commandes) if (c.prise && c.limite < e.jour) { e.rep = Math.max(0, e.rep - COMMANDES.repPerte); e.nouvelles.push(`${c.client} attendait sa commande : elle est annulée, ta réputation en souffre.`); }
  e.commandes = e.commandes.filter((c) => c.prise && c.limite >= e.jour);
  if (e.rep >= COMMANDES.rep && e.commandes.length < COMMANDES.max && alea(e) < COMMANDES.chance) { const c = nouvelleCommande(e); e.commandes.push(c); e.nouvelles.push(`${c.client} propose une commande.`); }
  if (placesMax(e) - placesPrises(e) <= 2) e.nouvelles.push('La réserve est presque pleine : vends, refonds ou agrandis-la, sinon plus de métal ni de forge.');
  const n = () => { const x = alea(e); return e.rep >= 450 && x < 0.1 ? 4 : e.rep >= 150 && x < 0.15 ? 3 : e.rep >= 30 && x < 0.3 ? 2 : 1; };
  e.candidats = [];
  const premier = creerHeros(e, 1); e.candidats.push(premier); const autre = creerHeros(e, n()); offrirTalent(e, autre); e.candidats.push(autre);
  // Coup de pouce du voisin : on ne reste jamais bloqué.
  e.aide = null;
  if (e.fer < 3 && e.or < DENREES.fer.prix && !aVendre(e).length) { e.fer += 6; e.aide = 'Le vieux voisin a laissé 6 lingots de fer devant ta porte. « Rallume-moi ce feu ! »'; }
}

// Ce que le jeu conseille de faire maintenant.
export function conseil(e) {
  if (e.aide && e.forgees === 0) return e.aide;
  if (!e.ouverte && !aVendre(e).length && e.forgees === 0) return ['forge', 'Ton étal est vide : forge une pièce.', 'forger'];
  if (!e.ouverte && ['foule', 'marche'].includes(e.presage) && !peutForger(e, 'epee')) return ['forge', 'On attend du monde : garnis bien l’étal.', 'forger'];
  if (!e.ouverte) return ['boutique', 'Des clients attendent : ouvre la boutique.', 'comptoir'];
  if (e.clients.length) return ['boutique', 'Un client est au comptoir.', 'comptoir'];
  if (!e.heros.length) return ['taverne', 'Recrute quelqu’un à la taverne.', 'recruter'];
  if (e.commandes.some((c) => c.prise ? livrables(e, c).length : true)) return ['boutique', 'Une commande t’attend.', 'commandes'];
  if (e.offre) return ['boutique', 'Un collectionneur admire ta vitrine.', 'vitrine'];
  if (e.heros.some((h) => h.choixPassif)) return ['taverne', 'Quelqu’un peut apprendre un talent.', 'guilde'];
  if (e.heros.some((h) => !h.arme) && enReserve(e).some((p) => OBJETS[p.type].emplacement === 'arme')) return ['taverne', 'Quelqu’un n’a pas d’arme.', 'guilde'];
  return ['missions', 'La nuit tombe : une mission, ou au lit ?'];
}
