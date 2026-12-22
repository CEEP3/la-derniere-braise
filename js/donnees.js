// La Dernière Braise : toutes les valeurs du jeu. Pour équilibrer, on ne touche qu'ici.

export const OBJETS = {
  epee: { nom: 'Épée', le: 'une épée', fer: 3, prix: 30, atk: 7, vit: 0, coups: 6, emplacement: 'arme' },
  hache: { nom: 'Hache', le: 'une hache', fer: 4, prix: 36, atk: 11, vit: -3, coups: 5, emplacement: 'arme' },
  bouclier: { nom: 'Bouclier', le: 'un bouclier', fer: 4, prix: 34, def: 2.2, vit: 0, coups: 6, emplacement: 'bouclier' },
};

export const QUALITES = [
  { nom: 'grossière', nomM: 'grossier', seuil: 0, prix: 0.55, force: 0.7, usure: 5, couleur: '#a79a8a' },
  { nom: 'correcte', nomM: 'correct', seuil: 0.4, prix: 1, force: 1, usure: 3, couleur: '#e8dcc4' },
  { nom: 'belle', nomM: 'beau', seuil: 0.63, prix: 1.55, force: 1.25, usure: 2, couleur: '#8fd18a' },
  { nom: 'remarquable', nomM: 'remarquable', seuil: 0.81, prix: 2.3, force: 1.5, usure: 1.5, couleur: '#7cc0f2' },
  { nom: "chef-d'œuvre", nomM: "chef-d'œuvre", seuil: 0.93, prix: 3.6, force: 1.85, usure: 1, couleur: '#ffc04d' },
];

export const STYLES = {
  solide: { nom: 'Solide', effet: "s'use presque deux fois moins vite" },
  leger: { nom: 'Légère', nomM: 'Léger', effet: 'agit plus souvent en combat' },
  lourd: { nom: 'Lourde', nomM: 'Lourd', effet: 'plus de force ou de protection' },
};
export const POMMEAUX = ['#c9483a', '#e0a63a', '#4f9d69', '#4a83c4', '#8a5bb5', '#d8d2c4'];

export const OUTILS = {
  fourneau: { nom: 'Fourneau', effet: 'Une pièce de plus par jour, chauffe plus facile', prix: [70, 180, 400] },
  enclume: { nom: 'Enclume', effet: 'Les coups de marteau pardonnent davantage', prix: [50, 140, 320] },
  bac: { nom: 'Bac de trempe', effet: 'La trempe est plus facile à réussir', prix: [40, 110, 260] },
  reserve: { nom: 'Réserve', effet: 'Cinq places de plus', prix: [45, 120, 280] },
};
export const PIECES_PAR_JOUR = 3;
export const PLACES = 12;

// Prix d'achat. `lot` : quantité achetée d'un coup. `place` : combien tiennent dans une place de réserve.
export const DENREES = {
  fer: { nom: 'Fer', prix: 16, lot: 4, place: 4 },
  vivres: { nom: 'Vivres', prix: 8, lot: 4, place: 4 },
  boissons: { nom: 'Boissons', prix: 10, lot: 4, place: 4 },
  potions: { nom: 'Potion', prix: 18, lot: 1, place: 2 },
};

export const PRIX = {
  bas: { nom: 'Prix doux', mult: 0.75, rep: 2 },
  juste: { nom: 'Prix juste', mult: 1, rep: 1 },
  haut: { nom: 'Prix fort', mult: 1.35, rep: 0 },
};

export const CLIENTS = {
  fermier: { nom: 'Fermier', budget: [28, 52], tol: 1.12, qmin: 0, rep: 0, veut: { hache: 3, epee: 1, bouclier: 1 },
    dit: ['Il me faut {o}, rien de luxueux.', 'Le bois ne se coupe pas tout seul. Vous auriez {o} ?', 'Je cherche {o}, à un prix honnête.'] },
  garde: { nom: 'Garde', budget: [40, 90], tol: 1.25, qmin: 1, rep: 0, veut: { epee: 3, bouclier: 3, hache: 1 },
    dit: ['Le guet recrute, je veux {o} qui tienne.', 'Montrez-moi {o}. Pas une grossière, hein.', 'Ma vie dépend de mon matériel. Vous avez {o} ?'] },
  noble: { nom: 'Noble', budget: [90, 210], tol: 1.5, qmin: 2, rep: 12, veut: { epee: 4, bouclier: 2, hache: 1 },
    dit: ['Je désire {o} digne de mon rang.', 'On parle de votre forge en ville. Voyons {o}.', 'Il me faut {o} que mes rivaux envieront.'] },
};

