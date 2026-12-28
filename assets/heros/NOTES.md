# Héros — groom d'ascenseur (SAUTEZ ! Ascenseur 13)

## Ce que c'est

Les 3 sprites du héros (le joueur) : un petit groom d'ascenseur en 3D réelle, construit et posé en Three.js
(three 0.188), rendu dans Chromium headless (Playwright) avec fond transparent, puis réduit et quantifié en PNG.

- Veste corail (`#FF5A36`), boutons et galon jaunes (`#FFC53D`), nœud papillon et revers menthe (`#22C7A9`),
  casquette corail à visière encre, pantalon encre (`#1B1A2E`), chaussures encre, gants crème (`#FFF3DC`).
- Style jouet : formes arrondies (capsules, sphères), tête un peu grosse, mat / légèrement vernis, pas de photoréalisme, pas de flou.
- Caméra **trois-quarts face, légère plongée** (azimut 15°, plongée 12°), objectif 26° ; le personnage est tourné de −0,24 rad.
- Lumière **chaude haut-gauche** (key `#FFF1DE`, ombres douces PCF) + **léger contre-jour** (rim menthe `#62EED7` à droite, rim corail `#FF7F5A`), appoint chaud `#FFD9C4`.
- **Fond toujours transparent** (alpha 0 hors du personnage), aucun sol, aucun décor, aucune ombre portée au sol.
- Échelle de caméra **commune aux 3 poses** (distance de mise en cadre 8,93), chaque pose est recentrée sur sa boîte englobante.

## Fichiers livrés (dossier `assets/heros/`)

| Fichier | Rôle | Taille d'image | Format |
| --- | --- | --- | --- |
| `heros_repos.png` | debout, prêt à sauter (léger fléchissement, sourire) | **240 × 280 px** | PNG indexé 48 couleurs + alpha (tRNS), alpha 0 hors du personnage |
| `heros_saut.png` | plein saut : bras levés en V, jambes repliées, grand sourire | **240 × 280 px** | PNG indexé 48 couleurs + alpha (tRNS), alpha 0 |
| `heros_rate.png` | raté / chute : buste renversé en arrière, bras rejetés derrière, bouche ouverte, casquette qui s'envole | **240 × 280 px** | PNG indexé 48 couleurs + alpha (tRNS), alpha 0 |
| `heros_groom.js` | modèle 3D du héros : matériaux, géométrie, visage, 3 poses (`createHero`, `VIEW`, `PALETTE`, `POSE_NAMES`, `applyPose`) | — | module ES (importe `three`) |
| `heros_scene.js` | scène : rendu WebGL alpha, lumières, caméra, cadrage commun (`boot`, `fitAll`, `renderPose`) | — | module ES (importe `three`) |
| `render_heros.mjs` | rendu : serveur local, Chromium headless (Playwright), capture 2× à fond transparent, réduction Lanczos (sharp), quantification pngquant, contrôle alpha/marges, planches de contrôle | — | script Node |
| `NOTES.md` | ce fichier | — | texte |

Poids des PNG : 5 046 o (`repos`), 5 734 o (`saut`), 5 645 o (`rate`).
Un master truecolor 240 × 280 (≈ 38–42 Ko) est gardé dans `_raw/` (non livré) ; il suffit de retirer l'étape pngquant dans `render_heros.mjs` pour livrer le truecolor à la place.

## Tailles exactes et cadrage

Chaque PNG fait **240 × 280 px** (RGBA, alpha 0 hors personnage ; coins = alpha 0).
Le rendu se fait à **480 × 560** (canvas 240 × 280 px CSS, `deviceScaleFactor: 2`), puis réduction Lanczos 2× : ainsi l'image livrée = 2× la taille d'affichage visée de 120 × 140 px CSS (ou 240 × 280 en 2× dans le canvas 720 × 1280 du jeu).

| Fichier | Boîte visible (x, y, l × h) | Marges gauche / droite / haut / bas |
| --- | --- | --- |
| `heros_repos.png` | x=69, y=48, 104 × 186 | 69 / 67 / 48 / 46 px |
| `heros_saut.png` | x=51, y=46, 143 × 193 | 51 / 46 / 46 / 41 px |
| `heros_rate.png` | x=54, y=39, 138 × 206 | 54 / 48 / 39 / 35 px |

