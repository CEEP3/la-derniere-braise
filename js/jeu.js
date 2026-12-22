// L'application : écrans, commandes, sauvegarde. Les règles sont dans moteur.js.
import * as M from './moteur.js';
import { RARES, RARES_PAR_PIECE, GEMMES, RUNES, PRIX_RUNE, TRESORS, MONTURES, TEINTES_MONTURE, montureDe, teinteDe, FORMES, GARNITURES, NOMS_PIECES, AFFLUENCES, FORGERON, METAUX, APPRENTIS, EMBLEMES, COULEURS_GUILDE, NIVEAU_MENTOR, OBJETS, QUALITES, STYLES, POMMEAUX, OUTILS, DENREES, PRIX, CLIENTS, RUMEURS, METIERS, TRAITS, PASSIFS, NIVEAUX, CELLIER,
  APPARENCE, NOMS_COIFFURE, MONSTRES, CONSIGNES } from './donnees.js';
import * as D from './dessin.js';
import { forgeAuDoigt } from './forge.js';
import { jouerExpedition } from './combat.js';
import * as Son from './son.js';

const $ = (s) => document.querySelector(s);
const CLE = 'la-derniere-braise';
const esc = (s) => String(s).replace(/[&<>"']/g, (k) => `&#${k.charCodeAt(0)};`);
let e = null, lieu = 'forge', enJeu = false, occupe = false;
let choixForge = { type: 'epee', style: 'solide', metal: 'fer' }, equipe = [], consigne = 'equilibre', missionVue = null, parole = null, marchandise = null, jumelle = null;
const reglages = lire(`${CLE}:reglages`) || { sons: 0.8, musique: 0.5 };

// --- Sauvegarde ---
function lire(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
function ecrire(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
let averti = false;
function sauver() { if (e && !ecrire(CLE, e) && !averti) { averti = true; bulle('Attention : ce navigateur ne garde pas la partie.'); } }

// --- Petits outils d'affichage ---
let minBulle; function bulle(t) { const b = $('#bulle'); b.textContent = t; b.classList.add('vu'); clearTimeout(minBulle); minBulle = setTimeout(() => b.classList.remove('vu'), 2400); }
const I = {
  or: '<circle cx="12" cy="12" r="9" fill="#e6b13e" stroke="#7d5518" stroke-width="2"/><path d="M12 7v10M9 9.5h5a1.8 1.8 0 010 3.6h-4" stroke="#7d5518" stroke-width="1.7" fill="none"/>',
  rep: '<path d="M12 2l3 6.5 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21l1.400-7L2 9.300l7-.8z" fill="#ff8c4a"/>',
  acier: '<path d="M3 17l4-9h10l4 9z" fill="#7fa4d6" stroke="#33496b" stroke-width="2"/><path d="M8 10h7" stroke="#dcecff" stroke-width="1.600"/>',
  fer: '<path d="M3 17l4-9h10l4 9z" fill="#a9b0b5" stroke="#4d5358" stroke-width="2"/>',
  forge: '<path d="M2 8h17v3l-5 2v3l3 3H7l3-3v-3C6 13 3 11 2 8z" fill="currentColor"/>',
  boutique: '<path d="M3 4h18l1 6H2zM4 12h16v9H4z" fill="currentColor"/><path d="M9 14h6v7H9z" fill="#150c0d"/>',
  taverne: '<path d="M5 5h11v16H5z" fill="currentColor"/><path d="M16 9h4v8h-4" fill="none" stroke="currentColor" stroke-width="2.500"/><path d="M4 3h13v4H4z" fill="currentColor"/>',
  missions: '<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z" fill="currentColor"/><path d="M7 15l3-4 3 2 4-5" stroke="#150c0d" stroke-width="2" fill="none"/>',
};
const ic = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const im = (src, l, h = l) => `<img src="${src}" width="${l}" height="${h}" alt="">`;
const barre = (v, m, cl = '') => `<div class="barre ${cl}"><i style="width:${Math.max(0, Math.min(100, v / m * 100))}%"></i></div>`;
const acc = (h, m, f) => (h.f ? f : m);
const nomDe = (o, h) => (h.f && o.nomF) || o.nom;
const masc = (p) => p.type === 'bouclier';
const styleDe = (p) => (masc(p) && STYLES[p.style].nomM) || STYLES[p.style].nom;
const puissance = (p) => (p.type === 'armure' ? `+${M.vieEnPlus(p)} vie en mission` : masc(p) ? `Protège de ${M.defense(p).toFixed(1).replace('.', ',')}` : `Force ${Math.round(M.attaque(p))}`);
const qual = (p) => `<span style="color:${QUALITES[p.qualite].couleur}">${M.nomQualite(p)}</span>${p.metal && p.metal !== 'fer' ? ` ${M.metalDe(p).de}` : ''}${p.rune ? ` <span style="color:${RUNES[p.rune].coul}">${RUNES[p.rune].de}</span>` : ''}`;
const nomComplet = (h) => `${esc(h.nom)}${h.titre ? `, <i>${esc(h.titre)}</i>` : ''}`;
const verrou = (x) => (M.ouvert(e, x) ? '' : `<br><span class="petit">${x.annonce}</span>`);
// En français, pas de retour à la ligne avant « : ; ! ? ».
const fr = (s) => s.replace(/ ([:;!?»%])(?=[\s<.,)]|$)/g, '\u00a0$1').replace(/« /g, '«\u00a0');
function ouvrir(html, fermable = true) { $('#fenetre').innerHTML = fr(html) + (fermable ? '<button class="b s large" data-a="fermer">Fermer</button>' : ''); $('#voile').hidden = false; $('#voile').dataset.fermable = fermable ? 1 : ''; $('#fenetre').scrollTop = 0; }
function fermer() { $('#voile').hidden = true; $('#fenetre').innerHTML = ''; }

// --- Le cadre ---
function rendre() {
  if (!e) return;
  $('#haut').innerHTML = `<span class="jour">Jour ${e.jour}</span><span class="res" title="Or">${ic('or')}${e.or}</span><span class="res" title="Réputation">${ic('rep')}${e.rep}</span><span class="res" title="Fer">${ic('fer')}${e.fer}</span>${M.ouvert(e, METAUX.acier) ? `<span class="res" title="Acier">${ic('acier')}${e.acier}</span>` : ''}<button class="lien" data-a="reglages" aria-label="Réglages" style="padding:0 4px;text-decoration:none;font-size:20px">☰</button>`;
  const c = M.conseil(e);
  $('#conseil').innerHTML = typeof c === 'string' ? esc(c) : esc(c[1]); $('#conseil').dataset.a = 'aller'; $('#conseil').dataset.v = typeof c === 'string' ? 'forge' : c[0];
  $('#bas').innerHTML = [['forge', 'Forge'], ['boutique', 'Boutique'], ['taverne', 'Taverne'], ['missions', 'Missions']].map(([k, n]) =>
    `<button data-a="aller" data-v="${k}" ${k === lieu ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>${n}${c[0] === k && k !== lieu ? '<i class="pt"></i>' : ''}</button>`).join('');
  const p = $('#panneau'), y = p.scrollTop;
  p.innerHTML = fr({ forge: vueForge, boutique: vueBoutique, taverne: vueTaverne, missions: vueMissions }[lieu]());
  p.scrollTop = y;
}
const reserve = () => `<div class="c"><div class="l"><div class="g"><b>Réserve</b> <span class="petit">${M.placesPrises(e)} places prises sur ${M.placesMax(e)}</span>${barre(M.placesPrises(e), M.placesMax(e), 'or')}</div></div>
  <div class="grille deux" style="margin-top:10px">${Object.entries(DENREES).filter(([, d]) => M.ouvert(e, d)).map(([k, d]) => `<button class="choix" data-a="acheter" data-v="${k}" ${e.or < d.prix ? 'disabled' : ''}><b>${d.nom} : ${e[k]}</b>+${d.lot} pour ${d.prix} or</button>`).join('')}</div></div>`;

// --- Forge ---
function vueForge() {
  const reste = M.piecesParJour(e) - e.forgees, non = M.peutForger(e, choixForge.type, choixForge.metal);
  const l = e.pieces.filter((p) => !p.perdue).sort((a, b) => b.id - a.id);
  return `${e.nouvelles.length ? `<div class="c nouvelles"><b class="dore">Ce matin</b>${e.nouvelles.map((n) => `<div>${esc(n)}</div>`).join('')}</div>` : ''}${etal()}<h2>Que forge-t-on ?</h2><div class="grille deux">${Object.entries(OBJETS).map(([k, o]) => `<button class="choix" data-a="type" data-v="${k}" aria-pressed="${choixForge.type === k}" ${M.ouvert(e, o) ? '' : 'disabled'}>${im(D.imagePiece({ type: k, style: 'solide', qualite: 1, metal: choixForge.metal, pommeau: 0, etat: 100 }), 62)}<b>${o.nom}</b>${M.coutMetal(k, choixForge.metal)} ${M.baseDe(choixForge.metal)}${RARES[choixForge.metal] ? ` + ${RARES_PAR_PIECE} rares` : ''}${verrou(o)}</button>`).join('')}</div>
  <div class="grille deux" style="margin-top:8px">${Object.entries(METAUX).map(([k, x]) => `<button class="choix" data-a="metal" data-v="${k}" aria-pressed="${choixForge.metal === k}" ${M.ouvert(e, x) ? '' : 'disabled'}><b>${ic(k)} ${x.nom}</b>${verrou(x)}</button>`).join('')}</div>${vueRares()}
  <div class="grille" style="margin-top:8px">${Object.entries(STYLES).map(([k, s]) => `<button class="choix" data-a="style" data-v="${k}" aria-pressed="${choixForge.style === k}"><b>${(choixForge.type === 'bouclier' && s.nomM) || s.nom}</b></button>`).join('')}</div>
  <p class="petit centre" style="margin:7px 0 0">${styleDe(choixForge)} : ${STYLES[choixForge.style].effet}.</p>
  <button class="b large" data-a="forger" ${non ? 'disabled' : ''}>${non || `Forger (encore ${reste} aujourd’hui)`}</button>
  <h2>Mes pièces</h2>${l.length ? l.map(cartePiece).join('') : '<p class="vide">Le râtelier est vide. Le feu n’attend que toi.</p>'}
  ${vueCoffre()}${vueForgeron()}${vueApprentis()}<h2>Mes outils</h2>${Object.entries(OUTILS).map(([k, o]) => { const p = M.prixOutil(e, k); return `<div class="c l"><div class="g"><b>${o.nom}</b> <span class="petit">niveau ${e.outils[k] + 1}</span><div class="petit">${o.effet}</div></div>${p === null ? '<span class="et">Au maximum</span>' : `<button class="b p" data-a="outil" data-v="${k}" ${e.or < p ? 'disabled' : ''}>${p} or</button>`}</div>`; }).join('')}
  <h2>La réserve</h2>${reserve()}`;
}
function vueRares() {
  const l = Object.entries(RARES).filter(([k]) => e.tresor[k] !== undefined);
  if (!l.length) return '<p class="petit centre" style="margin:7px 0 0">Tes compagnons peuvent rapporter de quêtes des matériaux bien plus rares.</p>';
  const x = RARES[choixForge.metal];
  return `<div class="grille" style="margin-top:8px">${l.map(([k, y]) => `<button class="choix" data-a="metal" data-v="${k}" aria-pressed="${choixForge.metal === k}" ${(e.tresor[k] || 0) < RARES_PAR_PIECE ? 'disabled' : ''}>${im(D.imageTresor(k), 38)}<b>${y.nom}</b>${e.tresor[k]} en coffre</button>`).join('')}</div>${x ? `<p class="petit centre" style="margin:7px 0 0">${x.nom} : ${x.effet}, force ×${String(x.force).replace('.', ',')}.</p>` : ''}`;
}
function vueCoffre() {
  const l = Object.entries(e.tresor).filter(([, n]) => n > 0);
  return `<h2>Le coffre aux trésors</h2>${l.length ? `<div class="grille deux">${l.map(([k, n]) => `<div class="c l" style="margin:0">${im(D.imageTresor(k), 38)}<div class="g"><b>${TRESORS[k].nom}</b><div class="petit">×${n}</div></div></div>`).join('')}</div><p class="petit" style="margin:7px 2px 0">Gemmes et essences se posent sur une pièce avec « Personnaliser ».</p>` : '<p class="petit" style="margin:0 2px">Vide pour l’instant. Chaque mission annonce ce qu’elle peut rapporter.</p>'}`;
}
const butin = (m, taille = 30) => (m.tresor ? m.tresor.map(([k, , , ch]) => `<span class="et">${im(D.imageTresor(k), taille)} ${TRESORS[k].nom}${ch < 0.5 ? ' (rare)' : ''}</span>`).join('') : '');
const presage = () => `<b class="dore">Aujourd’hui, on annonce</b> ${AFFLUENCES[e.presage].presage}`;
function etal() {
  if (e.ouverte) return '';
  const n = M.aVendre(e).length;
  return `<div class="c">${presage()}<div class="petit">${n ? `${n} pièce${n > 1 ? 's' : ''} en vente à l’étal` : 'Rien à vendre pour l’instant'}, environ ${M.palier(e).clients} clients un jour ordinaire. Ce qui n’est pas vendu reste en stock.</div></div>`;
}
function vueForgeron() {
  const f = e.forgeron, F = FORGERON;
  if (f) return `<h2>Mon forgeron</h2><div class="c"><div class="l">${im(D.imageHeros(f), 60, 64)}<div class="g"><div class="nom">${esc(f.nom)}</div><div class="petit">${f.actif ? `Refait chaque pièce que tu forges : même métal, un peu moins belle, ${F.solde} or l’une` : 'Au repos'}<br>${f.faites} pièce${f.faites > 1 ? 's' : ''} depuis son arrivée</div></div></div><button class="b s p large" data-a="forgeron">${f.actif ? 'Le mettre au repos' : 'Le remettre à l’enclume'}</button></div>`;
  return `<h2>Mon forgeron</h2>${e.rep >= F.rep ? `<button class="b large" style="margin-top:0" data-a="embaucher-forgeron" ${e.or < F.prix ? 'disabled' : ''}>Embaucher un forgeron pour ${F.prix} or</button><p class="petit" style="margin:6px 2px 0">Il refait chaque pièce que tu forges : deux fois plus de marchandises, mais aussi deux fois plus de métal.</p>` : `<p class="petit" style="margin:0 2px">Un forgeron se présentera à ${F.rep} de réputation. Il forgera avec toi : deux fois plus de pièces chaque matin.</p>`}`;
}
function vueApprentis() {
  const max = M.apprentisMax(e), p = M.prixApprenti(e);
  return `<h2>Mes apprentis</h2>${e.apprentis.map((a) => `<div class="c"><div class="l">${im(D.imageHeros(a), 60, 64)}<div class="g"><div class="nom">${esc(a.nom)}</div><div class="petit">${a.type ? `Forge ${OBJETS[a.type].le} ${METAUX[a.metal].de} chaque nuit` : 'Attend que tu lui confies un modèle'}<br>${a.faites} pièce${a.faites > 1 ? 's' : ''} depuis son arrivée</div></div></div><div class="grille quatre" style="margin-top:8px">${Object.entries(OBJETS).map(([k, o]) => `<button class="choix" data-a="modele" data-v="${a.id}:${k}:${a.metal}" aria-pressed="${a.type === k}" ${M.maitrise(e, k) ? '' : 'disabled'}>${im(D.imagePiece({ type: k, style: 'solide', qualite: 1, metal: a.metal, pommeau: a.id % 6, etat: 100 }), 40)}${o.nom}</button>`).join('')}</div><div class="rang">${M.ouvert(e, METAUX.acier) ? `<button class="b s p" data-a="modele" data-v="${a.id}:${a.type || ''}:${a.metal === 'fer' ? 'acier' : 'fer'}">Travaille ${METAUX[a.metal].de}</button>` : ''}${a.type ? `<button class="b s p" data-a="modele" data-v="${a.id}::${a.metal}">Mettre au repos</button>` : ''}</div></div>`).join('')}
  ${e.apprentis.length < max ? `<button class="b large" style="margin-top:0" data-a="embaucher" ${e.or < p ? 'disabled' : ''}>Prendre un apprenti pour ${p} or</button>` : ''}<p class="petit" style="margin:6px 2px 0">${e.apprentis.length ? `Un apprenti refait un modèle dès que tu en as réussi ${APPRENTIS.maitrise} belles pièces.` : max ? 'Un apprenti forge chaque nuit une pièce correcte, avec ton métal.' : `Un apprenti se présentera à ${APPRENTIS.rep[0]} de réputation.`}</p>`;
}
function cartePiece(p) {
  const h = p.porteur && e.heros.find((x) => x.id === p.porteur);
  return `<button class="c l" style="width:100%;text-align:left" data-a="piece" data-v="${p.id}">${im(D.imagePiece(p), 50)}<div class="g"><div class="nom">${esc(M.nomPiece(p))}</div><div class="petit">${OBJETS[p.type].nom} ${qual(p)}, ${puissance(p).toLowerCase()}${h ? `, porté${masc(p) ? '' : 'e'} par ${esc(h.nom)}` : p.garde ? ', mis de côté' : ''}</div>${barre(p.etat, 100, 'usure')}</div></button>`;
}
async function forger() {
  if (occupe || M.peutForger(e, choixForge.type, choixForge.metal)) return;
  occupe = true;
  const pl = $('#plein'); pl.innerHTML = '<div class="cadre"><canvas></canvas></div>'; pl.hidden = false;
  const r = await forgeAuDoigt(pl.querySelector('canvas'), { ...choixForge, outils: e.outils });
  const p = M.forger(e, { ...choixForge, score: r.score, pommeau: Math.floor(Math.random() * 6), ...e.marque[choixForge.type] }), d = M.seconder(e, p); jumelle = d?.piece?.id || null; if (M.peutForger(e, choixForge.type, choixForge.metal)?.startsWith('Il faut')) choixForge.metal = 'fer';
  sauver(); pl.hidden = true; pl.innerHTML = ''; occupe = false; Son.jouer(p.qualite >= 2 ? 'gagne' : 'soin');
  finition(p, r.notes, d); rendre();
}
const effetRune = (p) => (OBJETS[p.type].emplacement === 'arme' ? RUNES[p.rune].effet : 'chaque coup reçu blesse aussi l’attaquant');
function finition(p, notes, double) {
  const pc = (n) => `${Math.round(n * 100)} %`, G = GARNITURES[p.type], actuel = (k, i) => `aria-pressed="${(p[k] || 0) === i}"`;
  const orne = (k, i) => `data-a="orner" data-v="${p.id}:${k}:${i}" ${actuel(k, i)}`, couleurs = (k, l, t) => `<div class="pastilles">${l.map((x, i) => `<button style="background:${x}" ${orne(k, i)} aria-label="${t} ${i + 1}"></button>`).join('')}</div>`;
  ouvrir(`<div class="centre apercu"><canvas id="apercu" data-id="${p.id}" width="396" height="396"></canvas></div><div class="centre"><h2>${OBJETS[p.type].nom} ${qual(p)}</h2><p class="petit">${notes ? `Chauffe ${pc(notes.chauffe)}, marteau ${pc(notes.marteau)}, trempe ${pc(notes.trempe)}<br>` : ''}${puissance(p)}, vaut environ ${M.valeur(e, p)} or</p>${double ? `<p class="petit ${double.piece ? 'vert' : 'rouge'}">${double.piece ? `${esc(e.forgeron.nom)} en a forgé une seconde, ${qual(double.piece)}.` : `${esc(e.forgeron.nom)} n’a pas pu suivre : ${double.raison.toLowerCase()}`}</p>` : ''}</div>
  <h3>Son nom</h3><input type="text" id="nom-piece" maxlength="24" placeholder="Aube-Rouge, Mordante…" value="${esc(p.nom)}" autocomplete="off"><button class="lien" data-a="idee" data-v="${p.id}">Une idée de nom</button>
  <h3>Forme</h3><div class="grille quatre">${FORMES[p.type].map((n, i) => `<button class="choix" ${orne('forme', i)}>${im(D.imagePiece({ ...p, forme: i }), 46)}${n}</button>`).join('')}</div>
  <h3>Couleur</h3>${couleurs('pommeau', POMMEAUX, 'Couleur')}
  <h3>${G.nom}</h3>${G.choix[0][0] === '#' ? couleurs('garniture', G.choix, G.nom) : `<div class="pastilles mots">${G.choix.map((n, i) => `<button ${orne('garniture', i)}>${n}</button>`).join('')}</div>`}
  <h3>${MONTURES[p.type].nom}</h3><div class="grille">${MONTURES[p.type].choix.map((n, i) => `<button class="choix" data-a="orner" data-v="${p.id}:monture:${i}" aria-pressed="${montureDe(p) === i}">${im(D.imagePiece({ ...p, monture: i }), 46)}${n}</button>`).join('')}</div>
  <div class="pastilles" style="margin-top:9px">${TEINTES_MONTURE.map((x, i) => `<button style="background:${x}" data-a="orner" data-v="${p.id}:teinte:${i}" aria-pressed="${teinteDe(p) === i}" aria-label="Teinte ${i + 1}"></button>`).join('')}</div>
  <p class="petit">Ces choix deviennent ta marque : tes prochaines pièces du même genre la porteront.</p>
  <h3>Rune d’enchantement</h3><div class="grille">${Object.entries(RUNES).map(([k, x]) => { const n = e.tresor[k] || 0; return `<button class="choix" data-a="enchanter" data-v="${p.id}:${k}" aria-pressed="${p.rune === k}" ${p.rune === k || (n && e.or >= PRIX_RUNE) ? '' : 'disabled'}>${im(D.imageTresor(k), 40)}<b style="color:${x.coul}">${x.nom}</b>${n} essence${n > 1 ? 's' : ''}</button>`; }).join('')}</div>
  <p class="petit">${p.rune ? `<b style="color:${RUNES[p.rune].coul}">Rune ${RUNES[p.rune].de}</b> : ${effetRune(p)}. En graver une autre efface celle-ci.` : `Graver coûte 1 essence et ${PRIX_RUNE} or. ${p.type === 'epee' || p.type === 'hache' ? 'Feu : brûle. Foudre : frappe un second ennemi. Poison : ronge. Glace : ralentit. Ténèbres : vole de la vie.' : 'Chaque coup reçu blesse aussi l’attaquant.'}`}</p>
  <h3>Gemme</h3>${Object.keys(GEMMES).some((k) => e.tresor[k] || p.gemme === k) ? `<div class="grille"><button class="choix" data-a="sertir" data-v="${p.id}:" aria-pressed="${!p.gemme}"><b>Sans</b></button>${Object.entries(GEMMES).filter(([k]) => e.tresor[k] || p.gemme === k).map(([k, x]) => `<button class="choix" data-a="sertir" data-v="${p.id}:${k}" aria-pressed="${p.gemme === k}">${im(D.imageTresor(k), 40)}<b>${x.nom}</b>${x.effet}</button>`).join('')}</div><p class="petit">Une gemme retirée retourne au coffre.</p>` : '<p class="petit">La grotte aux cristaux en regorge, dit-on. Elle s’ouvre après Vieux-Croc.</p>'}
  <button class="b large" data-a="finir" data-v="${p.id}">C’est fini</button>`, false);
}
function fichePiece(p) {
  const h = p.porteur && e.heros.find((x) => x.id === p.porteur), cr = M.coutReparation(p), L = p.livre;
  ouvrir(`<div class="centre"><canvas id="apercu" data-id="${p.id}" width="396" height="396" style="width:132px;height:132px"></canvas><h2>${esc(M.nomPiece(p))}</h2><p class="petit">${OBJETS[p.type].nom} ${qual(p)}, style ${styleDe(p).toLowerCase()}<br>${puissance(p)}, état ${p.etat} %, vaut environ ${M.valeur(e, p)} or${RARES[p.metal] ? `<br>${RARES[p.metal].nom} : ${RARES[p.metal].effet}` : ''}${p.rune ? `<br><b style="color:${RUNES[p.rune].coul}">Rune ${RUNES[p.rune].de}</b> : ${effetRune(p)}` : ''}${p.gemme ? `<br><b>${GEMMES[p.gemme].nom}</b> : ${GEMMES[p.gemme].effet}` : ''}</p></div>
  <div class="rang">${p.perdue ? '' : `<button class="b s p" data-a="renommer" data-v="${p.id}">Personnaliser</button><button class="b p" data-a="reparer" data-v="${p.id}" ${!cr || e.fer < cr ? 'disabled' : ''}>${cr ? `Réparer (${cr} fer)` : 'En parfait état'}</button>${h ? '' : `<button class="b s p" data-a="garde" data-v="${p.id}">${p.garde ? 'Remettre en vente' : 'Mettre de côté'}</button><button class="b s p" data-a="refondre" data-v="${p.id}">Refondre</button>`}`}</div>
  <h3>Le livre ${masc(p) ? 'du bouclier' : p.type === 'armure' ? 'de l’armure' : 'de l’arme'}</h3><ul class="livre"><li><b>Jour ${L.jour}</b><span>${masc(p) ? 'Forgé' : 'Forgée'} ${p.par ? `par ${esc(p.par)}, apprenti de la maison` : 'de ta main'}.</span></li>${L.lignes.map(([j, t]) => `<li><b>Jour ${j}</b><span>${esc(t)}</span></li>`).join('')}</ul>
  ${L.porteurs.length ? `<h3>${masc(p) ? 'Porté' : 'Portée'} par</h3><div class="rang">${L.porteurs.map((x) => `<button class="b s p" data-a="heros" data-v="${x.id}">${esc((trouver(x.id) || x).nom)}</button>`).join('')}</div>` : ''}
  ${OBJETS[p.type].emplacement !== 'arme' ? '' : tableau(L.tues, 'Monstres vaincus')}`);
}
const tableau = (t, titre) => (Object.keys(t).length ? `<h3>${titre}</h3><div class="rang">${Object.entries(t).map(([k, n]) => `<span class="et">${im(D.imageMonstre(k), 34)} ${MONSTRES[k].nom} ×${n}</span>`).join('')}</div>` : '');
const trouver = (id) => e.heros.find((h) => h.id === id) || e.morts.find((h) => h.id === id);

// --- Boutique ---
function vueBoutique() {
  const p = M.palier(e), s = M.palierSuivant(e), c = e.clients[0], v = M.aVendre(e);
  const tete = `<div class="c"><h3>${p.nom}</h3><div class="petit">Environ ${p.clients} clients par jour${s ? `, « ${s.nom} » à ${s.rep} de réputation` : ''}</div>${s ? barre(e.rep - p.rep, s.rep - p.rep, 'or') : ''}<div style="margin-top:8px">${RUMEURS[e.rumeur].objet ? `<b class="dore">Aujourd’hui :</b> ${RUMEURS[e.rumeur].texte} (+30 %)` : ''}<div class="petit">On dit que demain… ${RUMEURS[e.rumeurDemain].texte} On annonce ${AFFLUENCES[e.presageDemain].presage}</div></div></div>`;
  let milieu;
  if (!e.ouverte) milieu = `<div class="c">${presage()}<div class="petit">${v.length} pièce${v.length > 1 ? 's' : ''} à l’étal. Une fois ouverte, la boutique sert tous les clients du jour.</div></div><button class="b large" style="margin:0 0 9px" data-a="ouvrir">Ouvrir la boutique</button>${v.length ? '' : '<p class="petit centre">Ton étal est vide : forge d’abord de quoi vendre.</p>'}`;
  else if (!c) milieu = `<div class="c centre"><p class="dit">La boutique est fermée pour ce soir.</p><p class="petit">${e.comptoir.ventes} vente${e.comptoir.ventes > 1 ? 's' : ''}, ${e.comptoir.or} or gagné${e.comptoir.or > 1 ? 's' : ''}.${e.comptoir.repartis ? ` ${e.comptoir.repartis > 1 ? `${e.comptoir.repartis} clients sont repartis` : 'Un client est reparti'} les mains vides.` : ''}${v.length ? ` ${v.length > 1 ? `${v.length} pièces restent` : 'Une pièce reste'} en stock pour demain.` : ''}</p>${parole ? `<p class="petit">${esc(parole)}</p>` : ''}</div>`;
  else {
    const sel = v.find((x) => x.id === marchandise);
    milieu = `<div class="c"><b>${CLIENTS[c.type].nom}</b> <span class="petit">cherche ${OBJETS[c.objet].le}${e.clients.length > 1 ? `, encore ${e.clients.length - 1} derrière` : ''}</span><p class="dit" style="margin-top:6px">« ${esc(parole || c.dit)} »</p>
    ${c.contre ? `<div class="rang"><button class="b" data-a="accepter">Accepter ${c.contre.prix} or</button><button class="b s" data-a="refuser">Refuser</button></div>`
    : `${sel ? `<div class="grille">${Object.entries(PRIX).map(([k, x]) => `<button class="choix" data-a="proposer" data-v="${k}"><b class="dore">${Math.max(1, Math.round(M.valeur(e, sel) * x.mult))} or</b>${x.nom}</button>`).join('')}</div>` : `<p class="petit">${v.length ? 'Touche une pièce ci-dessous pour la proposer.' : 'Tu n’as plus rien à vendre.'}</p>`}
    <button class="lien" data-a="renvoyer">Désolé, revenez demain</button>${v.length ? '' : `<button class="b s large" data-a="fermer-boutique">Plus rien à vendre : fermer la boutique</button>`}`}</div>
    ${c.contre ? '' : `<div class="grille">${[...v].sort((a, b) => (b.type === c.objet) - (a.type === c.objet)).map((x) => `<button class="choix" data-a="marchandise" data-v="${x.id}" aria-pressed="${x.id === marchandise}">${im(D.imagePiece(x), 48)}<b>${esc(M.nomPiece(x))}</b>${M.valeur(e, x)} or</button>`).join('')}</div>`}`;
  }
  return `${milieu}<div style="height:10px"></div>${vueCommandes()}${tete}<h2>La réserve</h2>${reserve()}`;
}
function vueCommandes() {
  if (!e.commandes.length) return '';
  return `<h2>Les commandes</h2>${e.commandes.map((c) => { const l = M.livrables(e, c), j = c.limite - e.jour; return `<div class="c parchemin"><div class="l">${im(D.imagePiece({ type: c.type, style: 'solide', qualite: c.qmin, metal: c.metal, pommeau: 1, etat: 100 }), 56)}<div class="g"><b>${esc(c.client)}</b><div>${c.nombre} × ${OBJETS[c.type].nom.toLowerCase()} ${METAUX[c.metal].de}, au moins ${c.type === 'bouclier' ? QUALITES[c.qmin].nomM : QUALITES[c.qmin].nom}</div><div class="petit">${c.prise ? `${c.livrees} sur ${c.nombre}, ${j > 0 ? `encore ${j} jour${j > 1 ? 's' : ''}` : 'dernier jour !'}` : `À livrer en ${c.duree} jours`}, paie ${c.prix} or</div></div></div>
  ${c.prise ? (l.length ? `<div class="grille" style="margin-top:8px">${l.map((p) => `<button class="choix" data-a="livrer" data-v="${c.id}:${p.id}">${im(D.imagePiece(p), 42)}<b>${esc(M.nomPiece(p))}</b>Livrer</button>`).join('')}</div>` : '<p class="petit" style="margin:8px 0 0">Rien en réserve qui convienne pour l’instant.</p>') : `<div class="rang"><button class="b" data-a="commande" data-v="${c.id}">Accepter</button><button class="b s" data-a="commande-non" data-v="${c.id}">Refuser</button></div>`}</div>`; }).join('')}`;
}
function vente(r) {
  marchandise = null;
  if (!r) return;
  if (r.res === 'oui') { Son.jouer('or'); bulle(`Vendu ${r.prix} or !`); parole = null; }
  else if (r.res === 'marchande') { parole = `Hmm… Je vous en donne ${r.prix} pièces, pas une de plus.`; }
  else { Son.jouer('non'); if (r.res === 'parti') { bulle(r.raison); parole = null; } else parole = r.raison; }
  sauver(); rendre();
}

// --- Taverne ---
const etiquettes = (h) => `<span class="et">${nomDe(TRAITS[h.trait], h)}</span>${h.passifs.map((k) => `<span class="et dore">${PASSIFS[k].nom}</span>`).join('')}${h.eleve ? '<span class="et">Mentor</span>' : ''}${h.mentor ? '<span class="et">Élève</span>' : ''}${h.bravoure ? '<span class="et vert">Bravoure</span>' : h.courage ? '<span class="et vert">Courage</span>' : ''}${M.blesse(h) && !h.mort ? `<span class="et rouge">${acc(h, 'Blessé', 'Blessée')}</span>` : ''}`;
function vueTaverne() {
  const c = CELLIER, plein = e.heros.length >= M.tailleGuilde(e);
  return `<button class="c l" style="width:100%;text-align:left" data-a="guilde">${im(D.imageBanniere(e.guilde), 44, 54)}<div class="g"><h3>${esc(e.guilde.nom)}</h3><div class="petit">${e.heros.length} aventurier${e.heros.length > 1 ? 's' : ''} sur ${M.tailleGuilde(e)}. Toucher pour changer la bannière</div></div></button>${e.heros.length ? e.heros.map((h) => `<button class="c l" style="width:100%;text-align:left" data-a="heros" data-v="${h.id}">${im(D.imageHeros(h), 60, 64)}<div class="g"><div class="nom">${nomComplet(h)}</div><div class="petit">${nomDe(METIERS[h.metier], h)}, niveau ${h.niv}, ${h.pv}/${M.pvMax(h)} vie</div>${barre(h.pv, M.pvMax(h))}${etiquettes(h)}${h.choixPassif ? '<span class="et dore">Talent à choisir !</span>' : ''}${h.arme ? '' : '<span class="et rouge">Sans arme</span>'}</div></button>`).join('') : '<p class="vide">Personne n’a encore rejoint ta guilde.</p>'}
  <h2>Au comptoir ce soir</h2>${e.candidats.map((h) => { const p = M.prixRecrue(e, h); return `<div class="c"><div class="l">${im(D.imageHeros(h), 60, 64)}<div class="g"><div class="nom">${esc(h.nom)}</div><div class="petit">${nomDe(METIERS[h.metier], h)} de niveau ${h.niv} : ${METIERS[h.metier].effet}</div><div class="petit">${nomDe(TRAITS[h.trait], h)} : ${(h.f && TRAITS[h.trait].effetF) || TRAITS[h.trait].effet}</div></div></div><button class="b large" data-a="recruter" data-v="${h.id}" ${plein || e.or < p ? 'disabled' : ''}>${plein ? 'Toutes les chambres sont prises' : p ? `Recruter pour ${p} or` : 'Recruter contre une bonne arme'}</button></div>`; }).join('') || '<p class="vide">Le comptoir est désert. D’autres voyageurs passeront demain.</p>'}
  <h2>Le cellier</h2><div class="c"><b>${e.vivres} vivres, ${e.boissons} boissons</b><div class="petit">Repas et chopes se servent depuis la fiche d’un héros.</div><div class="rang"><button class="b s p" data-a="acheter" data-v="vivres" ${e.or < DENREES.vivres.prix ? 'disabled' : ''}>+4 vivres, ${DENREES.vivres.prix} or</button><button class="b s p" data-a="acheter" data-v="boissons" ${e.or < DENREES.boissons.prix ? 'disabled' : ''}>+4 boissons, ${DENREES.boissons.prix} or</button></div>
  <button class="b large" data-a="servir" data-v="festin:0" ${e.vivres < c.festin.vivres || e.boissons < c.festin.boissons || !e.heros.length ? 'disabled' : ''}>Festin (${c.festin.vivres} vivres, ${c.festin.boissons} boissons)</button><p class="petit" style="margin:6px 0 0">Le festin ${c.festin.effet}.</p></div>
  <div class="rang"><button class="b s" data-a="crypte">La crypte (${e.morts.length})</button><button class="b s" data-a="bestiaire">Le bestiaire</button></div>`;
}
function ficheHeros(h) {
  const L = h.livre, mort = h.mort, niv = NIVEAUX[h.niv];
  const eq = (q, n) => { const p = h[q] && M.pieceDe(e, h[q]); return `<button class="c l" style="width:100%;text-align:left" data-a="equiper" data-v="${h.id}:${q}">${p ? im(D.imagePiece(p), 46) : ''}<div class="g"><div class="nom">${p ? esc(M.nomPiece(p)) : `Aucun${q === 'bouclier' ? '' : 'e'} ${n}`}</div><div class="petit">${p ? `${puissance(p)}, état ${p.etat} %` : 'Toucher pour en donner'}</div></div></button>`; };
  ouvrir(`<div class="centre">${im(D.imageHeros(h, mort), 108, 115)}<h2>${esc(h.nom)}</h2>${h.titre ? `<div class="dore"><i>${esc(h.titre)}</i></div>` : ''}${h.devise ? `<p class="dit">« ${esc(h.devise)} »</p>` : ''}<p class="petit" style="margin:0">${nomDe(METIERS[h.metier], h)}, niveau ${h.niv} (${M.nomNiveau(h)})<br>${nomDe(TRAITS[h.trait], h)} : ${(h.f && TRAITS[h.trait].effetF) || TRAITS[h.trait].effet}${h.passifs.map((k) => `<br><b class="dore">${PASSIFS[k].nom}</b> : ${PASSIFS[k].effet}`).join('')}${h.serment ? `<br><b class="rouge">Serment</b> : +30 % de force contre ${MONSTRES[h.serment].le}` : ''}</p></div>
  ${mort ? `<p class="dit centre rouge" style="margin-top:10px">${acc(h, 'Tombé', 'Tombée')} le jour ${mort.jour} ${mort.lieu}, face à ${mort.par}.</p>
    <h3>Épitaphe</h3><textarea id="epitaphe" rows="2" maxlength="120" placeholder="Quelques mots pour ne pas oublier…">${esc(h.epitaphe)}</textarea><div class="rang"><button class="b s" data-a="epitaphe" data-v="${h.id}">Graver</button><button class="b" data-a="bougie" data-v="${h.id}" ${h.bougie ? 'disabled' : ''}>${h.bougie ? 'Une bougie brûle' : 'Allumer une bougie'}</button></div>`
  : `<div class="c" style="margin-top:12px">Vie ${h.pv}/${M.pvMax(h)}${barre(h.pv, M.pvMax(h))}<div style="margin-top:8px">${niv ? `Encore ${niv.xp - h.xp} réussite${niv.xp - h.xp > 1 ? 's' : ''} avant le niveau ${h.niv + 1}${barre(h.xp - NIVEAUX[h.niv - 1].xp, niv.xp - NIVEAUX[h.niv - 1].xp, 'or')}` : 'Niveau maximum : une légende vivante'}</div></div>
    ${vueMentor(h)}
    ${h.choixPassif ? `<h3 class="dore">Quel talent apprendre ?</h3><div class="grille deux">${h.choixPassif.map((k) => `<button class="choix" data-a="passif" data-v="${h.id}:${k}"><b>${PASSIFS[k].nom}</b>${PASSIFS[k].effet}</button>`).join('')}</div>` : ''}
    <h3>Équipement</h3>${eq('arme', 'arme')}${eq('bouclier', 'bouclier')}${M.ouvert(e, OBJETS.armure) ? eq('armure', 'armure') : ''}
    <div class="rang"><button class="b s p" data-a="servir" data-v="repas:${h.id}">Repas (${h.trait === 'gourmand' ? 4 : 2} vivres)</button><button class="b s p" data-a="servir" data-v="chope:${h.id}">Chope (1 boisson)</button><button class="b s p" data-a="apparence" data-v="${h.id}">Personnaliser</button></div>`}
  <h3>Son livre</h3><p class="petit" style="margin:0 0 6px">${L.missions} mission${L.missions > 1 ? 's' : ''}, ${L.reussites} réussie${L.reussites > 1 ? 's' : ''}, ${L.blessures} blessure${L.blessures > 1 ? 's' : ''} grave${L.blessures > 1 ? 's' : ''}${L.compagnons.length ? `<br>Compagnons : ${esc(L.compagnons.join(', '))}` : ''}</p>
  <ul class="livre">${L.lignes.map(([j, t]) => `<li><b>Jour ${j}</b><span>${esc(t)}</span></li>`).join('')}</ul>${tableau(L.tues, 'Monstres vaincus')}
  ${L.armes.length ? `<h3>Pièces portées</h3><div class="rang">${L.armes.map((x) => { const p = M.pieceDe(e, x.id); return p ? `<button class="b s p" data-a="piece" data-v="${p.id}">${esc(M.nomPiece(p))}</button>` : `<span class="et">${esc(x.nom)}, plus en ta possession</span>`; }).join('')}</div>` : ''}`);
}
function vueMentor(h) {
  const m = h.mentor && trouver(h.mentor), x = h.eleve && trouver(h.eleve), l = M.elevesPossibles(e, h);
  if (m) return `<div class="c l">${im(D.imageHeros(m), 48, 51)}<div class="g"><b>Élève de ${esc(m.nom)}</b><div class="petit">Ensemble en mission, ${esc(h.nom)} apprend deux fois plus vite, et son mentor peut le sauver une fois.</div></div></div>`.replace('peut le sauver', h.f ? 'peut la sauver' : 'peut le sauver');
  if (x) return `<div class="c l">${im(D.imageHeros(x), 48, 51)}<div class="g"><b>Mentor de ${esc(x.nom)}</b><div class="petit">Faites-les partir ensemble. L’apprentissage se termine au niveau 3.</div></div></div>`;
  if (h.niv < NIVEAU_MENTOR) return '';
  return `<h3>Prendre un élève</h3>${l.length ? `<div class="grille deux">${l.map((y) => `<button class="choix" data-a="eleve" data-v="${h.id}:${y.id}">${im(D.imageHeros(y), 48, 51)}<b>${esc(y.nom)}</b>niveau ${y.niv}</button>`).join('')}</div>` : '<p class="petit">Il faut une recrue de niveau 1 ou 2 dans la guilde.</p>'}`;
}
function guilde() {
  const g = e.guilde;
  ouvrir(`<div class="centre">${im(D.imageBanniere(g), 110, 136)}</div><h3>Nom de la guilde</h3><input type="text" id="nom-guilde" maxlength="28" value="${esc(g.nom)}" autocomplete="off"><h3>Emblème</h3><div class="grille">${EMBLEMES.map((k, i) => `<button class="choix" data-a="banniere" data-v="embleme:${i}" aria-pressed="${g.embleme === i}" aria-label="Emblème ${i + 1}">${im(D.imageEmbleme(i), 40)}</button>`).join('')}</div><h3>Couleur</h3><div class="pastilles">${COULEURS_GUILDE.map((c, i) => `<button style="background:${c}" data-a="banniere" data-v="couleur:${i}" aria-pressed="${g.couleur === i}" aria-label="Couleur ${i + 1}"></button>`).join('')}</div><button class="b large" data-a="guilde-finie">Hisser la bannière</button>`, false);
}
function choixPiece(h, q) {
  const l = M.enReserve(e).filter((p) => OBJETS[p.type].emplacement === q).sort((a, b) => b.qualite - a.qualite || b.etat - a.etat), a = h[q];
  ouvrir(`<h2>Pour ${esc(h.nom)}</h2>${l.length ? l.map((p) => `<button class="c l" style="width:100%;text-align:left" data-a="donner" data-v="${h.id}:${q}:${p.id}">${im(D.imagePiece(p), 48)}<div class="g"><div class="nom">${esc(M.nomPiece(p))}</div><div class="petit">${qual(p)}, ${puissance(p).toLowerCase()}, état ${p.etat} %, vaut ${M.valeur(e, p)} or</div></div></button>`).join('') : `<p class="vide">Rien en réserve. Il faut forger ${q === 'arme' ? 'une épée ou une hache' : q === 'armure' ? 'une armure' : 'un bouclier'}.</p>`}${a ? `<button class="b s large" data-a="donner" data-v="${h.id}:${q}:0">Reprendre ${esc(M.nomPiece(M.pieceDe(e, a)))}</button>` : ''}<button class="b s large" data-a="heros" data-v="${h.id}">Retour</button>`, false);
}
function apparence(h) {
  const past = (k, t) => `<h3>${t}</h3><div class="pastilles">${APPARENCE[k].map((c, i) => `<button style="background:${c}" data-a="look" data-v="${h.id}:${k}:${i}" aria-pressed="${h.app[k] === i}" aria-label="${t} ${i + 1}"></button>`).join('')}</div>`;
  ouvrir(`<div class="centre">${im(D.imageHeros(h), 120, 128)}</div><h3>Nom</h3><input type="text" id="nom-heros" maxlength="18" value="${esc(h.nom)}" autocomplete="off"><h3>Devise</h3><input type="text" id="devise" maxlength="40" placeholder="Jamais sans mon bouclier…" value="${esc(h.devise)}" autocomplete="off">
  ${past('peau', 'Peau')}<h3>Coiffure</h3><div class="pastilles mots">${APPARENCE.coiffure.map((c, i) => `<button data-a="look" data-v="${h.id}:coiffure:${i}" aria-pressed="${h.app.coiffure === i}">${NOMS_COIFFURE[c]}</button>`).join('')}</div>${past('cheveux', 'Couleur des cheveux')}
  <h3>Barbe</h3><div class="pastilles mots">${['Sans', 'Avec'].map((c, i) => `<button data-a="look" data-v="${h.id}:barbe:${i}" aria-pressed="${h.app.barbe === i}">${c}</button>`).join('')}</div>${past('tenue', 'Tenue')}
  <h3>On dit</h3><div class="pastilles mots">${['il', 'elle'].map((c, i) => `<button data-a="look" data-v="${h.id}:f:${i}" aria-pressed="${Number(h.f) === i}">${c}</button>`).join('')}</div><button class="b large" data-a="look-fini" data-v="${h.id}">C’est parfait</button>`, false);
}
function crypte() {
  ouvrir(`<h2>La crypte</h2><p class="petit">Sous la taverne reposent celles et ceux qui ne sont pas revenus. Touche une tombe pour rouvrir son livre.</p>${e.morts.length ? `<div class="tombes">${[...e.morts].reverse().map((h) => `<button data-a="heros" data-v="${h.id}">${im(D.imageTombe(h), 96, 116)}<b>${esc(h.nom)}</b><br><span class="petit">niveau ${h.niv}, jour ${h.mort.jour}</span></button>`).join('')}</div>` : '<p class="vide">Aucune tombe pour l’instant. Prends soin de ta guilde.</p>'}`);
}
function bestiaire() {
  const l = (u) => Object.entries(MONSTRES).filter(([, m]) => !!m.unique === u).map(([k, m]) => { const n = e.bestiaire[k], v = e.vaincus[k]; return `<div class="c l">${im(D.imageMonstre(k, !n && !u), 60)}<div class="g"><b>${n || u ? m.nom : 'Inconnu'}</b>${n ? ` <span class="petit">vaincu ${n} fois</span>` : ''}<div class="petit">${n || u ? m.desc : 'Tes héros ne l’ont pas encore vaincu.'}${m.pouvoir ? `<br><span class="rouge">${m.pouvoir}</span>` : ''}${n && m.craint ? `<br><span style="color:${RUNES[m.craint].coul}">Craint ${{ feu: 'le feu', foudre: 'la foudre', poison: 'le poison', glace: 'la glace', tenebres: 'les ténèbres' }[m.craint]}.</span>` : ''}${n && m.peur && !u ? '<br><span class="rouge">Fait peur.</span>' : ''}${v ? `<br><span class="dore">Abattu le jour ${v.jour} par ${esc(v.par.join(' et '))}.</span>` : ''}</div></div></div>`; }).join('');
  ouvrir(`<h2>Le bestiaire</h2><h3>Monstres uniques</h3>${l(true)}<h3>Monstres communs</h3>${l(false)}`);
}

// --- Missions ---
function vueMissions() {
  return `<h2>Le tableau des missions</h2><p class="petit" style="margin:0 2px 8px">Une seule expédition par nuit. Partir ou dormir termine la journée${e.clients.length || !e.ouverte ? ', et les clients qui attendent s’en iront' : ''}.</p>${M.missions(e).map((m) => { const bloque = m.niveau && !e.heros.some((h) => h.niv >= m.niveau), l = [...new Set(m.salles.flat())];
    return `<button class="c l" style="width:100%;text-align:left${m.unique ? ';border-color:var(--braise)' : ''}" data-a="mission" data-v="${m.id}">${im(D.imageMonstre(l.at(-1)), 60)}<div class="g"><div class="nom">${esc(m.nom)}</div><div class="petit">${esc(m.texte)}</div>${m.unique ? '<span class="et dore">Boss</span>' : ''}${m.niveau ? `<span class="et ${bloque ? 'rouge' : 'vert'}">Niveau ${m.niveau} exigé</span>` : ''}<span class="et">${m.or[0]} à ${m.or[1]} or</span><span class="et">+${m.rep} réputation</span>${m.mortel ? '<span class="et rouge">Mortel</span>' : '<span class="et vert">Sans danger de mort</span>'}${butin(m, 22)}</div></button>`; }).join('')}
  <button class="b s large" data-a="dormir">Aller dormir sans mission</button>${e.vaincus.gorm ? '<p class="vide">La route du Nord est libre. Au-delà du col, une crypte et son roi sans nom attendent le prochain chapitre.</p>' : ''}`;
}
function preparer(id) {
  const m = M.mission(e, id); if (!m) return fermer();
  missionVue = id; equipe = equipe.filter((i) => e.heros.some((h) => h.id === i && !M.blesse(h)));
  const non = M.empechement(e, m, equipe);
  let avis = '';
  if (equipe.length) {
    const s = M.estimer(e, m, equipe, consigne), ch = s.succes > 0.9 ? ['Très bonnes chances', 'vert'] : s.succes > 0.65 ? ['Bonnes chances', 'vert'] : s.succes > 0.35 ? ['Issue incertaine', 'dore'] : s.succes > 0.1 ? ['Peu de chances', 'rouge'] : ['Quasi impossible', 'rouge'];
    const mo = !m.mortel ? 'Personne ne peut y mourir.' : s.mort < 0.02 ? 'Risque de mort très faible.' : s.mort < 0.15 ? 'Quelqu’un pourrait ne pas revenir.' : s.mort < 0.5 ? 'Fort risque de mort définitive.' : 'C’est une mort presque certaine.';
    avis = `<div class="c"><b class="${ch[1]}">${ch[0]}</b><div class="${s.mort >= 0.02 ? 'rouge' : 'petit'}">${mo}</div></div>`;
  }
  const peur = m.salles.flat().some((k) => MONSTRES[k].peur) || m.sombre;
  ouvrir(`<h2>${esc(m.nom)}</h2><p class="petit" style="margin:0 0 8px">${esc(m.texte)}</p><div class="rang" style="margin:0">${[...new Set(m.salles.flat())].map((k) => `<span class="et centre">${im(D.imageMonstre(k), 48)}${MONSTRES[k].nom}</span>`).join('')}</div>${m.tresor ? `<h3>Peut rapporter</h3><div class="rang" style="margin:0">${butin(m)}</div>` : ''}${peur ? '<p class="petit rouge" style="margin:8px 0 0">Un lieu ou des monstres qui font peur : une chope ou un festin aiderait.</p>' : ''}
  <h3>Qui part ? <span class="petit">${M.tailleEquipe(e)} au maximum</span></h3>${e.heros.length ? `<div class="grille deux">${e.heros.map((h) => `<button class="choix" data-a="membre" data-v="${h.id}" aria-pressed="${equipe.includes(h.id)}" ${M.blesse(h) ? 'disabled' : ''}>${im(D.imageHeros(h), 60, 64)}<b>${esc(h.nom)}</b>niveau ${h.niv}, ${h.pv}/${M.pvMax(h)} vie${h.mentor && trouver(h.mentor) ? `<br>élève de ${esc(trouver(h.mentor).nom)}` : ''}${M.blesse(h) ? `<br><span class="rouge">${acc(h, 'Trop blessé', 'Trop blessée')}</span>` : h.arme ? '' : '<br><span class="rouge">Sans arme</span>'}</button>`).join('')}</div>` : '<p class="vide">Recrute d’abord quelqu’un à la taverne.</p>'}
  <h3>Consigne</h3><div class="grille">${Object.entries(CONSIGNES).map(([k, x]) => `<button class="choix" data-a="consigne" data-v="${k}" aria-pressed="${consigne === k}"><b>${x.nom}</b></button>`).join('')}</div><p class="petit centre" style="margin:6px 0 10px">${CONSIGNES[consigne].effet}.</p>
  ${avis}<button class="b large" data-a="partir" ${non ? 'disabled' : ''}>${non || 'Partir en expédition'}</button>`);
}
async function expedition() {
  if (occupe) return; occupe = true; fermer(); sauver();
  await jouerExpedition($('#plein'), e, sauver);
  const b = M.terminer(e); parole = null; sauver(); occupe = false; bilan(b); lieu = 'forge'; rendre(); $('#panneau').scrollTop = 0;
}
function bilan(b) {
  const T = { victoire: 'Mission réussie', retraite: 'Repli', echec: 'Repoussés', aneanti: 'Personne n’est revenu' };
  if (b.niveaux.length) Son.jouer('niveau');
  ouvrir(`<h2>${T[b.fin]}</h2><p class="petit" style="margin:0 0 10px">${esc(b.mission)}</p>
  ${b.morts.map((n) => `<div class="c rouge"><b>${esc(n)} est mort au combat.</b><div class="petit">Son livre repose désormais dans la crypte.</div></div>`.replace(' est mort au combat', e.morts.find((h) => h.nom === n)?.f ? ' est morte au combat' : ' est mort au combat')).join('')}
  ${b.fin === 'victoire' ? `<div class="c">+${b.or} or${b.fer ? `, +${b.fer} fer` : ''}${b.acier ? `, +${b.acier} acier` : ''}, +${b.rep} réputation</div>` : ''}${b.tresors?.length ? `<div class="c dore"><b>Trésors rapportés</b><div class="rang" style="margin-top:7px">${b.tresors.map(([k, n]) => `<span class="et">${im(D.imageTresor(k), 34)} ${TRESORS[k].nom} ×${n}</span>`).join('')}</div></div>` : ''}
  ${b.unique ? `<div class="c dore"><b>${MONSTRES[b.unique].nom} est vaincu !</b><div class="petit">${{ grumbar: 'Et sous son trône, l’enclume de ton grand-père. Chapitre 2 : tu sais maintenant forger l’acier, et trois héros peuvent partir ensemble.', croc: 'Son crâne orne la cheminée de la taverne. Avec son cuir, tu peux forger des armures. Et le chemin de la mine est libre.', soie: 'Les toiles du marais tombent une à une. On peut de nouveau atteindre le vieux pont, où Gorm attend.', gorm: 'Le pont est libre, et ton nom voyage vers le Nord avec les marchands. Fin du deuxième chapitre. Mais au-dessus des crêtes, une ombre ailée s’est réveillée.', dragon: 'Cendrefeu ne brûlera plus rien. Ses écailles feront les plus belles pièces de ta vie.' }[b.unique]}</div></div>` : ''}
  ${b.niveaux.map(([n, v]) => `<div class="c vert"><b>${esc(n)} passe au niveau ${v} !</b>${v === 3 || v === 5 ? '<div class="petit">Un talent l’attend à la taverne.</div>' : v === 4 ? '<div class="petit">Peut maintenant prendre un élève.</div>' : ''}</div>`).join('')}
  ${b.lignes.map((n) => `<p class="dit">${esc(n)}</p>`).join('')}
  ${b.retrouve.map((n) => `<div class="c dore"><b>${esc(n)}</b> revient à la forge.</div>`).join('')}
  ${b.conseil ? `<p class="dit">${esc(b.conseil)}</p>` : ''}<button class="b large" data-a="matin">Jour ${e.jour}, rallumer le feu</button>`, false);
}

// --- Accueil et réglages ---
function accueil() {
  enJeu = false; const p = $('#plein'), v = M.verifierPartie(lire(CLE));
  p.innerHTML = `<div class="cadre"><canvas></canvas><div id="accueil"><h1>La Dernière Braise</h1>${v ? `<button class="b" data-a="continuer">Continuer (jour ${lire(CLE).jour})</button>` : ''}<button class="b ${v ? 's' : ''}" data-a="nouvelle">Nouvelle partie</button></div></div>`; p.hidden = false;
  const k = p.querySelector('canvas'), c = k.getContext('2d'); let av = 0;
  (function image(ms) {
    if (!k.isConnected) return; requestAnimationFrame(image); if (ms - av < 32) return; av = ms;
    const r = k.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (k.width !== Math.round(r.width * d)) { k.width = Math.round(r.width * d); k.height = Math.round(r.height * d); }
    const s = k.width / 360, H = k.height / s, t = ms / 1000, y = H * 0.68; c.setTransform(s, 0, 0, s, 0, 0);
    D.decorDonjon(c, 360, H, 'foret', t, y); D.lueur(c, 180, y - 10, 230, '255,130,50', 0.62 + Math.sin(t * 8) * 0.05);
    D.dessinerHeros(c, { id: 1, niv: 4, metier: 'guerrier', app: { peau: 1, cheveux: 4, coiffure: 2, tenue: 0, barbe: 0 } }, 72, y + 12, 1.25, { t, regard: 2.5, arme: { type: 'epee', qualite: 4, pommeau: 0, etat: 100 } });
    D.dessinerHeros(c, { id: 2, metier: 'rodeur', app: { peau: 3, cheveux: 0, coiffure: 4, tenue: 1, barbe: 1 } }, 292, y + 14, 1.25, { t, regard: -2.5, bouclier: { type: 'bouclier', qualite: 2, pommeau: 3, etat: 100 } });
    for (const g of [-0.5, 0.5]) { c.save(); c.translate(180, y + 12); c.rotate(g * 2.6); const b = c.createLinearGradient(-7, 0, 7, 0); b.addColorStop(0, '#8a5a34'); b.addColorStop(1, '#2f1a0e'); c.fillStyle = b; c.beginPath(); c.roundRect(-7, -34, 14, 68, 6); c.fill(); c.restore(); }
    D.flamme(c, 180, y + 8, 1.75, t);
  })(0);
}
function lettre() {
  ouvrir(`<h2>Une lettre, posée sur l’enclume</h2><p class="dit">« Mon petit,<br>Grumbar et ses gobelins ont pris ma première enclume, et mes jambes ne me porteront plus jusqu’à la mine. Il reste ici un marteau, un peu de fer et une braise qui refuse de mourir.<br><br>Souffle dessus. Forge honnêtement. Et souviens-toi : une épée n’est rien sans la main qui la porte. »</p><p class="petit">Forge de jour, vends l’après-midi, puis choisis le soir qui partira en mission. Chaque pièce peut te rendre riche, ou ramener quelqu’un vivant.</p><button class="b large" data-a="fermer">Rallumer la forge</button>`, false);
}
function menu() {
  ouvrir(`<h2>Réglages</h2><label>Bruitages<input type="range" min="0" max="1" step="0.05" id="v-sons" value="${reglages.sons}"></label><label>Musique<input type="range" min="0" max="1" step="0.05" id="v-musique" value="${reglages.musique}"></label>
  <div class="c petit">${e.stats.forgees} pièces forgées, ${e.stats.ventes} vendues pour ${e.stats.or} or, ${e.stats.missions} expéditions.</div>
  <p class="petit"><b>Installer le jeu.</b> iPhone : dans Safari, Partager puis « Sur l’écran d’accueil ». Android : menu du navigateur puis « Installer l’application ».</p>
  <h3>Emporter ma partie</h3><p class="petit">La partie reste sur cet appareil. Pour la déplacer, copie ce code et colle-le sur l’autre.</p><textarea id="code" rows="3" autocomplete="off" spellcheck="false"></textarea><div class="rang"><button class="b s p" data-a="exporter">Copier ma partie</button><button class="b s p" data-a="importer">Charger ce code</button></div><button class="b s large" data-a="accueil">Retour au titre</button>`);
}
function demander(texte, oui, action, v = '') { ouvrir(`<h2>${texte}</h2><button class="b danger large" data-a="${action}" data-v="${v}">${oui}</button><button class="b s large" data-a="fermer">Annuler</button>`, false); }

// --- Les actions ---
const piece = (v) => M.pieceDe(e, Number(v));
const fait = (r, ok, son = 'touche') => { if (r) { bulle(r); Son.jouer('non'); return false; } if (ok) bulle(ok); Son.jouer(son); sauver(); rendre(); return true; };
function poser(v, f, ok, son) { const [i, k] = v.split(':'), p = piece(i), y = $('#fenetre').scrollTop; p.nom = $('#nom-piece').value.trim(); fait(f(e, p, k), ok, son); finition(p); $('#fenetre').scrollTop = y; }
function lireNomHeros(h) { const n = $('#nom-heros')?.value.trim(); if (n) h.nom = n; if ($('#devise')) h.devise = $('#devise').value.trim(); }
const ACTIONS = {
  fermer, aller: (v) => { lieu = v; $('#panneau').scrollTop = 0; rendre(); $('#panneau').scrollTop = 0; }, reglages: menu, accueil: () => { fermer(); accueil(); },
  type: (v) => { choixForge.type = v; rendre(); }, style: (v) => { choixForge.style = v; rendre(); }, metal: (v) => { choixForge.metal = v; rendre(); }, forger,
  embaucher: () => fait(M.embaucher(e), 'Bienvenue à la forge !', 'gagne'), modele: (v) => { const [i, t, x] = v.split(':'); fait(M.confier(e, Number(i), t || null, x)); },
  commande: (v) => { M.accepterCommande(e, Number(v)); fait(null, 'Commande acceptée.', 'or'); }, 'commande-non': (v) => { M.refuserCommande(e, Number(v)); fait(null); }, livrer: (v) => { const [c, p] = v.split(':').map(Number), r = M.livrer(e, c, p); if (r) fait(null, r.prix ? `Commande honorée : ${r.prix} or !` : `Encore ${r.reste} à livrer.`, r.prix ? 'gagne' : 'or'); },
  guilde, banniere: (v) => { const [k, i] = v.split(':'); e.guilde.nom = $('#nom-guilde').value.trim() || e.guilde.nom; e.guilde[k] = Number(i); const y = $('#fenetre').scrollTop; sauver(); guilde(); $('#fenetre').scrollTop = y; rendre(); }, 'guilde-finie': () => { e.guilde.nom = $('#nom-guilde').value.trim() || e.guilde.nom; fermer(); fait(null, null, 'gagne'); },
  eleve: (v) => { const [m, x] = v.split(':').map(Number); if (fait(M.prendreEleve(e, m, x), 'Un nouvel apprentissage commence.', 'niveau')) ficheHeros(trouver(m)); },
  orner: (v) => { const [i, k, n] = v.split(':'), p = piece(i), y = $('#fenetre').scrollTop; p.nom = $('#nom-piece').value.trim(); M.orner(e, p, k, Number(n)); const d = jumelle && piece(jumelle); if (d) for (const q of ['pommeau', 'forme', 'garniture', 'monture', 'teinte']) d[q] = p[q]; sauver(); finition(p); $('#fenetre').scrollTop = y; rendre(); },
  enchanter: (v) => poser(v, M.enchanter, 'La rune s’éveille !', 'niveau'), sertir: (v) => poser(v, M.sertir, null, 'marteau'),
  idee: (v) => { const l = NOMS_PIECES[piece(v).type === 'bouclier' ? 'm' : 'f'].filter((n) => n !== $('#nom-piece').value); $('#nom-piece').value = l[Math.floor(Math.random() * l.length)]; },
  forgeron: () => { e.forgeron.actif = !e.forgeron.actif; fait(null); }, 'embaucher-forgeron': () => fait(M.embaucherForgeron(e), 'La seconde enclume est prise !', 'gagne'),
  'fermer-boutique': () => { M.fermerBoutique(e); parole = null; fait(null); },
  finir: (v) => { jumelle = null; piece(v).nom = $('#nom-piece').value.trim(); sauver(); fermer(); rendre(); },
  piece: (v) => fichePiece(piece(v)), renommer: (v) => { jumelle = null; finition(piece(v)); },
  reparer: (v) => { if (fait(M.reparer(e, Number(v)), 'Comme neuf !', 'marteau')) fichePiece(piece(v)); },
  garde: (v) => { const p = piece(v); p.garde = !p.garde; sauver(); rendre(); fichePiece(p); },
  refondre: (v) => demander(`Refondre ${esc(M.nomPiece(piece(v)))} ?`, 'Oui, la jeter au feu', 'refondre-oui', v),
  'refondre-oui': (v) => { if (fait(M.refondre(e, Number(v)), 'Refondu.', 'feu')) fermer(); },
  outil: (v) => fait(M.ameliorer(e, v), `${OUTILS[v].nom} amélioré${v === 'enclume' || v === 'reserve' ? 'e' : ''} !`, 'marteau'), acheter: (v) => fait(M.acheter(e, v), null, 'or'),
  ouvrir: () => { M.ouvrir(e); parole = null; marchandise = null; fait(null, AFFLUENCES[e.affluence].constat, 'or'); }, marchandise: (v) => { marchandise = Number(v); rendre(); $('#panneau').scrollTop = 0; },
  proposer: (v) => vente(M.proposer(e, marchandise, v)), accepter: () => vente(M.accepterContre(e)), refuser: () => { e.clients[0].contre = null; e.clients[0].patience--; if (e.clients[0].patience <= 0) { M.renvoyer(e); parole = null; bulle('Tant pis, le client s’en va.'); } else parole = 'Alors montrez-moi autre chose.'; sauver(); rendre(); },
  renvoyer: () => { M.renvoyer(e); parole = null; marchandise = null; sauver(); rendre(); },
  recruter: (v) => { if (fait(M.recruter(e, Number(v)), null, 'gagne')) apparence(trouver(Number(v))); }, heros: (v) => ficheHeros(trouver(Number(v))), apparence: (v) => apparence(trouver(Number(v))),
  look: (v) => { const [i, k, n] = v.split(':'), h = trouver(Number(i)); lireNomHeros(h); if (k === 'f') h.f = n === '1'; else h.app[k] = Number(n); const y = $('#fenetre').scrollTop; sauver(); apparence(h); $('#fenetre').scrollTop = y; rendre(); },
  'look-fini': (v) => { const h = trouver(Number(v)); lireNomHeros(h); sauver(); rendre(); ficheHeros(h); },
  equiper: (v) => { const [i, q] = v.split(':'); choixPiece(trouver(Number(i)), q); }, donner: (v) => { const [i, q, p] = v.split(':'); if (fait(M.equiper(e, Number(i), q, Number(p)), null, 'marteau')) ficheHeros(trouver(Number(i))); },
  passif: (v) => { const [i, k] = v.split(':'); M.choisirPassif(e, Number(i), k); fait(null, `${PASSIFS[k].nom} !`, 'niveau'); ficheHeros(trouver(Number(i))); },
  servir: (v) => { const [k, i] = v.split(':'); if (fait(M.servir(e, k, Number(i)), k === 'festin' ? 'La taverne chante jusqu’à minuit !' : k === 'repas' ? 'Rien de tel qu’un bon ragoût.' : 'À la bravoure !', 'soin') && k !== 'festin') ficheHeros(trouver(Number(i))); },
  crypte, bestiaire, epitaphe: (v) => { trouver(Number(v)).epitaphe = $('#epitaphe').value.trim(); fait(null, 'C’est gravé.', 'marteau'); }, bougie: (v) => { const h = trouver(Number(v)); h.epitaphe = $('#epitaphe').value.trim(); h.bougie = e.jour; fait(null, 'Une petite flamme veille.', 'soin'); ficheHeros(h); },
  mission: preparer, membre: (v) => { const i = Number(v); equipe = equipe.includes(i) ? equipe.filter((x) => x !== i) : [...equipe, i].slice(-M.tailleEquipe(e)); const y = $('#fenetre').scrollTop; preparer(missionVue); $('#fenetre').scrollTop = y; }, consigne: (v) => { consigne = v; const y = $('#fenetre').scrollTop; preparer(missionVue); $('#fenetre').scrollTop = y; },
  partir: () => { const r = M.partir(e, missionVue, equipe, consigne); if (r) return bulle(r); Son.jouer('cor'); expedition(); },
  dormir: () => (e.ouverte && !e.clients.length ? ACTIONS['dormir-oui']() : demander('Des clients pourraient encore acheter. Finir la journée ?', 'Oui, dormir', 'dormir-oui')),
  'dormir-oui': () => { M.passerNuit(e); parole = null; fermer(); lieu = 'forge'; fait(null, `Jour ${e.jour}. La nuit a été calme.`); $('#panneau').scrollTop = 0; }, matin: () => { e.bilan = null; sauver(); fermer(); rendre(); },
  continuer: () => { e = lire(CLE); if (e.version < 2) ecrire(`${CLE}:avant-lot-2`, e); M.migrer(e); sauver(); entrer(); }, nouvelle: () => (lire(CLE) ? demander('Effacer la partie en cours et recommencer ?', 'Oui, tout recommencer', 'nouvelle-oui') : ACTIONS['nouvelle-oui']()),
  'nouvelle-oui': () => { fermer(); e = M.nouvellePartie(Math.floor(Math.random() * 2 ** 31)); lieu = 'forge'; equipe = []; parole = null; sauver(); entrer(); lettre(); },
  exporter: async () => { const t = btoa(unescape(encodeURIComponent(JSON.stringify(e)))); $('#code').value = t; $('#code').select(); try { await navigator.clipboard.writeText(t); bulle('Partie copiée.'); } catch { bulle('Copie le texte sélectionné.'); } },
  importer: () => { try { const x = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); if (!M.verifierPartie(x)) throw 0; e = M.migrer(x); sauver(); fermer(); entrer(); bulle('Partie chargée.'); } catch { bulle('Ce code n’est pas valable.'); } },
};
function entrer() {
  enJeu = true; $('#plein').hidden = true; $('#plein').innerHTML = ''; rendre();
  if (e.expedition) expedition(); else if (e.bilan) bilan(e.bilan);
}
document.addEventListener('click', (ev) => {
  if (ev.target.id === 'voile' && ev.target.dataset.fermable) return fermer();
  const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
  Son.reveiller(); ACTIONS[b.dataset.a]?.(b.dataset.v);
});
document.addEventListener('pointerdown', () => Son.reveiller());
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && $('#voile').dataset.fermable) fermer(); });
document.addEventListener('input', (ev) => { const k = { 'v-sons': 'sons', 'v-musique': 'musique' }[ev.target.id]; if (k) { reglages[k] = Number(ev.target.value); Son.regler(reglages); ecrire(`${CLE}:reglages`, reglages); } });
document.addEventListener('contextmenu', (ev) => { if (ev.target.closest('#plein')) ev.preventDefault(); });

