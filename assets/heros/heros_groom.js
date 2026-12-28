// SAUTEZ ! Ascenseur 13 — LE HEROS (groom d'ascenseur) : MODELE 3D + 3 POSES + reglages.
// Module importe par heros_scene.js (scene, lumieres, cadrage) ; rendu par render_heros.mjs.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------------------------------------------------------------------------
// Reglages de rendu (taille finale du PNG en pixels, marge mini, camera)
// ---------------------------------------------------------------------------
export const VIEW = {
  width: 240,        // largeur finale du PNG
  height: 280,       // hauteur finale du PNG
  pixelRatio: 2,     // suréchantillonnage : rendu 480x560 puis réduction propre
  marginPx: 13,      // marge minimale autour de l'objet (px dans l'image finale)
  fov: 26,           // focale longue = look maquette / jouet, peu de déformation
  azimuthDeg: 15,    // caméra décalée sur la droite (trois-quarts)
  elevationDeg: 12,  // légère plongée
};

export const PALETTE = {
  ink: 0x1b1a2e,
  cream: 0xfff3dc,
  coral: 0xff5a36,
  yellow: 0xffc53d,
  mint: 0x22c7a9,
  // teintes dérivées (peau, blush, dessous de chaussures)
  skin: 0xffdfc2,
  skinShade: 0xffcda6,
  blush: 0xff8a68,
  shoe: 0x2b2948,
  coralDeep: 0xe94a28,
};

export const POSE_NAMES = ['repos', 'saut', 'rate'];

// ---------------------------------------------------------------------------
// Petits utilitaires
// ---------------------------------------------------------------------------
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

function std(color, roughness = 0.6, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.0,
    ...extra,
  });
}

function glossy(color, roughness = 0.3, extra = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0.0,
    clearcoat: 0.55,
    clearcoatRoughness: 0.3,
    ...extra,
  });
}

