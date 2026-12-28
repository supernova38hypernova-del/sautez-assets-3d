// SAUTEZ ! Ascenseur 13 — Cabine Cristal (cabine premium déblocable)
// Modèle 3D Three.js : verre et cristal translucides, structure chromée fine,
// liserés corail et menthe, sol en verre dépoli, boutons lumineux, cadran « 13 ».
// Rendu de face en légère plongée ; exécuté dans Chromium headless par render.mjs.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import {
  frameGeometry,
  makeIcePanelTexture,
  makeBackWallTexture,
  makeFloorTexture,
  makeDialTexture,
  makeButtonTexture,
  makePlaqueTexture,
  makeDoorSheenTexture,
  roundedShapeGeometry,
} from './cristal-textures.js';

export const SIZE = { width: 600, height: 840 };

const C = {
  ink: 0x1b1a2e,
  cream: 0xfff3dc,
  coral: 0xff5a36,
  yellow: 0xffc53d,
  mint: 0x22c7a9,
  chrome: 0xe3edf6,
  chromeLight: 0xffffff,
  chromeDark: 0x9cb0c4,
  ice: 0xbfe9f8,
  iceDeep: 0x4f9fc4,
  cold: 0xd8f1ff,
};

// ---------------------------------------------------------------------------
// Construction de la cabine
// ---------------------------------------------------------------------------

