// Passager 4 — Ado : sweat à capuche menthe, casque audio sur les oreilles, téléphone à la main
import * as THREE from 'three';
import { C, V, M, add, limb, tube, sphere, capsule, lathe, roundedProfile, roundedBoxGeo, faceOn } from './lib-passagers.mjs';

const ro = { az: 0.5, el: 0.2, fov: 26 };

export function buildAdo(pivot) {
  const mint = M(C.mint, 0.66), mintD = M(C.mintDark, 0.68), cream = M(C.cream, 0.62);
  const coral = M(C.coral, 0.5), yellow = M(C.yellow, 0.45), skin = M(C.skin, 0.58);
  const ink = M(C.ink, 0.34), pants = M(C.trousers, 0.72), hair = M(C.hairDark, 0.72);
  const g = new THREE.Group();
  pivot.add(g);

  // --- baskets épaisses ---
  for (const s of [-1, 1]) {
    const foot = new THREE.Group();
    foot.position.set(s * 0.135, 0, s > 0 ? 0.06 : -0.03);
    foot.rotation.y = s * 0.12;
    g.add(foot);
    add(foot, roundedBoxGeo(0.205, 0.06, 0.36, 0.058, 0.025), cream, { pos: [0, 0.04, 0.03] });
    add(foot, sphere(1, 22, 14), coral, { pos: [0, 0.12, 0.02], scale: [0.098, 0.09, 0.168] });
    add(foot, sphere(1, 20, 14), cream, { pos: [0, 0.185, 0.115], scale: [0.062, 0.032, 0.045] });
  }
  // --- jambes (jogging encre) ---
  for (const s of [-1, 1]) {
    const z = s > 0 ? 0.05 : -0.03;
    limb(g, [s * 0.115, 0.7, 0.0], [s * 0.13, 0.2, z], 0.097, pants);
    add(g, new THREE.TorusGeometry(0.08, 0.03, 10, 22), cream, { pos: [s * 0.13, 0.2, z], rot: [Math.PI / 2, 0, 0] });
  }

  // --- sweat à capuche menthe ---
  const torso = roundedProfile(0.265, 0.225, 0.54, 0.07, 0.13, 0.64, 6);
  add(g, lathe(torso, 48), mint);
  add(g, roundedBoxGeo(0.27, 0.13, 0.085, 0.05, 0.03), mintD, { pos: [0, 0.8, 0.212], rot: [-0.1, 0, 0] });
  // capuche : bourrelet crème + poche dans le dos
  add(g, sphere(0.15, 26, 18), cream, { pos: [0, 1.155, -0.15], scale: [1.25, 0.75, 0.75] });
  add(g, new THREE.TorusGeometry(0.165, 0.072, 12, 36), cream, { pos: [0, 1.185, 0.0], rot: [Math.PI / 2 + 0.22, 0, 0], scale: [1.12, 1.0, 1.0] });
  // cordons
  for (const s of [-1, 1]) {
    limb(g, [s * 0.06, 1.16, 0.235], [s * 0.072, 1.0, 0.265], 0.016, cream);
    add(g, sphere(0.024, 12, 10), yellow, { pos: [s * 0.073, 0.99, 0.267] });
  }
  add(g, capsule(0.065, 0.09, 6, 16), skin, { pos: [0, 1.235, 0.02] });

  // --- tête ---
  const head = new THREE.Group();
  head.position.set(0, 1.47, 0.045);
  head.rotation.set(0.2, 0.2, 0.05);
  g.add(head);
  const RX = 0.275, RY = 0.275, RZ = 0.27;
  add(head, sphere(1, 40, 28), skin, { scale: [RX, RY, RZ] });
  const F = faceOn(head, RX, RY, RZ);

  // cheveux en pétard
  const cap = add(head, new THREE.SphereGeometry(1, 38, 24, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, { scale: [0.3, 0.3, 0.295], rot: [-0.55, 0, 0] });
  cap.receiveShadow = false;
  F.blob(-28, 33, 0.095, C.hairDark, [1.05, 0.82, 0.85], 0.03, 0.72);
  F.blob(-2, 36, 0.1, C.hairDark, [1.1, 0.86, 0.85], 0.036, 0.72);
  F.blob(22, 34, 0.09, C.hairDark, [1.05, 0.84, 0.85], 0.03, 0.72);
  F.blob(43, 27, 0.075, C.hairDark, [1.0, 0.85, 0.85], 0.012, 0.72);
  F.blob(0, 80, 0.07, C.hairDark, [0.85, 1.0, 0.85], 0.02, 0.72);

  // casque audio : arceau, coussinet, oreillettes
  const band = [];
  for (let i = 0; i <= 12; i++) { const t = 1.6 - (i / 12) * 3.2; band.push([0.352 * Math.sin(t), 0.345 * Math.cos(t) + 0.005, -0.005]); }
  tube(head, band, 0.034, ink, 40, 12);
  const pad = [];
  for (let i = 0; i <= 8; i++) { const t = 0.55 - (i / 8) * 1.1; pad.push([0.36 * Math.sin(t), 0.356 * Math.cos(t) + 0.005, -0.005]); }
  tube(head, pad, 0.044, yellow, 22, 12);
  for (const s of [-1, 1]) {
    const cup = new THREE.Group();
    cup.position.set(s * 0.318, -0.012, 0.0);
    head.add(cup);
    add(cup, new THREE.CylinderGeometry(0.118, 0.118, 0.1, 32), ink, { rot: [0, 0, Math.PI / 2] });
    add(cup, new THREE.TorusGeometry(0.098, 0.03, 10, 28), pants, { pos: [-s * 0.045, 0, 0], rot: [0, Math.PI / 2, 0] });
    add(cup, new THREE.CylinderGeometry(0.08, 0.08, 0.035, 28), coral, { pos: [s * 0.06, 0, 0], rot: [0, 0, Math.PI / 2] });
    add(cup, new THREE.TorusGeometry(0.08, 0.017, 8, 28), yellow, { pos: [s * 0.078, 0, 0], rot: [0, Math.PI / 2, 0] });
  }

  // visage (yeux baissés sur le téléphone, sourire en coin)
  F.eye(19, -8, 0.036, { lift: 0.004, sy: 1.28 });
  F.eye(-19, -8, 0.036, { lift: 0.004, sy: 1.28 });
  F.brow(19, 9, 0.06, 0.016, C.hairDark, -0.14, 0.01);
  F.brow(-19, 7, 0.06, 0.016, C.hairDark, 0.1, 0.01);
  F.blob(36, -19, 0.05, 0xd98a76, [1, 0.62, 0.3], -0.014, 0.72);
  F.blob(-36, -19, 0.05, 0xd98a76, [1, 0.62, 0.3], -0.014, 0.72);
  const nose = F.put(new THREE.Mesh(sphere(0.046, 20, 14), M(C.skinWarm, 0.58)), 0, -15, 0.008);
  nose.scale.set(1, 0.9, 0.95);
  F.arc(9, -28, 0.0, 0.06, 0.014, C.mouth, { len: Math.PI * 0.62, roll: 0.18 });

  // --- bras ---
  // côté caméra : téléphone
  limb(g, [0.235, 1.11, 0.02], [0.4, 0.93, 0.1], 0.08, mint);
  limb(g, [0.4, 0.93, 0.1], [0.35, 0.985, 0.47], 0.068, mint);
  add(g, sphere(0.064, 20, 14), skin, { pos: [0.342, 1.005, 0.49] });
  limb(g, [0.305, 1.01, 0.5], [0.285, 1.075, 0.545], 0.025, skin);
  // opposé : main dans la poche
  limb(g, [-0.235, 1.11, 0.02], [-0.34, 0.91, 0.05], 0.08, mint);
  limb(g, [-0.34, 0.91, 0.05], [-0.235, 0.845, 0.215], 0.068, mint);
  add(g, new THREE.TorusGeometry(0.066, 0.025, 10, 22), cream, { pos: [-0.262, 0.835, 0.225], rot: [0.95, 0.3, 0.35] });

  // --- téléphone ---
  const phone = new THREE.Group();
  phone.position.set(0.335, 1.15, 0.52);
  phone.rotation.set(-0.42, 0.34, -0.12);
  g.add(phone);
  add(phone, roundedBoxGeo(0.16, 0.295, 0.036, 0.042, 0.014), coral, {});
  const scr = M(C.screen, 0.25, { emissive: C.screen, ei: 0.55 });
  add(phone, roundedBoxGeo(0.13, 0.258, 0.014, 0.03, 0.006), scr, { pos: [0, 0, 0.021] });
  add(phone, roundedBoxGeo(0.082, 0.036, 0.012, 0.014, 0.005), cream, { pos: [0.012, 0.062, 0.03] });
  add(phone, roundedBoxGeo(0.062, 0.03, 0.012, 0.012, 0.005), cream, { pos: [-0.02, 0.004, 0.03] });
  add(phone, sphere(0.023, 12, 10), coral, { pos: [0.02, -0.072, 0.03], scale: [1, 0.9, 0.45], cast: false });

  return { ...ro, shadows: [
    { x: 0.02, z: 0.03, rx: 0.52, rz: 0.42, op: 0.6 },
    { x: 0.15, z: 0.07, rx: 0.24, rz: 0.26, op: 0.45 },
    { x: -0.14, z: -0.03, rx: 0.24, rz: 0.26, op: 0.45 },
  ] };
}
