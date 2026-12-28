// SAUTEZ ! Ascenseur 13 — pièces et effets : rendu des PNG transparents.
// Usage : node assets/pieces-effets/render.mjs [noms...] [--out dossier] [--no-preview]
// Prérequis : cd assets/pieces-effets && npm install && npx playwright install chromium
//
// Chaque pièce est rendue à taille*ss (WebGL, MSAA, alpha), capturée par Chromium
// headless, puis réduite en moyenne ss×ss en alpha prémultiplié (anticrénelage propre).
// Contrôles : taille, RGBA, coins alpha 0, marges 12–20 px, poids. Planches de contrôle
// sur fond encre et fond crème écrites dans _preview/.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { PIECES, PIECE_NAMES } from './pieces.mjs';

const require = createRequire(import.meta.url);
const THREE_ROOT = path.resolve(path.dirname(require.resolve('three')), '..');
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const MIN_MARGIN = 12;
const MAX_MARGIN = 20;

const args = process.argv.slice(2);
let OUT_DIR = __dirname;
let preview = true;
const list = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') { OUT_DIR = path.resolve(args[++i]); continue; }
  if (args[i] === '--no-preview') { preview = false; continue; }
  list.push(args[i]);
}
const unknown = list.filter((a) => !PIECE_NAMES.includes(a));
if (unknown.length) { console.error('Noms inconnus :', unknown.join(', ')); process.exit(2); }
const toRender = list.length ? list : PIECE_NAMES;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json',
};

const pageHtml = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Pièces et effets — SAUTEZ ! Ascenseur 13</title>
<style>
  html, body { margin: 0; padding: 0; background: transparent; overflow: hidden; }
  #stage { background: transparent; }
  canvas { display: block; }
</style>
<script type="importmap">
{
  "imports": {
    "three": "/__three/build/three.module.js",
    "three/addons/": "/__three/examples/jsm/"
  }
}
</script>
</head>
<body>
<div id="stage"></div>
<script type="module">
  import { PIECES } from '/assets/pieces-effets/pieces.mjs';
  import { renderPiece } from '/assets/pieces-effets/lib.mjs';
  const name = new URLSearchParams(location.search).get('piece') || 'piece_face';
  try {
    const cfg = PIECES[name];
    if (!cfg) throw new Error('Pièce inconnue : ' + name);
    renderPiece(cfg.build, { size: cfg.size * cfg.ss, margin: cfg.margin * cfg.ss });
    window.__ready = true;
  } catch (e) {
    console.error(e);
    window.__error = String((e && e.stack) || e);
  }
</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/' || url.pathname === '/index.html') {
      res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-store' });
      res.end(pageHtml);
      return;
    }
    let base = ROOT;
    let rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    if (rel.startsWith('__three/')) { base = THREE_ROOT; rel = rel.slice('__three/'.length); }
    const filePath = path.resolve(base, rel);
    if (!filePath.startsWith(base + path.sep)) { res.writeHead(403); res.end('Forbidden'); return; }
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    res.writeHead(500);
    res.end(String(err));
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

// Réduction ss×ss en alpha prémultiplié : couleur pondérée par l'alpha, puis dé-multipliée
function downsample(src, factor) {
  const W = src.width / factor, H = src.height / factor;
  const out = new PNG({ width: W, height: H });
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      for (let dy = 0; dy < factor; dy++) {
        for (let dx = 0; dx < factor; dx++) {
          const i = ((y * factor + dy) * src.width + (x * factor + dx)) * 4;
          const al = src.data[i + 3] / 255;
          r += src.data[i] * al; g += src.data[i + 1] * al; b += src.data[i + 2] * al; a += al; n++;
        }
      }
      const o = (y * W + x) * 4;
      const al = a / n;
      if (al > 0) {
        out.data[o] = Math.round(Math.min(255, r / a));
        out.data[o + 1] = Math.round(Math.min(255, g / a));
        out.data[o + 2] = Math.round(Math.min(255, b / a));
        out.data[o + 3] = Math.round(al * 255);
      } else {
        out.data[o] = out.data[o + 1] = out.data[o + 2] = out.data[o + 3] = 0;
      }
    }
  }
  return out;
}

