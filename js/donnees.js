// La Dernière Braise : toutes les valeurs du jeu. Pour équilibrer, on ne touche qu'ici.

export const OBJETS = {
  epee: { nom: 'Épée', le: 'une épée', fer: 3, prix: 30, atk: 7, vit: 0, coups: 6, emplacement: 'arme' },
  hache: { nom: 'Hache', le: 'une hache', fer: 4, prix: 36, atk: 11, vit: -3, coups: 5, emplacement: 'arme' },
  baton: { nom: 'Bâton', le: 'un bâton', fer: 2, prix: 34, atk: 5, vit: 1, coups: 5, emplacement: 'arme' },
  bouclier: { nom: 'Bouclier', le: 'un bouclier', fer: 4, prix: 34, def: 2.2, vit: 0, coups: 6, emplacement: 'bouclier' },
  armure: { nom: 'Armure', le: 'une armure', fer: 5, prix: 50, pv: 7, vit: 0, coups: 7, emplacement: 'armure', apres: 'croc', annonce: 'Après Vieux-Croc' },
};
export const EMPLACEMENTS = { arme: 'arme', bouclier: 'bouclier', armure: 'armure' };
export const METAUX = {
  fer: { nom: 'Fer', de: 'en fer', force: 1, prix: 1, usure: 1 },
  acier: { nom: 'Acier', de: 'en acier', force: 1.32, prix: 1.65, usure: 0.7, apres: 'grumbar', annonce: 'Après Grumbar' },
  argent: { nom: 'Argent', de: 'en argent', force: 1.48, prix: 2.3, usure: 0.75, pur: 1.3, apres: 'gorm', annonce: 'Après Gorm', effet: 'fléau des morts-vivants, les empêche de se relever' },
  mithril: { nom: 'Mithril', de: 'en mithril', force: 1.72, prix: 3.1, usure: 0.45, vit: 1, apres: 'roi', annonce: 'Après le roi sans nom', effet: 'léger comme une plume, agit plus vite et ne s’use presque pas' },
};

