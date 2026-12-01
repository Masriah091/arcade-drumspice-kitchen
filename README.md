# arcade-drumspice-kitchen

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Masriah091/arcade-drumspice-kitchen/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Masriah091/arcade-drumspice-kitchen/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

# DRUMSPICE KITCHEN — Rhythm-Strike Arcade

Ingredients fly across the pan — strike the drum as they cross the hit
zone. A PERFECT hit (±45ms) chains into the next: tempo and multiplier
climb with the chain. Miss, and the combo breaks and the pan spills.

**Dishes:** 7, from 96 to 180 BPM, each with its own seeded pattern.
**Boss:** the CHILI TYPHOON, 3 phases. **Spices:** draft 1 of 3 between
dishes (12 spices). 3 difficulty tiers + endless.

## How to run

Open `game/index.html` in a browser — no network, no build step.

- **J / K / L or click** — strike the drum
- **R** — restart · **M** — mute

Deterministic seeded patterns, original WebAudio synth, system fonts only.

## Hand-in

`node main.ts` copies `game/` and `screenshots/` into `MAKEFUN_OUTPUT_DIR`
and writes `dossier.json` via the kit's `vendor/makefun-game.ts` helper.
