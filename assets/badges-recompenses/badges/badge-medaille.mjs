// Badge — médaille : large ruban corail (liseré crème) en V, disque jaune, étoile corail en relief
import * as THREE from 'three';
import { C, M, add, rbox, cyl, torus, extrude, starShape } from '../lib.mjs';

export function buildMedaille(root) {
  const g = root;
  const corail = M(C.coral, 0.44, { clearcoat: 0.35 });
  const jaune = M(C.yellow, 0.42, { clearcoat: 0.35 });
  const or = M(0xffd968, 0.38, { clearcoat: 0.4 });
  const creme = M(C.cream, 0.5, { clearcoat: 0.2 });

  // ---- Ruban : deux pans qui s'écartent en V depuis le disque ----
  for (const sx of [-1, 1]) {
    const pan = new THREE.Group();
    pan.position.set(sx * 0.66, 0.74, -0.15);
    pan.rotation.set(0, 0, -sx * 0.42);
    g.add(pan);
    add(pan, rbox(0.5, 1.62, 0.11, 0.055), corail);
    add(pan, rbox(0.12, 1.56, 0.125, 0.05), creme, { pos: [sx * 0.12, 0, 0], cast: false });
  }
  // Barre de maintien en haut du ruban
  add(g, rbox(2.8, 0.3, 0.22, 0.13), jaune, { pos: [0, 1.42, -0.15] });

  // ---- Disque de la médaille ----
  add(g, cyl(1.02, 1.02, 0.26, 64), jaune, { pos: [0, -0.2, 0], rot: [Math.PI / 2, 0, 0] });
  add(g, torus(1.0, 0.09, Math.PI * 2, 16, 64), or, { pos: [0, -0.2, 0.065] });
  // Filet crème entre le bord et l'étoile
  add(g, torus(0.74, 0.045, Math.PI * 2, 12, 56), creme, { pos: [0, -0.2, 0.135], cast: false });
  // Étoile corail en relief
  add(g, extrude(starShape(0.66, 0.3, 5, 0.055), 0.13, 0.05, 10), corail, { pos: [0, -0.18, 0.17] });

  return { az: 0.3, el: 0.24 };
}
