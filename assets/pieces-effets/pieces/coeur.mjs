// Cœur de vie 3D : corail, brillant (clearcoat), forme gonflée.
import * as THREE from 'three';
import { C, M, add, extrude } from '../lib.mjs';

function heartShape(s = 0.8) {
  const h = new THREE.Shape();
  h.moveTo(0, -0.86 * s);
  h.bezierCurveTo(0.14 * s, -0.70 * s, 1.05 * s, -0.18 * s, 1.05 * s, 0.42 * s);
  h.bezierCurveTo(1.05 * s, 0.92 * s, 0.58 * s, 1.12 * s, 0.10 * s, 0.72 * s);
  h.bezierCurveTo(0.04 * s, 0.66 * s, -0.04 * s, 0.66 * s, -0.10 * s, 0.72 * s);
  h.bezierCurveTo(-0.58 * s, 1.12 * s, -1.05 * s, 0.92 * s, -1.05 * s, 0.42 * s);
  h.bezierCurveTo(-1.05 * s, -0.18 * s, -0.14 * s, -0.70 * s, 0, -0.86 * s);
  return h;
}

export function buildCoeur(root) {
  const coral = M(C.coral, 0.2, { clearcoat: 1.0, ccr: 0.1, env: 1.0 });
  // volume gonflé : extrusion fine + très large biseau arrondi
  add(root, extrude(heartShape(0.8), 0.9, 0.36, 28, 18), coral);
  root.rotation.z = -0.08;
  return { az: 0.40, el: 0.24, fov: 26 };
}
