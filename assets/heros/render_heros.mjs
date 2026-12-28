// SAUTEZ ! Ascenseur 13 — rendu des 3 sprites PNG du heros.
// Usage : node render_heros.mjs
// Prerequis : npm install three playwright sharp pngquant-bin && npx playwright install chromium
// Sortie : heros_repos.png, heros_saut.png, heros_rate.png (240x280, alpha 0 hors du personnage)

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { chromium } from 'playwright';
import sharp from 'sharp';
import pngquant from 'pngquant-bin'; // chemin du binaire pngquant installé par le paquet npm

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const VIEW = { width: 240, height: 280, pixelRatio: 2 };
const POSES = ['repos', 'saut', 'rate'];
const RAW_DIR = path.join(ROOT, '_raw');
const PREVIEW_DIR = path.join(ROOT, '_preview');

// ---------------------------------------------------------------------------
// 1. Petit serveur statique local (sert le dossier du script)
// ---------------------------------------------------------------------------
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.css': 'text/css; charset=utf-8',
};

const PAGE = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<title>Heros SAUTEZ</title>
<style>
  html, body { margin: 0; padding: 0; width: ${VIEW.width}px; height: ${VIEW.height}px; overflow: hidden; background: transparent; }
  canvas { display: block; width: ${VIEW.width}px; height: ${VIEW.height}px; }
</style>
<script type="importmap">
{ "imports": { "three": "/node_modules/three/build/three.module.js", "three/addons/": "/node_modules/three/examples/jsm/" } }
</script>
</head><body>
<script type="module">
  import { boot, VIEW } from '/heros_scene.js';
  window.__heroApi = boot(document.body);
  window.__heroView = VIEW;
</script>
</body></html>`;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/' || url.pathname === '/index.html') {
    res.writeHead(200, { 'content-type': MIME['.html'], 'cache-control': 'no-store' });
    res.end(PAGE);
    return;
  }
  const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
  const file = path.normalize(path.join(ROOT, rel));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404); res.end('not found'); return;
  }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(file).pipe(res);
});

const port = await new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server.address().port)));

// ---------------------------------------------------------------------------
// 2. Chromium headless : rendu WebGL alpha, capture 2x
// ---------------------------------------------------------------------------
const browser = await chromium.launch({
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'],
});
const context = await browser.newContext({
  viewport: { width: VIEW.width, height: VIEW.height },
  deviceScaleFactor: VIEW.pixelRatio,
});
const page = await context.newPage();
const logs = [];
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`));
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__heroApi && window.__heroApi.renderPose, null, { timeout: 30000 });

// cadrage commun aux 3 poses (même échelle, marges >= 13 px)
const fit = await page.evaluate(() => {
  const f = window.__heroApi.fitAll();
  return { distance: f.distance };
});

fs.mkdirSync(RAW_DIR, { recursive: true });
fs.mkdirSync(PREVIEW_DIR, { recursive: true });

