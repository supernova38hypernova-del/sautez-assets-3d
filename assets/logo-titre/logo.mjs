// SAUTEZ ! Ascenseur 13 — titre « SAUTEZ ! » en géométrie 3D.
// Lettres biseautées dessinées comme polygones arrondis extrudés (aucune police).
// Le « U » est remplacé par une cabine d'ascenseur corail ; le point du « ! »
// est un galet corail, la barre est jaune.
import { THREE, makeMats, rbox, cyl, sphere, roundedPolyShape, extrude, add } from './lib.mjs';

export const H = 6.6;      // hauteur de capitale
const T = 0.66;            // épaisseur de trait
const R = 0.26;            // rayon des coins
const GAP = 0.32;          // espace entre glyphes
const DEPTH = 0.55;        // épaisseur d'extrusion
const BEVEL = 0.09;        // biseau

// ---------- tracés des lettres (x de 0 à w, y de 0 à H) ----------
function shapeS(w) {
  const h = H, t = T;
  return roundedPolyShape([
    [0, h], [w, h], [w, h - t], [t, h - t], [t, h / 2 + t / 2], [w, h / 2 + t / 2],
    [w, 0], [0, 0], [0, t], [w - t, t], [w - t, h / 2 - t / 2], [0, h / 2 - t / 2],
  ], R);
}

function shapeA(w) {
  const h = H, s = 0.66, apex = 0.34, cy = 1.45, barH = 0.66, apexT = 0.72;
  const xr = w - s - (w / 2 - apex) * (cy / h);
  const xl = w - xr;
  const outer = roundedPolyShape([
    [0, 0], [w / 2 - apex, h], [w / 2 + apex, h], [w, 0],
    [w - s, 0], [xr, cy], [xl, cy], [s, 0],
  ], 0.24);
  const top = cy + barH;
  const holeR = w - s - (w / 2 - apex) * (top / h);
  const holeL = w - holeR;
  const hole = roundedPolyShape([
    [holeL, top], [w / 2, h - apexT], [holeR, top],
  ], 0.14);
  outer.holes.push(hole);
  return outer;
}

function shapeT(w) {
  const h = H, t = T, st = 0.72;
  return roundedPolyShape([
    [0, h], [w, h], [w, h - t], [w / 2 + st / 2, h - t], [w / 2 + st / 2, 0],
    [w / 2 - st / 2, 0], [w / 2 - st / 2, h - t], [0, h - t],
  ], R);
}

function shapeE(w) {
  const h = H, t = T, wm = w - 0.22;
  return roundedPolyShape([
    [0, 0], [w, 0], [w, t], [t, t], [t, h / 2 - t / 2], [wm, h / 2 - t / 2],
    [wm, h / 2 + t / 2], [t, h / 2 + t / 2], [t, h - t], [w, h - t], [w, h], [0, h],
  ], R);
}

function shapeZ(w) {
  const h = H, t = T;
  const b = 1.3, a = w - b;
  return roundedPolyShape([
    [0, h], [w, h], [w, h - t], [b, t], [w, t], [w, 0], [0, 0], [0, t], [a, h - t], [0, h - t],
  ], R);
}

function shapeBang(w) {
  // barre légèrement plus large en haut, centrée sur x = 0
  return roundedPolyShape([
    [-0.31, 1.15], [0.31, 1.15], [w / 2, H], [-w / 2, H],
  ], 0.22);
}

// Petits chiffres « 13 » en barres arrondies (aucune police)
function addDigits13(parent, x, y, z, mats) {
  const b = (w, h, d, px, py, r = 0.03) => add(parent, rbox(w, h, d, r), mats.cream, { pos: [x + px, y + py, z] });
  // « 1 »
  b(0.085, 0.3, 0.05, -0.19, 0, 0.04);
  b(0.085, 0.15, 0.05, -0.245, 0.085, 0.04).rotation.z = 0.62;
  // « 3 »
  for (const dy of [0.112, 0, -0.112]) b(0.2, 0.075, 0.05, 0.1, dy, 0.036);
  b(0.075, 0.075, 0.05, 0.165, 0.056, 0.036);
  b(0.075, 0.075, 0.05, 0.165, -0.056, 0.036);
}

