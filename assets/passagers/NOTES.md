# Lot « passagers » — SAUTEZ ! Ascenseur 13

Quatre figurants en vraie 3D (Three.js), rendus en PNG RGBA à fond transparent pour remplacer les dessins vectoriels du jeu.

| Fichier | Sujet | Taille PNG |
|---|---|---|
| `passager_mamie.png` | Petite mamie au chignon gris, lunettes rondes, robe menthe, châle corail, sac à provisions (baguette, poireaux, pomme) | 160 x 210 px |
| `passager_presse.png` | Homme pressé en chemise crème, cravate corail de travers, attaché-case jaune, en pleine foulée | 160 x 210 px |
| `passager_chien.png` | Dame au chapeau jaune et manteau corail, gants crème, laisse en main ; son chien jaune est assis à ses pieds dans le même rendu | 160 x 210 px |
| `passager_ado.png` | Ado en sweat à capuche menthe, casque audio jaune/encre sur les oreilles, téléphone à la main | 160 x 210 px |

## Caractéristiques communes
- Format : PNG RGBA 8 bits (type couleur 6), alpha 0 autour de l'objet, coins à alpha 0, aucun décor.
- Taille : 160 x 210 px (prévu pour un affichage 80 x 105 sur l'écran 360 x 640, soit x2). Le canvas WebGL est un buffer 320 x 420 réduit à 160 x 210 par le navigateur, ce qui donne un anti-aliasing propre.
- Marges minimales mesurées après rendu : 13 px (haut), 14 px (bas), 32 px (gauche), 33 px (droite). Exigence : 8 px minimum.
- Cadrage : caméra trois-quarts face, légère plongée (azimut 27–30°, élévation 11–14°, focale 26°). Le cadrage est calculé automatiquement pour que le personnage et l'empreinte de son ombre tiennent dans l'image avec 11 px de marge.
- Lumière : clé chaude haut-gauche (`#ffe2ba`), contre-jour menthe arrière-droite, rappel corail arrière-gauche, fill froid léger, environnement doux (RoomEnvironment, intensité 0,3), tone mapping Neutral.
- Ombre : taches de contact douces (dégradé radial encre `#1B1A2E`, deux couches par appui), sans sol ni décor.
- Palette : Encre `#1B1A2E`, Crème `#FFF3DC`, Corail `#FF5A36`, Jaune `#FFC53D`, Menthe `#22C7A9`, plus teintes de peau, cheveux et sac kraft.
- Matériaux : `MeshStandardMaterial` mats à légèrement vernis (roughness 0,22 à 0,8), formes arrondies (sphères, capsules, profils de révolution à congés, boîtes extrudées à biseau).

## Sources
- `scene-passagers.mjs` : scène Three.js, lumières, ombres douces, cadrage automatique et rendu.
- `perso-mamie.mjs`, `perso-presse.mjs`, `perso-chien.mjs`, `perso-ado.mjs` : construction de chaque personnage.
- `lib-passagers.mjs` : palette, matériaux, géométries arrondies et pose du visage.
- `render.html` : page transparente 160 x 210 qui charge Three.js (importmap) et rend un passager.
- `render-passagers.mjs` : serveur local, Chromium headless (Playwright), capture PNG (`omitBackground`), contrôle taille / alpha / marges.

## Relancer
Depuis la racine du dépôt (Node 24, `three`, `playwright` et `pngjs` installés) :

```bash
npm install three playwright pngjs
npx playwright install chromium
node assets/passagers/render-passagers.mjs            # les 4 PNG
node assets/passagers/render-passagers.mjs ado chien  # seulement certains
```

Sur une machine Linux sans bibliothèques système, lancer d'abord `npx playwright install-deps chromium` (droits root) ou fournir les bibliothèques via `LD_LIBRARY_PATH`. Variante pour regarder une scène dans un navigateur : servir la racine du dépôt en HTTP puis ouvrir `/assets/passagers/render.html?char=mamie` (ou `presse`, `chien`, `ado`).

Le script de capture réécrit les PNG dans ce dossier et affiche pour chacun : dimensions, marges gauche/droite/haut/bas, pourcentage de pixels opaques et alpha des quatre coins.
