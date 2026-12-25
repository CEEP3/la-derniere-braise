# La Dernière Braise

Un jeu solo de forge, de boutique et de guilde, pour téléphone tenu en hauteur. Un jeu du studio CEEP3.

On joue le forgeron, pas le héros : on forge à la main, on vend, on recrute des aventuriers et on choisit leurs
missions. La mort est définitive, et chaque arme comme chaque héros a un livre qui garde son histoire.

## Une journée

- **Forge** : épée, hache, bâton, bouclier ou armure, trois styles, trois gestes (chauffer, marteler, tremper), cinq qualités.
- **Boutique** : réserve limitée, clients avec un budget et des goûts, trois prix, marchandage, rumeurs du lendemain.
- **Taverne** : recruter, personnaliser, équiper ; repas, chope et festin ; crypte et bestiaire.
- **Missions** : une expédition par nuit, danger annoncé, une intervention (retraite ou potion) et deux parchemins à tracer.

Chaque lieu a ses onglets, et son décor se touche. Un écran ne montre qu'une chose à faire, sans défiler.

Lots 1 à 4 (chapitres 1 à 4) : 5 objets, 4 métaux, magie, apprentis, commandes, vitrine, niveaux 1 à 5, mentors, sept
boss et un donjon sans fin. Tout vient de la proposition
`propositions/2026-12-22-forge-et-guilde.md` du dépôt Studio.

## Technique

HTML, CSS et JavaScript, sans construction. La 3D utilise Three.js (MIT, `vendor/`) et des modèles libres CC0 de
Kay Lousberg (KayKit) et de Quaternius : voir `modeles/LISEZMOI.md`. Sons, armes et effets sont faits par le code.

| Fichier | Rôle |
| --- | --- |
| `js/donnees.js` | Toutes les valeurs : **pour équilibrer, on ne touche qu'ici** (`DIFFICULTE` pour la dureté). |
| `js/moteur.js` | Les règles, sans affichage. État en JSON, hasard à graine. |
| `js/jeu.js` | Écrans, commandes, sauvegarde (`localStorage`, clé `la-derniere-braise`). |
| `js/forge.js` | Les gestes de la forge. |
| `js/combat.js` | L'expédition à l'écran. |
| `js/signe.js` | La reconnaissance du signe tracé au doigt. |
| `js/monde.js` | Le moteur 3D : chargement, lumières, qualité adaptée au téléphone. |
| `js/scenes3d.js`, `js/arenes3d.js`, `js/geste3d.js` | Les lieux, les combats et la forge en 3D. |
| `js/gens3d.js`, `js/pieces3d.js`, `js/images.js` | Les personnages, les pièces forgées et leurs images. |
| `js/trophees3d.js` | Les têtes des boss au mur de la taverne. |
| `js/nuage.js` | Le compte joueur (facultatif) : la partie sur PocketBase. |
| `serveur/pb_migrations/` | La collection `braise_parties`, copiée par le déployeur dans PocketBase. |
| `android/`, `construire/apk.sh` | L'appli Android : `./construire/apk.sh` refait `la-derniere-braise.apk` (clé hors dépôt). |
| `js/dessin.js`, `js/son.js` | Les dessins de secours, les sons et la musique. |
| `construire/` | Refaire Three.js et les modèles allégés (rarement utile). |

## Tests

```sh
npm test         # règles et équilibre (un joueur robot joue des dizaines de parties)
npm run bilan    # tableau détaillé de l'équilibre
```

`tests/ui/parcours.mjs` joue dans Chromium en taille téléphone (Playwright, jeu servi sur `ADRESSE`).
`tests/ui/trois-d.mjs` fait de même avec la 3D (`SAUTE=1` sans la forge, `LONG=1` avec crypte et antre).
`tests/ui/lot4.mjs` : chapitre 4, vitrine, trophées, gouffre, et compte joueur avec `COMPTE=1` (PocketBase d'essai
servi sur `../pb/`).
`tests/ui/achat.mjs` : manque de métal, réserve pleine, bourse vide.
`tests/ui/icones.mjs` refabrique les icônes ; `tests/ui/galerie.html` montre tous les dessins sur une page.

## Sur le serveur

`Dockerfile`, `Caddyfile` et `compose.yml` (port 127.0.0.1:3020), adresse `/la-derniere-braise/`.
