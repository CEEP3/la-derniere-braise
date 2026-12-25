// L'application : écrans, commandes, sauvegarde. Les règles sont dans moteur.js.
import * as M from './moteur.js';
import { MENACES, DIFFICULTE, RARES, RARES_PAR_PIECE, GEMMES, RUNES, PRIX_RUNE, TRESORS, MONTURES, TEINTES_MONTURE, montureDe, teinteDe, FORMES, GARNITURES, NOMS_PIECES, AFFLUENCES, FORGERON, METAUX, APPRENTIS, EMBLEMES, COULEURS_GUILDE, NIVEAU_MENTOR, OBJETS, QUALITES, STYLES, POMMEAUX, OUTILS, DENREES, PRIX, CLIENTS, RUMEURS, METIERS, TRAITS, PASSIFS, NIVEAUX, CELLIER,
  APPARENCE, NOMS_COIFFURE, MONSTRES, CONSIGNES, PARCHEMINS, COUT_PARCHEMIN, PARCHEMINS_PAR_MISSION, EVEIL, MAGIE, BOSS, VITRINE, GOUFFRE } from './donnees.js';
import * as D from './dessin.js';
import * as V from './images.js';
import * as W from './monde.js';
import * as S3 from './scenes3d.js';
import { forgeAuDoigt } from './forge.js';
import { jouerExpedition } from './combat.js';
import * as Son from './son.js';
import * as N from './nuage.js';

