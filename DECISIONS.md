# Décisions

- **2D, téléphone en hauteur** : choisi par le patron humain, plus lisible et plus rapide à enrichir.
- **Mort définitive** (demande du patron humain), mais annoncée : le jeu simule la mission 60 fois et affiche le vrai
  risque. La lisière ne tue jamais, pour pouvoir toujours former une recrue.
- **Pas de retour en arrière** : l'expédition est enregistrée à chaque action et reprend après une fermeture.
- **Niveau exigé pour les boss** (demande du patron humain) : perdre son vétéran oblige à en former un autre.
- **Jamais bloqué** : sans or, le voisin offre du fer ; sans guilde ni or, une recrue vient gratuitement.
- **Une seule intervention par expédition** : le forgeron prépare, il ne commande pas le combat.
- **Chaque victoire ouvre quelque chose** : armure après Vieux-Croc, acier et équipes de 3 après Grumbar.
- **L'armure donne de la vie, pas de la défense** : additionnée au bouclier, la défense rendait les héros invincibles.
- **Parties compatibles** : `migrer()` convertit les parties du lot 1 ; `tests/partie-v1.json` le vérifie. Une copie
  d'avant reste dans `localStorage` (`la-derniere-braise:avant-lot-2`).
- **Décors en calques** : ce qui ne bouge pas n'est peint qu'une fois, pour ménager les téléphones.
- **Affluence variable** (demande du patron humain) : forger égalait vendre, le stock ne servait à rien. Le nombre de
  clients change chaque jour ; la rumeur est juste trois fois sur quatre, donc garder du stock est un vrai choix.
- **Le forgeron double sans geste de plus** : il copie la pièce du joueur, qui n'a pas à forger deux fois à la main.
- **Personnaliser raconte une aventure** (demande du patron humain, qui n'aimait pas les logos dorés) : la matière, la
  gemme et la rune viennent des quêtes et ont un effet ; les formes et teintes sont libres et ne changent que l'aspect.
- **Le forgeron copie en fer** : il ne dépense jamais un matériau rare à la place du joueur.
- **Une gemme se récupère, une rune se remplace** : on peut essayer sans craindre de gâcher une gemme.
- **Un écran, une seule chose à faire** (demande du patron humain, lassé de défiler) : onglets, étapes et pages. Le
  parcours d'essai vérifie que chaque onglet tient à l'écran sur trois tailles de téléphone. Seuls les livres défilent.
- **Le décor n'est jamais le seul chemin** : tout ce qui s'y touche existe aussi en onglet.
- **Plus dur sans être bouché** (demande du patron humain) : multiplier seulement les monstres bloquait l'histoire sans
  tuer davantage. Le danger vient surtout des chutes, et tout se règle dans `DIFFICULTE` (`js/donnees.js`).
- **L'agitation des lieux** empêche de répéter sans fin une mission devenue sans risque.
- **La 3D** (demande du patron humain, qui trouvait les dessins parfois horribles) : elle remplace le choix du début,
  « 2D ». La fiche promettait des dessins originaux ; on prend des modèles libres CC0 (`modeles/LISEZMOI.md`), jamais
  d'autre licence, et les pièces forgées restent fabriquées par le code pour garder la personnalisation.
- **Les dessins restent en secours** : tout téléphone n'aime pas la 3D, et une partie ne doit jamais être perdue.
- **Three.js rangé dans le dépôt** : pas de service extérieur, et le jeu marche hors ligne.
- **Le joueur trace, le héros se bat** : les parchemins sont la magie du forgeron. Deux par mission, pour rester un choix.
- **« Lancer sans dessiner »** existe toujours, un peu plus faible : un geste difficile ne doit bloquer personne.
- **Des trophées en vrai volume** (demande du patron humain, qui les voyait mal) : la tête du monstre, sur un grand
  écusson au mur, plutôt qu'un petit objet sur la cheminée. Un écusson « ? » montre ce qui reste à vaincre.
- **Le gouffre fait choisir, pas calculer** : remonter garde tout, fuir garde la moitié de l'or, tomber perd tout.
- **Une pièce exposée ne se porte plus** : la vitrine est un vrai choix entre la gloire et le combat.
- **Le compte est facultatif et ne sert qu'à transporter la partie** : aucun classement, donc rien à protéger de la
  triche. Chaque envoi cite la version qu'il remplace (`marque`), pour ne jamais écraser une partie en silence.
- **L'appli Android ouvre le jeu en ligne** au lieu d'en embarquer une copie : toujours à jour, 45 Ko, et hors ligne après
  la première ouverture grâce au service worker. La clé de signature reste hors du dépôt, qui est public.
