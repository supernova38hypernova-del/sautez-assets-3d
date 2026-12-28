// Indicateur d'étage 3D (cadran + flèche lumineuse, états haut et bas) et panneau « 13 ».
import { C, M, add, rbox, cyl, torus, sphere, extrude, roundedPolyShape } from '../lib.mjs';

// ---- Indicateur : cadran rond, flèche lumineuse jaune (haut) ou corail (bas) ----
const IND_FIT = [
  [-0.80, -0.47, -0.09], [0.80, -0.47, -0.09], [-0.80, -0.47, 0.13], [0.80, -0.47, 0.13],
  [-0.80, 0.47, -0.09], [0.80, 0.47, -0.09], [-0.80, 0.47, 0.13], [0.80, 0.47, 0.13],
];

function buildIndicateur(root, sens) {
  const up = sens === 'haut';
  const accent = up ? C.yellow : C.coral;

  const matInk = M(C.ink, 0.46, { clearcoat: 0.35 });
  const matBezel = M(C.cream, 0.42, { clearcoat: 0.35 });
  const matFace = M(C.inkDark, 0.7);
  const matAccent = M(accent, 0.36, { clearcoat: 0.4 });
  const matArrow = M(accent, 0.32, { clearcoat: 0.45, emissive: accent, ei: 0.85 });
  const matLampOff = M(C.inkWall, 0.5);
  const matLampOn = M(C.cream, 0.4, { emissive: C.cream, ei: 0.45 });
  const matTick = M(C.inkWall, 0.5);

  // Boîtier encre arrondi
  add(root, rbox(1.58, 0.92, 0.16, 0.09), matInk, { pos: [0, 0, 0] });
  // Cadre crème en relief
  add(root, rbox(1.36, 0.70, 0.06, 0.06), matBezel, { pos: [0, 0, 0.075] });
  // Face sombre du cadran
  add(root, rbox(1.22, 0.56, 0.05, 0.05), matFace, { pos: [0, 0, 0.10] });

  // Cadran circulaire central : cuvette encre + lunette colorée
  add(root, cyl(0.275, 0.275, 0.05, 44), matFace, { pos: [0, 0, 0.125], rot: [Math.PI / 2, 0, 0] });
  add(root, torus(0.275, 0.042, Math.PI * 2, 14, 48), matAccent, { pos: [0, 0, 0.14] });

  // Flèche lumineuse en volume, pointée vers le haut ou le bas
  const arrowShape = roundedPolyShape([
    [-0.105, 0.015], [0, 0.235], [0.105, 0.015], [0.052, 0.015],
    [0.052, -0.215], [-0.052, -0.215], [-0.052, 0.015],
  ], 0.022);
  add(root, extrude(arrowShape, 0.075, 0.026, 8), matArrow, {
    pos: [0, 0, 0.155], rot: [0, 0, up ? 0 : Math.PI],
  });

  // Trois points de repère à gauche et à droite du cadran (comme un niveau)
  for (const sx of [-1, 1]) {
    for (const ty of [-0.16, 0, 0.16]) {
      add(root, cyl(0.028, 0.028, 0.03, 18), matTick, { pos: [sx * 0.44, ty, 0.095], rot: [Math.PI / 2, 0, 0] });
    }
  }
  // Deux témoins lumineux : celui du sens actif est allumé (crème), l'autre éteint
  add(root, sphere(0.052, 20, 14), up ? matLampOn : matLampOff, { pos: [-0.44, 0.24, 0.105] });
  add(root, sphere(0.052, 20, 14), up ? matLampOff : matLampOn, { pos: [0.44, 0.24, 0.105] });

  // Petites vis décoratives aux quatre coins du boîtier
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    add(root, cyl(0.032, 0.032, 0.03, 16), matAccent, { pos: [sx * 0.70, sy * 0.36, 0.075], rot: [Math.PI / 2, 0, 0] });
  }

  return { az: 0, el: 0.13, fov: 17, fitPts: IND_FIT };
}

// ---- Panneau « 13 » : plaque encre, face crème, chiffres 3D corail ----
const PAN_FIT = [
  [-0.82, -0.47, -0.08], [0.82, -0.47, -0.08], [-0.82, -0.47, 0.12], [0.82, -0.47, 0.12],
  [-0.82, 0.47, -0.08], [0.82, 0.47, -0.08], [-0.82, 0.47, 0.12], [0.82, 0.47, 0.12],
];

function bar(parent, mat, x, y, w, h, rotZ = 0) {
  add(parent, rbox(w, h, 0.055, 0.032), mat, { pos: [x, y, 0.115], rot: [0, 0, rotZ] });
}

function buildPanneau13(root) {
  const matInk = M(C.ink, 0.46, { clearcoat: 0.35 });
  const matFace = M(C.cream, 0.42, { clearcoat: 0.35 });
  const matDigit = M(C.coral, 0.36, { clearcoat: 0.42 });
  const matMint = M(C.mint, 0.38, { clearcoat: 0.4 });
  const matYellow = M(C.yellow, 0.38, { clearcoat: 0.4 });

  // Plaque encre + face crème en relief
  add(root, rbox(1.62, 0.92, 0.14, 0.09), matInk, { pos: [0, 0, 0] });
  add(root, rbox(1.36, 0.68, 0.055, 0.06), matFace, { pos: [0, 0, 0.07] });

  // Chiffre « 1 » : hampe + drapeau incliné
  const x1 = -0.22;
  bar(root, matDigit, x1, 0.0, 0.085, 0.46, 0);
  bar(root, matDigit, x1 - 0.065, 0.155, 0.085, 0.17, 0.85);
  // Chiffre « 3 » : trois barres horizontales + deux montants droits, façon jouet
  const x3 = 0.11, hw = 0.21;
  bar(root, matDigit, x3, 0.19, 0.30, 0.085, 0);
  bar(root, matDigit, x3, 0.0, 0.30, 0.085, 0);
  bar(root, matDigit, x3, -0.19, 0.30, 0.085, 0);
  // Montants arrondis à droite (les barres ont déjà l'arrondi, on ajoute les jonctions)
  add(root, rbox(0.085, 0.27, 0.055, 0.032), matDigit, { pos: [x3 + hw - 0.085, 0.095, 0.115] });
  add(root, rbox(0.085, 0.27, 0.055, 0.032), matDigit, { pos: [x3 + hw - 0.085, -0.095, 0.115] });

  // Pastilles menthe et jaune de chaque côté (rythme la plaque, utile à petite taille)
  add(root, cyl(0.05, 0.05, 0.035, 20), matMint, { pos: [-0.58, 0.19, 0.105], rot: [Math.PI / 2, 0, 0] });
  add(root, cyl(0.05, 0.05, 0.035, 20), matYellow, { pos: [-0.58, -0.19, 0.105], rot: [Math.PI / 2, 0, 0] });
  add(root, cyl(0.05, 0.05, 0.035, 20), matYellow, { pos: [0.58, 0.19, 0.105], rot: [Math.PI / 2, 0, 0] });
  add(root, cyl(0.05, 0.05, 0.035, 20), matMint, { pos: [0.58, -0.19, 0.105], rot: [Math.PI / 2, 0, 0] });

  return { az: 0, el: 0.13, fov: 17, fitPts: PAN_FIT };
}

export const makeIndicateur = (sens) => (root) => buildIndicateur(root, sens);
export const makePanneau13 = () => (root) => buildPanneau13(root);
