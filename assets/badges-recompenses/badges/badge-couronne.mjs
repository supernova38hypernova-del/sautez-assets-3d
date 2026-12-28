// Badge — couronne : silhouette jaune extrudée à 5 pointes, bandeau, joyaux corail et menthe
import * as THREE from 'three';
import { C, M, add, rbox, sphere, extrude, roundedPolyShape } from '../lib.mjs';

export function buildCouronne(root) {
  const g = root;
  const jaune = M(C.yellow, 0.42, { clearcoat: 0.35 });
  const or = M(0xffd968, 0.38, { clearcoat: 0.4 });
  const orSombre = M(0xf0b02e, 0.5, { clearcoat: 0.25 });
  const corail = M(C.coral, 0.3, { clearcoat: 0.5 });
  const menthe = M(C.mint, 0.3, { clearcoat: 0.5 });
  const creme = M(C.cream, 0.42, { clearcoat: 0.3 });

  const crown = new THREE.Group();
  crown.rotation.y = -0.17;
  g.add(crown);

  const D = 1.0;
  const ZF = D / 2;
  // ---- Silhouette de la couronne : 5 pointes ----
  const outline = roundedPolyShape([
    [-0.94, 0.0], [0.94, 0.0], [1.0, 0.62], [0.76, 1.54], [0.5, 0.92],
    [0.25, 1.76], [0.0, 1.0], [-0.25, 1.76], [-0.5, 0.92], [-0.76, 1.54], [-1.0, 0.62],
  ], 0.07);
  add(crown, extrude(outline, D, 0.11, 10), jaune, { pos: [0, 0.14, 0] });

  // ---- Bandeau : cerclage plus large à la base ----
  add(crown, rbox(2.04, 0.36, D + 0.16, 0.14), or, { pos: [0, 0.32, 0] });
  add(crown, rbox(2.08, 0.09, D + 0.19, 0.04), orSombre, { pos: [0, 0.16, 0] });

  // ---- Joyaux sertis sur le bandeau, face avant ----
  const gems = [[-0.62, corail], [0.0, menthe], [0.62, corail]];
  for (const [x, mat] of gems) {
    add(crown, sphere(0.17, 20, 16), mat, { pos: [x, 0.32, ZF + 0.12], scale: [1, 1, 0.75] });
    add(crown, sphere(0.05, 10, 8), creme, { pos: [x - 0.055, 0.38, ZF + 0.21], cast: false });
  }
  for (const x of [-0.31, 0.31]) {
    add(crown, sphere(0.08, 14, 10), menthe, { pos: [x, 0.32, ZF + 0.12], scale: [1, 1, 0.7], cast: false });
  }
  // Joyaux du côté droit (bord visible)
  add(crown, sphere(0.15, 18, 14), menthe, { pos: [1.03, 0.32, 0.14], scale: [0.75, 1, 1] });
  add(crown, sphere(0.15, 18, 14), menthe, { pos: [1.03, 0.32, -0.38], scale: [0.75, 1, 1] });
  add(crown, sphere(0.13, 18, 14), corail, { pos: [1.03, 0.32, -0.12], scale: [0.7, 0.78, 0.78] });

  // ---- Perles jaune clair au sommet des cinq pointes ----
  const tips = [[-0.76, 1.56, 0.16], [-0.25, 1.78, 0.17], [0.0, 1.02, 0.15], [0.25, 1.78, 0.17], [0.76, 1.56, 0.16]];
  for (const [x, y, r] of tips) {
    add(crown, sphere(r, 18, 14), or, { pos: [x, y + 0.12, 0] });
  }

  return { az: 0.14, el: 0.24 };
}
