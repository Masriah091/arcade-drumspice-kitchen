// sheetcheck.mjs — measure cover density + contrast from pixels.
// Density: fraction of cover pixels that are not near-black background.
// Contrast: (p95 - p5) of luminance, scaled 0-100.
// Usage: node tools/sheetcheck.mjs <dir>  (checks 1-cover.jpg in dir)
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
const buf = readFileSync(join(dir, '1-cover.jpg'));
const b64 = buf.toString('base64');
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setContent('<canvas id="c" width="1280" height="720"></canvas>');
const stats = await page.evaluate(async (b64) => {
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/jpeg;base64,' + b64; });
  const cv = document.getElementById('c');
  const ctx = cv.getContext('2d');
  ctx.drawImage(img, 0, 0, 1280, 720);
  const d = ctx.getImageData(0, 0, 1280, 720).data;
  const lum = [];
  let lit = 0;
  const n = 1280 * 720;
  for (let i = 0; i < n; i += 4) { // sample every 4th pixel for speed
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    lum.push(l);
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (l > 48 || (mx - mn > 60 && l > 28)) lit++;
  }
  lum.sort((a, b) => a - b);
  const p5 = lum[Math.floor(lum.length * 0.05)];
  const p95 = lum[Math.floor(lum.length * 0.95)];
  const samples = lum.length;
  return {
    width: 1280, height: 720,
    density: +(lit / samples).toFixed(3),
    contrast: +(((p95 - p5) / 255) * 100).toFixed(1),
    p5: Math.round(p5), p95: Math.round(p95),
  };
}, b64);
await browser.close();
const pass = stats.density >= 0.8 && stats.contrast >= 60;
console.log(JSON.stringify({ dir, ...stats, gate: pass ? 'PASS' : 'FAIL' }));
process.exit(pass ? 0 : 1);
