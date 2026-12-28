// Passager 2 — Homme pressé : chemise crème, cravate corail de travers, attaché-case jaune
import * as THREE from 'three';
import { C, V, M, add, limb, sphere, capsule, lathe, roundedProfile, roundedBoxGeo, tieGeo, faceOn } from './lib-passagers.mjs';

const ro = { az: 0.52, el: 0.21, fov: 26 };

export function buildPresse(pivot) {
  const cream = M(C.cream, 0.66), creamL = M(C.creamLight, 0.6), coral = M(C.coral, 0.5);
  const yellow = M(C.yellow, 0.42), skin = M(C.skin, 0.58), ink = M(C.ink, 0.36);
  const navy = M(C.trousers, 0.7), mint = M(C.mint, 0.22), hair = M(C.hairDark, 0.72);
  const g = new THREE.Group();
  pivot.add(g);

  // --- jambes en marche ---
  limb(g, [0.115, 0.72, 0.0], [0.125, 0.42, 0.12], 0.092, navy);
  limb(g, [0.125, 0.42, 0.12], [0.12, 0.14, 0.2], 0.08, navy);
  limb(g, [-0.115, 0.72, 0.0], [-0.175, 0.44, -0.08], 0.088, navy);
  limb(g, [-0.175, 0.44, -0.08], [-0.215, 0.2, -0.15], 0.078, navy);
  // chaussettes jaunes
  limb(g, [0.12, 0.15, 0.2], [0.12, 0.09, 0.18], 0.052, yellow);
  limb(g, [-0.215, 0.22, -0.15], [-0.215, 0.14, -0.185], 0.052, yellow);
  // chaussures encre à semelle crème (pied avant)
  add(g, sphere(1, 22, 14), cream, { pos: [0.12, 0.028, 0.245], scale: [0.1, 0.03, 0.185] });
  add(g, sphere(1, 22, 14), ink, { pos: [0.12, 0.085, 0.235], scale: [0.095, 0.075, 0.175] });
  // pied arrière décollé (talon levé)
  const footB = new THREE.Group();
  footB.position.set(-0.215, 0.105, -0.175);
  footB.rotation.set(0.55, -0.25, 0);
  g.add(footB);
  add(footB, sphere(1, 22, 14), cream, { pos: [0, -0.035, 0.015], scale: [0.1, 0.03, 0.185] });
  add(footB, sphere(1, 22, 14), ink, { pos: [0, 0.03, 0.01], scale: [0.095, 0.075, 0.175] });

  // --- buste (penché en avant) ---
  const upper = new THREE.Group();
  upper.position.set(0, 0.7, 0);
  upper.rotation.x = 0.1;
  g.add(upper);
  const torso = roundedProfile(0.245, 0.215, 0.54, 0.05, 0.1, -0.04, 6);
  add(upper, lathe(torso, 44), cream);
  add(upper, new THREE.CylinderGeometry(0.252, 0.252, 0.075, 40), ink, { pos: [0, 0.02, 0] });
  add(upper, roundedBoxGeo(0.08, 0.062, 0.035, 0.018), yellow, { pos: [0, 0.02, 0.245] });

  // col de chemise
  add(upper, roundedBoxGeo(0.14, 0.085, 0.04, 0.03), creamL, { pos: [0.075, 0.478, 0.15], rot: [0.3, 0.25, -0.55] });
  add(upper, roundedBoxGeo(0.14, 0.085, 0.04, 0.03), creamL, { pos: [-0.075, 0.478, 0.15], rot: [0.3, -0.25, 0.55] });

  // cravate de travers
  add(upper, roundedBoxGeo(0.09, 0.078, 0.055, 0.028), coral, { pos: [0.022, 0.455, 0.228], rot: [0.1, 0.1, 0.34] });
  const tie = add(upper, tieGeo(0.062, 0.12, 0.25, 0.075, 0.04, 0.015), coral, { pos: [0.03, 0.445, 0.242], rot: [-0.1, 0.16, 0.56] });
  add(tie, roundedBoxGeo(0.105, 0.028, 0.05, 0.012, 0.01), yellow, { pos: [0, -0.155, 0.004] });

  // cou
  add(upper, capsule(0.068, 0.09, 6, 16), skin, { pos: [0, 0.55, 0.015] });

  // --- tête ---
  const head = new THREE.Group();
  head.position.set(0, 0.84, 0.035);
  head.rotation.set(-0.1, 0.2, 0.05);
  upper.add(head);
  const RX = 0.27, RY = 0.275, RZ = 0.265;
  add(head, sphere(1, 40, 28), skin, { scale: [RX, RY, RZ] });
  const F = faceOn(head, RX, RY, RZ);

  // cheveux en bataille
  const cap = add(head, new THREE.SphereGeometry(1, 38, 24, 0, Math.PI * 2, 0, Math.PI * 0.43), hair, { scale: [0.29, 0.297, 0.286], rot: [-0.3, 0, 0] });
  cap.receiveShadow = false;
  F.blob(8, 43, 0.115, C.hairDark, [1.1, 0.82, 0.9], 0.022, 0.72);
  F.blob(-21, 46, 0.1, C.hairDark, [1.0, 0.82, 0.9], 0.028, 0.72);
  F.blob(31, 39, 0.088, C.hairDark, [1.0, 0.85, 0.9], 0.018, 0.72);
  for (const s of [-1, 1]) {
    F.blob(s * 66, 8, 0.078, C.hairDark, [0.45, 0.9, 0.72], -0.012, 0.72);
    const ear = F.put(new THREE.Mesh(sphere(0.066, 18, 14), skin), s * 90, -5, -0.012);
    ear.scale.set(0.5, 1, 0.72);
  }
  // gouttes de sueur
  const drop1 = F.put(new THREE.Mesh(sphere(0.046, 18, 14), mint), 50, 33, 0.105);
  drop1.scale.set(1, 1.45, 0.72); drop1.castShadow = false;
  const drop2 = F.put(new THREE.Mesh(sphere(0.03, 14, 10), mint), 61, 20, 0.12);
  drop2.scale.set(1, 1.4, 0.72); drop2.castShadow = false;

  // visage inquiet
  F.eye(20, 3, 0.036, { lift: 0.004, sy: 1.36 });
  F.eye(-20, 3, 0.036, { lift: 0.004, sy: 1.36 });
  F.brow(20, 27, 0.07, 0.017, C.hairDark, -0.26, 0.01);
  F.brow(-20, 19, 0.07, 0.017, C.hairDark, 0.2, 0.01);
  const nose = F.put(new THREE.Mesh(sphere(0.056, 20, 14), M(C.skinWarm, 0.58)), 0, -6, 0.006);
  nose.scale.set(0.85, 1.0, 1.15);
  // bouche ouverte (ovale encre + dents)
  const mouth = new THREE.Group();
  F.put(mouth, 2, -24, -0.004);
  const mo = new THREE.Mesh(sphere(0.052, 20, 14), M(C.mouth, 0.5));
  mo.scale.set(1.05, 0.95, 0.35); mouth.add(mo);
  const teeth = new THREE.Mesh(roundedBoxGeo(0.068, 0.02, 0.016, 0.008, 0.005), creamL);
  teeth.position.set(0, 0.034, 0.014); mouth.add(teeth);

  // --- bras ---
  // bras côté caméra : tient l'attaché-case
  limb(upper, [0.225, 0.44, 0.01], [0.36, 0.3, 0.1], 0.078, cream);
  limb(upper, [0.36, 0.3, 0.1], [0.4, 0.155, 0.185], 0.066, cream);
  add(upper, sphere(0.062, 18, 14), skin, { pos: [0.4, 0.15, 0.19] });
  // bras opposé levé (course)
  limb(upper, [-0.225, 0.44, 0.01], [-0.36, 0.29, 0.03], 0.078, cream);
  limb(upper, [-0.36, 0.29, 0.03], [-0.45, 0.43, 0.12], 0.066, cream);
  add(upper, sphere(0.062, 18, 14), skin, { pos: [-0.47, 0.455, 0.135] });

  // --- attaché-case ---
  const cs = new THREE.Group();
  cs.position.set(0.4, 0.85, 0.2);
  cs.rotation.set(0.05, 0.38, 0.06);
  g.add(cs);
  add(cs, roundedBoxGeo(0.46, 0.33, 0.13, 0.055, 0.03), yellow, { pos: [0, -0.24, 0] });
  add(cs, new THREE.TorusGeometry(0.075, 0.023, 10, 24, Math.PI), ink, { pos: [0, -0.075, 0] });
  for (const s of [-1, 1]) add(cs, roundedBoxGeo(0.058, 0.052, 0.03, 0.012), ink, { pos: [s * 0.13, -0.085, 0.062] });
  add(cs, roundedBoxGeo(0.07, 0.05, 0.02, 0.018), coral, { pos: [-0.155, -0.33, 0.062] });
  add(cs, roundedBoxGeo(0.02, 0.07, 0.02, 0.018), coral, { pos: [-0.155, -0.33, 0.064] });

  return { ...ro, shadows: [
    { x: 0.03, z: 0.06, rx: 0.52, rz: 0.5, op: 0.6 },
    { x: 0.13, z: 0.22, rx: 0.26, rz: 0.28, op: 0.5 },
    { x: -0.2, z: -0.16, rx: 0.24, rz: 0.24, op: 0.45 },
  ] };
}
