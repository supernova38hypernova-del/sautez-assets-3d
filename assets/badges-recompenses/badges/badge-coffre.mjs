// Badge — coffre au trésor entrouvert : caisson corail cerclé de jaune, couvercle relevé,
// pièces et rayons de lumière jaune qui sortent de l'ouverture.
import * as THREE from 'three';
import { C, M, add, rbox, sphere, cyl, torus } from '../lib.mjs';

export function buildCoffre(root) {
  const g = root;
  const corail = M(C.coral, 0.46, { clearcoat: 0.3 });
  const corailSombre = M(0xd9482a, 0.55, { clearcoat: 0.2 });
  const jaune = M(C.yellow, 0.4, { clearcoat: 0.35 });
  const or = M(0xffd968, 0.36, { clearcoat: 0.4 });
  const encre = M(C.ink, 0.5, { clearcoat: 0.2 });
  const lueur = M(C.yellow, 0.4, { emissive: C.yellow, ei: 1.5 });
  const lueurClaire = M(0xfff0b0, 0.4, { emissive: 0xffe58a, ei: 1.8 });

  // ---- Caisson ----
  const CW = 2.14, CH = 0.95, CD = 1.12;
  add(g, rbox(CW, CH, CD, 0.14), corail, { pos: [0, 0.56, 0] });
  // Bandes jaunes verticales
  for (const sx of [-0.7, 0.7]) {
    add(g, rbox(0.19, CH + 0.05, CD + 0.06, 0.06), jaune, { pos: [sx, 0.56, 0] });
  }
  // Cornière jaune en bas
  add(g, rbox(CW + 0.08, 0.16, CD + 0.08, 0.07), jaune, { pos: [0, 0.14, 0] });
  // Serrure encre sur piastra jaune, au centre du devant
  add(g, rbox(0.36, 0.38, 0.08, 0.05), jaune, { pos: [0, 0.62, CD / 2 + 0.02] });
  add(g, torus(0.08, 0.035, Math.PI * 2, 12, 28), encre, { pos: [0, 0.68, CD / 2 + 0.07], cast: false });
  add(g, rbox(0.08, 0.15, 0.05, 0.025), encre, { pos: [0, 0.56, CD / 2 + 0.065], cast: false });

  // ---- Trésor visible dans l'ouverture ----
  add(g, sphere(0.5, 24, 16), lueur, { pos: [0, 1.04, 0], scale: [1.7, 0.36, 0.9], cast: false });
  for (const [x, z, r] of [[-0.6, 0.1, 0.19], [-0.24, 0.28, 0.17], [0.34, 0.18, 0.18], [0.66, -0.06, 0.16], [0.02, -0.14, 0.17]]) {
    add(g, cyl(r, r, 0.09, 24), or, { pos: [x, 1.1, z], rot: [Math.PI / 2 - 0.25, 0, x * 0.4] });
  }
  // Joyaux menthe et corail parmi les pièces
  add(g, sphere(0.12, 16, 12), M(C.mint, 0.25, { clearcoat: 0.5 }), { pos: [-0.42, 1.2, 0.0], scale: [1, 0.85, 1] });
  add(g, sphere(0.1, 16, 12), M(C.coral, 0.25, { clearcoat: 0.5 }), { pos: [0.5, 1.2, 0.02], scale: [1, 0.85, 1] });

  // ---- Couvercle relevé, articulé à l'arrière ----
  const lid = new THREE.Group();
  lid.position.set(0, 1.04, -CD / 2 + 0.03);
  lid.rotation.x = -1.05;
  g.add(lid);
  add(lid, rbox(CW, 0.42, CD, 0.16), corail, { pos: [0, 0.2, CD / 2] });
  for (const sx of [-0.7, 0.7]) {
    add(lid, rbox(0.19, 0.47, CD + 0.06, 0.06), jaune, { pos: [sx, 0.2, CD / 2] });
  }
  add(lid, rbox(CW + 0.08, 0.15, CD + 0.08, 0.07), jaune, { pos: [0, 0.06, CD / 2] });

  // ---- Lumière jaune qui sort : éclat central + rayons ----
  add(g, sphere(0.3, 20, 16), lueurClaire, { pos: [0, 1.22, 0.02], scale: [2.1, 0.75, 1.0], cast: false });
  const rayons = [
    [0.0, 1.62, 0.0, 0.0, 0.0, 0.5], [0.46, 1.56, 0.05, 0.0, 0.0, -0.62], [-0.46, 1.52, 0.05, 0.0, 0.0, 0.62],
    [0.22, 1.72, -0.05, 0.0, 0.0, -0.28], [-0.2, 1.7, -0.05, 0.0, 0.0, 0.26],
  ];
  for (const [x, y, z, rx, ry, rz] of rayons) {
    add(g, sphere(0.09, 16, 12), lueurClaire, { pos: [x, y, z], rot: [rx, ry, rz], scale: [0.85, 2.3, 0.85], cast: false });
  }
  // Point chaud dans le coffre
  const pt = new THREE.PointLight(0xffd35a, 2.2, 3.2, 1.6);
  pt.position.set(0, 1.35, 0.25);
  g.add(pt);
  // Fond du caisson sous les pièces
  add(g, rbox(CW - 0.18, 0.06, CD - 0.16, 0.02), corailSombre, { pos: [0, 1.02, 0], cast: false });

  return { az: 0.36, el: 0.3 };
}
