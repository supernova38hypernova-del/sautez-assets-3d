// Badge — calendrier : carte crème à bandeau corail et deux anneaux, grille de 7 vignettes,
// la case du jour (jaune) est soulevée et penchée vers l'avant.
import * as THREE from 'three';
import { C, M, add, rbox, sphere, torus } from '../lib.mjs';

export function buildCalendrier(root) {
  const g = root;
  const creme = M(C.cream, 0.52, { clearcoat: 0.2 });
  const corail = M(C.coral, 0.42, { clearcoat: 0.35 });
  const jaune = M(C.yellow, 0.4, { clearcoat: 0.38 });
  const menthe = M(C.mint, 0.42, { clearcoat: 0.35 });
  const mentheClaire = M(0x44d6bb, 0.42, { clearcoat: 0.35 });
  const encre = M(C.ink, 0.5, { clearcoat: 0.2 });

  // ---- Carte ----
  add(g, rbox(2.14, 1.86, 0.22, 0.16), creme, { pos: [0, 1.0, 0] });
  // Bandeau corail en haut
  add(g, rbox(2.18, 0.42, 0.26, 0.13), corail, { pos: [0, 1.72, 0.005] });
  // Deux anneaux jaunes qui passent par-dessus le bord supérieur
  for (const sx of [-0.54, 0.54]) {
    add(g, torus(0.14, 0.055, Math.PI, 14, 28), jaune, { pos: [sx, 1.97, 0] });
  }

  // ---- 7 vignettes ----
  const Z = 0.11; // face avant de la carte
  const tile = (x, y, mat, dotMat, { lifted = false, w = 0.4, h = 0.34, t = 0.1 } = {}) => {
    const grp = new THREE.Group();
    grp.position.set(x, y, Z + (lifted ? 0.3 : 0.0));
    if (lifted) grp.rotation.set(-0.28, -0.12, -0.14);
    g.add(grp);
    add(grp, rbox(w, h, t, 0.07), mat, { pos: [0, 0, t / 2] });
    // Pastille en relief au centre de la vignette
    add(grp, sphere(lifted ? 0.1 : 0.085, 16, 12), dotMat, { pos: [0, 0, t + 0.005], scale: [1, 1, 0.4], cast: false });
  };

  // Jours 1 à 4 : rangée du haut (menthe)
  [-0.73, -0.24, 0.24, 0.73].forEach((x, i) => tile(x, 1.24, i % 2 ? mentheClaire : menthe, creme));
  // Jours 5 et 6 : rangée du bas (menthe)
  [-0.48, 0.02].forEach((x, i) => tile(x, 0.8, i % 2 ? mentheClaire : menthe, creme));
  // Jour 7 : case du jour, soulevée, jaune, pastille corail
  tile(0.5, 0.82, jaune, corail, { lifted: true, w: 0.44, h: 0.4, t: 0.16 });

  // Petit éclat corail au-dessus de la case soulevée
  for (const [dx, dy, rz, s] of [[0.86, 1.22, -0.5, 0.75], [0.98, 1.04, 0.2, 1.0], [0.86, 0.76, 1.0, 0.85]]) {
    add(g, sphere(0.06, 12, 10), corail, { pos: [dx, dy, 0.34], rot: [0, 0, rz], scale: [0.7, 1.9 * s, 0.7], cast: false });
  }

  return { az: 0.26, el: 0.22 };
}
