// Éclair 3D (bonus de vitesse / défi) : crème et jaune avec liseré corail.
// Trois couches extrudées : corail (plus large, derrière), crème (milieu), jaune (devant).
import * as THREE from 'three';
import { C, M, add, roundedPolyShape, extrude } from '../lib.mjs';

// Contour d'éclair (pointe en haut à droite, pointe en bas à gauche)
const BOLT = [
  [0.34, 1.05],
  [-0.62, -0.08],
  [-0.10, -0.08],
  [-0.20, -1.05],
  [0.62, 0.18],
  [0.12, 0.18],
];

const WIDE = 1.40;

function boltLayer(scale, depth, bevel, bevelSegments) {
  const pts = BOLT.map(([x, y]) => [x * scale * WIDE, y * scale]);
  return extrude(roundedPolyShape(pts, 0.10 * scale), depth, bevel, 16, bevelSegments);
}

export function buildEclair(root) {
  // liseré corail : plus large et en retrait
  add(root, boltLayer(1.21, 0.24, 0.055, 4), M(C.coral, 0.4, { clearcoat: 0.4 }), { pos: [0, 0, -0.10] });
  // corps crème
  add(root, boltLayer(1.11, 0.30, 0.06, 4), M(C.cream, 0.42, { clearcoat: 0.4 }), { pos: [0, 0, 0.02] });
  // face jaune
  add(root, boltLayer(1.0, 0.36, 0.07, 5), M(C.yellow, 0.34, { clearcoat: 0.6 }), { pos: [0, 0, 0.13] });
  // éclat central clair en léger relief
  add(root, boltLayer(0.46, 0.12, 0.04, 3), M(C.yellowLight, 0.3, { clearcoat: 0.6 }), { pos: [0.01, 0.0, 0.3] });

  root.rotation.z = -0.34;
  return { az: 0.34, el: 0.24, fov: 26 };
}
