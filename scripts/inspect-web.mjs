#!/usr/bin/env node
// Measures a rendered web page: the evidence behind "Verified" in a web design review.
//
//   node scripts/inspect-web.mjs http://localhost:3000 --out ./inspection
//   node scripts/inspect-web.mjs path/to/page.html
//   node scripts/inspect-web.mjs page.html --click '#open-sheet'     # inspect an opened state
//
// Screenshots at 375, 768 and 1280 px in light and dark, then checks: text contrast, target size,
// accessible names, horizontal overflow, text size, translucent surfaces, and whether the page
// honors reduced motion, reduced transparency and increased contrast.
//
// Needs playwright-core or playwright (in the current project, or PW_CORE=<path to the package>)
// and a Chromium-based browser (Playwright's own, installed Chrome or Edge, or CHROME_PATH).
// Exit code: 0 no failures, 1 failures found, 2 could not run.
// It clicks only what --click names (repeatable, in order). Point it at your own build.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const die = (msg) => { console.error(msg); process.exit(2); };
const args = process.argv.slice(2);
let target, out = 'inspection';
const clicks = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') out = args[++i] ?? die('--out needs a folder');
  else if (args[i] === '--click') clicks.push(args[++i] ?? die('--click needs a CSS selector'));
  else if (args[i].startsWith('--')) die(`unknown option ${args[i]}`);
  else target = args[i];
}
if (!target) die('usage: node inspect-web.mjs <url or html file> [--out folder] [--click selector]');
let url = target;
if (!/^https?:\/\//.test(target)) {
  if (!existsSync(target)) die(`file not found: ${target}`);
  url = pathToFileURL(path.resolve(target)).href;
}

function loadPlaywright() {
  const from = [createRequire(path.join(process.cwd(), 'x.js')), createRequire(import.meta.url)];
  for (const name of [process.env.PW_CORE && path.resolve(process.env.PW_CORE), 'playwright-core', 'playwright'].filter(Boolean))
    for (const req of from) try { return req(name).chromium; } catch { /* try the next one */ }
  die('playwright-core not found. Run: npm install --no-save playwright-core   (or set PW_CORE)');
}
async function launch(chromium) {
  const tries = process.env.CHROME_PATH ? [{ executablePath: process.env.CHROME_PATH }] : [{}, { channel: 'chrome' }, { channel: 'msedge' }];
  let last;
  for (const t of tries) try { return await chromium.launch(t); } catch (e) { last = e; }
  die(`no Chromium-based browser could start. Set CHROME_PATH.\n${String(last).split('\n')[0]}`);
}

