// Objet twist — panneau « BONDE » tenu au-dessus d'une foule compacte (3 figurines serrées)
import * as THREE from 'three';
import { C, M, add, rbox, sphere, capsule, rod } from '../lib.mjs';

// Lettres capitales « jouet » en barres arrondies (aucune police requise pour le rendu).
// Chaque lettre fait 0,32 de haut ; origine à gauche, centre vertical en y = 0.
const H = 0.32, T = 0.08, D = 0.05;
function bar(parent, mat, w, h, x, y, rz = 0) {
  return add(parent, rbox(w, h, D, 0.032), mat, { pos: [x, y, 0], rot: [0, 0, rz] });
}
const LETTRES = {
  B(p, m) {
    bar(p, m, T, H, 0.04, 0);
    bar(p, m, 0.2, T, 0.14, H / 2 - 0.04);
    bar(p, m, 0.2, T, 0.14, 0);
    bar(p, m, 0.2, T, 0.14, -H / 2 + 0.04);
    bar(p, m, T, 0.125, 0.2, 0.112);
    bar(p, m, T, 0.125, 0.2, -0.112);
    return 0.26;
  },
  O(p, m) {
    bar(p, m, 0.27, T, 0.135, H / 2 - 0.04);
    bar(p, m, 0.27, T, 0.135, -H / 2 + 0.04);
    bar(p, m, T, H, 0.04, 0);
    bar(p, m, T, H, 0.23, 0);
    return 0.29;
  },
  N(p, m) {
    bar(p, m, T, H, 0.04, 0);
    bar(p, m, T, H, 0.24, 0);
    bar(p, m, 0.1, 0.34, 0.14, 0, Math.atan2(0.2, 0.26));
    return 0.29;
  },
  D(p, m) {
    bar(p, m, T, H, 0.04, 0);
    bar(p, m, 0.2, T, 0.14, H / 2 - 0.04);
    bar(p, m, 0.2, T, 0.14, -H / 2 + 0.04);
    bar(p, m, T, H, 0.22, 0);
    return 0.28;
  },
  E(p, m) {
    bar(p, m, T, H, 0.04, 0);
    bar(p, m, 0.21, T, 0.14, H / 2 - 0.04);
    bar(p, m, 0.17, T, 0.12, 0);
    bar(p, m, 0.21, T, 0.14, -H / 2 + 0.04);
    return 0.25;
  },
};
function mot(parent, mat, texte) {
  const gap = 0.075;
  let x = 0;
  for (const c of texte) {
    const g = new THREE.Group();
    g.position.set(x, 0, 0);
    parent.add(g);
    x += LETTRES[c](g, mat) + gap;
  }
}

