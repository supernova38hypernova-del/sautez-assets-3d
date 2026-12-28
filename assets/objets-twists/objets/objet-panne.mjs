// Objet twist — panneau de panne : triangle jaune bordé d'encre, éclair corail, sur pied encre
import * as THREE from 'three';
import { C, M, add, rbox, cyl, extrude, roundedPolyShape, sphere } from '../lib.mjs';

function trianglePoints(side) {
  const R = side / Math.sqrt(3);
  return [[0, R], [-side / 2, -R / 2], [side / 2, -R / 2]];
}

export function buildPanne(root) {
  const g = root;
  const encre = M(C.ink, 0.5, { clearcoat: 0.25 });
  const jaune = M(C.yellow, 0.42, { clearcoat: 0.35 });
  const corail = M(C.coral, 0.42, { clearcoat: 0.35 });
  const menthe = M(C.mint, 0.44, { clearcoat: 0.3 });

  // ---- Pied et socle ----
  add(g, rbox(0.98, 0.18, 0.66, 0.08), encre, { pos: [0, 0.09, 0] });
  add(g, rbox(0.72, 0.07, 0.7, 0.03), menthe, { pos: [0, 0.035, 0] });
  add(g, cyl(0.08, 0.09, 0.9, 22), encre, { pos: [0, 0.62, 0] });
  // Collier jaune sur le pied
  add(g, cyl(0.125, 0.125, 0.13, 22), jaune, { pos: [0, 0.92, 0] });

  // ---- Panneau triangulaire, légèrement incliné ----
  const sign = new THREE.Group();
  sign.position.set(0, 1.72, 0.02);
  sign.rotation.set(-0.03, -0.14, 0.08);
  g.add(sign);

  // Triangle extérieur encre (bordure) puis triangle jaune collé devant
  add(sign, extrude(roundedPolyShape(trianglePoints(2.52), 0.24), 0.17, 0.04), encre);
  add(sign, extrude(roundedPolyShape(trianglePoints(2.04), 0.2), 0.09, 0.035), jaune, { pos: [0, -0.03, 0.05] });

  // Éclair corail
  const bolt = roundedPolyShape([
    [0.22, 0.92], [-0.46, -0.1], [-0.06, -0.1], [-0.22, -0.92], [0.46, 0.14], [0.06, 0.14],
  ], 0.035);
  add(sign, extrude(bolt, 0.09, 0.03), corail, { pos: [0, -0.17, 0.115], scale: [0.82, 0.8, 1] });

  // Deux petites vis encre dans les coins bas
  for (const sx of [-1, 1]) {
    add(sign, sphere(0.045, 14, 10), encre, { pos: [sx * 0.52, -0.58, 0.08], scale: [1, 1, 0.6], cast: false });
  }

  return { az: 0.44, el: 0.28 };
}
