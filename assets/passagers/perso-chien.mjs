// Passager 3 — Dame au chien : manteau corail, chapeau jaune, petit chien assis à ses pieds
import * as THREE from 'three';
import { C, V, M, add, limb, tube, sphere, capsule, lathe, roundedProfile, radiusAt, roundedBoxGeo, faceOn } from './lib-passagers.mjs';

const ro = { az: 0.47, el: 0.24, fov: 26 };

export function buildChien(pivot) {
  const coral = M(C.coral, 0.64), cream = M(C.cream, 0.62), yellow = M(C.yellow, 0.5);
  const skin = M(C.skin, 0.58), ink = M(C.ink, 0.36), brown = M(C.brown, 0.72);
  const g = new THREE.Group();
  pivot.add(g);

  // --- jambes et chaussures ---
  for (const s of [-1, 1]) {
    add(g, sphere(1, 22, 14), coral, { pos: [s * 0.105, 0.07, 0.05], scale: [0.088, 0.065, 0.155] });
    add(g, capsule(0.052, 0.34, 6, 14), skin, { pos: [s * 0.102, 0.35, 0.01] });
  }

  // --- manteau corail ---
  const coat = roundedProfile(0.35, 0.2, 0.74, 0.06, 0.11, 0.52, 6);
  add(g, lathe(coat, 48), coral);
  add(g, new THREE.TorusGeometry(0.342, 0.022, 10, 44), cream, { pos: [0, 0.578, 0], rot: [Math.PI / 2, 0, 0] });
  for (const y of [0.78, 0.9, 1.02]) add(g, sphere(0.032, 14, 10), yellow, { pos: [0, y, radiusAt(coat, y) - 0.006] });
  // ceinture jaune + boucle encre
  add(g, new THREE.CylinderGeometry(0.268, 0.282, 0.06, 44), yellow, { pos: [0, 0.93, 0] });
  add(g, roundedBoxGeo(0.075, 0.075, 0.03, 0.02), ink, { pos: [0, 0.93, 0.272] });
  // revers crème en V
  add(g, roundedBoxGeo(0.1, 0.2, 0.045, 0.03), cream, { pos: [0.062, 1.13, 0.176], rot: [0.2, 0.18, -0.3] });
  add(g, roundedBoxGeo(0.1, 0.2, 0.045, 0.03), cream, { pos: [-0.062, 1.13, 0.176], rot: [0.2, -0.18, 0.3] });
  add(g, capsule(0.07, 0.1, 6, 16), skin, { pos: [0, 1.31, 0.02] });

  // --- tête (penchée vers le chien) ---
  const head = new THREE.Group();
  head.position.set(0, 1.52, 0.03);
  head.rotation.set(0.24, 0.34, 0.06);
  g.add(head);
  const RX = 0.265, RY = 0.265, RZ = 0.265;
  add(head, sphere(1, 40, 28), skin, { scale: [RX, RY, RZ] });
  const F = faceOn(head, RX, RY, RZ);

  // cheveux bruns (calotte + mèches)
  const cap = add(head, new THREE.SphereGeometry(1, 38, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), brown, { scale: [0.287, 0.282, 0.282], rot: [-0.55, 0, 0] });
  cap.receiveShadow = false;
  for (const s of [-1, 1]) {
    F.blob(s * 64, -20, 0.105, C.brown, [0.62, 1.15, 0.95], -0.022, 0.72);
    F.blob(s * 118, -22, 0.12, C.brown, [0.8, 1.1, 0.95], -0.03, 0.72);
    F.blob(s * 40, 22, 0.07, C.brown, [1, 0.85, 0.7], 0.012, 0.72);
  }

  // chapeau jaune à large bord
  const hat = new THREE.Group();
  hat.position.set(0, 0.252, -0.04);
  hat.rotation.set(-0.3, 0, -0.07);
  head.add(hat);
  add(hat, new THREE.CylinderGeometry(0.4, 0.4, 0.036, 48), yellow);
  add(hat, new THREE.TorusGeometry(0.398, 0.022, 10, 48), yellow, { rot: [Math.PI / 2, 0, 0] });
  add(hat, lathe(roundedProfile(0.236, 0.19, 0.17, 0.02, 0.075, 0.01, 6), 44), yellow);
  add(hat, new THREE.CylinderGeometry(0.242, 0.246, 0.05, 44), coral, { pos: [0, 0.055, 0] });
  add(hat, sphere(0.055, 18, 14), coral, { pos: [0.218, 0.07, 0.105], scale: [1, 0.85, 0.7] });
  add(hat, sphere(0.05, 18, 14), coral, { pos: [0.175, 0.062, 0.165], scale: [1, 0.85, 0.7] });
  add(hat, sphere(0.026, 14, 10), cream, { pos: [0.222, 0.083, 0.128] });

  // visage
  F.arc(20, 3, 0.032, 0.042, 0.014, C.ink, { center: Math.PI / 2, len: Math.PI * 0.82 });
  F.arc(-20, 3, 0.032, 0.042, 0.014, C.ink, { center: Math.PI / 2, len: Math.PI * 0.82 });
  F.brow(20, 16, 0.052, 0.013, C.brown, -0.1, 0.008);
  F.brow(-20, 16, 0.052, 0.013, C.brown, 0.1, 0.008);
  F.blob(38, -15, 0.06, C.blush, [1, 0.68, 0.3], -0.016, 0.7);
  F.blob(-38, -15, 0.06, C.blush, [1, 0.68, 0.3], -0.016, 0.7);
  const nose = F.put(new THREE.Mesh(sphere(0.048, 20, 14), M(C.skinWarm, 0.58)), 0, -8, 0.004);
  nose.scale.set(1, 0.95, 0.95);
  F.arc(0, -24, 0.0, 0.068, 0.014, C.mouth, { len: Math.PI * 0.72 });
  // lunettes rondes jaunes
  for (const s of [-1, 1]) {
    F.put(new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.016, 10, 30), yellow), s * 20, 2, 0.055);
    const a = F.surf(s * 32, 2, 0.055).p, b = F.surf(s * 82, 2, 0.02).p;
    limb(head, [a.x, a.y, a.z], [b.x, b.y, b.z], 0.012, yellow);
  }
  F.put(new THREE.Mesh(capsule(0.014, 0.052, 4, 10), yellow), 0, 2, 0.058, Math.PI / 2);

  // --- bras (manches corail plus foncées que le manteau, gants crème) ---
  const sleeve = M(0xe94a2b, 0.6), glove = M(C.cream, 0.6);
  const hand = [0.4, 0.92, 0.27];
  limb(g, [0.21, 1.21, 0.03], [0.36, 1.06, 0.1], 0.072, sleeve);
  limb(g, [0.36, 1.06, 0.1], hand, 0.06, sleeve);
  add(g, new THREE.TorusGeometry(0.06, 0.026, 10, 22), glove, { pos: [0.388, 0.945, 0.248], rot: [1.1, 0, -0.5] });
  add(g, sphere(0.062, 18, 14), glove, { pos: hand });
  limb(g, [-0.21, 1.21, 0.03], [-0.33, 1.03, 0.0], 0.072, sleeve);
  limb(g, [-0.33, 1.03, 0.0], [-0.31, 0.86, 0.12], 0.06, sleeve);
  add(g, new THREE.TorusGeometry(0.06, 0.026, 10, 22), glove, { pos: [-0.313, 0.882, 0.105], rot: [0.25, 0, -0.12] });
  add(g, sphere(0.062, 18, 14), glove, { pos: [-0.31, 0.845, 0.135] });

  // --- le chien ---
  const dog = new THREE.Group();
  dog.position.set(0.6, 0, 0.4);
  dog.rotation.y = -0.5;
  g.add(dog);
  const jaune = M(C.yellow, 0.62), dogCream = M(C.cream, 0.62);
  add(dog, sphere(0.155, 28, 20), jaune, { pos: [0, 0.16, -0.03], scale: [1.05, 1.0, 1.12] });
  add(dog, sphere(0.12, 26, 18), jaune, { pos: [0, 0.3, 0.055] });
  add(dog, sphere(0.135, 28, 20), jaune, { pos: [0, 0.465, 0.075], scale: [1.05, 0.95, 1.0] });
  // oreilles tombantes brunes (une un peu relevée)
  add(dog, sphere(0.07, 20, 14), brown, { pos: [-0.125, 0.5, 0.04], scale: [0.62, 1.35, 0.75], rot: [-0.1, 0, -0.38] });
  add(dog, sphere(0.07, 20, 14), brown, { pos: [0.13, 0.52, 0.03], scale: [0.62, 1.25, 0.75], rot: [-0.1, 0, 0.62] });
  // museau crème, nez encre, langue corail
  add(dog, sphere(0.075, 22, 16), dogCream, { pos: [0, 0.43, 0.165], scale: [1.0, 0.85, 1.0] });
  add(dog, sphere(0.033, 18, 12), ink, { pos: [0, 0.458, 0.237], scale: [1.15, 0.9, 0.8] });
  add(dog, sphere(0.032, 18, 12), coral, { pos: [0, 0.392, 0.212], scale: [0.78, 0.95, 0.42], rot: [0.5, 0, 0] });
  // yeux
  for (const s of [-1, 1]) {
    add(dog, sphere(0.025, 16, 12), ink, { pos: [s * 0.058, 0.497, 0.155], cast: false });
    add(dog, sphere(0.009, 10, 8), cream, { pos: [s * 0.05, 0.505, 0.176], cast: false });
  }
  // collier corail + médaille
  add(dog, new THREE.TorusGeometry(0.103, 0.03, 10, 28), coral, { pos: [0, 0.365, 0.062], rot: [Math.PI / 2 + 0.22, 0, 0] });
  add(dog, sphere(0.026, 14, 10), yellow, { pos: [0, 0.325, 0.168] });
  // pattes avant et arrière
  for (const s of [-1, 1]) {
    limb(dog, [s * 0.062, 0.25, 0.115], [s * 0.07, 0.05, 0.16], 0.043, jaune);
    add(dog, sphere(0.055, 18, 14), dogCream, { pos: [s * 0.07, 0.038, 0.185], scale: [1, 0.65, 1.25] });
    add(dog, sphere(0.058, 18, 14), dogCream, { pos: [s * 0.158, 0.036, 0.02], scale: [1, 0.62, 1.5] });
  }
  // queue dressée
  tube(dog, [[0.0, 0.17, -0.15], [0.03, 0.27, -0.27], [0.07, 0.4, -0.3], [0.1, 0.485, -0.24]], 0.037, jaune, 24, 10);
  add(dog, sphere(0.048, 16, 12), dogCream, { pos: [0.1, 0.5, -0.232] });

  // --- laisse ---
  const anchor = V(0, 0.392, 0.085).applyEuler(dog.rotation).add(dog.position);
  tube(g, [[0.392, 0.885, 0.275], [0.43, 0.78, 0.32], [0.478, 0.62, 0.38], [0.53, 0.49, 0.44], [anchor.x, anchor.y, anchor.z]], 0.017, ink, 44, 10);

  return { ...ro, shadows: [
    { x: 0.01, z: 0.05, rx: 0.48, rz: 0.42, op: 0.6 },
    { x: 0.6, z: 0.4, rx: 0.32, rz: 0.28, op: 0.6 },
  ] };
}