function analyse(png) {
  const { width: W, height: H, data } = png;
  let minX = W, minY = H, maxX = -1, maxY = -1, transparent = 0, opaque = 0, semi = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = data[(y * W + x) * 4 + 3];
    if (a === 0) transparent++; else {
      if (a === 255) opaque++; else semi++;
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  const margins = { left: minX, top: minY, right: W - 1 - maxX, bottom: H - 1 - maxY };
  const corners = [0, W - 1, (H - 1) * W, H * W - 1].map((i) => data[i * 4 + 3]);
  return { transparent, opaque, semi, margins, corners, contentBox: { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 } };
}

// ---------- planches de contrôle ----------
function hex(bg) { return bg === 'ink' ? [0x1b, 0x1a, 0x2e] : [0xff, 0xf3, 0xdc]; }
function makeSheet(items, bg, outFile) {
  // items : [{ png }] ; disposition en rangées (étagères), largeur max 1320 px
  const gap = 16, maxW = 1320;
  const placed = [];
  let x = gap, y = gap, rowH = 0;
  for (const it of items) {
    const w = it.png.width, h = it.png.height;
    if (x + w + gap > maxW && x > gap) { x = gap; y += rowH + gap; rowH = 0; }
    placed.push({ ...it, x: x + 16, y: y + 16 });
    x += w + gap;
    rowH = Math.max(rowH, h);
  }
  const W = maxW;
  const H = y + rowH + gap + 32;
  const sheet = new PNG({ width: W, height: H });
  const bgc = hex(bg);
  for (let i = 0; i < W * H; i++) { sheet.data[i * 4] = bgc[0]; sheet.data[i * 4 + 1] = bgc[1]; sheet.data[i * 4 + 2] = bgc[2]; sheet.data[i * 4 + 3] = 255; }
  for (const it of placed) {
    const img = it.png;
    for (let yy = 0; yy < img.height; yy++) for (let xx = 0; xx < img.width; xx++) {
      const s = (yy * img.width + xx) * 4;
      const al = img.data[s + 3] / 255;
      const d = ((it.y + yy) * W + it.x + xx) * 4;
      for (let c = 0; c < 3; c++) sheet.data[d + c] = Math.round(img.data[s + c] * al + bgc[c] * (1 - al));
      sheet.data[d + 3] = 255;
    }
  }
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, PNG.sync.write(sheet, { colorType: 2 }));
}

// Réduction boîte (alpha prémultiplié) pour la planche « petite taille écran »
function shrink(img, target) {
  const f = img.width / target;
  const out = new PNG({ width: target, height: target });
  for (let y = 0; y < target; y++) for (let x = 0; x < target; x++) {
    let r = 0, g = 0, b = 0, a = 0, n = 0;
    for (let dy = 0; dy < f; dy++) for (let dx = 0; dx < f; dx++) {
      const sx = Math.min(img.width - 1, Math.floor(x * f + dx)), sy = Math.min(img.height - 1, Math.floor(y * f + dy));
      const i = (sy * img.width + sx) * 4;
      const al = img.data[i + 3] / 255;
      r += img.data[i] * al; g += img.data[i + 1] * al; b += img.data[i + 2] * al; a += al; n++;
    }
    const o = (y * target + x) * 4, al = a / n;
    if (al > 0) { out.data[o] = Math.round(r / a); out.data[o + 1] = Math.round(g / a); out.data[o + 2] = Math.round(b / a); out.data[o + 3] = Math.round(al * 255); }
  }
  return out;
}

function makeRow(items, bg) {
  const gap = 16, bgc = hex(bg);
  const W = gap + items.reduce((s, it) => s + it.png.width + gap, 0);
  const H = Math.max(...items.map((it) => it.png.height)) + gap * 2;
  const row = new PNG({ width: W, height: H });
  for (let i = 0; i < W * H; i++) { row.data[i * 4] = bgc[0]; row.data[i * 4 + 1] = bgc[1]; row.data[i * 4 + 2] = bgc[2]; row.data[i * 4 + 3] = 255; }
  let x = gap;
  for (const it of items) {
    const img = it.png, oy = Math.floor((H - img.height) / 2);
    for (let yy = 0; yy < img.height; yy++) for (let xx = 0; xx < img.width; xx++) {
      const s = (yy * img.width + xx) * 4, al = img.data[s + 3] / 255, d = ((oy + yy) * W + x + xx) * 4;
      for (let c = 0; c < 3; c++) row.data[d + c] = Math.round(img.data[s + c] * al + bgc[c] * (1 - al));
      row.data[d + 3] = 255;
    }
    x += img.width + gap;
  }
  return row;
}

// Planche « petite taille » : chaque pièce réduite à sa taille d'affichage mobile,
// rangée sur fond encre (haut) puis sur fond crème (bas).
function makeSmallSheet(pngs, outFile) {
  const small = { piece_face: 48, piece_trois_quarts: 48, eclair: 56, etoile: 72, coeur: 48, tape_parfait: 96, rate: 72 };
  const items = PIECE_NAMES.filter((n) => pngs[n]).map((n) => {
    const t = small[n] ?? 40;
    return { png: shrink(pngs[n], t) };
  });
  const rows = [makeRow(items, 'ink'), makeRow(items, 'cream')];
  const W = Math.max(...rows.map((r) => r.width)), H = rows.reduce((s, r) => s + r.height, 0);
  const sheet = new PNG({ width: W, height: H });
  let oy = 0;
  for (const r of rows) {
    for (let y = 0; y < r.height; y++) for (let x = 0; x < r.width; x++) {
      const s = (y * r.width + x) * 4, d = ((oy + y) * W + x) * 4;
      sheet.data[d] = r.data[s]; sheet.data[d + 1] = r.data[s + 1]; sheet.data[d + 2] = r.data[s + 2]; sheet.data[d + 3] = 255;
    }
    oy += r.height;
  }
  fs.writeFileSync(outFile, PNG.sync.write(sheet, { colorType: 2 }));
}

