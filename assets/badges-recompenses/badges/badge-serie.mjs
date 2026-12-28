// Badge — série : flamme corail à deux langues (extrudée), cœur jaune et goutte crème en relief
import * as THREE from 'three';
import { C, M, add, extrude } from '../lib.mjs';

// Flamme large de base ronde : langue principale à droite, petite langue à gauche.
// Coordonnées avant mise à l'échelle (largeur ≈ 1,3 ; hauteur ≈ 2,4).
function flammeShape() {
  const s = new THREE.Shape();
  s.moveTo(0, -1.05);
  s.bezierCurveTo(-0.34, -1.05, -0.62, -0.86, -0.62, -0.44);
  s.bezierCurveTo(-0.62, -0.14, -0.52, 0.06, -0.44, 0.26);
  s.bezierCurveTo(-0.4, 0.4, -0.44, 0.56, -0.58, 0.74);
  s.bezierCurveTo(-0.3, 0.68, -0.18, 0.54, -0.12, 0.42);
  s.bezierCurveTo(-0.04, 0.62, 0.08, 0.92, 0.24, 1.36);
  s.bezierCurveTo(0.26, 1.02, 0.46, 0.82, 0.56, 0.58);
  s.bezierCurveTo(0.68, 0.32, 0.66, 0.02, 0.62, -0.3);
  s.bezierCurveTo(0.6, -0.82, 0.34, -1.05, 0, -1.05);
  s.closePath();
  return s;
}

export function buildSerie(root) {
  const g = root;
  const corail = M(C.coral, 0.42, { clearcoat: 0.38 });
  const jaune = M(C.yellow, 0.4, { clearcoat: 0.4 });
  const creme = M(0xfff0b8, 0.42, { clearcoat: 0.35 });

  const flamme = new THREE.Group();
  flamme.rotation.y = -0.2;
  g.add(flamme);

  const geo = extrude(flammeShape(), 0.44, 0.15, 22);
  // Flamme extérieure corail
  add(flamme, geo, corail, { scale: [1.8, 0.98, 1] });
  // Cœur jaune
  add(flamme, geo, jaune, { pos: [0.02, 0.03, 0.13], scale: [1.06, 0.68, 0.72] });
  // Goutte crème
  add(flamme, geo, creme, { pos: [0.03, -0.04, 0.23], scale: [0.56, 0.42, 0.5] });

  return { az: 0.28, el: 0.22 };
}
