// Effet de tape parfait : éclat 3D en anneau segmenté avec rayons (corail et jaune).
import * as THREE from 'three';
import { C, M, add, starShape, extrude } from '../lib.mjs';

// Secteur d'anneau (couronne) entre Rin et Rout, de a0 à a1
function arcSegment(Rin, Rout, a0, a1) {
  const s = new THREE.Shape();
  s.absarc(0, 0, Rout, a0, a1, false);
  s.absarc(0, 0, Rin, a1, a0, true);
  s.closePath();
  return s;
}

export function buildTape(root) {
  const coral = M(C.coral, 0.32, { clearcoat: 0.55 });
  const yellow = M(C.yellow, 0.32, { clearcoat: 0.55 });
  const coralDark = M(C.coralDark, 0.4, { clearcoat: 0.4 });
  const yellowDark = M(C.yellowDark, 0.42, { clearcoat: 0.4 });
  const cream = M(C.cream, 0.34, { clearcoat: 0.55, flat: true });
  const yellowLight = M(C.yellowLight, 0.3, { clearcoat: 0.6, flat: true });

  // --- anneau segmenté : 12 secteurs, alternance corail / jaune, chacun basculé
  // autour de sa tangente pour un vrai relief 3D (ordre d'Euler ZYX : Y local puis Z).
  const N = 12;
  const pitch = (Math.PI * 2) / N;
  const half = pitch * 0.42;
  const segGeo = extrude(arcSegment(0.50, 0.80, -half, half), 0.32, 0.07, 10, 3);
  for (let i = 0; i < N; i++) {
    const a = i * pitch + Math.PI / 12;
    const tilt = (i % 2 === 0 ? 1 : -1) * 0.16;
    add(root, segGeo, i % 2 === 0 ? coral : yellow, {
      pos: [0, 0, i % 2 === 0 ? 0.04 : -0.04],
      rot: [0, tilt, a],
      order: 'ZYX',
    });
  }

  // --- moyeu : étoile crème à 4 branches, relief corail au centre
  add(root, extrude(starShape(0.40, 0.17, 4), 0.26, 0.08, 4, 2), cream, { pos: [0, 0, 0.14], rot: [0, 0, Math.PI / 4] });
  add(root, extrude(starShape(0.19, 0.09, 4), 0.10, 0.04, 4, 2), coralDark, { pos: [0, 0, 0.32], rot: [0, 0, Math.PI / 4] });

  // --- rayons : pointes en diamant (cônes à 4 faces, facettés), longueurs alternées ;
  // les rayons proches de la verticale sont un peu plus longs pour un éclat bien rond.
  const NR = 12;
  for (let i = 0; i < NR; i++) {
    const a = (i * Math.PI * 2) / NR;
    const isMain = i % 2 === 0;
    const L = (isMain ? 0.92 : 0.64) + 0.26 * Math.abs(Math.sin(a)) ** 3;
    const w = isMain ? 0.17 : 0.13;
    const start = 0.90;
    const holder = new THREE.Group();
    holder.position.set(Math.cos(a) * start, Math.sin(a) * start, 0.02);
    holder.rotation.z = a - Math.PI / 2; // l'axe +Y du support pointe vers l'extérieur
    root.add(holder);
    add(holder, new THREE.ConeGeometry(w, L, 4, 1), isMain ? yellow : coral, {
      pos: [0, L / 2, 0],
      rot: [0, Math.PI / 4 + (isMain ? 0.35 : -0.35), 0],
    });
    // petit anneau de base corail/foncé pour asseoir chaque rayon
    add(holder, new THREE.CylinderGeometry(w * 0.42, w * 0.52, 0.16, 12), isMain ? yellowDark : coralDark, {
      pos: [0, -0.02, 0],
    });
  }

  return { az: 0.30, el: 0.22, fov: 26 };
}
