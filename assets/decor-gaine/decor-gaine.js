// SAUTEZ ! Ascenseur 13 — fond de scène : la gaine d'ascenseur.
// Modèle Three.js style papier / jouet 3D, rendu vertical 720 x 1280 opaque.
// Deux ambiances : 'jour' (chaleureuse) et 'panne' (lumières rouges, désaturée).
// Point de vue : dans la gaine, face à la paroi du fond. Les parois latérales
// portent les portes palières et les lampes d'étage ; câbles et rails montent
// de bas en haut. Le centre reste sobre pour laisser lire les sprites.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export { THREE };

// ---------- constantes de la gaine ----------
const WALL_X = 3.4;      // face intérieure des parois latérales
const BACK_Z = -11;      // paroi du fond
const FRONT_Z = 12;      // fin des parois côté caméra (hors champ)
const TOP_Y = 16;
const BOT_Y = -16;
const PITCH = 5.5;       // hauteur d'un étage
const FLOOR_Y = [0, PITCH, -PITCH, 2 * PITCH, -2 * PITCH, 3 * PITCH, -3 * PITCH];

// ---------- palettes des deux ambiances ----------
const PALETTES = {
  jour: {
    clear: 0x1b1a2e,
    fog: 0x221f3c,
    back: 0x2c2849,
    backPanel: 0x35315b,
    backRib: 0x201d38,
    wall: 0xecd9b8,       // papier crème chaud
    wallPanel: 0xe0c9a4,
    wallRib: 0xc0a680,
    slab: 0x2c2948,
    door: 0xfff3dc,
    doorPanel: 0xecdabb,
    doorInset: 0xcbb48c,
    handle: 0xffc53d,
    frames: [0xff5a36, 0x22c7a9, 0xffc53d],   // corail, menthe, jaune selon l'étage
    frameSign: 0x1b1a2e,
    rail: 0xd8a445,
    railClip: 0x1b1a2e,
    cable: 0x15142a,
    lampGlow: 0xffc53d,
    lampBase: 0x1b1a2e,
    hemiSky: 0xffe9c4, hemiGround: 0x3b355e, hemiInt: 1.1,
    keyCol: 0xffe0b4, keyInt: 1.6,
    lampCol: 0xffb347, lampInt: 8, lampDist: 9,
    fillCol: 0x9fb6ff, fillInt: 0.4,
    exposure: 1.05,
  },
  panne: {
    clear: 0x17171f,
    fog: 0x1c1c26,
    back: 0x25242f,
    backPanel: 0x2e2c3a,
    backRib: 0x1b1a24,
    wall: 0x9d9ba6,       // gris désaturé
    wallPanel: 0x918f9b,
    wallRib: 0x73717d,
    slab: 0x201f2b,
    door: 0xc8c6cd,
    doorPanel: 0xb6b4bc,
    doorInset: 0x95939c,
    handle: 0x8a8894,
    frames: [0x8a3a3c, 0x6c627c, 0x7d4046],
    frameSign: 0x12121a,
    rail: 0x8a8894,
    railClip: 0x12121a,
    cable: 0x14141e,
    lampGlow: 0xff3222,
    lampBase: 0x1a1a24,
    hemiSky: 0xb4bbe0, hemiGround: 0x2a2835, hemiInt: 0.9,
    keyCol: 0xb6bce0, keyInt: 1.0,
    lampCol: 0xff3222, lampInt: 6.5, lampDist: 9,
    fillCol: 0x9aa6d8, fillInt: 0.55,
    exposure: 1.05,
  },
};

function mat(color, rough = 0.62, extra = {}) {
  const p = { color, roughness: rough, metalness: extra.metal ?? 0, envMapIntensity: 0.35 };
  if (extra.emissive !== undefined) {
    p.emissive = extra.emissive;
    p.emissiveIntensity = extra.ei ?? 1;
  }
  if (extra.map) { p.map = extra.map; }
  return new THREE.MeshStandardMaterial(p);
}

function add(parent, geo, material, pos = [0, 0, 0], o = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  if (o.rot) m.rotation.set(...o.rot);
  m.castShadow = o.cast === true;
  m.receiveShadow = o.receive !== false;
  parent.add(m);
  return m;
}

