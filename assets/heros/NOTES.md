# Héros — le groom d'ascenseur (lot `assets/heros/`)

Sprites PNG du héros de **SAUTEZ ! Ascenseur 13**, rendus depuis un vrai modèle 3D Three.js
(Chromium headless + Playwright, WebGL, fond transparent). Ils remplacent les dessins vectoriels du joueur.

## Fichiers livrés

| Fichier | Rôle | Taille PNG | Format |
|---|---|---|---|
| `heros_repos.png` | debout, prêt à sauter (léger fléchissement, sourire) | **240 × 280 px** | RGBA 8 bits, alpha 0 hors du personnage |
| `heros_saut.png` | plein saut : bras levés en V, jambes repliées, grand sourire | **240 × 280 px** | RGBA 8 bits, alpha 0 |
| `heros_rate.png` | raté / chute : buste renversé en arrière, bras rejetés derrière, bouche ouverte, casquette qui s'envole | **240 × 280 px** | RGBA 8 bits, alpha 0 |
| `heros_scene.js` | source Three.js : scène, lumières, caméra, cadrage automatique (`boot()`) ; réexporte `createHero`, `VIEW`, `PALETTE` | — | module ES |
| `heros_groom.js` | source Three.js : modèle du groom et 3 poses (`createHero()`, `VIEW`, `PALETTE`, `POSE_NAMES`) | — | module ES |
| `render_heros.mjs` | rendu : serveur local, Chromium headless (Playwright), capture 2× à fond transparent, réduction Lanczos (sharp), contrôle alpha/marges, planches de contrôle | — | script Node |
| `NOTES.md` | ce fichier | — | — |

Poids des PNG : 37,9 Ko (`repos`), 42,0 Ko (`saut`), 41,7 Ko (`rate`).

## Cadrage et marges (mesurés sur les PNG finaux)

| Pose | Boîte visible (x, y, l, h) | Marges gauche / droite / haut / bas |
|---|---|---|
| `heros_repos.png` | x=69, y=47, 105 × 187 | 69 / 66 / 47 / 46 px |
| `heros_saut.png` | x=51, y=46, 143 × 193 | 51 / 46 / 46 / 41 px |
| `heros_rate.png` | x=54, y=39, 139 × 206 | 54 / 47 / 39 / 35 px |

- Les 3 poses partagent la **même échelle** (même distance caméra, calculée sur la pose la plus encombrante) et chacune est centrée sur sa boîte englobante : le personnage garde la même taille en jeu d'une pose à l'autre.
- Marge minimale réelle : 35 px (exigence : 8 px minimum).
- Les 4 coins de chaque PNG ont alpha = 0. Les pixels semi-transparents (2 000 à 2 400 par image) sont l'anticrénelage du contour ; aucun liseré sombre (bord moyen mesuré ≈ `#8a7259`, mélange normal des couleurs du contour).

## Direction artistique

