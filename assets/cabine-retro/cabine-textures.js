// SAUTEZ ! Ascenseur 13 — Cabine rétro : géométries et textures procédurales.
// Boiseries, tapis, cadran, boutons, plaque et reflets du miroir sont peints en Canvas 2D.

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

// ---------------------------------------------------------------------------
// Textures procédurales (bois, tapis, cadrans, boutons, plaque)
// ---------------------------------------------------------------------------

export function makeWoodTexture({ base, dark, light, seed = 1, horizontal = false, repeat = [1, 1], anisotropy = 8 }) {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(seed);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);

  // Large tonal bands
  for (let i = 0; i < 9; i++) {
    const x = rand() * S;
    const w = 22 + rand() * 60;
    const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, i % 2 ? 'rgba(255,220,170,0.07)' : 'rgba(30,10,5,0.08)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - w, 0, w * 2, S);
  }

  // Fine wavy grain lines
  for (let i = 0; i < 95; i++) {
    const x0 = rand() * S;
    const amp = 3 + rand() * 11;
    const cycles = 0.7 + rand() * 1.8;
    const phase = rand() * Math.PI * 2;
    ctx.beginPath();
    for (let y = -8; y <= S + 8; y += 10) {
      const x = x0 + Math.sin((y / S) * Math.PI * 2 * cycles + phase) * amp + Math.sin(y * 0.035 + phase) * 1.6;
      if (y === -8) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = i % 2 ? light : dark;
    ctx.globalAlpha = 0.06 + rand() * 0.15;
    ctx.lineWidth = 0.6 + rand() * 2.1;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // A couple of small knots
  for (let k = 0; k < 2; k++) {
    const kx = 70 + rand() * (S - 140);
    const ky = 70 + rand() * (S - 140);
    for (let r = 3; r < 20; r += 4.5) {
      ctx.beginPath();
      ctx.ellipse(kx, ky, r * 0.72, r * 1.55, 0, 0, Math.PI * 2);
      ctx.strokeStyle = dark;
      ctx.globalAlpha = 0.13;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = anisotropy;
  if (horizontal) {
    tex.center.set(0.5, 0.5);
    tex.rotation = Math.PI / 2;
  }
  return tex;
}

function diamond(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.lineTo(cx + rx, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx, cy);
  ctx.closePath();
}

function star(ctx, cx, cy, outer, inner, points = 8, rotation = 0) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = rotation + (i * Math.PI) / points;
    const r = i % 2 ? inner : outer;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function makeCarpetTexture(anisotropy = 8) {
  const W = 1024;
  const H = 768;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Warm brick-coral field
  ctx.fillStyle = '#B33F2B';
  ctx.fillRect(0, 0, W, H);

  // Subtle woven texture
  for (let y = 0; y < H; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,220,180,0.045)' : 'rgba(40,10,10,0.045)';
    ctx.fillRect(0, y, W, 2);
  }

  // Art-deco diamond lattice in the field
  ctx.save();
  ctx.beginPath();
  ctx.rect(104, 104, W - 208, H - 208);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,197,61,0.23)';
  ctx.lineWidth = 4;
  const step = 86;
  for (let i = -H; i < W + H; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + H, H);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i + H, 0);
    ctx.lineTo(i, H);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,243,220,0.32)';
  for (let y = 40; y < H; y += step / 2) {
    for (let x = 40; x < W; x += step / 2) {
      if (((x + y) / (step / 2)) % 2 === 0) {
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();

  // Layered border
  const border = (inset, width, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
  };
  border(24, 18, '#1B1A2E');
  border(45, 15, '#FFC53D');
  border(63, 7, '#FFF3DC');
  border(78, 14, '#1B1A2E');
  border(94, 9, '#22C7A9');
  border(108, 5, '#FFC53D');

  // Corner blocks on the border
  for (const [cx, cy, sx, sy] of [
    [45, 45, 1, 1],
    [W - 45, 45, -1, 1],
    [45, H - 45, 1, -1],
    [W - 45, H - 45, -1, -1],
  ]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);
    ctx.fillStyle = '#1B1A2E';
    ctx.fillRect(-32, -32, 64, 64);
    ctx.fillStyle = '#FFC53D';
    diamond(ctx, 0, 0, 25, 25);
    ctx.fill();
    ctx.fillStyle = '#FF5A36';
    diamond(ctx, 0, 0, 12, 12);
    ctx.fill();
    ctx.restore();
  }

  const cx = W / 2;
  const cy = H / 2;

  // Central medallion, layer by layer
  ctx.fillStyle = '#22C7A9';
  diamond(ctx, cx, cy, 256, 184);
  ctx.fill();
  ctx.strokeStyle = '#1B1A2E';
  ctx.lineWidth = 10;
  diamond(ctx, cx, cy, 244, 173);
  ctx.stroke();
  ctx.fillStyle = '#FFC53D';
  diamond(ctx, cx, cy, 224, 157);
  ctx.fill();
  ctx.strokeStyle = '#1B1A2E';
  ctx.lineWidth = 7;
  diamond(ctx, cx, cy, 208, 144);
  ctx.stroke();
  ctx.fillStyle = '#FFF3DC';
  diamond(ctx, cx, cy, 188, 128);
  ctx.fill();
  ctx.fillStyle = '#1B1A2E';
  diamond(ctx, cx, cy, 158, 107);
  ctx.fill();
  ctx.fillStyle = '#FF5A36';
  diamond(ctx, cx, cy, 144, 97);
  ctx.fill();
  ctx.fillStyle = '#FFC53D';
  star(ctx, cx, cy, 118, 54, 8, Math.PI / 8);
  ctx.fill();
  ctx.fillStyle = '#FFF3DC';
  star(ctx, cx, cy, 88, 38, 8, 0);
  ctx.fill();
  ctx.fillStyle = '#1B1A2E';
  ctx.beginPath();
  ctx.arc(cx, cy, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22C7A9';
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFF3DC';
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();

  // Side diamonds
  for (const sx of [172, W - 172]) {
    ctx.fillStyle = '#FFC53D';
    diamond(ctx, sx, cy, 64, 74);
    ctx.fill();
    ctx.strokeStyle = '#1B1A2E';
    ctx.lineWidth = 8;
    diamond(ctx, sx, cy, 52, 61);
    ctx.stroke();
    ctx.fillStyle = '#FFF3DC';
    diamond(ctx, sx, cy, 43, 51);
    ctx.fill();
    ctx.fillStyle = '#22C7A9';
    diamond(ctx, sx, cy, 25, 30);
    ctx.fill();
    ctx.fillStyle = '#FF5A36';
    ctx.beginPath();
    ctx.arc(sx, cy, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Top and bottom mini diamonds
  for (const sy of [158, H - 158]) {
    ctx.fillStyle = '#FFF3DC';
    diamond(ctx, cx, sy, 84, 34);
    ctx.fill();
    ctx.strokeStyle = '#1B1A2E';
    ctx.lineWidth = 7;
    diamond(ctx, cx, sy, 69, 26);
    ctx.stroke();
    ctx.fillStyle = '#FF5A36';
    diamond(ctx, cx, sy, 38, 15);
    ctx.fill();
    ctx.fillStyle = '#FFC53D';
    diamond(ctx, cx, sy, 15, 7);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function makeDialTexture() {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  const c = S / 2;

  ctx.fillStyle = '#FFF3DC';
  ctx.fillRect(0, 0, S, S);

  // Soft warm center glow
  const g = ctx.createRadialGradient(c, c, 20, c, c, 256);
  g.addColorStop(0, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.72, 'rgba(255,240,205,0.1)');
  g.addColorStop(1, 'rgba(190,130,70,0.28)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(c, c, 254, 0, Math.PI * 2);
  ctx.fill();

  // Rings
  ctx.strokeStyle = '#1B1A2E';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(c, c, 236, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#FF5A36';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(c, c, 220, 0, Math.PI * 2);
  ctx.stroke();

  // Graduations
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const major = i % 4 === 0;
    const r1 = major ? 186 : 197;
    const r2 = 210;
    ctx.strokeStyle = major ? '#1B1A2E' : '#B9772B';
    ctx.lineWidth = major ? 6 : 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1);
    ctx.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2);
    ctx.stroke();
  }

  // Small coral diamond at 12 o'clock
  ctx.fillStyle = '#FF5A36';
  diamond(ctx, c, 62, 19, 25);
  ctx.fill();
  ctx.fillStyle = '#FFC53D';
  diamond(ctx, c, 62, 8, 11);
  ctx.fill();

  // Mint dots at 6 o'clock
  for (const dx of [-34, 0, 34]) {
    ctx.fillStyle = '#22C7A9';
    ctx.beginPath();
    ctx.arc(c + dx, 446, dx === 0 ? 9 : 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Big retro "13" (Abril Fatface : chiffres larges et très lisibles)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '400 248px "Abril Fatface", Georgia, serif';
  // Coral offset shadow for a toy-print feel
  ctx.fillStyle = '#FF5A36';
  ctx.fillText('13', c + 9, 276);
  ctx.fillStyle = '#1B1A2E';
  ctx.fillText('13', c, 264);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function makeButtonTexture(label, { bg = '#FFF3DC', fg = '#1B1A2E', ring = '#FFC53D' } = {}) {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  const c = S / 2;

  ctx.fillStyle = '#6E3A1E';
  ctx.fillRect(0, 0, S, S);

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(c, c, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = ring;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(c, c, 112, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `400 ${label.length > 1 ? 112 : 148}px "Abril Fatface", Georgia, serif`;
  ctx.fillText(label, c, c + 9);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function makePlaqueTexture() {
  const W = 1024;
  const H = 128;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1B1A2E';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#FFC53D';
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  ctx.strokeStyle = 'rgba(255,243,220,0.32)';
  ctx.lineWidth = 2;
  ctx.strokeRect(25, 25, W - 50, H - 50);

  ctx.fillStyle = '#FFF3DC';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 66px "Fraunces", Georgia, serif';
  ctx.fillText('ASCENSEUR 13', W / 2 + 3, H / 2 + 4);

  // Tiny coral diamonds at both ends
  for (const x of [74, W - 74]) {
    ctx.fillStyle = '#FF5A36';
    diamond(ctx, x, H / 2, 17, 21);
    ctx.fill();
    ctx.fillStyle = '#FFC53D';
    diamond(ctx, x, H / 2, 7, 9);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function makeMirrorOverlayTexture() {
  const W = 512;
  const H = 662;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  // Deep teal at the top, warm haze at the bottom
  let g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(17,34,44,0.52)');
  g.addColorStop(0.35, 'rgba(27,72,78,0.26)');
  g.addColorStop(0.72, 'rgba(70,130,126,0.12)');
  g.addColorStop(1, 'rgba(255,225,180,0.10)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Warm reflection of the ceiling lamp near the top
  g = ctx.createRadialGradient(W / 2, 8, 4, W / 2, 8, 190);
  g.addColorStop(0, 'rgba(255,218,150,0.85)');
  g.addColorStop(0.25, 'rgba(255,190,95,0.42)');
  g.addColorStop(0.65, 'rgba(255,170,80,0.10)');
  g.addColorStop(0.65, 'rgba(255,170,80,0.10)');
  g.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(W / 2, 8, 190, 150, 0, 0, Math.PI * 2);
  ctx.fill();

  // Broad diagonal glass sheen
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(40, H);
  ctx.lineTo(168, H);
  ctx.lineTo(424, 0);
  ctx.lineTo(296, 0);
  ctx.closePath();
  const sg = ctx.createLinearGradient(80, H, 360, 0);
  sg.addColorStop(0, 'rgba(255,255,255,0.05)');
  sg.addColorStop(0.45, 'rgba(255,255,255,0.27)');
  sg.addColorStop(0.6, 'rgba(255,255,255,0.14)');
  sg.addColorStop(1, 'rgba(255,255,255,0.03)');
  ctx.fillStyle = sg;
  ctx.fill();
  ctx.restore();

  // Thin parallel sheen
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(196, H);
  ctx.lineTo(222, H);
  ctx.lineTo(478, 0);
  ctx.lineTo(452, 0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fill();
  ctx.restore();

  // Reflected coral door edges, left and right
  for (const x of [5, W - 27]) {
    const dg = ctx.createLinearGradient(0, 70, 0, H - 40);
    dg.addColorStop(0, 'rgba(255,90,54,0.62)');
    dg.addColorStop(0.55, 'rgba(255,110,70,0.38)');
    dg.addColorStop(1, 'rgba(255,140,95,0.12)');
    ctx.fillStyle = dg;
    ctx.fillRect(x, 80, 22, H - 130);
    ctx.fillStyle = 'rgba(255,213,120,0.5)';
    ctx.fillRect(x === 5 ? 29 : x - 4, 80, 4, H - 130);
  }

  // Small mint glints low in the mirror
  for (const [mx, my, mr] of [
    [126, 560, 16],
    [386, 588, 12],
  ]) {
    ctx.fillStyle = 'rgba(34,199,169,0.42)';
    diamond(ctx, mx, my, mr, mr * 1.3);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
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
