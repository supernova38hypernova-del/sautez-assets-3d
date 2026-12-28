// Badge — défi : trophée à coupe jaune (2 anses), pied à collier, socle encre, plaque corail et étoile
import * as THREE from 'three';
import { C, M, add, rbox, cyl, torus, sphere, extrude, starShape } from '../lib.mjs';

export function buildDefi(root) {
  const g = root;
  const jaune = M(C.yellow, 0.4, { clearcoat: 0.38 });
  const or = M(0xffd968, 0.36, { clearcoat: 0.42 });
  const orSombre = M(0xf0b02e, 0.46, { clearcoat: 0.3 });
  const corail = M(C.coral, 0.42, { clearcoat: 0.35 });
  const encre = M(C.ink, 0.48, { clearcoat: 0.25 });
  const creme = M(C.cream, 0.46, { clearcoat: 0.25 });

  // ---- Socle encre à deux niveaux ----
  add(g, rbox(1.42, 0.22, 1.08, 0.1), encre, { pos: [0, 0.11, 0] });
  add(g, rbox(1.24, 0.1, 0.94, 0.05), or, { pos: [0, 0.25, 0] });
  // Plaque corail et étoile crème sur le devant du socle
  add(g, rbox(0.62, 0.2, 0.08, 0.06), corail, { pos: [0, 0.11, 0.54] });
  add(g, extrude(starShape(0.075, 0.034, 5, 0.012), 0.05, 0.02, 8), creme, { pos: [0, 0.11, 0.585], cast: false });

  // ---- Pied et collier ----
  const H = 0.26; // rehaussement de la coupe
  add(g, cyl(0.13, 0.24, 0.46 + H, 28), jaune, { pos: [0, 0.52 + H / 2, 0] });
  add(g, torus(0.2, 0.075, Math.PI * 2, 14, 32), or, { pos: [0, 0.62, 0], rot: [Math.PI / 2, 0, 0] });
  add(g, cyl(0.32, 0.24, 0.16, 28), or, { pos: [0, 0.8, 0] });

  // ---- Coupe (lathe) ----
  const prof = [
    [0.1, 0.0], [0.3, 0.04], [0.5, 0.16], [0.7, 0.4], [0.83, 0.72], [0.88, 1.0], [0.9, 1.1],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const cup = add(g, new THREE.LatheGeometry(prof, 48), jaune, { pos: [0, 0.86 + H, 0] });
  cup.material.side = THREE.DoubleSide;
  // Rebord de la coupe
  add(g, torus(0.9, 0.085, Math.PI * 2, 16, 56), or, { pos: [0, 1.96 + H, 0], rot: [Math.PI / 2, 0, 0] });
  // Intérieur plus sombre de la coupe (disque doré)
  add(g, cyl(0.87, 0.87, 0.06, 40), orSombre, { pos: [0, 1.88 + H, 0] });

  // ---- Deux anses en anneau ----
  for (const sx of [-1, 1]) {
    add(g, torus(0.32, 0.085, Math.PI * 1.3, 16, 36), or, {
      pos: [sx * 0.98, 1.56 + H, 0], rot: [0, 0, sx > 0 ? -Math.PI * 0.65 : Math.PI * 0.35],
    });
    // Attache de l'anse sur la coupe
    add(g, sphere(0.11, 16, 12), or, { pos: [sx * 0.8, 1.8 + H, 0] });
    add(g, sphere(0.11, 16, 12), or, { pos: [sx * 0.72, 1.32 + H, 0] });
  }

  // ---- Étoile corail en relief au centre de la coupe ----
  add(g, extrude(starShape(0.34, 0.15, 5, 0.035), 0.12, 0.04, 10), corail, { pos: [0, 1.52 + H, 0.66], rot: [-0.32, 0, 0] });

  return { az: 0.34, el: 0.24 };
}