// Matériaux rapportés de quête. Une pièce demande 2 matériaux, plus la moitié du fer habituel.
export const RARES = {
  os: { nom: 'Os de loup blanc', de: 'en os de loup blanc', force: 1.2, prix: 1.5, usure: 0.9, vit: 1, effet: 'léger, agit plus vite' },
  obsidienne: { nom: 'Obsidienne', de: 'en obsidienne', force: 1.5, prix: 2, usure: 1.5, vit: 0, effet: 'redoutable, mais s’use vite' },
  chitine: { nom: 'Chitine', de: 'en chitine', force: 1.38, prix: 1.9, usure: 0.5, vit: 1, effet: 'légère et presque inusable' },
  pierre: { nom: 'Pierre de troll', de: 'en pierre de troll', force: 1.62, prix: 2.2, usure: 0.5, vit: -1, effet: 'lourde et très solide' },
  dragon: { nom: 'Écailles de dragon', de: 'en écailles de dragon', force: 1.95, prix: 3.4, usure: 0.4, vit: 0, effet: 'le plus puissant des matériaux' },
};
export const RARES_PAR_PIECE = 2;
export const TOUS_METAUX = { ...METAUX, ...RARES };
// Gemmes à sertir. Une par pièce, récupérable.
export const GEMMES = {
  rubis: { nom: 'Rubis', effet: '+2 de force', prix: 25, coul: '#e0344a', atk: 2 },
  saphir: { nom: 'Saphir', effet: 'agit plus vite', prix: 25, coul: '#3f7df0', vit: 1 },
  emeraude: { nom: 'Émeraude', effet: '+5 points de vie', prix: 25, coul: '#2fbf6b', pv: 5 },
  amethyste: { nom: 'Améthyste', effet: 'chasse la peur', prix: 35, coul: '#a45be8', brave: true },
  diamant: { nom: 'Diamant', effet: '+1 de force et de protection, très cher', prix: 80, coul: '#d9f4ff', atk: 1, def: 1 },
};
// Runes d'enchantement. Sur une arme : l'effet. Sur un bouclier ou une armure : l'attaquant prend un retour de l'élément.
export const RUNES = {
  feu: { nom: 'Feu', de: 'de feu', effet: 'brûle l’ennemi, empêche les trolls de guérir', coul: '#ff7a2a', rvb: '255,110,30' },
  foudre: { nom: 'Foudre', de: 'de foudre', effet: 'peut frapper un second ennemi', coul: '#ffe45c', rvb: '255,225,90' },
  poison: { nom: 'Poison', de: 'de poison', effet: 'ronge l’ennemi pendant longtemps', coul: '#93e83f', rvb: '130,230,60' },
  glace: { nom: 'Glace', de: 'de glace', effet: 'ralentit l’ennemi', coul: '#8fe3ff', rvb: '120,215,255' },
  tenebres: { nom: 'Ténèbres', de: 'de ténèbres', effet: 'vole de la vie', coul: '#b06cff', rvb: '150,80,255' },
  lumiere: { nom: 'Lumière', de: 'de lumière', effet: 'soigne un allié et empêche les morts de se relever', coul: '#fff0b0', rvb: '255,236,170' },
};
export const PRIX_RUNE = 30;
export const RIPOSTE = 0.2;
export const TRESORS = { ...RARES, ...GEMMES, ...Object.fromEntries(Object.entries(RUNES).map(([k, x]) => [k, { ...x, nom: `Essence ${x.de}` }])), gemme: { nom: 'Gemme au hasard' }, essence: { nom: 'Essence au hasard' }, argent: { nom: 'Argent' }, mithril: { nom: 'Mithril' } };
export const HASARDS = { gemme: ['rubis', 'saphir', 'emeraude', 'amethyste'], essence: ['feu', 'foudre', 'poison', 'glace', 'tenebres'] };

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
export const POMMEAUX = ['#c9483a', '#e0a63a', '#4f9d69', '#4a83c4', '#8a5bb5', '#d8d2c4', '#2b2a30', '#e58ab0', '#57c4c0', '#8a5a34'];
// Personnalisation (l'aspect seulement). L'indice 0 est toujours l'allure d'origine.
export const FORMES = {
  epee: ['Droite', 'Glaive', 'Sabre', 'Flamme'], hache: ['Simple', 'Double', 'Barbue', 'Croissant'], baton: ['Noueux', 'Droit', 'Cerclé', 'Spirale'],
  bouclier: ['Écu', 'Rond', 'Pavois', 'Goutte'], armure: ['Plastron', 'Écailles', 'Mailles', 'Lames'],
};
const CUIRS = ['#6d4125', '#2b2a30', '#8c2f2f', '#d8cbb0', '#2f5d50', '#2f4a7a'];
export const GARNITURES = {
  epee: { nom: 'Poignée', choix: CUIRS }, hache: { nom: 'Manche', choix: CUIRS }, baton: { nom: 'Bois', choix: CUIRS },
  bouclier: { nom: 'Motif', choix: ['Chevron', 'Uni', 'Croix', 'Quartiers', 'Rayures', 'Bande'] },
  armure: { nom: 'Bordure', choix: ['#d6a13c', '#d5dbe2', '#b5652f', '#2b2a30', '#8c2f2f', '#2f4a7a'] },
};
// La monture : garde de l'épée, pointe de la hache, umbo du bouclier, épaulières de l'armure.
export const MONTURES = {
  epee: { nom: 'Garde', choix: ['Droite', 'Courbe', 'Ailes', 'Crocs', 'Disque', 'Croissant'] },
  hache: { nom: 'Pointe', choix: ['Sans', 'Pique', 'Crochet', 'Boule'] },
  baton: { nom: 'Tête', choix: ['Griffes', 'Croissant', 'Ailes', 'Soleil'] },
  bouclier: { nom: 'Centre', choix: ['Rond', 'Pique', 'Losange', 'Soleil'] },
  armure: { nom: 'Épaulières', choix: ['Sans', 'Rondes', 'Pointes', 'Ailes'] },
};
export const TEINTES_MONTURE = ['#d6a13c', '#8b8580', '#d5dbe2', '#b5652f', '#34323c', '#a3332f', '#35589a', '#2f7d5b'];
export const montureDe = (p) => p.monture ?? (p.type === 'epee' && p.qualite >= 2 ? 1 : 0);
export const teinteDe = (p) => p.teinte ?? (p.qualite >= 2 ? 0 : 1);
export const NOMS_PIECES = {
  f: ['Aube-Rouge', 'Mordante', 'Veilleuse', 'Brise-Nuit', 'La Têtue', 'Cendrillarde', 'Dent-de-Givre', 'Promesse', 'La Juste', 'Tisonne', 'Vieille-Rancune', 'Belle-Humeur'],
  m: ['Rempart', 'Tient-Bon', 'Le Têtu', 'Mur-de-Braise', 'Grand-Calme', 'Bon-Voisin', 'Dernier-Mot', 'Vieux-Chêne', 'Lune-Pleine', 'Pas-Aujourd’hui'],
};

export const OUTILS = {
  fourneau: { nom: 'Fourneau', effet: 'Une pièce de plus par jour, chauffe plus facile', prix: [70, 180, 400] },
  enclume: { nom: 'Enclume', effet: 'Les coups de marteau pardonnent davantage', prix: [50, 140, 320] },
  bac: { nom: 'Bac de trempe', effet: 'La trempe est plus facile à réussir', prix: [40, 110, 260] },
  reserve: { nom: 'Réserve', effet: 'Cinq places de plus', prix: [45, 120, 280, 700] },
  vitrine: { nom: 'Vitrine', effet: 'Une pièce de plus à exposer', prix: [350, 1500, 4000] },
};
export const PIECES_PAR_JOUR = 3;
export const PLACES = 12;

// Prix d'achat. `lot` : quantité achetée d'un coup. `place` : combien tiennent dans une place de réserve.
export const DENREES = {
  fer: { nom: 'Fer', prix: 16, lot: 4, place: 4 },
  acier: { nom: 'Acier', prix: 34, lot: 4, place: 4, apres: 'grumbar' },
  argent: { nom: 'Argent', prix: 64, lot: 4, place: 4, apres: 'gorm' },
  mithril: { nom: 'Mithril', prix: 130, lot: 4, place: 4, apres: 'roi' },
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
  garde: { nom: 'Garde', budget: [40, 90], tol: 1.25, qmin: 1, rep: 0, veut: { epee: 3, bouclier: 3, hache: 1, armure: 2 },
    dit: ['Le guet recrute, je veux {o} qui tienne.', 'Montrez-moi {o}. Pas une grossière, hein.', 'Ma vie dépend de mon matériel. Vous avez {o} ?'] },
  noble: { nom: 'Noble', budget: [90, 210], tol: 1.5, qmin: 2, rep: 12, veut: { epee: 4, bouclier: 2, hache: 1, baton: 2, armure: 3 },
    dit: ['Je désire {o} digne de mon rang.', 'On parle de votre forge en ville. Voyons {o}.', 'Il me faut {o} que mes rivaux envieront.'] },
};

