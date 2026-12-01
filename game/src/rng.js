// drumspice-rng.js — seeded deterministic random for Drumspice Kitchen.
// Every run of the game draws from the same stream when given the same seed,
// so waves, patterns and boss phases are readable and reproducible.
// No Math.random is used anywhere in game logic.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick an element from an array with a seeded stream.
export function pickFrom(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

// Shuffle a copy of an array with a seeded stream (Fisher-Yates).
export function shuffleSeeded(rng, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
  }
  return out;
}

// A small integer in [min, max] inclusive from a seeded stream.
export function intSeeded(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}
