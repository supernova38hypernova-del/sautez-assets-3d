# Pièces et effets — SAUTEZ ! Ascenseur 13

Pièces et effets 3D (Three.js) rendus en PNG transparents, style jouet, pour le jeu mobile.
Même méthode et même lumière que les lots `passagers` et `objets-twists` : clé chaude haut-gauche
avec ombres douces, contre-jour menthe, rappel corail, appoint froid, environnement doux,
tone mapping Neutral, rendu sRGB, anticrénelage MSAA.

## PNG livrés

Tous : PNG **RGBA 8 bits** (type couleur 6), fond alpha 0, quatre coins à alpha 0, aucun sol ni décor,
marges 12–20 px sur les quatre côtés, marges mesurées ci-dessous (L / T / R / B).

| Fichier | Rôle | Taille | Poids | Marges (px) |
| --- | --- | --- | --- | --- |
| `piece_face.png` | Pièce de monnaie, vue de face : face jaune, tranche crème, étoile en relief | 160 × 160 | 16 962 o | 14 / 14 / 14 / 14 |
| `piece_trois_quarts.png` | Même pièce vue de trois-quarts (tranche crème et relief visibles) | 160 × 160 | 14 760 o | 20 / 14 / 20 / 14 |
| `eclair.png` | Éclair (bonus de vitesse / défi) : jaune, corps crème, liseré corail | 160 × 160 | 15 695 o | 14 / 15 / 14 / 15 |
| `etoile.png` | Étoile de réussite : jaune et crème, facettes visibles | 200 × 200 | 14 599 o | 19 / 14 / 19 / 14 |
| `coeur.png` | Cœur de vie : corail, brillant (clearcoat) | 160 × 160 | 14 897 o | 14 / 15 / 14 / 15 |
| `tape_parfait.png` | Effet de tape parfait : anneau segmenté 3D + 12 rayons, corail et jaune | 300 × 300 | 47 272 o | 17 / 14 / 17 / 14 |
| `rate.png` | Effet de raté : nuée grise / encre 3D, bouffées et gouttes | 240 × 240 | 40 452 o | 16 / 19 / 16 / 19 |
| `confetti_01_disque.png` | Confetti 3D : disque corail galbé | 80 × 80 | 3 299 o | 14 / 15 / 14 / 15 |
| `confetti_02_boite.png` | Confetti 3D : boîte arrondie menthe | 80 × 80 | 3 519 o | 14 / 17 / 14 / 17 |
| `confetti_03_prisme.png` | Confetti 3D : prisme triangulaire jaune | 80 × 80 | 3 236 o | 16 / 14 / 16 / 14 |
| `confetti_04_anneau.png` | Confetti 3D : anneau crème | 80 × 80 | 4 635 o | 14 / 18 / 14 / 18 |
| `confetti_05_capsule.png` | Confetti 3D : capsule crème | 80 × 80 | 3 294 o | 14 / 17 / 14 / 17 |
| `confetti_06_etoile.png` | Confetti 3D : étoile corail | 80 × 80 | 3 422 o | 14 / 18 / 14 / 18 |
| `confetti_07_octaedre.png` | Confetti 3D : octaèdre (diamant) menthe | 80 × 80 | 2 714 o | 14 / 16 / 14 / 16 |
| `confetti_08_ruban.png` | Confetti 3D : ruban plié jaune | 80 × 80 | 1 959 o | 14 / 17 / 14 / 17 |

**Choix pour les confettis : 8 PNG séparés de 80 × 80 px** (et non une planche), comme le demande
le README du dépôt (« plusieurs variantes = plusieurs PNG séparés ») : le jeu peut les tirer au hasard
et leur donner une rotation ou une vitesse propre sans découper une planche.

Chaque pièce est rendue à `taille × ss` (ss = 2, ou 4 pour les confettis 80 px), puis réduite en
moyenne `ss × ss` en alpha prémultiplié. Marges visées : 14 px (16 px pour `rate.png`) ; le cadrage
automatique applique cette marge sur l'axe le plus contraignant et centre l'objet sur l'autre axe.

## Sources

- `pieces.mjs` — registre : nom → constructeur, taille finale, marge, suréchantillonnage.
- `lib.mjs` — palette, matériaux, géométries (étoile, polygone arrondi extrudé, tore, sphère…), lumière commune, cadrage automatique sur les sommets réels, rendu WebGL alpha.
- `pieces/piece-monnaie.mjs` — pièce : corps en révolution (lathe) crème, faces jaunes, listel et étoile en relief ; `buildPieceFace` et `buildPieceTroisQuarts`.
- `pieces/eclair.mjs` — éclair : trois couches extrudées arrondies (corail, crème, jaune) + éclat clair.
- `pieces/etoile.mjs` — étoile de réussite : extrusion à biseau d'une seule pente + `flatShading` pour des facettes nettes ; étoile crème au centre.
- `pieces/coeur.mjs` — cœur : extrusion fine à très large biseau arrondi, matériau physique à vernis (clearcoat).
- `pieces/tape.mjs` — tape parfait : 12 secteurs d'anneau extrudés et basculés autour de leur tangente, moyeu en étoile crème, 12 rayons en cônes à 4 faces facettés.
- `pieces/rate.mjs` — raté : 16 sphères mates (gris clair, gris, gris foncé, encre) en bouffée.
- `pieces/confettis.mjs` — les 8 confettis, chacun avec une forme, une couleur et une orientation propres, même caméra et même lumière.
- `render.mjs` — serveur local, Chromium headless (Playwright), capture, réduction, contrôles, planches de contrôle, SHA-256.
- `package.json` — dépendances (`three`, `playwright`, `pngjs`) et commande `npm run render`.
- `NOTES.md` — ce fichier.

## Relancer le rendu

```bash
cd assets/pieces-effets
npm install
npx playwright install chromium
npm run render                      # les 15 PNG + planches _preview/
node render.mjs eclair coeur        # une ou plusieurs pièces
node render.mjs --out /tmp/sortie   # écrire ailleurs (sans planches : --no-preview)
```

Le script vérifie pour chaque PNG : taille demandée, type couleur 6 (RGBA), alpha 0 présent, coins à
alpha 0, marges entre 12 et 20 px sur les quatre côtés, et échoue sinon. Il écrit aussi :
`_preview/planche_encre.png` et `_preview/planche_creme.png` (contrôle à l'œil sur fond encre et
crème), `_preview/planche_petit.png` (chaque pièce réduite à sa taille d'affichage mobile sur les deux
fonds) et `_preview/resume.json` (tailles, marges, poids, SHA-256). Ces dossiers locaux ne sont pas
versionnés.

Le rendu est déterministe : deux exécutions produisent les mêmes fichiers (même SHA-256).

Le workflow `.github/workflows/render-pieces-effets.yml` relance le rendu à chaque modification de la
source et commit les PNG sur `main`.

## Utilisation dans le jeu (canvas 2D)

- `piece_face.png` / `piece_trois_quarts.png` : pièce de monnaie (160 × 160 = 80 × 80 CSS en 2×).
- `eclair.png` : bonus de vitesse / défi. `etoile.png` : réussite. `coeur.png` : vie.
- `confetti_*.png` : 8 confettis isolés (corail, menthe, jaune, crème ×2), à tirer au hasard.
- `tape_parfait.png` : éclat de tape parfait (300 × 300). `rate.png` : nuée de raté (240 × 240).
