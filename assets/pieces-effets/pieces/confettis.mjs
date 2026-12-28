// Huit confettis 3D isolés (petits volumes corail, menthe, jaune, crème).
// Chaque confetti est un volume réel, posé dans une orientation différente ;
// même caméra et même lumière pour les huit.
import * as THREE from 'three';
import { C, M, add, rbox, capsule, torus, sphere, starShape, roundedPolyShape, extrude } from '../lib.mjs';

const glossy = (color) => M(color, 0.34, { clearcoat: 0.55 });

// 1. Disque corail (rondelle galbée)
function confettiDisque(root) {
  const y = glossy(C.coral);
  add(root, new THREE.CylinderGeometry(0.9, 0.9, 0.34, 64), y);
  add(root, torus(0.9, 0.08, 16, 64), M(C.coralLight, 0.34, { clearcoat: 0.55 }), { pos: [0, 0.17, 0], rot: [Math.PI / 2, 0, 0] });
  add(root, torus(0.9, 0.08, 16, 64), M(C.coralDark, 0.4, { clearcoat: 0.4 }), { pos: [0, -0.17, 0], rot: [Math.PI / 2, 0, 0] });
  root.rotation.set(0.95, 0.55, -0.35);
}

// 2. Boîte arrondie menthe
function confettiBoite(root) {
  add(root, rbox(1.25, 0.85, 0.55, 0.2), glossy(C.mint));
  root.rotation.set(0.55, 0.62, 0.38);
}

// 3. Prisme triangulaire jaune
function confettiPrisme(root) {
  const shape = roundedPolyShape([[0, 0.95], [-0.88, -0.62], [0.88, -0.62]], 0.2);
  add(root, extrude(shape, 0.62, 0.14, 12, 4), glossy(C.yellow));
  root.rotation.set(0.62, -0.5, 0.42);
}

// 4. Anneau crème
function confettiAnneau(root) {
  add(root, torus(0.78, 0.34, 28, 80), glossy(C.cream));
  root.rotation.set(0.42, 0.34, -0.30);
}

// 5. Capsule crème (confetti allongé)
function confettiCapsule(root) {
  add(root, capsule(0.32, 1.15, 12, 32), glossy(C.cream));
  root.rotation.set(0.22, 0.32, 0.80);
}

// 6. Étoile corail
function confettiEtoile(root) {
  add(root, extrude(starShape(0.95, 0.45, 5), 0.42, 0.13, 6, 3), glossy(C.coralLight));
  add(root, extrude(starShape(0.5, 0.24, 5), 0.2, 0.08, 6, 2), glossy(C.coral), { pos: [0, 0, 0.2] });
  root.rotation.set(0.55, 0.55, 0.2);
}

// 7. Octaèdre menthe (diamant)
function confettiOctaedre(root) {
  add(root, new THREE.OctahedronGeometry(0.95, 0), M(C.mint, 0.30, { clearcoat: 0.55, flat: true }), { scale: [1, 1.18, 1] });
  root.rotation.set(0.5, 0.62, 0.3);
}

// 8. Ruban plié jaune (deux plaquettes en V)
function confettiRuban(root) {
  const g = new THREE.Group();
  const mat = glossy(C.yellow);
  add(g, rbox(0.58, 1.25, 0.17, 0.07), mat, { pos: [-0.30, 0.34, 0], rot: [0, 0, 0.62] });
  add(g, rbox(0.58, 1.25, 0.17, 0.07), mat, { pos: [0.30, 0.34, 0], rot: [0, 0, -0.62] });
  g.rotation.set(0.42, 0.52, 0.50);
  root.add(g);
}

const CAM = { az: 0.50, el: 0.30, fov: 26 };
const mk = (fn) => (root) => { fn(root); return CAM; };

export const CONFETTIS = [
  { name: 'confetti_01_disque', color: 'corail', build: mk(confettiDisque) },
  { name: 'confetti_02_boite', color: 'menthe', build: mk(confettiBoite) },
  { name: 'confetti_03_prisme', color: 'jaune', build: mk(confettiPrisme) },
  { name: 'confetti_04_anneau', color: 'creme', build: mk(confettiAnneau) },
  { name: 'confetti_05_capsule', color: 'creme', build: mk(confettiCapsule) },
  { name: 'confetti_06_etoile', color: 'corail', build: mk(confettiEtoile) },
  { name: 'confetti_07_octaedre', color: 'menthe', build: mk(confettiOctaedre) },
  { name: 'confetti_08_ruban', color: 'jaune', build: mk(confettiRuban) },
];
