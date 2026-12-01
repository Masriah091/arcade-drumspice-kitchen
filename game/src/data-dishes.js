// drumspice-data.js — content tables for Drumspice Kitchen.
// 7 dishes (waves), 3 phased bosses, 12 draftable spices, 3 difficulty tiers.
// All tuning lives here so the balance can be read at a glance.
export const DISHES = [
  { name: 'STREET SNACK', bpm: 96,  pattern: 'chili-onion',   hue: '#e2483d', note: 'Learn the beat. One drum, one spice.' },
  { name: 'FEAST PLATTER', bpm: 112, pattern: 'double-chili',  hue: '#f06a2e', note: 'Two drums trade the beat.' },
  { name: 'ROYAL CURRY',   bpm: 126, pattern: 'triple-mix',    hue: '#f5a623', note: 'BOSS: CHILI TYPHOON phase 1 — the rain begins.' },
  { name: 'FESTIVAL WOK',  bpm: 138, pattern: 'gallop',        hue: '#ff7b54', note: 'Galloping off-beats. Watch the lane glow.' },
  { name: 'MIDNIGHT STEW', bpm: 152, pattern: 'typhoon-two',   hue: '#c93b6e', note: 'BOSS: CHILI TYPHOON phase 2 — double tempo, moving zone.' },
  { name: 'INFERNO POT',   bpm: 168, pattern: 'inferno',       hue: '#ff3b1f', note: 'Fire lanes. Perfects only keep the pan alive.' },
  { name: 'LEGEND BANQUET', bpm: 180, pattern: 'typhoon-three', hue: '#ffd23f', note: 'BOSS: CHILI TYPHOON phase 3 — the storm at full speed.' },
];

// Ingredient kinds: colour, drum lane affinity, base points.
export const INGREDIENTS = {
  chili:  { label: 'CHILI',  color: '#e2483d', dark: '#8f1d16', points: 100, glyph: '🌶' },
  onion:  { label: 'ONION',  color: '#f2e6c8', dark: '#b09a6a', points: 80,  glyph: '◐' },
  spice:  { label: 'SPICE',  color: '#f5a623', dark: '#9a6208', points: 120, glyph: '✦' },
  garlic: { label: 'GARLIC', color: '#fff3d6', dark: '#c9b489', points: 90,  glyph: '❋' },
  pepper: { label: 'PEPPER', color: '#3fae5a', dark: '#1d6b32', points: 110, glyph: '●' },
};

// The 12 draftable spices. Each is a real, permanent-for-the-run upgrade.
export const SPICES = [
  { id: 'double-drum', name: 'DOUBLE DRUM',  desc: 'Two drums answer one key — wider strike window.', effect: 'window+18ms' },
  { id: 'slow-beat',   name: 'SLOW BEAT',    desc: 'Tempo drops 8 BPM for the next dish.',          effect: 'bpm-8' },
  { id: 'big-flame',   name: 'BIG FLAME',    desc: 'PERFECTs pay +50% score.',                      effect: 'score+50%' },
  { id: 'rescue-spoon',name: 'RESCUE SPOON', desc: 'One miss per dish is forgiven.',                effect: 'forgive-1' },
  { id: 'golden-wok',  name: 'GOLDEN WOK',   desc: '+1 pan (extra life), once per run.',            effect: 'life+1' },
  { id: 'chili-oil',   name: 'CHILI OIL',    desc: 'Combo never falls below x4 once reached.',       effect: 'combo-floor' },
  { id: 'steam-vent',  name: 'STEAM VENT',   desc: 'A spill costs half a pan instead of one.',      effect: 'spill-half' },
  { id: 'sharp-knife', name: 'SHARP KNIFE',  desc: 'GOOD hits count as PERFECT every 5th hit.',     effect: 'good-upgrade' },
  { id: 'iron-ladle',  name: 'IRON LADLE',   desc: 'Strike zone 25% wider on all drums.',           effect: 'zone+25%' },
  { id: 'smoke-ring',  name: 'SMOKE RING',   desc: 'Boss rain slows 15% during Typhoon phases.',    effect: 'boss-slow' },
  { id: 'herb-bundle', name: 'HERB BUNDLE',  desc: 'Every 10 PERFECTs heal a spilled pan.',          effect: 'heal-10' },
  { id: 'ember-coal',  name: 'EMBER COAL',   desc: 'Multiplier grows twice as fast.',               effect: 'mult-x2' },
];

// Boss phases for CHILI TYPHOON (waves 3, 5, 7).
export const TYPHOON = [
  { phase: 1, label: 'RAIN BEGINS',  rain: 1.0, tempoMult: 1.0, zoneMoves: false },
  { phase: 2, label: 'DOUBLE TEMPO', rain: 1.6, tempoMult: 1.5, zoneMoves: true },
  { phase: 3, label: 'THE STORM',    rain: 2.2, tempoMult: 2.0, zoneMoves: true },
];

// Difficulty tiers (chosen on the title screen).
export const TIERS = [
  { id: 'simmer', name: 'SIMMER',  desc: 'Gentle tempo, 4 pans.',  bpmMult: 0.9,  lives: 4 },
  { id: 'sizzle', name: 'SIZZLE',  desc: 'Standard tempo, 3 pans.', bpmMult: 1.0,  lives: 3 },
  { id: 'inferno',name: 'INFERNO', desc: 'Fast tempo, 2 pans.',     bpmMult: 1.15, lives: 2 },
];

// Grade bands for the game-over screen.
export function gradeFor(score, perfects, total) {
  const acc = total > 0 ? perfects / total : 0;
  if (score >= 250000 && acc >= 0.85) return 'S';
  if (score >= 150000 && acc >= 0.7) return 'A';
  if (score >= 80000 && acc >= 0.55) return 'B';
  if (score >= 40000) return 'C';
  return 'D';
}
