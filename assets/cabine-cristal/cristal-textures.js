// SAUTEZ ! Ascenseur 13 — Cabine Cristal : géométries et textures procédurales.
// Verre glacé, cristal, sol dépoli, cadran « 13 », boutons lumineux et plaque sont peints en Canvas 2D.

import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function roundedRectShape(w, h, r) {
  const x = -w / 2;
  const y = -h / 2;
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  s.closePath();
  return s;
}

export function frameGeometry(w, h, iw, ih, r, ir, depth, bevel = 0.02) {
  const shape = roundedRectShape(w, h, r);
  shape.holes.push(roundedRectShape(iw, ih, ir));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    curveSegments: 16,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  geo.center();
  return geo;
}

export function roundedShapeGeometry(w, h, r, segments = 16) {
  const geo = new THREE.ShapeGeometry(roundedRectShape(w, h, r), segments);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  }
  uv.needsUpdate = true;
  return geo;
}

function diamond(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.lineTo(cx + rx, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx, cy);
  ctx.closePath();
}

function sparkle(ctx, cx, cy, r, alpha = 0.9) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rr = i % 2 ? r * 0.22 : r;
    const x = Math.cos(a) * rr;
    const y = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function diagonalSheen(ctx, W, H, bands) {
  for (const [start, width, alpha] of bands) {
    const shift = H * 0.48;
    ctx.beginPath();
    ctx.moveTo(start * W, H);
    ctx.lineTo(start * W + width * W, H);
    ctx.lineTo(start * W + width * W + shift, 0);
    ctx.lineTo(start * W + shift, 0);
    ctx.closePath();
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fill();
  }
}

// ---------------------------------------------------------------------------
// Verre glacé des pilastres et du bandeau (panneaux opaques brillants)
// ---------------------------------------------------------------------------

