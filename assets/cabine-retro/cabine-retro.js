// SAUTEZ ! Ascenseur 13 — Cabine rétro
// Modèle 3D Three.js (style jouet / maquette), rendu de face en légère plongée.
// Exécuté dans Chromium headless par render.mjs ; peut aussi tourner dans toute
// page HTML qui charge Three.js et les polices Fraunces + Abril Fatface.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import {
  roundedRectShape,
  frameGeometry,
  makeWoodTexture,
  makeCarpetTexture,
  makeDialTexture,
  makeButtonTexture,
  makePlaqueTexture,
  makeMirrorOverlayTexture,
  roundedShapeGeometry,
} from './cabine-textures.js';

export const SIZE = { width: 600, height: 840 };

const C = {
  ink: 0x1b1a2e,
  cream: 0xfff3dc,
  coral: 0xff5a36,
  yellow: 0xffc53d,
  mint: 0x22c7a9,
  brass: 0xdfa23a,
  brassLight: 0xf8c65d,
  brassDark: 0x9e6423,
  lacquer: 0xe24e32,
  mirror: 0x7db3ae,
};

// ---------------------------------------------------------------------------
// Construction de la cabine
// ---------------------------------------------------------------------------

export async function buildCabineRetro({ width = SIZE.width, height = SIZE.height } = {}) {
  // Les polices doivent être prêtes avant de peindre les textures.
  try {
    await Promise.all([
      document.fonts.load('400 248px "Abril Fatface"'),
      document.fonts.load('400 148px "Abril Fatface"'),
      document.fonts.load('900 60px "Fraunces"'),
      document.fonts.load('700 66px "Fraunces"'),
    ]);
  } catch {
    // Georgia servira de secours.
  }

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    premultipliedAlpha: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.id = 'scene';
  renderer.domElement.style.width = `${width}px`;
  renderer.domElement.style.height = `${height}px`;
  renderer.domElement.style.display = 'block';

  const aniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  scene.background = null;

  // Environment map for brass and mirror highlights
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.36;

  const camera = new THREE.PerspectiveCamera(26, width / height, 0.1, 80);
  camera.position.set(0, 2.0, 17.3);
  camera.lookAt(0, 0.405, 0.05);

  // -------------------------------------------------------------------------
  // Materials
  // -------------------------------------------------------------------------
  const woodFrame = makeWoodTexture({ base: '#6D351E', dark: '#391A0E', light: '#9C532F', seed: 11, repeat: [1, 1.4], anisotropy: aniso });
  const woodPanel = makeWoodTexture({ base: '#894727', dark: '#5A2B17', light: '#B76B3D', seed: 23, repeat: [1.2, 1.2], anisotropy: aniso });
  const woodWainscot = makeWoodTexture({ base: '#99512E', dark: '#68331C', light: '#C67C49', seed: 37, repeat: [1.6, 1.2], anisotropy: aniso });
  const woodDark = makeWoodTexture({ base: '#422116', dark: '#210D08', light: '#6D3722', seed: 53, horizontal: true, repeat: [1.5, 1], anisotropy: aniso });
  const woodTop = makeWoodTexture({ base: '#311812', dark: '#190907', light: '#5A2D1C', seed: 71, horizontal: true, repeat: [2, 1], anisotropy: aniso });

  const M = {
    frame: new THREE.MeshPhysicalMaterial({ map: woodFrame, roughness: 0.58, clearcoat: 0.28, clearcoatRoughness: 0.5, envMapIntensity: 0.55 }),
    panel: new THREE.MeshPhysicalMaterial({ map: woodPanel, roughness: 0.58, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 0.5 }),
    wainscot: new THREE.MeshPhysicalMaterial({ map: woodWainscot, roughness: 0.62, clearcoat: 0.2, clearcoatRoughness: 0.55, envMapIntensity: 0.45 }),
    wainscotRaised: new THREE.MeshPhysicalMaterial({ map: woodWainscot, color: 0xffe3c8, roughness: 0.6, clearcoat: 0.22, clearcoatRoughness: 0.5, envMapIntensity: 0.45 }),
    darkWood: new THREE.MeshPhysicalMaterial({ map: woodDark, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.42, envMapIntensity: 0.55 }),
    topWood: new THREE.MeshPhysicalMaterial({ map: woodTop, roughness: 0.48, clearcoat: 0.4, clearcoatRoughness: 0.38, envMapIntensity: 0.6 }),
    ink: new THREE.MeshPhysicalMaterial({ color: C.ink, roughness: 0.52, clearcoat: 0.3, clearcoatRoughness: 0.45, envMapIntensity: 0.5 }),
    cream: new THREE.MeshStandardMaterial({ color: C.cream, roughness: 0.62, envMapIntensity: 0.35 }),
    creamGloss: new THREE.MeshPhysicalMaterial({ color: C.cream, roughness: 0.36, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.5 }),
    door: new THREE.MeshPhysicalMaterial({ color: C.lacquer, roughness: 0.44, clearcoat: 0.5, clearcoatRoughness: 0.32, envMapIntensity: 0.42 }),
    doorInset: new THREE.MeshPhysicalMaterial({ color: 0xea5e40, roughness: 0.44, clearcoat: 0.45, clearcoatRoughness: 0.34, envMapIntensity: 0.4 }),
    brass: new THREE.MeshStandardMaterial({ color: C.brass, metalness: 0.72, roughness: 0.3, envMapIntensity: 0.85 }),
    brassLight: new THREE.MeshStandardMaterial({ color: C.brassLight, metalness: 0.62, roughness: 0.26, envMapIntensity: 0.9 }),
    brassDark: new THREE.MeshStandardMaterial({ color: C.brassDark, metalness: 0.68, roughness: 0.38, envMapIntensity: 0.8 }),
    mirror: new THREE.MeshPhysicalMaterial({ color: C.mirror, metalness: 0.66, roughness: 0.065, clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 1.15 }),
    mirrorBack: new THREE.MeshStandardMaterial({ color: 0x3b5b60, metalness: 0.3, roughness: 0.45 }),
    coral: new THREE.MeshPhysicalMaterial({ color: C.coral, roughness: 0.46, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.5 }),
    mint: new THREE.MeshPhysicalMaterial({ color: C.mint, roughness: 0.46, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.5 }),
    yellow: new THREE.MeshPhysicalMaterial({ color: C.yellow, roughness: 0.46, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.5 }),
    lamp: new THREE.MeshStandardMaterial({ color: 0xf2a650, emissive: 0xff7a1e, emissiveIntensity: 0.55, roughness: 0.46 }),
    sconce: new THREE.MeshStandardMaterial({ color: 0xf5ad58, emissive: 0xff8126, emissiveIntensity: 0.5, roughness: 0.46 }),
    carpet: new THREE.MeshStandardMaterial({ map: makeCarpetTexture(aniso), roughness: 0.95, metalness: 0, envMapIntensity: 0.18 }),
    mirrorOverlay: new THREE.MeshBasicMaterial({ map: makeMirrorOverlayTexture(), transparent: true, depthWrite: false, toneMapped: false }),
  };

  const root = new THREE.Group();
  root.name = 'CabineRetro';
  scene.add(root);

  function addBox(parent, size, pos, radius, material, { rotation, shadows = true, name } = {}) {
    const [w, h, d] = size;
    const r = Math.max(0.002, Math.min(radius, Math.min(w, h, d) * 0.48));
    const geo = new RoundedBoxGeometry(w, h, d, 4, r);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(...pos);
    if (rotation) mesh.rotation.set(...rotation);
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    if (name) mesh.name = name;
    parent.add(mesh);
    return mesh;
  }

  function addCylinder(parent, radius, length, pos, material, axis = 'y', opts = {}) {
    const geo = new THREE.CylinderGeometry(radius, radius, length, opts.segments ?? 28, 1, false);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(...pos);
    if (axis === 'x') mesh.rotation.z = Math.PI / 2;
    if (axis === 'z') mesh.rotation.x = Math.PI / 2;
    if (opts.rotation) mesh.rotation.set(...opts.rotation);
    mesh.castShadow = opts.castShadow ?? true;
    mesh.receiveShadow = opts.receiveShadow ?? true;
    parent.add(mesh);
    return mesh;
  }

  function addTorus(parent, radius, tube, pos, material, opts = {}) {
    const geo = new THREE.TorusGeometry(radius, tube, opts.radialSegments ?? 16, opts.tubularSegments ?? 64, opts.arc ?? Math.PI * 2);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(...pos);
    if (opts.rotation) mesh.rotation.set(...opts.rotation);
    mesh.castShadow = opts.castShadow ?? true;
    mesh.receiveShadow = opts.receiveShadow ?? true;
    parent.add(mesh);
    return mesh;
  }

  function addSphere(parent, radius, pos, material, scale = [1, 1, 1], opts = {}) {
    const geo = new THREE.SphereGeometry(radius, opts.widthSegments ?? 32, opts.heightSegments ?? 20);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.castShadow = opts.castShadow ?? true;
    mesh.receiveShadow = opts.receiveShadow ?? true;
    parent.add(mesh);
    return mesh;
  }

  // -------------------------------------------------------------------------
  // Constants de structure
  // -------------------------------------------------------------------------
  const IN_HW = 1.62; // demi-largeur intérieure
  const OPEN_W = IN_HW * 2;
  const PIL_W = 0.64;
  const OUT_HW = IN_HW + PIL_W; // 2.26
  const OUT_W = OUT_HW * 2; // 4.52

  // =========================================================================
  // 1. STRUCTURE EXTÉRIEURE
  // =========================================================================

  // --- Socle / plinthe ---
  addBox(root, [4.64, 0.42, 1.96], [0, -2.89, 0.14], 0.14, M.darkWood, { name: 'socle' });
  addBox(root, [4.68, 0.085, 0.2], [0, -2.7, 1.03], 0.04, M.brass, { name: 'socle-laiton' });
  // Pieds
  for (const sx of [-1, 1]) {
    addBox(root, [0.52, 0.16, 0.74], [sx * 1.86, -3.15, 0.44], 0.07, M.ink, { name: 'pied' });
    addBox(root, [0.58, 0.055, 0.8], [sx * 1.86, -3.095, 0.44], 0.025, M.brass, { name: 'pied-laiton' });
  }

  // Seuil en laiton
  addBox(root, [3.36, 0.13, 0.72], [0, -2.565, 0.56], 0.05, M.brass, { name: 'seuil' });

  // Plaque nominative sur le socle
  addBox(root, [1.72, 0.3, 0.075], [0, -2.89, 1.135], 0.065, M.brass, { name: 'plaque-support' });
  const plaqueMat = new THREE.MeshStandardMaterial({ map: makePlaqueTexture(), roughness: 0.5, metalness: 0.1, envMapIntensity: 0.4 });
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.19), plaqueMat);
  plaque.position.set(0, -2.89, 1.176);
  plaque.receiveShadow = true;
  root.add(plaque);
  // Petits rivets de la plaque
  for (const sx of [-1, 1]) {
    addSphere(root, 0.033, [sx * 0.79, -2.89, 1.17], M.brassLight, [1, 1, 0.55], { widthSegments: 16, heightSegments: 10 });
  }

  // --- Pilastres gauche et droit ---
  for (const sx of [-1, 1]) {
    const px = sx * (IN_HW + PIL_W / 2); // 1.94
    addBox(root, [PIL_W, 4.88, 0.8], [px, -0.32, 0.56], 0.14, M.frame, { name: sx < 0 ? 'pilastre-gauche' : 'pilastre-droit' });
    // Bagues de laiton (base et chapiteau)
    addBox(root, [PIL_W + 0.07, 0.2, 0.86], [px, -2.64, 0.56], 0.075, M.brass, { name: 'bagues-basse' });
    addBox(root, [PIL_W + 0.07, 0.17, 0.86], [px, 1.98, 0.56], 0.075, M.brass, { name: 'bagues-haute' });
    addBox(root, [PIL_W + 0.04, 0.075, 0.84], [px, -2.51, 0.56], 0.03, M.brassLight, { name: 'bague-fine' });

    if (sx < 0) {
      // Panneau mouluré côté gauche
      addBox(root, [0.38, 3.58, 0.075], [px, -0.30, 0.985], 0.1, M.panel, { name: 'panneau-pilastre' });
      const trim = new THREE.Mesh(frameGeometry(0.36, 3.54, 0.25, 3.41, 0.055, 0.04, 0.025, 0.012), M.brassDark);
      trim.position.set(px, -0.30, 1.03);
      trim.castShadow = trim.receiveShadow = true;
      root.add(trim);
      // Trois petits losanges de laiton
      for (const yy of [0.86, -0.3, -1.46]) {
        addBox(root, [0.105, 0.105, 0.05], [px, yy, 1.055], 0.025, M.brass, { rotation: [0, 0, Math.PI / 4], name: 'losange' });
        addBox(root, [0.048, 0.048, 0.035], [px, yy, 1.083], 0.012, M.coral, { rotation: [0, 0, Math.PI / 4], name: 'losange-coeur' });
      }
    }
  }

  // --- Bandeau supérieur (marquise) ---
  addBox(root, [OUT_W, 1.13, 0.84], [0, 2.645, 0.56], 0.16, M.frame, { name: 'bandeau' });
  // Panneau mouluré du bandeau
  addBox(root, [4.16, 0.9, 0.085], [0, 2.645, 0.99], 0.12, M.panel, { name: 'bandeau-panneau' });
  // Cadre de laiton du bandeau
  const lintelFrame = new THREE.Mesh(frameGeometry(4.14, 0.88, 3.86, 0.6, 0.055, 0.04, 0.03, 0.012), M.brass);
  lintelFrame.position.set(0, 2.645, 1.045);
  lintelFrame.castShadow = lintelFrame.receiveShadow = true;
  root.add(lintelFrame);

  // Rosaces / cabochons de laiton de part et d'autre du cadran
  for (const sx of [-1, 1]) {
    for (const dx of [1.18, 1.58]) {
      addSphere(root, dx < 1.3 ? 0.07 : 0.048, [sx * dx, 2.645, 1.055], M.brass, [1, 1, 0.55], { widthSegments: 20, heightSegments: 12 });
      addSphere(root, dx < 1.3 ? 0.032 : 0.022, [sx * dx, 2.645, 1.086], M.coral, [1, 1, 0.6], { widthSegments: 16, heightSegments: 10 });
    }
  }

  // --- Cadran d'étage « 13 » ---
  const dialTex = makeDialTexture();
  const dialMat = new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.48, metalness: 0.05, envMapIntensity: 0.35 });
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.355, 64), dialMat);
  dial.position.set(0, 2.655, 1.064);
  dial.receiveShadow = true;
  root.add(dial);
  addTorus(root, 0.36, 0.048, [0, 2.655, 1.072], M.brass, { radialSegments: 20, tubularSegments: 72, name: 'cadran-anneau' });
  addTorus(root, 0.322, 0.012, [0, 2.655, 1.084], M.brassLight, { radialSegments: 12, tubularSegments: 64, castShadow: false });
  // Vis du cadran
  for (const [ax, ay] of [
    [-0.38, 0.3],
    [0.38, 0.3],
    [-0.38, -0.3],
    [0.38, -0.3],
  ]) {
    addSphere(root, 0.032, [ax, 2.655 + ay, 1.055], M.brassDark, [1, 1, 0.6], { widthSegments: 16, heightSegments: 10 });
  }

  // --- Couronnement / chapeau ---
  addBox(root, [4.68, 0.19, 0.98], [0, 3.305, 0.54], 0.085, M.topWood, { name: 'chapeau' });
  addBox(root, [4.5, 0.048, 0.07], [0, 3.29, 1.015], 0.022, M.brass, { name: 'chapeau-filet' });

  // Boules de laiton aux angles
  for (const sx of [-1, 1]) {
    addCylinder(root, 0.085, 0.075, [sx * 1.98, 3.43, 0.54], M.brass, 'y', { segments: 24 });
    addTorus(root, 0.075, 0.026, [sx * 1.98, 3.47, 0.54], M.brassLight, { rotation: [Math.PI / 2, 0, 0], radialSegments: 12, tubularSegments: 28 });
    addSphere(root, 0.105, [sx * 1.98, 3.55, 0.54], M.brass, [1, 1.05, 1], { name: 'boule-laiton' });
  }

  // Éventail Art déco au sommet
  const fan = new THREE.Group();
  fan.name = 'eventail';
  fan.position.set(0, 3.385, 0.6);
  root.add(fan);
  const fanBack = new THREE.Mesh(new THREE.CircleGeometry(0.55, 64, 0, Math.PI), M.ink);
  fanBack.position.set(0, 0.015, 0.29);
  fanBack.castShadow = fanBack.receiveShadow = true;
  fan.add(fanBack);
  // Éventail interne corail
  const fanInner = new THREE.Mesh(new THREE.CircleGeometry(0.43, 48, 0, Math.PI), M.coral);
  fanInner.position.set(0, 0.015, 0.3);
  fanInner.scale.set(1, 0.94, 1);
  fanInner.castShadow = fanInner.receiveShadow = true;
  fan.add(fanInner);
  // Rayons de laiton
  for (let i = 0; i < 9; i++) {
    const a = (Math.PI * i) / 8;
    const len = i === 0 || i === 8 || i === 4 ? 0.53 : 0.45;
    const ray = addBox(fan, [len, 0.036, 0.035], [Math.cos(a) * len * 0.5, 0.015 + Math.sin(a) * len * 0.5, 0.345], 0.014, M.brass, { rotation: [0, 0, a] });
    ray.castShadow = false;
  }
  // Arc et moyeu
  const fanArc = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.045, 16, 72, Math.PI), M.brass);
  fanArc.position.set(0, 0.015, 0.335);
  fanArc.castShadow = true;
  fanArc.receiveShadow = true;
  fan.add(fanArc);
  addSphere(fan, 0.105, [0, 0.02, 0.36], M.brass, [1, 1, 0.62], { name: 'moyeu-eventail' });
  addSphere(fan, 0.05, [0, 0.02, 0.42], M.mint, [1, 1, 0.6], { widthSegments: 20, heightSegments: 12 });

  // =========================================================================
  // 2. INTÉRIEUR DE LA CABINE
  // =========================================================================

  // --- Paroi du fond ---
  addBox(root, [OPEN_W + 0.16, 4.74, 0.16], [0, -0.18, -1.14], 0.06, M.panel, { name: 'paroi-fond' });

  // Lambris bas
  addBox(root, [OPEN_W - 0.06, 1.32, 0.1], [0, -1.88, -1.025], 0.055, M.wainscot, { name: 'lambris' });
  // Quatre panneaux moulurés
  const panelCenters = [-1.14, -0.38, 0.38, 1.14];
  for (const px of panelCenters) {
    addBox(root, [0.66, 1.0, 0.055], [px, -1.88, -0.955], 0.075, M.wainscotRaised, { name: 'lambris-panneau' });
    const pframe = new THREE.Mesh(frameGeometry(0.61, 0.95, 0.5, 0.84, 0.065, 0.05, 0.025, 0.01), M.brassDark);
    pframe.position.set(px, -1.88, -0.918);
    pframe.castShadow = pframe.receiveShadow = true;
    root.add(pframe);
  }
  // Moulure haute du lambris
  addBox(root, [OPEN_W - 0.02, 0.075, 0.11], [0, -1.2, -0.98], 0.032, M.brassDark, { name: 'lambris-moulure' });
  addBox(root, [OPEN_W - 0.04, 0.035, 0.09], [0, -1.235, -0.955], 0.015, M.brass, { name: 'lambris-filet' });

  // --- Tapis ---
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(OPEN_W - 0.03, 2.3), M.carpet);
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, -2.512, -0.34);
  carpet.receiveShadow = true;
  carpet.name = 'tapis';
  root.add(carpet);

  // --- Parois latérales intérieures ---
  for (const sx of [-1, 1]) {
    addBox(root, [0.13, 4.74, 1.95], [sx * (IN_HW + 0.05), -0.18, -0.13], 0.055, M.panel, { name: 'paroi-laterale' });
    // Moulures verticales côté intérieur
    for (const zz of [-0.72, 0.12]) {
      addBox(root, [0.055, 4.2, 0.1], [sx * (IN_HW - 0.015), -0.2, zz], 0.025, M.wainscotRaised, { name: 'paroi-moulure' });
    }
  }

  // --- Plafond ---
  addBox(root, [OPEN_W + 0.04, 0.14, 1.95], [0, 2.4, -0.13], 0.05, M.cream, { name: 'plafond' });
  // Rosace de plafond (partiellement visible)
  addCylinder(root, 0.17, 0.05, [0, 2.315, 0.08], M.brass, 'y', { segments: 32 });
  addTorus(root, 0.17, 0.028, [0, 2.29, 0.08], M.brassLight, { rotation: [Math.PI / 2, 0, 0], radialSegments: 12, tubularSegments: 36 });

  // =========================================================================
  // 3. PORTES COULISSANTES OUVERTES (laquées corail, filets de laiton)
  // =========================================================================
  for (const sx of [-1, 1]) {
    const dx = sx * 1.5;
    addBox(root, [0.46, 4.56, 0.1], [dx, -0.235, 0.33], 0.055, M.door, { name: 'porte-ouverte' });

    // Panneaux moulurés (haut et bas)
    for (const [cy, ph] of [
      [0.63, 2.42],
      [-1.52, 1.42],
    ]) {
      addBox(root, [0.2, ph - 0.14, 0.035], [dx - sx * 0.025, cy, 0.39], 0.05, M.doorInset, { name: 'porte-panneau' });
      const pf = new THREE.Mesh(frameGeometry(0.245, ph, 0.165, ph - 0.1, 0.05, 0.035, 0.022, 0.01), M.brassLight);
      pf.position.set(dx - sx * 0.025, cy, 0.412);
      pf.castShadow = pf.receiveShadow = true;
      root.add(pf);
    }

    // Plinthe de laiton en bas de porte
    addBox(root, [0.33, 0.18, 0.045], [dx - sx * 0.06, -2.36, 0.4], 0.035, M.brass, { name: 'porte-plinthe' });

    // Poignée verticale
    addBox(root, [0.055, 0.66, 0.075], [dx - sx * 0.2, -0.2, 0.43], 0.027, M.brassLight, { name: 'poignee' });
    for (const hy of [0.02, -0.42]) {
      addCylinder(root, 0.035, 0.07, [dx - sx * 0.2, hy, 0.4], M.brass, 'z', { segments: 20 });
    }
  }

  // Huisserie de laiton autour de la baie
  for (const sx of [-1, 1]) {
    addBox(root, [0.085, 4.64, 0.13], [sx * 1.6, -0.22, 0.925], 0.036, M.brass, { name: 'huisserie' });
  }
  addBox(root, [3.28, 0.085, 0.13], [0, 2.085, 0.925], 0.036, M.brass, { name: 'huisserie-haute' });

  // =========================================================================
  // 4. MIROIR DU FOND
  // =========================================================================
  const mirrorGroup = new THREE.Group();
  mirrorGroup.name = 'miroir';
  mirrorGroup.position.set(0, 0.52, -0.95);
  root.add(mirrorGroup);

  // Cadre principal
  const mirrorFrame = new THREE.Mesh(frameGeometry(1.98, 2.48, 1.7, 2.2, 0.2, 0.14, 0.1, 0.03), M.brass);
  mirrorFrame.position.z = 0.0;
  mirrorFrame.castShadow = true;
  mirrorFrame.receiveShadow = true;
  mirrorGroup.add(mirrorFrame);

  // Cadre interne plus clair
  const mirrorFrameInner = new THREE.Mesh(frameGeometry(1.8, 2.3, 1.68, 2.18, 0.16, 0.13, 0.03, 0.012), M.brassLight);
  mirrorFrameInner.position.z = 0.075;
  mirrorFrameInner.castShadow = false;
  mirrorGroup.add(mirrorFrameInner);

  // Fond du miroir + glace
  const mirrorBackShape = new THREE.Mesh(new THREE.ShapeGeometry(roundedRectShape(1.74, 2.24, 0.15), 16), M.mirrorBack);
  mirrorBackShape.position.z = -0.02;
  mirrorGroup.add(mirrorBackShape);

  const mirrorGlass = new THREE.Mesh(new THREE.ShapeGeometry(roundedRectShape(1.72, 2.22, 0.14), 20), M.mirror);
  mirrorGlass.position.z = 0.028;
  mirrorGroup.add(mirrorGlass);

  // Reflets peints : lueur de la lampe, bandes de verre, bords des portes corail
  const mirrorOverlay = new THREE.Mesh(roundedShapeGeometry(1.71, 2.21, 0.14, 20), M.mirrorOverlay);
  mirrorOverlay.position.z = 0.046;
  mirrorOverlay.renderOrder = 2;
  mirrorGroup.add(mirrorOverlay);

  // Ornement en losange au-dessus du miroir
  addBox(root, [0.13, 0.13, 0.065], [0, 1.9, -0.86], 0.025, M.brass, { rotation: [0, 0, Math.PI / 4], name: 'orne-miroir' });
  addBox(root, [0.055, 0.055, 0.045], [0, 1.9, -0.822], 0.012, M.coral, { rotation: [0, 0, Math.PI / 4], name: 'orne-miroir-coeur' });

  // Quatre cabochons aux coins du cadre
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      addSphere(mirrorGroup, 0.042, [sx * 0.89, sy * 1.14, 0.075], M.brassLight, [1, 1, 0.6], { widthSegments: 16, heightSegments: 10 });
    }
  }

  // =========================================================================
  // 5. APPLIQUES MURALES, RAMPE, LUMINAIRE
  // =========================================================================

  // --- Appliques de part et d'autre du miroir ---
  for (const sx of [-1, 1]) {
    const ax = sx * 1.275;
    const ay = 0.5;
    addBox(root, [0.11, 0.34, 0.055], [ax, ay, -1.005], 0.04, M.brass, { name: 'applique-plaque' });
    addCylinder(root, 0.028, 0.18, [ax, ay, -0.92], M.brass, 'z', { segments: 16 });
    addCylinder(root, 0.085, 0.035, [ax, ay - 0.045, -0.84], M.brass, 'z', { segments: 24 });
    addSphere(root, 0.118, [ax, ay, -0.785], M.sconce, [0.98, 1.1, 0.8], { name: 'applique-globe' });
    addTorus(root, 0.086, 0.024, [ax, ay - 0.12, -0.785], M.brass, { rotation: [Math.PI / 2, 0, 0], radialSegments: 12, tubularSegments: 28 });
    addSphere(root, 0.036, [ax, ay + 0.145, -0.785], M.brass, [1, 1, 1], { widthSegments: 16, heightSegments: 10 });
  }

  // --- Rampe en laiton sur la paroi du fond ---
  const railY = -1.0;
  const railZ = -0.64;
  addCylinder(root, 0.058, 2.64, [0, railY, railZ], M.brassLight, 'x', { segments: 28, name: 'rampe-fond' });
  for (const sx of [-1, 1]) {
    addSphere(root, 0.073, [sx * 1.32, railY, railZ], M.brass, [1, 1, 1], { widthSegments: 24, heightSegments: 16 });
    addCylinder(root, 0.032, 0.34, [sx * 0.9, railY, -0.82], M.brass, 'z', { segments: 18 });
    addCylinder(root, 0.085, 0.04, [sx * 0.9, railY, -0.985], M.brass, 'z', { segments: 24 });
  }

  // --- Rampes latérales ---
  for (const sx of [-1, 1]) {
    addCylinder(root, 0.048, 1.02, [sx * (IN_HW - 0.075), railY, -0.12], M.brassLight, 'z', { segments: 24, name: 'rampe-laterale' });
    for (const zz of [-0.48, 0.24]) {
      addCylinder(root, 0.028, 0.11, [sx * (IN_HW - 0.02), railY, zz], M.brass, 'x', { segments: 16 });
      addCylinder(root, 0.075, 0.03, [sx * (IN_HW - 0.01), railY, zz], M.brass, 'x', { segments: 20 });
    }
  }

  // --- Suspension / lampe chaude du plafond ---
  const lampX = 0;
  const lampY = 1.885;
  const lampZ = 0.1;
  addCylinder(root, 0.024, 0.42, [lampX, 2.14, lampZ], M.brass, 'y', { segments: 18, name: 'lampe-tige' });
  addSphere(root, 0.155, [lampX, lampY, lampZ], M.lamp, [1.0, 0.95, 1.0], { name: 'lampe-globe' });
  addTorus(root, 0.126, 0.03, [lampX, 1.955, lampZ], M.brass, { rotation: [Math.PI / 2, 0, 0], radialSegments: 14, tubularSegments: 36, name: 'lampe-bague' });
  addSphere(root, 0.052, [lampX, 1.73, lampZ], M.brass, [1, 1.12, 1], { widthSegments: 20, heightSegments: 14, name: 'lampe-pointe' });
  addSphere(root, 0.024, [lampX, 1.675, lampZ], M.brassLight, [1, 1.6, 1], { widthSegments: 16, heightSegments: 10 });

  // =========================================================================
  // 6. BOUTONS D'ÉTAGE RONDS (panneau sur le pilastre droit)
  // =========================================================================
  const bp = new THREE.Group();
  bp.name = 'boutons-etage';
  const bpX = IN_HW + PIL_W / 2;
  bp.position.set(bpX, -0.24, 1.02);
  root.add(bp);
  addBox(bp, [0.56, 1.5, 0.07], [0, 0, 0], 0.1, M.brass, { name: 'panneau-boutons' });
  addBox(bp, [0.46, 1.38, 0.035], [0, 0, 0.048], 0.075, M.ink, { name: 'panneau-boutons-fond' });
  const buttonRows = [
    ['7', '13'],
    ['5', '12'],
    ['1', '9'],
  ];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      const label = buttonRows[row][col];
      const active = label === '13';
      const bx = col === 0 ? -0.138 : 0.138;
      const by = 0.435 - row * 0.435;
      const tex = makeButtonTexture(label, active ? { bg: '#FF5A36', fg: '#FFF3DC', ring: '#FFC53D' } : { bg: '#FFF3DC', fg: '#1B1A2E', ring: '#FFC53D' });
      const bmat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.05, envMapIntensity: 0.35 });
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.1, 44), bmat);
      disc.position.set(bx, by, 0.073);
      bp.add(disc);
      addTorus(bp, 0.102, 0.018, [bx, by, 0.075], active ? M.brassLight : M.brass, { radialSegments: 12, tubularSegments: 40, name: 'bouton-bague' });
    }
  }

  // =========================================================================
  // 7. LUMIÈRES
  // =========================================================================
  const hemi = new THREE.HemisphereLight(0xfff0d8, 0x4a2016, 0.75);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xffe8c8, 2.3);
  key.position.set(-6.5, 9.0, 10.5);
  key.target.position.set(0, 0.1, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -5.2;
  key.shadow.camera.right = 5.2;
  key.shadow.camera.top = 5.6;
  key.shadow.camera.bottom = -5.2;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 35;
  key.shadow.bias = -0.00035;
  key.shadow.normalBias = 0.035;
  key.shadow.radius = 4;
  scene.add(key, key.target);

  // Léger remplissage chaud côté droit
  const fill = new THREE.DirectionalLight(0xffd9bd, 0.35);
  fill.position.set(6, 2.5, 9);
  fill.target.position.set(0, 0, 0);
  scene.add(fill, fill.target);

  // Contre-jour corail (haut droite, derrière)
  const rimCoral = new THREE.DirectionalLight(0xff7c58, 1.3);
  rimCoral.position.set(6, 5, -6.5);
  rimCoral.target.position.set(0, 0.2, 0);
  scene.add(rimCoral, rimCoral.target);

  // Contre-jour menthe très discret (bas gauche, derrière)
  const rimMint = new THREE.DirectionalLight(0x22c7a9, 0.6);
  rimMint.position.set(-6, -4, -5.5);
  rimMint.target.position.set(0, -0.4, 0);
  scene.add(rimMint, rimMint.target);

  // Lampe du plafond
  const lampLight = new THREE.PointLight(0xffb45a, 3.8, 6.5, 2);
  lampLight.position.set(0, 1.8, 0.34);
  scene.add(lampLight);

  // Appliques
  for (const sx of [-1, 1]) {
    const s = new THREE.PointLight(0xffb963, 0.85, 2.6, 2);
    s.position.set(sx * 1.275, 0.5, -0.55);
    scene.add(s);
  }

  // Rendu (plusieurs passes pour stabiliser les ombres)
  function render() {
    renderer.render(scene, camera);
  }
  render();
  render();

  return { renderer, scene, camera, root, render };
}

export default buildCabineRetro;
