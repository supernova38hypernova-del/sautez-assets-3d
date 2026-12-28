// SAUTEZ ! Ascenseur 13 — registre des rendus du lot logo-titre.
// Chaque entrée : nom du PNG, taille finale, marge de cadrage, mode de fond, caméra, constructeur.
import { buildLogo } from './logo.mjs';
import { buildIcone, CAM_ICONE } from './icone.mjs';

export const ITEMS = {
  logo_sautez: {
    w: 600, h: 300, margin: 16, mode: 'logo',
    label: 'Titre « SAUTEZ ! » 3D couleur (lettres crème, U = cabine corail, ! jaune/corail), fond transparent',
    build: (root) => ({ ...buildLogo(root, { mono: false }), az: -0.17, el: 0.1, fov: 15 }),
  },
  logo_sautez_mono: {
    w: 600, h: 300, margin: 16, mode: 'logo',
    label: 'Titre « SAUTEZ ! » 3D monochrome crème, fond transparent',
    build: (root) => ({ ...buildLogo(root, { mono: true }), az: -0.17, el: 0.1, fov: 15 }),
  },
  icone_app_512: {
    w: 512, h: 512, margin: 54, mode: 'icon',
    label: 'Icône d\'application 512x512 : fond Encre à coins arrondis, ascenseur 3D trois-quarts',
    build: (root) => ({ ...buildIcone(root), ...CAM_ICONE }),
  },
  icone_app_512_adaptive_fg: {
    w: 512, h: 512, margin: 90, mode: 'adaptive',
    label: 'Calque avant adaptatif Android : ascenseur seul, transparent, dans les 66 % centraux',
    build: (root) => ({ ...buildIcone(root), ...CAM_ICONE }),
  },
};

export const NAMES = Object.keys(ITEMS);
