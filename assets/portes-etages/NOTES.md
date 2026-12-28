# Portes d'étage et indicateur — SAUTEZ ! Ascenseur 13

Portes palières 3D (double battant, vue de face, légère plongée) et indicateur d'étage, rendus depuis de vrais modèles Three.js en PNG transparents (RGBA, alpha 0), style jouet. Même lumière que les lots `passagers` et `objets-twists` : clé chaude haut-gauche avec ombres douces, contre-jour menthe, rappel corail, appoint froid, tone mapping Neutral.

## PNG livrés

### Portes palières — 400 × 600 px (affichage jeu : 150 à 200 px de large)

| Fichier | Étage / état | Poids | Marges L / T / R / B |
| --- | --- | --- | --- |
| `porte_populaire_fermee.png` | Populaire (huisserie corail, battants crème, panneaux corail, poignée jaune) — fermée | 46 865 o | 16 / 37 / 16 / 41 |
| `porte_populaire_ouverte.png` | Populaire — ouverte sur le palier sombre | 49 532 o | 16 / 37 / 16 / 41 |
| `porte_bureau_fermee.png` | Bureau (huisserie menthe, battants encre, panneaux menthe, poignée crème) — fermée | 46 680 o | 16 / 37 / 16 / 41 |
| `porte_bureau_ouverte.png` | Bureau — ouverte sur le palier sombre | 51 513 o | 16 / 37 / 16 / 41 |
| `porte_chic_fermee.png` | Chic (huisserie jaune, battants crème, panneaux jaune, poignée corail) — fermée | 47 020 o | 16 / 37 / 16 / 41 |
| `porte_chic_ouverte.png` | Chic — ouverte sur le palier sombre | 50 034 o | 16 / 37 / 16 / 41 |

### Indicateur d'étage — 200 × 120 px

| Fichier | Contenu | Poids | Marges L / T / R / B |
| --- | --- | --- | --- |
| `indicateur_haut.png` | Cadran rond, flèche lumineuse jaune vers le haut, lunette jaune, témoin gauche allumé | 11 936 o | 20 / 13 / 20 / 15 |
| `indicateur_bas.png` | Cadran rond, flèche lumineuse corail vers le bas, lunette corail, témoin droit allumé | 12 052 o | 20 / 13 / 20 / 15 |
| `panneau_13.png` | Plaque « 13 » : boîtier encre, face crème, chiffres 3D corail, pastilles menthe/jaune | 8 239 o | 18 / 13 / 18 / 15 |

Tous : PNG **RGBA 8 bits** (type couleur 6), alpha 0 au fond, quatre coins à alpha 0, marges ≥ 13 px, aucun sol ni décor hors de l'objet. Poids total ≈ 279 Ko.

Les trois variantes de porte partagent exactement le même cadrage (points de cadrage fixes sur le cadre) : la porte ne bouge pas quand on passe de `_fermee` à `_ouverte`. Idem pour `indicateur_haut` / `indicateur_bas`.

## Ce que contient le modèle

- **Porte** (`modeles/porte.mjs`) : huisserie arrondie (deux montants, linteau, embases), seuil encre, médaillon à trois pastilles sur le linteau, paumelles colorées ; deux battants à panneaux haut/bas, plinthe et poignée verticale sur pattes. Ouverte, chaque battant pivote de 70° vers l'intérieur et découvre un palier sombre en volume (parois encre, sol, tapis, cadre de porte lointain, barre lumineuse au plafond).
- **Indicateur** (`modeles/indicateur.mjs`) : boîtier encre, cadre crème, face sombre, cadran rond à lunette colorée, flèche lumineuse en volume (émissive) pointée vers le haut (jaune) ou le bas (corail), deux témoins, quatre vis.
- **Panneau 13** (`modeles/indicateur.mjs`) : plaque encre, face crème, chiffres « 1 » et « 3 » en barres arrondies 3D corail (aucune police, aucun fichier externe), pastilles menthe et jaune.

## Sources

| Fichier | Rôle |
| --- | --- |
| `portes.mjs` | Registre : nom du PNG → taille, marge, fonction de construction |
| `modeles/porte.mjs` | Porte palière : variantes de couleurs, battants, palier sombre |
| `modeles/indicateur.mjs` | Indicateur d'étage (haut/bas) et panneau « 13 » |
| `lib.mjs` | Palette, matériaux, géométries arrondies, lumière commune, cadrage fixe, rendu WebGL alpha |
| `render.mjs` | Serveur local, Chromium headless (Playwright), capture 2×, réduction 2 × 2 en alpha prémultiplié, contrôles, planches de contrôle |
| `package.json` | Dépendances (`three`, `playwright`, `pngjs`) et commande `npm run render` |
| `NOTES.md` | Ce fichier |

Aucune ressource externe au rendu : pas de police, pas de texture, la palette du jeu seulement.

## Relancer le rendu

```bash
cd assets/portes-etages
npm install
npx playwright install chromium
npm run render                      # les 9 PNG + planches dans _preview/
node render.mjs porte_chic_ouverte  # un seul PNG
node render.mjs --out /tmp/sortie   # écrire ailleurs
```

Le script vérifie pour chaque PNG : taille attendue (400 × 600 ou 200 × 120), type couleur 6 (RGBA), alpha 0 présent, coins à alpha 0, marges ≥ 8 px, poids ≤ 400 Ko, et échoue sinon. Il écrit aussi dans `_preview/` (non versionné) : `portes_encre.png` / `portes_creme.png`, `indicateurs_encre.png` / `indicateurs_creme.png` (taille réelle), `portes_petites_*.png` (portes à 170 px de large) et `indicateurs_petits_*.png` (à 110 px de large), plus `resume.json`.

Sur une machine Linux minimale sans bibliothèques système pour Chromium : `npx playwright install-deps chromium` (en root) ou `LD_LIBRARY_PATH=<dossier des .so manquants>:$LD_LIBRARY_PATH` avant `node render.mjs`.

Le workflow `.github/workflows/render-portes-etages.yml` relance le rendu à chaque modification de la source et commit les 9 PNG sur `main`.
