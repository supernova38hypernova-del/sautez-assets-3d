// Porte palière 3D, double battant, vue de face en légère plongée.
// Trois variantes de couleur d'étage, chacune en version fermée et ouverte.
import { THREE, C, M, add, rbox, box, cyl, torus } from '../lib.mjs';

// Couleurs par variante d'étage
export const VARIANTES = {
  // Étage populaire : huisserie corail, battants crème, panneaux corail, poignée jaune
  populaire: {
    frame: C.coral, leaf: C.cream, panel: C.coral, handle: C.yellow,
    kick: C.ink, inlay: C.cream, stud: C.coral, hinge: C.yellow, lamp: C.yellow,
  },
  // Étage bureau : huisserie menthe, battants encre, panneaux menthe, poignée crème
  bureau: {
    frame: C.mint, leaf: C.ink, panel: C.mint, handle: C.cream,
    kick: C.inkWall, inlay: C.cream, stud: C.mint, hinge: C.cream, lamp: C.mint,
  },
  // Étage chic : huisserie jaune, battants crème, panneaux jaune, poignée corail
  chic: {
    frame: C.yellow, leaf: C.cream, panel: C.yellow, handle: C.coral,
    kick: C.ink, inlay: C.ink, stud: C.yellow, hinge: C.coral, lamp: C.yellow,
  },
};

// Dimensions du modèle (unités monde). Cadre : x ±0.87, y 0..2.52, z ±0.18.
const HALF_W = 0.87;
const TOP_Y = 2.52;
const OPEN_W = 1.36;     // largeur de baie
const OPEN_BOT = 0.16;   // seuil haut
const OPEN_TOP = 2.26;   // linteau bas
const LEAF_W = OPEN_W / 2;
const LEAF_H = OPEN_TOP - OPEN_BOT;
const OPEN_ANGLE = 1.22; // radians, battants ouverts vers l'intérieur du palier

function buildLeaf(pivot, sx, v) {
  const mats = {
    leaf: M(v.leaf, 0.5, { clearcoat: 0.28 }),
    panel: M(v.panel, 0.44, { clearcoat: 0.35 }),
    handle: M(v.handle, 0.36, { clearcoat: 0.4 }),
    kick: M(v.kick, 0.42, { clearcoat: 0.25 }),
  };
  const x = (u) => sx * u; // u = distance depuis la charnière, toujours positive
  // Battant (légèrement plus mince que le cadre)
  add(pivot, rbox(LEAF_W, LEAF_H, 0.075, 0.035), mats.leaf, { pos: [x(LEAF_W / 2), OPEN_BOT + LEAF_H / 2, 0] });
  // Panneau haut et panneau bas
  add(pivot, rbox(0.50, 0.70, 0.045, 0.04), mats.panel, { pos: [x(LEAF_W / 2), 1.72, 0.048] });
  add(pivot, rbox(0.50, 0.64, 0.045, 0.04), mats.panel, { pos: [x(LEAF_W / 2), 0.68, 0.048] });
  // Plinthe de protection en bas du battant
  add(pivot, rbox(0.60, 0.13, 0.04, 0.025), mats.kick, { pos: [x(LEAF_W / 2), 0.28, 0.048] });
  // Poignée verticale près du bord libre + deux pattes de fixation
  const hu = 0.60;
  add(pivot, rbox(0.05, 0.36, 0.05, 0.024), mats.handle, { pos: [x(hu), 1.14, 0.125] });
  add(pivot, cyl(0.028, 0.028, 0.07, 18), mats.handle, { pos: [x(hu), 1.27, 0.075], rot: [Math.PI / 2, 0, 0] });
  add(pivot, cyl(0.028, 0.028, 0.07, 18), mats.handle, { pos: [x(hu), 1.01, 0.075], rot: [Math.PI / 2, 0, 0] });
  // Petit cabochon décoratif en haut du battant, côté charnière
  add(pivot, cyl(0.032, 0.032, 0.03, 20), mats.handle, { pos: [x(0.14), 2.12, 0.055], rot: [Math.PI / 2, 0, 0] });
}

