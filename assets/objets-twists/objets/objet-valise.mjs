// Objet twist — valise fermée (cuir marron, sangles et coins corail, poignée corail, fermoirs jaunes)
import { C, M, add, rbox, cyl, torus, sphere } from '../lib.mjs';

export function buildValise(root) {
  const cuir = M(C.leather, 0.62);
  const cuirClair = M(C.leatherLight, 0.58, { clearcoat: 0.2 });
  const cuirSombre = M(C.leatherDark, 0.66);
  const corail = M(C.coral, 0.42, { clearcoat: 0.35 });
  const jaune = M(C.yellow, 0.4, { clearcoat: 0.35 });
  const menthe = M(C.mint, 0.46, { clearcoat: 0.25 });
  const creme = M(C.cream, 0.56);
  const encre = M(C.ink, 0.5);

  const g = root;

  // Corps de la valise (centre y = 0.86, bas à 0.08)
  add(g, rbox(2.2, 1.56, 0.72, 0.2), cuir, { pos: [0, 0.86, 0] });
  // Liseré de fermeture éclair au milieu
  add(g, rbox(2.24, 0.05, 0.76, 0.02), cuirSombre, { pos: [0, 0.9, 0] });
  // Tirette de la fermeture
  add(g, sphere(0.07, 16, 12), jaune, { pos: [0.3, 0.9, 0.39], scale: [1, 1.5, 0.5] });

  // Deux sangles corail qui font le tour de la valise
  for (const sx of [-1, 1]) {
    add(g, rbox(0.17, 1.6, 0.79, 0.07), corail, { pos: [sx * 0.56, 0.86, 0] });
    // Boucle jaune sur la sangle
    add(g, rbox(0.23, 0.17, 0.07, 0.03), jaune, { pos: [sx * 0.56, 0.86, 0.4] });
    add(g, rbox(0.11, 0.07, 0.05, 0.02), encre, { pos: [sx * 0.56, 0.86, 0.415] });
    // Fermoir jaune en haut de la sangle
    add(g, rbox(0.22, 0.2, 0.09, 0.04), jaune, { pos: [sx * 0.56, 1.4, 0.385] });
    add(g, sphere(0.035, 12, 10), encre, { pos: [sx * 0.56, 1.4, 0.435] });
  }

  // Coins de protection corail (haut et bas)
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      add(g, rbox(0.36, 0.34, 0.8, 0.1), corail, { pos: [sx * 0.95, 0.86 + sy * 0.63, 0] });
    }
  }

  // Poignée corail en arche, sur deux pattes jaunes
  add(g, torus(0.3, 0.08, Math.PI, 14, 32), corail, { pos: [0, 1.62, 0] });
  for (const sx of [-1, 1]) {
    add(g, rbox(0.2, 0.12, 0.24, 0.05), jaune, { pos: [sx * 0.3, 1.635, 0] });
  }

  // Étiquettes de voyage sur le devant
  add(g, cyl(0.21, 0.21, 0.03, 36), menthe, { pos: [-0.17, 0.5, 0.36], rot: [Math.PI / 2, 0, 0] });
  add(g, cyl(0.11, 0.11, 0.03, 28), jaune, { pos: [-0.17, 0.5, 0.372], rot: [Math.PI / 2, 0, 0] });
  add(g, rbox(0.5, 0.34, 0.04, 0.025), creme, { pos: [0.2, 0.38, 0.36], rot: [0, 0, 0.06] });
  add(g, rbox(0.44, 0.07, 0.03, 0.02), corail, { pos: [0.2, 0.45, 0.375], rot: [0, 0, 0.06] });
  add(g, rbox(0.3, 0.05, 0.03, 0.02), cuirClair, { pos: [0.2, 0.33, 0.375], rot: [0, 0, 0.06] });

  // Petits pieds encre
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      add(g, cyl(0.1, 0.11, 0.14, 18), encre, { pos: [sx * 0.88, 0.07, sz * 0.22] });
    }
  }

  return { az: 0.56, el: 0.34 };
}
