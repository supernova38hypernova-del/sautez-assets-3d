// Objet twist — banane pelée : fruit crème courbé, quatre langues de peau jaune retroussées
import * as THREE from 'three';
import { C, V, M, add, cyl, torus, sphere, taperedTubeGeo } from '../lib.mjs';

export function buildBanane(root) {
  const g = root;
  const peau = M(C.banana, 0.44, { clearcoat: 0.35 });
  const peauClair = M(0xffd35a, 0.46, { clearcoat: 0.3 });
  const chair = M(C.bananaFlesh, 0.48);
  const brun = M(C.stem, 0.6);
  const brunClair = M(0x8a6a3e, 0.62);

  // ---- Fruit pelé : tube de rayon variable le long d'une courbe en croissant ----
  const spine = new THREE.CatmullRomCurve3([
    V(0.02, 0.0, 0), V(0.16, 0.4, 0), V(0.2, 0.85, 0), V(0.08, 1.25, 0), V(-0.16, 1.48, 0),
  ]);
  const fruitR = (t) => 0.31 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08)), 0.5);
  add(g, taperedTubeGeo(spine, fruitR, 48, 18), chair);

  // Tige brune au sommet du fruit
  const tip = spine.getPointAt(1);
  add(g, sphere(0.08, 16, 12), brunClair, { pos: [tip.x + 0.02, tip.y + 0.02, 0], scale: [1, 1.1, 1] });
  add(g, cyl(0.045, 0.065, 0.16, 14), brun, { pos: [tip.x + 0.08, tip.y + 0.09, 0], rot: [0, 0, 0.7] });

  // Quelques taches brunes sur la chair
  for (const [t, phi, r] of [[0.32, 0.4, 0.035], [0.58, 1.1, 0.03], [0.78, 0.1, 0.028], [0.45, 2.2, 0.026]]) {
    const c = spine.getPointAt(t);
    const rr = fruitR(t);
    add(g, sphere(r, 12, 10), brunClair, {
      pos: [c.x + Math.sin(phi) * rr * 0.97, c.y, c.z + Math.cos(phi) * rr * 0.97],
      scale: [1, 1.4, 0.5], rot: [0, phi, 0], cast: false,
    });
  }

  // ---- Collier de peau au ras de la chair ----
  add(g, torus(0.27, 0.07, Math.PI * 2, 14, 36), peau, { pos: [0.07, 0.14, 0], rot: [Math.PI / 2, 0, 0] });

  // ---- Quatre langues de peau retroussées autour du pied du fruit ----
  const phases = [0.75, 0.75 + Math.PI / 2, 0.75 + Math.PI, 0.75 + Math.PI * 1.5];
  const longueurs = [1.0, 0.9, 1.04, 0.86];
  phases.forEach((phi, i) => {
    const sx = Math.sin(phi), cz = Math.cos(phi);
    const L = longueurs[i];
    const curve = new THREE.CatmullRomCurve3([
      V(sx * 0.25, 0.14, cz * 0.25),
      V(sx * 0.39, -0.1, cz * 0.39),
      V(sx * 0.58, -0.44 * L, cz * 0.58),
      V(sx * 0.66, -0.78 * L, cz * 0.66),
      V(sx * 0.72, -0.98 * L, cz * 0.68),
    ]);
    const stripR = (t) => 0.115 + 0.085 * Math.sin(Math.PI * Math.min(1, t * 1.15)) - 0.055 * Math.max(0, t - 0.7) / 0.3;
    add(g, taperedTubeGeo(curve, stripR, 40, 14), i % 2 ? peauClair : peau);
    // Pointe brune recourbée
    const e = curve.getPointAt(1);
    add(g, sphere(0.05, 12, 10), brunClair, { pos: [e.x + sx * 0.03, e.y - 0.02, e.z + cz * 0.03] });
  });

  // ---- Culot de la peau ----
  add(g, sphere(0.3, 24, 16), peauClair, { pos: [0.06, -0.02, 0], scale: [1, 0.52, 1] });
  add(g, cyl(0.055, 0.08, 0.2, 16), brun, { pos: [0.04, -0.14, 0] });
  add(g, sphere(0.07, 14, 10), brun, { pos: [0.03, -0.25, 0] });

  return { az: 0.5, el: 0.26 };
}
