# Cabine Cristal — SAUTEZ ! Ascenseur 13

Sprite PNG de la cabine premium déblocable « Cristal » (vue de face, légère plongée, portes ouvertes sur l'étage). Modèle Three.js : verre et cristal translucides, structure chromée fine, liserés corail et menthe, sol en verre dépoli, boutons ronds lumineux, cadran « 13 » en cristal, plafonnier froid.

## Fichier livré

- `cabine-cristal.png` — **600 × 840 px**, PNG **RGBA** (type couleur 6), fond **transparent** (alpha 0), **245 596 octets** (~240 Ko).
- Boîte de contenu mesurée : 516 × 787 px, origine (42, 29).
- Marges : gauche 42 px, haut 29 px, droite 42 px, bas 24 px (minimum exigé : 8 px).
- Aucun sol ni décor : seuls la cabine et ses pieds sont opaques.

## Ce que contient le modèle

La source est coupée en deux modules lisibles :

- `cabine-cristal.js` — scène Three.js : caméra, matériaux, socle, pilastres, bandeau, couronne de cristal, intérieur, portes, boutons, lumières et cadrage automatique (exporte `buildCabineCristal`).
- `cristal-textures.js` — géométries et textures procédurales peintes en Canvas 2D (verre glacé, paroi du fond, sol dépoli, cadran, boutons, plaque, reflets des portes).

Détail du modèle :

- **Socle** : plinthe bleu encre vernie, pieds et filets chromés, liseré lumineux corail à gauche et menthe à droite, plaque « ASCENSEUR 13 », seuil chromé.
- **Pilastres** : panneaux de verre glacé (facettes, reflets diagonaux, éclats), montants et colliers chromés fins. À gauche, un vitrail encre porte trois gemmes menthe taillées ; à droite, le panneau de boutons.
- **Bandeau** : verre glacé, rails chromés, liserés corail (gauche) et menthe (droite), cadran « 13 » en cristal dans un anneau chromé, gemmes corail et menthe dans des bélières.
- **Couronne** : plaque chromée, grand cristal taillé translucide, deux cristaux secondaires, gemmes corail et menthe, pointes chromées, boules chromées aux angles.
- **Intérieur** : paroi du fond en verre glacé éclairée par le plafonnier froid (halo, joints, bande dépolie, losanges corail et menthe), nervures et rampe chromées, parois latérales de glace, sol en verre dépoli à damier et médaillon central (encre, menthe, corail, crème), plafonnier froid encadré de chrome, deux bandeaux lumineux, pendentif en cristal.
- **Portes** : deux vantaux en verre translucide ouverts, cadre chromé, reflets peints, poignées chromées, liseré lumineux corail sur l'arête gauche et menthe sur l'arête droite.
- **Boutons** : panneau chromé à fond encre sur le pilastre droit, six boutons ronds lumineux (7, 13, 5, 12, 1, 9) ; le 13 est actif en corail avec anneau jaune.
- **Lumière** : clé froide haut-gauche avec ombres douces (PCF), remplissage froid, contre-jour corail (haut droite) et menthe (bas gauche), plafonnier froid ponctuel, touches corail, menthe et blanche pour les reflets du chrome et du cristal. Tone mapping Neutral, rendu sRGB, anticrénelage MSAA.

Textures 100 % procédurales. Seules ressources externes : les polices **Fraunces** (plaque) et **Abril Fatface** (chiffres du cadran et des boutons), chargées depuis `google/fonts` (SIL OFL 1.1). Georgia sert de secours hors ligne.

## Caméra et cadrage

- Caméra perspective, FOV 26°, vue de face avec plongée d'environ 5,3°.
- Le cadrage est automatique : la caméra recule le long de l'axe de visée jusqu'à ce que la boîte du modèle tienne dans 600 × 840 px avec 10 px de garde (marges réelles mesurées ci-dessus).

## Relancer le rendu

Prérequis : Node 24 et Chromium headless Playwright.

```bash
cd assets/cabine-cristal
npm install
npx playwright install chromium
npm run render
```

Le PNG est réécrit dans `assets/cabine-cristal/cabine-cristal.png`. Le script vérifie la taille, le type RGBA, la présence de pixels transparents, les marges minimales de 8 px et un poids maximal de 600 Ko, puis échoue si un contrôle ne passe pas.

Pour écrire ailleurs : `node render.mjs chemin/vers/sortie.png`.

Le workflow GitHub Actions `.github/workflows/render-cabine-cristal.yml` relance ce rendu à chaque modification de la source et commit le PNG sur `main`.

Sur une machine Linux minimale sans bibliothèques système, installer d'abord les dépendances de Chromium (`npx playwright install-deps chromium`, en root) ou fournir `LD_LIBRARY_PATH` vers ces bibliothèques.

## Fichiers du dossier

- `cabine-cristal.png` — sprite final (produit par le workflow Actions depuis la source).
- `cabine-cristal.js` — scène Three.js.
- `cristal-textures.js` — textures et géométries procédurales.
- `render.mjs` — serveur local + capture Chromium headless + contrôles PNG.
- `package.json` — dépendances et commande `npm run render`.
- `NOTES.md` — ce fichier.