const summary = [];
for (const pose of POSES) {
  const info = await page.evaluate((p) => window.__heroApi.renderPose(p), pose);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const rawPath = path.join(RAW_DIR, `heros_${pose}_480x560.png`);
  await page.screenshot({ path: rawPath, omitBackground: true, type: 'png' });
  // réduction propre 480x560 -> 240x280 (Lanczos), alpha conservé ; master truecolor gardé dans _raw/
  const truePath = path.join(RAW_DIR, `heros_${pose}_240x280_truecolor.png`);
  await sharp(rawPath).resize(VIEW.width, VIEW.height, { kernel: 'lanczos3', fit: 'fill' }).png({ compressionLevel: 9 }).toFile(truePath);
  // PNG final : quantifié 48 couleurs + transparence alpha (tRNS) avec pngquant (paquet npm pngquant-bin)
  // -> ~5,0 à 5,7 Ko au lieu de ~40 Ko, aspect identique à 1× (retirer cette étape pour livrer le truecolor)
  const outPath = path.join(ROOT, `heros_${pose}.png`);
  let quantized = false;
  if (typeof pngquant === 'string' && fs.existsSync(pngquant)) {
    const r = spawnSync(pngquant, ['--force', '--output', outPath, '--colors', '48', '--floyd=0.3', '--speed', '1', truePath], { stdio: ['ignore', 'ignore', 'ignore'] });
    quantized = r.status === 0 && fs.existsSync(outPath);
  }
  if (!quantized) {
    // repli sans pngquant : palette 256 couleurs via sharp (~9 Ko, même aspect à 1×)
    await sharp(truePath).png({ palette: true, colours: 256, quality: 100, effort: 10, dither: 0.5, compressionLevel: 9 }).toFile(outPath);
  }

  // controle : taille, alpha, boîte visible, marges (après décodage du PNG final)
  const meta = await sharp(outPath).metadata();
  const { data, info: raw } = await sharp(outPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let minX = raw.width, minY = raw.height, maxX = -1, maxY = -1, opaque = 0, semi = 0;
  for (let y = 0; y < raw.height; y++) {
    for (let x = 0; x < raw.width; x++) {
      const a = data[(y * raw.width + x) * 4 + 3];
      if (a > 0) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (a === 255) opaque++; else semi++;
      }
    }
  }
  const corner = [0, 1, 2, 3].map((i) => {
    const x = i % 2 ? raw.width - 1 : 0; const y = i < 2 ? 0 : raw.height - 1;
    return data[(y * raw.width + x) * 4 + 3];
  });
  const rec = {
    pose,
    file: path.basename(outPath),
    size: `${meta.width}x${meta.height}`,
    channels: meta.channels,
    hasAlpha: meta.hasAlpha,
    cornersAlpha: corner,
    visibleBox: { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 },
    margins: { left: minX, right: raw.width - 1 - maxX, top: minY, bottom: raw.height - 1 - maxY },
    opaquePx: opaque, semiPx: semi,
    bytes: fs.statSync(outPath).size,
    bboxMargins: info.margins,
  };
  summary.push(rec);
  console.log(JSON.stringify(rec));
}

if (logs.length) console.log('--- console navigateur ---\n' + logs.join('\n'));

await browser.close();
server.close();

// ---------------------------------------------------------------------------
// 3. Planches de contrôle (non livrées) pour inspection visuelle
// ---------------------------------------------------------------------------
const INK = { r: 0x1b, g: 0x1a, b: 0x2e, alpha: 1 };
const CREAM = { r: 0xff, g: 0xf3, b: 0xdc, alpha: 1 };
const MINT = { r: 0x22, g: 0xc7, b: 0xa9, alpha: 1 };

async function sheet(name, bg, scale) {
  const gap = 16;
  const sw = VIEW.width * scale, sh = VIEW.height * scale;
  const W = gap + POSES.length * (sw + gap), H = sh + gap * 2;
  const layers = [];
  for (let i = 0; i < POSES.length; i++) {
    const buf = await sharp(path.join(ROOT, `heros_${POSES[i]}.png`))
      .resize(sw, sh, { kernel: scale > 1 ? 'nearest' : 'lanczos3' })
      .png().toBuffer();
    layers.push({ input: buf, left: gap + i * (sw + gap), top: gap });
  }
  await sharp({ create: { width: W, height: H, channels: 4, background: bg } })
    .composite(layers).png().toFile(path.join(PREVIEW_DIR, name));
}
await sheet('planche_ink_1x.png', INK, 1);
await sheet('planche_ink_2x.png', INK, 2);
await sheet('planche_cream_1x.png', CREAM, 1);
await sheet('planche_mint_1x.png', MINT, 1);

// aperçu "en jeu" : écran 360x640 (x2 = 720x1280) fond encre, sprites à leur taille réelle 2x
{
  const bg = await sharp({ create: { width: 720, height: 1280, channels: 4, background: INK } }).png().toBuffer();
  const layers = [];
  for (let i = 0; i < POSES.length; i++) {
    layers.push({ input: path.join(ROOT, `heros_${POSES[i]}.png`), left: 20 + i * 235, top: 500 });
  }
  await sharp(bg).composite(layers).png().toFile(path.join(PREVIEW_DIR, 'apercu_jeu_720x1280.png'));
  // et à taille écran réelle (moitié) pour la lisibilité "petit"
  await sharp(path.join(PREVIEW_DIR, 'apercu_jeu_720x1280.png')).resize(360, 640, { kernel: 'lanczos3' })
    .png().toFile(path.join(PREVIEW_DIR, 'apercu_jeu_360x640.png'));
}

fs.writeFileSync(path.join(PREVIEW_DIR, 'resume.json'), JSON.stringify({ fit, summary }, null, 2));
console.log('OK — sprites:', POSES.map((p) => `heros_${p}.png`).join(', '));
