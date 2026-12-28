// Passager 1 — Mamie au chignon gris et sac à provisions
import * as THREE from 'three';
import { C, V, M, add, limb, sphere, capsule, lathe, roundedProfile, radiusAt, roundedBoxGeo, faceOn } from './lib-passagers.mjs';

const ro = { az: 0.5, el: 0.22, fov: 26 };

export function buildMamie(pivot) {
  const mint = M(C.mint, 0.66), cream = M(C.cream, 0.62), coral = M(C.coral, 0.5);
  const yellow = M(C.yellow, 0.45), skin = M(C.skin, 0.58), ink = M(C.ink, 0.32), grey = M(C.grey, 0.72);
  const blush = M(C.blush, 0.7);
  const g = new THREE.Group();
  pivot.add(g);

  // --- chaussures et jambes ---
  for (const s of [-1, 1]) {
    add(g, sphere(1, 22, 14), coral, { pos: [s * 0.115, 0.075, 0.05], scale: [0.105, 0.072, 0.155] });
    add(g, capsule(0.05, 0.2, 6, 14), cream, { pos: [s * 0.115, 0.21, 0.0] });
  }

  // --- robe menthe ---
  const dress = roundedProfile(0.37, 0.185, 0.62, 0.08, 0.09, 0.24, 6);
  add(g, lathe(dress, 48), mint);
  for (const y of [0.5, 0.62, 0.74]) {
    add(g, sphere(0.032, 14, 10), yellow, { pos: [0, y, radiusAt(dress, y) - 0.008] });
  }

  // --- châle corail, cou ---
  const shawl = add(g, new THREE.TorusGeometry(0.2, 0.058, 12, 36), coral, { pos: [0, 0.85, 0.0], scale: [1.12, 0.85, 1.05], rot: [Math.PI / 2, 0, 0] });
  shawl.castShadow = true;
  add(g, capsule(0.075, 0.07, 6, 16), skin, { pos: [0, 0.9, 0.01] });

  // --- tête ---
  const head = new THREE.Group();
  head.position.set(0, 1.17, 0.025);
  head.rotation.set(0.07, 0.17, 0.05);
  g.add(head);
  const RX = 0.3, RY = 0.285, RZ = 0.29;
  add(head, sphere(1, 40, 28), skin, { scale: [RX, RY, RZ] });
  const F = faceOn(head, RX, RY, RZ);

  // cheveux gris : calotte + puffs latéraux + chignon
  const cap = add(head, new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.56), grey, { scale: [0.322, 0.31, 0.318], rot: [-0.72, 0, 0] });
  cap.receiveShadow = false;
  for (const s of [-1, 1]) F.blob(s * 72, 2, 0.105, C.grey, [0.58, 1.05, 0.95], -0.018, 0.72);
  const bun = new THREE.Group();
  bun.position.set(0, 0.3, -0.2);
  head.add(bun);
  add(bun, sphere(0.14, 28, 20), grey, { scale: [1.02, 0.96, 1] });
  const ax = V(0, -0.3, 0.22).normalize();
  const tie = add(bun, new THREE.TorusGeometry(0.088, 0.032, 12, 28), yellow);
  tie.quaternion.setFromUnitVectors(V(0, 0, 1), ax);
  tie.position.copy(ax).multiplyScalar(0.075);

  // visage
  F.eye(21, 2, 0.033, { lift: 0.006 });
  F.eye(-21, 2, 0.033, { lift: 0.006 });
  F.brow(21, 17, 0.05, 0.014, C.grey, -0.12, 0.008);
  F.brow(-21, 17, 0.05, 0.014, C.grey, 0.12, 0.008);
  F.blob(38, -15, 0.06, C.blush, [1, 0.68, 0.3], -0.016, 0.7);
  F.blob(-38, -15, 0.06, C.blush, [1, 0.68, 0.3], -0.016, 0.7);
  const nose = F.put(new THREE.Mesh(sphere(0.05, 20, 14), M(C.skinWarm, 0.58)), 0, -7, 0.002);
  nose.scale.set(1, 0.92, 0.9);
  F.arc(0, -23, 0.0, 0.07, 0.014, C.mouth, { len: Math.PI * 0.72 });

  // lunettes rondes
  for (const s of [-1, 1]) {
    F.put(new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.017, 10, 30), ink), s * 21, 2, 0.06);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.076, 26), new THREE.MeshBasicMaterial({ color: C.cream, transparent: true, opacity: 0.16, depthWrite: false }));
    F.put(lens, s * 21, 2, 0.052);
    const a = F.surf(s * 33, 2, 0.06).p, b = F.surf(s * 82, 3, 0.02).p;
    limb(head, [a.x, a.y, a.z], [b.x, b.y, b.z], 0.013, ink);
  }
  F.put(new THREE.Mesh(capsule(0.015, 0.055, 4, 10), ink), 0, 2, 0.062, Math.PI / 2);

  // --- bras ---
  const shR = [0.185, 0.8, 0.03], elR = [0.31, 0.66, 0.1], haR = [0.345, 0.52, 0.26];
  limb(g, shR, elR, 0.06, mint);
  limb(g, elR, haR, 0.052, mint);
  add(g, sphere(0.058, 18, 14), skin, { pos: haR });
  const shL = [-0.185, 0.8, 0.03], elL = [-0.3, 0.66, 0.06], haL = [-0.285, 0.54, 0.17];
  limb(g, shL, elL, 0.06, mint);
  limb(g, elL, haL, 0.052, mint);
  add(g, sphere(0.058, 18, 14), skin, { pos: haL });

  // --- sac à provisions ---
  const bag = new THREE.Group();
  bag.position.set(0.345, 0.525, 0.29);
  bag.rotation.set(0, -0.35, -0.06);
  g.add(bag);
  const kraft = M(C.kraft, 0.8), kraftD = M(C.kraftDark, 0.8);
  add(bag, roundedBoxGeo(0.3, 0.36, 0.17, 0.055, 0.03), kraft, { pos: [0, -0.28, 0] });
  add(bag, roundedBoxGeo(0.31, 0.07, 0.18, 0.03, 0.02), kraftD, { pos: [0, -0.12, 0] });
  for (const z of [-0.042, 0.042]) {
    add(bag, new THREE.TorusGeometry(0.125, 0.021, 8, 24, Math.PI), kraftD, { pos: [0, -0.12, z] });
  }
  // baguette, poireaux, pomme qui dépassent
  add(bag, capsule(0.05, 0.3, 6, 16), M(C.baguette, 0.7), { pos: [-0.115, 0.12, 0.01], rot: [-0.06, 0, 0.5] });
  add(bag, capsule(0.028, 0.24, 5, 12), M(C.leaf, 0.65), { pos: [0.085, 0.1, 0.035], rot: [0.1, 0, -0.42] });
  add(bag, capsule(0.025, 0.19, 5, 12), M(C.leaf, 0.65), { pos: [0.03, 0.09, -0.035], rot: [-0.12, 0, -0.16] });
  add(bag, sphere(0.068, 18, 14), coral, { pos: [0.13, 0.04, 0.05] });

  return { ...ro, shadows: [
    { x: 0.03, z: 0.06, rx: 0.54, rz: 0.4, op: 0.62 },
    { x: 0.41, z: 0.3, rx: 0.26, rz: 0.22, op: 0.5 },
  ] };
}
