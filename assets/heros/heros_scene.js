// SAUTEZ ! Ascenseur 13 — LE HEROS : SCENE, LUMIERES, CAMERA, CADRAGE AUTOMATIQUE.
// Le modèle (createHero) et les réglages (VIEW, PALETTE) sont dans heros_groom.js.
// Rendu PNG : render_heros.mjs (Chromium headless + Playwright). boot() est appelé par la page de rendu.

import * as THREE from 'three';
import { createHero, VIEW, PALETTE, POSE_NAMES, V3 } from './heros_groom.js';

export { createHero, VIEW, PALETTE, POSE_NAMES };

// ---------------------------------------------------------------------------
// Scène, lumières, caméra, cadrage
// ---------------------------------------------------------------------------
export function boot(container) {
  const W = VIEW.width;
  const H = VIEW.height;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(VIEW.pixelRatio);
  renderer.setSize(W, H);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = null;

  // --- lumières ---
  // (pas de PMREM : l'environnement de pièce est trop lumineux et délave la palette ;
  //  la lumière vient uniquement des lampes directes ci-dessous, ce qui garde les teintes justes)
  // ciel chaud / rebond encre
  const hemi = new THREE.HemisphereLight(0xfff0d8, 0x474270, 0.88);
  scene.add(hemi);

  // lumière principale chaude, haut-gauche, avec ombres douces
  const key = new THREE.DirectionalLight(0xfff1de, 4.0);
  key.position.set(-3.3, 5.4, 5.0);
  key.target.position.set(0, 1.35, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -1.9;
  key.shadow.camera.right = 1.9;
  key.shadow.camera.top = 2.2;
  key.shadow.camera.bottom = -1.8;
  key.shadow.camera.near = 1.0;
  key.shadow.camera.far = 16;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 4;
  scene.add(key);
  scene.add(key.target);

  // contre-jour menthe (arrière-droit)
  const rimMint = new THREE.DirectionalLight(0x62eed7, 1.9);
  rimMint.position.set(4.0, 3.4, -3.9);
  rimMint.target.position.set(0, 1.4, 0);
  scene.add(rimMint, rimMint.target);

  // petit contre-jour corail (arrière-gauche)
  const rimCoral = new THREE.DirectionalLight(0xff7f5a, 0.8);
  rimCoral.position.set(-4.2, 2.4, -3.6);
  rimCoral.target.position.set(0, 1.4, 0);
  scene.add(rimCoral, rimCoral.target);

  // débouchage doux côté droit
  const fill = new THREE.DirectionalLight(0xffd9c4, 0.40);
  fill.position.set(4.0, 2.0, 4.0);
  fill.target.position.set(0, 1.3, 0);
  scene.add(fill, fill.target);

  // --- héros ---
  const hero = createHero();
  scene.add(hero.root);

  // --- caméra ---
  const camera = new THREE.PerspectiveCamera(VIEW.fov, W / H, 0.5, 60);
  const az = THREE.MathUtils.degToRad(VIEW.azimuthDeg);
  const el = THREE.MathUtils.degToRad(VIEW.elevationDeg);
  const viewDir = V3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();

  // boîte englobante exacte (sommets réels) d'une pose
  function poseBox(name) {
    hero.setPose(name);
    hero.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(hero.root, true);
    const center = box.getCenter(new THREE.Vector3());
    const corners = [];
    for (const x of [box.min.x, box.max.x])
      for (const y of [box.min.y, box.max.y])
        for (const z of [box.min.z, box.max.z]) corners.push(V3(x, y, z));
    return { center, corners };
  }

  // cadrage commun : même échelle pour les 3 poses, chacune centrée sur sa boîte
  let sharedDistance = null;
  function fitAll() {
    const boxes = {};
    for (const n of POSE_NAMES) boxes[n] = poseBox(n);
    const halfW = W / 2 - VIEW.marginPx;
    const halfH = H / 2 - VIEW.marginPx;

    function worstRatio(d) {
      let worst = 0;
      for (const n of POSE_NAMES) {
        const { center, corners } = boxes[n];
        camera.position.copy(center).addScaledVector(viewDir, d);
        camera.lookAt(center);
        camera.updateMatrixWorld(true);
        camera.updateProjectionMatrix();
        for (const p of corners) {
          const v = p.clone().project(camera);
          // projection exacte en pixels de l'image finale
          const dxPx = Math.abs(v.x) * (W / 2);
          const dyPx = Math.abs(v.y) * (H / 2);
          worst = Math.max(worst, dxPx / halfW, dyPx / halfH);
        }
      }
      return worst;
    }

    let d = 9;
    for (let i = 0; i < 14; i++) {
      const r = worstRatio(d);
      d *= r / 0.985;
    }
    sharedDistance = d;
    return { distance: d, boxes };
  }

  function renderPose(name) {
    if (sharedDistance == null) fitAll();
    hero.setPose(name);
    const box = new THREE.Box3().setFromObject(hero.root, true);
    const center = box.getCenter(new THREE.Vector3());
    camera.position.copy(center).addScaledVector(viewDir, sharedDistance);
    camera.lookAt(center);
    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    // mesure de la marge réelle en pixels (image finale)
    const size = new THREE.Vector2();
    renderer.getSize(size);
    let minX = W, maxX = 0, minY = H, maxY = 0;
    for (const x of [box.min.x, box.max.x])
      for (const y of [box.min.y, box.max.y])
        for (const z of [box.min.z, box.max.z]) {
          const v = V3(x, y, z).project(camera);
          const px = (v.x + 1) * 0.5 * W;
          const py = (1 - v.y) * 0.5 * H;
          minX = Math.min(minX, px); maxX = Math.max(maxX, px);
          minY = Math.min(minY, py); maxY = Math.max(maxY, py);
        }
    return {
      pose: name,
      distance: sharedDistance,
      margins: { left: +minX.toFixed(1), right: +(W - maxX).toFixed(1), top: +minY.toFixed(1), bottom: +(H - maxY).toFixed(1) },
    };
  }

  return { renderer, scene, camera, hero, fitAll, renderPose, poses: POSE_NAMES };
}
