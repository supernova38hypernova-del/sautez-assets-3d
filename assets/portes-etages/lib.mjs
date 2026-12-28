// SAUTEZ ! Ascenseur 13 — portes d'étage et indicateur : outils de rendu communs.
// Palette, matériaux, géométries arrondies, lumière commune, cadrage fixe, rendu WebGL alpha.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export { THREE };

// Palette du jeu (README du dépôt)
export const C = {
  ink: 0x1b1a2e,
  cream: 0xfff3dc,
  coral: 0xff5a36,
  yellow: 0xffc53d,
  mint: 0x22c7a9,
  // teintes internes au décor (palier sombre)
  inkDark: 0x121120,
  inkWall: 0x252340,
  inkFloor: 0x2e2b4d,
};

const MATS = new Map();
// Matériau mat / vernis mis en cache
export function M(color, rough = 0.56, extra = {}) {
  const metal = extra.metal ?? 0;
  const cc = extra.clearcoat ?? 0;
  const k = [color, rough, metal, cc, extra.emissive ?? '', extra.ei ?? '', extra.side ?? 0, extra.env ?? 1].join('|');
  if (!MATS.has(k)) {
    const p = {
      color,
      roughness: rough,
      metalness: metal,
      envMapIntensity: extra.env ?? 0.6,
      side: extra.side ?? THREE.FrontSide,
    };
    if (extra.emissive !== undefined) { p.emissive = extra.emissive; p.emissiveIntensity = extra.ei ?? 1; }
    let mat;
    if (cc > 0) mat = new THREE.MeshPhysicalMaterial({ ...p, clearcoat: cc, clearcoatRoughness: 0.35 });
    else mat = new THREE.MeshStandardMaterial(p);
    MATS.set(k, mat);
  }
  return MATS.get(k);
}

// ---------- géométries ----------
const GEO = new Map();
export function rbox(w, h, d, r = 0.06) {
  const rr = Math.max(0.004, Math.min(r, Math.min(w, h, d) * 0.48));
  const k = `rb|${w}|${h}|${d}|${rr}`;
  if (!GEO.has(k)) GEO.set(k, new RoundedBoxGeometry(w, h, d, 4, rr));
  return GEO.get(k);
}
export function cyl(rTop, rBot, h, seg = 32, open = false) {
  const k = `cy|${rTop}|${rBot}|${h}|${seg}|${open}`;
  if (!GEO.has(k)) GEO.set(k, new THREE.CylinderGeometry(rTop, rBot, h, seg, 1, open));
  return GEO.get(k);
}
export function torus(R, t, arc = Math.PI * 2, rseg = 14, tseg = 44) {
  const k = `t|${R}|${t}|${arc}|${rseg}|${tseg}`;
  if (!GEO.has(k)) GEO.set(k, new THREE.TorusGeometry(R, t, rseg, tseg, arc));
  return GEO.get(k);
}
export function sphere(r, w = 24, h = 16) {
  const k = `s|${r}|${w}|${h}`;
  if (!GEO.has(k)) GEO.set(k, new THREE.SphereGeometry(r, w, h));
  return GEO.get(k);
}
export function box(w, h, d) {
  const k = `b|${w}|${h}|${d}`;
  if (!GEO.has(k)) GEO.set(k, new THREE.BoxGeometry(w, h, d));
  return GEO.get(k);
}

// Polygone arrondi : coins adoucis par des courbes de Bézier quadratiques
export function roundedPolyShape(points, r) {
  const s = new THREE.Shape();
  const n = points.length;
  const P = points.map(([x, y]) => new THREE.Vector2(x, y));
  for (let i = 0; i < n; i++) {
    const p = P[i], a = P[(i - 1 + n) % n], b = P[(i + 1) % n];
    const da = a.clone().sub(p), db = b.clone().sub(p);
    const la = da.length(), lb = db.length();
    const d = Math.min(r, la * 0.45, lb * 0.45);
    const p1 = p.clone().addScaledVector(da.normalize(), d);
    const p2 = p.clone().addScaledVector(db.normalize(), d);
    if (i === 0) s.moveTo(p1.x, p1.y);
    else s.lineTo(p1.x, p1.y);
    s.quadraticCurveTo(p.x, p.y, p2.x, p2.y);
  }
  s.closePath();
  return s;
}

// Extrusion centrée sur Z, avec biseau (arrondi des arêtes)
export function extrude(shape, depth, bevel = 0.03, curveSegments = 12) {
  const core = Math.max(0.002, depth - 2 * bevel);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: core,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments,
  });
  g.translate(0, 0, -core / 2);
  return g;
}

