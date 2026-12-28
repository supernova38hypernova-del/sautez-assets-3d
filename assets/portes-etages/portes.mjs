// SAUTEZ ! Ascenseur 13 — registre des portes d'étage et de l'indicateur.
// Chaque entrée : nom du PNG, taille finale, marge mini, fonction de construction.
// Les 9 PNG sont rendus par `npm run render` (render.mjs) et re-commits par le workflow.
import { makePorte } from './modeles/porte.mjs';
import { makeIndicateur, makePanneau13 } from './modeles/indicateur.mjs';

export const ITEMS = {
  // Portes palières 400 x 600 (affichées vers 150 à 200 px de large dans le jeu)
  porte_populaire_fermee: { w: 400, h: 600, margin: 14, build: makePorte('populaire', false), label: 'Porte palière étage populaire (corail/crème), fermée' },
  porte_populaire_ouverte: { w: 400, h: 600, margin: 14, build: makePorte('populaire', true), label: 'Porte palière étage populaire (corail/crème), ouverte sur le palier sombre' },
  porte_bureau_fermee: { w: 400, h: 600, margin: 14, build: makePorte('bureau', false), label: 'Porte palière étage bureau (menthe/encre), fermée' },
  porte_bureau_ouverte: { w: 400, h: 600, margin: 14, build: makePorte('bureau', true), label: 'Porte palière étage bureau (menthe/encre), ouverte sur le palier sombre' },
  porte_chic_fermee: { w: 400, h: 600, margin: 14, build: makePorte('chic', false), label: 'Porte palière étage chic (jaune/crème), fermée' },
  porte_chic_ouverte: { w: 400, h: 600, margin: 14, build: makePorte('chic', true), label: 'Porte palière étage chic (jaune/crème), ouverte sur le palier sombre' },
  // Indicateur d'étage 200 x 120
  indicateur_haut: { w: 200, h: 120, margin: 12, build: makeIndicateur('haut'), label: 'Indicateur d\'étage, flèche lumineuse jaune vers le haut' },
  indicateur_bas: { w: 200, h: 120, margin: 12, build: makeIndicateur('bas'), label: 'Indicateur d\'étage, flèche lumineuse corail vers le bas' },
  panneau_13: { w: 200, h: 120, margin: 12, build: makePanneau13(), label: 'Panneau « 13 » (plaque encre, face crème, chiffres corail en volume)' },
};

export const NAMES = Object.keys(ITEMS);
