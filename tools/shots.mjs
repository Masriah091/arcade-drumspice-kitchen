// shots.mjs — serve game/ and capture real renders with Playwright.
// Usage:
//   node tools/shots.mjs <variant> [outdir]   — 4 shots for one variant
//   node tools/shots.mjs playtest             — foreign-harness playtest
// Screenshots are real renders of the game's own code in headless Chromium.
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const repo = join(here, '..');
const gameDir = join(repo, 'game');

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = decodeURIComponent(req.url.split('?')[0]);
      const path = join(gameDir, url === '/' ? 'index.html' : url);
      if (!existsSync(path) || !path.startsWith(gameDir)) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' });
      res.end(readFileSync(path));
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function launch() {
  return chromium.launch({
    executablePath: process.env.PW_CHROMIUM || undefined,
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
  });
}

export async function playtest() {
  const server = await serve();
  const port = server.address().port;
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  const title = await page.evaluate(() => document.title);
  // Start the game with Space.
  await page.keyboard.press('Space');
  await page.waitForTimeout(400);
  const state1 = await page.evaluate(() => {
    const c = document.getElementById('kitchen');
    return { state: window.__game ? window.__game.state : 'n/a', hasCanvas: !!c };
  });
  // Play for real: poll the game state and strike each drum the instant its
  // next ingredient crosses the zone (same-frame judgement, like a player).
  const keys = ['j', 'k', 'l'];
  const t0 = Date.now();
  let strikes = 0;
  while (Date.now() - t0 < 9000) {
    const next = await page.evaluate(() => {
      const g = window.__game;
      if (!g || g.state !== 'playing') return null;
      const now = g.nowMs();
      let best = null;
      let bestDiff = Infinity;
      for (const ing of g.ingredients) {
        if (ing.state !== 'flying') continue;
        const diff = g.strikeTimeMs(ing) - now;
        if (diff >= -30 && diff < bestDiff) { bestDiff = diff; best = ing; }
      }
      return best ? { lane: best.lane, inMs: bestDiff } : null;
    });
    if (next && next.inMs <= 60) {
      await page.keyboard.press(keys[next.lane]);
      strikes++;
      await page.waitForTimeout(120);
    } else {
      await page.waitForTimeout(40);
    }
  }
  const after = await page.evaluate(() => {
    const g = window.__game;
    return g ? { state: g.state, score: g.score, combo: g.combo, perfects: g.perfects, goods: g.goods, misses: g.misses, lives: g.lives, beat: g.beatNow } : null;
  });
  await browser.close();
  server.close();
  const playing = after && after.state === 'playing' && after.beat > 2;
  const moved = after && (after.score > 0 || after.misses > 0 || after.goods > 0 || after.perfects > 0);
  console.log(JSON.stringify({ title, state1, after, errors, verdict: playing && moved ? 'PLAYING' : 'NOT-PLAYING' }, null, 2));
  return playing && moved && errors.length === 0;
}

export async function shootVariant(variant, outdir) {
  const server = await serve();
  const port = server.address().port;
  const browser = await launch();
  mkdirSync(outdir, { recursive: true });
  const shots = [
    ['1-cover.jpg', 'cover'],
    ['2-title.jpg', 'title'],
    ['3-choice.jpg', 'choice'],
    ['4-end.jpg', 'end'],
  ];
  const results = [];
  for (const [file, shot] of shots) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`http://127.0.0.1:${port}/index.html?shot=${shot}&variant=${variant}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(700);
    const path = join(outdir, file);
    await page.screenshot({ path, type: 'jpeg', quality: 95 });
    const size = (await import('node:fs')).statSync(path).size;
    results.push({ file, size, errors });
    await page.close();
  }
  await browser.close();
  server.close();
  console.log(JSON.stringify({ variant, results }, null, 2));
}

const mode = process.argv[2];
if (mode === 'playtest') {
  const ok = await playtest();
  process.exit(ok ? 0 : 1);
} else if (mode) {
  const outdir = process.argv[3] || join(repo, 'shots-' + mode);
  await shootVariant(mode, outdir);
}
