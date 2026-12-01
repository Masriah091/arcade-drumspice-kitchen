// drumspice-entities.js — flying ingredients and the strike line.
// An ingredient is born at the left edge on a seeded beat, flies right across
// the wok, and must be struck when its centre crosses its drum's strike zone.
// Patterns are readable: each dish has a fixed rhythm pattern of drum lanes
// (0/1/2) that repeats with small seeded variations, never blind random.
import { INGREDIENTS } from './data-dishes.js';

// Rhythm patterns per dish id (lane per beat, 0 = left drum, 1 = middle, 2 = right).
const PATTERNS = {
  'chili-onion':  [0, 0, 1, 0, 2, 0, 1, 1],
  'double-chili': [0, 1, 0, 1, 2, 1, 0, 2],
  'triple-mix':   [0, 1, 2, 1, 0, 2, 1, 0],
  'gallop':       [0, 0, 1, 2, 1, 0, 2, 2],
  'typhoon-two':  [0, 2, 1, 0, 2, 2, 1, 0],
  'inferno':      [2, 0, 1, 2, 0, 0, 1, 2],
  'typhoon-three':[0, 1, 2, 2, 1, 0, 2, 1],
};

const KIND_CYCLE = ['chili', 'onion', 'spice', 'garlic', 'pepper'];

export class Ingredient {
  constructor(kind, lane, spawnBeat, travelBeats, y) {
    this.kind = kind;
    this.lane = lane;             // drum index 0..2
    this.spawnBeat = spawnBeat;   // beat index when it appears
    this.travelBeats = travelBeats; // beats from spawn to strike zone
    this.y = y;                   // vertical lane position (px)
    this.state = 'flying';        // flying | hit | missed | spilled
    this.judgement = null;        // PERFECT | GOOD | MISS
    this.rain = false;            // true for Typhoon rain ingredients
    this.x = 0;
    this.scale = 1;
  }
}

// Build the full spawn list for one dish from its pattern + seed.
// Returns ingredients sorted by spawn beat.
export function buildDishIngredients(dish, rng, dishIndex) {
  const pattern = PATTERNS[dish.pattern] || PATTERNS['chili-onion'];
  const beats = 32 + dishIndex * 4; // longer dishes later
  const list = [];
  const travelBeats = 4; // an ingredient takes 4 beats to cross the wok
  for (let b = 0; b < beats; b++) {
    const lane = pattern[b % pattern.length];
    // Seeded variation: every 8th beat may swap lane (keeps pattern readable).
    let finalLane = lane;
    if (b % 8 === 7 && rng() < 0.5) finalLane = (lane + 1) % 3;
    const kind = KIND_CYCLE[Math.floor(rng() * KIND_CYCLE.length)];
    const y = 300 + finalLane * 90 + (rng() - 0.5) * 24;
    list.push(new Ingredient(kind, finalLane, b, travelBeats, y));
  }
  return list;
}

// Boss rain: extra ingredients falling from the top during Typhoon phases.
export function buildTyphoonRain(phase, rng, startBeat) {
  const list = [];
  const count = Math.round(10 * phase.rain);
  for (let i = 0; i < count; i++) {
    const lane = Math.floor(rng() * 3);
    const kind = KIND_CYCLE[Math.floor(rng() * KIND_CYCLE.length)];
    const ing = new Ingredient(kind, lane, startBeat + i * 0.5, 3, 300 + lane * 90);
    ing.rain = true;
    list.push(ing);
  }
  return list;
}

// Where an ingredient is on screen: x moves left->right over travelBeats.
export function ingredientX(ing, beatNow, zoneX, spawnX) {
  const t = (beatNow - ing.spawnBeat) / ing.travelBeats;
  return spawnX + t * (zoneX - spawnX);
}
