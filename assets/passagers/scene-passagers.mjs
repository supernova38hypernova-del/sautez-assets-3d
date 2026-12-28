// SAUTEZ ! Ascenseur 13 — passagers : scène Three.js, cadrage automatique et rendu
// Un PNG RGBA 160x210 (alpha 0) par passager, rendu supersamplé x2 puis réduit par le navigateur.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { C, V } from './lib-passagers.mjs';
import { buildMamie } from './perso-mamie.mjs';
import { buildPresse } from './perso-presse.mjs';
import { buildChien } from './perso-chien.mjs';
import { buildAdo } from './perso-ado.mjs';

export const OUT_W = 160, OUT_H = 210;
export const SS = 2;            // suréchantillonnage : buffer 320x420 → affiché 160x210
const FIT_MARGIN = 11;          // marge visée par le cadrage auto (px), >= 8 px exigés

const BUILDERS = { mamie: buildMamie, presse: buildPresse, chien: buildChien, ado: buildAdo };
export const PASSAGERS = Object.keys(BUILDERS);

// Tache d'ombre de contact douce (dégradé radial)
let blobTex = null;
function getBlobTexture() {
  if (blobTex) return blobTex;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const ctx = cv.getContext('2d');
  const gr = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.3, 'rgba(255,255,255,0.72)');
  gr.addColorStop(0.6, 'rgba(255,255,255,0.3)');
  gr.addColorStop(0.85, 'rgba(255,255,255,0.07)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 128, 128);
  blobTex = new THREE.CanvasTexture(cv);
  return blobTex;
}

function buildLights(scene) {
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x4a4666, 0.8));

  // clé chaude, haut-gauche de l'image
  const key = new THREE.DirectionalLight(0xffe2ba, 2.55);
  key.position.set(-3.0, 4.4, 3.0);
  key.target.position.set(0, 0.8, 0);
  scene.add(key, key.target);

  // contre-jour menthe (arrière-droite) et petit rappel corail (arrière-gauche)
  const rim = new THREE.DirectionalLight(0x7ff0dc, 1.45);
  rim.position.set(2.8, 2.3, -3.4);
  scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0xff8a5c, 0.55);
  rim2.position.set(-2.6, 1.0, -2.8);
  scene.add(rim2);

  // fill froid léger côté caméra
  const fill = new THREE.DirectionalLight(0xc4caff, 0.5);
  fill.position.set(3.0, 0.9, 3.4);
  scene.add(fill);
}

// Cadre la caméra pour que la boîte englobante du personnage tienne dans OUT_W x OUT_H avec FIT_MARGIN px
function fitCamera(camera, box, az, el) {
  const target = box.getCenter(V());
  const size = box.getSize(V());
  const corners = [];
  for (const x of [box.min.x, box.max.x])
    for (const y of [box.min.y, box.max.y])
      for (const z of [box.min.z, box.max.z]) corners.push(V(x, y, z));
  const dir = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  let dist = size.length() * 1.5;
  const fx = 1 - (2 * FIT_MARGIN) / OUT_W;
  const fy = 1 - (2 * FIT_MARGIN) / OUT_H;
  const right = V(), up = V(), p = V();
  for (let i = 0; i < 16; i++) {
    camera.position.copy(target).addScaledVector(dir, dist);
    camera.lookAt(target);
    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const c of corners) {
      p.copy(c).project(camera);
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    }
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist;
    const halfW = halfH * camera.aspect;
    right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    target.addScaledVector(right, cx * halfW).addScaledVector(up, cy * halfH);
    dist *= Math.max((maxX - minX) / 2 / fx, (maxY - minY) / 2 / fy);
  }
  camera.position.copy(target).addScaledVector(dir, dist);
  camera.lookAt(target);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();
}

export function renderPassager(name) {
  const build = BUILDERS[name];
  if (!build) throw new Error(`Passager inconnu : ${name}`);
  const stage = document.getElementById('stage');
  stage.innerHTML = '';

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(OUT_W * SS, OUT_H * SS, false);
  renderer.domElement.style.width = `${OUT_W}px`;
  renderer.domElement.style.height = `${OUT_H}px`;
  renderer.domElement.style.display = 'block';
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;

  const pivot = new THREE.Group();
  scene.add(pivot);
  const cfg = build(pivot);
  pivot.updateMatrixWorld(true);

  buildLights(scene);

  // ombre douce au sol : taches de contact dégradées (aucun décor, alpha 0 autour)
  const shadows = cfg.shadows || [cfg.shadow || { x: 0, z: 0, rx: 0.5, rz: 0.34, op: 0.6 }];
  const blobMat = (op) => new THREE.MeshBasicMaterial({ map: getBlobTexture(), color: C.ink, transparent: true, opacity: op, depthWrite: false });
  shadows.forEach((sh, i) => {
    for (const [k, op] of [[1, (sh.op ?? 0.6) * 0.55], [0.66, (sh.op ?? 0.6) * 0.6]]) {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blobMat(op));
      b.rotation.set(-Math.PI / 2, 0, sh.rot ?? 0);
      b.position.set(sh.x, -0.003 + i * 0.0004, sh.z);
      b.scale.set(sh.rx * k, sh.rz * k, 1);
      b.renderOrder = -1;
      scene.add(b);
    }
  });

  // caméra trois-quarts face, légère plongée
  const camera = new THREE.PerspectiveCamera(cfg.fov || 26, OUT_W / OUT_H, 0.1, 40);
  const box = new THREE.Box3().setFromObject(pivot);
  // le cadrage tient compte de l'empreinte des ombres au sol
  for (const sh of shadows) {
    box.expandByPoint(V(sh.x - sh.rx * 0.8, 0, sh.z - sh.rz * 0.8));
    box.expandByPoint(V(sh.x + sh.rx * 0.8, 0, sh.z + sh.rz * 0.8));
  }
  fitCamera(camera, box, cfg.az ?? 0.5, cfg.el ?? 0.22);
  scene.add(camera);

  renderer.render(scene, camera);
  window.__info = {
    box: { min: box.min.toArray(), max: box.max.toArray() },
    camera: camera.position.toArray(),
  };
  return true;
}