export const RUMEURS = [
  { texte: 'Rien de neuf sur les routes.', objet: null },
  { texte: 'Des loups rôdent : tout le monde veut un bouclier.', objet: 'bouclier' },
  { texte: "Un tournoi se prépare : les épées s'arrachent.", objet: 'epee' },
  { texte: "L'hiver sera rude : on manque de haches.", objet: 'hache' },
];

export const PALIERS = [
  { rep: 0, nom: 'Vieille échoppe', clients: 3 },
  { rep: 20, nom: 'Échoppe connue', clients: 4 },
  { rep: 60, nom: 'Bonne boutique', clients: 5 },
  { rep: 130, nom: 'Boutique réputée', clients: 6 },
  { rep: 250, nom: 'Fierté du bourg', clients: 7 },
];

// --- La guilde ---
export const METIERS = {
  guerrier: { nom: 'Guerrier', nomF: 'Guerrière', pv: 34, atk: 4, vit: 10, effet: 'solide et constant' },
  rodeur: { nom: 'Rôdeur', nomF: 'Rôdeuse', pv: 27, atk: 4, vit: 13, effet: 'frappe plus souvent' },
  soigneur: { nom: 'Soigneur', nomF: 'Soigneuse', pv: 28, atk: 2, vit: 10, effet: 'soigne et relève ses compagnons' },
};
export const TRAITS = {
  courageux: { nom: 'Courageux', nomF: 'Courageuse', effet: 'ne craint jamais la peur' },
  costaud: { nom: 'Costaud', nomF: 'Costaude', effet: '+6 points de vie' },
  chanceux: { nom: 'Chanceux', nomF: 'Chanceuse', effet: 'rapporte plus de butin' },
  gourmand: { nom: 'Gourmand', nomF: 'Gourmande', effet: 'mange double, mais récupère mieux la nuit' },
  noir: { nom: 'Peur du noir', nomF: 'Peur du noir', effet: 'effrayé dans les lieux sombres', effetF: 'effrayée dans les lieux sombres' },
};
export const PASSIFS = {
  rempart: { nom: 'Rempart', effet: 'prend les coups à la place des plus faibles' },
  soigneux: { nom: 'Main soigneuse', effet: 'use deux fois moins son matériel' },
  flair: { nom: 'Flair', effet: "rapporte moitié plus d'or" },
  chasseur: { nom: 'Fléau des gobelins', effet: '+30 % de force contre les gobelins' },
  tenace: { nom: 'Tenace', effet: 'se relève une fois sans aide' },
};
// Réussites cumulées pour chaque niveau. Le lot 1 s'arrête au niveau 3.
export const NIVEAUX = [
  { nom: 'Recrue', xp: 0 }, { nom: 'Aventurier', nomF: 'Aventurière', xp: 1 }, { nom: 'Vétéran', nomF: 'Vétérane', xp: 4 },
];
export const PV_NIVEAU = 7;
export const ATK_NIVEAU = 2;
export const TAILLE_GUILDE = 4;
export const TAILLE_EQUIPE = 2;
export const PRIX_RECRUE = [22, 60];

export const CELLIER = {
  repas: { nom: 'Repas chaud', vivres: 2, boissons: 0, effet: 'rend la moitié des points de vie' },
  chope: { nom: 'Chope de courage', vivres: 0, boissons: 1, effet: 'plus aucune peur à la prochaine mission' },
  festin: { nom: 'Festin de la guilde', vivres: 6, boissons: 4, effet: 'soigne toute la guilde et donne Bravoure : +20 % de force, aucune peur' },
};

export const NOMS = {
  m: ['Oswin', 'Bram', 'Aldric', 'Torvald', 'Gaspard', 'Renaud', 'Colin', 'Fergus', 'Lothar', 'Ysengrin', 'Hugo', 'Perrin'],
  f: ['Brunhilde', 'Maëva', 'Isolde', 'Sigrid', 'Aliénor', 'Morgane', 'Tilda', 'Ronce', 'Edda', 'Mahaut', 'Freya', 'Linnéa'],
};
export const APPARENCE = {
  peau: ['#f6d3b3', '#e8b88f', '#c98f63', '#9a6440', '#6b4229'],
  cheveux: ['#2b2320', '#6d4326', '#b5702f', '#e0b45a', '#a33a24', '#d9d4cc', '#4d6b8a'],
  coiffure: ['court', 'long', 'tresses', 'crete', 'capuche', 'chauve'],
  tenue: ['#7d3b32', '#3f6246', '#39557d', '#6b4a7e', '#8a6a34', '#44484f'],
  barbe: [0, 1],
};
export const NOMS_COIFFURE = { court: 'Court', long: 'Long', tresses: 'Tresses', crete: 'Crête', capuche: 'Capuche', chauve: 'Chauve' };

