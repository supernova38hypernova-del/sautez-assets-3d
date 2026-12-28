// SAUTEZ ! Ascenseur 13 — passagers : capture des 4 PNG via Chromium headless (Playwright)
// Usage : node assets/passagers/render-passagers.mjs [mamie presse chien ado]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..'); // racine qui contient node_modules/
const CHARS = ['mamie', 'presse', 'chien', 'ado'];
const wanted = process.argv.slice(2).filter((a) => CHARS.includes(a));
const list = wanted.length ? wanted : CHARS;
const MIN_MARGIN = 8;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json',
};

const server = http.createServer((req, res) => {
  try {
    const u = new URL(req.url, 'http://localhost');
    const fp = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404); res.end('not found'); return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(fp).pipe(res);
  } catch (e) {
    res.writeHead(500); res.end(String(e));
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 160, height: 210 }, deviceScaleFactor: 1 });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(`[page ${m.type()}]`, m.text()); });
page.on('pageerror', (e) => console.error('[pageerror]', e.message));

let failed = false;
for (const name of list) {
  await page.goto(`http://127.0.0.1:${port}/assets/passagers/render.html?char=${name}`);
  await page.waitForFunction(() => window.__ready === true || window.__error, null, { timeout: 90000 });
  const err = await page.evaluate(() => window.__error || null);
  if (err) { console.error(`✗ ${name} : ${err}`); failed = true; continue; }
  const out = path.join(__dirname, `passager_${name}.png`);
  await page.locator('#stage canvas').screenshot({ path: out, omitBackground: true });

  // contrôle : taille, alpha, marges, alpha du fond
  const png = PNG.sync.read(fs.readFileSync(out));
  const { width: W, height: H, data } = png;
  let minX = W, maxX = -1, minY = H, maxY = -1, solid = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = data[(y * W + x) * 4 + 3];
    if (a > 6) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    if (a > 200) solid++;
  }
  const m = { left: minX, right: W - 1 - maxX, top: minY, bottom: H - 1 - maxY };
  const corners = [0, W - 1, (H - 1) * W, H * W - 1].map((i) => data[i * 4 + 3]);
  const ok = W === 160 && H === 210 && Math.min(m.left, m.right, m.top, m.bottom) >= MIN_MARGIN && corners.every((a) => a === 0);
  console.log(`${ok ? '✓' : '✗'} passager_${name}.png  ${W}x${H}  marges L${m.left} R${m.right} T${m.top} B${m.bottom}  opaque ${(100 * solid / (W * H)).toFixed(1)}%  coins alpha ${corners.join(',')}`);
  if (!ok) failed = true;
}

await browser.close();
server.close();
process.exit(failed ? 1 : 0);