export async function buildCabineCristal({ width = SIZE.width, height = SIZE.height } = {}) {
  // Les polices doivent être prêtes avant de peindre les textures.
  try {
    await Promise.all([
      document.fonts.load('400 248px "Abril Fatface"'),
      document.fonts.load('400 148px "Abril Fatface"'),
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

  // Environnement pour les reflets du chrome et du cristal.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.8;

  const camera = new THREE.PerspectiveCamera(26, width / height, 0.1, 80);

  // -------------------------------------------------------------------------
  // Matériaux
  // -------------------------------------------------------------------------
  const M = {
    chrome: new THREE.MeshStandardMaterial({ color: C.chrome, metalness: 1.0, roughness: 0.13, envMapIntensity: 1.15 }),
    chromeLight: new THREE.MeshStandardMaterial({ color: C.chromeLight, metalness: 0.92, roughness: 0.08, envMapIntensity: 1.25 }),
    chromeDark: new THREE.MeshStandardMaterial({ color: C.chromeDark, metalness: 0.95, roughness: 0.26, envMapIntensity: 1.0 }),
    icePanelL: new THREE.MeshPhysicalMaterial({
      map: makeIcePanelTexture({ seed: 3, anisotropy: aniso }),
      roughness: 0.16, metalness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.06,
      envMapIntensity: 1.0, emissive: 0x2f9cc4, emissiveIntensity: 0.14,
    }),
    icePanelR: new THREE.MeshPhysicalMaterial({
      map: makeIcePanelTexture({ seed: 9, anisotropy: aniso }),
      roughness: 0.16, metalness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.06,
      envMapIntensity: 1.0, emissive: 0x2f9cc4, emissiveIntensity: 0.14,
    }),
    iceLintel: new THREE.MeshPhysicalMaterial({
      map: makeIcePanelTexture({ horizontal: true, seed: 17, anisotropy: aniso }),
      roughness: 0.16, metalness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.06,
      envMapIntensity: 1.0, emissive: 0x2f9cc4, emissiveIntensity: 0.14,
    }),
    iceWall: new THREE.MeshPhysicalMaterial({
      color: 0xb9e6f6, roughness: 0.34, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.18,
      envMapIntensity: 0.7, emissive: 0x2a86ad, emissiveIntensity: 0.2,
    }),
    crystal: new THREE.MeshPhysicalMaterial({
      color: 0xe8faff, roughness: 0.02, metalness: 0.0, transparent: true, opacity: 0.8,
      clearcoat: 1.0, clearcoatRoughness: 0.02, envMapIntensity: 2.6, reflectivity: 0.95,
      flatShading: true, depthWrite: false, emissive: 0x9adcf3, emissiveIntensity: 0.62,
    }),
    crystalOpaque: new THREE.MeshPhysicalMaterial({
      color: 0xd9f4fd, roughness: 0.05, metalness: 0.1, clearcoat: 1.0, clearcoatRoughness: 0.03,
      envMapIntensity: 1.8, flatShading: true, emissive: 0x69c6e6, emissiveIntensity: 0.22,
    }),
    glassDoor: new THREE.MeshPhysicalMaterial({
      color: C.ice, roughness: 0.04, metalness: 0.0, transparent: true, opacity: 0.34,
      clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 1.2, depthWrite: false,
      side: THREE.DoubleSide,
    }),
    doorSheenL: new THREE.MeshBasicMaterial({ map: makeDoorSheenTexture(), transparent: true, depthWrite: false, toneMapped: false, opacity: 0.9 }),
    doorSheenR: new THREE.MeshBasicMaterial({ map: makeDoorSheenTexture(), transparent: true, depthWrite: false, toneMapped: false, opacity: 0.9 }),
    base: new THREE.MeshPhysicalMaterial({ color: 0x22324f, roughness: 0.34, metalness: 0.25, clearcoat: 0.7, clearcoatRoughness: 0.2, envMapIntensity: 0.7 }),
    inkGlass: new THREE.MeshPhysicalMaterial({ color: 0x15233c, roughness: 0.16, metalness: 0.2, clearcoat: 1.0, clearcoatRoughness: 0.1, envMapIntensity: 0.9 }),
    backWall: new THREE.MeshStandardMaterial({
      map: makeBackWallTexture(aniso), roughness: 0.3, metalness: 0.05, envMapIntensity: 0.5,
      emissive: 0xffffff, emissiveMap: makeBackWallTexture(aniso), emissiveIntensity: 0.32,
    }),
    floor: new THREE.MeshPhysicalMaterial({
      map: makeFloorTexture(aniso), roughness: 0.38, metalness: 0.05, clearcoat: 0.8, clearcoatRoughness: 0.22,
      envMapIntensity: 0.7, emissive: 0xffffff, emissiveMap: makeFloorTexture(aniso), emissiveIntensity: 0.22,
    }),
    ceiling: new THREE.MeshPhysicalMaterial({ color: 0xe2f4fc, roughness: 0.3, metalness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.2, envMapIntensity: 0.7, emissive: 0x9edbf3, emissiveIntensity: 0.25 }),
    coldLight: new THREE.MeshStandardMaterial({ color: 0xf4fcff, emissive: C.cold, emissiveIntensity: 1.5, roughness: 0.4, toneMapped: false }),
    coral: new THREE.MeshPhysicalMaterial({ color: C.coral, roughness: 0.28, metalness: 0.1, clearcoat: 1.0, clearcoatRoughness: 0.12, envMapIntensity: 0.9 }),
    coralGlow: new THREE.MeshStandardMaterial({ color: 0xff6a49, emissive: C.coral, emissiveIntensity: 0.75, roughness: 0.35, metalness: 0.1, toneMapped: false }),
    mintGlow: new THREE.MeshStandardMaterial({ color: 0x4fe0c4, emissive: C.mint, emissiveIntensity: 0.75, roughness: 0.35, metalness: 0.1, toneMapped: false }),
    gemCoral: new THREE.MeshPhysicalMaterial({ color: C.coral, roughness: 0.08, metalness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.4, flatShading: true, emissive: 0xb32a10, emissiveIntensity: 0.35 }),
    gemMint: new THREE.MeshPhysicalMaterial({ color: C.mint, roughness: 0.08, metalness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.4, flatShading: true, emissive: 0x0e7a66, emissiveIntensity: 0.35 }),
    yellow: new THREE.MeshPhysicalMaterial({ color: C.yellow, roughness: 0.25, metalness: 0.1, clearcoat: 1.0, clearcoatRoughness: 0.1, envMapIntensity: 0.9 }),
    pendant: new THREE.MeshPhysicalMaterial({ color: 0xf4fdff, roughness: 0.03, metalness: 0.15, clearcoat: 1.0, envMapIntensity: 1.8, emissive: 0xb6e6fa, emissiveIntensity: 0.75, flatShading: true }),
  };

  const root = new THREE.Group();
  root.name = 'CabineCristal';
  scene.add(root);

  function addBox(parent, size, pos, radius, material, { rotation, shadows = true, name, renderOrder } = {}) {
    const [w, h, d] = size;
    const r = Math.max(0.002, Math.min(radius, Math.min(w, h, d) * 0.48));
    const geo = new RoundedBoxGeometry(w, h, d, 4, r);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(...pos);
    if (rotation) mesh.rotation.set(...rotation);
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    if (name) mesh.name = name;
    if (renderOrder !== undefined) mesh.renderOrder = renderOrder;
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
    if (opts.name) mesh.name = opts.name;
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
    if (opts.name) mesh.name = opts.name;
    if (opts.renderOrder !== undefined) mesh.renderOrder = opts.renderOrder;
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

  function addGem(parent, radius, pos, material, scale = [1, 1, 1], opts = {}) {
    const geo = new THREE.OctahedronGeometry(radius, 0);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    if (opts.rotation) mesh.rotation.set(...opts.rotation);
    mesh.castShadow = opts.castShadow ?? true;
    mesh.receiveShadow = opts.receiveShadow ?? true;
    if (opts.renderOrder !== undefined) mesh.renderOrder = opts.renderOrder;
    if (opts.name) mesh.name = opts.name;
    parent.add(mesh);
    return mesh;
  }

  // -------------------------------------------------------------------------
  // Constantes de structure (mêmes proportions que la cabine rétro)
  // -------------------------------------------------------------------------
  const IN_HW = 1.62;
  const OPEN_W = IN_HW * 2;
  const PIL_W = 0.64;
  const OUT_HW = IN_HW + PIL_W; // 2.26
  const OUT_W = OUT_HW * 2; // 4.52

  // =========================================================================
  // 1. SOCLE
  // =========================================================================
  addBox(root, [4.64, 0.4, 1.96], [0, -2.9, 0.14], 0.15, M.base, { name: 'socle' });
  addBox(root, [4.68, 0.075, 0.2], [0, -2.72, 1.035], 0.036, M.chrome, { name: 'socle-chrome' });
  // Pieds chromés
  for (const sx of [-1, 1]) {
    addBox(root, [0.52, 0.16, 0.74], [sx * 1.86, -3.15, 0.44], 0.07, M.chromeDark, { name: 'pied' });
    addBox(root, [0.58, 0.05, 0.8], [sx * 1.86, -3.1, 0.44], 0.024, M.chrome, { name: 'pied-chrome' });
  }
  // Liserés lumineux corail (gauche) et menthe (droite) sur le socle
  addBox(root, [0.86, 0.045, 0.05], [-1.32, -2.94, 1.135], 0.02, M.coralGlow, { name: 'socle-liseré-corail', shadows: false });
  addBox(root, [0.86, 0.045, 0.05], [1.32, -2.94, 1.135], 0.02, M.mintGlow, { name: 'socle-liseré-menthe', shadows: false });

  // Plaque nominative
  addBox(root, [1.72, 0.3, 0.075], [0, -2.9, 1.135], 0.065, M.chrome, { name: 'plaque-support' });
  const plaqueMat = new THREE.MeshStandardMaterial({ map: makePlaqueTexture(), roughness: 0.32, metalness: 0.25, envMapIntensity: 0.7, emissive: 0xffffff, emissiveMap: makePlaqueTexture(), emissiveIntensity: 0.25 });
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.19), plaqueMat);
  plaque.position.set(0, -2.9, 1.176);
  plaque.receiveShadow = true;
  plaque.name = 'plaque';
  root.add(plaque);
  for (const sx of [-1, 1]) {
    addSphere(root, 0.033, [sx * 0.79, -2.9, 1.172], M.chromeLight, [1, 1, 0.55], { widthSegments: 16, heightSegments: 10 });
  }

  // Seuil chromé
  addBox(root, [3.3, 0.11, 0.78], [0, -2.565, 0.56], 0.045, M.chrome, { name: 'seuil' });

  // =========================================================================
  // 2. PILASTRES EN VERRE GLACÉ ET CHROME FIN
  // =========================================================================
  for (const sx of [-1, 1]) {
    const px = sx * (IN_HW + PIL_W / 2); // 1.94
    // Panneau de verre glacé
    addBox(root, [0.5, 4.6, 0.3], [px, -0.32, 0.56], 0.1, sx < 0 ? M.icePanelL : M.icePanelR, { name: sx < 0 ? 'pilastre-verre-gauche' : 'pilastre-verre-droit' });
    // Montants chromés fins (extérieur et baie)
    addBox(root, [0.115, 4.94, 0.56], [sx * (OUT_HW - 0.06), -0.3, 0.56], 0.05, M.chrome, { name: 'montant-exterieur' });
    addBox(root, [0.1, 4.94, 0.56], [sx * (IN_HW + 0.05), -0.3, 0.56], 0.046, M.chrome, { name: 'montant-baie' });
    // Colliers chromés haut et bas
    addBox(root, [0.68, 0.15, 0.64], [px, -2.66, 0.56], 0.07, M.chrome, { name: 'collier-bas' });
    addBox(root, [0.68, 0.13, 0.64], [px, 1.99, 0.56], 0.06, M.chrome, { name: 'collier-haut' });
    addBox(root, [0.62, 0.03, 0.6], [px, -2.56, 0.56], 0.014, M.chromeLight, { name: 'filet-bas', shadows: false });

    // Liseré lumineux : corail à gauche, menthe à droite
    addBox(root, [0.05, 3.55, 0.045], [px + sx * 0.17, -0.3, 0.72], 0.02, sx < 0 ? M.coralGlow : M.mintGlow, { name: 'liseré-pilastre', shadows: false });
    for (const yy of [1.42, -2.02]) {
      addSphere(root, 0.055, [px + sx * 0.17, yy, 0.72], sx < 0 ? M.coral : M.mint, [1, 1, 0.7], { widthSegments: 20, heightSegments: 12 });
    }
    // Cabochons de cristal sur le montant extérieur
    for (const yy of [1.12, -0.32, -1.76]) {
      addSphere(root, 0.05, [sx * (OUT_HW - 0.06), yy, 0.845], M.chromeLight, [1, 1, 0.55], { widthSegments: 18, heightSegments: 12 });
    }

    if (sx < 0) {
      // Panneau de verre clair sur le pilastre gauche : gemmes menthe
      addBox(root, [0.22, 3.4, 0.035], [px - 0.02, -0.3, 0.725], 0.05, M.inkGlass, { name: 'vitrail-fond' });
      for (const yy of [1.02, -0.3, -1.62]) {
        addGem(root, 0.1, [px - 0.02, yy, 0.765], M.gemMint, [1, 1.15, 0.5], { name: 'gemme-menthe' });
      }
      const gframe = new THREE.Mesh(frameGeometry(0.27, 3.45, 0.2, 3.38, 0.06, 0.045, 0.035, 0.012), M.chromeLight);
      gframe.position.set(px - 0.02, -0.3, 0.75);
      gframe.castShadow = gframe.receiveShadow = true;
      root.add(gframe);
    }
  }

  // =========================================================================
  // 3. BANDEAU, CADRAN « 13 » EN CRISTAL ET COURONNEMENT
  // =========================================================================
  addBox(root, [OUT_W, 1.06, 0.82], [0, 2.62, 0.56], 0.15, M.iceLintel, { name: 'bandeau' });
  // Rails chromés du bandeau
  addBox(root, [4.3, 0.055, 0.07], [0, 2.17, 0.98], 0.024, M.chrome, { name: 'bandeau-rail-bas' });
  addBox(root, [4.3, 0.055, 0.07], [0, 3.07, 0.98], 0.024, M.chrome, { name: 'bandeau-rail-haut' });
  // Liserés corail et menthe du bandeau
  addBox(root, [1.5, 0.05, 0.05], [-1.35, 2.25, 0.995], 0.02, M.coralGlow, { name: 'bandeau-liseré-corail', shadows: false });
  addBox(root, [1.5, 0.05, 0.05], [1.35, 2.25, 0.995], 0.02, M.mintGlow, { name: 'bandeau-liseré-menthe', shadows: false });

  // Cadran
  const dialMat = new THREE.MeshStandardMaterial({ map: makeDialTexture(), roughness: 0.18, metalness: 0.2, envMapIntensity: 0.9, emissive: 0xffffff, emissiveMap: makeDialTexture(), emissiveIntensity: 0.35 });
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.355, 64), dialMat);
  dial.position.set(0, 2.655, 1.0);
  dial.receiveShadow = true;
  dial.name = 'cadran';
  root.add(dial);
  addTorus(root, 0.362, 0.046, [0, 2.655, 1.008], M.chrome, { radialSegments: 20, tubularSegments: 72, name: 'cadran-anneau' });
  addTorus(root, 0.318, 0.012, [0, 2.655, 1.022], M.chromeLight, { radialSegments: 12, tubularSegments: 64, castShadow: false });
  // Vis du cadran
  for (const [ax, ay] of [
    [-0.4, 0.31],
    [0.4, 0.31],
    [-0.4, -0.31],
    [0.4, -0.31],
  ]) {
    addSphere(root, 0.034, [ax, 2.66 + ay, 0.995], M.chromeDark, [1, 1, 0.6], { widthSegments: 16, heightSegments: 10 });
  }

  // Gemmes et cabochons de part et d'autre du cadran
  for (const sx of [-1, 1]) {
    // Gemme menthe dans un anneau chromé
    addTorus(root, 0.105, 0.022, [sx * 1.18, 2.66, 0.995], M.chrome, { radialSegments: 14, tubularSegments: 40 });
    addGem(root, 0.085, [sx * 1.18, 2.66, 1.0], sx < 0 ? M.gemMint : M.gemCoral, [1, 1, 0.5], { name: 'gemme-bandeau' });
    // Gemme corail plus petite
    addTorus(root, 0.07, 0.018, [sx * 1.55, 2.66, 0.995], M.chrome, { radialSegments: 12, tubularSegments: 36 });
    addGem(root, 0.056, [sx * 1.55, 2.66, 1.0], sx < 0 ? M.gemCoral : M.gemMint, [1, 1, 0.5]);
    // Cabochon chromé
    addSphere(root, 0.05, [sx * 1.86, 2.66, 0.99], M.chromeLight, [1, 1, 0.55], { widthSegments: 20, heightSegments: 12 });
    // Éclats de cristal peints en relief sur le bandeau
    addGem(root, 0.06, [sx * 0.78, 2.98, 0.99], M.crystalOpaque, [1, 1, 0.45], { name: 'eclat-bandeau', castShadow: false });
    addGem(root, 0.045, [sx * 0.9, 2.34, 0.99], M.crystalOpaque, [1, 1, 0.45], { castShadow: false });
  }

  // Chapeau chromé
  addBox(root, [4.68, 0.14, 0.98], [0, 3.22, 0.54], 0.065, M.chrome, { name: 'chapeau' });
  addBox(root, [4.54, 0.035, 0.06], [0, 3.185, 1.0], 0.015, M.chromeLight, { name: 'chapeau-filet', shadows: false });
  // Boules chromées aux angles
  for (const sx of [-1, 1]) {
    addCylinder(root, 0.07, 0.06, [sx * 2.02, 3.31, 0.54], M.chromeDark, 'y', { segments: 24 });
    addSphere(root, 0.092, [sx * 2.02, 3.4, 0.54], M.chrome, [1, 1.04, 1], { name: 'boule-chrome' });
  }

  // Couronne de cristal taillé
  const crown = new THREE.Group();
  crown.name = 'couronne-cristal';
  root.add(crown);
  addBox(crown, [1.62, 0.1, 0.5], [0, 3.33, 0.6], 0.045, M.chrome, { name: 'couronne-socle' });
  addBox(crown, [1.3, 0.035, 0.4], [0, 3.385, 0.6], 0.015, M.chromeLight, { shadows: false });
  // Grand cristal central (facetté, translucide)
  addGem(crown, 0.42, [0, 3.68, 0.6], M.crystal, [0.72, 1.14, 0.62], { name: 'cristal-central', renderOrder: 3 });
  // Cristaux secondaires
  for (const sx of [-1, 1]) {
    addGem(crown, 0.24, [sx * 0.5, 3.53, 0.6], M.crystalOpaque, [0.62, 1.02, 0.55], { name: 'cristal-secondaire' });
    addGem(crown, 0.115, [sx * 0.8, 3.44, 0.62], sx < 0 ? M.gemMint : M.gemCoral, [0.8, 1.15, 0.6], { name: 'gemme-couronne' });
  }
  // Petites pointes chromées
  for (const sx of [-1, 1]) {
    addCylinder(crown, 0.022, 0.2, [sx * 0.64, 3.48, 0.6], M.chrome, 'y', { segments: 14 });
    addSphere(crown, 0.04, [sx * 0.64, 3.6, 0.6], M.chromeLight, [1, 1, 1], { widthSegments: 16, heightSegments: 10 });
  }

  // =========================================================================
  // 4. INTÉRIEUR : PAROI DE VERRE GLACÉ, SOL DÉPOLI, PLAFOND FROID
  // =========================================================================
  // Paroi du fond
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(OPEN_W + 0.16, 4.74), M.backWall);
  backWall.position.set(0, -0.18, -1.12);
  backWall.receiveShadow = true;
  backWall.name = 'paroi-fond';
  root.add(backWall);
  // Nervures chromées du fond
  for (const nx of [-1.08, 0, 1.08]) {
    addBox(root, [0.055, 4.6, 0.07], [nx, -0.18, -1.07], 0.022, M.chrome, { name: 'nervure-fond' });
  }
  // Rampe chromée sur la paroi du fond
  const railY = -1.0;
  const railZ = -0.74;
  addCylinder(root, 0.055, 2.72, [0, railY, railZ], M.chromeLight, 'x', { segments: 28, name: 'rampe-fond' });
  for (const sx of [-1, 1]) {
    addSphere(root, 0.07, [sx * 1.36, railY, railZ], M.chrome, [1, 1, 1], { widthSegments: 24, heightSegments: 16 });
    addCylinder(root, 0.03, 0.3, [sx * 0.92, railY, -0.9], M.chrome, 'z', { segments: 18 });
    addCylinder(root, 0.08, 0.04, [sx * 0.92, railY, -1.06], M.chrome, 'z', { segments: 24 });
  }
  // Rampes latérales
  for (const sx of [-1, 1]) {
    addCylinder(root, 0.046, 1.0, [sx * (IN_HW - 0.075), railY, -0.12], M.chromeLight, 'z', { segments: 24, name: 'rampe-laterale' });
    for (const zz of [-0.48, 0.24]) {
      addCylinder(root, 0.026, 0.11, [sx * (IN_HW - 0.02), railY, zz], M.chrome, 'x', { segments: 16 });
      addCylinder(root, 0.07, 0.03, [sx * (IN_HW - 0.01), railY, zz], M.chrome, 'x', { segments: 20 });
    }
  }

  // Parois latérales intérieures
  for (const sx of [-1, 1]) {
    addBox(root, [0.12, 4.74, 1.95], [sx * (IN_HW + 0.05), -0.18, -0.14], 0.05, M.iceWall, { name: 'paroi-laterale' });
    for (const zz of [-0.74, 0.16]) {
      addBox(root, [0.05, 4.4, 0.09], [sx * (IN_HW - 0.02), -0.2, zz], 0.022, M.chrome, { name: 'paroi-nervure' });
    }
  }

  // Sol en verre dépoli
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(OPEN_W - 0.02, 2.3), M.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -2.505, -0.34);
  floor.receiveShadow = true;
  floor.name = 'sol-verre-depoli';
  root.add(floor);
  // Liseré lumineux au bord du sol (menthe à gauche, corail à droite)
  addBox(root, [1.1, 0.035, 0.05], [-0.95, -2.47, 0.77], 0.016, M.mintGlow, { name: 'sol-liseré-menthe', shadows: false });
  addBox(root, [1.1, 0.035, 0.05], [0.95, -2.47, 0.77], 0.016, M.coralGlow, { name: 'sol-liseré-corail', shadows: false });

  // Plafond
  addBox(root, [OPEN_W + 0.04, 0.12, 1.95], [0, 2.4, -0.14], 0.045, M.ceiling, { name: 'plafond' });
  // Dalle lumineuse froide
  addBox(root, [1.9, 0.05, 0.82], [0, 2.325, 0.02], 0.022, M.coldLight, { name: 'plafonnier-froid', shadows: false });
  const ceilFrame = new THREE.Mesh(frameGeometry(2.14, 1.0, 1.92, 0.78, 0.1, 0.08, 0.05, 0.015), M.chrome);
  ceilFrame.rotation.x = Math.PI / 2;
  ceilFrame.position.set(0, 2.315, 0.02);
  ceilFrame.castShadow = false;
  ceilFrame.receiveShadow = false;
  ceilFrame.name = 'plafonnier-cadre';
  root.add(ceilFrame);
  // Deux bandeaux lumineux latéraux sous le plafond
  for (const sx of [-1, 1]) {
    addBox(root, [0.08, 0.035, 1.2], [sx * 1.36, 2.325, 0.0], 0.014, M.coldLight, { shadows: false });
  }
  // Pendentif en cristal sous le plafonnier
  addCylinder(root, 0.02, 0.34, [0, 2.13, 0.1], M.chrome, 'y', { segments: 16, name: 'pendentif-tige' });
  addTorus(root, 0.06, 0.02, [0, 1.965, 0.1], M.chrome, { rotation: [Math.PI / 2, 0, 0], radialSegments: 12, tubularSegments: 28 });
  addGem(root, 0.2, [0, 1.8, 0.1], M.pendant, [0.78, 1.26, 0.78], { name: 'pendentif-cristal', rotation: [0, Math.PI / 4, 0] });
  addSphere(root, 0.035, [0, 1.605, 0.1], M.chromeLight, [1, 1.4, 1], { widthSegments: 16, heightSegments: 10 });

  // =========================================================================
  // 5. PORTES COULISSANTES EN VERRE, OUVERTES
  // =========================================================================
  for (const sx of [-1, 1]) {
    const dx = sx * 1.47;
    const z = 0.95;
    // Vantail en verre translucide
    addBox(root, [0.4, 4.5, 0.055], [dx, -0.23, z], 0.03, M.glassDoor, { name: 'porte-verre', shadows: false, renderOrder: 4 });
    // Reflets peints sur le verre
    const sheen = new THREE.Mesh(new THREE.PlaneGeometry(0.385, 4.45), sx < 0 ? M.doorSheenL : M.doorSheenR);
    sheen.position.set(dx, -0.23, z + 0.032);
    sheen.renderOrder = 5;
    sheen.name = 'porte-reflets';
    root.add(sheen);
    // Cadre chromé du vantail
    for (const ex of [-1, 1]) {
      addBox(root, [0.05, 4.58, 0.1], [dx + ex * 0.205, -0.23, z], 0.024, M.chrome, { name: 'porte-montant' });
    }
    addBox(root, [0.42, 0.055, 0.1], [dx, 2.04, z], 0.024, M.chrome, { name: 'porte-traverse-haute' });
    addBox(root, [0.42, 0.055, 0.1], [dx, -2.5, z], 0.024, M.chrome, { name: 'porte-traverse-basse' });
    // Liseré lumineux sur l'arête d'ouverture : corail à gauche, menthe à droite
    addBox(root, [0.035, 4.36, 0.045], [dx - sx * 0.205, -0.23, z + 0.056], 0.014, sx < 0 ? M.coralGlow : M.mintGlow, { name: 'porte-liseré', shadows: false });
    // Poignée chromée verticale
    addCylinder(root, 0.032, 0.72, [dx - sx * 0.125, -0.15, z + 0.13], M.chromeLight, 'y', { segments: 24, name: 'poignee' });
    for (const hy of [0.13, -0.43]) {
      addCylinder(root, 0.025, 0.11, [dx - sx * 0.125, hy, z + 0.07], M.chrome, 'z', { segments: 18 });
    }
    // Éclat de cristal sur le montant extérieur de la porte
    addGem(root, 0.06, [dx + sx * 0.205, 1.55, z + 0.055], M.crystalOpaque, [0.8, 1.2, 0.5], { castShadow: false });
  }
  // Traverse chromée haute de la baie
  addBox(root, [3.26, 0.075, 0.14], [0, 2.085, 0.94], 0.03, M.chrome, { name: 'baie-traverse' });

  // =========================================================================
  // 6. BOUTONS D'ÉTAGE RONDS ET LUMINEUX (panneau sur le pilastre droit)
  // =========================================================================
  const bp = new THREE.Group();
  bp.name = 'boutons-etage';
  const bpX = IN_HW + PIL_W / 2;
  bp.position.set(bpX, -0.4, 0.755);
  root.add(bp);
  addBox(bp, [0.46, 1.42, 0.06], [0, 0, 0], 0.085, M.chrome, { name: 'panneau-boutons' });
  addBox(bp, [0.38, 1.32, 0.03], [0, 0, 0.042], 0.065, M.inkGlass, { name: 'panneau-boutons-fond' });
  const buttonRows = [
    ['7', '13'],
    ['5', '12'],
    ['1', '9'],
  ];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      const label = buttonRows[row][col];
      const active = label === '13';
      const bx = col === 0 ? -0.102 : 0.102;
      const by = 0.41 - row * 0.41;
      const btex = makeButtonTexture(label, { active });
      const bmat = new THREE.MeshStandardMaterial({
        map: btex, roughness: 0.22, metalness: 0.1, envMapIntensity: 0.8,
        emissive: 0xffffff, emissiveMap: btex, emissiveIntensity: active ? 0.85 : 0.5,
      });
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.082, 40), bmat);
      disc.position.set(bx, by, 0.062);
      disc.name = 'bouton';
      bp.add(disc);
      addTorus(bp, 0.084, 0.014, [bx, by, 0.064], active ? M.chromeLight : M.chrome, { radialSegments: 12, tubularSegments: 36, name: 'bouton-bague' });
    }
  }
  // Petit cabochon corail au sommet du panneau
  addGem(bp, 0.05, [0, 0.6, 0.06], M.gemCoral, [1, 1.1, 0.5], { castShadow: false });

  // =========================================================================
  // 7. LUMIÈRES (clé froide, reflets corail et menthe, plafonnier froid)
  // =========================================================================
  const hemi = new THREE.HemisphereLight(0xe4f6ff, 0x1d3c55, 0.85);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xf4fbff, 2.25);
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

  // Remplissage froid côté droit
  const fill = new THREE.DirectionalLight(0xc4ebff, 0.5);
  fill.position.set(6, 2.5, 9);
  fill.target.position.set(0, 0, 0);
  scene.add(fill, fill.target);

  // Contre-jour corail (haut droite, derrière)
  const rimCoral = new THREE.DirectionalLight(0xff7c58, 1.25);
  rimCoral.position.set(6, 5, -6.5);
  rimCoral.target.position.set(0, 0.2, 0);
  scene.add(rimCoral, rimCoral.target);

  // Contre-jour menthe (bas gauche, derrière)
  const rimMint = new THREE.DirectionalLight(0x22c7a9, 0.95);
  rimMint.position.set(-6, -4, -5.5);
  rimMint.target.position.set(0, -0.4, 0);
  scene.add(rimMint, rimMint.target);

  // Plafonnier froid
  const coldLight = new THREE.PointLight(0xcfeaff, 5.0, 7.5, 2);
  coldLight.position.set(0, 1.9, 0.3);
  scene.add(coldLight);

  // Touches colorées pour les reflets du chrome et du cristal
  const coralKiss = new THREE.PointLight(0xff7a55, 1.6, 6, 2);
  coralKiss.position.set(3.4, 0.4, 3.2);
  scene.add(coralKiss);
  const mintKiss = new THREE.PointLight(0x3fdcc0, 1.6, 6, 2);
  mintKiss.position.set(-3.4, -0.6, 3.2);
  scene.add(mintKiss);
  const glint = new THREE.PointLight(0xffffff, 2.2, 8, 2);
  glint.position.set(-2.0, 3.0, 4.2);
  scene.add(glint);

  // =========================================================================
  // 8. CADRAGE AUTOMATIQUE (vue de face, légère plongée, marges ~ 30 px)
  // =========================================================================
  const pad = 10;
  const box = new THREE.Box3().setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());
  const dir = new THREE.Vector3(0, Math.tan(THREE.MathUtils.degToRad(5.3)), 1).normalize();
  const corners = [
    new THREE.Vector3(box.min.x, box.min.y, box.min.z),
    new THREE.Vector3(box.min.x, box.min.y, box.max.z),
    new THREE.Vector3(box.min.x, box.max.y, box.min.z),
    new THREE.Vector3(box.min.x, box.max.y, box.max.z),
    new THREE.Vector3(box.max.x, box.min.y, box.min.z),
    new THREE.Vector3(box.max.x, box.min.y, box.max.z),
    new THREE.Vector3(box.max.x, box.max.y, box.min.z),
    new THREE.Vector3(box.max.x, box.max.y, box.max.z),
  ];
  const limX = 1 - (2 * pad) / width;
  const limY = 1 - (2 * pad) / height;
  function fits(dist) {
    camera.position.copy(center).addScaledVector(dir, dist);
    camera.lookAt(center);
    camera.updateMatrixWorld(true);
    for (const c of corners) {
      const p = c.clone().project(camera);
      if (Math.abs(p.x) > limX || Math.abs(p.y) > limY) return false;
    }
    return true;
  }
  let lo = 4;
  let hi = 80;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (fits(mid)) hi = mid;
    else lo = mid;
  }
  fits(hi);

  // Rendu (plusieurs passes pour stabiliser les ombres)
  function render() {
    renderer.render(scene, camera);
  }
  render();
  render();

  return { renderer, scene, camera, root, render };
}

export default buildCabineCristal;
