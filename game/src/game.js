// drumspice-game.js — game state machine for Drumspice Kitchen.
// One rule learned in 10 seconds: strike the drum when the ingredient
// crosses its glowing zone. Master it over 100 rounds: PERFECT chains raise
// the tempo and the multiplier; a miss spills the pan.
import { DISHES, INGREDIENTS, SPICES, TYPHOON, TIERS, gradeFor } from './data-dishes.js';
import { buildDishIngredients, buildTyphoonRain } from './entities.js';
import { mulberry32, shuffleSeeded } from './rng.js';

export const PERFECT_MS = 45;
export const GOOD_MS = 100;

export class DrumGame {
  constructor(audio) {
    this.audio = audio;
    this.resetRun();
    this.state = 'title'; // title | playing | draft | gameover
    this.tier = TIERS[1]; // SIZZLE default
    this.variant = 'flat-a'; // render variant: flat-a | flat-b | depth-a | depth-b
  }

  resetRun() {
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.perfects = 0;
    this.goods = 0;
    this.misses = 0;
    this.wrongs = 0;
    this.lives = 3;
    this.dishIndex = 0;
    this.beatNow = 0;
    this.beatMs = 60000 / 112;
    this.ingredients = [];
    this.spawned = 0;
    this.dishBeats = 0;
    this.dishOver = false;
    this.spices = [];
    this.draftChoices = [];
    this.bossPhase = 0;
    this.zoneShift = 0;
    this.flash = null;      // { text, color, until }
    this.forgiven = 0;      // rescue-spoon charges left this dish
    this.spillHalf = 0;     // steam-vent half-spills banked this run
    this.perfectStreak = 0;
    this.rng = mulberry32(0xD00591C3);
  }

  // Fixed seed per dish so patterns are identical every run.
  dishSeed(dishIndex) {
    return 0x5EED + dishIndex * 7919;
  }

  startRun(tierId) {
    this.tier = TIERS.find((t) => t.id === tierId) || TIERS[1];
    this.resetRun();
    this.lives = this.tier.lives;
    this.state = 'playing';
    this.startDish(0);
  }

  startDish(i) {
    this.dishIndex = i;
    const dish = DISHES[i % DISHES.length];
    this.bossPhase = (i === 2) ? 1 : (i === 4) ? 2 : (i === 6) ? 3 : 0;
    const bpm = dish.bpm * this.tier.bpmMult * (this.bossPhase ? TYPHOON[this.bossPhase - 1].tempoMult : 1);
    this.beatMs = 60000 / bpm;
    this.bpm = Math.round(bpm);
    this.beatNow = 0;
    this.rng = mulberry32(this.dishSeed(i));
    this.ingredients = buildDishIngredients(dish, this.rng, i);
    if (this.bossPhase) {
      const rain = buildTyphoonRain(TYPHOON[this.bossPhase - 1], this.rng, 8);
      this.ingredients = this.ingredients.concat(rain).sort((a, b) => a.spawnBeat - b.spawnBeat);
    }
    this.spawned = 0;
    this.dishBeats = 32 + i * 4 + (this.bossPhase ? 12 : 0);
    this.dishOver = false;
    this.forgiven = this.spices.some((s) => s.id === 'rescue-spoon') ? 1 : 0;
    if (this.bossPhase) this.audio.alarm();
  }

  get dish() { return DISHES[this.dishIndex % DISHES.length]; }
  get multiplier() {
    const growth = this.spices.some((s) => s.id === 'ember-coal') ? 2 : 1;
    return Math.min(8, 1 + Math.floor(this.combo / 8) * growth);
  }
  get windowMs() {
    let w = PERFECT_MS;
    if (this.spices.some((s) => s.id === 'double-drum')) w += 18;
    return w;
  }
  get zoneWidth() {
    return this.spices.some((s) => s.id === 'iron-ladle') ? 100 : 80;
  }

  // Advance the beat clock; dt in seconds. Called every frame while playing.
  update(dt) {
    if (this.state !== 'playing') return;
    const prevBeat = this.beatNow;
    this.beatNow += (dt * 1000) / this.beatMs;
    // Beat tick sound on whole beats.
    if (Math.floor(this.beatNow) !== Math.floor(prevBeat)) {
      this.audio.tick(Math.floor(this.beatNow) % 4 === 0);
    }
    // Boss zone drift: the strike zone slides left/right.
    if (this.bossPhase && TYPHOON[this.bossPhase - 1].zoneMoves) {
      this.zoneShift = Math.sin(this.beatNow * 0.9) * 60;
    } else {
      this.zoneShift = 0;
    }
    // Ingredients that sailed past the zone unhit are misses.
    for (const ing of this.ingredients) {
      if (ing.state !== 'flying') continue;
      const strikeBeat = ing.spawnBeat + ing.travelBeats;
      if (this.beatNow > strikeBeat + 0.6) {
        ing.state = 'missed';
        ing.judgement = 'MISS';
        this.registerMiss(ing, 'missed the zone');
      }
    }
    // Dish ends when the beat clock passes the last beat + travel.
    if (this.beatNow > this.dishBeats + 5 && !this.dishOver) {
      this.dishOver = true;
      this.finishDish();
    }
  }

  // Beat index at which the strike zone sits (ingredients strike at spawn+travel).
  // (Kept as a named helper so the timing model reads in one place.)
  zoneBeat() { return this.beatNow; }

  strikeTimeMs(ing) {
    return (ing.spawnBeat + ing.travelBeats) * this.beatMs;
  }