// Une porte palière posée sur une paroi latérale (side = +1 droite, -1 gauche).
// Le groupe est construit face à +Z puis pivoté pour regarder vers l'intérieur de la gaine.
function makePorte(mats, side, yc, frameColor) {
  const mFrame = mat(frameColor, 0.5, { env: 0.5 });
  const g = new THREE.Group();
  const w = 1.8, h = 3.2, t = 0.11;

  // battant
  add(g, new RoundedBoxGeometry(w, h, t, 3, 0.05), mats.door, [0, 0, 0.07]);
  // panneau haut / panneau bas
  add(g, new RoundedBoxGeometry(w - 0.42, 1.15, 0.05, 3, 0.03), mats.doorPanel, [0, 0.68, 0.14]);
  add(g, new RoundedBoxGeometry(w - 0.42, 1.15, 0.05, 3, 0.03), mats.doorPanel, [0, -0.68, 0.14]);
  add(g, new RoundedBoxGeometry(w - 0.62, 0.3, 0.04, 3, 0.025), mats.doorInset, [0, 0.68, 0.17]);
  add(g, new RoundedBoxGeometry(w - 0.62, 0.3, 0.04, 3, 0.025), mats.doorInset, [0, -0.68, 0.17]);
  // huisserie : montants + linteau + seuil
  for (const sx of [-1, 1]) {
    add(g, new RoundedBoxGeometry(0.18, h + 0.34, 0.24, 3, 0.055), mFrame, [sx * (w / 2 + 0.09), 0.08, 0.12]);
  }
  add(g, new RoundedBoxGeometry(w + 0.42, 0.2, 0.26, 3, 0.055), mFrame, [0, h / 2 + 0.18, 0.13]);
  add(g, new RoundedBoxGeometry(w + 0.36, 0.14, 0.2, 3, 0.045), mats.wallRib, [0, -h / 2 - 0.07, 0.11]);
  // poignée
  add(g, new THREE.CylinderGeometry(0.045, 0.045, 0.34, 16), mats.handle, [w / 2 - 0.27, -0.05, 0.2]);
  // plaque d'étage sur le linteau (pastille sobre)
  add(g, new RoundedBoxGeometry(0.42, 0.13, 0.05, 2, 0.03), mats.frameSign, [0, h / 2 + 0.19, 0.27]);
  for (const sx of [-0.11, 0.11]) {
    add(g, new THREE.SphereGeometry(0.028, 12, 8), mat(frameColor, 0.4, { emissive: frameColor, ei: 0.35 }), [sx, h / 2 + 0.19, 0.3]);
  }
  // patine de clous aux angles du battant
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    add(g, new THREE.SphereGeometry(0.032, 10, 8), mats.handle, [sx * (w / 2 - 0.11), sy * (h / 2 - 0.11), 0.135]);
  }

  // Sur la paroi droite (x = +WALL_X), la face regarde vers -X ; sur la gauche, vers +X.
  if (side > 0) g.rotation.y = -Math.PI / 2;
  else g.rotation.y = Math.PI / 2;
  g.position.set(side * WALL_X, yc, -5.0);
  return g;
}

// Applique murale : support en encre + globe lumineux chaud.
function makeLampe(mats, side, yc, z) {
  const g = new THREE.Group();
  add(g, new RoundedBoxGeometry(0.12, 0.34, 0.16, 2, 0.04), mats.rail, [0, 0, 0.08]);
  add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.2, 10), mats.lampBase, [0, 0.14, 0.2]);
  const globeMat = new THREE.MeshStandardMaterial({
    color: mats.lampGlow, emissive: mats.lampGlow, emissiveIntensity: mats.mode === 'jour' ? 1.9 : 2.6,
    roughness: 0.35, metalness: 0,
  });
  add(g, new THREE.SphereGeometry(0.135, 20, 14), globeMat, [0, 0.28, 0.27], { cast: false });
  // abat-jour discret
  add(g, new THREE.ConeGeometry(0.21, 0.14, 20, 1, true), mats.lampBase, [0, 0.4, 0.27], { cast: false });
  if (side > 0) g.rotation.y = -Math.PI / 2;
  else g.rotation.y = Math.PI / 2;
  g.position.set(side * WALL_X, yc, z);
  return g;
}

