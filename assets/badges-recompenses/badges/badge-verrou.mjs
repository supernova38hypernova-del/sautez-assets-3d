// Badge — verrou : cadenas crème (anse encre fermée, serrure encre à liseré corail) sur socle encre
import { C, M, add, rbox, cyl, torus, sphere } from '../lib.mjs';

export function buildVerrou(root) {
  const g = root;
  const creme = M(C.cream, 0.5, { clearcoat: 0.25 });
  const cremeOmbre = M(0xf0dfc2, 0.55, { clearcoat: 0.2 });
  const encre = M(C.ink, 0.46, { clearcoat: 0.3 });
  const encreClaire = M(0x2c2a47, 0.5, { clearcoat: 0.25 });
  const corail = M(C.coral, 0.42, { clearcoat: 0.35 });

  // ---- Socle encre à deux niveaux ----
  add(g, rbox(1.92, 0.24, 1.06, 0.11), encre, { pos: [0, 0.12, 0] });
  add(g, rbox(1.58, 0.16, 0.88, 0.08), encreClaire, { pos: [0, 0.3, 0] });
  // Filet corail sur le devant du socle
  add(g, rbox(0.7, 0.07, 0.06, 0.03), corail, { pos: [0, 0.12, 0.53], cast: false });

  // ---- Corps du cadenas ----
  const BY = 0.38 + 0.5; // bas du corps à 0.38
  add(g, rbox(1.34, 1.0, 0.54, 0.2), creme, { pos: [0, BY, 0] });
  // Liseré légèrement plus sombre en bas
  add(g, rbox(1.36, 0.16, 0.56, 0.08), cremeOmbre, { pos: [0, 0.46, 0] });

  // ---- Serrure encre + entourage corail ----
  add(g, cyl(0.26, 0.26, 0.06, 32), corail, { pos: [0, BY + 0.04, 0.27], rot: [Math.PI / 2, 0, 0] });
  add(g, cyl(0.185, 0.185, 0.07, 28), encre, { pos: [0, BY + 0.04, 0.285], rot: [Math.PI / 2, 0, 0] });
  add(g, sphere(0.08, 16, 12), encre, { pos: [0, BY + 0.09, 0.3], scale: [1, 1, 0.5], cast: false });
  add(g, rbox(0.11, 0.24, 0.06, 0.05), encre, { pos: [0, BY - 0.07, 0.3], cast: false });

  // ---- Anse encre fermée (cadenas verrouillé) ----
  add(g, torus(0.42, 0.115, Math.PI, 18, 40), encre, { pos: [0, BY + 0.5, 0] });
  for (const sx of [-1, 1]) {
    add(g, cyl(0.115, 0.115, 0.34, 20), encre, { pos: [sx * 0.42, BY + 0.42, 0] });
  }
  // Deux petits rivets corail sur le corps
  for (const sx of [-1, 1]) {
    add(g, sphere(0.06, 14, 10), corail, { pos: [sx * 0.5, BY - 0.32, 0.27], scale: [1, 1, 0.5], cast: false });
  }

  return { az: 0.34, el: 0.26 };
}
