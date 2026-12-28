// Objet twist — seau de peinture corail renversé, peinture menthe répandue
import * as THREE from 'three';
import { C, M, add, cyl, torus, sphere } from '../lib.mjs';

export function buildPeinture(root) {
  const g = root;
  const corail = M(C.coral, 0.44, { clearcoat: 0.35 });
  const creme = M(C.cream, 0.46, { clearcoat: 0.3 });
  const encre = M(C.ink, 0.5, { clearcoat: 0.25 });
  const jaune = M(C.yellow, 0.42, { clearcoat: 0.3 });
  const peinture = M(C.mint, 0.16, { clearcoat: 0.75, env: 1.1 });

  // ---- Seau, construit droit puis couché (axe +Y -> +X, bouche vers l'avant-droite) ----
  const spin = new THREE.Group();
  spin.position.set(0, 0.7, 0);
  spin.rotation.y = -0.45;
  g.add(spin);
  const tilt = new THREE.Group();
  tilt.rotation.z = -(Math.PI / 2 - 0.1);
  spin.add(tilt);

  const b = new THREE.Group();
  tilt.add(b);

  // Coque (cylindre tronconique ouvert, double face pour voir la paroi intérieure)
  add(b, cyl(0.8, 0.62, 1.0, 44, true), M(C.coral, 0.44, { clearcoat: 0.3, side: THREE.DoubleSide }), { pos: [0, 0.5, 0] });
  // Fond du seau
  add(b, cyl(0.62, 0.62, 0.08, 44), corail, { pos: [0, 0.04, 0] });
  // Bandeau crème autour du seau
  add(b, cyl(0.745, 0.7, 0.26, 44, true), M(C.cream, 0.46, { clearcoat: 0.3, side: THREE.DoubleSide }), { pos: [0, 0.52, 0] });
  // Bourrelet du bord
  add(b, torus(0.8, 0.06, Math.PI * 2, 14, 48), creme, { pos: [0, 1.0, 0], rot: [Math.PI / 2, 0, 0] });
  // Poignée encre qui retombe devant la bouche
  add(b, torus(0.82, 0.05, Math.PI, 12, 36), encre, { pos: [0, 1.03, 0], rot: [Math.PI / 2, 0, 0] });
  for (const sx of [-1, 1]) {
    add(b, sphere(0.09, 16, 12), jaune, { pos: [sx * 0.8, 1.0, 0] });
  }
  // Peinture menthe visible dans l'ouverture
  add(b, cyl(0.765, 0.765, 0.05, 44), peinture, { pos: [0, 0.86, 0] });
  // Coulure de peinture sur le bord
  add(b, sphere(0.2, 20, 14), peinture, { pos: [0.42, 1.02, 0.68], scale: [1.0, 0.6, 0.8] });

  // ---- Flaque de peinture devant la bouche ----
  const flaque = (x, y, z, r, sx, sy, sz, ry = 0) =>
    add(g, sphere(r, 30, 20), peinture, { pos: [x, y, z], scale: [sx, sy, sz], rot: [0, ry, 0], cast: false });

  flaque(1.55, 0.02, 0.66, 0.7, 1.15, 0.075, 0.92, 0.3);   // flaque principale
  flaque(2.0, 0.02, 0.22, 0.46, 1.05, 0.08, 0.85, -0.2);   // débordement à droite
  flaque(1.3, 0.02, 1.2, 0.4, 1.0, 0.08, 0.9, 0.5);        // débordement vers l'avant
  flaque(0.97, 0.38, 0.52, 0.3, 1.0, 1.15, 1.15, 0.2);     // jet qui coule de la bouche
  flaque(2.4, 0.02, 0.7, 0.13, 1.0, 0.35, 1.0, 0);         // goutte
  flaque(1.08, 0.02, 1.6, 0.11, 1.0, 0.35, 1.0, 0);        // goutte

  return { az: 0.6, el: 0.42 };
}