function buildPorte(root, variante, ouvert) {
  const v = VARIANTES[variante];
  if (!v) throw new Error(`Variante inconnue : ${variante}`);
  const g = root;

  const matFrame = M(v.frame, 0.46, { clearcoat: 0.35 });
  const matInlay = M(v.inlay, 0.42, { clearcoat: 0.35 });
  const matStud = M(v.stud, 0.36, { clearcoat: 0.45 });
  const matInk = M(C.ink, 0.5, { clearcoat: 0.25 });
  const matHinge = M(v.hinge, 0.36, { clearcoat: 0.4 });
  const matWall = M(C.inkWall, 0.82, { side: THREE.BackSide, env: 0.25 });
  const matFloor = M(C.inkFloor, 0.72, { env: 0.3 });
  const matDark = M(C.inkDark, 0.85, { env: 0.2 });
  const matLamp = M(v.lamp, 0.4, { emissive: v.lamp, ei: 0.85 });

  // ---- Palier sombre derrière la baie (visible quand les battants sont ouverts) ----
  // Boîte ouverte sur l'avant, rendue par l'intérieur.
  const recess = add(g, box(OPEN_W, LEAF_H, 1.05), matWall, { pos: [0, OPEN_BOT + LEAF_H / 2, -0.52], cast: false });
  recess.userData.noFit = true;
  // Sol du palier
  add(g, rbox(OPEN_W - 0.02, 0.03, 1.02, 0.01), matFloor, { pos: [0, OPEN_BOT + 0.02, -0.51], cast: false });
  // Tapis / seuil plus clair au fond de la baie
  add(g, rbox(0.86, 0.02, 0.5, 0.01), matDark, { pos: [0, OPEN_BOT + 0.045, -0.62], cast: false });
  // Plafonnier du palier au fond : mince barre lumineuse chaude
  add(g, rbox(0.62, 0.055, 0.05, 0.025), matLamp, { pos: [0, OPEN_TOP - 0.10, -0.97], cast: false });
  // Montants d'angle intérieurs (donnent la profondeur du couloir)
  add(g, rbox(0.045, LEAF_H, 0.05, 0.02), matDark, { pos: [-OPEN_W / 2 + 0.06, OPEN_BOT + LEAF_H / 2, -0.72], cast: false });
  add(g, rbox(0.045, LEAF_H, 0.05, 0.02), matDark, { pos: [OPEN_W / 2 - 0.06, OPEN_BOT + LEAF_H / 2, -0.72], cast: false });
  // Cadre de porte lointain au fond du palier (rectangle plus sombre)
  add(g, rbox(0.74, 1.5, 0.04, 0.03), M(C.inkDark, 0.9, { env: 0.1 }), { pos: [0, OPEN_BOT + 0.78, -1.01], cast: false });

  // ---- Huisserie ----
  // Montants
  add(g, rbox(0.17, 2.36, 0.30, 0.07), matFrame, { pos: [-0.785, 1.26, 0] });
  add(g, rbox(0.17, 2.36, 0.30, 0.07), matFrame, { pos: [0.785, 1.26, 0] });
  // Linteau
  add(g, rbox(1.74, 0.26, 0.32, 0.09), matFrame, { pos: [0, 2.39, 0] });
  // Seuil encre
  add(g, rbox(1.74, 0.12, 0.34, 0.045), matInk, { pos: [0, 0.06, 0] });

  // Médaillon crème/doré sur le linteau (non textuel, lisible à petite taille)
  add(g, rbox(0.92, 0.13, 0.05, 0.05), matInlay, { pos: [0, 2.39, 0.155] });
  // Trois pastilles sur le médaillon
  for (const px of [-0.30, 0, 0.30]) {
    add(g, cyl(0.032, 0.032, 0.035, 20), matStud, { pos: [px, 2.39, 0.185], rot: [Math.PI / 2, 0, 0] });
  }
  // Embases des montants
  add(g, rbox(0.21, 0.17, 0.36, 0.05), matFrame, { pos: [-0.775, 0.145, 0.02] });
  add(g, rbox(0.21, 0.17, 0.36, 0.05), matFrame, { pos: [0.775, 0.145, 0.02] });

  // Paumelles visibles sur les montants
  for (const sx of [-1, 1]) {
    for (const hy of [0.62, 2.02]) {
      add(g, cyl(0.042, 0.042, 0.24, 18), matHinge, { pos: [sx * 0.70, hy, 0.14] });
    }
  }

  // ---- Battants ----
  const angle = ouvert ? OPEN_ANGLE : 0;
  const left = new THREE.Group();
  left.position.set(-OPEN_W / 2, 0, 0.0);
  left.rotation.y = angle;
  g.add(left);
  buildLeaf(left, 1, v);

  const right = new THREE.Group();
  right.position.set(OPEN_W / 2, 0, 0.0);
  right.rotation.y = -angle;
  g.add(right);
  buildLeaf(right, -1, v);

  return { az: 0, el: 0.13, fov: 17 };
}

// Mêmes points de cadrage pour toutes les variantes et les deux états :
// le cadre ne bouge pas quand la porte s'ouvre.
const FIT_PTS = [
  [-HALF_W, 0, -0.17], [HALF_W, 0, -0.17], [-HALF_W, 0, 0.2], [HALF_W, 0, 0.2],
  [-HALF_W, TOP_Y, -0.17], [HALF_W, TOP_Y, -0.17], [-HALF_W, TOP_Y, 0.2], [HALF_W, TOP_Y, 0.2],
];

export function makePorte(variante, ouvert) {
  return (root) => {
    const cfg = buildPorte(root, variante, ouvert);
    return { ...cfg, fitPts: FIT_PTS };
  };
}