// --- Le décor du lieu, en haut de l'écran ---
const scene = $('#scene'), cs = scene.getContext('2d'); let derniere = 0;
function animer(ms) {
  requestAnimationFrame(animer);
  if (!enJeu || !e || document.hidden || !$('#plein').hidden || ms - derniere < 33) return;
  derniere = ms;
  const r = scene.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), l = Math.round(r.width * d), h = Math.round(r.height * d);
  if (scene.width !== l || scene.height !== h) { scene.width = l; scene.height = h; }
  const carte = lieu === 'missions', s = carte ? Math.min(l / 360, h / 215) : l / 360, larg = l / s, H = Math.max(250, h / s); // sur un petit écran, on coupe le plafond
  cs.setTransform(1, 0, 0, 1, 0, 0); cs.fillStyle = '#1d1213'; cs.fillRect(0, 0, l, h);
  cs.setTransform(s, 0, 0, s, (larg - 360) / 2 * s, carte ? 0 : h - H * s);
  cs.save(); cs.beginPath(); cs.rect(0, 0, 360, H); cs.clip();
  D[{ forge: 'decorForge', boutique: 'decorBoutique', taverne: 'decorTaverne', missions: 'decorCarte' }[lieu]](cs, carte ? h / s : H, ms / 1000, e); cs.restore();
  const k = $('#apercu'), p = k && M.pieceDe(e, Number(k.dataset.id));
  if (p) { const q = k.getContext('2d'), arme = OBJETS[p.type].emplacement === 'arme'; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 396, 396); D.dessinerPiece(q, p, p.type === 'hache' ? 172 : 198, arme ? 204 : 200, arme ? 3.2 : 3.6, p.type === 'epee' ? 0.6 : p.type === 'hache' ? 0.25 : 0); }
}
requestAnimationFrame(animer);

Son.regler(reglages); accueil(); navigator.storage?.persist?.();
window.__braise = { M, get e() { return e; }, set e(x) { e = x; sauver(); rendre(); }, rendre, finir: () => { const x = e.expedition; while (x && !x.fin) M.avancer(x); } };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
