// Étoile de réussite 3D : jaune et crème, facettes visibles (biseau à facettes + flatShading).
import * as THREE from 'three';
import { C, M, add, starShape, extrude } from '../lib.mjs';

export function buildEtoile(root) {
  const yellow = M(C.yellow, 0.38, { flat: true, clearcoat: 0.35 });
  const yellowDark = M(C.yellowDark, 0.44, { flat: true });
  const cream = M(C.cream, 0.42, { flat: true, clearcoat: 0.35 });

  // corps étoilé à facettes : biseau large en une seule pente
  add(root, extrude(starShape(1.0, 0.47, 5), 0.46, 0.17, 4, 1), yellow);
  // liseré arrière plus sombre pour décoller les branches sur fond clair
  add(root, extrude(starShape(1.04, 0.49, 5), 0.30, 0.15, 4, 1), yellowDark, { pos: [0, 0, -0.17] });
  // étoile crème centrale en relief, elle aussi facettée
  add(root, extrude(starShape(0.52, 0.25, 5), 0.26, 0.10, 4, 1), cream, { pos: [0, 0.02, 0.24] });

  root.rotation.z = -0.10;
  return { az: 0.46, el: 0.30, fov: 26 };
}
