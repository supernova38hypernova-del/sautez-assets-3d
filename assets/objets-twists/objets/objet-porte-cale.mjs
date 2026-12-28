// Objet twist — porte palière retenue par une cale
import * as THREE from 'three';
import { C, M, add, rbox, cyl, torus, extrude, roundedPolyShape } from '../lib.mjs';

export function buildPorteCale(root) {
  const encre = M(C.ink, 0.5, { clearcoat: 0.25 });
  const creme = M(C.cream, 0.5, { clearcoat: 0.25 });
  const corail = M(C.coral, 0.44, { clearcoat: 0.35 });
  const jaune = M(C.yellow, 0.38, { clearcoat: 0.4 });
  const menthe = M(C.mint, 0.44, { clearcoat: 0.3 });
  const verre = M(0x2d3b63, 0.2, { clearcoat: 0.7, env: 1.0 });

  const g = root;

  // ---- Huisserie corail ----
  add(g, rbox(0.26, 2.5, 0.38, 0.08), corail, { pos: [-0.75, 1.25, 0] });
  add(g, rbox(0.26, 2.5, 0.38, 0.08), corail, { pos: [0.75, 1.25, 0] });
  add(g, rbox(1.76, 0.26, 0.38, 0.08), corail, { pos: [0, 2.5, 0] });
  // Seuil encre
  add(g, rbox(1.78, 0.09, 0.48, 0.04), encre, { pos: [0, 0.045, 0.04] });
  // Fronton jaune au-dessus de la huisserie
  add(g, rbox(1.24, 0.16, 0.32, 0.07), jaune, { pos: [0, 2.72, 0] });

  // ---- Vantail crème, entrouvert vers le spectateur (charnière à gauche) ----
  const door = new THREE.Group();
  door.position.set(-0.62, 0, 0.0);
  door.rotation.y = -0.62;
  g.add(door);

  // Bas du vantail à y = 0.10, haut à 2.46
  add(door, rbox(1.16, 2.36, 0.15, 0.07), creme, { pos: [0.58, 1.28, 0] });
  // Panneaux menthe (haut et bas)
  add(door, rbox(0.84, 0.56, 0.06, 0.05), menthe, { pos: [0.58, 1.92, 0.085] });
  add(door, rbox(0.84, 0.6, 0.06, 0.05), menthe, { pos: [0.58, 0.58, 0.085] });
  // Hublot rond cerclé de jaune, verre encre
  add(door, torus(0.23, 0.06, Math.PI * 2, 14, 36), jaune, { pos: [0.58, 1.28, 0.085] });
  add(door, cyl(0.23, 0.23, 0.05, 32), verre, { pos: [0.58, 1.28, 0.08], rot: [Math.PI / 2, 0, 0] });
  // Reflet peint sur le hublot
  add(door, rbox(0.06, 0.18, 0.02, 0.02), creme, { pos: [0.51, 1.34, 0.108], rot: [0, 0, 0.5], cast: false });
  // Poignée jaune, côté libre (à droite)
  add(door, cyl(0.075, 0.075, 0.07, 20), jaune, { pos: [0.96, 1.24, 0.11], rot: [Math.PI / 2, 0, 0] });
  add(door, rbox(0.34, 0.085, 0.075, 0.035), jaune, { pos: [0.82, 1.24, 0.165], rot: [0, 0, -0.05] });
  // Paumelles jaunes côté charnière
  for (const hy of [0.5, 2.02]) {
    add(door, cyl(0.055, 0.055, 0.2, 18), jaune, { pos: [-0.005, hy, 0.09] });
  }

  // ---- Cale jaune enfoncée sous le bord libre de la porte ----
  // Le coin bas libre du vantail est vers (0.32, 0.10, 0.67) ; la cale est alignée sur la porte.
  const wedge = new THREE.Group();
  wedge.position.set(0.3, 0.0, 0.66);
  wedge.rotation.y = -0.62;
  g.add(wedge);
  // Profil : talon épais sous la porte (à gauche), pente douce vers la pointe (à droite)
  const shape = roundedPolyShape([[-0.26, 0.0], [0.38, 0.0], [0.38, 0.045], [-0.26, 0.155]], 0.03);
  add(wedge, extrude(shape, 0.4, 0.035), jaune);
  // Talon corail antidérapant
  add(wedge, rbox(0.15, 0.075, 0.44, 0.03), corail, { pos: [-0.2, 0.125, 0], rot: [0, 0, 0.34] });
  // Semelle encre
  add(wedge, rbox(0.66, 0.035, 0.44, 0.015), encre, { pos: [0.05, -0.008, 0] });

  return { az: 0.3, el: 0.28 };
}
