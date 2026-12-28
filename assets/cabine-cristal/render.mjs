// Rend la cabine Cristal en PNG transparent 600x840 avec Chromium headless.
// Usage : node assets/cabine-cristal/render.mjs [sortie.png]
// Prérequis : cd assets/cabine-cristal && npm install && npx playwright install chromium

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';

const require = createRequire(import.meta.url);
// Racine du paquet three, que node_modules soit ici ou à la racine du dépôt.
const THREE_ROOT = path.resolve(path.dirname(require.resolve('three')), '..');
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.resolve(process.argv[2] ?? path.join(__dirname, 'cabine-cristal.png'));
const WIDTH = 600;
const HEIGHT = 840;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const pageHtml = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Cabine Cristal — SAUTEZ ! Ascenseur 13</title>
<style>
  @font-face {
    font-family: "Fraunces";
    src: url("https://raw.githubusercontent.com/google/fonts/main/ofl/fraunces/Fraunces%5BSOFT%2CWONK%2Copsz%2Cwght%5D.ttf") format("truetype");
    font-weight: 100 900;
    font-style: normal;
  }
  @font-face {
    font-family: "Abril Fatface";
    src: url("https://raw.githubusercontent.com/google/fonts/main/ofl/abrilfatface/AbrilFatface-Regular.ttf") format("truetype");
    font-weight: 400;
    font-style: normal;
  }
  html, body { margin: 0; padding: 0; background: transparent; overflow: hidden; }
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
<script type="module">
  import { buildCabineCristal } from '/assets/cabine-cristal/cabine-cristal.js';
  try {
    const result = await buildCabineCristal({ width: ${WIDTH}, height: ${HEIGHT} });
    document.body.appendChild(result.renderer.domElement);
    window.__CABINE__ = result;
    window.__READY__ = true;
  } catch (err) {
    console.error(err);
    window.__ERROR__ = String(err && err.stack || err);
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
    if (rel.startsWith('__three/')) {
      base = THREE_ROOT;
      rel = rel.slice('__three/'.length);
    }
    const filePath = path.resolve(base, rel);
    if (!filePath.startsWith(base + path.sep)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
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

const browser = await chromium.launch({
  headless: true,
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--enable-webgl',
    '--force-color-profile=srgb',
    '--hide-scrollbars',
  ],
});

let failed = false;
try {
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') console.error(`[navigateur:${msg.type()}] ${msg.text()}`);
  });
  page.on('pageerror', (err) => console.error(`[pageerror] ${err.message}`));

  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__READY__ === true || typeof window.__ERROR__ === 'string', null, { timeout: 60000 });
  const pageError = await page.evaluate(() => window.__ERROR__ ?? null);
  if (pageError) throw new Error(pageError);

  // Redessine juste avant la capture.
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => { window.__CABINE__.render(); requestAnimationFrame(resolve); })));

  const raw = await page.locator('canvas#scene').screenshot({ omitBackground: true, type: 'png' });
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, raw);

  // Contrôles : dimensions, RGBA, alpha 0 présent, marges >= 8 px, poids raisonnable.
  const png = PNG.sync.read(fs.readFileSync(OUT));
  let minX = png.width, minY = png.height, maxX = -1, maxY = -1, transparent = 0, opaque = 0;
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      const a = png.data[(y * png.width + x) * 4 + 3];
      if (a === 0) transparent++;
      if (a === 255) opaque++;
      if (a > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const margins = { left: minX, top: minY, right: png.width - 1 - maxX, bottom: png.height - 1 - maxY };
  const bytes = fs.statSync(OUT).size;
  console.log(JSON.stringify({
    file: OUT,
    width: png.width,
    height: png.height,
    rgba: png.colorType === 6,
    bytes,
    transparentPixels: transparent,
    opaquePixels: opaque,
    contentBox: { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 },
    margins,
  }, null, 2));
  if (png.width !== WIDTH || png.height !== HEIGHT) throw new Error('Mauvaise taille de PNG');
  if (png.colorType !== 6) throw new Error('Le PNG doit être RGBA');
  if (transparent === 0) throw new Error('Le fond n’est pas transparent');
  if (Math.min(...Object.values(margins)) < 8) throw new Error('Marge inférieure à 8 px');
  if (bytes > 600 * 1024) throw new Error('PNG trop lourd (> 600 Ko)');
} catch (err) {
  failed = true;
  console.error(err);
} finally {
  await browser.close();
  server.close();
}
process.exit(failed ? 1 : 0);
