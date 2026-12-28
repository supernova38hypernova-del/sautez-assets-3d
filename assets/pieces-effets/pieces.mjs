// Registre des pièces et effets : nom → constructeur, taille finale, marge, suréchantillonnage.
import { buildPieceFace, buildPieceTroisQuarts } from './pieces/piece-monnaie.mjs';
import { buildEclair } from './pieces/eclair.mjs';
import { buildEtoile } from './pieces/etoile.mjs';
import { buildCoeur } from './pieces/coeur.mjs';
import { buildTape } from './pieces/tape.mjs';
import { buildRate } from './pieces/rate.mjs';
import { CONFETTIS } from './pieces/confettis.mjs';

const pieces = {
  piece_face: { file: 'piece_face.png', size: 160, ss: 2, margin: 14, build: buildPieceFace, note: 'Pièce de monnaie, vue de face' },
  piece_trois_quarts: { file: 'piece_trois_quarts.png', size: 160, ss: 2, margin: 14, build: buildPieceTroisQuarts, note: 'Pièce de monnaie, vue de trois-quarts (tranche crème visible)' },
  eclair: { file: 'eclair.png', size: 160, ss: 2, margin: 14, build: buildEclair, note: 'Éclair (bonus de vitesse / défi)' },
  etoile: { file: 'etoile.png', size: 200, ss: 2, margin: 14, build: buildEtoile, note: 'Étoile de réussite à facettes' },
  coeur: { file: 'coeur.png', size: 160, ss: 2, margin: 14, build: buildCoeur, note: 'Cœur de vie corail brillant' },
  tape_parfait: { file: 'tape_parfait.png', size: 300, ss: 2, margin: 14, build: buildTape, note: 'Effet de tape parfait (anneau segmenté + rayons)' },
  rate: { file: 'rate.png', size: 240, ss: 2, margin: 16, build: buildRate, note: 'Effet de raté (nuée grise / encre)' },
};

for (const c of CONFETTIS) {
  pieces[c.name] = {
    file: `${c.name}.png`, size: 80, ss: 4, margin: 14, build: c.build, note: `Confetti 3D ${c.color}`,
  };
}

export const PIECES = pieces;
export const PIECE_NAMES = Object.keys(pieces);