// --- Le bestiaire ---
export const MONSTRES = {
  rat: { nom: 'Rat géant', le: 'un rat géant', pv: 11, atk: 5, vit: 12, def: 0, taille: 0.7, desc: 'Un rat de la taille d’un chien. Il en sort toujours un autre.' },
  loup: { nom: 'Loup gris', le: 'un loup gris', pv: 18, atk: 7, vit: 13, def: 0, taille: 0.95, desc: 'Rapide, mais sans armure.' },
  gobelin: { nom: 'Gobelin', le: 'un gobelin', pv: 22, atk: 8, vit: 10, def: 1, taille: 0.8, gobelin: true, desc: 'Pille les convois et se moque des perdants.' },
  brute: { nom: 'Brute gobeline', le: 'une brute gobeline', pv: 42, atk: 12, vit: 7, def: 2, taille: 1.15, gobelin: true, desc: 'Lente, mais une armure grossière ne suffit pas contre elle.' },
  ombre: { nom: 'Ombre des galeries', le: 'une ombre des galeries', pv: 34, atk: 12, vit: 11, def: 1, taille: 1.05, peur: true, desc: 'Le froid qui la précède glace les plus solides.' },
  croc: { nom: 'Vieux-Croc', le: 'Vieux-Croc', pv: 96, atk: 12, vit: 12, def: 1, taille: 1.6, peur: true, unique: true, pouvoir: 'Son hurlement effraie toute l’équipe.', desc: 'Le grand loup blanc que trois villages n’ont jamais réussi à chasser.' },
  grumbar: { nom: 'Grumbar, roi gobelin', le: 'Grumbar', pv: 155, atk: 15, vit: 9, def: 3, taille: 1.7, peur: true, unique: true, gobelin: true, pouvoir: 'Enrage quand il a perdu la moitié de sa vie.', desc: 'Il a volé la première enclume de ton grand-père, et en a fait son trône.' },
};

export const MISSIONS = {
  lisiere: { nom: 'La lisière', lieu: 'à la lisière', decor: 'foret', salles: [['rat'], ['rat', 'rat'], ['loup']], or: [9, 15], rep: 1, fer: [1, 3], mortel: false, xp: 1,
    texte: 'Des bêtes rôdent près des champs. Idéal pour former une recrue.' },
  route: { nom: 'La vieille route', lieu: 'sur la vieille route', decor: 'route', salles: [['loup', 'rat'], ['gobelin'], ['gobelin', 'gobelin', 'rat']], or: [26, 40], rep: 3, fer: [2, 5], mortel: true, xp: 1,
    texte: 'Des gobelins rançonnent les marchands. Bien payé, mais on peut y rester.' },
  croc: { nom: 'La tanière de Vieux-Croc', lieu: 'dans la tanière de Vieux-Croc', decor: 'foret', salles: [['loup', 'loup'], ['croc']], or: [70, 90], rep: 14, fer: [4, 6], mortel: true, xp: 1, unique: 'croc', niveau: 2,
    texte: 'Le grand loup blanc a encore frappé. Le bourg ne confiera cette chasse qu’à quelqu’un d’expérimenté.' },
  mine: { nom: 'La mine aux gobelins', lieu: 'dans la mine aux gobelins', decor: 'mine', sombre: true, salles: [['gobelin', 'gobelin'], ['brute', 'gobelin'], ['grumbar']], or: [180, 220], rep: 40, fer: [10, 14], mortel: true, xp: 2, unique: 'grumbar', niveau: 3, apres: 'croc',
    texte: 'Au fond, Grumbar trône sur l’enclume de ton grand-père. Seul un vétéran peut mener l’assaut.' },
  galeries: { nom: 'Les galeries profondes', lieu: 'dans les galeries profondes', decor: 'mine', sombre: true, salles: [['gobelin', 'gobelin'], ['ombre'], ['brute', 'ombre']], or: [60, 85], rep: 6, fer: [6, 10], mortel: true, xp: 1, apres: 'grumbar',
    texte: 'Sous le trône de Grumbar, la mine continue. Quelque chose y respire.' },
};

export const CONSIGNES = {
  prudent: { nom: 'Prudent', effet: 'Se replie dès que quelqu’un va mal', force: 1, recu: 1, or: 1 },
  equilibre: { nom: 'Équilibré', effet: 'Se bat jusqu’au bout', force: 1, recu: 1, or: 1 },
  audacieux: { nom: 'Audacieux', effet: 'Frappe et encaisse plus fort, +30 % d’or', force: 1.18, recu: 1.18, or: 1.3 },
};