- **Palette** : Encre `#1B1A2E` (pantalon, chaussures, visière, pupilles, sourcils), Crème `#FFF3DC` (peau des gants, plastron, semelles), Corail `#FF5A36` (veste, manches, casquette, langue), Jaune `#FFC53D` (bandeau et bouton de casquette, boutons, pattes d'épaule, brides de chaussures), Menthe `#22C7A9` (nœud papillon, revers des gants). Teintes dérivées : peau `#FFDFC2`, nez `#FFCDA6`, joues `#FF8A68`, chaussures `#2B2948`, bas de veste `#E94A28`.
- **Formes** : sphères, capsules et boîtes arrondies ; tête surdimensionnée (presque 1/2 de la hauteur), membres courts, style jouet.
- **Matières** : mates à légèrement vernies (MeshStandard, `roughness` 0,5–0,8 ; MeshPhysical avec `clearcoat` léger sur la veste, les boutons, les chaussures, la visière et les yeux). Pas de photoréalisme, pas de texture, pas de flou.
- **Caméra** : trois-quarts face (personnage tourné de 0,24 rad vers la gauche de l'écran, caméra décalée de 15° vers la droite), légère plongée (12°), focale 26 mm (peu de déformation, look maquette).
- **Lumières** : lampe principale chaude `#FFF1DE` haut-gauche (avec ombres portées internes douces, PCF, carte 2048), contre-jour menthe `#62EED7` arrière-droit, petit contre-jour corail `#FF7F5A` arrière-gauche, débouchage doux `#FFD9C4` à droite, ciel chaud / rebond violet `HemisphereLight`. Tone mapping : aucun (couleurs de la palette conservées telles quelles).
- **Ombre douce** : ombres internes douces du personnage sur lui-même uniquement (pas de sol, pas d'ombre au sol, pas de décor : le fond doit rester transparent).
- **Couleurs mesurées sur les PNG** (moyenne des pixels opaques de chaque famille) : corail ≈ `#E85D3E` (faces éclairées jusqu'à `#FB5B38`), jaune ≈ `#F1BB43`, menthe ≈ `#40C79E`, peau ≈ `#F2D7B0`, encre ≈ `#2B2830`.

## Rendu (comment c'est fabriqué)

1. `heros_groom.js` construit le groom (hiérarchie : hanche → genou → pied ; épaule → manche → main ; cou → tête → visage + casquette) et les 3 poses ; `heros_scene.js` (`boot()`) monte la scène, les lumières et la caméra.
2. La caméra est placée automatiquement : pour chaque pose, les 8 coins de la boîte englobante exacte (sommets réels) sont projetés en pixels ; la distance commune est ajustée pour que la pose la plus encombrante garde 13 px de marge, puis chaque pose est recentrée.
3. `render_heros.mjs` sert le dossier en HTTP local, ouvre la page dans Chromium headless (Playwright, WebGL par SwiftShader), capture la scène à **480 × 560** (`deviceScaleFactor: 2`, `omitBackground: true`, canvas `alpha: true`, `setClearColor(0x000000, 0)`), puis réduit à **240 × 280** avec un filtre Lanczos (sharp).
   - 240 × 280 = 2× la taille d'affichage visée (120 × 140 px CSS pour un écran 360 × 640, soit 240 × 280 dans le canvas 720 × 1280 du jeu) ; le rendu à 480 × 560 donne un anticrénelage propre.
4. Le script vérifie et affiche pour chaque PNG : taille, canaux, alpha des coins, boîte visible, marges, nombre de pixels opaques et semi-transparents.
5. Il écrit aussi des planches de contrôle dans `_preview/` (non livrées, ignorées par le dépôt) : sur fond encre, crème et menthe, à 1× et 2×, et un aperçu « en jeu » 360 × 640.

## Relancer

```bash
# dans le dossier qui contient heros_scene.js, heros_groom.js, render_heros.mjs et NOTES.md
npm install three playwright sharp
npx playwright install chromium          # télécharge Chromium headless
node render_heros.mjs                    # écrit heros_repos.png, heros_saut.png, heros_rate.png
```

- Versions utilisées : Node 24.22, three 0.188, Playwright 1.66 (Chromium headless shell 161), sharp 0.35.
- Si Chromium ne démarre pas faute de bibliothèques système (`libglib-2.0.so.0`, `libX11.so.6`, `libnss3`, `libasound.so.2`…) : `npx playwright install-deps chromium` avec un compte root, ou extraire localement les paquets `.deb` (`apt-get download …` + `dpkg-deb -x`) et lancer avec `LD_LIBRARY_PATH=<dossier>/usr/lib/x86_64-linux-gnu node render_heros.mjs`. C'est ce qui a été fait ici (pas de root dans la machine de rendu).
- Réglages : `VIEW` (largeur, hauteur, suréchantillonnage, marge, focale, azimut, plongée), `PALETTE`, poses (`POSE_FN`) et expressions (`EYE_OF` / `BROW_OF` / `MOUTH_OF`) dans `heros_groom.js` ; lumières et ombres dans `boot()` (`heros_scene.js`).
- Le rendu est déterministe (aucun aléatoire, aucune animation) : relancer redonne les mêmes images.

## Utilisation en jeu (canvas 2D)

```js
const IMG = {
  repos: new Image(), saut: new Image(), rate: new Image(),
};
IMG.repos.src = 'assets/heros/heros_repos.png';
IMG.saut.src  = 'assets/heros/heros_saut.png';
IMG.rate.src  = 'assets/heros/heros_rate.png';
// sprite 240x280 px dessiné à 120x140 px CSS (ou 240x280 dans le canvas 720x1280)
ctx.drawImage(IMG.repos, x, y, 240, 280);
```

Les 3 images ont le même centre et la même échelle : on peut passer de l'une à l'autre à la même position sans décalage. En `saut`, les bras montent et les pieds remontent dans le cadre (le bonhomme est centré, pas calé au sol) ; en `rate`, la casquette s'envole au-dessus de la tête.