CLIENTS.erudit = { nom: 'Érudit', budget: [45, 130], tol: 1.35, qmin: 1, rep: 8, veut: { baton: 5, epee: 1 },
  dit: ['La tour cherche {o}. Sentez-vous cette braise ?', 'Mes élèves cassent tout. Il me faut {o}.', 'Je paie bien pour {o} qui vibre un peu.'] };
CLIENTS.envoye = { nom: 'Envoyé du roi', budget: [330, 720], tol: 1.6, qmin: 3, rep: 400, veut: { epee: 4, armure: 4, bouclier: 2, hache: 2, baton: 2 },
  dit: ['Sa Majesté veut {o}. Le meilleur, bien sûr.', 'On m’a dit de ne rentrer qu’avec {o}. J’ai de quoi payer.', 'La cour ne jure que par votre poinçon. Montrez-moi {o}.'] };

export const RUMEURS = [
  { texte: 'Rien de neuf sur les routes.', objet: null },
  { texte: 'Des loups rôdent : tout le monde veut un bouclier.', objet: 'bouclier' },
  { texte: "Un tournoi se prépare : les épées s'arrachent.", objet: 'epee' },
  { texte: "L'hiver sera rude : on manque de haches.", objet: 'hache' },
  { texte: 'Des mages passent en ville : les bâtons se vendent bien.', objet: 'baton' },
];

// L'affluence change chaque jour. La rumeur de la veille l'annonce, mais se trompe une fois sur quatre.
export const AFFLUENCES = {
  calme: { nom: 'Journée calme', clients: 0.5, poids: 3, bourse: 1, presage: 'peu de monde sur les routes.', constat: 'Peu de monde aujourd’hui. Garde ton stock pour un meilleur jour.' },
  normal: { nom: 'Journée ordinaire', clients: 1, poids: 4, bourse: 1, presage: 'une journée comme les autres.', constat: 'Une journée ordinaire commence.' },
  foule: { nom: 'Il y a foule', clients: 1.7, poids: 2, bourse: 1.1, presage: 'des voyageurs en nombre.', constat: 'Il y a foule aujourd’hui !' },
  marche: { nom: 'Jour de marché', clients: 2.3, poids: 1, bourse: 1.2, presage: 'un grand jour de marché !', constat: 'Jour de marché : tout le bourg est là !' },
};
export const PRESAGE_JUSTE = 0.75;
export const CLIENTS_MAX = 16;

export const PALIERS = [
  { rep: 0, nom: 'Vieille échoppe', clients: 3 },
  { rep: 20, nom: 'Échoppe connue', clients: 4 },
  { rep: 60, nom: 'Bonne boutique', clients: 5 },
  { rep: 130, nom: 'Boutique réputée', clients: 6 },
  { rep: 250, nom: 'Fierté du bourg', clients: 7 },
  { rep: 450, nom: 'Grande maison', clients: 8 },
  { rep: 900, nom: 'Forge royale', clients: 9 },
];
// La vitrine : on y expose ses plus belles pièces, sans les vendre. Leur prestige attire du monde et de la réputation.
// `clients` : part de clients en plus par point de prestige ; `rep` : points de prestige pour 1 de réputation par nuit.
export const VITRINE = { rep: 150, clients: 0.012, parRep: 6, chance: 0.18, offre: [1.3, 2.0],
  noms: ['La comtesse de Vauclair', 'Le vieux duc Osric', 'Un marchand des îles', 'Maître Alcuin, collectionneur', 'L’ambassadrice du Sud', 'Dame Ysoline'] };

// --- La guilde ---
export const METIERS = {
  guerrier: { nom: 'Guerrier', nomF: 'Guerrière', pv: 34, atk: 4, vit: 10, effet: 'solide et constant' },
  rodeur: { nom: 'Rôdeur', nomF: 'Rôdeuse', pv: 27, atk: 4, vit: 13, effet: 'frappe plus souvent' },
  soigneur: { nom: 'Soigneur', nomF: 'Soigneuse', pv: 28, atk: 2, vit: 10, effet: 'soigne et relève ses compagnons, mieux encore avec un bâton' },
  mage: { nom: 'Mage', nomF: 'Mage', pv: 24, atk: 2, vit: 10, effet: 'lance des sorts dès qu’on lui donne un bâton ; la rune du bâton choisit le sort' },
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
  bourreau: { nom: 'Tueur de géants', effet: '+20 % de force contre les boss' },
  coriace: { nom: 'Coriace', effet: 'ignore le venin et les toiles' },
};
// Réussites cumulées pour chaque niveau. Un talent aux niveaux 3 et 5, mentor à partir du 4.
export const NIVEAUX = [
  { nom: 'Recrue', xp: 0 }, { nom: 'Aventurier', nomF: 'Aventurière', xp: 2 }, { nom: 'Vétéran', nomF: 'Vétérane', xp: 6 },
  { nom: 'Héros', nomF: 'Héroïne', xp: 12 }, { nom: 'Légende', xp: 20 },
];
// La difficulté se règle ici. pv et atk multiplient tous les monstres ; chef = ennemi redoutable ;
// menace = un lieu où l'on gagne se défend mieux, et se calme d'un cran tous les `repos` jours sans visite.
export const DIFFICULTE = { pv: 1.16, atk: 1.23, agonie: 2, secours: 0.25, convalescence: 3,
  chef: { chance: 0.25, pv: 1.5, atk: 1.3, or: 0.3 }, menace: { max: 3, pv: 0.12, atk: 0.1, or: 0.15, repos: 3 } };
