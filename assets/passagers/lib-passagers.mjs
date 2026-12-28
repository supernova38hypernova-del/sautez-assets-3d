// SAUTEZ ! Ascenseur 13 — passagers : helpers Three.js partagés (palette, formes, visage)
import * as THREE from 'three';

export const C = {
  ink: 0x1b1a2e, cream: 0xfff3dc, coral: 0xff5a36, yellow: 0xffc53d, mint: 0x22c7a9,
  mintDark: 0x1aae93, creamLight: 0xfffaf0,
  skin: 0xf8c6a2, skinWarm: 0xf0a985, blush: 0xff8a6c, mouth: 0x7a2233,
  grey: 0xb9b8cc, hairDark: 0x27254a, brown: 0x5a3a2c, trousers: 0x2c2b57,
  kraft: 0xe8bf7c, kraftDark: 0xd6a75f, baguette: 0xf0a43a, leaf: 0x46c46e, screen: 0x55e6c8,
};

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const d2r = (d) => (d * Math.PI) / 180;

// ---------- matériaux ----------
const MATS = new Map();
export function M(color, rough = 0.62, extra = {}) {
  const k = `${color}|${rough}|${extra.emissive ?? ''}|${extra.ei ?? ''}|${extra.metal ?? 0}`;
  if (!MATS.has(k)) {
    const p = { color, roughness: rough, metalness: extra.metal ?? 0 };
    if (extra.emissive !== undefined) { p.emissive = extra.emissive; p.emissiveIntensity = extra.ei ?? 1; }
    MATS.set(k, new THREE.MeshStandardMaterial(p));
  }
  return MATS.get(k);
}

// ---------- géométries de base ----------
const GEO = new Map();
export function sphere(r, w = 28, h = 20) {
  const k = `s|${r}|${w}|${h}`;
  if (!GEO.has(k)) GEO.set(k, new THREE.SphereGeometry(r, w, h));
  return GEO.get(k);
}
export function capsule(r, len, cs = 7, rs = 18) {
  const k = `c|${r}|${len}|${cs}|${rs}`;
  if (!GEO.has(k)) GEO.set(k, new THREE.CapsuleGeometry(r, Math.max(0.001, len), cs, rs));
  return GEO.get(k);
}
export function lathe(points, segs = 44) {
  const pts = points.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y));
  return new THREE.LatheGeometry(pts, segs);
}

// Profil de révolution arrondi en bas et en haut (rayon bas, rayon haut, hauteur, congés)
export function roundedProfile(rBot, rTop, h, cBot, cTop, y0 = 0, n = 6) {
  const pts = [[0.0001, y0]];
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + (i / n) * (Math.PI / 2);
    pts.push([rBot - cBot + cBot * Math.cos(a), y0 + cBot + cBot * Math.sin(a)]);
  }
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * (Math.PI / 2);
    pts.push([rTop - cTop + cTop * Math.cos(a), y0 + h - cTop + cTop * Math.sin(a)]);
  }
  pts.push([0.0001, y0 + h]);
  return pts;
}

// Rayon du profil à une hauteur donnée (pour poser boutons / ceintures sur la surface)
export function radiusAt(pts, y) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [r0, y0] = pts[i], [r1, y1] = pts[i + 1];
    if (y >= y0 && y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0 || 1);
  }
  return pts[pts.length - 1][0];
}

export function roundedRectShape(w, h, r) {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4);
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

// Boîte arrondie (dimensions totales w x h x d), épaisseur d'extrusion selon Z, centrée
export function roundedBoxGeo(w, h, d, r, b) {
  b = b ?? Math.min(0.03, d * 0.28, w * 0.2, h * 0.2);
  const shape = roundedRectShape(w - 2 * b, h - 2 * b, Math.max(0.004, r - b));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.002, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b,
    bevelSegments: 4, curveSegments: 10,
  });
  geo.translate(0, 0, -Math.max(0.002, d - 2 * b) / 2);
  return geo;
}

