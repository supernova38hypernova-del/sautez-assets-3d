// SAUTEZ ! Ascenseur 13 — objets des twists : rendu des PNG transparents 220x220.
// Usage : node assets/objets-twists/render.mjs [noms...] [--out dossier] [--no-preview]
// Prérequis : cd assets/objets-twists && npm install && npx playwright install chromium
//
// Chaque objet est rendu à 440x440 (WebGL, MSAA, alpha), capturé par Chromium headless,
// puis réduit en 220x220 par moyenne 2x2 en alpha prémultiplié (anticrénelage propre).
// Contrôles : taille, RGBA, coins alpha 0, marges, poids. Planches de contrôle sur fond
// encre et fond crème écrites dans _preview/.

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

const SIZE = 220;
const SS = 2;
const BUF = SIZE * SS;
const MIN_MARGIN = 8;
const names = ['valise_fermee', 'valise_lingots', 'porte_cale', 'bonde_foule', 'panneau_panne', 'seau_peinture', 'banane_pelee'];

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

const pageHtml = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Objets des twists — SAUTEZ ! Ascenseur 13</title>
<style>
  html, body { margin: 0; padding: 0; background: transparent; overflow: hidden; }
  #stage { width: ${BUF}px; height: ${BUF}px; background: transparent; }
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
  import { OBJETS } from '/assets/objets-twists/objets.mjs';
  import { renderObjet, SIZE, SS } from '/assets/objets-twists/lib.mjs';
  const name = new URLSearchParams(location.search).get('objet') || 'valise_fermee';
  try {
    const entry = OBJETS[name];
    if (!entry) throw new Error('Objet inconnu : ' + name);
    renderObjet(entry.build, { size: SIZE * SS, margin: 20 * SS });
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

// Réduction 2x2 en alpha prémultiplié : couleur pondérée par l'alpha, puis dé-multipliée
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

// Planche de contrôle : objets sur fond encre ou crème (alpha composité)
function makeSheet(files, bg, outFile) {
  const cols = 4, rows = Math.ceil(files.length / cols), gap = 14;
  const W = cols * SIZE + (cols + 1) * gap, H = rows * SIZE + (rows + 1) * gap;
  const sheet = new PNG({ width: W, height: H });
  const bgc = bg === 'ink' ? [0x1b, 0x1a, 0x2e] : [0xff, 0xf3, 0xdc];
  for (let i = 0; i < W * H; i++) { sheet.data[i * 4] = bgc[0]; sheet.data[i * 4 + 1] = bgc[1]; sheet.data[i * 4 + 2] = bgc[2]; sheet.data[i * 4 + 3] = 255; }
  files.forEach((file, idx) => {
    const img = PNG.sync.read(fs.readFileSync(file));
    const ox = gap + (idx % cols) * (SIZE + gap), oy = gap + Math.floor(idx / cols) * (SIZE + gap);
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      const s = (y * SIZE + x) * 4;
      const al = img.data[s + 3] / 255;
      const d = ((oy + y) * W + ox + x) * 4;
      for (let c = 0; c < 3; c++) sheet.data[d + c] = Math.round(img.data[s + c] * al + bgc[c] * (1 - al));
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
const renderedFiles = [];
try {
  for (const name of toRender) {
    // Une page neuve par objet : le contexte WebGL de l'objet précédent est libéré.
    const context = await browser.newContext({ viewport: { width: BUF, height: BUF }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') console.error(`[navigateur:${msg.type()}] ${msg.text()}`);
    });
    page.on('pageerror', (err) => console.error(`[pageerror] ${err.message}`));

    await page.goto(`http://127.0.0.1:${port}/?objet=${name}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__ready === true || typeof window.__error === 'string', null, { timeout: 90000 });
    const pageError = await page.evaluate(() => window.__error ?? null);
    if (pageError) { await context.close(); throw new Error(`${name} : ${pageError}`); }

    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const raw = await page.locator('#stage canvas').screenshot({ omitBackground: true, type: 'png' });
    await context.close();
    const big = PNG.sync.read(raw);
    if (big.width !== BUF || big.height !== BUF) throw new Error(`${name} : capture ${big.width}x${big.height} au lieu de ${BUF}x${BUF}`);
    const small = downsample(big, SS);

    const outFile = path.join(OUT_DIR, `${name}.png`);
    fs.writeFileSync(outFile, PNG.sync.write(small, { colorType: 6 }));
    const png = PNG.sync.read(fs.readFileSync(outFile));
    const info = analyse(png);
    const bytes = fs.statSync(outFile).size;
    const minMargin = Math.min(...Object.values(info.margins));
    const ok = png.width === SIZE && png.height === SIZE && png.colorType === 6 && info.transparent > 0 &&
      info.corners.every((a) => a === 0) && minMargin >= MIN_MARGIN;
    const line = {
      file: `${name}.png`, width: png.width, height: png.height, rgba: png.colorType === 6, bytes,
      margins: info.margins, contentBox: info.contentBox,
      opaquePct: +(100 * info.opaque / (SIZE * SIZE)).toFixed(1),
      transparentPct: +(100 * info.transparent / (SIZE * SIZE)).toFixed(1),
      semiPct: +(100 * info.semi / (SIZE * SIZE)).toFixed(1),
      cornerAlpha: info.corners, ok,
    };
    report.push(line);
    console.log(`${ok ? 'OK ' : 'KO '} ${name}.png  ${png.width}x${png.height}  ${bytes} o  marges L${info.margins.left} T${info.margins.top} R${info.margins.right} B${info.margins.bottom}  opaque ${line.opaquePct}%  coins ${info.corners.join(',')}`);
    if (!ok) failed = true;
    renderedFiles.push(outFile);
  }

  if (preview) {
    makeSheet(renderedFiles, 'ink', path.join(previewDir, 'planche_encre.png'));
    makeSheet(renderedFiles, 'cream', path.join(previewDir, 'planche_creme.png'));
    fs.writeFileSync(path.join(previewDir, 'resume.json'), JSON.stringify(report, null, 2));
    console.log(`Planches : ${path.join(previewDir, 'planche_encre.png')} et planche_creme.png (${renderedFiles.length} objets)`);
  }
} catch (err) {
  failed = true;
  console.error(err);
} finally {
  await browser.close();
  server.close();
}
process.exit(failed ? 1 : 0);
