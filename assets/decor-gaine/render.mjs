// SAUTEZ ! Ascenseur 13 — fond de gaine : rendu des 2 PNG opaques 720x1280.
// Usage : node assets/decor-gaine/render.mjs [--out dossier]
// Prérequis : cd assets/decor-gaine && npm install && npx playwright install chromium
//
// Chaque ambiance (jour, panne) est rendue en WebGL à 2x (1440x2560), capturée
// par Chromium headless, puis réduite par moyenne 2x2 (anticrénelage propre).
// Contrôles : taille 720x1280, PNG opaque (alpha 255 partout), poids.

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
const WIDTH = 720;
const HEIGHT = 1280;
const VARIANTS = [
  { mode: 'jour', file: 'gaine_jour.png' },
  { mode: 'panne', file: 'gaine_panne.png' },
];

const args = process.argv.slice(2);
let OUT_DIR = __dirname;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') OUT_DIR = path.resolve(args[++i]);
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json',
};

const pageHtml = (mode) => `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Gaine — SAUTEZ ! Ascenseur 13</title>
<style>
  html, body { margin: 0; padding: 0; background: #000; overflow: hidden; }
  #stage { width: ${WIDTH * SS}px; height: ${HEIGHT * SS}px; background: #000; }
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
  import { buildGaine } from '/assets/decor-gaine/decor-gaine.js';
  try {
    const result = await buildGaine({ mode: '${mode}', width: ${WIDTH}, height: ${HEIGHT}, ss: ${SS} });
    window.__GAINE__ = result;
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
      const mode = url.searchParams.get('mode') === 'panne' ? 'panne' : 'jour';
      res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-store' });
      res.end(pageHtml(mode));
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

// Réduction 2x2 : moyenne simple (image opaque, pas d'alpha à gérer).
function downsample(src, factor) {
  const W = src.width / factor, H = src.height / factor;
  const out = new PNG({ width: W, height: H });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let r = 0, g = 0, b = 0;
    for (let dy = 0; dy < factor; dy++) for (let dx = 0; dx < factor; dx++) {
      const i = ((y * factor + dy) * src.width + (x * factor + dx)) * 4;
      r += src.data[i]; g += src.data[i + 1]; b += src.data[i + 2];
    }
    const n = factor * factor, o = (y * W + x) * 4;
    // léger tramage déterministe (±0,5 niveau) pour éviter les bandes dans les dégradés sombres
    const d = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
    const j = (d - Math.floor(d)) - 0.5;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const dj = lum / n < 80 ? j : 0; // tramage seulement dans les zones sombres (bandes visibles)
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v + dj)));
    out.data[o] = clamp(r / n);
    out.data[o + 1] = clamp(g / n);
    out.data[o + 2] = clamp(b / n);
    out.data[o + 3] = 255;
  }
  return out;
}

function analyse(png) {
  const { width: W, height: H, data } = png;
  let notOpaque = 0, minL = 255, maxL = 0, sumL = 0, sumS = 0;
  for (let i = 0; i < W * H; i++) {
    if (data[i * 4 + 3] !== 255) notOpaque++;
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (l < minL) minL = l; if (l > maxL) maxL = l;
    sumL += l; sumS += mx === 0 ? 0 : (mx - mn) / mx;
  }
  const n = W * H;
  // contraste grossier de la zone centrale (sprites) : écart-type de luminance
  let cSum = 0, cSq = 0, cN = 0;
  for (let y = Math.floor(H * 0.2); y < Math.floor(H * 0.8); y++) {
    for (let x = Math.floor(W * 0.3); x < Math.floor(W * 0.7); x++) {
      const i = (y * W + x) * 4;
      const l = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      cSum += l; cSq += l * l; cN++;
    }
  }
  const cMean = cSum / cN;
  return {
    notOpaque,
    meanLuma: +(sumL / n).toFixed(1),
    minLuma: +minL.toFixed(1),
    maxLuma: +maxL.toFixed(1),
    meanSat: +(sumS / n).toFixed(3),
    centerLuma: +cMean.toFixed(1),
    centerStd: +Math.sqrt(Math.max(0, cSq / cN - cMean * cMean)).toFixed(1),
  };
}

fs.mkdirSync(OUT_DIR, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: [
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist', '--enable-webgl', '--force-color-profile=srgb', '--hide-scrollbars',
  ],
});

let failed = false;
const report = [];
try {
  for (const v of VARIANTS) {
    const W = WIDTH * SS, H = HEIGHT * SS;
    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') console.error(`[navigateur:${msg.type()}] ${msg.text()}`);
    });
    page.on('pageerror', (err) => console.error(`[pageerror] ${err.message}`));

    await page.goto(`http://127.0.0.1:${port}/?mode=${v.mode}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__ready === true || typeof window.__error === 'string', null, { timeout: 90000 });
    const pageError = await page.evaluate(() => window.__error ?? null);
    if (pageError) { await context.close(); throw new Error(`${v.mode} : ${pageError}`); }

    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const raw = await page.locator('#stage canvas').screenshot({ omitBackground: false, type: 'png' });
    await context.close();
    const big = PNG.sync.read(raw);
    if (big.width !== W || big.height !== H) throw new Error(`${v.mode} : capture ${big.width}x${big.height} au lieu de ${W}x${H}`);
    const small = downsample(big, SS);

    const outFile = path.join(OUT_DIR, v.file);
    fs.writeFileSync(outFile, PNG.sync.write(small, { colorType: 6 }));
    const png = PNG.sync.read(fs.readFileSync(outFile));
    const info = analyse(png);
    const bytes = fs.statSync(outFile).size;
    const ok = png.width === WIDTH && png.height === HEIGHT && png.colorType === 6 && info.notOpaque === 0;
    const line = { file: v.file, mode: v.mode, width: png.width, height: png.height, rgba: png.colorType === 6, bytes, opaque: info.notOpaque === 0, ...info, ok };
    report.push(line);
    console.log(`${ok ? 'OK ' : 'KO '} ${v.file}  ${png.width}x${png.height}  ${bytes} o  opaque=${info.notOpaque === 0}  luma moy ${info.meanLuma} (centre ${info.centerLuma}, écart-type centre ${info.centerStd})  saturation moy ${info.meanSat}`);
    if (!ok) failed = true;
  }
  fs.mkdirSync(path.join(__dirname, '_preview'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, '_preview', 'resume.json'), JSON.stringify(report, null, 2));
} catch (err) {
  failed = true;
  console.error(err);
} finally {
  await browser.close();
  server.close();
}
process.exit(failed ? 1 : 0);
