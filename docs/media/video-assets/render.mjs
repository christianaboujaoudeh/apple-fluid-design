// Renders film.html frame by frame into ../apple-fluid-design-promo.mp4 and ../thumbnail.png.
//   node render.mjs                 full render
//   node render.mjs --stills 3,12   PNG stills only (into ./stills-preview/, not committed)
// Needs ffmpeg on PATH and playwright-core (npm i playwright-core, or PW_CORE=<path to it>).
// CHROME_PATH picks the browser binary (Chromium or Edge).
import http from 'node:http';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_CORE || 'playwright-core');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const out = path.resolve(here, '..');
const FPS = 30;

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer(async (req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  let body;
  try { body = await readFile(file); } catch { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' }).end(body);
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--hide-scrollbars', '--force-color-profile=srgb'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, colorScheme: 'dark' });
await page.goto(`${base}/docs/media/video-assets/film.html?t=0`, { waitUntil: 'load' });
await page.evaluate(() => window.ready);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);
await page.evaluate(() => window.freezeFrames());

const stillsArg = process.argv.indexOf('--stills');
if (stillsArg > 0) {
  const dir = path.join(here, 'stills-preview'); await mkdir(dir, { recursive: true });
  for (const t of process.argv[stillsArg + 1].split(',').map(Number)) {
    await page.evaluate((tt) => window.render(tt), t);
    await page.screenshot({ path: path.join(dir, `t${String(t).padStart(5, '0')}.png`) });
  }
} else {
  const duration = await page.evaluate(() => window.DURATION);
  const frames = Math.round(duration * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', process.env.CRF || '22', '-tune', 'animation',
    '-r', String(FPS), '-movflags', '+faststart', path.join(out, 'apple-fluid-design-promo.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const started = Date.now();
  for (let i = 0; i < frames; i++) {
    await page.evaluate((tt) => window.render(tt), i / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 94 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${frames}  ${((Date.now() - started) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise((r, j) => ff.on('close', (c) => (c === 0 ? r() : j(new Error('ffmpeg exited ' + c)))));
  await page.goto(`${base}/docs/media/video-assets/film.html?thumb`, { waitUntil: 'load' });
  await page.evaluate(() => window.ready); await page.waitForTimeout(500);
  await page.evaluate(() => { window.freezeFrames(); window.renderThumb(); });
  await page.screenshot({ path: path.join(out, 'thumbnail.png') });
  console.log('done', frames, 'frames');
}
await browser.close();
server.close();