const dansAppli = navigator.userAgent.includes('BraiseAppli');
const $ = (s) => document.querySelector(s);
const CLE = 'la-derniere-braise';
const esc = (s) => String(s).replace(/[&<>"']/g, (k) => `&#${k.charCodeAt(0)};`);
let e = null, lieu = 'forge', enJeu = false, occupe = false;
let choixForge = { type: 'epee', style: 'solide', metal: 'fer' }, equipe = [], consigne = 'equilibre', missionVue = null, parole = null, marchandise = null, jumelle = null;
let etape = 'type', filtre = 'tout', lieuVu = null, choixLieu = 0, derniereForge = null, cleFenetre = '';
const onglets = { forge: 'forger', boutique: 'comptoir', taverne: 'guilde' }, vues = { finition: 'forme', heros: 'equipement', piece: 'details', magie: 'parchemins', look: 'nom', menu: 'son', bestiaire: 'uniques' }, pagesVues = {};
const reglages = lire(`${CLE}:reglages`) || { sons: 0.8, musique: 0.5 };

// --- Sauvegarde ---
function lire(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
function ecrire(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
let averti = false;
function sauver() { if (e) { N.salir(); prevoir(); } if (e && !ecrire(CLE, e) && !averti) { averti = true; bulle('Attention : ce navigateur ne garde pas la partie.'); } }

// --- Petits outils d'affichage ---
let minBulle; function bulle(t) { const b = $('#bulle'); b.textContent = t; b.classList.add('vu'); clearTimeout(minBulle); minBulle = setTimeout(() => b.classList.remove('vu'), 2400); }
const I = {
  or: '<circle cx="12" cy="12" r="9" fill="#e6b13e" stroke="#7d5518" stroke-width="2"/><path d="M12 7v10M9 9.5h5a1.8 1.8 0 010 3.6h-4" stroke="#7d5518" stroke-width="1.7" fill="none"/>',
  rep: '<path d="M12 2l3 6.5 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21l1.400-7L2 9.300l7-.8z" fill="#ff8c4a"/>',
  acier: '<path d="M3 17l4-9h10l4 9z" fill="#7fa4d6" stroke="#33496b" stroke-width="2"/><path d="M8 10h7" stroke="#dcecff" stroke-width="1.600"/>',
  fer: '<path d="M3 17l4-9h10l4 9z" fill="#a9b0b5" stroke="#4d5358" stroke-width="2"/>',
  argent: '<path d="M3 17l4-9h10l4 9z" fill="#eef2f6" stroke="#6d7784" stroke-width="2"/><path d="M8 10h7" stroke="#fff" stroke-width="1.600"/>',
  mithril: '<path d="M3 17l4-9h10l4 9z" fill="#8ff0e6" stroke="#2f6f74" stroke-width="2"/><path d="M8 10h7" stroke="#f0fffc" stroke-width="1.600"/>',
  forge: '<path d="M2 8h17v3l-5 2v3l3 3H7l3-3v-3C6 13 3 11 2 8z" fill="currentColor"/>',
  boutique: '<path d="M3 4h18l1 6H2zM4 12h16v9H4z" fill="currentColor"/><path d="M9 14h6v7H9z" fill="#150c0d"/>',
  taverne: '<path d="M5 5h11v16H5z" fill="currentColor"/><path d="M16 9h4v8h-4" fill="none" stroke="currentColor" stroke-width="2.500"/><path d="M4 3h13v4H4z" fill="currentColor"/>',
  missions: '<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z" fill="currentColor"/><path d="M7 15l3-4 3 2 4-5" stroke="#150c0d" stroke-width="2" fill="none"/>',
};
const ic = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const im = V.balise;
const barre = (v, m, cl = '') => `<div class="barre ${cl}"><i style="width:${Math.max(0, Math.min(100, v / m * 100))}%"></i></div>`;
const acc = (h, m, f) => (h.f ? f : m);
const nomDe = (o, h) => (h.f && o.nomF) || o.nom;
const masc = (p) => p.type === 'bouclier' || p.type === 'baton';
const styleDe = (p) => (masc(p) && STYLES[p.style].nomM) || STYLES[p.style].nom;
const puissance = (p) => (p.type === 'armure' ? `+${M.vieEnPlus(p)} vie en mission` : p.type === 'bouclier' ? `Protège de ${M.defense(p).toFixed(1).replace('.', ',')}` : `Force ${Math.round(M.attaque(p))}`);
const qual = (p) => `<span style="color:${QUALITES[p.qualite].couleur}">${M.nomQualite(p)}</span>${p.metal && p.metal !== 'fer' ? ` ${M.metalDe(p).de}` : ''}${p.rune ? ` <span style="color:${RUNES[p.rune].coul}">${RUNES[p.rune].de}</span>` : ''}`;
const nomComplet = (h) => `${esc(h.nom)}${h.titre ? `, <i>${esc(h.titre)}</i>` : ''}`;
const verrou = (x) => (M.ouvert(e, x) ? '' : `<br><span class="petit">${x.annonce}</span>`);
// En français, pas de retour à la ligne avant « : ; ! ? ».
const fr = (s) => s.replace(/ ([:;!?»%])(?=[\s<.,)]|$)/g, '\u00a0$1').replace(/« /g, '«\u00a0');
// `cle` : fenêtre à onglets, de hauteur fixe pour que les boutons ne bougent pas d'un onglet à l'autre.
function ouvrir(html, fermable = true, cle = '') {
  const f = $('#fenetre'), y = cle && cle === cleFenetre && !$('#voile').hidden ? f.scrollTop : 0;
  f.className = cle ? 'haute' : ''; f.innerHTML = fr(html) + (fermable ? '<button class="b s large pied" data-a="fermer">Fermer</button>' : ''); cleFenetre = cle;
  $('#voile').hidden = false; $('#voile').dataset.fermable = fermable ? 1 : ''; paginer(f); f.scrollTop = y;
}
function fermer() { $('#voile').hidden = true; $('#fenetre').innerHTML = ''; }

// --- Le cadre : un lieu, des onglets, une seule chose à faire par écran ---
const ONGLETS = {
  forge: [['forger', 'Forger'], ['pieces', 'Pièces'], ['magie', 'Magie'], ['equipe', 'Équipe'], ['outils', 'Outils']],
  boutique: [['comptoir', 'Comptoir'], ['commandes', 'Commandes'], ['vitrine', 'Vitrine'], ['reserve', 'Réserve']],
  taverne: [['guilde', 'Guilde'], ['recruter', 'Recruter'], ['cellier', 'Cellier'], ['souvenirs', 'Souvenirs']], missions: [],
};
const barreOnglets = (action, l, actif, points = [], suite = '') => l.map(([k, n]) => `<button data-a="${action}" data-v="${k}${suite}" aria-pressed="${k === actif}">${n}${points.includes(k) ? '<i class="pt"></i>' : ''}</button>`).join('');
const ongletsVue = (nom, l, id = '', points = []) => `<div class="onglets">${barreOnglets('vue', l.map(([k, n]) => [`${nom}:${k}`, n]), `${nom}:${vues[nom]}`, points.map((k) => `${nom}:${k}`), `:${id}`)}</div>`;
const enPages = (cle, l, classe = '') => `<div class="pages" data-cle="${cle}"><div class="page ${classe}">${l.join('')}</div></div>`;
// Ce qui ne tient pas à l'écran passe sur une autre page, qu'on fait venir en glissant le doigt.
function paginer(r) {
  const z = r.querySelector('.pages'); if (!z) return;
  const p0 = z.firstElementChild, l = [...p0.children], trop = r.scrollHeight - r.clientHeight;
  if (trop < 2 || l.length < 2) return;
  const dispo = Math.max(60, p0.offsetHeight - trop - 44), tas = [[]]; let haut = l[0].offsetTop;
  for (const x of l) { if (x.offsetTop > haut && x.offsetTop + x.offsetHeight - haut > dispo) { tas.push([]); haut = x.offsetTop; } tas.at(-1).push(x); }
  if (tas.length < 2) return;
  tas.slice(1).forEach((t) => { const p = p0.cloneNode(false); p.append(...t); z.append(p); });
  z.insertAdjacentHTML('afterend', '<div class="tourne"><button data-a="page" data-v="-1" aria-label="Page précédente">‹</button><span></span><button data-a="page" data-v="1" aria-label="Page suivante">›</button></div>');
  z.scrollLeft = Math.min(tas.length - 1, pagesVues[z.dataset.cle] || 0) * z.clientWidth; numeroter(z);
}
function numeroter(z) {
  const n = Math.round(z.scrollLeft / z.clientWidth), t = z.nextElementSibling; if (!t?.classList.contains('tourne')) return;
  pagesVues[z.dataset.cle] = n; t.children[1].textContent = `${n + 1} / ${z.children.length}`; t.children[0].disabled = !n; t.children[2].disabled = n >= z.children.length - 1;
}
const sansArme = (h) => !h.arme && M.enReserve(e).some((p) => OBJETS[p.type].emplacement === 'arme');
// Les onglets où quelque chose attend, sous la forme « lieu:onglet ».
function aFaire() {
  const c = M.conseil(e), l = [typeof c === 'string' ? 'forge:forger' : `${c[0]}:${c[2] || ''}`];
  if (e.heros.some((h) => h.choixPassif || sansArme(h))) l.push('taverne:guilde');
  if (e.commandes.some((x) => !x.prise || M.livrables(e, x).length)) l.push('boutique:commandes');
  if (e.offre) l.push('boutique:vitrine');
  if ((!e.forgeron && e.rep >= FORGERON.rep && e.or >= FORGERON.prix) || (e.apprentis.length < M.apprentisMax(e) && e.or >= M.prixApprenti(e)) || e.apprentis.some((a) => !a.type && Object.keys(OBJETS).some((k) => M.maitrise(e, k)))) l.push('forge:equipe');
  return l;
}
function rendre() {
  if (!e) return;
  const petit = (n) => (n < 10000 ? n : `${(n / 1000).toFixed(n < 99500 ? 1 : 0).replace('.', ',')}k`), metaux = Object.keys(METAUX).filter((k) => M.ouvert(e, METAUX[k])), res = (k, n) => `<span class="res" title="${n}">${ic(k)}${petit(e[k])}</span>`;
  $('#haut').className = metaux.length > 3 ? 'plein' : ''; $('#haut').innerHTML = `<span class="jour" aria-label="Jour ${e.jour}">${metaux.length > 2 ? 'J' : 'Jour '}${e.jour}</span>${res('or', 'Or')}${res('rep', 'Réputation')}${metaux.map((k) => res(k, METAUX[k].nom)).join('')}<button class="lien" data-a="reglages" aria-label="Réglages" style="padding:0 4px;text-decoration:none;font-size:20px">☰</button>`;
  const c = M.conseil(e), faire = aFaire(), points = (k) => faire.filter((x) => x.startsWith(`${k}:`)).map((x) => x.split(':')[1]);
  $('#conseil').textContent = fr(typeof c === 'string' ? c : c[1]); $('#conseil').dataset.a = 'aller'; $('#conseil').dataset.v = faire[0];
  $('#bas').innerHTML = [['forge', 'Forge'], ['boutique', 'Boutique'], ['taverne', 'Taverne'], ['missions', 'Missions']].map(([k, n]) =>
    `<button data-a="aller" data-v="${k}" ${k === lieu ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>${n}${k !== lieu && points(k).length ? '<i class="pt"></i>' : ''}</button>`).join('');
  $('#jeu').classList.toggle('carte', lieu === 'missions');
  $('#onglets').innerHTML = barreOnglets('onglet', ONGLETS[lieu], onglets[lieu], points(lieu));
  const p = $('#panneau');
  p.innerHTML = fr({ forger: vueForger, pieces: vuePieces, magie: vueMagie, equipe: vueEquipe, outils: vueOutils, comptoir: vueComptoir, commandes: vueCommandes, vitrine: vueVitrine, reserve: vueReserve,
    guilde: vueGuilde, recruter: vueRecruter, cellier: vueCellier, souvenirs: vueSouvenirs }[onglets[lieu]]?.() ?? vueLieu());
  p.scrollTop = 0; paginer(p); poserZones();
}

// --- Le décor se touche : chaque zone mène au même endroit qu'un onglet ---
// Du décor (360 de large) vers l'écran. Sur un petit écran, on coupe le plafond.
function cadrage(l, h) {
  const carte = lieu === 'missions', s = carte ? Math.min(l / 360, h / 215) : l / 360, H = carte ? h / s : Math.max(250, h / s);
  return { s, H, dx: (l - 360 * s) / 2, dy: carte ? 0 : h - H * s };
}
const ZONES = { // [onglet, nom, x, y, largeur, hauteur]
  forge: (H) => [['outils', 'Le fourneau : outils', 24, H - 160, 122, 134], ['pieces', 'Le râtelier : pièces', 170, H - 190, 84, 84], ['forger', 'L’enclume : forger', 204, H - 92, 72, 78], ['magie', 'Le coffre : magie', 270, H - 142, 62, 46], ...(e.forgeron ? [['equipe', 'Le forgeron : équipe', 158, H - 98, 44, 84]] : []), ['equipe', 'Les apprentis : équipe', 278, H - 92, 78, 80]],
  boutique: (H) => [['reserve', 'Les étagères : réserve', 126, H - 190, 222, 112], ['comptoir', 'Le client : comptoir', 34, H - 178, 90, 126], ['commandes', 'Le parchemin : commandes', 168, H - 76, 62, 50]],
  taverne: (H) => [['cellier', 'Les tonneaux : cellier', 2, H - 124, 76, 96], ['recruter', 'Les chopes : recruter', 82, H - 144, 96, 48], ['souvenirs', 'La cheminée : souvenirs', 214, H - 184, 138, 100]],
};
function poserZones() {
  const v = $('#vue'), q = cadrage(v.clientWidth, v.clientHeight), bouton = (a, val, nom, x, y, l, h, cl = '') => `<button class="zone ${cl}" data-a="${a}" data-v="${val}" aria-label="${nom}" style="left:${q.dx + x * q.s}px;top:${q.dy + y * q.s}px;width:${l * q.s}px;height:${h * q.s}px"></button>`;
  if (W.etat.pret) {
    const zone = ([k, nom, x, y, l, h]) => { const [a, val, cl] = lieu === 'missions' ? ['lieu', k, e.perdus.some((o) => o.mission === k) ? 'perdu' : ''] : k === 'guilde!' ? ['guilde', '', ''] : k === 'trophees!' ? ['trophees', '', ''] : k.startsWith('heros:') ? ['heros', k.slice(6), ''] : ['onglet', k, k === onglets[lieu] ? 'ici' : 'point']; return `<button class="zone ${cl}" data-a="${a}" data-v="${val}" aria-label="${esc(nom)}" style="left:${x}px;top:${y}px;width:${l}px;height:${h}px"></button>`; };
    $('#zones').innerHTML = S3.zones(lieu, v, scene, e, onglets[lieu]).map(zone).join(''); return;
  }
  if (lieu === 'missions') { const t = 46 / q.s; $('#zones').innerHTML = D.lieuxCarte(e, q.H).map(([k, x, y, n]) => bouton('lieu', k, n, x - t / 2, y - t / 2, t, t, e.perdus.some((o) => o.mission === k) ? 'perdu' : '')).join(''); return; }
  const n = Math.min(6, e.heros.length), ec = Math.min(50, 190 / Math.max(1, n));
  $('#zones').innerHTML = ZONES[lieu](q.H).map(([k, nom, ...r]) => bouton('onglet', k, nom, ...r, k === onglets[lieu] ? 'ici' : 'point')).join('')
    + (lieu === 'taverne' ? bouton('guilde', '', 'La bannière', 104, 24, 44, 66) + e.heros.slice(0, 6).map((h, i) => bouton('heros', h.id, esc(h.nom), 92 + i * ec - ec / 2, q.H - 92, ec, 84)).join('') : '');
}

// --- Forge ---
const presage = () => `<b class="dore">Aujourd’hui, on annonce</b> ${AFFLUENCES[e.presage].presage}`;
const casePiece = (p, action, bas, presse) => `<button class="choix" data-a="${action}" data-v="${p.id}" ${presse === undefined ? '' : `aria-pressed="${presse}"`} aria-label="${esc(M.nomPiece(p))}">${im(V.imagePiece(p), 50)}<b class="coupe nom">${esc(M.nomPiece(p))}</b><span class="coupe">${bas}</span>${p.etat < 100 ? barre(p.etat, 100, 'usure') : ''}</button>`;
function vueForger() {
  const { type, metal } = choixForge, reste = M.piecesParJour(e) - e.forgees, non = M.peutForger(e, type, metal), rare = RARES[metal], n = M.aVendre(e).length;
  const pas = [['type', 'Objet', OBJETS[type].nom], ['metal', 'Matériau', (rare || METAUX[metal]).nom], ['style', 'Style', styleDe(choixForge)]];
  const rares = Object.entries(RARES).filter(([k]) => e.tresor[k] !== undefined);
  const choix = {
    type: () => enPages('type', Object.entries(OBJETS).map(([k, o]) => `<button class="choix" data-a="type" data-v="${k}" aria-pressed="${type === k}" ${M.ouvert(e, o) ? '' : 'disabled'}>${im(V.imagePiece({ type: k, style: 'solide', qualite: 1, metal, pommeau: 0, etat: 100 }), 48)}<b>${o.nom}</b>${M.coutMetal(k, metal)} ${M.baseDe(metal)}${rare ? ` + ${RARES_PAR_PIECE} rares` : ''}${verrou(o)}</button>`), 'grille cinq'),
    metal: () => `${enPages('metal', [...Object.entries(METAUX).map(([k, x]) => `<button class="choix" data-a="metal" data-v="${k}" aria-pressed="${metal === k}" ${M.ouvert(e, x) ? '' : 'disabled'}>${W.etat.pret ? im(V.imageTresor(k), 40) : `<span class="gros">${ic(k)}</span>`}<b>${x.nom}</b>${M.ouvert(e, x) ? `${e[k]} en réserve` : x.annonce}</button>`),
      ...rares.map(([k, y]) => `<button class="choix" data-a="metal" data-v="${k}" aria-pressed="${metal === k}" ${(e.tresor[k] || 0) < RARES_PAR_PIECE ? 'disabled' : ''}>${im(V.imageTresor(k), 38)}<b>${y.nom}</b>${e.tresor[k]} en coffre</button>`)], 'grille quatre')}<p class="petit centre note">${METAUX[metal]?.effet ? `${METAUX[metal].nom} : ${METAUX[metal].effet}.` : rare ? `${rare.nom} : ${rare.effet}, force ×${String(rare.force).replace('.', ',')}.` : rares.length ? 'Les matériaux rares donnent des effets uniques.' : 'Tes compagnons peuvent rapporter de quêtes des matériaux bien plus rares.'}</p>`,
    style: () => `<div class="grille">${Object.entries(STYLES).map(([k, x]) => `<button class="choix" data-a="style" data-v="${k}" aria-pressed="${choixForge.style === k}">${im(V.imagePiece({ type, style: k, qualite: 1, metal, pommeau: 0, etat: 100 }), 50)}<b>${(type === 'bouclier' && x.nomM) || x.nom}</b></button>`).join('')}</div><p class="petit centre note">${STYLES[choixForge.style].effet}.</p>`,
  }[etape]();
  return `<div class="l info"><div class="g petit">${e.ouverte ? 'La boutique a ouvert : ce que tu forges ira au stock.' : `${presage()} ${n ? `${n} pièce${n > 1 ? 's' : ''} en vente.` : 'Rien en vente.'}`}</div>${e.nouvelles.length ? `<button class="b s p" data-a="nouvelles">Nouvelles (${e.nouvelles.length})</button>` : ''}</div>
  <div class="etapes">${pas.map(([k, t, v], i) => `<button data-a="etape" data-v="${k}" aria-pressed="${etape === k}"><span>${i + 1}. ${t}</span><b class="coupe">${v}</b></button>`).join('')}</div>${choix}
  ${piedForge(non, reste)}`;
}
function nouvelles() { if (e.nouvelles.length) ouvrir(`<h2>Jour ${e.jour}, ce matin</h2>${enPages('nouvelles', e.nouvelles.map((n) => `<div class="c">${esc(n)}</div>`))}`); }
function vuePieces() {
  const F = { tout: ['Tout', () => true], arme: ['Armes', (p) => OBJETS[p.type].emplacement === 'arme'], bouclier: ['Boucliers', (p) => p.type === 'bouclier'], armure: ['Armures', (p) => p.type === 'armure'] };
  const tous = e.pieces.filter((p) => !p.perdue), l = tous.filter(F[filtre][1]).sort((a, b) => b.id - a.id);
  return `<div class="filtres">${Object.entries(F).map(([k, [n, f]]) => `<button data-a="filtre" data-v="${k}" aria-pressed="${filtre === k}">${n} ${tous.filter(f).length}</button>`).join('')}</div>${l.length ? enPages(`pieces-${filtre}`, l.map((p) => { const h = p.porteur && e.heros.find((x) => x.id === p.porteur); return casePiece(p, 'piece', h ? esc(h.nom) : p.expose ? 'En vitrine' : p.garde ? 'De côté' : `${M.valeur(e, p)} or`); }), 'grille quatre') : `<p class="vide">${tous.length ? 'Rien de ce genre pour l’instant.' : 'Le râtelier est vide. Le feu n’attend que toi.'}</p>`}`;
}
const signeSvg = (P, t = 40) => `<svg class="signe" viewBox="-1.25 -1.25 2.5 2.5" width="${t}" height="${t}" aria-hidden="true"><polyline points="${P.trace.map((p) => p.join()).join(' ')}" fill="none" stroke="${P.coul}" stroke-width=".17" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
function vueMagie() {
  const c = COUT_PARCHEMIN, page = vues.magie === 'coffre' ? vueCoffre() : `${enPages('parchemins', Object.entries(PARCHEMINS).map(([k, P]) => `<button class="choix sort" data-a="ecrire" data-v="${k}" ${M.peutEcrire(e, k) ? 'disabled' : ''}>${signeSvg(P)}<span class="g"><b>${P.nom} <span class="dore">×${e.parchemins[k] || 0}</span></b><span class="petit">${P.effet}</span><span class="petit prix">${k === 'arcane' ? `+1 pour ${c.arcane} or` : `+${c.nombre} : 1 essence ${RUNES[k].de} (${e.tresor[k] || 0}), ${c.or} or`}</span></span></button>`), 'grille deux')}<p class="petit centre note">En expédition, touche « Magie » et trace le signe au doigt. ${PARCHEMINS_PAR_MISSION} parchemins par mission.</p>`;
  return ongletsVue('magie', [['parchemins', 'Parchemins'], ['coffre', 'Coffre']]) + page;
}
function vueCoffre() {
  const l = Object.entries(e.tresor).filter(([, n]) => n > 0);
  return l.length ? `${enPages('coffre', l.map(([k, n]) => `<div class="choix">${im(V.imageTresor(k), 42)}<b>${TRESORS[k].nom}</b>×${n}</div>`), 'grille')}<p class="petit centre note">Gemmes et essences se posent sur une pièce avec « Personnaliser ».</p>` : '<p class="vide">Le coffre est vide pour l’instant. Chaque mission annonce ce qu’elle peut rapporter.</p>';
}
const butin = (m, taille = 30) => (m.tresor ? m.tresor.map(([k, , , ch]) => `<span class="et">${im(V.imageTresor(k), taille)} ${TRESORS[k].nom}${ch < 0.5 ? ' (rare)' : ''}</span>`).join('') : '');
function vueEquipe() {
  const f = e.forgeron, F = FORGERON, max = M.apprentisMax(e), p = M.prixApprenti(e), l = [];
  if (f) l.push(`<div class="c"><div class="l">${im(V.imageHeros(f), 60, 64)}<div class="g"><div class="nom">${esc(f.nom)}, forgeron</div><div class="petit">${f.actif ? `Refait chaque pièce que tu forges : même métal, un peu moins belle, ${F.solde} or l’une` : 'Au repos'}. ${f.faites} pièce${f.faites > 1 ? 's' : ''} depuis son arrivée</div></div></div><button class="b s p large" data-a="forgeron">${f.actif ? 'Le mettre au repos' : 'Le remettre à l’enclume'}</button></div>`);
  else l.push(`<div class="c"><b>Un forgeron</b><div class="petit">Il refait chaque pièce que tu forges : deux fois plus de marchandises, mais aussi deux fois plus de métal.</div>${e.rep >= F.rep ? `<button class="b large" data-a="embaucher-forgeron" ${e.or < F.prix ? 'disabled' : ''}>Embaucher un forgeron pour ${F.prix} or</button>` : `<div class="petit dore">Il se présentera à ${F.rep} de réputation.</div>`}</div>`);
  for (const a of e.apprentis) l.push(`<div class="c"><div class="l">${im(V.imageHeros(a), 48, 51)}<div class="g"><div class="nom">${esc(a.nom)}, apprenti</div><div class="petit">${a.type ? `Forge ${OBJETS[a.type].le} ${METAUX[a.metal].de} chaque nuit` : 'Attend que tu lui confies un modèle'}. ${a.faites} pièce${a.faites > 1 ? 's' : ''}</div></div></div><div class="grille cinq" style="margin-top:8px">${Object.entries(OBJETS).map(([k, o]) => `<button class="choix" data-a="modele" data-v="${a.id}:${k}:${a.metal}" aria-pressed="${a.type === k}" ${M.maitrise(e, k) ? '' : 'disabled'}>${im(V.imagePiece({ type: k, style: 'solide', qualite: 1, metal: a.metal, pommeau: a.id % 6, etat: 100 }), 38)}${o.nom}</button>`).join('')}</div>${M.ouvert(e, METAUX.acier) || a.type ? `<div class="rang">${M.ouvert(e, METAUX.acier) ? `<button class="b s p" data-a="modele" data-v="${a.id}:${a.type || ''}:${(() => { const l = Object.keys(METAUX).filter((k) => M.ouvert(e, METAUX[k])); return l[(l.indexOf(a.metal) + 1) % l.length]; })()}">Travaille ${METAUX[a.metal].de}</button>` : ''}${a.type ? `<button class="b s p" data-a="modele" data-v="${a.id}::${a.metal}">Mettre au repos</button>` : ''}</div>` : ''}</div>`);
  l.push(`<div class="c"><b>${e.apprentis.length >= max && max ? 'Leur apprentissage' : 'Un apprenti'}</b><div class="petit">${e.apprentis.length ? `Un apprenti refait un modèle dès que tu en as réussi ${APPRENTIS.maitrise} belles pièces.` : 'Il forge chaque nuit une pièce correcte, avec ton métal.'}</div>${e.apprentis.length < max ? `<button class="b large" data-a="embaucher" ${e.or < p ? 'disabled' : ''}>Prendre un apprenti pour ${p} or</button>` : APPRENTIS.rep[e.apprentis.length] ? `<div class="petit dore">${e.apprentis.length ? 'Un autre' : 'Il'} se présentera à ${APPRENTIS.rep[e.apprentis.length]} de réputation.</div>` : ''}</div>`);
  return enPages('equipe', l);
}
function vueOutils() {
  return enPages('outils', Object.entries(OUTILS).filter(([k]) => k !== 'vitrine').map(([k, o]) => { const p = M.prixOutil(e, k); return `<div class="c l"><div class="g"><b>${o.nom}</b> <span class="petit">niveau ${e.outils[k] + 1}</span><div class="petit">${o.effet}</div></div>${p === null ? '<span class="et">Au maximum</span>' : `<button class="b p" data-a="outil" data-v="${k}" ${e.or < p ? 'disabled' : ''}>${p} or</button>`}</div>`; }));
}
async function forger() {
  if (occupe || M.peutForger(e, choixForge.type, choixForge.metal)) return;
  occupe = true;
  const pl = $('#plein'); pl.innerHTML = '<div class="cadre"><canvas></canvas></div>'; pl.hidden = false;
  const r = await forgeAuDoigt(pl.querySelector('canvas'), { ...choixForge, outils: e.outils, marque: e.marque[choixForge.type] });
  const p = M.forger(e, { ...choixForge, score: r.score, pommeau: Math.floor(Math.random() * 6), ...e.marque[choixForge.type] }), d = M.seconder(e, p); jumelle = d?.piece?.id || null; if (M.peutForger(e, choixForge.type, choixForge.metal)?.startsWith('Il faut')) choixForge.metal = 'fer';
  sauver(); derniereForge = { id: p.id, notes: r.notes, double: d }; vues.finition = 'forme'; pl.hidden = true; pl.innerHTML = ''; occupe = false; Son.jouer(p.qualite >= 2 ? 'gagne' : 'soin');
  rendre(); finition(p);
}
const effetRune = (p) => (OBJETS[p.type].emplacement === 'arme' ? RUNES[p.rune].effet : 'chaque coup reçu blesse aussi l’attaquant');
function finition(p) {
  const { notes, double } = derniereForge?.id === p.id ? derniereForge : {}, pc = (n) => `${Math.round(n * 100)} %`, G = GARNITURES[p.type], actuel = (k, i) => `aria-pressed="${(p[k] || 0) === i}"`;
  const orne = (k, i) => `data-a="orner" data-v="${p.id}:${k}:${i}" ${actuel(k, i)}`, couleurs = (k, l, t) => `<div class="pastilles">${l.map((x, i) => `<button style="background:${x}" ${orne(k, i)} aria-label="${t} ${i + 1}"></button>`).join('')}</div>`;
  const page = {
    forme: () => `<div class="grille quatre">${FORMES[p.type].map((n, i) => `<button class="choix" ${orne('forme', i)}>${im(V.imagePiece({ ...p, forme: i }), 46)}${n}</button>`).join('')}</div><p class="petit note">Tes choix deviennent ta marque : tes prochaines pièces du même genre la porteront.</p>`,
    monture: () => `${enPages('monture', MONTURES[p.type].choix.map((n, i) => `<button class="choix" data-a="orner" data-v="${p.id}:monture:${i}" aria-pressed="${montureDe(p) === i}">${im(V.imagePiece({ ...p, monture: i }), 46)}${n}</button>`), MONTURES[p.type].choix.length > 4 ? 'grille' : 'grille quatre')}<div class="pastilles serre" style="margin-top:9px">${TEINTES_MONTURE.map((x, i) => `<button style="background:${x}" data-a="orner" data-v="${p.id}:teinte:${i}" aria-pressed="${teinteDe(p) === i}" aria-label="Teinte ${i + 1}"></button>`).join('')}</div>`,
    couleurs: () => `<h3>Couleur</h3>${couleurs('pommeau', POMMEAUX, 'Couleur')}<h3>${G.nom}</h3>${G.choix[0][0] === '#' ? couleurs('garniture', G.choix, G.nom) : `<div class="pastilles mots">${G.choix.map((n, i) => `<button ${orne('garniture', i)}>${n}</button>`).join('')}</div>`}`,
    rune: () => `${enPages('rune', Object.entries(RUNES).map(([k, x]) => { const n = e.tresor[k] || 0; return `<button class="choix" data-a="enchanter" data-v="${p.id}:${k}" aria-pressed="${p.rune === k}" ${p.rune === k || (n && e.or >= PRIX_RUNE) ? '' : 'disabled'}>${im(V.imageTresor(k), 40)}<b style="color:${x.coul}">${x.nom}</b>${n} essence${n > 1 ? 's' : ''}</button>`; }), 'grille')}<p class="petit note">${p.rune ? `<b style="color:${RUNES[p.rune].coul}">Rune ${RUNES[p.rune].de}</b> : ${effetRune(p)}. En graver une autre efface celle-ci.` : `Graver coûte 1 essence et ${PRIX_RUNE} or. ${OBJETS[p.type].emplacement === 'arme' ? 'Feu : brûle. Foudre : frappe un second ennemi. Poison : ronge. Glace : ralentit. Ténèbres : vole de la vie. Lumière : soigne, et couche les morts pour de bon.' + (p.type === 'baton' ? ' Sur un bâton, la rune choisit le sort du mage.' : '') : 'Chaque coup reçu blesse aussi l’attaquant.'}`}</p>`,
    gemme: () => (Object.keys(GEMMES).some((k) => e.tresor[k] || p.gemme === k) ? `${enPages('gemme', [`<button class="choix" data-a="sertir" data-v="${p.id}:" aria-pressed="${!p.gemme}"><b>Sans</b></button>`, ...Object.entries(GEMMES).filter(([k]) => e.tresor[k] || p.gemme === k).map(([k, x]) => `<button class="choix" data-a="sertir" data-v="${p.id}:${k}" aria-pressed="${p.gemme === k}">${im(V.imageTresor(k), 40)}<b>${x.nom}</b>${x.effet}</button>`)], 'grille')}<p class="petit note">Une gemme retirée retourne au coffre.</p>` : '<p class="vide">Aucune gemme au coffre. La grotte aux cristaux en regorge, dit-on. Elle s’ouvre après Vieux-Croc.</p>'),
  }[vues.finition]();
  ouvrir(`<div class="apercu"><canvas id="apercu" data-id="${p.id}" width="396" height="396"></canvas><div class="g"><h2>${OBJETS[p.type].nom} ${qual(p)}</h2><p class="petit">${puissance(p)}, vaut environ ${M.valeur(e, p)} or${notes ? `<br>Chauffe ${pc(notes.chauffe)}, marteau ${pc(notes.marteau)}, trempe ${pc(notes.trempe)}` : ''}</p>${double ? `<p class="petit ${double.piece ? 'vert' : 'rouge'}">${double.piece ? `${esc(e.forgeron.nom)} en a forgé une seconde, ${qual(double.piece)}.` : `${esc(e.forgeron.nom)} n’a pas pu suivre : ${double.raison.toLowerCase()}`}</p>` : ''}</div></div>
  <div class="l nommer"><input type="text" id="nom-piece" maxlength="24" placeholder="Son nom : Aube-Rouge…" aria-label="Nom de la pièce" value="${esc(p.nom)}" autocomplete="off"><button class="b s p" data-a="idee" data-v="${p.id}">Une idée</button></div>
  ${ongletsVue('finition', [['forme', 'Forme'], ['monture', MONTURES[p.type].nom], ['couleurs', 'Couleurs'], ['rune', 'Rune'], ['gemme', 'Gemme']], p.id)}${page}
  <button class="b large pied" data-a="finir" data-v="${p.id}">C’est fini</button>`, false, `finition:${p.id}:${vues.finition}`);
}
const vueEveil = (p) => { if (OBJETS[p.type].emplacement !== 'arme') return ''; const n = M.eveil(p), v = M.victoires(p), s = EVEIL.paliers[n]; return `<div class="c petit">${n ? `<b class="dore">${(masc(p) ? EVEIL.nomsM : EVEIL.noms)[n].replace(/^./, (x) => x.toUpperCase())}, « ${M.titrePiece(p)} »</b> : +${Math.round(n * EVEIL.force * 100)} % de force. ` : ''}${s ? `${n ? 'Prochain éveil' : 'Une arme qui combat finit par s’éveiller'} : ${v} victoire${v > 1 ? 's' : ''} sur ${s}${barre(v, s, 'or')}` : ''}</div>`; };
const sortDe = (p) => (p.type === 'baton' ? `<div class="c petit"><b>Sort du mage</b> : ${MAGIE.sorts[p.rune || 'arcane'].nom}${p.rune ? '' : '. Une rune le changerait'}.</div>` : '');
const histoire = (l) => `<ul class="livre">${l.map(([j, t]) => `<li><b>Jour ${j}</b><span>${esc(t)}</span></li>`).join('')}</ul>`;
function fichePiece(p) {
  const h = p.porteur && e.heros.find((x) => x.id === p.porteur), cr = M.coutReparation(p), L = p.livre;
  ouvrir(`<div class="apercu"><canvas id="apercu" data-id="${p.id}" width="396" height="396"></canvas><div class="g"><h2>${esc(M.nomPiece(p))}</h2><p class="petit">${OBJETS[p.type].nom} ${qual(p)}<br>${h ? `Porté${masc(p) ? '' : 'e'} par ${esc(h.nom)}` : p.perdue ? `Perdu${masc(p) ? '' : 'e'} en mission` : p.expose ? 'En vitrine' : p.garde ? `Mis${masc(p) ? '' : 'e'} de côté` : 'En vente à l’étal'}</p></div></div>
  ${ongletsVue('piece', [['details', 'Détails'], ['livre', 'Son livre']], p.id)}
  ${vues.piece === 'details' ? `<div class="c"><b>${puissance(p)}</b>, style ${styleDe(p).toLowerCase()}<br><span class="petit">Vaut environ ${M.valeur(e, p)} or, état ${p.etat} %</span>${barre(p.etat, 100, 'usure')}</div>${sortDe(p)}${vueEveil(p)}${RARES[p.metal] || METAUX[p.metal]?.effet || p.rune || p.gemme ? `<div class="c petit">${[RARES[p.metal] && `<b>${RARES[p.metal].nom}</b> : ${RARES[p.metal].effet}`, METAUX[p.metal]?.effet && `<b>${METAUX[p.metal].nom}</b> : ${METAUX[p.metal].effet}`, p.rune && `<b style="color:${RUNES[p.rune].coul}">Rune ${RUNES[p.rune].de}</b> : ${effetRune(p)}`, p.gemme && `<b>${GEMMES[p.gemme].nom}</b> : ${GEMMES[p.gemme].effet}`].filter(Boolean).join('<br>')}</div>` : ''}
  ${p.perdue ? '' : `<div class="grille deux"><button class="b s" data-a="renommer" data-v="${p.id}">Personnaliser</button><button class="b s" data-a="reparer" data-v="${p.id}" ${!cr || e.fer < cr ? 'disabled' : ''}>${cr ? `Réparer (${cr} fer)` : 'En parfait état'}</button>${p.expose ? `<button class="b s" data-a="retirer" data-v="${p.id}">Retirer de la vitrine</button>` : h ? '' : `<button class="b s" data-a="garde" data-v="${p.id}">${p.garde ? 'Remettre en vente' : 'Mettre de côté'}</button><button class="b s" data-a="refondre" data-v="${p.id}">Refondre</button>`}</div>`}`
  : `${histoire([[L.jour, `${masc(p) ? 'Forgé' : 'Forgée'} ${p.legende ? 'par ton grand-père, il y a bien longtemps' : p.par ? `par ${p.par}, de la maison` : 'de ta main'}.`], ...L.lignes])}
  ${L.porteurs.length ? `<h3>${masc(p) ? 'Porté' : 'Portée'} par</h3><div class="rang">${L.porteurs.map((x) => `<button class="b s p" data-a="heros" data-v="${x.id}">${esc((trouver(x.id) || x).nom)}</button>`).join('')}</div>` : ''}
  ${OBJETS[p.type].emplacement !== 'arme' ? '' : tableau(L.tues, 'Monstres vaincus')}`}`, true, `piece:${p.id}:${vues.piece}`);
}
const tableau = (t, titre) => (Object.keys(t).length ? `<h3>${titre}</h3><div class="rang">${Object.entries(t).map(([k, n]) => `<span class="et">${im(V.imageMonstre(k), 34)} ${MONSTRES[k].nom} ×${n}</span>`).join('')}</div>` : '');
const trouver = (id) => e.heros.find((h) => h.id === id) || e.morts.find((h) => h.id === id);

// --- Boutique ---
function vueComptoir() {
  const p = M.palier(e), s = M.palierSuivant(e), c = e.clients[0], v = M.aVendre(e), R = RUMEURS[e.rumeur];
  const jour = R.objet ? `<div><b class="dore">Aujourd’hui :</b> ${R.texte} (+30 %)</div>` : '', demain = `<div class="petit">On dit que demain… ${RUMEURS[e.rumeurDemain].texte} On annonce ${AFFLUENCES[e.presageDemain].presage}</div>`;
  const maison = `<div class="c maison"><b>${p.nom}</b> <span class="petit">environ ${p.clients} clients par jour${s ? `, « ${s.nom} » à ${s.rep} de réputation` : ''}</span>${s ? barre(e.rep - p.rep, s.rep - p.rep, 'or') : ''}</div>`;
  if (!e.ouverte) return `<div class="c">${presage()}<div class="petit">${v.length ? `${v.length} pièce${v.length > 1 ? 's' : ''} à l’étal. Ce qui n’est pas vendu reste en stock.` : 'Ton étal est vide : forge d’abord de quoi vendre.'}</div>${jour}</div>${maison}<button class="b large pied" data-a="ouvrir">Ouvrir la boutique</button>`;
  if (!c) return `<div class="c"><p class="dit">La boutique est fermée pour ce soir.</p><div class="petit">${e.comptoir.ventes} vente${e.comptoir.ventes > 1 ? 's' : ''}, ${e.comptoir.or} or gagné${e.comptoir.or > 1 ? 's' : ''}.${e.comptoir.repartis ? ` ${e.comptoir.repartis > 1 ? `${e.comptoir.repartis} clients sont repartis` : 'Un client est reparti'} les mains vides.` : ''}${v.length ? ` ${v.length > 1 ? `${v.length} pièces restent` : 'Une pièce reste'} en stock pour demain.` : ''}${parole ? `<br>${esc(parole)}` : ''}</div></div><div class="c">${demain}</div>${maison}`;
  const sel = v.find((x) => x.id === marchandise), l = [...v].sort((a, b) => (b.type === c.objet) - (a.type === c.objet));
  return `<div class="c"><b>${CLIENTS[c.type].nom}</b> <span class="petit">cherche ${OBJETS[c.objet].le}${e.clients.length > 1 ? `, encore ${e.clients.length - 1} derrière` : ''}</span><p class="dit" style="margin-top:4px">« ${esc(parole || c.dit)} »</p>${!c.contre && !sel ? `<div class="petit">${v.length ? 'Touche une pièce pour la proposer.' : 'Tu n’as plus rien à vendre.'}</div>` : ''}</div>
  ${c.contre ? `<div class="rang pied"><button class="b" data-a="accepter">Accepter ${c.contre.prix} or</button><button class="b s" data-a="refuser">Refuser</button></div>`
  : `${v.length ? enPages('etal', l.map((x) => casePiece(x, 'marchandise', `${M.valeur(e, x)} or`, x.id === marchandise)), 'grille quatre') : ''}<div class="pied">${sel ? `<div class="grille">${Object.entries(PRIX).map(([k, x]) => `<button class="choix prix" data-a="proposer" data-v="${k}"><b class="dore">${Math.max(1, Math.round(M.valeur(e, sel) * x.mult))} or</b>${x.nom}</button>`).join('')}</div>` : ''}<div class="rang"><button class="b s p" data-a="renvoyer">Désolé, revenez demain</button>${v.length ? '' : '<button class="b s p" data-a="fermer-boutique">Fermer la boutique</button>'}</div></div>`}`;
}
function vueVitrine() {
  const n = e.outils.vitrine, prix = M.prixOutil(e, 'vitrine'), V = M.exposees(e), P = M.prestigeTotal(e), o = e.offre, p = o && M.pieceDe(e, o.id);
  if (!n && e.rep < VITRINE.rep) return `<p class="dit centre">Une vitrine, pour montrer tes plus belles pièces.</p><p class="petit centre">Exposées, elles attirent des clients, de la réputation et des collectionneurs. Il te faudra ${VITRINE.rep} de réputation (tu en as ${e.rep}).</p>`;
  const achat = prix === null ? '' : `<button class="b ${n ? 's ' : ''}large pied" data-a="outil" data-v="vitrine" ${e.or < prix ? 'disabled' : ''}>${n ? 'Agrandir la vitrine' : 'Installer une vitrine'} pour ${prix} or</button>`;
  if (!n) return `<p class="dit centre">Le vitrier attend ton feu vert.</p><p class="petit centre">Une pièce exposée ne se vend plus et ne se porte plus, mais on vient de loin pour la voir. Et certains voudront l’emporter à prix d’or.</p>${achat}`;
  if (p) return `<div class="c parchemin l">${im(V3(p), 74)}<div class="g"><b>${esc(o.nom)}</b><div>« ${esc(M.nomPiece(p))} ! Je vous en offre ${o.prix} or. »</div><div class="petit">Elle en vaut environ ${M.valeur(e, p)}. Si tu la vends, tu ne la reverras plus.</div></div></div><div class="rang pied"><button class="b" data-a="offre-oui">Vendre ${o.prix} or</button><button class="b s" data-a="offre-non">Elle reste ici</button></div>`;
  return `<div class="c"><b>Prestige ${P}</b> <span class="petit">+${Math.round(P * VITRINE.clients * 100)} % de clients, +${Math.round(P / VITRINE.parRep)} réputation par nuit</span></div><div class="grille">${Array.from({ length: n }, (_, i) => (V[i] ? casePiece(V[i], 'piece', `Prestige ${M.prestige(e, V[i])}`) : '<button class="choix" data-a="choix-vitrine"><span class="gros">+</span><b>Exposer</b>une pièce</button>')).join('')}</div>${achat}`;
}
const V3 = (p) => V.imagePiece(p);
function choixVitrine() {
  const l = M.enReserve(e).sort((a, b) => M.prestige(e, b) - M.prestige(e, a));
  ouvrir(`<h2>Que veux-tu exposer ?</h2><p class="petit">Le prestige vient de la beauté, des runes, des gemmes, des matériaux rares, et de ce que la pièce a vécu.</p>${l.length ? enPages('choix-vitrine', l.map((p) => casePiece(p, 'exposer', `Prestige ${M.prestige(e, p)}`)), 'grille quatre') : '<p class="vide">Rien en réserve pour l’instant.</p>'}`);
}
// Une denrée à acheter : si ce n'est pas possible, la case dit pourquoi.
function caseAchat(k) { const d = DENREES[k], non = M.refusAchat(e, k); return `<button class="choix" data-a="acheter" data-v="${k}" ${non ? 'disabled' : ''}><b>${d.nom} : ${e[k]}</b>+${d.lot} pour ${d.prix} or${non ? `<br><span class="manque">${/pleine/.test(non) ? 'Réserve pleine' : non}</span>` : ''}</button>`; }
// Les façons de faire de la place, à un doigt.
const faireDeLaPlace = () => `<div class="rang"><button class="b s p" data-a="aller" data-v="boutique:comptoir">Vendre</button><button class="b s p" data-a="aller" data-v="forge:pieces">Trier</button>${M.prixOutil(e, 'reserve') === null ? '' : `<button class="b s p" data-a="aller" data-v="forge:outils">Agrandir (${M.prixOutil(e, 'reserve')} or)</button>`}</div>`;
// Le bas de l'écran de forge : forger, ou acheter le métal qui manque sans changer d'écran.
function piedForge(non, reste) {
  const base = M.baseDe(choixForge.metal), d = DENREES[base], bouton = (n) => `<button class="b large" data-a="forger" ${n ? 'disabled' : ''}>${n || `Forger (encore ${reste} aujourd’hui)`}</button>`, court = non && e[base] < M.coutMetal(choixForge.type, choixForge.metal) && non.startsWith('Pas assez'), pleine = (court ? M.refusAchat(e, base) : non) === 'La réserve est pleine.';
  if (pleine) return `<div class="pied"><p class="petit centre manque">Réserve pleine : fais de la place.</p>${faireDeLaPlace()}</div>`;
  if (!court) return `<div class="pied">${bouton(non)}</div>`;
  if (M.refusAchat(e, base)) return `<div class="pied"><button class="b large" data-a="aller" data-v="boutique:comptoir">Ni ${d.nom.toLowerCase()}, ni ${d.prix} or : va vendre</button></div>`;
  return `<div class="pied"><button class="b large" data-a="acheter" data-v="${base}">Acheter ${d.lot} ${d.nom.toLowerCase()} pour ${d.prix} or</button></div>`;
}
function vueReserve() {
  return `<div class="c"><b>Réserve</b> <span class="petit">${M.placesPrises(e)} places prises sur ${M.placesMax(e)}</span>${barre(M.placesPrises(e), M.placesMax(e), 'or')}</div>${enPages('reserve', Object.keys(DENREES).filter((k) => M.ouvert(e, DENREES[k])).map(caseAchat), 'grille deux')}${M.placesPrises(e) >= M.placesMax(e) ? `<div class="pied"><p class="petit centre note">Pièces invendues, métaux, vivres et potions se partagent la place.</p>${faireDeLaPlace()}</div>` : ''}`;
}
function vueCommandes() {
  if (!e.commandes.length) return '<p class="vide">Aucune commande pour l’instant. Quand ta réputation grandit, des clients de marque passent commande.</p>';
  return enPages('commandes', e.commandes.map((c) => { const n = M.livrables(e, c).length, j = c.limite - e.jour; return `<div class="c parchemin"><div class="l">${im(V.imagePiece({ type: c.type, style: 'solide', qualite: c.qmin, metal: c.metal, pommeau: 1, etat: 100 }), 52)}<div class="g"><b>${esc(c.client)}</b><div>${c.nombre} × ${OBJETS[c.type].nom.toLowerCase()} ${METAUX[c.metal].de}, au moins ${c.type === 'bouclier' ? QUALITES[c.qmin].nomM : QUALITES[c.qmin].nom}</div><div class="petit">${c.prise ? `${c.livrees} sur ${c.nombre}, ${j > 0 ? `encore ${j} jour${j > 1 ? 's' : ''}` : 'dernier jour !'}` : `À livrer en ${c.duree} jours`}, paie ${c.prix} or</div></div></div>
  ${c.prise ? (n ? `<button class="b large" data-a="choisir-livraison" data-v="${c.id}">Livrer (${n} pièce${n > 1 ? 's' : ''} possible${n > 1 ? 's' : ''})</button>` : '<p class="petit" style="margin:8px 0 0">Rien en réserve qui convienne pour l’instant.</p>') : `<div class="rang"><button class="b" data-a="commande" data-v="${c.id}">Accepter</button><button class="b s" data-a="commande-non" data-v="${c.id}">Refuser</button></div>`}</div>`; }));
}
function livraison(id) {
  const c = e.commandes.find((x) => x.id === Number(id)), l = c ? M.livrables(e, c) : []; if (!l.length) return fermer();
  ouvrir(`<h2>Pour ${esc(c.client)}</h2><p class="petit">Encore ${c.nombre - c.livrees} à livrer. Touche la pièce à donner.</p>${enPages('livraison', l.map((p) => casePiece(p, 'livrer', `${M.valeur(e, p)} or`).replace(`data-v="${p.id}"`, `data-v="${c.id}:${p.id}"`)), 'grille quatre')}`);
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
const blessure = (h) => `${acc(h, 'Blessé', 'Blessée')}${h.repos > 0 ? `, ${h.repos} jour${h.repos > 1 ? 's' : ''} de repos` : ''}`;
const etiquettes = (h) => `${h.eleve ? '<span class="et">Mentor</span>' : ''}${h.mentor ? '<span class="et">Élève</span>' : ''}${h.bravoure ? '<span class="et vert">Bravoure</span>' : h.courage ? '<span class="et vert">Courage</span>' : ''}${M.blesse(h) && !h.mort ? `<span class="et rouge">${blessure(h)}</span>` : ''}`;
function vueGuilde() {
  return `<button class="c l bande" data-a="guilde">${im(V.imageBanniere(e.guilde), 30, 37)}<div class="g"><b>${esc(e.guilde.nom)}</b><div class="petit">${e.heros.length} aventurier${e.heros.length > 1 ? 's' : ''} sur ${M.tailleGuilde(e)}</div></div><span class="petit">Bannière</span></button>${e.heros.length ? enPages('guilde', e.heros.map((h) => `<button class="choix heros" data-a="heros" data-v="${h.id}">${im(V.imageHeros(h), 48, 51)}<span class="g"><b class="coupe nom">${esc(h.nom)}</b><span class="petit">${nomDe(METIERS[h.metier], h)}, niv. ${h.niv}</span>${barre(h.pv, M.pvMax(h))}${h.choixPassif ? '<span class="et dore">Talent !</span>' : ''}${h.arme ? '' : '<span class="et rouge">Sans arme</span>'}${M.blesse(h) ? `<span class="et rouge">${blessure(h)}</span>` : ''}</span></button>`), 'grille deux') : '<p class="vide">Personne n’a encore rejoint ta guilde.</p><button class="b large" data-a="onglet" data-v="recruter">Voir qui est au comptoir</button>'}`;
}
function vueRecruter() {
  const plein = e.heros.length >= M.tailleGuilde(e);
  return e.candidats.length ? enPages('recruter', e.candidats.map((h) => { const p = M.prixRecrue(e, h); return `<div class="c"><div class="l">${im(V.imageHeros(h), 56, 60)}<div class="g"><div class="nom">${esc(h.nom)}</div><div class="petit">${nomDe(METIERS[h.metier], h)} de niveau ${h.niv} : ${METIERS[h.metier].effet}</div><div class="petit">${nomDe(TRAITS[h.trait], h)} : ${(h.f && TRAITS[h.trait].effetF) || TRAITS[h.trait].effet}</div></div></div><button class="b p large" data-a="recruter" data-v="${h.id}" ${plein || e.or < p ? 'disabled' : ''}>${plein ? 'Toutes les chambres sont prises' : p ? `Recruter pour ${p} or` : 'Recruter contre une bonne arme'}</button></div>`; })) : '<p class="vide">Le comptoir est désert. D’autres voyageurs passeront demain.</p>';
}
function vueCellier() {
  const c = CELLIER;
  return `<div class="grille deux">${caseAchat('vivres')}${caseAchat('boissons')}</div><p class="petit centre note">Repas et chopes se servent depuis la fiche d’un héros. Le festin ${c.festin.effet}.</p><button class="b large pied" data-a="servir" data-v="festin:0" ${e.vivres < c.festin.vivres || e.boissons < c.festin.boissons || !e.heros.length ? 'disabled' : ''}>Festin (${c.festin.vivres} vivres, ${c.festin.boissons} boissons)</button>`;
}
function vueSouvenirs() {
  const n = BOSS.filter((k) => e.vaincus[k]), b = Object.keys(e.bestiaire).length;
  return `<button class="c l bande" data-a="trophees">${im(n.length ? V.imageTrophee(n.at(-1)) : V.imageTrophee('croc', true), 78)}<div class="g"><b>Le mur des trophées</b><div class="petit">${n.length ? `${n.length} sur ${BOSS.length} : ${n.map((k) => MONSTRES[k].le).slice(-3).join(', ')}` : `Aucun trophée sur ${BOSS.length} pour l’instant. Le premier : ${MONSTRES[BOSS[0]].nom}.`}</div></div><span class="petit">Voir</span></button>
  <div class="grille deux"><button class="choix" data-a="crypte">${im(V.imageTombe(e.morts.at(-1) || { nom: '', app: {}, niv: 1, mort: { jour: 1 } }), 58, 70)}<b>La crypte</b>${e.morts.length ? `${e.morts.length} tombe${e.morts.length > 1 ? 's' : ''}` : 'Aucune tombe'}</button><button class="choix" data-a="bestiaire">${im(V.imageMonstre('loup'), 70)}<b>Le bestiaire</b>${b} créature${b > 1 ? 's' : ''} connue${b > 1 ? 's' : ''}</button></div>`;
}
function trophees() {
  ouvrir(`<h2>Le mur des trophées</h2>${enPages('trophees', [...BOSS.map((k) => { const v = e.vaincus[k], m = MONSTRES[k]; return `<div class="choix trophee ${v ? 'gagne' : ''}">${im(V.imageTrophee(k, !v), 128)}<b>${v ? m.nom : '?'}</b><span class="petit">${v ? `Jour ${v.jour}${v.par?.length ? `, par ${esc(v.par.join(', '))}` : ''}` : 'Court toujours…'}</span></div>`; }), ...(e.gouffre ? [`<div class="choix trophee gagne"><span class="record">${e.gouffre.record}</span><b>Étage atteint</b><span class="petit">Le gouffre, jour ${e.gouffre.jour}${e.gouffre.par.length ? `, par ${esc(e.gouffre.par.join(', '))}` : ''}</span></div>`] : [])], 'grille deux')}`, true, 'trophees');
}
const equipementDe = (h) => (h.mort ? {} : Object.fromEntries(['arme', 'bouclier', 'armure'].map((q) => [q, h[q] ? M.pieceDe(e, h[q]) : null])));
function ficheHeros(h) {
  const L = h.livre, mort = h.mort, niv = NIVEAUX[h.niv], rang = mort ? [...e.morts].reverse() : e.heros, i = rang.indexOf(h), T = TRAITS[h.trait];
  const l = mort ? [['epitaphe', 'Épitaphe'], ['livre', 'Son livre']] : [['equipement', 'Équipement'], ['talents', 'Talents'], ['livre', 'Son livre']];
  if (!l.some(([k]) => k === vues.heros)) vues.heros = l[0][0];
  const eleve = !mort && h.niv >= NIVEAU_MENTOR && !h.eleve && !h.mentor && M.elevesPossibles(e, h).length;
  const eq = (q, n) => { const p = h[q] && M.pieceDe(e, h[q]); return `<button class="choix" data-a="equiper" data-v="${h.id}:${q}">${p ? `${im(V.imagePiece(p), 50)}<b class="coupe">${esc(M.nomPiece(p))}</b>${puissance(p)}${p.etat < 100 ? barre(p.etat, 100, 'usure') : ''}` : `<span class="gros">+</span><b>${n}</b>Aucun${q === 'bouclier' ? '' : 'e'}`}</button>`; };
  const page = {
    epitaphe: () => `<p class="dit centre rouge">${acc(h, 'Tombé', 'Tombée')} le jour ${mort.jour} ${mort.lieu}, face à ${mort.par}.</p><textarea id="epitaphe" rows="2" maxlength="120" aria-label="Épitaphe" placeholder="Quelques mots pour ne pas oublier…">${esc(h.epitaphe)}</textarea><div class="rang"><button class="b s" data-a="epitaphe" data-v="${h.id}">Graver</button><button class="b" data-a="bougie" data-v="${h.id}" ${h.bougie ? 'disabled' : ''}>${h.bougie ? 'Une bougie brûle' : 'Allumer une bougie'}</button></div>`,
    equipement: () => `<div class="grille">${eq('arme', 'Arme')}${eq('bouclier', 'Bouclier')}${M.ouvert(e, OBJETS.armure) ? eq('armure', 'Armure') : ''}</div>${h.metier === 'mage' ? (() => { const a = h.arme && M.pieceDe(e, h.arme); return `<p class="petit ${a?.type === 'baton' ? '' : 'rouge'}" style="margin:6px 0 0">${a?.type === 'baton' ? `Lance « ${MAGIE.sorts[a.rune || 'arcane'].nom} », ${MAGIE.mana + h.niv} sorts par mission au départ.` : 'Sans bâton, un mage ne lance aucun sort.'}</p>`; })() : ''}<div class="c petit" style="margin:9px 0">Vie ${h.pv}/${M.pvMax(h)}${barre(h.pv, M.pvMax(h))}<div style="margin-top:6px">${niv ? `Encore ${niv.xp - h.xp} réussite${niv.xp - h.xp > 1 ? 's' : ''} avant le niveau ${h.niv + 1}${barre(h.xp - NIVEAUX[h.niv - 1].xp, niv.xp - NIVEAUX[h.niv - 1].xp, 'or')}` : 'Niveau maximum : une légende vivante'}</div></div>
      <div class="grille"><button class="b s p" data-a="servir" data-v="repas:${h.id}">Repas<br><small>${h.trait === 'gourmand' ? 4 : 2} vivres</small></button><button class="b s p" data-a="servir" data-v="chope:${h.id}">Chope<br><small>1 boisson</small></button><button class="b s p" data-a="apparence" data-v="${h.id}">Modifier<br><small>son allure</small></button></div>`,
    talents: () => `${h.choixPassif ? `<h3 class="dore">Quel talent apprendre ?</h3><div class="grille deux">${h.choixPassif.map((k) => `<button class="choix" data-a="passif" data-v="${h.id}:${k}"><b>${PASSIFS[k].nom}</b>${PASSIFS[k].effet}</button>`).join('')}</div>` : ''}<div class="c petit" style="margin-top:4px"><b>${nomDe(T, h)}</b> : ${(h.f && T.effetF) || T.effet}${h.passifs.map((k) => `<br><b class="dore">${PASSIFS[k].nom}</b> : ${PASSIFS[k].effet}`).join('')}${h.serment ? `<br><b class="rouge">Serment</b> : +30 % de force contre ${MONSTRES[h.serment].le}` : ''}${h.passifs.length || h.choixPassif ? '' : '<br>Un premier talent s’apprend au niveau 3.'}</div>${vueMentor(h)}`,
    livre: () => `<p class="petit" style="margin:0 0 6px">${L.missions} mission${L.missions > 1 ? 's' : ''}, ${L.reussites} réussie${L.reussites > 1 ? 's' : ''}, ${L.blessures} blessure${L.blessures > 1 ? 's' : ''} grave${L.blessures > 1 ? 's' : ''}${L.compagnons.length ? `<br>Compagnons : ${esc(L.compagnons.join(', '))}` : ''}</p>${histoire(L.lignes)}${tableau(L.tues, 'Monstres vaincus')}
      ${L.armes.length ? `<h3>Pièces portées</h3><div class="rang">${L.armes.map((x) => { const p = M.pieceDe(e, x.id); return p ? `<button class="b s p" data-a="piece" data-v="${p.id}">${esc(M.nomPiece(p))}</button>` : `<span class="et">${esc(x.nom)}, plus en ta possession</span>`; }).join('')}</div>` : ''}`,
  }[vues.heros]();
  const fleche = (d, t, n) => (rang.length > 1 ? `<button class="fleche" data-a="heros" data-v="${rang[(i + d + rang.length) % rang.length].id}" aria-label="${n}">${t}</button>` : '');
  ouvrir(`<div class="l tete">${fleche(-1, '‹', 'Héros précédent')}${im(V.imageEnPied(h, equipementDe(h), mort), 104, 104)}<div class="g"><h2>${esc(h.nom)}</h2>${h.titre ? `<div class="dore"><i>${esc(h.titre)}</i></div>` : ''}<div class="petit">${nomDe(METIERS[h.metier], h)}, niveau ${h.niv}<br>${M.nomNiveau(h)}</div>${h.devise ? `<div class="petit"><i>« ${esc(h.devise)} »</i></div>` : ''}<div>${etiquettes(h)}</div></div>${fleche(1, '›', 'Héros suivant')}</div>
  ${ongletsVue('heros', l, h.id, h.choixPassif || eleve ? ['talents'] : [])}${page}`, true, `heros:${h.id}:${vues.heros}`);
}
function vueMentor(h) {
  const m = h.mentor && trouver(h.mentor), x = h.eleve && trouver(h.eleve), l = M.elevesPossibles(e, h);
  if (m) return `<div class="c l">${im(V.imageHeros(m), 48, 51)}<div class="g"><b>Élève de ${esc(m.nom)}</b><div class="petit">Ensemble en mission, ${esc(h.nom)} apprend deux fois plus vite, et son mentor peut le sauver une fois.</div></div></div>`.replace('peut le sauver', h.f ? 'peut la sauver' : 'peut le sauver');
  if (x) return `<div class="c l">${im(V.imageHeros(x), 48, 51)}<div class="g"><b>Mentor de ${esc(x.nom)}</b><div class="petit">Faites-les partir ensemble. L’apprentissage se termine au niveau 3.</div></div></div>`;
  if (h.niv < NIVEAU_MENTOR) return '';
  return `<h3>Prendre un élève</h3>${l.length ? `<div class="grille deux">${l.map((y) => `<button class="choix" data-a="eleve" data-v="${h.id}:${y.id}">${im(V.imageHeros(y), 48, 51)}<b>${esc(y.nom)}</b>niveau ${y.niv}</button>`).join('')}</div>` : '<p class="petit">Il faut une recrue de niveau 1 ou 2 dans la guilde.</p>'}`;
}
function guilde() {
  const g = e.guilde;
  ouvrir(`<div class="l">${im(V.imageBanniere(g), 72, 89)}<div class="g"><h3 style="margin-top:0">Nom de la guilde</h3><input type="text" id="nom-guilde" maxlength="28" value="${esc(g.nom)}" autocomplete="off"></div></div><h3>Emblème</h3><div class="grille">${EMBLEMES.map((k, i) => `<button class="choix" data-a="banniere" data-v="embleme:${i}" aria-pressed="${g.embleme === i}" aria-label="Emblème ${i + 1}">${im(V.imageEmbleme(i), 36)}</button>`).join('')}</div><h3>Couleur</h3><div class="pastilles">${COULEURS_GUILDE.map((c, i) => `<button style="background:${c}" data-a="banniere" data-v="couleur:${i}" aria-pressed="${g.couleur === i}" aria-label="Couleur ${i + 1}"></button>`).join('')}</div><button class="b large" data-a="guilde-finie">Hisser la bannière</button>`, false);
}
function choixPiece(h, q) {
  const l = M.enReserve(e).filter((p) => OBJETS[p.type].emplacement === q).sort((a, b) => b.qualite - a.qualite || b.etat - a.etat), a = h[q];
  ouvrir(`<h2>Pour ${esc(h.nom)}</h2>${l.length ? enPages(`choix-${q}`, l.map((p) => `<button class="c l" data-a="donner" data-v="${h.id}:${q}:${p.id}">${im(V.imagePiece(p), 48)}<div class="g"><div class="nom">${esc(M.nomPiece(p))}</div><div class="petit">${qual(p)}, ${puissance(p).toLowerCase()}, état ${p.etat} %, vaut ${M.valeur(e, p)} or</div></div></button>`)) : `<p class="vide">Rien en réserve. Il faut forger ${q === 'arme' ? 'une épée, une hache ou un bâton' : q === 'armure' ? 'une armure' : 'un bouclier'}.</p>`}${a ? `<button class="b s large" data-a="donner" data-v="${h.id}:${q}:0">Reprendre ${esc(M.nomPiece(M.pieceDe(e, a)))}</button>` : ''}<button class="b s large" data-a="heros" data-v="${h.id}">Retour</button>`, false);
}
function apparence(h) {
  const past = (k, t) => `<h3>${t}</h3><div class="pastilles">${APPARENCE[k].map((c, i) => `<button style="background:${c}" data-a="look" data-v="${h.id}:${k}:${i}" aria-pressed="${h.app[k] === i}" aria-label="${t} ${i + 1}"></button>`).join('')}</div>`;
  const mots = (k, t, l, v) => `<h3>${t}</h3><div class="pastilles mots">${l.map((c, i) => `<button data-a="look" data-v="${h.id}:${k}:${i}" aria-pressed="${v === i}">${c}</button>`).join('')}</div>`;
  const page = {
    nom: () => `<h3>Nom</h3><input type="text" id="nom-heros" maxlength="18" value="${esc(h.nom)}" autocomplete="off"><h3>Devise</h3><input type="text" id="devise" maxlength="40" placeholder="Jamais sans mon bouclier…" value="${esc(h.devise)}" autocomplete="off">${mots('f', 'On dit', ['il', 'elle'], Number(h.f))}`,
    visage: () => past('peau', 'Peau') + mots('barbe', 'Barbe', ['Sans', 'Avec'], h.app.barbe), cheveux: () => mots('coiffure', 'Coiffure', APPARENCE.coiffure.map((c) => NOMS_COIFFURE[c]), h.app.coiffure) + past('cheveux', 'Couleur des cheveux'), tenue: () => past('tenue', 'Tenue'),
  }[vues.look]();
  ouvrir(`<div class="centre">${im(V.imageEnPied(h, {}), 119, 119)}</div>${ongletsVue('look', [['nom', 'Nom'], ['visage', 'Visage'], ['cheveux', 'Cheveux'], ['tenue', 'Tenue']], h.id)}${page}<button class="b large pied" data-a="look-fini" data-v="${h.id}">C’est parfait</button>`, false, `look:${h.id}:${vues.look}`);
}
function crypte() {
  ouvrir(`<h2>La crypte</h2><p class="petit">Ici reposent celles et ceux qui ne sont pas revenus. Touche une tombe pour rouvrir son livre.</p>${e.morts.length ? enPages('crypte', [...e.morts].reverse().map((h) => `<button data-a="heros" data-v="${h.id}">${im(V.imageTombe(h), 96, 116)}<b>${esc(h.nom)}</b><br><span class="petit">niveau ${h.niv}, jour ${h.mort.jour}</span></button>`), 'tombes') : '<p class="vide">Aucune tombe pour l’instant. Prends soin de ta guilde.</p>'}`);
}
function bestiaire() {
  const u = vues.bestiaire === 'uniques', l = Object.entries(MONSTRES).filter(([, m]) => !!m.unique === u).map(([k, m]) => { const n = e.bestiaire[k], v = e.vaincus[k]; return `<div class="c l">${im(V.imageMonstre(k, !n && !u), 60)}<div class="g"><b>${n || u ? m.nom : 'Inconnu'}</b>${n ? ` <span class="petit">vaincu ${n} fois</span>` : ''}<div class="petit">${n || u ? m.desc : 'Tes héros ne l’ont pas encore vaincu.'}${m.pouvoir ? `<br><span class="rouge">${m.pouvoir}</span>` : ''}${n && m.craint ? `<br><span style="color:${RUNES[m.craint].coul}">Craint ${{ feu: 'le feu', foudre: 'la foudre', poison: 'le poison', glace: 'la glace', tenebres: 'les ténèbres', lumiere: 'la lumière' }[m.craint]}.</span>` : ''}${n && m.peur && !u ? '<br><span class="rouge">Fait peur.</span>' : ''}${v ? `<br><span class="dore">Abattu le jour ${v.jour} par ${esc(v.par.join(' et '))}.</span>` : ''}</div></div></div>`; });
  ouvrir(`<h2>Le bestiaire</h2>${ongletsVue('bestiaire', [['uniques', 'Monstres uniques'], ['communs', 'Monstres communs']])}${enPages(`bestiaire-${vues.bestiaire}`, l)}`, true, `bestiaire:${vues.bestiaire}`);
}

// --- Missions ---
// Les missions d'un lieu de la carte : la sienne, et les pièces qu'on y a laissées.
const missionsDe = (k) => M.missions(e).filter((m) => m.id === k || (m.id.startsWith('retrouver:') && e.perdus.find((q) => `retrouver:${q.id}` === m.id)?.mission === k));
function vueLieu() {
  if (!lieuVu) return `<p class="dit centre">Touche un lieu de la carte.</p><p class="petit centre" style="margin:0">Une seule expédition par nuit. Partir ou dormir termine la journée${e.clients.length || !e.ouverte ? ', et les clients qui attendent s’en iront' : ''}.${e.vaincus.mere ? '<br><i>La braise de ton grand-père brûle de nouveau, plus haut que jamais. Il reste le gouffre, et sa profondeur sans fin.</i>' : e.vaincus.roi ? `<br><i>${e.vaincus.dragon ? 'Brasenoire attend à son sommet, avec la dernière lame de ton grand-père.' : 'Une dragonne gronde au Nord. Tant que Cendrefeu vit, personne n’atteindra son sommet.'}</i>` : e.vaincus.gorm ? '<br><i>Au nord du col, les tombes sont ouvertes. Il faudra de l’argent, et de la lumière.</i>' : ''}</p><button class="b s large pied" data-a="dormir">Aller dormir sans mission</button>`;
  const l = missionsDe(lieuVu), m = l[choixLieu] || l[0], x = '<button class="fleche" data-a="lieu" data-v="" aria-label="Fermer la fiche">×</button>';
  if (!m) return `<div class="l"><div class="g"><p class="dit">${D.LIEUX[lieuVu][2]} est un endroit sûr, maintenant.</p><p class="petit" style="margin:0">Son maître a été vaincu. Il n’y a plus rien à y faire.</p></div>${x}</div>`;
  const bloque = m.niveau && !e.heros.some((h) => h.niv >= m.niveau), s = [...new Set(m.salles.flat())];
  return `<div class="l">${im(V.imageMonstre(s.at(-1)), 54)}<div class="g"><div class="nom">${esc(m.nom)}</div><div>${m.unique ? '<span class="et dore">Boss</span>' : ''}${m.niveau ? `<span class="et ${bloque ? 'rouge' : 'vert'}">Niveau ${m.niveau} exigé</span>` : ''}${m.mortel ? '<span class="et rouge">Mortel</span>' : '<span class="et vert">Sans danger de mort</span>'}${m.menace ? `<span class="et rouge">${MENACES[m.menace]}</span>` : ''}${m.sansfin ? `<span class="et dore">Sans fin</span>${e.gouffre ? `<span class="et">Record : étage ${e.gouffre.record}</span>` : ''}` : ''}${m.plafond ? `<span class="et">Forme jusqu’au niveau ${m.plafond}</span>` : ''}</div></div>${x}</div>
  <p class="petit texte">${m.menace ? `On y est trop venu : ennemis plus forts, mais +${Math.round(m.menace * DIFFICULTE.menace.or * 100)} % d’or. Le lieu se calme si on l’évite.` : esc(m.texte)}</p><div class="gains">${m.sansfin ? `<span class="et">Toujours plus d’or à chaque étage</span><span class="et">Trésor tous les ${GOUFFRE.palier} étages</span>` : `<span class="et">${m.or[0]} à ${m.or[1]} or</span><span class="et">+${m.rep} réputation</span>${m.mithril ? `<span class="et">${ic('mithril')} Mithril</span>` : ''}${butin(m, 20)}`}</div>
  <div class="rang pied">${l.length > 1 ? `<button class="b s" data-a="autre-mission">Autre mission ici (${l.length - 1})</button>` : ''}<button class="b" data-a="mission" data-v="${m.id}">Choisir l’équipe</button></div>`;
}
function preparer(id) {
  const m = M.mission(e, id); if (!m) return fermer();
  missionVue = id; equipe = equipe.filter((i) => e.heros.some((h) => h.id === i && !M.blesse(h)));
  const non = M.empechement(e, m, equipe);
  let avis = '<b class="petit">Choisis qui part pour connaître les chances.</b>';
  if (equipe.length) {
    const s = M.estimer(e, m, equipe, consigne), ch = s.succes > 0.9 ? ['Très bonnes chances', 'vert'] : s.succes > 0.65 ? ['Bonnes chances', 'vert'] : s.succes > 0.35 ? ['Issue incertaine', 'dore'] : s.succes > 0.1 ? ['Peu de chances', 'rouge'] : ['Quasi impossible', 'rouge'];
    const mo = !m.mortel ? 'Personne ne peut y mourir.' : s.mort < 0.02 ? 'Risque de mort très faible.' : s.mort < 0.15 ? 'Quelqu’un pourrait ne pas revenir.' : s.mort < 0.5 ? 'Fort risque de mort définitive.' : 'C’est une mort presque certaine.';
    avis = `<b class="${m.sansfin ? (s.etage > 3 ? 'vert' : 'dore') : ch[1]}">${m.sansfin ? `Cette équipe devrait nettoyer ${s.etage > 1 ? `environ ${s.etage} étages` : 'un étage, guère plus'}` : ch[0]}</b><div class="${s.mort >= 0.02 ? 'rouge' : 'petit'}">${mo}</div>`;
  }
  const peur = m.salles.flat().some((k) => MONSTRES[k].peur) || m.sombre;
  ouvrir(`<h2>${esc(m.nom)}</h2><div class="rang" style="margin:0">${[...new Set(m.salles.flat())].map((k) => `<span class="et">${im(V.imageMonstre(k), 26)} ${MONSTRES[k].nom}</span>`).join('')}</div>${peur ? '<p class="petit rouge" style="margin:5px 0 0">Il y a de quoi avoir peur : une chope ou un festin aiderait.</p>' : ''}
  <h3>Qui part ? <span class="petit">${M.tailleEquipe(e)} au maximum</span></h3>${e.heros.length ? enPages('membres', e.heros.map((h) => `<button class="choix" data-a="membre" data-v="${h.id}" aria-pressed="${equipe.includes(h.id)}" ${M.blesse(h) ? 'disabled' : ''}>${im(V.imageHeros(h), 48, 51)}<b class="coupe">${esc(h.nom)}</b><span class="petit">niv. ${h.niv}, ${h.pv}/${M.pvMax(h)} vie</span>${h.mentor && trouver(h.mentor) ? `<span class="petit coupe">élève de ${esc(trouver(h.mentor).nom)}</span>` : ''}${M.blesse(h) ? `<br><span class="rouge">${blessure(h)}</span>` : h.arme ? '' : '<br><span class="rouge">Sans arme</span>'}</button>`), 'grille') : '<p class="vide">Recrute d’abord quelqu’un à la taverne.</p>'}
  <div class="grille" style="margin-top:9px">${Object.entries(CONSIGNES).map(([k, x]) => `<button class="choix prix" data-a="consigne" data-v="${k}" aria-pressed="${consigne === k}"><b>${x.nom}</b></button>`).join('')}</div><p class="petit centre" style="margin:4px 0 6px">${CONSIGNES[consigne].effet}.</p>
  <div class="c avis">${avis}</div><div class="rang" style="margin:0"><button class="b s" data-a="fermer">Retour</button><button class="b" data-a="partir" ${non ? 'disabled' : ''}>${non || 'Partir en expédition'}</button></div>`, false); $('#voile').dataset.fermable = 1;
}
async function expedition() {
  if (occupe) return; occupe = true; fermer(); sauver();
  await jouerExpedition($('#plein'), e, sauver);
  const b = M.terminer(e); parole = null; sauver(); occupe = false; lieu = 'forge'; onglets.forge = 'forger'; lieuVu = null; rendre(); bilan(b);
}
function bilan(b) {
  const T = { victoire: 'Mission réussie', retraite: 'Repli', echec: 'Repoussés', aneanti: 'Personne n’est revenu' };
  if (b.niveaux.length) Son.jouer('niveau');
  ouvrir(`<h2>${T[b.fin]}</h2><p class="petit" style="margin:0 0 10px">${esc(b.mission)}</p><div class="pages" data-cle="bilan"><div class="page">
  ${b.morts.map((n) => `<div class="c rouge"><b>${esc(n)} est mort au combat.</b><div class="petit">Son livre repose désormais dans la crypte.</div></div>`.replace(' est mort au combat', e.morts.find((h) => h.nom === n)?.f ? ' est morte au combat' : ' est mort au combat')).join('')}
  ${b.etage ? `<div class="c dore"><b>Étage ${b.etage} du gouffre</b>${b.record ? ' : nouveau record !' : ''}${b.fin === 'retraite' ? `<div class="petit">Dans la fuite, il ne reste que ${b.or} or.</div>` : ''}</div>` : ''}
  ${b.fin === 'victoire' ? `<div class="c">+${b.or} or${b.fer ? `, +${b.fer} fer` : ''}${b.acier ? `, +${b.acier} acier` : ''}${b.argent ? `, +${b.argent} argent` : ''}${b.mithril ? `, +${b.mithril} mithril` : ''}, +${b.rep} réputation${b.chefs ? `<div class="petit dore">Prime : ${b.chefs > 1 ? `${b.chefs} ennemis redoutables abattus` : 'un ennemi redoutable abattu'}</div>` : ''}</div>` : ''}${b.tresors?.length ? `<div class="c dore"><b>Trésors rapportés</b><div class="rang" style="margin-top:7px">${b.tresors.map(([k, n]) => `<span class="et">${im(V.imageTresor(k), 34)} ${TRESORS[k].nom} ×${n}</span>`).join('')}</div></div>` : ''}
  ${b.unique ? `<div class="c dore centre">${im(V.imageTrophee(b.unique), 150)}<b>${MONSTRES[b.unique].nom} est vaincu${['soie', 'mere'].includes(b.unique) ? 'e' : ''} !</b><div class="petit">${{ grumbar: 'Et sous son trône, l’enclume de ton grand-père. Chapitre 2 : tu sais maintenant forger l’acier, et trois héros peuvent partir ensemble.', croc: 'Sa tête trône au mur de la taverne. Avec son cuir, tu peux forger des armures. Et le chemin de la mine est libre.', soie: 'Les toiles du marais tombent une à une. On peut de nouveau atteindre le vieux pont, où Gorm attend.', gorm: 'Le pont est libre, et ton nom voyage vers le Nord avec les marchands. Chapitre 3 : au-delà du col, les morts sortent de terre. Tu peux acheter et forger l’argent, qui les tient couchés. Et au-dessus des crêtes, une ombre ailée s’est réveillée.', roi: 'Sur la dernière pierre, quelqu’un a gravé son nom. Il l’a lu longtemps, puis il a posé sa couronne et s’est rendormi. Chapitre 4 : dans sa main, une clé. Celle de la cité des nains, où l’on forge le mithril. Et au Nord, quelque chose de très vieux a senti mourir son petit.', dragon: 'Cendrefeu ne brûlera plus rien. Ses écailles feront les plus belles pièces de ta vie. Sous son trésor s’ouvre un puits : le gouffre sans fond.', mere: 'Brasenoire s’éteint comme un feu qu’on couvre. Sous elle, une épée encore tiède, au poinçon de ton grand-père : la Dernière Braise. Il t’attendait devant la forge au retour. Il n’a rien dit. Il a pris le marteau, et il te l’a tendu. Fin de l’histoire… mais la forge, elle, ne s’éteint pas.' }[b.unique]}</div></div>` : ''}
  ${(b.eveils || []).map(([n, q, t]) => `<div class="c dore"><b>${esc(n)} s’éveille !</b><div class="petit">La voilà ${q}. On la surnomme « ${esc(t)} ».</div></div>`).join('')}
  ${b.niveaux.map(([n, v]) => `<div class="c vert"><b>${esc(n)} passe au niveau ${v} !</b>${v === 3 || v === 5 ? '<div class="petit">Un talent l’attend à la taverne.</div>' : v === 4 ? '<div class="petit">Peut maintenant prendre un élève.</div>' : ''}</div>`).join('')}
  ${b.lignes.map((n) => `<p class="dit">${esc(n)}</p>`).join('')}
  ${b.retrouve.map((n) => `<div class="c dore"><b>${esc(n)}</b> revient à la forge.</div>`).join('')}
  ${b.conseil ? `<p class="dit">${esc(b.conseil)}</p>` : ''}</div></div><button class="b large" data-a="matin">Jour ${e.jour}, rallumer le feu</button>`, false);
}

// --- Accueil et réglages ---
function accueil() {
  enJeu = false; const p = $('#plein'), v = M.verifierPartie(lire(CLE));
  p.innerHTML = `<div class="cadre"><canvas></canvas><div id="accueil"><h1>La Dernière Braise</h1><div id="charge" class="petit centre" aria-live="polite"></div>${v ? `<button class="b" data-a="continuer">Continuer (jour ${lire(CLE).jour})</button>` : ''}<button class="b ${v ? 's' : ''}" data-a="nouvelle">Nouvelle partie</button>${N.compte ? `<p class="petit centre">Compte : ${esc(N.compte.pseudo)}</p>` : v ? '' : '<button class="lien" data-a="compte">J’ai déjà un compte</button>'}</div></div>`; p.hidden = false;
  const k = p.querySelector('canvas'), c = k.getContext('2d'); let av = 0;
  (function image(ms) {
    if (!k.isConnected) return; requestAnimationFrame(image); if (ms - av < 32) return; av = ms;
    const r = k.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (k.width !== Math.round(r.width * d)) { k.width = Math.round(r.width * d); k.height = Math.round(r.height * d); }
    if ($('#charge')) $('#charge').textContent = W.etat.pret || W.etat.echec || reglages.simples ? '' : `On prépare le feu… ${Math.round(W.etat.avance * 100)} %`;
    if (W.etat.pret) { c.clearRect(0, 0, k.width, k.height); S3.montrer('accueil', k.parentElement, k, e, 0.033); return; }
    const s = k.width / 360, H = k.height / s, t = ms / 1000, y = H * 0.68; c.setTransform(s, 0, 0, s, 0, 0);
    D.decorDonjon(c, 360, H, 'foret', t, y); D.lueur(c, 180, y - 10, 230, '255,130,50', 0.62 + Math.sin(t * 8) * 0.05);
    D.dessinerHeros(c, { id: 1, niv: 4, metier: 'guerrier', app: { peau: 1, cheveux: 4, coiffure: 2, tenue: 0, barbe: 0 } }, 72, y + 12, 1.25, { t, regard: 2.5, arme: { type: 'epee', qualite: 4, pommeau: 0, etat: 100 } });
    D.dessinerHeros(c, { id: 2, metier: 'rodeur', app: { peau: 3, cheveux: 0, coiffure: 4, tenue: 1, barbe: 1 } }, 292, y + 14, 1.25, { t, regard: -2.5, bouclier: { type: 'bouclier', qualite: 2, pommeau: 3, etat: 100 } });
    for (const g of [-0.5, 0.5]) { c.save(); c.translate(180, y + 12); c.rotate(g * 2.6); const b = c.createLinearGradient(-7, 0, 7, 0); b.addColorStop(0, '#8a5a34'); b.addColorStop(1, '#2f1a0e'); c.fillStyle = b; c.beginPath(); c.roundRect(-7, -34, 14, 68, 6); c.fill(); c.restore(); }
    D.flamme(c, 180, y + 8, 1.75, t);
  })(0);
}

// --- Le compte joueur : la partie suit d'un appareil à l'autre ---
let minNuage = 0, refuse = false;
function prevoir() { if (N.compte && !minNuage) minNuage = setTimeout(() => { minNuage = 0; synchroniser(); }, 25000); }
const tranquille = () => $('#voile').hidden && (!enJeu || $('#plein').hidden);
async function synchroniser(voulu) {
  if (!N.compte || (refuse && !voulu)) return;
  const avant = N.compte.pseudo, r = await N.accorder(() => (M.verifierPartie(e) ? e : lire(CLE)));
  if (r.parti) { if (avant && !N.compte) bulle('Tu as été déconnecté de ton compte.'); return; }
  if (r.panne) { if (voulu) bulle('Le serveur ne répond pas. Ta partie reste ici, elle partira plus tard.'); return; }
  if (r.prendre || r.conflit) {
    if (!voulu && !tranquille()) return prevoir();
    const f = r.prendre || r.conflit; if (!M.verifierPartie(f.partie)) { if (voulu) bulle('La partie du compte est illisible.'); return; }
    if (r.prendre) return prendre(f);
    const ici = e || lire(CLE), carte = (p, a, n) => `<button class="choix" data-a="${a}"><b>${n}</b><span class="gros">Jour ${p.jour}</span><span class="petit">${p.or} or, ${p.rep} réputation<br>${p.heros.length} héros, ${p.morts.length} tombe${p.morts.length > 1 ? 's' : ''}</span></button>`; attente = f; refuse = true;
    return ouvrir(`<h2>Deux parties différentes</h2><p class="dit">Laquelle veux-tu continuer ?</p><p class="petit">L’autre sera remplacée partout.</p><div class="grille deux">${carte(ici, 'garder-ici', 'Celle d’ici')}${carte(f.partie, 'garder-compte', 'Celle du compte')}</div><button class="b s large pied" data-a="fermer">Décider plus tard</button>`, false);
  }
  if (voulu) bulle('Partie sauvegardée sur ton compte.'); if (!$('#voile').hidden && cleFenetre === 'menu:compte') menu();
}
let attente = null;
function prendre(f) {
  refuse = false; N.pris(f); const p = M.migrer(f.partie); ecrire(CLE, p); fermer();
  if (enJeu) { e = p; lieuVu = null; equipe = []; parole = null; marchandise = null; jumelle = derniereForge = null; entrer(); } else { e = null; accueil(); }
  bulle(`Partie du compte chargée : jour ${p.jour}.`);
}
function vueCompte() {
  const c = N.compte; if (c) return `<div class="c l"><div class="g"><b>${esc(c.pseudo)}</b><div class="petit">${c.envoi ? `Dernière sauvegarde : ${new Date(c.envoi).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}${c.sale ? ', la suite partira bientôt' : ''}.` : 'Pas encore de sauvegarde.'}</div></div></div><p class="petit">Ta partie part toute seule sur ton compte. Connecte-toi sur un autre appareil pour la retrouver.</p><div class="rang"><button class="b s" data-a="nuage">Sauvegarder</button><button class="b s" data-a="deconnexion">Se déconnecter</button></div>`;
  return `<p class="petit">Facultatif : pour retrouver ta partie sur un autre appareil. C’est le même compte pour tous les jeux du studio.</p><input id="pseudo" type="text" maxlength="20" placeholder="Pseudo" aria-label="Pseudo" autocomplete="username" autocapitalize="off" spellcheck="false"><input id="mdp" type="password" maxlength="70" placeholder="Mot de passe" aria-label="Mot de passe" autocomplete="current-password"><div class="rang" style="margin-top:8px"><button class="b" data-a="connexion">Se connecter</button><button class="b s" data-a="inscription">Créer un compte</button></div>`;
}
async function entrerCompte(f, b) {
  const p = $('#pseudo').value, m = $('#mdp').value; if (!p.trim() || !m) return bulle('Il faut un pseudo et un mot de passe.');
  b.disabled = true; const r = await f(p, m); if (b.isConnected) b.disabled = false; if (r) return bulle(r);
  bulle(`Bienvenue, ${N.compte.pseudo} !`); fermer(); refuse = false; await synchroniser(true); if (!enJeu && $('#voile').hidden) accueil();
}
function lettre() {
  ouvrir(`<h2>Une lettre, posée sur l’enclume</h2><p class="dit">« Mon petit,<br>Grumbar et ses gobelins ont pris ma première enclume, et mes jambes ne me porteront plus jusqu’à la mine. Il reste ici un marteau, un peu de fer et une braise qui refuse de mourir.<br><br>Souffle dessus. Forge honnêtement. Et souviens-toi : une épée n’est rien sans la main qui la porte. »</p><p class="petit">Forge de jour, vends l’après-midi, puis choisis le soir qui partira en mission. Chaque pièce peut te rendre riche, ou ramener quelqu’un vivant.</p><button class="b large" data-a="fermer">Rallumer la forge</button>`, false);
}
function menu() {
  const page = {
    son: () => `<label>Bruitages<input type="range" min="0" max="1" step="0.05" id="v-sons" value="${reglages.sons}"></label><label>Musique<input type="range" min="0" max="1" step="0.05" id="v-musique" value="${reglages.musique}"></label><div class="l" style="margin-top:6px"><div class="g"><b>Graphismes</b><div class="petit">${reglages.simples ? 'Simples : dessins à plat, pour les téléphones qui peinent.' : W.etat.echec ? 'Ce téléphone n’affiche pas la 3D : dessins à plat.' : 'En 3D. Si le jeu rame, passe aux simples.'}</div></div><button class="b s p" data-a="graphismes">${reglages.simples ? 'Passer en 3D' : 'Passer aux simples'}</button></div><div class="c petit" style="margin-top:9px">${e.stats.forgees} pièces forgées, ${e.stats.ventes} vendues pour ${e.stats.or} or, ${e.stats.missions} expéditions.</div>`,
    partie: () => '<p class="petit">La partie reste sur cet appareil. Pour la déplacer, copie ce code et colle-le sur l’autre.</p><textarea id="code" rows="3" autocomplete="off" spellcheck="false" aria-label="Code de la partie"></textarea><div class="rang"><button class="b s p" data-a="exporter">Copier ma partie</button><button class="b s p" data-a="importer">Charger ce code</button></div>',
    compte: vueCompte,
    installer: () => `<p><b>iPhone :</b> dans Safari, Partager puis « Sur l’écran d’accueil ».</p><p><b>Android :</b> ${dansAppli ? 'tu joues déjà dans l’application.' : 'installe l’application du jeu, ou passe par le menu du navigateur puis « Installer l’application ».'}</p>${dansAppli ? '' : '<a class="b s large lienb" href="la-derniere-braise.apk" download>Télécharger l’appli Android (.apk)</a><p class="petit">Android demandera d’autoriser l’installation : c’est normal, elle ne vient pas du Play Store. Tes parties passent de l’une à l’autre avec ton compte.</p>'}`,
  }[vues.menu]();
  ouvrir(`<h2>Menu</h2>${ongletsVue('menu', [['son', 'Réglages'], ['compte', 'Compte'], ['partie', 'Partie'], ['installer', 'Installer']])}${page}<button class="b s large pied" data-a="accueil">Retour au titre</button><button class="b s large" data-a="fermer">Fermer</button>`, false, `menu:${vues.menu}`); $('#voile').dataset.fermable = 1;
}
function demander(texte, oui, action, v = '') { ouvrir(`<h2>${texte}</h2><button class="b danger large" data-a="${action}" data-v="${v}">${oui}</button><button class="b s large" data-a="fermer">Annuler</button>`, false); }

// --- Les actions ---
const piece = (v) => M.pieceDe(e, Number(v));
const fait = (r, ok, son = 'touche') => { if (r) { bulle(r); Son.jouer('non'); return false; } if (ok) bulle(ok); Son.jouer(son); sauver(); rendre(); return true; };
function poser(v, f, ok, son) { const [i, k] = v.split(':'), p = piece(i); lireNomPiece(p); fait(f(e, p, k), ok, son); finition(p); }
function lireNomPiece(p) { if ($('#nom-piece')) p.nom = $('#nom-piece').value.trim(); }
function lireNomHeros(h) { const n = $('#nom-heros')?.value.trim(); if (n) h.nom = n; if ($('#devise')) h.devise = $('#devise').value.trim(); }
const ACTIONS = {
  compte: () => ouvrir(`<h2>Mon compte</h2>${vueCompte()}`), connexion: (v, b) => entrerCompte(N.connexion, b), inscription: (v, b) => entrerCompte(N.inscription, b),
  deconnexion: () => { N.deconnexion(); bulle('Déconnecté. Ta partie reste sur cet appareil.'); menu(); }, nuage: () => { N.salir(); synchroniser(true); },
  'garder-ici': async () => { const f = attente; fermer(); refuse = false; const r = await N.envoyer(e || lire(CLE), f); bulle(r.ok ? 'C’est cette partie qui continue.' : 'Le serveur ne répond pas. On te redemandera.'); }, 'garder-compte': () => prendre(attente),
  graphismes: () => { reglages.simples = !reglages.simples; ecrire(`${CLE}:reglages`, reglages); sauver(); location.reload(); },
  fermer, aller: (v) => { const [l, o] = v.split(':'); if (l !== lieu) lieuVu = null; else if (!o && ONGLETS[l].length) onglets[l] = ONGLETS[l][0][0]; lieu = l; if (o) onglets[l] = o; rendre(); }, reglages: menu, accueil: () => { fermer(); accueil(); },
  onglet: (v) => { onglets[lieu] = v; rendre(); }, etape: (v) => { etape = v; rendre(); }, filtre: (v) => { filtre = v; rendre(); }, nouvelles, page: (v, b) => { const z = b.parentElement.previousElementSibling; z.scrollTo({ left: (Math.round(z.scrollLeft / z.clientWidth) + Number(v)) * z.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
  vue: (v) => { const [k, o, i] = v.split(':'); if (k === 'finition') lireNomPiece(piece(i)); if (k === 'look') { lireNomHeros(trouver(Number(i))); sauver(); } vues[k] = o; ({ magie: rendre,  finition: () => finition(piece(i)), piece: () => fichePiece(piece(i)), heros: () => ficheHeros(trouver(Number(i))), look: () => apparence(trouver(Number(i))), menu, bestiaire })[k](); },
  lieu: (v) => { lieuVu = v && v !== lieuVu ? v : null; choixLieu = 0; rendre(); }, 'autre-mission': () => { choixLieu = (choixLieu + 1) % missionsDe(lieuVu).length; rendre(); }, 'choisir-livraison': livraison,
  type: (v) => { choixForge.type = v; etape = 'metal'; rendre(); }, style: (v) => { choixForge.style = v; rendre(); }, metal: (v) => { choixForge.metal = v; etape = 'style'; rendre(); }, forger,
  embaucher: () => fait(M.embaucher(e), 'Bienvenue à la forge !', 'gagne'), modele: (v) => { const [i, t, x] = v.split(':'); fait(M.confier(e, Number(i), t || null, x)); },
  commande: (v) => { M.accepterCommande(e, Number(v)); fait(null, 'Commande acceptée.', 'or'); }, 'commande-non': (v) => { M.refuserCommande(e, Number(v)); fait(null); }, livrer: (v) => { const [c, p] = v.split(':').map(Number), r = M.livrer(e, c, p); if (r) fait(null, r.prix ? `Commande honorée : ${r.prix} or !` : `Encore ${r.reste} à livrer.`, r.prix ? 'gagne' : 'or'); livraison(c); },
  ecrire: (v) => fait(M.ecrire(e, v), `${PARCHEMINS[v].nom} : c’est écrit.`, 'sort'),
  guilde, banniere: (v) => { const [k, i] = v.split(':'); e.guilde.nom = $('#nom-guilde').value.trim() || e.guilde.nom; e.guilde[k] = Number(i); sauver(); guilde(); rendre(); }, 'guilde-finie': () => { e.guilde.nom = $('#nom-guilde').value.trim() || e.guilde.nom; fermer(); fait(null, null, 'gagne'); },
  eleve: (v) => { const [m, x] = v.split(':').map(Number); if (fait(M.prendreEleve(e, m, x), 'Un nouvel apprentissage commence.', 'niveau')) ficheHeros(trouver(m)); },
  orner: (v) => { const [i, k, n] = v.split(':'), p = piece(i); lireNomPiece(p); M.orner(e, p, k, Number(n)); const d = jumelle && piece(jumelle); if (d) for (const q of ['pommeau', 'forme', 'garniture', 'monture', 'teinte']) d[q] = p[q]; sauver(); finition(p); rendre(); },
  enchanter: (v) => poser(v, M.enchanter, 'La rune s’éveille !', 'niveau'), sertir: (v) => poser(v, M.sertir, null, 'marteau'),
  idee: (v) => { const l = NOMS_PIECES[masc(piece(v)) ? 'm' : 'f'].filter((n) => n !== $('#nom-piece').value); $('#nom-piece').value = l[Math.floor(Math.random() * l.length)]; },
  forgeron: () => { e.forgeron.actif = !e.forgeron.actif; fait(null); }, 'embaucher-forgeron': () => fait(M.embaucherForgeron(e), 'La seconde enclume est prise !', 'gagne'),
  'fermer-boutique': () => { M.fermerBoutique(e); parole = null; fait(null); },
  finir: (v) => { jumelle = derniereForge = null; lireNomPiece(piece(v)); sauver(); fermer(); rendre(); },
  piece: (v) => { vues.piece = 'details'; fichePiece(piece(v)); }, renommer: (v) => { jumelle = derniereForge = null; vues.finition = 'forme'; finition(piece(v)); },
  reparer: (v) => { if (fait(M.reparer(e, Number(v)), 'Comme neuf !', 'marteau')) fichePiece(piece(v)); },
  garde: (v) => { const p = piece(v); p.garde = !p.garde; sauver(); rendre(); fichePiece(p); },
  refondre: (v) => demander(`Refondre ${esc(M.nomPiece(piece(v)))} ?`, 'Oui, la jeter au feu', 'refondre-oui', v),
  'refondre-oui': (v) => { if (fait(M.refondre(e, Number(v)), 'Refondu.', 'feu')) fermer(); },
  outil: (v) => fait(M.ameliorer(e, v), `${OUTILS[v].nom} amélioré${v === 'fourneau' || v === 'bac' ? '' : 'e'} !`, 'marteau'), acheter: (v) => fait(M.acheter(e, v), null, 'or'),
  ouvrir: () => { M.ouvrir(e); parole = null; marchandise = null; fait(null, AFFLUENCES[e.affluence].constat, 'or'); }, marchandise: (v) => { marchandise = Number(v) === marchandise ? null : Number(v); rendre(); },
  proposer: (v) => vente(M.proposer(e, marchandise, v)), accepter: () => vente(M.accepterContre(e)), refuser: () => { e.clients[0].contre = null; e.clients[0].patience--; if (e.clients[0].patience <= 0) { M.renvoyer(e); parole = null; bulle('Tant pis, le client s’en va.'); } else parole = 'Alors montrez-moi autre chose.'; sauver(); rendre(); },
  renvoyer: () => { M.renvoyer(e); parole = null; marchandise = null; sauver(); rendre(); },
  recruter: (v) => { if (fait(M.recruter(e, Number(v)), null, 'gagne')) { vues.look = 'nom'; onglets.taverne = 'guilde'; rendre(); apparence(trouver(Number(v))); } }, heros: (v) => { const h = trouver(Number(v)); if (h.choixPassif) vues.heros = 'talents'; ficheHeros(h); }, apparence: (v) => { vues.look = 'nom'; apparence(trouver(Number(v))); },
  look: (v) => { const [i, k, n] = v.split(':'), h = trouver(Number(i)); lireNomHeros(h); if (k === 'f') h.f = n === '1'; else h.app[k] = Number(n); sauver(); apparence(h); rendre(); },
  'look-fini': (v) => { const h = trouver(Number(v)); lireNomHeros(h); sauver(); rendre(); ficheHeros(h); },
  equiper: (v) => { const [i, q] = v.split(':'); choixPiece(trouver(Number(i)), q); }, donner: (v) => { const [i, q, p] = v.split(':'); if (fait(M.equiper(e, Number(i), q, Number(p)), null, 'marteau')) ficheHeros(trouver(Number(i))); },
  passif: (v) => { const [i, k] = v.split(':'); M.choisirPassif(e, Number(i), k); fait(null, `${PASSIFS[k].nom} !`, 'niveau'); ficheHeros(trouver(Number(i))); },
  servir: (v) => { const [k, i] = v.split(':'); if (fait(M.servir(e, k, Number(i)), k === 'festin' ? 'La taverne chante jusqu’à minuit !' : k === 'repas' ? 'Rien de tel qu’un bon ragoût.' : 'À la bravoure !', 'soin') && k !== 'festin') ficheHeros(trouver(Number(i))); },
  trophees, 'choix-vitrine': choixVitrine, exposer: (v) => { if (fait(M.exposer(e, Number(v)), 'Elle brille derrière la vitre.', 'gagne')) fermer(); }, retirer: (v) => { if (fait(M.retirerVitrine(e, Number(v)), null, 'marteau')) fichePiece(piece(v)); },
  'offre-oui': () => { const o = M.accepterOffre(e); fait(null, o ? `Vendue ${o} or !` : null, 'or'); }, 'offre-non': () => { M.refuserOffre(e); fait(null, 'Le bruit court que tu tiens à tes pièces.', 'soin'); },
  crypte, bestiaire, epitaphe: (v) => { trouver(Number(v)).epitaphe = $('#epitaphe').value.trim(); fait(null, 'C’est gravé.', 'marteau'); }, bougie: (v) => { const h = trouver(Number(v)); h.epitaphe = $('#epitaphe').value.trim(); h.bougie = e.jour; fait(null, 'Une petite flamme veille.', 'soin'); ficheHeros(h); },
  mission: preparer, membre: (v) => { const i = Number(v); equipe = equipe.includes(i) ? equipe.filter((x) => x !== i) : [...equipe, i].slice(-M.tailleEquipe(e)); preparer(missionVue); }, consigne: (v) => { consigne = v; preparer(missionVue); },
  partir: () => { const r = M.partir(e, missionVue, equipe, consigne); if (r) return bulle(r); Son.jouer('cor'); expedition(); },
  dormir: () => (e.ouverte && !e.clients.length ? ACTIONS['dormir-oui']() : demander('Des clients pourraient encore acheter. Finir la journée ?', 'Oui, dormir', 'dormir-oui')),
  'dormir-oui': () => { M.passerNuit(e); parole = null; fermer(); lieu = 'forge'; onglets.forge = 'forger'; lieuVu = null; fait(null, `Jour ${e.jour}. La nuit a été calme.`); nouvelles(); }, matin: () => { e.bilan = null; sauver(); fermer(); rendre(); nouvelles(); },
  continuer: () => { e = lire(CLE); if (e.version < 2) ecrire(`${CLE}:avant-lot-2`, e); M.migrer(e); sauver(); entrer(); }, nouvelle: () => (lire(CLE) ? demander('Effacer la partie en cours et recommencer ?', 'Oui, tout recommencer', 'nouvelle-oui') : ACTIONS['nouvelle-oui']()),
  'nouvelle-oui': () => { fermer(); e = M.nouvellePartie(Math.floor(Math.random() * 2 ** 31)); lieu = 'forge'; onglets.forge = 'forger'; etape = 'type'; lieuVu = null; equipe = []; parole = null; sauver(); entrer(); lettre(); },
  exporter: async () => { const t = btoa(unescape(encodeURIComponent(JSON.stringify(e)))); $('#code').value = t; $('#code').select(); try { await navigator.clipboard.writeText(t); bulle('Partie copiée.'); } catch { bulle('Copie le texte sélectionné.'); } },
  importer: () => { try { const x = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); if (!M.verifierPartie(x)) throw 0; e = M.migrer(x); sauver(); fermer(); entrer(); bulle('Partie chargée.'); } catch { bulle('Ce code n’est pas valable.'); } },
};
function entrer() {
  enJeu = true; W.retirer(); $('#plein').hidden = true; $('#plein').innerHTML = ''; rendre();
  if (e.expedition) expedition(); else if (e.bilan) bilan(e.bilan);
}
document.addEventListener('click', (ev) => {
  if (ev.target.id === 'voile' && ev.target.dataset.fermable) return fermer();
  const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
  Son.reveiller(); ACTIONS[b.dataset.a]?.(b.dataset.v, b);
});
document.addEventListener('pointerdown', () => Son.reveiller());
document.addEventListener('scroll', (ev) => { if (ev.target.classList?.contains('pages')) numeroter(ev.target); }, true);
$('#scene').addEventListener('click', () => { if (lieu === 'missions' && lieuVu) ACTIONS.lieu(''); });
// Glisser sur une fiche de héros : passer au suivant (sauf là où glisser fait déjà autre chose).
let doigt = null;
$('#fenetre').addEventListener('touchstart', (ev) => { doigt = ev.touches.length === 1 && cleFenetre.startsWith('heros:') && !ev.target.closest('.pages,textarea,input') ? [ev.touches[0].clientX, ev.touches[0].clientY] : null; }, { passive: true });
$('#fenetre').addEventListener('touchend', (ev) => { if (!doigt) return; const x = ev.changedTouches[0].clientX - doigt[0], y = ev.changedTouches[0].clientY - doigt[1]; doigt = null; if (Math.abs(x) > 60 && Math.abs(y) < 45) $('#fenetre').querySelectorAll('.fleche')[x < 0 ? 1 : 0]?.click(); }, { passive: true });
let minTaille; addEventListener('resize', () => { clearTimeout(minTaille); minTaille = setTimeout(() => { if (enJeu && document.activeElement?.tagName !== 'INPUT') rendre(); }, 120); });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && $('#voile').dataset.fermable) fermer(); });
document.addEventListener('input', (ev) => { const k = { 'v-sons': 'sons', 'v-musique': 'musique' }[ev.target.id]; if (k) { reglages[k] = Number(ev.target.value); Son.regler(reglages); ecrire(`${CLE}:reglages`, reglages); } });
document.addEventListener('contextmenu', (ev) => { if (ev.target.closest('#plein')) ev.preventDefault(); });

// --- Le décor du lieu, en haut de l'écran ---
const scene = $('#scene'), cs = scene.getContext('2d'); let derniere = 0, dernier3d = 0, peint = '';
// Les noms des lieux, posés sur la maquette.
function etiquettesCarte(t) {
  const l = scene.clientWidth, places = [];
  for (const [k, n, , , , , p] of S3.zones('missions', $('#vue'), scene, e).sort((a, b) => (b[0] === lieuVu) - (a[0] === lieuVu))) {
    const ici = k === lieuVu, boss = D.BOSS_LIEU[k], fini = boss && e.vaincus[boss], r = ici ? 9 + Math.sin(t * 5) * 1.5 : 7; cs.font = `700 ${(ici ? 14 : 12.5) * (l < 350 ? 0.86 : 1)}px Georgia,serif`; const w = cs.measureText(n).width + 12, x = Math.max(w / 2 + 3, Math.min(l - w / 2 - 3, p.x)); const gene = (y) => y < 4 || places.some(([a, b, c]) => Math.abs(a - x) < (c + w) / 2 && Math.abs(b - y) < 18), y = [15, -25, 22, -32, 29, -39, 36].map((d) => p.y + d).find((v) => !gene(v)) ?? p.y + 15; places.push([x, y, w]);
    cs.beginPath(); cs.arc(p.x, p.y, r, 0, 6.3); cs.fillStyle = fini ? '#7fae6a' : boss ? '#d8402a' : '#ffc04d'; cs.fill(); cs.lineWidth = 2.5; cs.strokeStyle = ici ? '#fff' : '#2a1510'; cs.stroke(); if (fini || boss) { cs.fillStyle = '#fff'; cs.font = '700 10px system-ui'; cs.textAlign = 'center'; cs.fillText(fini ? '✓' : '!', p.x, p.y + 3.6); }
    cs.fillStyle = ici ? '#6d2f16' : 'rgba(30,16,12,.82)'; cs.beginPath(); cs.roundRect(x - w / 2, y - 4, w, 18, 6); cs.fill(); cs.font = `700 ${(ici ? 14 : 12.5) * (l < 350 ? 0.86 : 1)}px Georgia,serif`; cs.textAlign = 'center'; cs.fillStyle = '#f6e7c8'; cs.fillText(n, x, y + 9.5);
  }
}
function animer(ms) {
  requestAnimationFrame(animer);
  if (!$('#plein').hidden) peint = ''; // au retour de la forge ou d'un combat, le décor est à redessiner
  if (!enJeu || !e || document.hidden || !$('#plein').hidden || ms - derniere < 33) return;
  derniere = ms;
  const r = scene.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), l = Math.round(r.width * d), h = Math.round(r.height * d);
  if (scene.width !== l || scene.height !== h) { scene.width = l; scene.height = h; }
  V.avancerImages();
  const k = $('#apercu'), p = k && M.pieceDe(e, Number(k.dataset.id));
  if (W.etat.pret) {
    if (p) V.tournerPiece(k, p, ms / 1000);
    if (!$('#voile').hidden && peint === lieu && $('#vue .gl')) return; // une fenêtre couvre le décor : on le laisse se reposer
    peint = lieu;
    const dt = Math.min(0.08, (ms - (dernier3d || ms)) / 1000); dernier3d = ms; cs.setTransform(d, 0, 0, d, 0, 0); cs.clearRect(0, 0, l, h);
    S3.montrer(lieu, $('#vue'), scene, e, dt, onglets[lieu]); if (lieu === 'missions') etiquettesCarte(ms / 1000); return;
  }
  const { s, H, dx, dy } = cadrage(l, h);
  cs.setTransform(1, 0, 0, 1, 0, 0); cs.fillStyle = '#1d1213'; cs.fillRect(0, 0, l, h);
  cs.setTransform(s, 0, 0, s, dx, dy);
  cs.save(); cs.beginPath(); cs.rect(0, 0, 360, H); cs.clip();
  D[{ forge: 'decorForge', boutique: 'decorBoutique', taverne: 'decorTaverne', missions: 'decorCarte' }[lieu]](cs, H, ms / 1000, e, lieuVu); cs.restore();
  if (p) { const q = k.getContext('2d'), arme = OBJETS[p.type].emplacement === 'arme'; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 396, 396); D.dessinerPiece(q, p, p.type === 'hache' ? 172 : 198, arme ? 204 : 200, arme ? 3.2 : 3.6, p.type === 'epee' ? 0.6 : p.type === 'hache' ? 0.25 : 0); }
}
requestAnimationFrame(animer);

// La 3D se charge derrière l'écran titre ; dès qu'elle est prête, elle remplace les dessins.
W.etat.perdue = () => { bulle('Le téléphone a coupé la 3D : on continue en dessins.'); if (enJeu) rendre(); };
if (!reglages.simples) W.charger().then((ok) => { if (ok && enJeu && $('#plein').hidden) { rendre(); } });
Son.regler(reglages); accueil(); synchroniser();
document.addEventListener('visibilitychange', () => { if (N.compte && (document.hidden ? N.compte.sale : true)) synchroniser(); }); navigator.storage?.persist?.();
window.__braise = { M, get e() { return e; }, set e(x) { e = x; sauver(); rendre(); }, rendre, W, finir: () => { if (e.expedition) M.derouler(e.expedition); } };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
