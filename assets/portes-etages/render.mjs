// SAUTEZ ! Ascenseur 13 — portes d'étage et indicateur : rendu des PNG transparents.
// Usage : node assets/portes-etages/render.mjs [noms...] [--out dossier] [--no-preview]
// Prérequis : cd assets/portes-etages && npm install && npx playwright install chromium
//
// Chaque modèle est rendu à 2x sa taille finale (WebGL, MSAA, alpha), capturé par
// Chromium headless, puis réduit par moyenne 2x2 en alpha prémultiplié (anticrénelage propre).
// Contrôles : taille, RGBA, coins alpha 0, marges, poids. Planches de contrôle sur fond
// encre et fond crème (taille réelle + taille du jeu) écrites dans _preview/.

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

// Liste locale (même ordre que portes.mjs) pour valider les arguments sans navigateur.
const names = [
  'porte_populaire_fermee', 'porte_populaire_ouverte',
  'porte_bureau_fermee', 'porte_bureau_ouverte',
  'porte_chic_fermee', 'porte_chic_ouverte',
  'indicateur_haut', 'indicateur_bas', 'panneau_13',
];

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

const pageHtml = (w, h, ss) => `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Portes d'étage — SAUTEZ ! Ascenseur 13</title>
<style>
  html, body { margin: 0; padding: 0; background: transparent; overflow: hidden; }
  #stage { width: ${w * ss}px; height: ${h * ss}px; background: transparent; }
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
  import { ITEMS } from '/assets/portes-etages/portes.mjs';
  import { renderItem } from '/assets/portes-etages/lib.mjs';
  const name = new URLSearchParams(location.search).get('item') || '${names[0]}';
  try {
    const entry = ITEMS[name];
    if (!entry) throw new Error('Item inconnu : ' + name);
    renderItem(entry.build, { width: entry.w, height: entry.h, margin: entry.margin, ss: ${SS} });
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
      const w = Number(url.searchParams.get('w')) || 400;
      const h = Number(url.searchParams.get('h')) || 600;
      res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-store' });
      res.end(pageHtml(w, h, SS));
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
    if (a === 0) transparent++; else { if (a === 255) opaque++; else semi++; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  const margins = { left: minX, top: minY, right: W - 1 - maxX, bottom: H - 1 - maxY };
  const corners = [0, W - 1, (H - 1) * W, H * W - 1].map((i) => data[i * 4 + 3]);
  return { transparent, opaque, semi, margins, corners, contentBox: { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 } };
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

// Planche : grille de vignettes sur fond encre ou crème.
// cells = [{ img }], scaleTo = largeur cible (px) ou null pour taille réelle.
function makeSheet(cells, bg, outFile, { cols = 3, gap = 16, scaleTo = null } = {}) {
  const sized = cells.map((c) => {
    const img = scaleTo ? scaleImage(c.img, scaleTo, Math.round(c.img.height * scaleTo / c.img.width)) : c.img;
    return { img, w: img.width, h: img.height };
  });
  const colW = Math.max(...sized.map((c) => c.w));
  const rowH = Math.max(...sized.map((c) => c.h));
  const rows = Math.ceil(sized.length / cols);
  const W = cols * colW + (cols + 1) * gap, H = rows * rowH + (rows + 1) * gap;
  const sheet = new PNG({ width: W, height: H });
  const bgc = bg === 'ink' ? [0x1b, 0x1a, 0x2e] : [0xff, 0xf3, 0xdc];
  for (let i = 0; i < W * H; i++) { sheet.data[i * 4] = bgc[0]; sheet.data[i * 4 + 1] = bgc[1]; sheet.data[i * 4 + 2] = bgc[2]; sheet.data[i * 4 + 3] = 255; }
  sized.forEach((c, idx) => {
    const col = idx % cols, row = Math.floor(idx / cols);
    const ox = gap + col * (colW + gap) + Math.floor((colW - c.w) / 2);
    const oy = gap + row * (rowH + gap) + Math.floor((rowH - c.h) / 2);
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
      const s = (y * c.w + x) * 4;
      const al = c.img.data[s + 3] / 255;
      const d = ((oy + y) * W + ox + x) * 4;
      for (let k = 0; k < 3; k++) sheet.data[d + k] = Math.round(c.img.data[s + k] * al + bgc[k] * (1 - al));
      sheet.data[d + 3] = 255;
    }
  });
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
  for (const name of toRender) {
    const entry = (await import(`./portes.mjs?t=${Date.now()}`)).ITEMS[name];
    const W = entry.w * SS, H = entry.h * SS;

    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') console.error(`[navigateur:${msg.type()}] ${msg.text()}`);
    });
    page.on('pageerror', (err) => console.error(`[pageerror] ${err.message}`));

    await page.goto(`http://127.0.0.1:${port}/?item=${name}&w=${entry.w}&h=${entry.h}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__ready === true || typeof window.__error === 'string', null, { timeout: 90000 });
    const pageError = await page.evaluate(() => window.__error ?? null);
    if (pageError) { await context.close(); throw new Error(`${name} : ${pageError}`); }

    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const raw = await page.locator('#stage canvas').screenshot({ omitBackground: true, type: 'png' });
    await context.close();
    const big = PNG.sync.read(raw);
    if (big.width !== W || big.height !== H) throw new Error(`${name} : capture ${big.width}x${big.height} au lieu de ${W}x${H}`);
    const small = downsample(big, SS);

    const outFile = path.join(OUT_DIR, `${name}.png`);
    fs.writeFileSync(outFile, PNG.sync.write(small, { colorType: 6 }));
    const png = PNG.sync.read(fs.readFileSync(outFile));
    const info = analyse(png);
    const bytes = fs.statSync(outFile).size;
    const minMargin = Math.min(...Object.values(info.margins));
    const ok = png.width === entry.w && png.height === entry.h && png.colorType === 6 &&
      info.transparent > 0 && info.corners.every((a) => a === 0) && minMargin >= MIN_MARGIN && bytes <= MAX_BYTES;
    const line = {
      file: `${name}.png`, width: png.width, height: png.height, rgba: png.colorType === 6, bytes,
      margins: info.margins, contentBox: info.contentBox,
      opaquePct: +(100 * info.opaque / (entry.w * entry.h)).toFixed(1),
      transparentPct: +(100 * info.transparent / (entry.w * entry.h)).toFixed(1),
      cornerAlpha: info.corners, ok,
    };
    report.push(line);
    console.log(`${ok ? 'OK ' : 'KO '} ${name}.png  ${png.width}x${png.height}  ${bytes} o  marges L${info.margins.left} T${info.margins.top} R${info.margins.right} B${info.margins.bottom}  opaque ${line.opaquePct}%  coins ${info.corners.join(',')}`);
    if (!ok) failed = true;
    rendered.set(name, png);
  }

  if (preview && rendered.size) {
    const doors = ['porte_populaire_fermee', 'porte_bureau_fermee', 'porte_chic_fermee',
      'porte_populaire_ouverte', 'porte_bureau_ouverte', 'porte_chic_ouverte'];
    const indics = ['indicateur_haut', 'indicateur_bas', 'panneau_13'];
    const cellsOf = (ns) => ns.filter((n) => rendered.has(n)).map((n) => ({ img: rendered.get(n) }));
    for (const bg of ['ink', 'cream']) {
      if (cellsOf(doors).length) {
        makeSheet(cellsOf(doors), bg, path.join(previewDir, `portes_${bg}.png`), { cols: 3 });
        // Taille du jeu : porte affichée vers 170 px de large
        makeSheet(cellsOf(doors), bg, path.join(previewDir, `portes_petites_${bg}.png`), { cols: 3, gap: 12, scaleTo: 170 });
      }
      if (cellsOf(indics).length) {
        makeSheet(cellsOf(indics), bg, path.join(previewDir, `indicateurs_${bg}.png`), { cols: 3 });
        makeSheet(cellsOf(indics), bg, path.join(previewDir, `indicateurs_petits_${bg}.png`), { cols: 3, gap: 12, scaleTo: 110 });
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