export const MENACES = ['', 'Sur ses gardes', 'Agité', 'Infesté'];
export const PV_NIVEAU = 7;
export const ATK_NIVEAU = 2;
export const TAILLE_GUILDE = [4, 6, 7, 8]; // aux chapitres 1 à 4
export const TAILLE_EQUIPE = [2, 3, 3, 3];
export const NIVEAU_MENTOR = 4;
export const PRIX_RECRUE = [22, 60, 140, 340];

export const CELLIER = {
  repas: { nom: 'Repas chaud', vivres: 2, boissons: 0, effet: 'rend la moitié des points de vie' },
  chope: { nom: 'Chope de courage', vivres: 0, boissons: 1, effet: 'plus aucune peur à la prochaine mission' },
  festin: { nom: 'Festin de la guilde', vivres: 6, boissons: 4, effet: 'soigne toute la guilde et donne Bravoure : +20 % de force, aucune peur' },
};

// Titre gagné au niveau 5, selon le monstre le plus souvent vaincu.
export const TITRES = { rat: 'Terreur des rats', loup: 'Fléau des loups', gobelin: 'Fléau des gobelins', brute: 'Brise-Brutes', ombre: 'Chasse-Ombres', araignee: 'Tranche-Toile', bandit: 'Justice des routes', trollin: 'Brise-Trolls', golem: 'Brise-Cristal', dragonnet: 'Chasse-Dragons', squelette: 'Fossoyeur', gardien: 'Brise-Tombes', spectre: 'Chasse-Spectres', necromant: 'Tueur de Nécromants', sentinelle: 'Brise-Rouages', wyverne: 'Coupe-Ailes' };

// --- Commandes et apprentis ---
export const COMMANDES = { rep: 20, max: 2, chance: 0.6, prime: 1.5, repGain: 5, repPerte: 6,
  clients: ['Le capitaine du guet', 'La doyenne du bourg', 'Un marchand de passage', 'Le maître de chasse', 'Dame Ysoline', 'Le convoi du Nord'] };
export const APPRENTIS = { rep: [60, 130], prix: [120, 240], maitrise: 2, noms: ['Pip', 'Lou', 'Noisette', 'Gaël', 'Suie', 'Merle'] };
// Le forgeron refait chaque pièce du joueur, un cran moins bien. `seconde` : sa qualité selon celle du joueur.
export const FORGERON = { rep: 15, prix: 90, solde: 4, seconde: [0, 1, 1, 2, 2], noms: ['Barnabé', 'Maugrim', 'Odilon', 'Grosjean', 'Anselme', 'Thibaud'] };
export const EMBLEMES = ['flamme', 'epee', 'loup', 'couronne', 'etoile', 'enclume'];
export const COULEURS_GUILDE = ['#8c2f2f', '#2f5d50', '#2f4a7a', '#5b3a6e', '#8a6420', '#33363d'];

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
  grumbar: { nom: 'Grumbar, roi gobelin', le: 'Grumbar', pv: 180, atk: 16, vit: 9, def: 3, taille: 1.7, peur: true, unique: true, rage: true, gobelin: true, pouvoir: 'Enrage quand il a perdu la moitié de sa vie.', desc: 'Il a volé la première enclume de ton grand-père, et en a fait son trône.' },
};

Object.assign(MONSTRES, {
  araignee: { nom: 'Araignée des marais', le: 'une araignée des marais', pv: 38, atk: 15, vit: 12, def: 1, taille: 0.95, venin: true, desc: 'Son venin ronge pendant plusieurs tours.' },
  bandit: { nom: 'Bandit', le: 'un bandit', pv: 48, atk: 17, vit: 11, def: 3, taille: 1, desc: 'D’anciens soldats, équipés de ce que d’autres forgerons ont vendu sans regarder.' },
  trollin: { nom: 'Jeune troll', le: 'un jeune troll', pv: 80, atk: 21, vit: 7, def: 3, taille: 1.2, troll: true, desc: 'Sa peau se referme. Une hache l’en empêche.' },
  soie: { nom: 'Dame Soie', le: 'Dame Soie', pv: 260, atk: 21, vit: 12, def: 3, taille: 1.7, peur: true, venin: true, unique: true, pouvoir: 'Empoisonne et emprisonne dans sa toile.', desc: 'Elle tisse avec les cordes des ponts et les cheveux des voyageurs.' },
  gorm: { nom: 'Gorm, troll du vieux pont', le: 'Gorm', pv: 520, atk: 32, vit: 8, def: 4, taille: 1.85, peur: true, troll: true, unique: true, pouvoir: 'Sa chair se referme sans cesse, sauf sous les coups de hache.', desc: 'Il réclame un droit de passage. Personne n’a jamais eu la monnaie.' },
});