export function makeIcePanelTexture({ horizontal = false, seed = 1, anisotropy = 8 } = {}) {
  const W = horizontal ? 1024 : 384;
  const H = horizontal ? 256 : 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(seed);

  // Dégradé de glace : clair en haut, plus profond en bas
  let g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#e6f7ff');
  g.addColorStop(0.3, '#bde8f8');
  g.addColorStop(0.68, '#8fd2ec');
  g.addColorStop(1, '#63b7da');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Lueur froide en haut à gauche
  g = ctx.createRadialGradient(W * 0.22, H * 0.1, 4, W * 0.22, H * 0.1, Math.max(W, H) * 0.72);
  g.addColorStop(0, 'rgba(255,255,255,0.7)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.22)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Facettes de cristal taillé (triangles discrets)
  for (let i = 0; i < 16; i++) {
    const cx = rand() * W;
    const cy = rand() * H;
    const s = 26 + rand() * 54;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s);
    ctx.lineTo(cx + s * 0.82, cy + s * 0.6);
    ctx.lineTo(cx - s * 0.82, cy + s * 0.6);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.11)' : 'rgba(38,126,166,0.09)';
    ctx.fill();
  }

  // Reflets doux en diagonale
  diagonalSheen(ctx, W, H, [
    [0.1, 0.16, 0.36],
    [0.34, 0.045, 0.26],
    [0.62, 0.11, 0.2],
  ]);

  // Arête vive le long du bord gauche et droit
  g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.06, 'rgba(255,255,255,0)');
  g.addColorStop(0.94, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(255,255,255,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Liseré interne gravé
  ctx.strokeStyle = 'rgba(255,255,255,0.62)';
  ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.strokeStyle = 'rgba(30,104,140,0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(19, 19, W - 38, H - 38);

  // Éclats
  for (let i = 0; i < 6; i++) {
    const sx = (0.12 + rand() * 0.76) * W;
    const sy = (0.08 + rand() * 0.84) * H;
    sparkle(ctx, sx, sy, 9 + rand() * 12, 0.85);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

// ---------------------------------------------------------------------------
// Mur du fond : paroi de verre glacé éclairée par le plafonnier froid
// ---------------------------------------------------------------------------

export function makeBackWallTexture(anisotropy = 8) {
  const W = 512;
  const H = 720;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  let g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#d6f3ff');
  g.addColorStop(0.3, '#86d2ef');
  g.addColorStop(0.65, '#469fc6');
  g.addColorStop(1, '#1f6f99');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Halo du plafonnier froid en haut
  g = ctx.createRadialGradient(W / 2, 20, 6, W / 2, 20, 250);
  g.addColorStop(0, 'rgba(255,255,255,0.96)');
  g.addColorStop(0.22, 'rgba(226,248,255,0.68)');
  g.addColorStop(0.6, 'rgba(150,222,248,0.2)');
  g.addColorStop(1, 'rgba(150,222,248,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H * 0.7);

  // Reflets en diagonale
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(40, H);
  ctx.lineTo(150, H);
  ctx.lineTo(392, 0);
  ctx.lineTo(282, 0);
  ctx.closePath();
  g = ctx.createLinearGradient(80, H, 360, 0);
  g.addColorStop(0, 'rgba(255,255,255,0.06)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.34)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.16)');
  g.addColorStop(1, 'rgba(255,255,255,0.04)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(206, H);
  ctx.lineTo(232, H);
  ctx.lineTo(470, 0);
  ctx.lineTo(444, 0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.26)';
  ctx.fill();

  // Joints de panneaux de verre
  for (const fx of [W / 3, (2 * W) / 3]) {
    ctx.fillStyle = 'rgba(18,70,102,0.32)';
    ctx.fillRect(fx - 4, 0, 8, H);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(fx + 4, 0, 3, H);
  }

  // Bande dépolie en bas
  const fy = H * 0.7;
  g = ctx.createLinearGradient(0, fy, 0, H);
  g.addColorStop(0, 'rgba(238,250,255,0.1)');
  g.addColorStop(0.25, 'rgba(238,250,255,0.42)');
  g.addColorStop(1, 'rgba(238,250,255,0.22)');
  ctx.fillStyle = g;
  ctx.fillRect(0, fy, W, H - fy);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(0, fy, W, 4);
  for (let y = fy + 22; y < H - 10; y += 26) {
    for (let x = 24; x < W - 10; x += 26) {
      ctx.fillStyle = 'rgba(255,255,255,0.24)';
      diamond(ctx, x, y, 4, 4);
      ctx.fill();
    }
  }

  // Petits losanges corail et menthe
  ctx.fillStyle = '#FF5A36';
  diamond(ctx, 70, fy + 62, 15, 19);
  ctx.fill();
  ctx.fillStyle = '#FFF3DC';
  diamond(ctx, 70, fy + 62, 6, 8);
  ctx.fill();
  ctx.fillStyle = '#22C7A9';
  diamond(ctx, W - 70, fy + 62, 15, 19);
  ctx.fill();
  ctx.fillStyle = '#FFF3DC';
  diamond(ctx, W - 70, fy + 62, 6, 8);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

// ---------------------------------------------------------------------------
// Sol en verre dépoli
// ---------------------------------------------------------------------------

export function makeFloorTexture(anisotropy = 8) {
  const S = 768;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(77);

  let g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#e2f6fd');
  g.addColorStop(0.5, '#b4e1f3');
  g.addColorStop(1, '#82c9e4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  // Grain dépoli
  for (let i = 0; i < 3600; i++) {
    const x = rand() * S;
    const y = rand() * S;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(40,120,155,0.06)';
    ctx.fillRect(x, y, 2 + rand() * 2, 2 + rand() * 2);
  }

  // Quadrillage de dalles en losange
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 3;
  const step = 112;
  for (let i = -S; i < S * 2; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + S, S);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i + S, 0);
    ctx.lineTo(i, S);
    ctx.stroke();
  }
  ctx.restore();

  // Bordure : encre, menthe, corail
  const border = (inset, width, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.strokeRect(inset, inset, S - inset * 2, S - inset * 2);
  };
  border(16, 12, '#2a5f80');
  border(34, 8, '#22C7A9');
  border(50, 5, '#FF5A36');
  border(64, 4, '#FFF3DC');

  // Médaillon central en cristal
  const c = S / 2;
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  diamond(ctx, c, c, 240, 240);
  ctx.fill();
  ctx.strokeStyle = '#22C7A9';
  ctx.lineWidth = 12;
  diamond(ctx, c, c, 232, 232);
  ctx.stroke();
  ctx.strokeStyle = '#FF5A36';
  ctx.lineWidth = 6;
  diamond(ctx, c, c, 208, 208);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(42,95,128,0.55)';
  ctx.lineWidth = 4;
  diamond(ctx, c, c, 150, 150);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 4;
  for (const r of [110, 174]) {
    diamond(ctx, c, c, r, r);
    ctx.stroke();
  }

  // Éclats
  for (const [sx, sy, r] of [
    [150, 160, 20],
    [S - 150, 160, 16],
    [150, S - 160, 16],
    [S - 150, S - 160, 22],
    [c, c, 26],
  ]) {
    sparkle(ctx, sx, sy, r, 0.85);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

// ---------------------------------------------------------------------------
// Cadran « 13 » en cristal
// ---------------------------------------------------------------------------

export function makeDialTexture() {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  const c = S / 2;

  let g = ctx.createRadialGradient(c - 40, c - 60, 10, c, c, 256);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.5, '#daf4fd');
  g.addColorStop(0.84, '#a8dcf0');
  g.addColorStop(1, '#7cc3e0');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(c, c, 254, 0, Math.PI * 2);
  ctx.fill();

  // Facettes taillées autour du centre
  ctx.save();
  ctx.beginPath();
  ctx.arc(c, c, 250, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2;
    const a1 = ((i + 1) / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(c, c);
    ctx.lineTo(c + Math.cos(a0) * 260, c + Math.sin(a0) * 260);
    ctx.lineTo(c + Math.cos(a1) * 260, c + Math.sin(a1) * 260);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.20)' : 'rgba(46,130,170,0.12)';
    ctx.fill();
  }
  ctx.restore();

  // Anneaux
  ctx.strokeStyle = '#1B1A2E';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(c, c, 236, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#22C7A9';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(c, c, 219, 0, Math.PI * 2);
  ctx.stroke();

  // Graduations
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const major = i % 4 === 0;
    const r1 = major ? 186 : 197;
    const r2 = 210;
    ctx.strokeStyle = major ? '#1B1A2E' : '#2f7fa6';
    ctx.lineWidth = major ? 6 : 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1);
    ctx.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2);
    ctx.stroke();
  }

  // Losange corail à midi, points menthe à 6 h
  ctx.fillStyle = '#FF5A36';
  diamond(ctx, c, 62, 19, 25);
  ctx.fill();
  ctx.fillStyle = '#FFF3DC';
  diamond(ctx, c, 62, 8, 11);
  ctx.fill();
  for (const dx of [-34, 0, 34]) {
    ctx.fillStyle = '#22C7A9';
    ctx.beginPath();
    ctx.arc(c + dx, 446, dx === 0 ? 9 : 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // « 13 » gravé dans le cristal
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '400 248px "Abril Fatface", Georgia, serif';
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fillText('13', c + 8, 274);
  ctx.fillStyle = '#14324d';
  ctx.fillText('13', c, 264);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ---------------------------------------------------------------------------
// Boutons ronds lumineux
// ---------------------------------------------------------------------------

export function makeButtonTexture(label, { active = false } = {}) {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  const c = S / 2;

  ctx.fillStyle = '#16243c';
  ctx.fillRect(0, 0, S, S);

  const g = ctx.createRadialGradient(c - 26, c - 34, 6, c, c, 124);
  if (active) {
    g.addColorStop(0, '#ffb59c');
    g.addColorStop(0.5, '#FF5A36');
    g.addColorStop(1, '#e04323');
  } else {
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.6, '#d8f1fc');
    g.addColorStop(1, '#a6dcef');
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(c, c, 122, 0, Math.PI * 2);
  ctx.fill();

  // Reflet en croissant
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(c, c, 94, Math.PI * 1.08, Math.PI * 1.52);
  ctx.stroke();

  ctx.strokeStyle = active ? '#FFC53D' : '#22C7A9';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(c, c, 110, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = active ? '#FFF3DC' : '#1B1A2E';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `400 ${label.length > 1 ? 112 : 148}px "Abril Fatface", Georgia, serif`;
  ctx.fillText(label, c, c + 9);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ---------------------------------------------------------------------------
// Plaque « ASCENSEUR 13 »
// ---------------------------------------------------------------------------

export function makePlaqueTexture() {
  const W = 1024;
  const H = 128;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1d3252');
  g.addColorStop(1, '#0d1a30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#22C7A9';
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  ctx.strokeStyle = 'rgba(220,244,255,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(25, 25, W - 50, H - 50);

  // Reflet diagonal discret
  ctx.beginPath();
  ctx.moveTo(210, H);
  ctx.lineTo(300, H);
  ctx.lineTo(430, 0);
  ctx.lineTo(340, 0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();

  ctx.fillStyle = '#FFF3DC';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 66px "Fraunces", Georgia, serif';
  ctx.fillText('ASCENSEUR 13', W / 2 + 3, H / 2 + 4);

  for (const x of [74, W - 74]) {
    ctx.fillStyle = '#FF5A36';
    diamond(ctx, x, H / 2, 17, 21);
    ctx.fill();
    ctx.fillStyle = '#22C7A9';
    diamond(ctx, x, H / 2, 8, 10);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ---------------------------------------------------------------------------
// Reflets peints sur les vantaux de verre
// ---------------------------------------------------------------------------

export function makeDoorSheenTexture() {
  const W = 128;
  const H = 768;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Reflet du plafonnier froid en haut
  let g = ctx.createRadialGradient(W / 2, 16, 4, W / 2, 16, 150);
  g.addColorStop(0, 'rgba(255,255,255,0.8)');
  g.addColorStop(0.4, 'rgba(210,244,255,0.35)');
  g.addColorStop(1, 'rgba(210,244,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 260);

  // Grandes bandes diagonales
  for (const [start, width, alpha] of [
    [0.06, 0.26, 0.34],
    [0.44, 0.09, 0.24],
    [0.72, 0.2, 0.14],
  ]) {
    const shift = H * 0.16;
    ctx.beginPath();
    ctx.moveTo(start * W, H);
    ctx.lineTo(start * W + width * W, H);
    ctx.lineTo(start * W + width * W + shift, 0);
    ctx.lineTo(start * W + shift, 0);
    ctx.closePath();
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fill();
  }

  // Arêtes de verre
  const e = ctx.createLinearGradient(0, 0, W, 0);
  e.addColorStop(0, 'rgba(255,255,255,0.7)');
  e.addColorStop(0.08, 'rgba(255,255,255,0)');
  e.addColorStop(0.92, 'rgba(255,255,255,0)');
  e.addColorStop(1, 'rgba(255,255,255,0.55)');
  ctx.fillStyle = e;
  ctx.fillRect(0, 0, W, H);

  // Éclats
  sparkle(ctx, W * 0.3, H * 0.2, 12, 0.9);
  sparkle(ctx, W * 0.68, H * 0.62, 10, 0.8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