- Toutes les marges sont ≥ 8 px (minimum mesuré : 35 px).
- Les 4 coins de chaque PNG ont alpha = 0 (vérifié après décodage). Les pixels semi-transparents (1 800 à 2 700 par image) sont l'anticrénelage du contour ; aucun liseré sombre (bord moyen mesuré ≈ `#91715a`, mélange normal des couleurs du contour).
- Le personnage regarde vers la droite de l'image (trois-quarts face), prêt à sauter vers la plateforme suivante.

## Palette et teintes dérivées

Palette imposée (inchangée) : Encre `#1B1A2E`, Crème `#FFF3DC`, Corail `#FF5A36`, Jaune `#FFC53D`, Menthe `#22C7A9`.
Teintes dérivées pour les parties mates du corps : peau `#FFDFC2`, nez `#FFCDA6`, joues `#FF8A68`, chaussures `#2B2948`, bas de veste `#E94A28`.
Couleurs moyennes mesurées sur les sprites : corail ≈ `#E85D3E`, jaune ≈ `#F1BB43`, menthe ≈ `#40C79E`, peau ≈ `#F2D7B0`, encre ≈ `#2B2830` (légèrement assombries par l'éclairage).
Le rendu est en `NoToneMapping`, sortie sRGB : les couleurs proches de la palette ne sont pas délavées par un tonemap.

## Comment ça se rend

1. `render_heros.mjs` démarre un petit serveur HTTP local et ouvre une page qui charge `heros_scene.js` (import map vers `node_modules/three`).
2. La page rend la scène WebGL dans un canvas 240 × 280 px CSS (480 × 560 px réels), avec `alpha: true` ; la capture Playwright se fait avec `omitBackground: true`.
3. `sharp` réduit le 480 × 560 en 240 × 280 (Lanczos). Sa version truecolor va dans `_raw/heros_<pose>_240x280_truecolor.png`.
4. Le master est quantifié à 48 couleurs + alpha (tRNS) avec pngquant (paquet npm `pngquant-bin`, tramage Floyd–Steinberg 0,3) : 5,0 à 5,7 Ko au lieu de ~40 Ko, aspect identique à 1× (écart quadratique moyen ≈ 20/255, tramage fin). Sans pngquant, le script se replie sur une palette 256 couleurs via sharp (~9 Ko).
5. Contrôle automatique après décodage du PNG final : taille, coins alpha, boîte visible, marges, pixels opaques / semi-transparents, poids ; résultats dans `_preview/resume.json`.
6. Planches de contrôle dans `_preview/` : `planche_ink_1x.png`, `planche_ink_2x.png`, `planche_cream_1x.png`, `planche_mint_1x.png` (les 3 poses côte à côte sur fond encre / crème / menthe) et `apercu_jeu_360x640.png` (aperçu « en jeu », fond encre).

## Relancer le rendu

```bash
cd assets/heros
npm install three playwright sharp pngquant-bin
npx playwright install chromium          # télécharge Chromium headless
node render_heros.mjs
```

Rien d'autre à faire : les 3 PNG sont réécrits dans le dossier courant, les masters dans `_raw/`, les planches dans `_preview/`.
Sur une machine sans GPU, Chromium utilise SwiftShader (logiciel) : pas de réglage à faire.
Sur une machine Linux minimale où il manque des bibliothèques système pour Chromium, l'option de secours est
`export LD_LIBRARY_PATH=<dossier contenant libnss3, libgbm, libasound…>:$LD_LIBRARY_PATH` avant `node render_heros.mjs`.

## Utilisation dans le jeu (canvas 2D)

- Taille native 240 × 280 px = 2× la taille d'affichage conseillée : dessiner à **120 × 140 px CSS** (soit 240 × 280 px réels sur le canvas 720 × 1280). `ctx.imageSmoothingQuality = 'high'`.
- Les 3 poses partagent la même échelle : on peut passer de l'une à l'autre sans redimensionner (ancre conseillée : centre horizontal, bas de la boîte visible ≈ y 234 en `repos`).
- `heros_repos.png` : état au sol / avant le saut. `heros_saut.png` : pendant la montée / le saut. `heros_rate.png` : échec (chute, raté).
- Optionnel : un léger squash & stretch (mise à l'échelle `ctx.scale`) et une bascule rapide repos → saut donnent du peps sans coût.
- Les PNG étant indexés 48 couleurs + alpha, ils s'affichent comme n'importe quel PNG RGBA dans un canvas (le navigateur les décode en RGBA).

## Contenu local non livré

`render_heros.mjs` régénère aussi : `_raw/` (capture 480 × 560 et master truecolor), `_preview/` (planches de contrôle, `resume.json`).
`node_modules/`, `package.json`, `package-lock.json` : dépendances de rendu, non versionnées ici.