Object.assign(MONSTRES, {
  golem: { nom: 'Golem de cristal', le: 'un golem de cristal', pv: 80, atk: 17, vit: 6, def: 4, taille: 1.15, desc: 'Des gemmes ont poussé autour d’une colère très ancienne.' },
  dragonnet: { nom: 'Jeune dragon', le: 'un jeune dragon', pv: 88, atk: 23, vit: 11, def: 4, taille: 0.85, desc: 'Il crache plus de fumée que de flammes. Pour l’instant.' },
  dragon: { nom: 'Cendrefeu, le dragon', le: 'Cendrefeu', pv: 760, atk: 36, vit: 9, def: 5, taille: 1.6, peur: true, souffle: true, unique: true, pouvoir: 'Son souffle brûle toute l’équipe.', desc: 'Les crêtes étaient vertes, avant qu’il s’y endorme.' },
});
// Chapitre 3 : les morts-vivants. `mortvivant` : peut se relever une fois, sauf sous l'argent ou la lumière.
Object.assign(MONSTRES, {
  squelette: { nom: 'Squelette', le: 'un squelette', pv: 74, atk: 23, vit: 11, def: 3, taille: 1, mortvivant: true, desc: 'Il ne se souvient plus de rien, sauf de se battre.' },
  spectre: { nom: 'Spectre pâle', le: 'un spectre pâle', pv: 66, atk: 25, vit: 13, def: 2, taille: 1, mortvivant: true, peur: true, desc: 'Il cherche encore quelqu’un qui dirait son nom.' },
  gardien: { nom: 'Gardien d’ossements', le: 'un gardien d’ossements', pv: 118, atk: 27, vit: 8, def: 6, taille: 1.2, mortvivant: true, desc: 'La garde du roi. Personne ne l’a relevée depuis trois siècles.' },
  necromant: { nom: 'Nécromant', le: 'un nécromant', pv: 92, atk: 26, vit: 10, def: 3, taille: 1.05, mortvivant: true, magique: true, desc: 'Ses sorts traversent les boucliers.' },
  roi: { nom: 'Le roi sans nom', le: 'le roi sans nom', pv: 760, atk: 32, vit: 9, def: 6, taille: 1.85, mortvivant: true, peur: true, unique: true, pouvoir: 'Rappelle ses soldats du sol, encore et encore.', desc: 'On a effacé son nom de chaque pierre. Il attend que quelqu’un le lui rende.' },
});
// Chapitre 4 : les machines des nains et la dernière dragonne.
Object.assign(MONSTRES, {
  sentinelle: { nom: 'Sentinelle naine', le: 'une sentinelle naine', pv: 150, atk: 33, vit: 7, def: 9, taille: 1.2, desc: 'Une machine de cuivre qui garde une porte dont plus personne n’a la clé.' },
  wyverne: { nom: 'Wyverne', le: 'une wyverne', pv: 126, atk: 34, vit: 13, def: 4, taille: 1, venin: true, desc: 'Plus fine qu’un dragon, plus rapide, et son dard est empoisonné.' },
  mere: { nom: 'Brasenoire, la mère des dragons', le: 'Brasenoire', pv: 1500, atk: 45, vit: 10, def: 8, taille: 1.8, peur: true, souffle: true, rage: true, unique: true, pouvoir: 'Son souffle brûle toute l’équipe, et la moitié de sa vie perdue la rend folle.', desc: 'Cendrefeu n’était que son dernier petit. Elle, elle a connu ton grand-père.' },
});
// Forces et faiblesses face aux runes.
for (const [k, craint, resiste] of [['loup', 'feu'], ['croc', 'feu', 'glace'], ['gobelin', 'poison'], ['brute', 'poison'], ['grumbar', 'poison'], ['ombre', 'foudre', 'tenebres'], ['araignee', 'feu', 'poison'], ['soie', 'feu', 'poison'],
  ['trollin', 'feu'], ['gorm', 'feu', 'glace'], ['golem', 'foudre', 'poison'], ['dragonnet', 'glace', 'feu'], ['dragon', 'glace', 'feu'], ['bandit', 'tenebres'], ['squelette', 'lumiere', 'poison'], ['spectre', 'lumiere', 'tenebres'], ['gardien', 'lumiere', 'poison'], ['necromant', 'lumiere', 'tenebres'], ['roi', 'lumiere', 'tenebres'], ['sentinelle', 'foudre', 'poison'], ['wyverne', 'foudre', 'poison'], ['mere', 'glace', 'feu']]) Object.assign(MONSTRES[k], { craint, resiste });