// ---------------------------------------------------------------------------
// Construction du personnage
// ---------------------------------------------------------------------------
export function createHero() {
  const M = {
    coral: glossy(PALETTE.coral, 0.52, { clearcoat: 0.22, clearcoatRoughness: 0.5 }),
    coralDeep: std(PALETTE.coralDeep, 0.6),
    cream: std(PALETTE.cream, 0.62),
    yellow: glossy(PALETTE.yellow, 0.38, { clearcoat: 0.3 }),
    mint: std(PALETTE.mint, 0.5),
    ink: std(PALETTE.ink, 0.55),
    eye: glossy(0x14131f, 0.22, { clearcoat: 0.8 }),
    glint: new THREE.MeshBasicMaterial({ color: 0xfffaf0 }),
    hair: std(0x211f36, 0.6),
    skin: std(PALETTE.skin, 0.62),
    skinShade: std(PALETTE.skinShade, 0.6),
    blush: std(PALETTE.blush, 0.8),
    shoe: glossy(PALETTE.shoe, 0.35, { clearcoat: 0.5 }),
    tongue: std(0xff6a4d, 0.55),
    sweat: glossy(0x8fe9dc, 0.2, { clearcoat: 0.7 }),
  };

  function mesh(geo, mat, cast = true, receive = true) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = receive;
    return m;
  }
  function ball(r, mat, cast = true, receive = true, seg = 48) {
    return mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat, cast, receive);
  }

  const root = new THREE.Group();
  root.name = 'heros';
  root.rotation.y = -0.24; // le groom regarde légèrement vers la gauche de l'écran

  const rig = new THREE.Group(); // tout le corps (tangage global des poses)
  root.add(rig);

  // ------------------------------------------------------------------ JAMBES
  // pivot hanche -> cuisse -> pivot genou -> tibia + pied
  function buildLeg(sign) {
    const hip = new THREE.Group();
    hip.position.set(sign * 0.205, 0.70, 0);
    rig.add(hip);

    const thigh = mesh(new THREE.CapsuleGeometry(0.155, 0.14, 10, 32), M.ink);
    thigh.position.y = -0.165;
    thigh.scale.set(1.0, 1.0, 0.96);
    hip.add(thigh);

    // petit pli de pantalon (ourlet) au-dessus de la chaussure
    const knee = new THREE.Group();
    knee.position.set(0, -0.33, 0);
    hip.add(knee);

    const shin = mesh(new THREE.CapsuleGeometry(0.142, 0.08, 10, 32), M.ink);
    shin.position.y = -0.10;
    shin.scale.set(1.0, 1.0, 0.96);
    knee.add(shin);

    const foot = new THREE.Group();
    foot.position.set(0, -0.225, 0.02);
    knee.add(foot);

    const shoe = mesh(new RoundedBoxGeometry(0.30, 0.20, 0.44, 5, 0.095), M.shoe);
    shoe.position.set(0, 0.0, 0.07);
    foot.add(shoe);

    const sole = mesh(new RoundedBoxGeometry(0.308, 0.052, 0.448, 4, 0.026), M.cream);
    sole.position.set(0, -0.086, 0.07);
    foot.add(sole);

    const strap = mesh(new RoundedBoxGeometry(0.318, 0.055, 0.085, 3, 0.025), M.yellow);
    strap.position.set(0, 0.082, 0.015);
    foot.add(strap);

    // bout de pied rond (bout de chaussure)
    const toe = ball(0.145, M.shoe);
    toe.scale.set(1.02, 0.70, 0.75);
    toe.position.set(0, -0.012, 0.215);
    foot.add(toe);

    return { hip, knee, foot };
  }
  const legL = buildLeg(+1);
  const legR = buildLeg(-1);

  // ------------------------------------------------------------------ BUSTE
  const upper = new THREE.Group();
  upper.position.set(0, 0.70, 0);
  rig.add(upper);

  // veste corail (forme arrondie, jouet)
  const jacket = mesh(new RoundedBoxGeometry(0.86, 0.74, 0.56, 7, 0.21), M.coral);
  jacket.position.set(0, 0.34, 0);
  upper.add(jacket);

  // ourlet bas de veste, corail plus profond
  const hem = mesh(new RoundedBoxGeometry(0.885, 0.115, 0.585, 5, 0.052), M.coralDeep);
  hem.position.set(0, 0.045, 0);
  upper.add(hem);

  // plastron crème + 3 boutons jaunes
  const placket = mesh(new RoundedBoxGeometry(0.235, 0.50, 0.10, 5, 0.046), M.cream);
  placket.position.set(0, 0.36, 0.252);
  upper.add(placket);

  for (const by of [0.47, 0.345, 0.22]) {
    const btn = ball(0.058, M.yellow, true, false, 32);
    btn.scale.set(1, 1, 0.5);
    btn.position.set(0, by, 0.30);
    upper.add(btn);
  }

  // noeud papillon menthe
  const bow = new THREE.Group();
  bow.position.set(0, 0.615, 0.30);
  upper.add(bow);
  for (const s of [+1, -1]) {
    const wing = ball(1, M.mint, true, false, 32);
    wing.scale.set(0.105, 0.078, 0.05);
    wing.position.set(s * 0.10, 0, 0.0);
    wing.rotation.z = s * 0.22;
    bow.add(wing);
  }
  const knot = ball(0.05, M.mint, true, false, 32);
  knot.scale.set(0.85, 0.95, 0.9);
  knot.position.set(0, 0, 0.028);
  bow.add(knot);

  // pattes d'épaule jaunes
  for (const s of [+1, -1]) {
    const ep = mesh(new RoundedBoxGeometry(0.25, 0.058, 0.21, 4, 0.028), M.yellow);
    ep.position.set(s * 0.435, 0.70, 0.0);
    ep.rotation.z = -s * 0.30;
    upper.add(ep);
  }

  // ------------------------------------------------------------------ BRAS
  function buildArm(sign) {
    const arm = new THREE.Group();
    arm.position.set(sign * 0.475, 0.60, 0.0);
    upper.add(arm);

    const shoulder = ball(0.158, M.coral);
    arm.add(shoulder);

    const sleeve = mesh(new THREE.CapsuleGeometry(0.135, 0.20, 10, 32), M.coral);
    sleeve.position.y = -0.21;
    arm.add(sleeve);

    const cuff = mesh(new THREE.TorusGeometry(0.135, 0.046, 16, 36), M.mint);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.415;
    arm.add(cuff);

    const hand = ball(0.165, M.cream);
    hand.scale.set(1.0, 0.98, 1.0);
    hand.position.y = -0.545;
    arm.add(hand);

    const thumb = ball(0.062, M.cream, true, false, 24);
    thumb.scale.set(0.9, 1.1, 0.9);
    thumb.position.set(-sign * 0.055, -0.50, 0.14);
    arm.add(thumb);

    return arm;
  }
  const armL = buildArm(+1);
  const armR = buildArm(-1);

  // ------------------------------------------------------------------ TETE
  const head = new THREE.Group();
  head.position.set(0, 0.76, 0);
  upper.add(head);

  const neck = mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.30, 32), M.skin);
  neck.position.y = 0.10;
  head.add(neck);

  const skull = new THREE.Group();
  skull.position.set(0, 0.40, 0);
  head.add(skull);

  // ellipsoïde de la tête : demi-axes (0.60, 0.57, 0.576)
  const SK = { a: 0.60, b: 0.57, c: 0.576 };
  const headMesh = ball(0.60, M.skin, true, true, 64);
  headMesh.scale.set(SK.a / 0.60, SK.b / 0.60, SK.c / 0.60);
  skull.add(headMesh);

  // oreilles
  for (const s of [+1, -1]) {
    const ear = ball(0.10, M.skin, true, false, 24);
    ear.scale.set(0.5, 1.0, 0.85);
    ear.position.set(s * SK.a * 0.99, 0.02, -0.02);
    ear.rotation.y = s * 0.25;
    skull.add(ear);
  }

  // meche de cheveux encre à la nuque (visible sous la casquette, surtout quand elle s'envole)
  const backHair = ball(1, M.hair, true, false, 24);
  backHair.scale.set(0.455, 0.13, 0.16);
  backHair.position.set(0, 0.255, -0.43);
  skull.add(backHair);

  // --- placement d'un élément sur la surface de la tête ---
  const Z = V3(0, 0, 1);
  function surfZ(x, y) {
    const q = 1 - (x * x) / (SK.a * SK.a) - (y * y) / (SK.b * SK.b);
    return SK.c * Math.sqrt(Math.max(q, 0));
  }
  function placeOnSkull(obj, x, y, lift = 0) {
    const z = surfZ(x, y);
    const n = V3(x / (SK.a * SK.a), y / (SK.b * SK.b), z / (SK.c * SK.c)).normalize();
    obj.position.set(x, y, z).addScaledVector(n, lift);
    obj.quaternion.setFromUnitVectors(Z, n);
    return obj;
  }

  // --- yeux ---
  function buildEye(sign) {
    const g = new THREE.Group();
    const eye = ball(1, M.eye, false, false, 32);
    eye.scale.set(0.074, 0.100, 0.045);
    g.add(eye);
    const hi = mesh(new THREE.SphereGeometry(1, 20, 16), M.glint, false, false);
    hi.scale.setScalar(0.027);
    hi.position.set(-0.024, 0.038, 0.036);
    g.add(hi);
    const hi2 = mesh(new THREE.SphereGeometry(1, 16, 12), M.glint, false, false);
    hi2.scale.setScalar(0.012);
    hi2.position.set(0.026, -0.030, 0.038);
    g.add(hi2);
    placeOnSkull(g, sign * 0.205, 0.0, -0.008);
    skull.add(g);
    return { group: g, eye, hi, hi2 };
  }
  const eyeL = buildEye(+1);
  const eyeR = buildEye(-1);

  // --- sourcils ---
  function buildBrow() {
    const g = new THREE.Group();
    const b = mesh(new THREE.CapsuleGeometry(0.021, 0.085, 6, 12), M.hair, false, false);
    b.rotation.z = Math.PI / 2;
    g.add(b);
    skull.add(g);
    return { group: g, bar: b };
  }
  const browL = buildBrow();
  const browR = buildBrow();
  function poseBrow(brow, x, y, tilt) {
    placeOnSkull(brow.group, x, y, 0.006);
    brow.bar.rotation.z = Math.PI / 2 + tilt;
  }

  // --- joues roses ---
  for (const s of [+1, -1]) {
    const cheek = ball(1, M.blush, false, false, 24);
    cheek.scale.set(0.088, 0.058, 0.02);
    placeOnSkull(cheek, s * 0.325, -0.135, -0.004);
    skull.add(cheek);
  }

  // --- nez ---
  const nose = ball(1, M.skinShade, false, false, 32);
  nose.scale.set(0.068, 0.060, 0.065);
  placeOnSkull(nose, 0, -0.075, 0.018);
  skull.add(nose);

  // --- bouches (une par pose) ---
  const mouths = {};

  // repos : sourire (arc de tore)
  {
    const g = new THREE.Group();
    const arc = Math.PI * 0.72;
    const smile = mesh(new THREE.TorusGeometry(0.118, 0.027, 14, 40, arc), M.ink, false, false);
    smile.rotation.z = Math.PI + (Math.PI - arc) / 2;
    g.add(smile);
    placeOnSkull(g, 0, -0.165, 0.012);
    g.visible = false;
    skull.add(g);
    mouths.smile = g;
  }
  // saut : grand sourire ouvert
  {
    const g = new THREE.Group();
    const dark = ball(1, M.eye, false, false, 32);
    dark.scale.set(0.150, 0.106, 0.045);
    g.add(dark);
    const tongue = ball(1, M.tongue, false, false, 24);
    tongue.scale.set(0.088, 0.050, 0.028);
    tongue.position.set(0, -0.044, 0.030);
    g.add(tongue);
    placeOnSkull(g, 0, -0.245, 0.006);
    g.visible = false;
    skull.add(g);
    mouths.open = g;
  }
  // rate : bouche ouverte en ovale (chute)
  {
    const g = new THREE.Group();
    const dark = ball(1, M.eye, false, false, 32);
    dark.scale.set(0.104, 0.152, 0.045);
    g.add(dark);
    const tongue = ball(1, M.tongue, false, false, 24);
    tongue.scale.set(0.058, 0.046, 0.026);
    tongue.position.set(0, -0.078, 0.028);
    g.add(tongue);
    placeOnSkull(g, 0, -0.232, 0.006);
    g.visible = false;
    skull.add(g);
    mouths.wide = g;
  }

  // --- casquette de groom ---
  const cap = new THREE.Group();
  skull.add(cap);

  // couronne bombée (profil tourné)
  const profile = [
    [0.0, 0.402],
    [0.50, 0.402],
    [0.545, 0.418],
    [0.56, 0.47],
    [0.556, 0.55],
    [0.538, 0.61],
    [0.50, 0.655],
    [0.435, 0.69],
    [0.34, 0.712],
    [0.20, 0.722],
    [0.0, 0.726],
  ].map((p) => new THREE.Vector2(p[0], p[1]));
  const crown = mesh(new THREE.LatheGeometry(profile, 72), M.coral);
  cap.add(crown);

  // bandeau jaune + bourrelet bas
  const band = mesh(new THREE.CylinderGeometry(0.552, 0.556, 0.125, 72), M.yellow);
  band.position.y = 0.348;
  cap.add(band);
  const bandRim = mesh(new THREE.TorusGeometry(0.541, 0.048, 16, 72), M.yellow);
  bandRim.rotation.x = Math.PI / 2;
  bandRim.position.y = 0.292;
  cap.add(bandRim);

  // bouton sommet
  const topBtn = ball(0.062, M.yellow, true, false, 32);
  topBtn.scale.set(1, 0.8, 1);
  topBtn.position.y = 0.737;
  cap.add(topBtn);

  // visière encre vernie
  const visor = ball(1, M.ink, true, true, 48);
  visor.scale.set(0.47, 0.05, 0.27);
  visor.position.set(0, 0.318, 0.445);
  visor.rotation.x = 0.21;
  cap.add(visor);

  // ------------------------------------------------------------------ POSES
  let groundOffset = 0;

  function resetPose() {
    rig.position.set(0, groundOffset, 0);
    rig.rotation.set(0, 0, 0);
    upper.position.set(0, 0.70, 0);
    upper.rotation.set(0, 0, 0);
    head.position.set(0, 0.76, 0);
    head.rotation.set(0, 0, 0);
    skull.rotation.set(0, 0, 0);
    cap.position.set(0, 0, 0);
    cap.rotation.set(0, 0, 0);

    armL.rotation.set(-0.10, 0, 0.24);
    armR.rotation.set(-0.10, 0, -0.24);

    for (const [leg, s] of [[legL, +1], [legR, -1]]) {
      leg.hip.position.set(s * 0.205, 0.70, 0);
      leg.hip.rotation.set(0, 0, s * 0.04);
      leg.knee.rotation.set(0.03, 0, 0);
      leg.foot.rotation.set(0, s * 0.16, 0);
    }
  }

  const MOUTH_OF = { repos: 'smile', saut: 'open', rate: 'wide' };
  const EYE_OF = {
    repos: { w: 1.0, h: 1.0, hi: 0.027, hx: -0.024, hy: 0.038 },
    saut: { w: 1.04, h: 1.02, hi: 0.027, hx: -0.024, hy: 0.040 },
    rate: { w: 1.12, h: 1.12, hi: 0.021, hx: -0.020, hy: 0.046 },
  };
  const BROW_OF = {
    repos: { y: 0.172, tilt: 0.07 },
    saut: { y: 0.198, tilt: 0.12 },
    rate: { y: 0.212, tilt: 0.42 },
  };

  function setFace(name) {
    for (const k of Object.keys(mouths)) mouths[k].visible = k === MOUTH_OF[name];
    const e = EYE_OF[name];
    for (const eye of [eyeL, eyeR]) {
      eye.eye.scale.set(0.074 * e.w, 0.100 * e.h, 0.045);
      eye.hi.scale.setScalar(e.hi);
      eye.hi.position.set(e.hx, e.hy, 0.036);
      eye.hi2.visible = name !== 'rate';
    }
    const b = BROW_OF[name];
    poseBrow(browL, 0.215, b.y, -b.tilt);
    poseBrow(browR, -0.215, b.y, b.tilt);
  }

  const POSE_FN = {
    // debout, prêt à sauter : léger fléchissement, bras un peu écartés, sourire
    repos() {
      upper.rotation.set(0.03, 0.05, 0);
      armL.rotation.set(-0.16, 0, 0.30);
      armR.rotation.set(-0.16, 0, -0.30);
      head.rotation.set(-0.03, 0.05, 0.05);
      legL.hip.rotation.set(-0.07, 0, 0.075);
      legR.hip.rotation.set(-0.07, 0, -0.075);
      legL.knee.rotation.x = 0.16;
      legR.knee.rotation.x = 0.16;
      legL.foot.rotation.set(-0.08, 0.20, 0);
      legR.foot.rotation.set(-0.08, -0.20, 0);
      rig.position.y = groundOffset - 0.012;
    },
    // plein saut : bras levés en V, jambes repliées, grand sourire
    saut() {
      rig.position.y = groundOffset + 0.05;
      upper.rotation.set(-0.12, 0.06, -0.03);
      armL.rotation.set(-0.30, 0, 2.10);
      armR.rotation.set(-0.30, 0, -2.14);
      legL.hip.rotation.set(-0.98, 0, 0.20);
      legR.hip.rotation.set(-0.80, 0, -0.20);
      legL.knee.rotation.x = 1.50;
      legR.knee.rotation.x = 1.28;
      legL.foot.rotation.set(0.45, 0.10, 0);
      legR.foot.rotation.set(0.40, -0.10, 0);
      head.rotation.set(-0.12, 0.04, -0.05);
      cap.rotation.x = -0.12;
    },
    // raté / chute : buste renversé en arrière, bras rejetés derrière, bouche grande ouverte, casquette qui décolle
    rate() {
      rig.rotation.set(-0.27, 0, 0.05);
      rig.position.y = groundOffset + 0.05;
      upper.rotation.set(-0.08, 0, 0.04);
      armL.rotation.set(1.30, 0, 1.18);
      armR.rotation.set(1.42, 0, -0.96);
      legL.hip.rotation.set(-0.62, 0, 0.25);
      legR.hip.rotation.set(0.38, 0, -0.21);
      legL.knee.rotation.x = 1.08;
      legR.knee.rotation.x = 0.55;
      legL.foot.rotation.set(0.35, 0.05, 0);
      legR.foot.rotation.set(0.45, -0.05, 0);
      head.rotation.set(-0.22, -0.04, 0.09);
      cap.position.set(0, 0.235, -0.035);
      cap.rotation.set(-0.40, 0, 0.27);
    },
  };

  function setPose(name) {
    if (!POSE_FN[name]) throw new Error('Pose inconnue : ' + name);
    resetPose();
    POSE_FN[name]();
    setFace(name);
    root.updateMatrixWorld(true);
  }

  // calage au sol de la pose de repos (pieds sur y = 0)
  resetPose();
  POSE_FN.repos();
  setFace('repos');
  root.updateMatrixWorld(true);
  {
    const box = new THREE.Box3().setFromObject(root, true);
    groundOffset = -box.min.y;
  }
  setPose('repos');

  return { root, setPose, poses: POSE_NAMES, parts: { rig, upper, head, skull, cap, armL, armR, legL, legR, eyeL, eyeR, browL, browR, mouths } };
}