// Runs inside the page.
function measure() {
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const cache = new Map();
  const rgba = (css) => {
    if (!cache.has(css)) {
      const m = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/.exec(css);
      if (m) cache.set(css, [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]]);
      else { // color(), oklch(), color-mix() results: let the browser convert
        ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = css; ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data; cache.set(css, [d[0], d[1], d[2], d[3] / 255]);
      }
    }
    return cache.get(css);
  };
  const over = (t, b) => [0, 1, 2].map((i) => t[i] * t[3] + b[i] * (1 - t[3])).concat(1);
  const lum = (c) => { const l = c.slice(0, 3).map((x) => ((x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const name = (el) => {
    const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    const txt = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30);
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${cls}${txt ? ` "${txt}"` : ''}`;
  };
  const blurOf = (s) => { const v = s.backdropFilter || s.webkitBackdropFilter; return v && v !== 'none' ? v : null; };
  const visible = (el) => {
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const r = el.getBoundingClientRect(); if (r.width <= 1 || r.height <= 1) return false; // 1px = visually hidden text
    return getComputedStyle(el).clipPath !== 'inset(50%)';
  };
  const canvasBg = matchMedia('(prefers-color-scheme: dark)').matches && /dark/.test(getComputedStyle(document.documentElement).colorScheme) ? [18, 18, 18, 1] : [255, 255, 255, 1];

  // Backdrop candidates for an element. A fixed, sticky or blurred translucent layer can have
  // anything scroll beneath it, so it is measured for any backdrop from black to white.
  // A picture that sits behind text without being its ancestor cannot be measured from CSS.
  const media = [...document.querySelectorAll('svg, img, canvas, video')].filter(visible).map((m) => [m, m.getBoundingClientRect()]);
  const behind = (el) => {
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const hit = media.filter(([m, b]) => x > b.left && x < b.right && y > b.top && y < b.bottom && !el.contains(m)).map(([m]) => m);
    return (solid) => hit.some((m) => !solid || solid.contains(m)); // an opaque layer in between hides it
  };
  const backdrops = (el) => {
    const onPicture = behind(el); let solid = null;
    const layers = []; let floats = false, opaque = false, alpha = 1;
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.backgroundImage !== 'none') return { skip: 'text over an image or gradient' };
      if (s.mixBlendMode !== 'normal' || s.filter !== 'none') return { skip: 'text under a filter or blend mode' };
      alpha *= +s.opacity;
      const c = rgba(s.backgroundColor);
      if (c[3] > 0 && !opaque) layers.push(c);
      if (c[3] === 1 && !opaque) { opaque = true; solid = e; }
      if (!opaque && (blurOf(s) || (layers.length && /fixed|sticky/.test(s.position)))) floats = true;
    }
    if (alpha < 1) return { skip: 'text inside a partly transparent element' };
    if (onPicture(solid)) return { skip: 'text over a picture' };
    const bases = opaque ? [layers.pop()] : [canvasBg];
    if (floats) bases.splice(0, 1, [0, 0, 0, 1], [255, 255, 255, 1]);
    return { floats, colors: bases.map((b) => layers.reduceRight((acc, l) => over(l, acc), b)) };
  };

  const contrast = new Map(), skipped = {}, small = new Map();
  let texts = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode, el = node.parentElement;
    if (!node.nodeValue.trim() || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TITLE|DESC|OPTION)$/i.test(el.tagName) || el.closest('svg') || !visible(el)) continue;
    if (el.closest(':disabled, [aria-disabled="true"]')) continue; // WCAG exempts inactive controls
    texts++;
    const s = getComputedStyle(el), px = parseFloat(s.fontSize);
    if (px < 11) small.set(name(el), +px.toFixed(1));
    const b = backdrops(el);
    if (b.skip) { skipped[b.skip] = (skipped[b.skip] || 0) + 1; continue; }
    const fg = rgba(s.color);
    // Lighter than one extreme and darker than the other: some backdrop in between hides the text.
    const crosses = new Set(b.colors.map((bg) => lum(over(fg, bg)) > lum(bg))).size > 1;
    const r = crosses ? 1 : Math.min(...b.colors.map((bg) => ratio(over(fg, bg), bg)));
    const need = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5;
    if (r < need) contrast.set(name(el), { ratio: Math.floor(r * 100) / 100, need, color: s.color, floating: b.floats });
  }

  const targets = [], unnamed = [];
  for (const el of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=switch], [role=menuitem], [role=checkbox]')) {
    if (!visible(el)) continue;
    const label = el.labels?.[0], box = el.getBoundingClientRect(), lb = label?.getBoundingClientRect();
    const w = Math.max(box.width, lb?.width || 0), h = Math.max(box.height, lb?.height || 0);
    const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline'; // links in a sentence are exempt
    if (!inline && (w < 43.5 || h < 43.5)) targets.push({ el: name(el), w: Math.round(w), h: Math.round(h) });
    const ref = (el.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean).map((id) => document.getElementById(id)?.textContent || '').join('');
    const own = /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ? (/^(submit|button|reset)$/.test(el.type) ? el.value || el.type : el.type === 'image' ? el.alt : '')
      : el.textContent.trim() || [...el.querySelectorAll('img[alt], [aria-label], svg title')].map((x) => x.getAttribute('alt') || x.getAttribute('aria-label') || x.textContent).join('');
    if (![el.getAttribute('aria-label'), ref, label?.textContent, own, el.title].some((x) => x && x.trim())) unnamed.push(name(el) + (el.type && el.tagName === 'INPUT' ? ` [type=${el.type}]` : ''));
  }

  const glass = [];
  for (const el of document.querySelectorAll('*')) {
    const s = getComputedStyle(el), v = blurOf(s);
    if (!v || !visible(el)) continue;
    // Chrome floats (fixed, sticky, top layer) or is a dialog/popover. Anything else is likely content.
    let floating = false, nested = false;
    for (let e = el; e; e = e.parentElement) {
      if (/fixed|sticky/.test(getComputedStyle(e).position) || e.matches('dialog, [popover], [role=dialog], [role=menu]')) floating = true;
      if (e !== el && blurOf(getComputedStyle(e))) nested = true;
    }
    glass.push({ el: name(el), filter: v, floating, nested });
  }
  const running = document.getAnimations().filter((a) => {
    if (a.playState !== 'running') return false;
    const t = a.effect?.getComputedTiming(); return t && (t.iterations === Infinity || t.activeDuration > 250);
  }).map((a) => `${a.animationName || a.transitionProperty || 'script animation'} on ${a.effect.target ? name(a.effect.target) : '?'}`);
  const de = document.documentElement;
  return {
    texts, skipped, contrast: [...contrast].map(([el, v]) => ({ el, ...v })), small: [...small].map(([el, px]) => ({ el, px })), targets, unnamed, glass,
    running: [...new Set(running)], overflow: Math.max(0, de.scrollWidth - de.clientWidth), lang: de.lang, title: document.title,
    imgs: [...document.images].filter((i) => !i.hasAttribute('alt') && visible(i)).map(name),
  };
}

const browser = await launch(loadPlaywright());
await mkdir(out, { recursive: true });
const runs = [];
for (const w of [375, 768, 1280]) for (const scheme of ['light', 'dark']) runs.push({ id: `${w}-${scheme}`, w, scheme });
runs.push({ id: 'reduced-motion', w: 375, scheme: 'light', media: ['prefers-reduced-motion', 'reduce'] },
  { id: 'reduced-transparency', w: 375, scheme: 'light', media: ['prefers-reduced-transparency', 'reduce'] },
  { id: 'more-contrast', w: 375, scheme: 'light', media: ['prefers-contrast', 'more'] });

async function run(r) {
  const context = await browser.newContext({ viewport: { width: r.w, height: r.w < 768 ? 812 : 900 }, colorScheme: r.scheme, hasTouch: r.w < 1280, deviceScaleFactor: 1 });
  try {
    const page = await context.newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    if (r.media) await (await context.newCDPSession(page)).send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: r.scheme }, { name: r.media[0], value: r.media[1] }] });
    const res = await page.goto(url, { waitUntil: 'load', timeout: 20000 });
    if (res && res.status() >= 400) throw new Error(`HTTP ${res.status()}`);
    await page.waitForTimeout(1200); // let entrance animations and client rendering settle
    for (const c of clicks) { await page.click(c, { timeout: 5000 }); await page.waitForTimeout(700); }
    const honored = r.media ? await page.evaluate(([k, v]) => matchMedia(`(${k}: ${v})`).matches, r.media) : true;
    const data = await page.evaluate(measure);
    await page.screenshot({ path: path.join(out, `${r.id}.png`), fullPage: r.w !== 768 });
    return { ...r, ...data, errors, honored };
  } finally { await context.close(); }
}
let results;
try {
  results = [];
  for (let i = 0; i < runs.length; i += 3) results.push(...await Promise.all(runs.slice(i, i + 3).map(run)));
} catch (e) { await browser.close(); die(`could not inspect ${url}: ${e.message.split('\n')[0]}`); }
await browser.close();

const by = Object.fromEntries(results.map((r) => [r.id, r])), base = by['375-light'];
const findings = new Map();
const add = (level, check, text, where) => { const k = `${level}|${check}|${text}`; findings.set(k, { level, check, text, where: [...(findings.get(k)?.where || []), where] }); };
for (const r of results) {
  for (const c of r.contrast) add('FAIL', 'contrast', `${c.el}: ${c.ratio}:1, needs ${c.need}:1 (${c.color}${c.floating ? ', worst case on a floating translucent layer' : ''})`, r.id);
  for (const u of r.unnamed) add('FAIL', 'name', `${u} has no accessible name`, r.id);
  for (const i of r.imgs) add('FAIL', 'name', `${i} has no alt attribute`, r.id);
  if (r.overflow) add('FAIL', 'overflow', `page scrolls sideways by ${r.overflow} px`, r.id);
  for (const s of r.small) add('WARN', 'text size', `${s.el}: ${s.px} px`, r.id);
  for (const g of r.glass) {
    if (!g.floating) add('WARN', 'glass', `${g.el} is translucent but does not float: is it content? (${g.filter})`, r.id);
    if (g.nested) add('WARN', 'glass', `${g.el} is glass on glass`, r.id);
  }
  for (const e of r.errors) add('WARN', 'console', e.slice(0, 160), r.id);
  if (r.w < 768) for (const t of r.targets) add(t.w < 24 || t.h < 24 ? 'FAIL' : 'WARN', 'target', `${t.el}: ${t.w}×${t.h}, touch wants 44×44`, r.id);
}
if (!base.lang) add('FAIL', 'name', '<html> has no lang attribute', 'all');
if (!base.title) add('FAIL', 'name', 'page has no title', 'all');
const setting = (id) => { if (!by[id].honored) add('WARN', 'settings', `browser cannot emulate ${id}; check it by hand`, id); return by[id].honored; };
if (setting('reduced-motion')) for (const a of by['reduced-motion'].running) add('FAIL', 'reduced motion', `still animating: ${a}`, 'reduced-motion');
if (setting('reduced-transparency')) for (const g of by['reduced-transparency'].glass) add('FAIL', 'reduced transparency', `still translucent: ${g.el}`, 'reduced-transparency');
if (setting('more-contrast')) for (const g of by['more-contrast'].glass) add('WARN', 'increased contrast', `still translucent: ${g.el}`, 'more-contrast');

const list = [...findings.values()].sort((a, b) => a.level.localeCompare(b.level) || a.check.localeCompare(b.check));
const fails = list.filter((f) => f.level === 'FAIL').length;
const skips = {}; for (const r of results) for (const [k, n] of Object.entries(r.skipped)) skips[k] = Math.max(skips[k] || 0, n);
const lines = [`# Web inspection: ${target}${clicks.length ? ` after clicking ${clicks.join(', ')}` : ''}`, '', `${fails} failures, ${list.length - fails} warnings across ${results.length} renders. Up to ${Math.max(...results.map((r) => r.texts))} text runs per render.`, '',
  ...(list.length ? list.map((f) => `- **${f.level}** ${f.check}: ${f.text}  [${f.where.length === results.length ? 'all' : [...new Set(f.where)].join(', ')}]`) : ['- No findings.']), '',
  '## Not measured', '', ...Object.entries(skips).map(([k, n]) => `- Contrast of ${n} text runs: ${k}. Check these by eye or in DevTools.`),
  '- States not opened with --click; hover and scrolled states; focus order and visibility; screen reader output; 200% zoom and doubled text size; how motion feels; hierarchy and taste.',
  '- Text placed over a sibling element that is not a picture (backgrounds are read from ancestors only).', '',
  `Screenshots: ${results.map((r) => r.id + '.png').join(', ')}. Open them: this report cannot see. In full-page captures a fixed bar sits at the bottom of the first screenful, not the page.`];
await writeFile(path.join(out, 'report.md'), lines.join('\n') + '\n');
await writeFile(path.join(out, 'report.json'), JSON.stringify({ target, fails, findings: list, skips }, null, 2) + '\n');
console.log(lines.join('\n'));
process.exitCode = fails ? 1 : 0;