export const MISSIONS = {
  lisiere: { nom: 'La lisière', lieu: 'à la lisière', decor: 'foret', salles: [['rat'], ['rat', 'rat'], ['loup']], or: [9, 15], rep: 1, fer: [1, 3], mortel: false, xp: 1, plafond: 2,
    texte: 'Des bêtes rôdent près des champs. Idéal pour former une recrue.' },
  route: { nom: 'La vieille route', lieu: 'sur la vieille route', decor: 'route', salles: [['loup', 'rat'], ['gobelin'], ['gobelin', 'gobelin', 'rat']], or: [26, 40], rep: 3, fer: [2, 5], mortel: true, xp: 1,
    texte: 'Des gobelins rançonnent les marchands. Bien payé, mais on peut y rester.' },
  croc: { nom: 'La tanière de Vieux-Croc', lieu: 'dans la tanière de Vieux-Croc', decor: 'foret', salles: [['loup', 'loup'], ['croc']], or: [70, 90], rep: 14, fer: [4, 6], mortel: true, xp: 1, unique: 'croc', niveau: 2,
    texte: 'Le grand loup blanc a encore frappé. Le bourg ne confiera cette chasse qu’à quelqu’un d’expérimenté.' },
  mine: { nom: 'La mine aux gobelins', lieu: 'dans la mine aux gobelins', decor: 'mine', sombre: true, salles: [['gobelin', 'gobelin'], ['brute', 'gobelin'], ['grumbar']], or: [180, 220], rep: 40, fer: [10, 14], mortel: true, xp: 2, unique: 'grumbar', niveau: 3, apres: 'croc',
    texte: 'Au fond, Grumbar trône sur l’enclume de ton grand-père. Seul un vétéran peut mener l’assaut.' },
  galeries: { nom: 'Les galeries profondes', lieu: 'dans les galeries profondes', decor: 'mine', sombre: true, salles: [['gobelin', 'gobelin'], ['ombre'], ['brute', 'ombre']], or: [60, 85], rep: 6, fer: [6, 10], mortel: true, xp: 2, apres: 'grumbar',
    acier: [1, 3], texte: 'Sous le trône de Grumbar, la mine continue. Quelque chose y respire.' },
  marais: { nom: 'Le marais aux toiles', lieu: 'dans le marais aux toiles', decor: 'marais', salles: [['araignee', 'araignee'], ['bandit', 'araignee'], ['bandit', 'bandit', 'araignee']], or: [85, 120], rep: 8, fer: [2, 5], acier: [2, 4], mortel: true, xp: 2, apres: 'grumbar',
    texte: 'Des bandits se cachent parmi les araignées. Ou l’inverse.' },
  soie: { nom: 'Le nid de Dame Soie', lieu: 'dans le nid de Dame Soie', decor: 'marais', sombre: true, salles: [['araignee', 'araignee'], ['bandit', 'araignee'], ['soie']], or: [260, 320], rep: 50, fer: [0, 0], acier: [8, 12], mortel: true, xp: 2, unique: 'soie', niveau: 4, apres: 'grumbar',
    texte: 'Toutes les toiles du marais mènent à elle. Il faut quelqu’un que la peur ne connaît plus.' },
  pont: { nom: 'Le troll du vieux pont', lieu: 'sur le vieux pont', decor: 'pont', salles: [['bandit', 'trollin'], ['trollin', 'trollin'], ['gorm']], or: [420, 500], rep: 80, fer: [0, 0], acier: [12, 16], mortel: true, xp: 3, unique: 'gorm', niveau: 5, apres: 'soie',
    texte: 'Gorm coupe la route du Nord. Seule une légende peut lui faire face… avec une bonne hache.' },
  col: { nom: 'Le col enneigé', lieu: 'dans le col enneigé', decor: 'col', salles: [['loup', 'loup', 'loup'], ['trollin', 'bandit'], ['trollin', 'trollin']], or: [150, 200], rep: 12, fer: [0, 0], acier: [4, 8], mortel: true, xp: 2, apres: 'gorm',
    texte: 'Au-delà du pont, la montagne. Les trolls y descendent quand le vent tourne.' },
};

