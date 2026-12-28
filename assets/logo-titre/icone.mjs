// SAUTEZ ! Ascenseur 13 — icône d'application : ascenseur 3D vu de trois-quarts.
// Cabine corail, toit et soubassement crème, portes crème, grande flèche jaune,
// afficheur « 13 » encre. Fond transparent (le fond encre est posé par render.mjs).
import { THREE, makeMats, rbox, cyl, sphere, extrude, roundedPolyShape, add } from './lib.mjs';

function buildAscenseur(root, { mono = false } = {}) {
  const mats = makeMats(mono);
  const g = new THREE.Group();
  g.name = 'Ascenseur';
  root.add(g);

  const zf = 0.85; // face avant du corps

  // Soubassement crème
  add(g, rbox(3.3, 0.5, 2.0, 0.22), mats.cream, { pos: [0, -1.9, 0], name: 'soubassement' });
  // Corps corail
  add(g, rbox(3.0, 3.7, 1.7, 0.36), mats.coral, { pos: [0, 0.2, 0], name: 'corps' });
  // Toit crème
  add(g, rbox(3.32, 0.56, 2.0, 0.24), mats.cream, { pos: [0, 2.32, 0], name: 'toit' });
  // Gyrophare : tige encre + bille jaune
  add(g, cyl(0.12, 0.14, 0.26, 24), mats.ink, { pos: [0, 2.72, 0], name: 'gyro-tige' });
  add(g, sphere(0.3, 32, 20), mats.yellow, { pos: [0, 3.06, 0], name: 'gyro-bille' });

  // Deux vantaux crème
  for (const sx of [-1, 1]) {
    add(g, rbox(1.18, 2.15, 0.16, 0.09), mats.cream, { pos: [sx * 0.635, 0, zf + 0.05], name: 'vantail' });
  }
  // Petits boutons menthe sur le montant droit
  for (const sy of [-1, 1]) {
    add(g, sphere(0.11, 20, 14), mats.mint, { pos: [1.36, 0.42 * sy, zf + 0.04], name: 'bouton' });
  }

  // Grande flèche jaune vers le haut, en relief sur les vantaux
  add(g, rbox(0.4, 1.3, 0.15, 0.08), mats.yellow, { pos: [0, -0.22, zf + 0.18], name: 'fleche-tige' });
  const head = roundedPolyShape([
    [-0.68, 0], [0.68, 0], [0, 0.84],
  ], 0.1);
  const { geo, mats: hm } = extrude(head, 0.15, 0.045, mats.yellow, mats.yellow, 8);
  add(g, geo, hm, { pos: [0, 0.4, zf + 0.18], name: 'fleche-tete' });

  // Afficheur encre + « 13 » crème sur le linteau
  add(g, rbox(1.32, 0.56, 0.14, 0.12), mats.ink, { pos: [0, 1.62, zf + 0.05], name: 'afficheur' });
  addDigits13(g, 0, 1.62, zf + 0.13, mats);

  return g;
}

function addDigits13(parent, x, y, z, mats) {
  const b = (w, h, d, px, py, r = 0.04) => add(parent, rbox(w, h, d, r), mats.cream, { pos: [x + px, y + py, z] });
  // « 1 »
  b(0.12, 0.4, 0.06, -0.26, 0, 0.05);
  b(0.12, 0.2, 0.06, -0.34, 0.11, 0.05).rotation.z = 0.62;
  // « 3 »
  for (const dy of [0.15, 0, -0.15]) b(0.27, 0.1, 0.06, 0.14, dy, 0.045);
  for (const dy of [0.075, -0.075]) b(0.1, 0.1, 0.06, 0.225, dy, 0.045);
}

export function buildIcone(root, opts = {}) {
  return { ...opts, root: buildAscenseur(root, opts) };
}

// Caméras (mêmes réglages pour l'icône et le calque adaptatif)
export const CAM_ICONE = { az: -0.5, el: 0.17, fov: 22 };

export default buildIcone;
