# Cabine rétro — SAUTEZ ! Ascenseur 13

Sprite PNG d'une cabine d'ascenseur rétro en 3D (vue de face, portes ouvertes sur l'intérieur), pour remplacer le dessin vectoriel du jeu. Modèle Three.js style jouet / maquette : boiseries brun chaud, dorures, portes laquées corail, miroir au fond, tapis à motifs, plafonnier chaud, appliques, rampe en laiton et boutons d'étage ronds.

## Fichier livré

- `cabine-retro.png` — **600 × 840 px**, PNG **RGBA** (type couleur 6), fond **transparent** (alpha 0), **282 613 octets**.
- Boîte de contenu mesurée : 528 × 791 px, origine (36, 25).
- Marges : gauche 36 px, haut 25 px, droite 36 px, bas 24 px (minimum demandé : 8 px).
- Aucun sol ni décor : seuls la cabine et ses pieds sont opaques.

## Ce que contient le modèle

La source est découpée en deux modules lisibles :

- `cabine-retro.js` — scène Three.js : caméra, matériaux, structure, portes, miroir, rampe, luminaire, boutons et éclairage (exporte `buildCabineRetro`).
- `cabine-textures.js` — géométries et textures procédurales peintes en Canvas 2D (bois, tapis, cadran, boutons, plaque, reflets du miroir).

Détail du modèle :

- **Extérieur** : pilastres et bandeau en bois brun, cadres et filets de laiton, plinthe à pieds, plaque « ASCENSEUR 13 » sur le socle, cadran d'étage « 13 » (Abril Fatface) dans une lunette de laiton, éventail Art déco crème/corail/laiton au sommet, boules de laiton aux angles.
- **Portes** : deux vantaux coulissants corail laqué, ouverts de part et d'autre de la baie, panneaux moulurés et poignées en laiton.
- **Intérieur** : lambris à quatre panneaux, tapis à médaillon central (corail, or, crème, menthe, encre), miroir à cadre de laiton avec reflets peints (lueur du plafonnier, bandes de verre, bords des portes), deux appliques murales, rampe en laiton sur la paroi du fond et rampes latérales.
- **Plafond** : globe chaud suspendu par une tige et une bague en laiton.
- **Boutons** : panneau de laiton sur le pilastre droit, six boutons ronds (7, 13, 5, 12, 1, 9) ; le 13 est actif en corail.
- **Lumière** : clé chaude haut-gauche avec ombres douces (PCF), remplissage discret, contre-jour corail et touche de contre-jour menthe, lampes ponctuelles chaudes pour le plafonnier et les appliques. Tone mapping Neutral, rendu sRGB, anticrénelage MSAA.

Textures 100 % procédurales. Seules ressources externes : les polices **Fraunces** (texte « ASCENSEUR 13 ») et **Abril Fatface** (chiffres), chargées depuis le dépôt public `google/fonts` (licence SIL OFL 1.1, © The Fraunces Project Authors et © 2011 TypeTogether). Une connexion Internet est donc nécessaire au rendu ; Georgia sert de secours hors ligne.

## Caméra et cadrage

- Caméra perspective, FOV 26°, position `(0, 2.0, 17.3)`, cible `(0, 0.405, 0.05)` : vue de face, plongée d'environ 5,3°.
- Rendu 600 × 840 px, ratio 5:7, fond transparent sans décor.

## Relancer le rendu

Prérequis : Node 24 et Chromium headless Playwright.

```bash
cd assets/cabine-retro
npm install
npx playwright install chromium
npm run render
```

Le PNG est réécrit dans `assets/cabine-retro/cabine-retro.png`. Le script vérifie la taille, le type RGBA, la présence de pixels transparents et les marges minimales de 8 px, puis échoue si l'un de ces contrôles ne passe pas.

Pour écrire ailleurs : `node render.mjs chemin/vers/sortie.png`.

Le workflow GitHub Actions `.github/workflows/render-cabine-retro.yml` relance automatiquement ce rendu à chaque modification de la source et commit le PNG sur `main`.

Sur une machine Linux minimale sans bibliothèques système, installer d'abord les dépendances de Chromium (`npx playwright install-deps chromium`, en root) ou fournir `LD_LIBRARY_PATH` vers ces bibliothèques.

## Fichiers du dossier

- `cabine-retro.png` — sprite final.
- `cabine-retro.js` — scène Three.js.
- `cabine-textures.js` — textures et géométries procédurales.
- `render.mjs` — serveur local + capture Chromium headless + contrôles PNG.
- `package.json` — dépendances et commande `npm run render`.
- `NOTES.md` — ce fichier.