// ---------- rendu ----------
fs.mkdirSync(OUT_DIR, { recursive: true });
const previewDir = path.join(__dirname, '_preview');
fs.mkdirSync(previewDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: [
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist', '--enable-webgl', '--force-color-profile=srgb', '--hide-scrollbars',
  ],
});

let failed = false;
const report = [];
const renderedPngs = {};
try {
  for (const name of toRender) {
    const cfg = PIECES[name];
    const BUF = cfg.size * cfg.ss;
    // Une page neuve par pièce : le contexte WebGL de la pièce précédente est libéré.
    const context = await browser.newContext({ viewport: { width: BUF, height: BUF }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') console.error(`[navigateur:${msg.type()}] ${msg.text()}`);
    });
    page.on('pageerror', (err) => console.error(`[pageerror] ${err.message}`));

    await page.goto(`http://127.0.0.1:${port}/?piece=${name}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__ready === true || typeof window.__error === 'string', null, { timeout: 90000 });
    const pageError = await page.evaluate(() => window.__error ?? null);
    if (pageError) { await context.close(); throw new Error(`${name} : ${pageError}`); }

    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const raw = await page.locator('#stage canvas').screenshot({ omitBackground: true, type: 'png' });
    await context.close();
    const big = PNG.sync.read(raw);
    if (big.width !== BUF || big.height !== BUF) throw new Error(`${name} : capture ${big.width}x${big.height} au lieu de ${BUF}x${BUF}`);
    const small = downsample(big, cfg.ss);

    const outFile = path.join(OUT_DIR, cfg.file);
    const bytesBuf = PNG.sync.write(small, { colorType: 6, deflateLevel: 9 });
    fs.writeFileSync(outFile, bytesBuf);
    const png = PNG.sync.read(fs.readFileSync(outFile));
    const info = analyse(png);
    const bytes = fs.statSync(outFile).size;
    const minMargin = Math.min(...Object.values(info.margins));
    const maxMargin = Math.max(...Object.values(info.margins));
    const ok = png.width === cfg.size && png.height === cfg.size && png.colorType === 6 && info.transparent > 0 &&
      info.corners.every((a) => a === 0) && minMargin >= MIN_MARGIN && maxMargin <= MAX_MARGIN;
    const sha256 = crypto.createHash('sha256').update(bytesBuf).digest('hex');
    const line = {
      name, file: cfg.file, note: cfg.note, width: png.width, height: png.height, rgba: png.colorType === 6,
      bytes, sha256, margins: info.margins, contentBox: info.contentBox,
      opaquePct: +(100 * info.opaque / (cfg.size * cfg.size)).toFixed(1),
      transparentPct: +(100 * info.transparent / (cfg.size * cfg.size)).toFixed(1),
      semiPct: +(100 * info.semi / (cfg.size * cfg.size)).toFixed(1),
      cornerAlpha: info.corners, ok,
    };
    report.push(line);
    console.log(`${ok ? 'OK ' : 'KO '} ${cfg.file.padEnd(28)} ${png.width}x${png.height}  ${String(bytes).padStart(6)} o  marges L${info.margins.left} T${info.margins.top} R${info.margins.right} B${info.margins.bottom}  sha256 ${sha256.slice(0, 12)}`);
    if (!ok) failed = true;
    renderedPngs[name] = png;
  }

  if (preview) {
    const items = PIECE_NAMES.filter((n) => renderedPngs[n]).map((n) => ({ png: renderedPngs[n] }));
    makeSheet(items, 'ink', path.join(previewDir, 'planche_encre.png'));
    makeSheet(items, 'cream', path.join(previewDir, 'planche_creme.png'));
    makeSmallSheet(renderedPngs, path.join(previewDir, 'planche_petit.png'));
    fs.writeFileSync(path.join(previewDir, 'resume.json'), JSON.stringify(report, null, 2));
    console.log(`Planches : ${path.join(previewDir, 'planche_encre.png')}, planche_creme.png, planche_petit.png`);
  }
} catch (err) {
  failed = true;
  console.error(err);
} finally {
  await browser.close();
  server.close();
}
process.exit(failed ? 1 : 0);