function figurine(parent, { x, z, s = 1, echelle = 1, corps, peau, cheveux, brasLeve = false }) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(echelle);
  parent.add(g);

  const mCorps = M(corps, 0.42, { clearcoat: 0.35 });
  const mPeau = M(peau, 0.58);
  const mEncre = M(C.ink, 0.45, { clearcoat: 0.25 });
  const mBouche = M(0x7a2233, 0.55);
  const mCheveux = M(cheveux, 0.5, { clearcoat: 0.2 });

  // Jambes
  for (const sx of [-1, 1]) {
    add(g, capsule(0.135, 0.12), mEncre, { pos: [sx * 0.17, 0.2, 0.02] });
  }
  // Buste
  add(g, capsule(0.35, 0.6), mCorps, { pos: [0, 0.96, 0] });
  // Bras serrés le long du corps
  for (const sx of [-1, 1]) {
    if (sx > 0 && brasLeve) continue;
    add(g, capsule(0.105, 0.42), mCorps, { pos: [sx * 0.42, 1.02, 0.06], rot: [0, 0, sx * 0.14] });
    add(g, sphere(0.11, 18, 14), mPeau, { pos: [sx * 0.46, 0.68, 0.1] });
  }
  if (brasLeve) {
    // Bras droit levé qui tient le panneau
    rod(g, [0.36, 1.26, 0.06], [0.66, 1.86, 0.1], 0.105, mCorps);
    add(g, sphere(0.12, 18, 14), mPeau, { pos: [0.67, 1.9, 0.1] });
  }
  // Tête
  add(g, sphere(0.34, 32, 24), mPeau, { pos: [0, 1.8, 0] });
  // Yeux encre + reflet crème, regard tourné vers la droite
  for (const sx of [-1, 1]) {
    add(g, sphere(0.06, 16, 12), mEncre, { pos: [sx * 0.125 + 0.025, 1.85, 0.3], scale: [0.85, 1.35, 0.5], cast: false });
    add(g, sphere(0.022, 10, 8), M(C.cream, 0.4), { pos: [sx * 0.125 + 0.045, 1.885, 0.335], cast: false });
  }
  // Joues et bouche
  for (const sx of [-1, 1]) {
    add(g, sphere(0.065, 14, 10), M(C.coral, 0.6), { pos: [sx * 0.215, 1.72, 0.24], scale: [1, 0.7, 0.4], cast: false });
  }
  add(g, sphere(0.07, 16, 12), mBouche, { pos: [0.03, 1.65, 0.3], scale: [1, 0.75, 0.4], cast: false });
  // Coiffure
  if (cheveux === C.yellow) {
    // Casquette à visière
    add(g, sphere(0.355, 28, 18), mEncre, { pos: [0, 1.955, 0.0], scale: [1, 0.58, 1] });
    add(g, rbox(0.44, 0.07, 0.32, 0.03), mEncre, { pos: [0.03, 1.92, 0.42] });
  } else {
    add(g, sphere(0.355, 28, 20), mCheveux, { pos: [0, 1.95, -0.02], scale: [1.02, 0.62, 1.02] });
  }
  return g;
}

export function buildBonde(root) {
  const g = root;

  // Trois figurines collées les unes aux autres
  figurine(g, { x: -0.64, z: 0.0, echelle: 0.98, corps: C.coral, peau: C.skin, cheveux: C.ink });
  figurine(g, { x: 0.0, z: 0.14, echelle: 1.08, corps: C.mint, peau: C.skinLight, cheveux: C.yellow, brasLeve: true });
  figurine(g, { x: 0.64, z: -0.04, echelle: 0.94, corps: C.yellow, peau: C.skinWarm, cheveux: C.ink });

  // ---- Panneau « BONDE » ----
  const sign = new THREE.Group();
  sign.position.set(0.34, 2.86, 0.22);
  sign.rotation.set(-0.04, 0.1, -0.1);
  g.add(sign);

  const encre = M(C.ink, 0.48, { clearcoat: 0.3 });
  const jaune = M(C.yellow, 0.4, { clearcoat: 0.35 });
  // Cadre jaune puis panneau encre
  add(sign, rbox(2.12, 0.86, 0.1, 0.11), jaune, { pos: [0, 0, -0.025] });
  add(sign, rbox(1.94, 0.68, 0.13, 0.08), encre, { pos: [0, 0, 0.0] });
  // Lettres crème en relief : B O N D E (largeur totale ≈ 1,62)
  const creme = M(C.cream, 0.42, { clearcoat: 0.35 });
  const largeur = 0.26 + 0.075 + 0.29 + 0.075 + 0.29 + 0.075 + 0.28 + 0.075 + 0.25;
  const lettres = new THREE.Group();
  lettres.position.set(-largeur / 2, 0, 0.075);
  sign.add(lettres);
  mot(lettres, creme, 'BONDE');
  // Deux petits rivets jaunes
  for (const sx of [-1, 1]) {
    add(sign, sphere(0.045, 14, 10), jaune, { pos: [sx * 0.86, 0.0, 0.07], cast: false });
  }

  // Tige encre tenue par la figurine du milieu
  rod(g, [0.62, 1.55, 0.24], [0.42, 2.5, 0.24], 0.055, encre);

  return { az: 0.34, el: 0.24 };
}
