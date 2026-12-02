// drumspice-main.js — bootstrap + frame loop for Drumspice Kitchen.
// Owns the canvas, the game, the renderer, the HUD and the screens; routes
// input to the right state; and exposes deterministic screenshot states
// (?shot=cover|title|choice|end&variant=...) so the maker can capture real
// renders of the game in a headless browser.
import { DrumGame } from './game.js';
import { DrumRender, drumCenters } from './render.js';
import { DrumHud } from './hud.js';
import { DrumScreens } from './screens.js';
import { DrumInput } from './input.js';
import { DrumAudio } from './audio.js';

const canvas = document.getElementById('kitchen');
const ctx = canvas.getContext('2d');
const audio = new DrumAudio();
const game = new DrumGame(audio);
const render = new DrumRender(ctx);
const hud = new DrumHud(ctx);
const screens = new DrumScreens(ctx);
const input = new DrumInput(canvas);

// Exposed for the foreign-harness playtest (and for debugging in the browser):
// the playtest reads state and strikes drums through this handle.
window.__game = game;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const variant = params.get('variant');
if (variant) game.variant = variant;

// Deterministic screenshot states: set the game to a real, playable state
// and freeze it there so the capture is a true render of the code.
function applyShotState() {
  if (shot === 'title') {
    game.state = 'title';
    return;
  }
  if (shot === 'choice') {
    game.startRun('sizzle');
    game.dishIndex = 1;
    game.score = 48200;
    game.maxCombo = 18;
    game.lives = 3;
    game.state = 'draft';
    game.draftChoices = game.pickDraft();
    return;
  }
  if (shot === 'end') {
    game.startRun('sizzle');
    game.dishIndex = 5;
    game.score = 187400;
    game.perfects = 214;
    game.goods = 61;
    game.misses = 12;
    game.wrongs = 5;
    game.maxCombo = 24;
    game.lives = 0;
    game.totalHits = 287;
    game.accuracy = 75;
    game.spices = game.pickDraft().slice(0, 2);
    game.endRun();
    return;
  }
  if (shot === 'cover') {
    // Climax: Legend Banquet, Typhoon phase 3, combo x24, 180 BPM, 6-digit score.
    game.startRun('sizzle');
    game.dishIndex = 6;
    game.startDish(6);
    game.score = 246810;
    game.combo = 24;
    game.maxCombo = 24;
    game.perfects = 96;
    // Beat 4.0 exactly: the lead ingredient (lane 0) sits ON the J drum
    // — the PERFECT! moment — the next four stream across the wok in a
    // clean line behind it, and nothing has overshot past the ring
    // toward the boss column yet.
    game.beatNow = 4.0; // mid-dish: wok full of flying ingredients
    game.bpm = 180; // cover tempo per the spec (dish base tempo)
    game.flash = { text: 'PERFECT!', color: '#ffd23f', until: game.beatNow + 2 };
    game.state = 'playing';
    return;
  }
}

function handleKeys() {
  for (const k of input.takeKeys()) {
    if (k === 'm') audio.setMuted(!audio.muted);
    if (k === 'r' && game.state !== 'title') {
      game.startRun(game.tier.id);
      continue;
    }
    if (game.state === 'title') {
      if (k === ' ' || k === 'enter') game.startRun('sizzle');
      if (k === '1') game.startRun('simmer');
      if (k === '2') game.startRun('sizzle');
      if (k === '3') game.startRun('inferno');
    } else if (game.state === 'draft') {
      if (k === '1') game.chooseSpice(0);
      if (k === '2') game.chooseSpice(1);
      if (k === '3') game.chooseSpice(2);
    } else if (game.state === 'gameover') {
      if (k === 'r' || k === ' ' || k === 'enter') game.startRun(game.tier.id);
    }
  }
}

function handleClick() {
  const click = input.takeClick();
  if (!click) return;
  audio.ensure();
  if (game.state === 'title') {
    game.startRun('sizzle');
    return;
  }
  if (game.state === 'gameover') {
    game.startRun(game.tier.id);
    return;
  }
  if (game.state === 'draft') {
    game.draftChoices.forEach((sp, i) => {
      const x = 240 + i * 280;
      if (click.x >= x && click.x <= x + 240 && click.y >= 250 && click.y <= 470) {
        game.chooseSpice(i);
      }
    });
    return;
  }
  if (game.state === 'playing') {
    // Clicking a drum strikes it.
    const centers = drumCenters(game.variant, game.zoneShift);
    centers.forEach((ctr, i) => {
      const dx = click.x - ctr.x;
      const dy = click.y - ctr.y;
      if (dx * dx / (60 * 60) + dy * dy / (52 * 52) <= 1) {
        game.strike(i, game.nowMs());
      }
    });
  }
}

function handleDrums() {
  for (const p of input.takePresses()) {
    if (game.state === 'playing') game.strike(p.drum, game.nowMs());
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  handleKeys();
  handleClick();
  handleDrums();
  if (!shot) game.update(dt); // screenshot states are frozen
  else if (shot === 'cover') game.beatNow = 4.0; // hold the climax frame
  ctx.clearRect(0, 0, 1280, 720);
  if (game.state === 'title') {
    screens.drawTitle(game);
  } else if (game.state === 'draft') {
    render.drawBackground(game);
    render.drawWok(game);
    screens.drawDraft(game);
  } else if (game.state === 'gameover') {
    screens.drawGameOver(game);
  } else {
    render.drawBackground(game);
    render.drawWok(game);
    render.drawStrikeZones(game);
    for (const ing of game.ingredients) {
      if (ing.state === 'flying') render.drawIngredient(game, ing);
    }
    render.drawBoss(game);
    hud.draw(game);
    render.drawFlash(game);
    render.drawCombo(game);
  }
  requestAnimationFrame(frame);
}

applyShotState();
requestAnimationFrame(frame);
