// Pièce de monnaie 3D : face jaune, tranche crème, relief en étoile.
// Deux vues : face (az 0) et trois-quarts (pièce tournée).
import * as THREE from 'three';
import { C, M, add, starShape, extrude } from '../lib.mjs';

// Corps de la pièce : profil arrondi (face / tranche / face) tourné autour de l'axe Y.
function coinBodyGeometry() {
  const pts = [];
  const R = 0.92;      // rayon de la face
  const T = 0.17;      // demi-épaisseur
  const b = 0.08;      // rayon du galbe de la tranche
  pts.push(new THREE.Vector2(0, -T));
  pts.push(new THREE.Vector2(R, -T));
  for (let i = 1; i <= 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2);
    pts.push(new THREE.Vector2(R + b * Math.cos(a), -(T - b) + b * Math.sin(a)));
  }
  pts.push(new THREE.Vector2(R + b, T - b));
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push(new THREE.Vector2(R + b * Math.cos(a), (T - b) + b * Math.sin(a)));
  }
  pts.push(new THREE.Vector2(0, T));
  return new THREE.LatheGeometry(pts, 96);
}

function addFace(root, dir) {
  // dir = +1 (face avant, vers +Y avant rotation) ou -1 (face arrière)
  const s = dir;
  add(root, new THREE.CylinderGeometry(0.87, 0.87, 0.05, 96), M(C.yellow, 0.36, { clearcoat: 0.55 }), { pos: [0, s * 0.165, 0] });
  // listel : anneau en relief
  add(root, new THREE.TorusGeometry(0.68, 0.04, 16, 96), M(C.yellowDark, 0.4, { clearcoat: 0.4 }), {
    pos: [0, s * 0.19, 0], rot: [Math.PI / 2, 0, 0],
  });
  // étoile en relief
  const star = extrude(starShape(0.42, 0.19, 5), 0.07, 0.022, 4, 3);
  star.rotateX(-Math.PI / 2); // la face avant de l'extrusion passe vers +Y
  add(root, star, M(C.yellowLight, 0.3, { clearcoat: 0.6 }), { pos: [0, s * 0.185, 0] });
}

function buildCoin(turnY = 0, tiltZ = 0) {
  return (root) => {
    const coin = new THREE.Group();
    root.add(coin);

    // tranche + faces crème
    add(coin, coinBodyGeometry(), M(C.cream, 0.46, { clearcoat: 0.35 }));
    // faces jaunes + reliefs
    addFace(coin, 1);
    addFace(coin, -1);

    coin.rotation.x = Math.PI / 2; // l'axe Y de la pièce devient l'axe Z (face vers la caméra)
    coin.rotation.z = tiltZ;
    const holder = new THREE.Group();
    holder.rotation.y = turnY;
    root.remove(coin);
    holder.add(coin);
    root.add(holder);
    return null;
  };
}

// Vue de face : pièce droite, très légère plongée pour sentir le galbe.
export function buildPieceFace(root) {
  buildCoin(0, 0)(root);
  return { az: 0, el: 0.07, fov: 26 };
}

// Vue de trois-quarts : pièce tournée pour montrer la tranche crème et le relief.
export function buildPieceTroisQuarts(root) {
  buildCoin(-0.74, 0.13)(root);
  return { az: -0.30, el: 0.26, fov: 26 };
}
