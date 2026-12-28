// Objet twist — valise ouverte pleine de lingots d'or, avec des pièces qui débordent
import * as THREE from 'three';
import { C, M, add, rbox, cyl, torus, sphere, extrude, roundedPolyShape } from '../lib.mjs';

let ingotGeo = null;
function getIngotGeo() {
  if (!ingotGeo) {
    // Lingot trapézoïdal : base large, dessus plus étroit
    const s = roundedPolyShape([[-0.32, -0.11], [0.32, -0.11], [0.22, 0.11], [-0.22, 0.11]], 0.045);
    ingotGeo = extrude(s, 0.27, 0.04);
  }
  return ingotGeo;
}

export function buildValiseLingots(root) {
  const cuir = M(C.leather, 0.62);
  const corail = M(C.coral, 0.44, { clearcoat: 0.35 });
  const jaune = M(C.yellow, 0.4, { clearcoat: 0.3 });
  const creme = M(C.cream, 0.56);
  const encre = M(C.ink, 0.5);
  const or = M(C.gold, 0.3, { metal: 0.72, env: 1.0, clearcoat: 0.2 });
  const orClair = M(C.goldLight, 0.26, { metal: 0.68, env: 1.05 });

  const g = root;

  // ---- Bas de la valise ----
  add(g, rbox(2.3, 0.62, 1.05, 0.15), cuir, { pos: [0, 0.34, 0] });
  // Intérieur sombre
  add(g, rbox(2.1, 0.14, 0.88, 0.06), M(0x2a2748, 0.8), { pos: [0, 0.6, 0] });
  // Sangles corail
  for (const sx of [-1, 1]) {
    add(g, rbox(0.16, 0.67, 1.1, 0.06), corail, { pos: [sx * 0.64, 0.34, 0] });
  }
  // Coins corail
  for (const sx of [-1, 1]) {
    add(g, rbox(0.32, 0.32, 1.11, 0.09), corail, { pos: [sx * 0.98, 0.18, 0] });
  }
  // Poignée corail sur le devant
  add(g, torus(0.25, 0.07, Math.PI, 12, 28), corail, { pos: [0, 0.3, 0.58] });
  // Pieds encre
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      add(g, cyl(0.09, 0.1, 0.1, 16), encre, { pos: [sx * 0.9, 0.05, sz * 0.34] });
    }
  }

  // ---- Couvercle relevé, incliné vers l'arrière ----
  const lid = new THREE.Group();
  lid.position.set(0, 0.6, -0.5);
  lid.rotation.x = -0.2;
  g.add(lid);
  add(lid, rbox(2.3, 1.1, 0.17, 0.11), cuir, { pos: [0, 0.55, 0] });
  add(lid, rbox(2.08, 0.9, 0.09, 0.07), corail, { pos: [0, 0.55, 0.075] });
  // Poche intérieure (sangle encre + papiers crème et jaune)
  add(lid, rbox(1.98, 0.12, 0.05, 0.025), encre, { pos: [0, 0.36, 0.12] });
  add(lid, rbox(0.64, 0.36, 0.04, 0.02), creme, { pos: [-0.36, 0.72, 0.125], rot: [0, 0, 0.08] });
  add(lid, rbox(0.38, 0.26, 0.04, 0.02), jaune, { pos: [0.44, 0.7, 0.125], rot: [0, 0, -0.1] });
  // Coins corail du couvercle
  for (const sx of [-1, 1]) {
    add(lid, rbox(0.32, 0.32, 0.2, 0.08), corail, { pos: [sx * 0.99, 0.92, 0] });
  }

  // ---- Lingots ----
  const ingot = (x, y, z, rx = 0, ry = 0, rz = 0, mat = or) =>
    add(g, getIngotGeo(), mat, { pos: [x, y, z], rot: [rx, ry, rz] });

  // Rangée du fond, dans la valise
  ingot(-0.68, 0.8, -0.26, 0, 0.05, 0.02);
  ingot(0.0, 0.8, -0.28, 0, -0.04, -0.02, orClair);
  ingot(0.68, 0.8, -0.26, 0, 0.06, 0.02);
  // Deuxième rangée
  ingot(-0.36, 0.99, -0.02, 0.02, -0.08, 0.05, orClair);
  ingot(0.36, 0.99, 0.0, 0.02, 0.07, -0.04);
  // Lingot posé en couronne sur les deux précédents
  ingot(-0.02, 1.175, -0.14, 0.03, 0.04, 0.07, orClair);
  // Lingot qui bascule par-dessus le bord avant
  ingot(0.76, 0.58, 0.62, 0.92, -0.3, 0.12, orClair);
  // Deux lingots tombés au sol à gauche
  ingot(-1.42, 0.165, 0.44, 0.0, 0.6, -0.1);
  ingot(-1.32, 0.395, 0.42, 0.0, 0.3, -0.1, orClair);

  // ---- Pièces d'or ----
  const coinGeo = cyl(0.17, 0.17, 0.055, 28);
  const rimGeo = torus(0.135, 0.035, Math.PI * 2, 10, 28);
  const coin = (x, y, z, rx = 0, ry = 0, rz = 0, mat = orClair) => {
    const c = add(g, coinGeo, mat, { pos: [x, y, z], rot: [rx, ry, rz] });
    add(c, rimGeo, or, { pos: [0, 0.028, 0], rot: [Math.PI / 2, 0, 0], cast: false });
  };
  const plat = [Math.PI / 2, 0, 0];
  // Dans la valise
  coin(-0.66, 0.7, 0.26, plat[0], 0, 0);
  coin(-0.38, 0.72, 0.3, plat[0], 0.3, 0);
  coin(-0.12, 0.7, 0.34, plat[0], 0.2, 0);
  coin(-0.13, 0.755, 0.33, plat[0], 0.5, 0, or);
  coin(-0.14, 0.81, 0.32, plat[0], 0.1, 0);
  coin(-0.56, 0.82, 0.34, 0.85, 0.4, 0.2);
  coin(0.08, 0.72, 0.36, 1.05, -0.3, 0.1);
  // Débordent sur le bord avant, puis au sol devant à droite
  coin(0.36, 0.66, 0.56, 1.25, 0.2, 0.1);
  coin(0.5, 0.4, 0.8, 1.0, -0.2, 0.3);
  coin(1.1, 0.03, 0.66, plat[0], 0.2, 0);
  coin(1.36, 0.03, 0.94, plat[0], -0.4, 0);
  coin(1.38, 0.09, 0.92, plat[0], 0.5, 0, or);
  coin(0.98, 0.03, 1.0, plat[0], 0.7, 0);
  coin(1.62, 0.03, 0.62, plat[0], 0.9, 0, or);
  coin(1.22, 0.09, 0.68, plat[0], 0.3, 0);

  return { az: 0.48, el: 0.38 };
}
