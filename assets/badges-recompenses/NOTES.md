# Badges de récompense — SAUTEZ ! Ascenseur 13

Huit badges 3D (Three.js) rendus en PNG transparents **200 × 200 px**, style jouet, vue trois-quarts, pour les récompenses du jeu. Même lumière que les lots `passagers` et `objets-twists` : clé chaude haut-gauche avec ombres douces, contre-jour menthe, rappel corail, appoint froid, environnement doux, tone mapping Neutral. Cadrage automatique : marge de 20 px (fourchette 16 à 24) sur les quatre côtés.

## PNG livrés

| Fichier | Badge | Poids | Marges L / T / R / B |
| --- | --- | --- | --- |
| `badge_medaille.png` | Médaille : large ruban corail à liseré crème en V, disque jaune cerclé d'or, étoile corail en relief | 23 102 o | 22 / 20 / 22 / 20 |
| `badge_coffre.png` | Coffre au trésor entrouvert : caisson corail cerclé de jaune, couvercle relevé, pièces, joyaux et rayons de lumière jaune qui sortent | 24 107 o | 24 / 20 / 24 / 20 |
| `badge_couronne.png` | Couronne jaune à 5 pointes et perles dorées, bandeau or, joyaux corail et menthe | 22 025 o | 20 / 23 / 20 / 23 |
| `badge_calendrier.png` | Calendrier : carte crème à bandeau corail et deux anneaux, 7 vignettes menthe, case du jour jaune soulevée avec pastille corail | 21 831 o | 20 / 20 / 20 / 20 |
| `badge_defi.png` | Trophée : coupe jaune à deux anses et étoile corail, pied à collier, socle encre et plaque corail | 23 545 o | 20 / 23 / 20 / 23 |
| `badge_serie.png` | Flamme corail à deux langues, cœur jaune et goutte crème en relief | 19 533 o | 23 / 20 / 23 / 20 |
| `badge_verrou.png` | Cadenas crème (anse encre fermée, serrure encre à entourage corail) sur socle encre, état « pas encore débloqué » | 21 464 o | 24 / 20 / 24 / 20 |
| `badge_parfait.png` | Sceau rond festonné (bord perlé jaune, face crème, filet corail) avec le « 25 » corail en relief | 31 733 o | 21 / 20 / 21 / 20 |

Tous : PNG **RGBA 8 bits** (type couleur 6), alpha 0 au fond, quatre coins à alpha 0, aucun sol ni décor, marges entre 16 et 24 px. Poids total ≈ 187 Ko.

## Sources

- `badges.mjs` — registre : nom du PNG → fonction de construction.
- `badges/badge-*.mjs` — un module par badge (formes, matériaux, orientation de caméra).
- `lib.mjs` — palette, matériaux, géométries arrondies (boîte arrondie, polygone et étoile arrondis extrudés, tube de rayon variable), lumière commune, cadrage automatique sur les sommets réels, rendu WebGL alpha.
- `render.mjs` — serveur local, Chromium headless (Playwright), capture 400 × 400, réduction 2 × 2 en alpha prémultiplié vers 200 × 200, contrôles, planches de contrôle.
- `package.json` — dépendances (`three`, `playwright`, `pngjs`) et commande `npm run render`.
- `NOTES.md` — ce fichier.

Les chiffres « 25 » sont faits de barres arrondies (aucune police ni fichier externe au rendu).

## Relancer le rendu

```bash
cd assets/badges-recompenses
npm install
npx playwright install chromium
npm run render                      # les 8 PNG + planches _preview/
node render.mjs badge_serie         # un seul badge
node render.mjs --out /tmp/sortie   # écrire ailleurs
```

Le script vérifie pour chaque PNG : 200 × 200, type couleur 6 (RGBA), alpha 0 présent, coins à alpha 0, marges entre 16 et 24 px, et échoue sinon. Il imprime aussi le SHA-256 de chaque fichier et écrit `_preview/planche_encre.png`, `_preview/planche_creme.png` (contrôle à l'œil sur fond encre et crème), `_preview/planche_64px.png` (lisibilité à 64 px) et `_preview/resume.json` (tailles, marges, poids, SHA-256). Ces dossiers locaux ne sont pas versionnés.

Sur une machine Linux minimale sans bibliothèques système pour Chromium : `npx playwright install-deps chromium` (en root) ou `LD_LIBRARY_PATH=<dossier des .so manquants>:$LD_LIBRARY_PATH` avant `node render.mjs`.

Le workflow `.github/workflows/render-badges-recompenses.yml` relance le rendu à chaque modification de la source et commit les 8 PNG sur `main`.