// Texture papier très légère pour casser les aplats (grain + fibres).
function paperTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff';
  x.fillRect(0, 0, 256, 256);
  let seed = 1337;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 2600; i++) {
    const v = 226 + Math.floor(rnd() * 29);
    x.fillStyle = `rgb(${v},${v},${v})`;
    x.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2.2, 1 + rnd() * 2.2);
  }
  for (let i = 0; i < 90; i++) {
    x.strokeStyle = `rgba(205,205,205,0.35)`;
    x.lineWidth = 1;
    x.beginPath();
    const px = rnd() * 256, py = rnd() * 256;
    x.moveTo(px, py);
    x.lineTo(px + (rnd() - 0.5) * 26, py + (rnd() - 0.5) * 26);
    x.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(5, 9);
  return tex;
}

export async function buildGaine({ mode = 'jour', width = 720, height = 1280, ss = 2 } = {}) {
  const P = PALETTES[mode];
  const W = width * ss, H = height * ss;

  const stage = document.getElementById('stage');
  stage.innerHTML = '';

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.domElement.id = 'scene';
  renderer.domElement.style.width = `${W}px`;
  renderer.domElement.style.height = `${H}px`;
  renderer.domElement.style.display = 'block';
  renderer.setClearColor(P.clear, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = P.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(P.clear);
  scene.fog = new THREE.Fog(P.fog, 14, 40);

  const tex = paperTexture();
  const M = {
    mode,
    back: mat(P.back, 0.9, { map: tex }),
    backPanel: mat(P.backPanel, 0.88, { map: tex }),
    backRib: mat(P.backRib, 0.85),
    wall: mat(P.wall, 0.86, { map: tex }),
    wallPanel: mat(P.wallPanel, 0.86, { map: tex }),
    wallRib: mat(P.wallRib, 0.8),
    slab: mat(P.slab, 0.75),
    door: mat(P.door, 0.58),
    doorPanel: mat(P.doorPanel, 0.62),
    doorInset: mat(P.doorInset, 0.68),
    handle: mat(P.handle, 0.42, { metal: 0.35 }),
    rail: mat(P.rail, 0.45, { metal: 0.45 }),
    railClip: mat(P.railClip, 0.7),
    cable: mat(P.cable, 0.38, { metal: 0.55 }),
    lampGlow: P.lampGlow,
    lampBase: mat(P.lampBase, 0.6),
    frameSign: mat(P.frameSign, 0.7),
  };
  const root = new THREE.Group();
  scene.add(root);

  // ---------- paroi du fond ----------
  const backW = WALL_X * 2 + 1.0, backH = TOP_Y - BOT_Y;
  add(root, new THREE.BoxGeometry(backW, backH, 0.4), M.back, [0, (TOP_Y + BOT_Y) / 2, BACK_Z - 0.2]);
  // grands panneaux verticaux + nervures : rythme sobre au centre
  for (const x of [-2.2, -1.1, 0, 1.1, 2.2]) {
    add(root, new RoundedBoxGeometry(0.92, backH - 0.6, 0.08, 2, 0.03), M.backPanel, [x, 0, BACK_Z + 0.04], { cast: false });
  }
  for (const x of [-2.75, -1.65, -0.55, 0.55, 1.65, 2.75]) {
    add(root, new THREE.BoxGeometry(0.11, backH, 0.16), M.backRib, [x, 0, BACK_Z + 0.08], { cast: false });
  }
  // traverses horizontales à chaque étage
  for (const yc of FLOOR_Y) {
    add(root, new RoundedBoxGeometry(backW, 0.22, 0.18, 2, 0.05), M.backRib, [0, yc + 2.0, BACK_Z + 0.09], { cast: false });
    add(root, new RoundedBoxGeometry(backW, 0.1, 0.14, 2, 0.035), M.backPanel, [0, yc + 1.78, BACK_Z + 0.09], { cast: false });
  }

  // ---------- parois latérales ----------
  const wallLen = FRONT_Z - BACK_Z;
  for (const side of [-1, 1]) {
    // dalle de paroi (face intérieure à x = ±WALL_X)
    add(root, new THREE.BoxGeometry(0.4, backH, wallLen), M.wall, [side * (WALL_X + 0.2), 0, (BACK_Z + FRONT_Z) / 2]);
    // lés de papier : bandes verticales légèrement plus sombres
    for (let z = BACK_Z + 1.2; z < FRONT_Z; z += 1.75) {
      add(root, new RoundedBoxGeometry(0.06, backH - 0.4, 0.8, 2, 0.025), M.wallPanel,
        [side * (WALL_X - 0.02), 0, z + 0.4], { cast: false });
    }
    // poutres de rive à chaque étage (nez de dalle)
    for (const yc of FLOOR_Y) {
      add(root, new RoundedBoxGeometry(0.34, 0.3, wallLen, 2, 0.07), M.slab,
        [side * (WALL_X - 0.12), yc - 2.05, (BACK_Z + FRONT_Z) / 2], { cast: false });
      add(root, new RoundedBoxGeometry(0.12, 0.1, wallLen, 2, 0.035), M.rail,
        [side * (WALL_X - 0.24), yc - 1.86, (BACK_Z + FRONT_Z) / 2], { cast: false });
    }
  }

  // ---------- portes palières + lampes par étage ----------
  let li = 0;
  for (const yc of FLOOR_Y) {
    for (const side of [-1, 1]) {
      const frameColor = P.frames[(li + (side > 0 ? 1 : 0)) % P.frames.length];
      root.add(makePorte(M, side, yc, frameColor));
      // applique au-dessus de la porte, un peu en amont (z plus proche de la caméra)
      root.add(makeLampe(M, side, yc + 2.5, -3.8));
      // petite applique de rive au loin, côté fond
      root.add(makeLampe(M, side, yc + 2.5, -9.2));
      li++;
    }
  }

  // ---------- rails de guidage de la cabine ----------
  for (const side of [-1, 1]) {
    const rx = side * 2.42;
    add(root, new RoundedBoxGeometry(0.12, backH, 0.26, 2, 0.04), M.rail, [rx, 0, -4.9], { cast: true });
    add(root, new RoundedBoxGeometry(0.22, backH, 0.08, 2, 0.03), M.rail, [rx + side * 0.04, 0, -4.72], { cast: false });
    // pattes de fixation vers la paroi du fond
    for (const yc of FLOOR_Y) {
      for (const dy of [-0.5, 0.5]) {
        add(root, new THREE.BoxGeometry(0.1, 0.1, BACK_Z * -1 - 4.9), M.railClip, [rx, yc + dy, (BACK_Z - 4.9) / 2], { cast: false });
      }
    }
  }

  // ---------- câbles ----------
  const cableGeo = new THREE.CylinderGeometry(0.058, 0.058, backH, 14);
  for (const cx of [-1.15, 0.0, 1.15]) {
    add(root, cableGeo, M.cable, [cx, 0, -8.6], { cast: false });
  }
  // câble de sécurité plus fin, décalé
  add(root, new THREE.CylinderGeometry(0.032, 0.032, backH, 12), M.cable, [-2.0, 0, -9.1], { cast: false });

  // ---------- lumière ----------
  scene.add(new THREE.HemisphereLight(P.hemiSky, P.hemiGround, P.hemiInt));

  const key = new THREE.DirectionalLight(P.keyCol, P.keyInt);
  key.position.set(-4.5, 10, 12);
  key.target.position.set(0, -1, -6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -9; key.shadow.camera.right = 9;
  key.shadow.camera.top = 12; key.shadow.camera.bottom = -12;
  key.shadow.camera.near = 1; key.shadow.camera.far = 40;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 3;
  scene.add(key, key.target);

  const fill = new THREE.DirectionalLight(P.fillCol, P.fillInt);
  fill.position.set(4, -2, 8);
  scene.add(fill);

  // lumières chaudes (ou rouges en panne) par étage, portées par les appliques
  // proches de la caméra ; les appliques lointaines restent émissives.
  for (const yc of FLOOR_Y) {
    for (const side of [-1, 1]) {
      const l = new THREE.PointLight(P.lampCol, P.lampInt, P.lampDist, 2);
      l.position.set(side * (WALL_X - 0.35), yc + 2.7, -3.8);
      scene.add(l);
    }
  }

  // ---------- caméra ----------
  const camera = new THREE.PerspectiveCamera(56, W / H, 0.1, 80);
  camera.position.set(0, 0, 10);
  camera.lookAt(0, 0, -2);
  camera.updateMatrixWorld(true);
  scene.add(camera);

  renderer.render(scene, camera);
  return {
    renderer, scene, camera,
    render() { renderer.render(scene, camera); },
  };
}
