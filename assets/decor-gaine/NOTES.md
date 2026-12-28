# Décor de gaine — SAUTEZ ! Ascenseur 13

Fond de scène 3D de la gaine d'ascenseur, en PNG **opaque** vertical 720 × 1280 (affiché 360 × 640 en jeu). Modèle Three.js style papier / jouet 3D, même méthode que `cabine-retro` et `cabine-cristal` (Three.js + Chromium headless, source lisible, `render.mjs`, workflow Actions).

## PNG livrés

| Fichier | Ambiance | Taille | Poids |
| --- | --- | --- | --- |
| `gaine_jour.png` | Normale, chaleureuse : parois papier crème, portes corail / menthe / jaune, lampes jaune chaud | 720 × 1280 px | 589 050 o |
| `gaine_panne.png` | Panne : parois et portes désaturées gris-lavande, huisseries rouges, lampes rouges, ambiance froide | 720 × 1280 px | 497 531 o |

Les deux : PNG RGBA 8 bits (type couleur 6), **alpha 255 sur tous les pixels** (100 % opaque, aucun pixel transparent), aucun coin transparent.

## Ce que contient le modèle

- **Paroi du fond** (encre `#1B1A2E` éclaircie, panneaux et nervures verticales, traverses par étage) : sombre et calme.
- **Parois latérales** en papier crème texturé (grain + fibres peints en Canvas 2D), lés verticaux et nez de dalle à chaque étage.
- **Portes palières** sur les deux parois, une par étage, huisserie colorée (corail, menthe, jaune en jour ; rouges/grises en panne), battant à deux panneaux, poignée, clous, plaque d'étage. Elles défilent sur les côtés quand la cabine monte.
- **Appliques murales** au-dessus de chaque porte : globe émissif + abat-jour, avec une `PointLight` chaude (jaune-orange en jour, rouge en panne) par étage et par côté.
- **Rails de guidage** en laiton (ou gris en panne) de part et d'autre du centre, avec pattes de fixation, et **câbles** verticaux sombres devant la paroi du fond.
- **Profondeur** : caméra perspective FOV 56° dans l'axe de la gaine, brouillard léger, vignette naturelle par l'éclairage.
- **Lisibilité** : le centre (zone des sprites héros / cabine / passagers) est sombre et sans détail criard. Mesures dans `_preview/resume.json` : luminance moyenne du centre ≈ 19/255 en jour, ≈ 8/255 en panne, écart-type du centre 4,8 (jour) et 1,4 (panne).

L'ambiance se choisit par le paramètre `mode` de `buildGaine({ mode: 'jour' | 'panne' })`, qui bascule une palette complète (couleurs, lampes, brouillard, exposition). Aucune ressource externe : pas de police, pas de fichier chargé.

## Caméra et rendu

- Caméra `PerspectiveCamera(56°)` à `(0, 0, 10)`, cible `(0, 0, -2)`.
- Rendu WebGL à 2× (1440 × 2560), anticrénelage MSAA, puis réduction 2×2 dans `render.mjs` avec un tramage déterministe dans les zones sombres (anti-bandes).
- Tone mapping Neutral, rendu sRGB, ombres PCF.

## Relancer le rendu

Prérequis : Node 24 et Chromium headless Playwright.

```bash
cd assets/decor-gaine
npm install
npx playwright install chromium
npm run render
```

Le script écrit `gaine_jour.png` et `gaine_panne.png` dans le dossier, vérifie taille 720 × 1280, type RGBA et opacité totale (alpha 255 partout), puis échoue si un contrôle ne passe pas. `node render.mjs --out dossier` écrit ailleurs.

Sur une machine Linux minimale sans bibliothèques système, installer les dépendances de Chromium (`npx playwright install-deps chromium`, en root) ou fournir `LD_LIBRARY_PATH` vers ces bibliothèques.

Le workflow `.github/workflows/render-decor-gaine.yml` relance le rendu à chaque modification de la source et commit les PNG sur `main`.

## Fichiers du dossier

- `gaine_jour.png`, `gaine_panne.png` — fonds finaux.
- `decor-gaine.js` — scène Three.js et palettes des deux ambiances.
- `render.mjs` — serveur local, capture Chromium headless, réduction, contrôles PNG.
- `package.json` — dépendances et commande `npm run render`.
- `NOTES.md` — ce fichier.
