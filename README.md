# La Dernière Braise

Un jeu solo de forge, de boutique et de guilde, pour téléphone tenu en hauteur. Un jeu du studio CEEP3.

On joue le forgeron, pas le héros : on forge à la main, on vend, on recrute des aventuriers et on choisit leurs
missions. La mort est définitive, et chaque arme comme chaque héros a un livre qui garde son histoire.

## Une journée

- **Forge** : épée, hache ou bouclier, trois styles, trois gestes (chauffer, marteler, tremper), cinq qualités.
- **Boutique** : réserve limitée, clients avec un budget et des goûts, trois prix, marchandage, rumeurs du lendemain.
- **Taverne** : recruter, personnaliser, équiper ; repas, chope et festin ; crypte et bestiaire.
- **Missions** : une expédition par nuit, danger annoncé, une seule intervention (retraite ou potion).

Chaque lieu a ses onglets, et son décor se touche. Un écran ne montre qu'une chose à faire, sans défiler.

Lots 1 et 2 (chapitres 1 et 2) : 4 objets, 2 métaux, apprentis, commandes, niveaux 1 à 5, mentors, 12 missions dont 5 boss.
La suite est dans la proposition
`propositions/2026-12-22-forge-et-guilde.md` du dépôt Studio.

## Technique

HTML, CSS et JavaScript sans dépendance. Aucune image ni aucun son importés : tout est fait par le code.

| Fichier | Rôle |
| --- | --- |
| `js/donnees.js` | Toutes les valeurs : **pour équilibrer, on ne touche qu'ici** (`DIFFICULTE` pour la dureté). |
| `js/moteur.js` | Les règles, sans affichage. État en JSON, hasard à graine. |
| `js/jeu.js` | Écrans, commandes, sauvegarde (`localStorage`, clé `la-derniere-braise`). |
| `js/forge.js` | Les gestes de la forge. |
| `js/combat.js` | L'expédition à l'écran. |
| `js/dessin.js`, `js/son.js` | Les dessins, les sons et la musique. |

## Tests

```sh
npm test         # règles et équilibre (un joueur robot joue des dizaines de parties)
npm run bilan    # tableau détaillé de l'équilibre
```

`tests/ui/parcours.mjs` joue dans Chromium en taille téléphone (Playwright, jeu servi sur `ADRESSE`).
`tests/ui/icones.mjs` refabrique les icônes ; `tests/ui/galerie.html` montre tous les dessins sur une page.

## Sur le serveur

`Dockerfile`, `Caddyfile` et `compose.yml` (port 127.0.0.1:3020), adresse prévue `/la-derniere-braise/`.