// Cabine d'ascenseur qui tient lieu de « U », largeur w, posée sur la ligne de base (y = 0).
function buildCabineU(parent, xc, w, mats) {
  const g = new THREE.Group();
  g.name = 'cabine-U';
  g.position.set(xc, 0, 0);
  parent.add(g);
  const zf = 0.425; // face avant du corps

  // Socle crème (ligne de base)
  add(g, rbox(w, 0.42, 1.0, 0.14), mats.cream, { pos: [0, 0.21, 0], name: 'socle' });
  // Corps corail
  add(g, rbox(w - 0.06, 5.55, 0.85, 0.22), mats.coral, { pos: [0, 3.175, 0], name: 'corps' });
  // Toit crème
  add(g, rbox(w + 0.14, 0.55, 1.0, 0.2), mats.cream, { pos: [0, 6.2, 0], name: 'toit' });
  // Câble menthe jusqu'au sommet du logo
  add(g, cyl(0.085, 0.085, 0.62, 24), mats.mint, { pos: [0, 6.73, 0], name: 'cable' });
  add(g, sphere(0.13, 24, 16), mats.ink, { pos: [0, 7.06, 0], name: 'attache' });

  // Deux vantaux crème
  for (const sx of [-1, 1]) {
    add(g, rbox(0.84, 3.4, 0.12, 0.07), mats.cream, { pos: [sx * 0.445, 3.0, zf + 0.04], name: 'vantail' });
  }
  // Flèche jaune vers le haut sur les vantaux
  add(g, rbox(0.26, 1.3, 0.12, 0.06), mats.yellow, { pos: [0, 2.86, zf + 0.13], name: 'fleche-tige' });
  const head = new THREE.Shape();
  head.moveTo(-0.48, 0); head.lineTo(0.48, 0); head.lineTo(0, 0.64); head.closePath();
  const headGeo = new THREE.ExtrudeGeometry(head, {
    depth: 0.12, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.045, bevelSegments: 3,
  });
  headGeo.translate(0, 0, -0.06);
  add(g, headGeo, mats.yellow, { pos: [0, 3.46, zf + 0.13], name: 'fleche-tete' });

  // Afficheur encre + « 13 » crème au-dessus des portes
  add(g, rbox(0.95, 0.56, 0.1, 0.1), mats.ink, { pos: [0, 5.42, zf + 0.02], name: 'afficheur' });
  addDigits13(g, 0, 5.42, zf + 0.085, mats);
  return g;
}

// Construit le logo complet centré sur x = 0, ligne de base y = 0.
// mono = true : tout en crème.
export function buildLogo(root, { mono = false } = {}) {
  const mats = makeMats(mono);
  const g = new THREE.Group();
  g.name = 'LogoSautez';
  root.add(g);

  const glyphs = [
    { kind: 'shape', w: 1.95, shape: shapeS(1.95), name: 'S' },
    { kind: 'shape', w: 2.15, shape: shapeA(2.15), name: 'A' },
    { kind: 'cabine', w: 2.0, name: 'U-cabine' },
    { kind: 'shape', w: 2.08, shape: shapeT(2.08), name: 'T' },
    { kind: 'shape', w: 1.9, shape: shapeE(1.9), name: 'E' },
    { kind: 'shape', w: 1.95, shape: shapeZ(1.95), name: 'Z' },
    { kind: 'bang', w: 0.92, shape: shapeBang(0.92), name: '!' },
  ];
  const total = glyphs.reduce((s, it) => s + it.w, 0) + GAP * (glyphs.length - 1);
  let x = -total / 2;
  for (const it of glyphs) {
    const xc = x + it.w / 2;
    if (it.kind === 'cabine') {
      buildCabineU(g, xc, 1.94, mats);
    } else if (it.kind === 'bang') {
      // barre jaune + galet corail sur la ligne de base
      const { geo, mats: em } = extrude(it.shape, DEPTH, BEVEL, mats.yellowCap, mats.inkSide);
      add(g, geo, em, { pos: [xc, 0, 0], name: 'barre-exclamation' });
      add(g, rbox(0.92, 0.92, 0.66, 0.34), mats.coral, { pos: [xc, 0.46, 0], name: 'point-exclamation' });
    } else {
      const { geo, mats: em } = extrude(it.shape, DEPTH, BEVEL, mats.creamCap, mats.inkSide);
      add(g, geo, em, { pos: [x, 0, 0], name: `lettre-${it.name}` });
    }
    x += it.w + GAP;
  }
  return g;
}

export default buildLogo;
