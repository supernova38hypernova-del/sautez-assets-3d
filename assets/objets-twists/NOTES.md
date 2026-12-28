# Objets des twists — SAUTEZ ! Ascenseur 13

Sept objets 3D (Three.js) rendus en PNG transparents **220 × 220 px**, style jouet, vue trois-quarts, pour les surprises (twists) qui tombent pendant la partie. Même lumière que le lot `passagers` : clé chaude haut-gauche avec ombres douces, contre-jour menthe, rappel corail, appoint froid, environnement doux, tone mapping Neutral.

## PNG livrés

| Fichier | Objet | Poids | Marges L / T / R / B | Boîte visible |
| --- | --- | --- | --- | --- |
| `valise_fermee.png` | Valise fermée : cuir marron, sangles et coins corail, poignée corail, fermoirs jaunes, étiquettes menthe/crème | 28 379 o | 20 / 22 / 20 / 22 | 180 × 176 |
| `valise_lingots.png` | Valise ouverte : couvercle corail relevé, lingots d'or empilés, pièces qui débordent devant à droite, deux lingots au sol à gauche | 28 994 o | 20 / 34 / 20 / 34 | 180 × 152 |
| `porte_cale.png` | Porte palière entrouverte (huisserie corail, vantail crème à panneaux menthe, hublot, poignée jaune) retenue par une cale jaune à talon corail | 14 765 o | 59 / 20 / 59 / 20 | 102 × 180 |
| `bonde_foule.png` | Panneau « BONDE » (encre, cadre jaune, lettres crème en volume) tenu au-dessus de 3 figurines serrées (corail, menthe, jaune) | 31 319 o | 42 / 20 / 42 / 20 | 136 × 180 |
| `panneau_panne.png` | Panneau triangulaire de panne : bord encre, face jaune, éclair corail, sur pied encre à collier jaune et socle menthe | 14 050 o | 51 / 20 / 51 / 20 | 118 × 180 |
| `seau_peinture.png` | Seau corail renversé (bandeau et bourrelet crème, poignée encre) dont la peinture menthe coule en flaque devant | 24 291 o | 20 / 27 / 20 / 27 | 180 × 166 |
| `banane_pelee.png` | Banane pelée : fruit crème courbé à tige brune, quatre langues de peau jaune retroussées autour du culot | 15 249 o | 64 / 20 / 64 / 20 | 92 × 180 |

Tous : PNG **RGBA 8 bits** (type couleur 6), alpha 0 au fond, quatre coins à alpha 0, aucun sol ni décor, marges ≥ 20 px (minimum mesuré 20 px). Poids total ≈ 157 Ko.

Les marges gauche/droite sont plus larges sur les objets étroits ou hauts : le cadrage automatique applique la marge de 20 px sur l'axe le plus contraignant (haut/bas ici) et centre l'objet sur l'autre axe.

## Sources

- `objets.mjs` — registre : nom du PNG → fonction de construction.
- `objets/objet-valise.mjs`, `objet-valise-lingots.mjs`, `objet-porte-cale.mjs`, `objet-bonde.mjs`, `objet-panne.mjs`, `objet-peinture.mjs`, `objet-banane.mjs` — un module par objet (formes, matériaux, orientation de caméra `az`/`el`).
- `lib.mjs` — palette, matériaux, géométries arrondies (boîte arrondie, polygone arrondi extrudé, tube de rayon variable), lumière commune, cadrage automatique sur les sommets réels, rendu WebGL alpha.
- `render.mjs` — serveur local, Chromium headless (Playwright), capture 440 × 440, réduction 2 × 2 en alpha prémultiplié vers 220 × 220, contrôles, planches de contrôle.
- `package.json` — dépendances (`three`, `playwright`, `pngjs`) et commande `npm run render`.
- `NOTES.md` — ce fichier.

Le texte « BONDE » est fait de lettres 3D en barres arrondies (aucune police ni fichier externe au rendu).

## Relancer le rendu

```bash
cd assets/objets-twists
npm install
npx playwright install chromium
npm run render                      # les 7 PNG + planches _preview/
node render.mjs banane_pelee        # un seul objet
node render.mjs --out /tmp/sortie   # écrire ailleurs
```

Le script vérifie pour chaque PNG : 220 × 220, type couleur 6 (RGBA), alpha 0 présent, coins à alpha 0, marges ≥ 8 px, et échoue sinon. Il écrit aussi `_preview/planche_encre.png`, `_preview/planche_creme.png` (contrôle à l'œil sur fond encre et crème) et `_preview/resume.json` (tailles, marges, poids). Ces dossiers locaux ne sont pas versionnés.

Sur une machine Linux minimale sans bibliothèques système pour Chromium : `npx playwright install-deps chromium` (en root) ou `LD_LIBRARY_PATH=<dossier des .so manquants>:$LD_LIBRARY_PATH` avant `node render.mjs`.

Le workflow `.github/workflows/render-objets-twists.yml` relance le rendu à chaque modification de la source et commit les 7 PNG sur `main`.
