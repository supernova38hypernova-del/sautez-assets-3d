// Badge — parfait : sceau rond festonné (bord perlé jaune, face crème, filet corail) avec « 25 » en relief
import * as THREE from 'three';
import { C, M, add, rbox, cyl, torus, sphere, extrude, roundedPolyShape } from '../lib.mjs';

// Chiffres « jouet » en barres arrondies (aucune police requise). Haut de 0,8 ; origine en bas à gauche.
const H = 0.8, T = 0.18, D = 0.12;
function bar(parent, mat, w, h, x, y, z = 0) {
  return add(parent, rbox(w, h, D, Math.min(0.07, Math.min(w, h) * 0.45)), mat, { pos: [x, y, z] });
}
const mid = H / 2;
const CHIFFRES = {
  '2'(p, m, z) {
    bar(p, m, 0.56, T, 0.28, H - T / 2, z);
    bar(p, m, T, 0.3, 0.56 - T / 2, mid + (T / 2) * 0.5, z); // haut droite
    bar(p, m, 0.56, T, 0.28, mid, z);
    bar(p, m, T, 0.3, T / 2, mid - (T / 2) * 0.5, z); // bas gauche
    bar(p, m, 0.56, T, 0.28, T / 2, z);
    return 0.56;
  },
  '5'(p, m, z) {
    bar(p, m, 0.56, T, 0.28, H - T / 2, z);
    bar(p, m, T, 0.3, T / 2, mid + (T / 2) * 0.5, z); // haut gauche
    bar(p, m, 0.56, T, 0.28, mid, z);
    bar(p, m, T, 0.3, 0.56 - T / 2, mid - (T / 2) * 0.5, z); // bas droite
    bar(p, m, 0.56, T, 0.28, T / 2, z);
    return 0.56;
  },
};

export function buildParfait(root) {
  const g = root;
  const jaune = M(C.yellow, 0.4, { clearcoat: 0.38 });
  const or = M(0xffd968, 0.36, { clearcoat: 0.42 });
  const orSombre = M(0xf0b02e, 0.46, { clearcoat: 0.3 });
  const creme = M(C.cream, 0.5, { clearcoat: 0.25 });
  const corail = M(C.coral, 0.42, { clearcoat: 0.38 });

  // ---- Disque de base jaune ----
  const R = 0.86;
  add(g, cyl(R, R, 0.3, 64), jaune, { pos: [0, 0, 0], rot: [Math.PI / 2, 0, 0] });
  // Bord festonné : 20 perles jaune clair autour du disque
  const NB = 20;
  for (let i = 0; i < NB; i++) {
    const a = (i / NB) * Math.PI * 2;
    add(g, sphere(0.17, 20, 14), or, { pos: [Math.cos(a) * R, Math.sin(a) * R, 0.0], scale: [1, 1, 1.05] });
  }

  // ---- Face crème en relief + filet corail ----
  add(g, cyl(0.74, 0.74, 0.34, 56), creme, { pos: [0, 0, 0.02], rot: [Math.PI / 2, 0, 0] });
  add(g, torus(0.7, 0.035, Math.PI * 2, 14, 56), corail, { pos: [0, 0, 0.2], cast: false });
  add(g, torus(0.7, 0.03, Math.PI * 2, 12, 56), orSombre, { pos: [0, 0, 0.17], cast: false });

  // ---- « 25 » corail en relief ----
  const chiffres = new THREE.Group();
  chiffres.position.set(-0.44, -0.42, 0.2);
  g.add(chiffres);
  const Z = 0.05;
  const g2 = new THREE.Group(); g2.position.set(0.02, 0, 0); chiffres.add(g2);
  const g5 = new THREE.Group(); g5.position.set(0.7, 0, 0); chiffres.add(g5);
  const pos = (grp) => { grp.children.forEach((c) => { c.position.z += Z; }); };
  CHIFFRES['2'](g2, corail, 0); pos(g2);
  CHIFFRES['5'](g5, corail, 0); pos(g5);

  // Deux petits points dorés sous les chiffres
  for (const sx of [-1, 1]) {
    add(g, sphere(0.06, 14, 12), or, { pos: [sx * 0.3, -0.6, 0.2], scale: [1, 1, 0.5], cast: false });
  }

  return { az: 0.26, el: 0.2 };
}