Object.assign(MISSIONS, {
  grotte: { nom: 'La grotte aux cristaux', lieu: 'dans la grotte aux cristaux', decor: 'grotte', sombre: true, salles: [['rat', 'rat', 'rat'], ['golem'], ['golem', 'gobelin']], or: [30, 45], rep: 5, fer: [1, 3], mortel: true, xp: 1, apres: 'croc',
    texte: 'Des gemmes grosses comme le pouce, gardées par ce qui a poussé avec elles.' },
  cretes: { nom: 'Les crêtes brûlées', lieu: 'sur les crêtes brûlées', decor: 'volcan', salles: [['dragonnet'], ['bandit', 'bandit'], ['dragonnet', 'dragonnet']], or: [130, 180], rep: 11, fer: [0, 0], acier: [2, 5], mortel: true, xp: 2, apres: 'soie',
    texte: 'De jeunes dragons y muent. Leurs écailles valent plus cher que l’or.' },
  antre: { nom: 'L’antre de Cendrefeu', lieu: 'dans l’antre de Cendrefeu', decor: 'volcan', salles: [['dragonnet', 'dragonnet'], ['dragon']], or: [600, 700], rep: 120, fer: [0, 0], acier: [8, 12], mortel: true, xp: 3, unique: 'dragon', niveau: 5, apres: 'gorm',
    texte: 'Le dragon dort sur un trésor. Une rune de glace ne serait pas de trop.' },
});
Object.assign(MISSIONS, {
  cimetiere: { nom: 'Le cimetière oublié', lieu: 'au cimetière oublié', decor: 'cimetiere', sombre: true, salles: [['squelette', 'squelette'], ['spectre', 'squelette'], ['squelette', 'spectre', 'squelette']], or: [190, 250], rep: 14, fer: [0, 0], argent: [2, 4], mortel: true, xp: 2, apres: 'gorm',
    texte: 'Au nord du col, les tombes sont ouvertes, et de l’intérieur. L’argent les tient couchés.' },
  ossuaire: { nom: 'L’ossuaire', lieu: 'dans l’ossuaire', decor: 'ossuaire', sombre: true, salles: [['squelette', 'squelette', 'squelette'], ['necromant', 'squelette'], ['gardien', 'necromant']], or: [240, 310], rep: 17, fer: [0, 0], argent: [3, 6], mortel: true, xp: 2, apres: 'gorm',
    texte: 'Des murs entiers d’ossements, rangés avec soin. Quelqu’un les réveille un par un.' },
  crypte: { nom: 'La crypte du roi sans nom', lieu: 'dans la crypte du roi sans nom', decor: 'crypte', sombre: true, salles: [['gardien', 'spectre'], ['gardien', 'necromant'], ['roi']], or: [760, 880], rep: 140, fer: [0, 0], argent: [14, 18], mortel: true, xp: 3, unique: 'roi', niveau: 5, apres: 'gorm',
    texte: 'Il se rassoit sur son trône chaque nuit. De la lumière, de l’argent, et beaucoup de courage.' },
});
Object.assign(MISSIONS, {
  nains: { nom: 'La cité engloutie', lieu: 'dans la cité engloutie', decor: 'nains', sombre: true, salles: [['sentinelle'], ['golem', 'sentinelle'], ['sentinelle', 'sentinelle']], or: [330, 420], rep: 22, fer: [0, 0], mithril: [3, 6], mortel: true, xp: 2, apres: 'roi',
    texte: 'Le roi, avant de se rendormir, a montré une porte. Derrière, les forges des nains tournent encore.' },
  aires: { nom: 'Les aires du Nord', lieu: 'dans les aires du Nord', decor: 'aires', salles: [['wyverne'], ['dragonnet', 'wyverne'], ['wyverne', 'wyverne']], or: [360, 460], rep: 24, fer: [0, 0], mithril: [1, 3], mortel: true, xp: 2, apres: 'roi',
    texte: 'Des nids grands comme des granges, au bord du vide. Les wyvernes n’aiment pas la foudre.' },
  sommet: { nom: 'Le sommet de Brasenoire', lieu: 'au sommet de Brasenoire', decor: 'sommet', salles: [['sentinelle', 'wyverne'], ['wyverne', 'wyverne'], ['mere']], or: [1800, 2200], rep: 300, fer: [0, 0], mithril: [16, 20], mortel: true, xp: 3, unique: 'mere', niveau: 5, apres: ['roi', 'dragon'],
    texte: 'Ton grand-père y est monté une fois, avec sa meilleure lame. Il en est redescendu sans.' },
  gouffre: { nom: 'Le gouffre sans fond', lieu: 'dans le gouffre sans fond', decor: 'gouffre', sombre: true, sansfin: true, salles: [['squelette', 'gobelin'], ['trollin', 'golem'], ['dragonnet', 'gardien']], or: [60, 60], rep: 6, fer: [0, 0], mortel: true, xp: 2, apres: 'dragon',
    texte: 'Sous l’antre du dragon, un puits. À chaque étage, choisis : descendre encore, ou remonter avec le butin.' },
});
// Le gouffre : les étages se génèrent, de plus en plus durs. Tous les `palier` étages, un gardien, un vrai trésor, et on souffle un peu.
export const GOUFFRE = { palier: 5, pv: 0.075, atk: 0.05, soin: 0.14, or: [45, 24], rep: 3, gardien: { pv: 2.1, atk: 1.25 }, tresor: 0.4,
  troupes: [[0, ['gobelin', 'brute', 'ombre', 'araignee', 'bandit', 'squelette']], [3, ['trollin', 'golem', 'squelette', 'spectre', 'dragonnet', 'bandit']], [7, ['gardien', 'necromant', 'dragonnet', 'golem', 'spectre', 'wyverne']], [12, ['gardien', 'necromant', 'wyverne', 'sentinelle']]] };
// Ce que chaque mission peut rapporter : [trésor, minimum, maximum, chance].
for (const [k, l] of Object.entries({
  route: [['essence', 1, 1, 0.3], ['gemme', 1, 1, 0.15]], croc: [['os', 4, 4, 1], ['glace', 1, 1, 1]], mine: [['feu', 2, 2, 1], ['rubis', 1, 1, 1]], grotte: [['gemme', 1, 2, 1], ['diamant', 1, 1, 0.2]],
  galeries: [['obsidienne', 1, 2, 0.8], ['tenebres', 1, 1, 0.35]], marais: [['chitine', 1, 2, 0.8], ['poison', 1, 1, 0.35]], soie: [['chitine', 4, 4, 1], ['poison', 2, 2, 1], ['amethyste', 1, 1, 1]],
  pont: [['pierre', 4, 4, 1], ['foudre', 2, 2, 1]], col: [['pierre', 1, 2, 0.7], ['os', 1, 2, 0.5], ['glace', 1, 1, 0.35], ['foudre', 1, 1, 0.35]],
  cretes: [['dragon', 1, 2, 0.8], ['feu', 1, 1, 0.4]], antre: [['dragon', 8, 8, 1], ['feu', 3, 3, 1], ['diamant', 2, 2, 1]],
  cimetiere: [['lumiere', 1, 1, 0.55], ['tenebres', 1, 1, 0.35]], ossuaire: [['lumiere', 1, 2, 0.6], ['os', 1, 3, 0.6], ['diamant', 1, 1, 0.15]], crypte: [['lumiere', 4, 4, 1], ['amethyste', 2, 2, 1], ['diamant', 1, 1, 1]],
  nains: [['foudre', 1, 1, 0.5], ['gemme', 1, 2, 0.8], ['diamant', 1, 1, 0.3]], aires: [['dragon', 1, 3, 0.8], ['glace', 1, 2, 0.5], ['pierre', 1, 2, 0.4]], sommet: [['dragon', 12, 12, 1], ['lumiere', 2, 2, 1], ['diamant', 3, 3, 1]], gouffre: [['gemme', 1, 1, 0.4], ['essence', 1, 1, 0.4], ['diamant', 1, 1, 0.1]],
})) MISSIONS[k].tresor = l;

