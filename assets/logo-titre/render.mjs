// SAUTEZ ! Ascenseur 13 — logo titre et icône : rendu des PNG.
// Usage : node assets/logo-titre/render.mjs [noms...] [--out dossier] [--no-preview]
// Prérequis : cd assets/logo-titre && npm install && npx playwright install chromium
//
// Chaque modèle est rendu à 2x (WebGL, MSAA, alpha), capturé par Chromium headless,
// puis réduit par moyenne 2x2 en alpha prémultiplié. L'icône reçoit son fond Encre
// à coins arrondis (masque anti-aliasé) avant réduction.
// Contrôles : taille, RGBA, alpha, coins, marges, zone de sécurité Android, poids.
// Planches de contrôle sur fond encre et fond crème écrites dans _preview/.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';

const require = createRequire(import.meta.url);
const THREE_ROOT = path.resolve(path.dirname(require.resolve('three')), '..');
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const SS = 2;
const MIN_MARGIN = 8;
const MAX_BYTES = 400 * 1024;
const ICON_RADIUS = 112;        // rayon des coins de l'icône (px finaux)
const SAFE_PCT = 0.66;          // zone de sécurité Android (66 % centraux)
const INK = [0x1b, 0x1a, 0x2e];
const CREAM = [0xff, 0xf3, 0xdc];

const names = ['logo_sautez', 'logo_sautez_mono', 'icone_app_512', 'icone_app_512_adaptive_fg'];

const args = process.argv.slice(2);
let OUT_DIR = __dirname;
let preview = true;
const list = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') { OUT_DIR = path.resolve(args[++i]); continue; }
  if (args[i] === '--no-preview') { preview = false; continue; }
  list.push(args[i]);
}
const wanted = list.filter((a) => names.includes(a));
if (list.length && !wanted.length) { console.error('Noms inconnus :', list.join(', ')); process.exit(2); }
const toRender = wanted.length ? wanted : names;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json',
};

