# Logo titre et icône d'application — SAUTEZ ! Ascenseur 13

Logo du jeu et icône de l'application, modélisés en vraie 3D (Three.js) et rendus en PNG par Chromium headless. Style jouet arrondi et mat, lumière commune aux autres lots (clé chaude haut-gauche, contre-jour menthe, rappel corail, appoint froid, tone mapping Neutral). Aucune police : les lettres sont des polygones arrondis extrudés et biseautés.

## PNG livrés

| Fichier | Taille | Poids | Contenu |
| --- | --- | --- | --- |
| `logo_sautez.png` | 600 × 300 px | 44 421 o | Titre « SAUTEZ ! » couleur, fond transparent |
| `logo_sautez_mono.png` | 600 × 300 px | 37 720 o | Même titre, une seule couleur crème, fond transparent |
| `icone_app_512.png` | 512 × 512 px | 53 179 o | Icône d'application, fond Encre à coins arrondis, ascenseur 3D trois-quarts |
| `icone_app_512_adaptive_fg.png` | 512 × 512 px | 39 973 o | Calque avant adaptatif Android : ascenseur seul, transparent |

Tous : PNG **RGBA 8 bits** (type couleur 6).

- **Logo couleur** : lettres crème à tranche et biseau encre, boîte de contenu 534 × 268 px, marges L 33 / T 16 / R 33 / B 16 px, coins à alpha 0, 52 % de pixels transparents. Lisible à 300 × 150 px sur fond encre (lettres crème) et sur fond crème (contour encre).
- **Logo mono** : même géométrie et mêmes marges, tout en crème (pour fond sombre chargé).
- **Icône** : 512 × 512 px, coins arrondis de rayon 112 px dessinés dans l'image (alpha 0 hors du carré arrondi, 4 % de pixels transparents), fond Encre `#1B1A2E` plein, centre opaque. Ascenseur mesuré hors fond : 256 × 404 px (50 % × 79 % de l'icône). Lisible à 48 px : cabine corail, portes crème, grande flèche jaune, toit crème, gyrophare jaune.
- **Calque adaptatif** : 512 × 512 px, fond transparent, ascenseur mesuré 214 × 332 px, entièrement dans les 66 % centraux (zone de sécurité 87..425 px).

## Ce que contient le modèle

- **Lettres** (`logo.mjs`) : S, A (contre triangulaire évidé), T, E, Z tracés comme polygones à coins arrondis, extrudés sur 0,55 unité avec biseau 0,09 ; hauteur de capitale 6,6 unités, trait 0,66. Faces crème, tranches et biseaux encre. Barre du « ! » jaune légèrement plus large en haut, point du « ! » = galet corail arrondi.
- **Le « U » est une cabine** (`logo.mjs`, `buildCabineU`) : socle et toit crème, corps corail, deux vantaux crème, flèche jaune vers le haut en relief, afficheur encre avec « 13 » crème en barres, câble menthe et attache encre jusqu'au sommet du logo.
- **Ascenseur de l'icône** (`icone.mjs`) : soubassement et toit crème, corps corail, deux vantaux crème à boutons menthe, grande flèche jaune en relief, afficheur encre « 13 », tige encre et bille jaune sur le toit. Caméra trois-quarts : azimut −28,6°, plongée 9,7°, FOV 22°.
- **Mode mono** : un seul matériau crème remplace tous les matériaux (formes lisibles par les biseaux et l'éclairage).

## Sources

| Fichier | Rôle |
| --- | --- |
| `lib.mjs` | Palette, matériaux, géométries arrondies, extrusion biseautée, lumière commune, cadrage automatique, rendu WebGL alpha |
| `logo.mjs` | Tracés des lettres, cabine « U », point du « ! », logo couleur et mono |
| `icone.mjs` | Ascenseur de l'icône et réglages de caméra |
| `registre.mjs` | Nom du PNG → taille, marge de cadrage, mode de fond, constructeur |
| `render.mjs` | Serveur local, capture Chromium headless à 2×, réduction 2 × 2 en alpha prémultiplié, fond Encre à coins arrondis de l'icône, contrôles, planches de contrôle |
| `package.json` | Dépendances (`three`, `playwright`, `pngjs`) et commande `npm run render` |
| `NOTES.md` | Ce fichier |

Aucune ressource externe au rendu : pas de police, pas de texture, la palette du jeu seulement.

## Relancer le rendu

```bash
cd assets/logo-titre
npm install
npx playwright install chromium
npm run render                      # les 4 PNG + planches dans _preview/
node render.mjs logo_sautez        # un seul PNG
node render.mjs --out /tmp/sortie  # écrire ailleurs
```

Le script vérifie pour chaque PNG : taille attendue, type couleur 6 (RGBA), coins à alpha 0, poids ≤ 400 Ko ; pour les logos : fond transparent et marges ≥ 8 px ; pour l'icône : fond encre `#1B1A2E` sur le bord, centre opaque, ascenseur ≥ 66 % de la hauteur et ≥ 40 % de la largeur ; pour le calque adaptatif : contenu entièrement dans les 66 % centraux. Il échoue si un contrôle ne passe pas.

Il écrit aussi dans `_preview/` (non versionné) : `logo_600_encre.png`, `logo_600_creme.png`, `logo_300_encre.png`, `logo_300_creme.png`, `icone_512_encre.png`, `icone_512_creme.png`, `icone_tailles_encre.png`, `icone_tailles_creme.png` (icône et calque adaptatif à 48, 96 et 256 px) et `resume.json`.

Sur une machine Linux minimale sans bibliothèques système pour Chromium : `npx playwright install-deps chromium` (en root) ou `LD_LIBRARY_PATH=<dossier des .so manquants>:$LD_LIBRARY_PATH` avant `node render.mjs`.

Le workflow `.github/workflows/render-logo-titre.yml` relance le rendu à chaque modification de la source et commit les 4 PNG sur `main` (ou à la demande via `workflow_dispatch`).
