// Effet de raté : petite nuée grise / encre 3D (bouffée de sphères mates qui s'échappe).
import * as THREE from 'three';
import { C, M, add, sphere } from '../lib.mjs';

export function buildRate(root) {
  const light = M(C.puffLight, 0.92);
  const mid = M(C.puff, 0.92);
  const dark = M(C.puffDark, 0.9);
  const ink = M(C.ink, 0.85);

  // [x, y, z, rayon, matière]
  const puffs = [
    // nuée principale : bouffées qui se chevauchent (haut clair, bas plus sombre)
    [-0.74, -0.20, 0.00, 0.50, dark],
    [-0.34, 0.30, 0.06, 0.62, mid],
    [0.24, 0.36, 0.02, 0.64, mid],
    [0.70, -0.04, 0.00, 0.54, dark],
    [0.14, 0.98, 0.02, 0.42, light],
    [-0.46, -0.42, 0.22, 0.42, light],
    [0.10, -0.22, 0.34, 0.56, light],
    [0.56, -0.46, 0.24, 0.36, light],
    [-0.12, -0.68, 0.12, 0.38, mid],
    // petites bouffées qui s'échappent vers le haut-droite
    [0.86, 0.86, 0.10, 0.30, mid],
    [0.98, 1.28, 0.06, 0.19, light],
    [1.16, 0.52, 0.14, 0.14, dark],
    // gouttes d'encre qui retombent autour de la nuée
    [-1.12, -0.66, 0.12, 0.17, ink],
    [-1.24, -0.26, 0.10, 0.11, ink],
    [-0.94, 0.62, 0.16, 0.13, ink],
    [-0.78, 1.02, 0.08, 0.09, ink],
  ];
  for (const [x, y, z, r, mat] of puffs) {
    add(root, sphere(r, 40, 28), mat, { pos: [x, y, z], scale: [1, 0.95, 1] });
  }
  return { az: 0.32, el: 0.26, fov: 26 };
}