const pageHtml = (ss) => `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Logo SAUTEZ ! — SAUTEZ ! Ascenseur 13</title>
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
  import { ITEMS } from '/assets/logo-titre/registre.mjs';
  import { renderItem } from '/assets/logo-titre/lib.mjs';
  const name = new URLSearchParams(location.search).get('item') || '${names[0]}';
  try {
    const entry = ITEMS[name];
    if (!entry) throw new Error('Item inconnu : ' + name);
    renderItem(entry.build, { width: entry.w, height: entry.h, margin: entry.margin, ss: ${ss} });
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
      res.end(pageHtml(SS));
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

// Réduction 2x2 en alpha prémultiplié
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
      }
    }
  }
  return out;
}

// Pose l'image RGBA (alpha prémultiplié non) sur un fond Encre à coins arrondis.
function roundedFrame(img, radius) {
  const W = img.width, H = img.height;
  const out = new PNG({ width: W, height: H });
  const hw = W / 2, hh = H / 2;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const px = x + 0.5 - hw, py = y + 0.5 - hh;
      const qx = Math.abs(px) - (hw - radius), qy = Math.abs(py) - (hh - radius);
      const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
      const cov = Math.min(1, Math.max(0, 0.5 - sd));
      const i = (y * W + x) * 4;
      const al = img.data[i + 3] / 255;
      const o = i;
      for (let k = 0; k < 3; k++) out.data[o + k] = Math.round(img.data[i + k] * al + INK[k] * (1 - al));
      out.data[o + 3] = Math.round(cov * 255);
    }
  }
  return out;
}

function analyse(png) {
  const { width: W, height: H, data } = png;
  let minX = W, minY = H, maxX = -1, maxY = -1, transparent = 0, opaque = 0, semi = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = data[(y * W + x) * 4 + 3];
    if (a === 0) transparent++; else { if (a === 255) opaque++; else semi++; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  const margins = { left: minX, top: minY, right: W - 1 - maxX, bottom: H - 1 - maxY };
  const corners = [0, W - 1, (H - 1) * W, H * W - 1].map((i) => data[i * 4 + 3]);
  return { transparent, opaque, semi, margins, corners, contentBox: { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 } };
}

// Boîte du contenu visible : pixels non-Encre (pour l'icône, on ignore le fond et le masque)
function contentBoxNonInk(png) {
  const { width: W, height: H, data } = png;
  let minX = W, minY = H, maxX = -1, maxY = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    const d = Math.abs(data[i] - INK[0]) + Math.abs(data[i + 1] - INK[1]) + Math.abs(data[i + 2] - INK[2]);
    if (data[i + 3] > 128 && d > 26) {
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

// Redimensionne une image RGBA (moyenne de surface en alpha prémultiplié)
function scaleImage(img, tw, th) {
  const out = new PNG({ width: tw, height: th });
  const sx = img.width / tw, sy = img.height / th;
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    const x0 = Math.floor(x * sx), x1 = Math.max(x0 + 1, Math.floor((x + 1) * sx));
    const y0 = Math.floor(y * sy), y1 = Math.max(y0 + 1, Math.floor((y + 1) * sy));
    let r = 0, g = 0, b = 0, a = 0, n = 0;
    for (let yy = y0; yy < y1 && yy < img.height; yy++) for (let xx = x0; xx < x1 && xx < img.width; xx++) {
      const i = (yy * img.width + xx) * 4;
      const al = img.data[i + 3] / 255;
      r += img.data[i] * al; g += img.data[i + 1] * al; b += img.data[i + 2] * al; a += al; n++;
    }
    const o = (y * tw + x) * 4;
    const al = a / n;
    if (al > 0) {
      out.data[o] = Math.round(Math.min(255, r / a));
      out.data[o + 1] = Math.round(Math.min(255, g / a));
      out.data[o + 2] = Math.round(Math.min(255, b / a));
      out.data[o + 3] = Math.round(al * 255);
    }
  }
  return out;
}

// Planche : rangée de vignettes (déjà dimensionnées) sur fond encre ou crème.
function makeRow(cells, bg, outFile, { gap = 16, pad = 16 } = {}) {
  const W = cells.reduce((s, c) => s + c.width, 0) + gap * (cells.length - 1) + 2 * pad;
  const H = Math.max(...cells.map((c) => c.height)) + 2 * pad;
  const sheet = new PNG({ width: W, height: H });
  const bgc = bg === 'ink' ? INK : CREAM;
  for (let i = 0; i < W * H; i++) { sheet.data[i * 4] = bgc[0]; sheet.data[i * 4 + 1] = bgc[1]; sheet.data[i * 4 + 2] = bgc[2]; sheet.data[i * 4 + 3] = 255; }
  let ox = pad;
  for (const c of cells) {
    const oy = pad + Math.floor((H - 2 * pad - c.height) / 2);
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const s = (y * c.width + x) * 4;
      const al = c.data[s + 3] / 255;
      const d = ((oy + y) * W + ox + x) * 4;
      for (let k = 0; k < 3; k++) sheet.data[d + k] = Math.round(c.data[s + k] * al + bgc[k] * (1 - al));
      sheet.data[d + 3] = 255;
    }
    ox += c.width + gap;
  }
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, PNG.sync.write(sheet));
}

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
const rendered = new Map();
try {
  const { ITEMS } = await import(`./registre.mjs?t=${Date.now()}`);
  for (const name of toRender) {
    const entry = ITEMS[name];
    const W = entry.w * SS, H = entry.h * SS;

    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') console.error(`[navigateur:${msg.type()}] ${msg.text()}`);
    });
    page.on('pageerror', (err) => console.error(`[pageerror] ${err.message}`));

    await page.goto(`http://127.0.0.1:${port}/?item=${name}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__ready === true || typeof window.__error === 'string', null, { timeout: 120000 });
    const pageError = await page.evaluate(() => window.__error ?? null);
    if (pageError) { await context.close(); throw new Error(`${name} : ${pageError}`); }

    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const raw = await page.locator('#stage canvas').screenshot({ omitBackground: true, type: 'png' });
    await context.close();
    const big = PNG.sync.read(raw);
    if (big.width !== W || big.height !== H) throw new Error(`${name} : capture ${big.width}x${big.height} au lieu de ${W}x${H}`);

    let finalBig = big;
    if (entry.mode === 'icon') finalBig = roundedFrame(big, ICON_RADIUS * SS);
    const small = downsample(finalBig, SS);

    const outFile = path.join(OUT_DIR, `${name}.png`);
    fs.writeFileSync(outFile, PNG.sync.write(small, { colorType: 6 }));
    const png = PNG.sync.read(fs.readFileSync(outFile));
    const info = analyse(png);
    const bytes = fs.statSync(outFile).size;
    const minMargin = Math.min(...Object.values(info.margins));
    let ok = png.width === entry.w && png.height === entry.h && png.colorType === 6 && bytes <= MAX_BYTES;
    const extra = {};

    if (entry.mode === 'icon') {
      // coins alpha 0, centre opaque, fond = encre, contenu mesuré hors fond
      const cb = contentBoxNonInk(png);
      const centerI = ((png.height / 2 | 0) * png.width + (png.width / 2 | 0)) * 4;
      const midEdge = ((png.height / 2 | 0) * png.width + 6) * 4;
      extra.contentBox = cb;
      extra.centerAlpha = png.data[centerI + 3];
      extra.edgeRgb = [png.data[midEdge], png.data[midEdge + 1], png.data[midEdge + 2]];
      extra.cornerInsetAlpha = [png.data[(40 * png.width + 40) * 4 + 3]];
      ok = ok && info.corners.every((a) => a === 0) && png.data[centerI + 3] === 255 &&
        extra.edgeRgb.every((v, k) => Math.abs(v - INK[k]) <= 6);
      // l'ascenseur occupe au moins 66 % de la hauteur et 40 % de la largeur
      if (cb.h < png.height * 0.66 || cb.w < png.width * 0.4) ok = false;
    } else if (entry.mode === 'adaptive') {
      // contenu dans les 66 % centraux
      const lo = png.width * (1 - SAFE_PCT) / 2, hi = png.width * (1 + SAFE_PCT) / 2;
      extra.safeBox = [lo, lo, hi, hi];
      extra.contentBox = info.contentBox;
      ok = ok && info.transparent > 0 && info.corners.every((a) => a === 0) &&
        info.contentBox.x >= lo && info.contentBox.y >= lo &&
        info.contentBox.x + info.contentBox.w <= hi && info.contentBox.y + info.contentBox.h <= hi;
    } else {
      ok = ok && info.transparent > 0 && info.corners.every((a) => a === 0) && minMargin >= MIN_MARGIN;
    }

    const line = {
      file: `${name}.png`, width: png.width, height: png.height, rgba: png.colorType === 6, bytes,
      margins: info.margins, contentBox: info.contentBox,
      opaquePct: +(100 * info.opaque / (entry.w * entry.h)).toFixed(1),
      transparentPct: +(100 * info.transparent / (entry.w * entry.h)).toFixed(1),
      cornerAlpha: info.corners, ...extra, ok,
    };
    report.push(line);
    console.log(`${ok ? 'OK ' : 'KO '} ${name}.png  ${png.width}x${png.height}  ${bytes} o  marges L${info.margins.left} T${info.margins.top} R${info.margins.right} B${info.margins.bottom}  opaque ${line.opaquePct}%  coins ${info.corners.join(',')}`);
    if (!ok) failed = true;
    rendered.set(name, png);
  }

  if (preview && rendered.size) {
    const logo = rendered.get('logo_sautez');
    const mono = rendered.get('logo_sautez_mono');
    const icon = rendered.get('icone_app_512');
    const adapt = rendered.get('icone_app_512_adaptive_fg');
    for (const bg of ['ink', 'cream']) {
      if (logo && mono) {
        makeRow([logo, mono], bg, path.join(previewDir, `logo_600_${bg}.png`), { gap: 20 });
        const s1 = scaleImage(logo, 300, 150), s2 = scaleImage(mono, 300, 150);
        makeRow([s1, s2], bg, path.join(previewDir, `logo_300_${bg}.png`), { gap: 20 });
      }
      if (icon && adapt) {
        makeRow([icon], bg, path.join(previewDir, `icone_512_${bg}.png`));
        const cells = [scaleImage(icon, 48, 48), scaleImage(adapt, 48, 48), scaleImage(icon, 96, 96), scaleImage(adapt, 96, 96), scaleImage(adapt, 256, 256)];
        makeRow(cells, bg, path.join(previewDir, `icone_tailles_${bg}.png`), { gap: 20 });
      }
    }
    fs.writeFileSync(path.join(previewDir, 'resume.json'), JSON.stringify(report, null, 2));
    console.log(`Planches de contrôle : ${previewDir}`);
  }
} catch (err) {
  failed = true;
  console.error(err);
} finally {
  await browser.close();
  server.close();
}
process.exit(failed ? 1 : 0);
