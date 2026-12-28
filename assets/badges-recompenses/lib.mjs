// SAUTEZ ! Ascenseur 13 — badges de récompense : helpers Three.js partagés
// Palette, matériaux, géométries arrondies, lumière commune et cadrage automatique.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const SIZE = 200;   // côté du PNG final (px)
export const SS = 2;       // suréchantillonnage : buffer 400x400 réduit de moitié
export const MARGIN = 20;  // marge visée au cadrage, en px du PNG final

export const C = {
  ink: 0x1b1a2e,
  cream: 0xfff3dc,
  coral: 0xff5a36,
  yellow: 0xffc53d,
  mint: 0x22c7a9,
  // teintes dérivées (restent dans la palette : cuir, or, peau, banane)
  leather: 0x8f5c3a,
  leatherLight: 0xa96f45,
  leatherDark: 0x60391f,
  gold: 0xffc53d,
  goldLight: 0xffd968,
  skin: 0xf8c6a2,
  skinWarm: 0xf0a985,
  skinLight: 0xffdfc2,
  banana: 0xffc53d,
  bananaLight: 0xfff3c4,
  bananaFlesh: 0xfff7e4,
  stem: 0x6b4d2c,
};

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------- matériaux ----------
const MATS = new Map();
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
export function sphere(r, w = 28, h = 20) {
  const k = `s|${r}|${w}|${h}`;
  if (!GEO.has(k)) GEO.set(k, new THREE.SphereGeometry(r, w, h));
  return GEO.get(k);
}
export function capsule(r, len, cs = 8, rs = 20) {
  const k = `c|${r}|${len}|${cs}|${rs}`;
  if (!GEO.has(k)) GEO.set(k, new THREE.CapsuleGeometry(r, Math.max(0.001, len), cs, rs));
  return GEO.get(k);
}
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

// Étoile à `points` branches (polygone arrondi), centrée sur l'origine, une pointe en haut
export function starShape(outer, inner, points = 5, r = 0.04) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / points;
    const rad = i % 2 === 0 ? outer : inner;
    pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
  }
  return roundedPolyShape(pts, r);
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

// Barreau / tige tendu entre deux points
export function rod(parent, a, b, r, material, seg = 20) {
  const va = V(...a), vb = V(...b);
  const dir = vb.clone().sub(va);
  const len = Math.max(0.01, dir.length());
  const m = add(parent, cyl(r, r, len, seg), material, { pos: [0, 0, 0] });
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return m;
}

// Tube le long d'une courbe
export function tube(parent, points, r, material, seg = 40, rad = 12) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => V(...p)));
  const m = add(parent, new THREE.TubeGeometry(curve, seg, r, rad, false), material);
  return m;
}

// Tube de rayon variable le long d'une courbe : radiusFn(t) donne le rayon (0 à 1)
export function taperedTubeGeo(curve, radiusFn, tubular = 44, radial = 14) {
  const geo = new THREE.TubeGeometry(curve, tubular, 1, radial, false);
  const pos = geo.attributes.position;
  const p = V();
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular;
    const c = curve.getPointAt(t);
    const r = radiusFn(t);
    for (let j = 0; j <= radial; j++) {
      const idx = i * (radial + 1) + j;
      p.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(r).add(c);
      pos.setXYZ(idx, p.x, p.y, p.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

// ---------- lumière commune à tous les objets ----------
// Clé chaude haut-gauche (avec ombres douces), contre-jour menthe, rappel corail,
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
  key.shadow.normalBias = radius * 0.012;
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

// Cadre la caméra sur les sommets réels du modèle : l'image projetée tient dans
// size x size avec exactement margin px de marge de chaque côté.
function fitCamera(camera, pts, az, el, size, margin) {
  const box = new THREE.Box3();
  for (const p of pts) box.expandByPoint(p);
  const target = box.getCenter(V());
  const sizeV = box.getSize(V());
  const dir = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  let dist = sizeV.length() * 1.6;
  const f = 1 - (2 * margin) / size;
  const right = V(), up = V(), p = V();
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
    dist *= Math.max((maxX - minX) / 2 / f, (maxY - minY) / 2 / f);
  }
  camera.position.copy(target).addScaledVector(dir, dist);
  camera.lookAt(target);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();
}

// Rend un objet dans #stage. build(root) remplit le groupe et retourne { az, el, fov }.
export function renderObjet(build, { size = SIZE * SS, margin = MARGIN * SS } = {}) {
  const stage = document.getElementById('stage');
  stage.innerHTML = '';

  const renderer = new THREE.WebGLRenderer({
    antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.setSize(size, size, false);
  renderer.domElement.style.width = `${size}px`;
  renderer.domElement.style.height = `${size}px`;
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

  const box = new THREE.Box3().setFromObject(root);
  const radius = box.getSize(V()).length() / 2;
  buildLights(scene, radius);

  // Sommets réels (monde) pour un cadrage serré et des marges régulières
  const pts = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    const pos = o.geometry.attributes.position;
    const stride = pos.count > 3000 ? 2 : 1;
    for (let i = 0; i < pos.count; i += stride) {
      pts.push(V().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld));
    }
  });

  const camera = new THREE.PerspectiveCamera(cfg.fov ?? 26, 1, 0.1, 80);
  fitCamera(camera, pts, cfg.az ?? 0.5, cfg.el ?? 0.32, size, margin);
  scene.add(camera);

  renderer.render(scene, camera);
  window.__info = { box: { min: box.min.toArray(), max: box.max.toArray() }, camera: camera.position.toArray() };
  return true;
}