export const CONSIGNES = {
  prudent: { nom: 'Prudent', effet: 'Se replie dès que quelqu’un va mal', force: 1, recu: 1, or: 1 },
  equilibre: { nom: 'Équilibré', effet: 'Se bat jusqu’au bout', force: 1, recu: 1, or: 1 },
  audacieux: { nom: 'Audacieux', effet: 'Frappe et encaisse plus fort, +30 % d’or', force: 1.18, recu: 1.18, or: 1.3 },
};

// --- La magie ---
// Un mage dépense 1 point de mana par sort. Le sort dépend de la rune de son bâton ; `mult` multiplie sa force.
export const MAGIE = { mana: 2, regain: 1, puissance: 1.22, soinBaton: 1.35,
  sorts: { arcane: { nom: 'Trait arcanique', mult: 1.55 }, feu: { nom: 'Boule de feu', mult: 0.85 }, foudre: { nom: 'Éclair en chaîne', mult: 1.2 }, glace: { nom: 'Lance de glace', mult: 1.35 },
    poison: { nom: 'Nuée toxique', mult: 0.6 }, tenebres: { nom: 'Drain de vie', mult: 1.25 }, lumiere: { nom: 'Lumière sacrée', mult: 1 } } };
// Les parchemins : fabriqués à la forge, lancés en mission en traçant leur signe au doigt. `trace` : le signe, de -1 à 1.
export const PARCHEMINS = {
  feu: { nom: 'Boule de feu', effet: 'blesse et brûle tous les ennemis', coul: '#ff7a2a', trace: [[-0.75, 0.75], [0, -0.85], [0.75, 0.75], [-0.75, 0.75]] },
  foudre: { nom: 'Éclair en chaîne', effet: 'gros dégâts, plus faibles à chaque rebond', coul: '#ffe45c', trace: [[0.45, -0.9], [-0.55, 0.05], [0.5, 0], [-0.45, 0.9]] },
  glace: { nom: 'Grand gel', effet: 'blesse et fige tous les ennemis un moment', coul: '#8fe3ff', trace: [[-0.7, -0.75], [0.7, -0.75], [-0.7, 0.75], [0.7, 0.75], [-0.7, -0.75]] },
  poison: { nom: 'Nuée toxique', effet: 'ronge tous les ennemis longtemps', coul: '#93e83f', trace: [[-0.9, 0.1], [-0.6, -0.55], [-0.25, 0], [0.1, 0.55], [0.45, 0], [0.75, -0.55], [0.95, 0.05]] },
  tenebres: { nom: 'Drain de vie', effet: 'vole la vie d’un ennemi pour l’équipe', coul: '#b06cff', trace: [[0.55, -0.8], [-0.3, -0.75], [-0.75, 0], [-0.3, 0.75], [0.55, 0.8], [0.1, 0.4], [-0.1, 0], [0.1, -0.4], [0.55, -0.8]] },
  lumiere: { nom: 'Lumière sacrée', effet: 'soigne et relève toute l’équipe, consume les morts', coul: '#fff0b0', trace: [[0, -0.9], [0.3, 0.75], [-0.85, -0.2], [0.85, -0.2], [-0.3, 0.75], [0, -0.9]] },
  arcane: { nom: 'Bouclier arcanique', effet: 'absorbe les prochains coups', coul: '#6fb6ff', trace: [[0, -0.85], [0.7, -0.45], [0.6, 0.35], [0, 0.9], [-0.6, 0.35], [-0.7, -0.45], [0, -0.85]] },
};
// Une essence et de l'or donnent deux parchemins ; le bouclier arcanique ne demande que de l'or.
export const COUT_PARCHEMIN = { or: 25, nombre: 2, arcane: 45, max: 9 };
export const PARCHEMINS_PAR_MISSION = 2;
export const RELEVE = 0.35; // chance qu'un mort-vivant se relève, avec 40 % de sa vie
// Une arme s'éveille selon ses victoires : elle gagne un titre et de la force à chaque palier.
export const EVEIL = { paliers: [12, 30, 60], force: 0.07, noms: ['', 'éveillée', 'ardente', 'légendaire'], nomsM: ['', 'éveillé', 'ardent', 'légendaire'] };
export const FLEAUX = { rat: 'des rats', loup: 'des loups', croc: 'des loups', gobelin: 'des gobelins', brute: 'des gobelins', grumbar: 'des rois', ombre: 'des ombres', araignee: 'des toiles', soie: 'des toiles', bandit: 'des bandits', trollin: 'des trolls', gorm: 'des trolls', golem: 'du cristal', dragonnet: 'des dragons', dragon: 'des dragons', squelette: 'des tombes', spectre: 'des spectres', gardien: 'des tombes', necromant: 'des nécromants', roi: 'des rois', sentinelle: 'des rouages', wyverne: 'des dragons', mere: 'des dragons' };
export const REGLES3D = { lent: 45 }; // au-delà de 45 ms par image, la 3D s'allège d'elle-même
export const BOSS = ['croc', 'grumbar', 'soie', 'gorm', 'dragon', 'roi', 'mere']; // dans l'ordre de l'histoire
// La récompense de la fin : la dernière lame du grand-père.
export const LEGENDE = { type: 'epee', style: 'lourd', metal: 'mithril', qualite: 4, nom: 'Dernière Braise', pommeau: 0, forme: 3, garniture: 2, monture: 2, teinte: 0, force: 1.25 };
