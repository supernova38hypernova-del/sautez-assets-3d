# SAUTEZ ! Ascenseur 13 — pièces 3D

Sprites PNG rendus depuis de vrais modèles 3D (Three.js + Chromium headless) pour remplacer les dessins vectoriels 2D du jeu mobile SAUTEZ ! Ascenseur 13 (canvas 2D, écran 360x640 portrait, 720x1280 en jeu).

## Direction artistique commune (à respecter par tous)
- Palette du jeu : Encre #1B1A2E (fond sombre), Crème #FFF3DC, Corail #FF5A36, Jaune #FFC53D, Menthe #22C7A9.
- Style jouet / maquette : formes arrondies, matériaux mats ou légèrement vernis, contours lisibles, pas de photoréalisme, pas de flou.
- Rendu : trois-quarts face (caméra en légère plongée), lumière chaude venant du haut-gauche + un léger contre-jour menthe ou corail, ombre douce.
- Fond TOUJOURS transparent (PNG RGBA, alpha 0), aucun sol ni décor derrière l'objet, sauf pour les lots de décor.
- Taille : rendu à 2x de la taille d'affichage visée (anti-alias propre), objet centré, marges de 8 px minimum.
- Plusieurs variantes = plusieurs PNG séparés (pas de planche).

## Dossiers
Chaque agent travaille dans son propre dossier `assets/<lot>/` : source du modèle (script Three.js), PNG finaux, `NOTES.md` (ce que c'est, tailles, comment relancer).