// Cravate : losange allongé, origine au nœud, pend vers -Y
export function tieGeo(wTop, wMid, len, tipLen, depth, bevel) {
  const s = new THREE.Shape();
  s.moveTo(-wTop / 2, 0);
  s.lineTo(wTop / 2, 0);
  s.lineTo(wMid / 2, -len);
  s.lineTo(0, -(len + tipLen));
  s.lineTo(-wMid / 2, -len);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: depth - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: 3, curveSegments: 4,
  });
  g.translate(0, 0, -(depth - 2 * bevel) / 2);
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

// Membre capsule tendu entre deux points
export function limb(parent, a, b, r, material, shrink = 0) {
  const va = V(...a), vb = V(...b);
  const dir = vb.clone().sub(va);
  const len = Math.max(0.01, dir.length() - shrink);
  const m = new THREE.Mesh(capsule(r, len), material);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Tube le long d'une courbe (laisse, arceau de casque, queue…)
export function tube(parent, points, r, material, seg = 36, rad = 10) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => V(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, rad, false), material);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Anneau (tore) orienté
export function ring(parent, R, t, material, o = {}) {
  const m = add(parent, new THREE.TorusGeometry(R, t, 10, 32), material, { pos: o.pos });
  const q = o.quat || new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot || [0, 0, 0])));
  m.quaternion.copy(q);
  if (o.scale) m.scale.set(...o.scale);
  return m;
}

// ---------- visage sur une tête ellipsoïdale ----------
export function faceOn(head, rx, ry, rz) {
  const surf = (yaw, pitch, lift = 0) => {
    const a = d2r(yaw), e = d2r(pitch);
    const u = V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    const p = V(u.x * rx, u.y * ry, u.z * rz);
    const n = V(u.x / rx, u.y / ry, u.z / rz).normalize();
    return { p: p.addScaledVector(n, lift), n };
  };
  const put = (obj, yaw, pitch, lift = 0, roll = 0) => {
    const { p, n } = surf(yaw, pitch, lift);
    obj.position.copy(p);
    obj.quaternion.setFromUnitVectors(V(0, 0, 1), n);
    if (roll) obj.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), roll));
    head.add(obj);
    return obj;
  };
  // œil : ellipse encre + reflet crème
  const eye = (yaw, pitch, r, o = {}) => {
    const g = new THREE.Group();
    put(g, yaw, pitch, o.lift ?? 0.002);
    const sy = o.sy ?? 1.32;
    const e = new THREE.Mesh(sphere(r, 22, 16), M(o.color ?? C.ink, 0.22));
    e.scale.set(1, sy, 0.55);
    e.castShadow = false;
    g.add(e);
    if (o.hl !== false) {
      const h = new THREE.Mesh(sphere(r * (o.hlSize ?? 0.34), 12, 10), M(C.cream, 0.3));
      h.position.set(-r * 0.3, r * sy * 0.42, r * 0.5);
      h.scale.set(1, 1, 0.5);
      g.add(h);
    }
    return g;
  };
  // arc (sourire : center = -PI/2 ; œil rieur / sourcil : center = +PI/2)
  const arc = (yaw, pitch, lift, R, t, color, o = {}) => {
    const len = o.len ?? Math.PI * 0.78;
    const m = new THREE.Mesh(new THREE.TorusGeometry(R, t, 8, 26, len), M(color, o.rough ?? 0.5));
    put(m, yaw, pitch, lift, o.roll ?? 0);
    m.rotateZ((o.center ?? -Math.PI / 2) - len / 2);
    return m;
  };
  // sourcil : capsule couchée (roll = PI/2 + inclinaison)
  const brow = (yaw, pitch, len, r, color, tilt = 0, lift = 0.008) => {
    const m = new THREE.Mesh(capsule(r, len, 4, 10), M(color, 0.65));
    put(m, yaw, pitch, lift, Math.PI / 2 + tilt);
    return m;
  };
  const blob = (yaw, pitch, r, color, scale = [1, 1, 0.4], lift = -0.005, rough = 0.55) => {
    const m = new THREE.Mesh(sphere(r, 20, 14), M(color, rough));
    put(m, yaw, pitch, lift);
    m.scale.set(...scale);
    m.castShadow = false;
    return m;
  };
  return { surf, put, eye, arc, brow, blob };
}
