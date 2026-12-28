// SAUTEZ ! Ascenseur 13 — registre des objets des twists
// Un module par objet dans ./objets/, ce fichier donne la liste et le nom du PNG.
import { buildValise } from './objets/objet-valise.mjs';
import { buildValiseLingots } from './objets/objet-valise-lingots.mjs';
import { buildPorteCale } from './objets/objet-porte-cale.mjs';
import { buildBonde } from './objets/objet-bonde.mjs';
import { buildPanne } from './objets/objet-panne.mjs';
import { buildPeinture } from './objets/objet-peinture.mjs';
import { buildBanane } from './objets/objet-banane.mjs';

export const OBJETS = {
  valise_fermee: { build: buildValise, label: 'Valise fermée (cuir marron, sangles corail)' },
  valise_lingots: { build: buildValiseLingots, label: 'Valise ouverte pleine de lingots et de pièces' },
  porte_cale: { build: buildPorteCale, label: 'Porte palière retenue par une cale' },
  bonde_foule: { build: buildBonde, label: 'Panneau BONDE et foule compacte (3 figurines serrées)' },
  panneau_panne: { build: buildPanne, label: 'Panneau de panne avec éclair' },
  seau_peinture: { build: buildPeinture, label: 'Seau de peinture renversé' },
  banane_pelee: { build: buildBanane, label: 'Banane pelée' },
};