// ---------- pose de meshes ----------
export function add(parent, geo, material, o = {}) {
  const m = new THREE.Mesh(geo, material);
  if (o.pos) m.position.set(...o.pos);
  if (o.rot) m.rotation.set(...o.rot);
  if (o.scale) m.scale.set(...o.scale);
  m.castShadow = o.cast !== false;
  m.receiveShadow = o.receive !== false;
  if (o.name) m.name = o.name;
  parent.add(m);
  return m;
}

// ---------- lumière commune à tous les lots ----------
// Clé chaude haut-gauche (ombres douces), contre-jour menthe, rappel corail,
// appoint froid côté caméra : même éclairage que les lots « passagers » et « objets-twists ».
function buildLights(scene, radius) {
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x4a4666, 0.8));

  const key = new THREE.DirectionalLight(0xffe2ba, 2.55);
  key.position.set(-3.0, 4.4, 3.0);
  key.target.position.set(0, radius * 0.5, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const s = radius * 1.9;
  key.shadow.camera.left = -s;
  key.shadow.camera.right = s;
  key.shadow.camera.top = s;
  key.shadow.camera.bottom = -s;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 25;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = radius * 0.008;
  key.shadow.radius = 3;
  scene.add(key, key.target);

  const rim = new THREE.DirectionalLight(0x7ff0dc, 1.45);   // contre-jour menthe (arrière-droite)
  rim.position.set(2.8, 2.3, -3.4);
  scene.add(rim);

  const rim2 = new THREE.DirectionalLight(0xff8a5c, 0.55);  // rappel corail (arrière-gauche)
  rim2.position.set(-2.6, 1.0, -2.8);
  scene.add(rim2);

  const fill = new THREE.DirectionalLight(0xc4caff, 0.5);   // appoint froid côté caméra
  fill.position.set(3.0, 0.9, 3.4);
  scene.add(fill);
}

// Cadre la caméra sur une liste de points monde : l'image projetée tient dans
// W x H avec exactement margin px de marge sur chaque bord.
function fitCamera(camera, pts, az, el, W, H, margin) {
  const box = new THREE.Box3();
  for (const p of pts) box.expandByPoint(p);
  const target = box.getCenter(new THREE.Vector3());
  const sizeV = box.getSize(new THREE.Vector3());
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  let dist = sizeV.length() * 1.6;
  const fx = 1 - (2 * margin) / W;
  const fy = 1 - (2 * margin) / H;
  const right = new THREE.Vector3(), up = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i < 24; i++) {
    camera.position.copy(target).addScaledVector(dir, dist);
    camera.lookAt(target);
    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const c of pts) {
      p.copy(c).project(camera);
      if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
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

// Rend un modèle dans #stage (W x H px). build(root) remplit le groupe et retourne :
//   { az, el, fov, fitPts } — fitPts = coins du cadre fixe (mêmes marges pour toutes
//   les variantes et les deux états d'une même porte).
export function renderItem(build, { width, height, margin, ss = 2 }) {
  const W = width * ss, H = height * ss;
  const stage = document.getElementById('stage');
  stage.innerHTML = '';

  const renderer = new THREE.WebGLRenderer({
    antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.domElement.style.width = `${W}px`;
  renderer.domElement.style.height = `${H}px`;
  renderer.domElement.style.display = 'block';
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;

  const root = new THREE.Group();
  scene.add(root);
  const cfg = build(root) || {};
  root.updateMatrixWorld(true);

  // Rayon de la scène pour les ombres : on prend le cadre fixe s'il existe.
  const fitPts = (cfg.fitPts ?? []).map((a) => new THREE.Vector3(...a));
  const box = new THREE.Box3().setFromObject(root);
  const radius = Math.max(box.getSize(new THREE.Vector3()).length() / 2, 0.8);
  buildLights(scene, radius);

  // Si aucun cadre fixe n'est fourni : tous les sommets réels du modèle.
  if (!fitPts.length) {
    root.traverse((o) => {
      if (!o.isMesh || o.userData.noFit) return;
      const pos = o.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        fitPts.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld));
      }
    });
  }

  const camera = new THREE.PerspectiveCamera(cfg.fov ?? 20, W / H, 0.1, 80);
  fitCamera(camera, fitPts, cfg.az ?? 0, cfg.el ?? 0.14, W, H, margin * ss);
  scene.add(camera);

  renderer.render(scene, camera);
  return true;
}