  nowMs() { return this.beatNow * this.beatMs; }

  // A drum press: judge the nearest flying ingredient on that drum lane.
  strike(drum, atMs) {
    if (this.state !== 'playing') return null;
    this.audio.ensure();
    const freqs = [150, 190, 240];
    this.audio.drum(freqs[drum], 0.5);
    let best = null;
    let bestDiff = Infinity;
    for (const ing of this.ingredients) {
      if (ing.state !== 'flying' || ing.lane !== drum) continue;
      const diff = Math.abs(atMs - this.strikeTimeMs(ing));
      if (diff < bestDiff) { bestDiff = diff; best = ing; }
    }
    const goodWindow = GOOD_MS + (this.spices.some((s) => s.id === 'iron-ladle') ? 25 : 0);
    if (!best || bestDiff > goodWindow) {
      this.wrongs++;
      this.combo = 0;
      this.flash = { text: 'WRONG DRUM!', color: '#ff5a3c', until: this.beatNow + 1 };
      this.audio.thud();
      return { result: 'WRONG', diff: bestDiff };
    }
    const perfectWindow = this.windowMs;
    if (bestDiff <= perfectWindow) {
      best.state = 'hit';
      best.judgement = 'PERFECT';
      this.perfects++;
      this.perfectStreak++;
      this.combo++;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      const base = INGREDIENTS[best.kind].points;
      const bonus = this.spices.some((s) => s.id === 'big-flame') ? 1.5 : 1;
      this.score += Math.round(base * this.multiplier * bonus);
      this.flash = { text: 'PERFECT!', color: '#ffd23f', until: this.beatNow + 1 };
      this.audio.chime();
      if (this.spices.some((s) => s.id === 'herb-bundle') && this.perfectStreak % 10 === 0 && this.lives < 4) {
        this.lives++;
        this.flash = { text: 'PAN SAVED! +1', color: '#7dff8a', until: this.beatNow + 1.5 };
      }
      return { result: 'PERFECT', diff: bestDiff, score: this.score };
    }
    best.state = 'hit';
    best.judgement = 'GOOD';
    this.goods++;
    this.perfectStreak = 0;
    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    const upgraded = this.spices.some((s) => s.id === 'sharp-knife') && (this.perfects + this.goods) % 5 === 0;
    const base = INGREDIENTS[best.kind].points;
    this.score += Math.round(base * 0.5 * this.multiplier * (upgraded ? 2 : 1));
    this.flash = { text: upgraded ? 'GOOD → PERFECT!' : 'GOOD', color: '#f2e6c8', until: this.beatNow + 1 };
    return { result: 'GOOD', diff: bestDiff, score: this.score };
  }

  registerMiss(ing, why) {
    this.misses++;
    this.perfectStreak = 0;
    const floor = this.spices.some((s) => s.id === 'chili-oil') ? 4 : 0;
    this.combo = Math.max(floor, 0);
    if (this.forgiven > 0) {
      this.forgiven--;
      this.flash = { text: 'SPOON SAVED YOU!', color: '#7dff8a', until: this.beatNow + 1.5 };
      return;
    }
    const half = this.spices.some((s) => s.id === 'steam-vent');
    if (half) {
      this.spillHalf = (this.spillHalf || 0) + 1;
      if (this.spillHalf % 2 === 0) {
        this.lives--;
        this.flash = { text: 'PAN SPILLED! -1 PAN', color: '#ff5a3c', until: this.beatNow + 1.5 };
        this.audio.thud();
      } else {
        this.flash = { text: 'HALF SPILL — VENTED', color: '#f5a623', until: this.beatNow + 1.5 };
      }
    } else {
      this.lives--;
      this.flash = { text: 'PAN SPILLED! -1 PAN', color: '#ff5a3c', until: this.beatNow + 1.5 };
      this.audio.thud();
    }
    if (this.lives <= 0) this.endRun();
  }

  finishDish() {
    this.audio.fanfare();
    if (this.dishIndex >= DISHES.length - 1) {
      // Legend Banquet cleared: endless mode keeps cooking.
      this.state = 'draft';
      this.draftChoices = this.pickDraft();
      this.endless = true;
      return;
    }
    this.state = 'draft';
    this.draftChoices = this.pickDraft();
  }

  pickDraft() {
    const pool = SPICES.filter((s) => !this.spices.some((o) => o.id === s.id));
    const rng = mulberry32(this.dishSeed(this.dishIndex) + 77);
    const shuffled = shuffleSeeded(rng, pool);
    return shuffled.slice(0, 3);
  }

  chooseSpice(idx) {
    const pick = this.draftChoices[idx];
    if (!pick) return;
    this.spices.push(pick);
    if (pick.id === 'golden-wok') this.lives++;
    if (pick.id === 'slow-beat') this.beatMs *= 1.08;
    const next = this.dishIndex + 1;
    if (this.endless && next >= DISHES.length) {
      this.startDish(0); // endless: dishes loop, tempo keeps rising
      this.beatMs *= 0.97;
    } else {
      this.startDish(next);
    }
    this.state = 'playing';
  }

  endRun() {
    this.state = 'gameover';
    this.grade = gradeFor(this.score, this.perfects, this.perfects + this.goods + this.misses);
    this.totalHits = this.perfects + this.goods + this.misses;
    this.accuracy = this.totalHits > 0 ? Math.round((this.perfects / this.totalHits) * 100) : 0;
  }
}
