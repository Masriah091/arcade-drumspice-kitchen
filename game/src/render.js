// drumspice-render.js — canvas renderer for Drumspice Kitchen.
// Four presentation variants from one engine (duel ladder §36):
//   flat-a  — flat top-down wok, crisp quilt tiles, hard shadows.
//   flat-b  — flat side view, big drum heads, warm candle glow.
//   depth-a — pseudo-3D: ingredients scale + lift with depth, floor shadows.
//   depth-b — pseudo-3D with parallax wood slats + tilted wok ellipse.
// The variant only changes presentation; game logic never sees it.
import { INGREDIENTS } from './data-dishes.js';
import { ingredientX } from './entities.js';

const W = 1280;
const H = 720;
const SPAWN_X = 60;
const DRUM_Y = [300, 390, 480];

export function drumCenters(variant, zoneShift) {
  // R2 recomposition: the drum column moved in from the right edge
  // (was x=980, pads clipped by the frame) to x=820 — centre-right but
  // fully inside the frame with a wide safe margin on every side, so
  // the boss avatar owns the far-right column instead.
  const baseX = 820 + (zoneShift || 0);
  return [
    { x: baseX, y: DRUM_Y[0] },
    { x: baseX, y: DRUM_Y[1] },
    { x: baseX, y: DRUM_Y[2] },
  ];
}

export function zoneXOf(game) { return 820 + (game.zoneShift || 0); }

export class DrumRender {
  constructor(ctx) { this.ctx = ctx; }

  drawBackground(game) {
    const c = this.ctx;
    const variant = game.variant;
    // Warm mid-brown kitchen wood — bright enough that the frame reads as
    // a full, busy kitchen even where no ingredient flies.
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#7a5238');
    g.addColorStop(0.55, '#5f3d27');
    g.addColorStop(1, '#472a1a');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // Wood planks + grain.
    c.strokeStyle = 'rgba(40,20,10,0.35)';
    c.lineWidth = 2;
    for (let y = 120; y < H; y += 56) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
    }
    c.strokeStyle = 'rgba(255,210,160,0.10)';
    for (let i = 0; i < 24; i++) {
      const gy = 130 + ((i * 53) % 560);
      const gx = (i * 197) % 1280;
      c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + 60, gy + 6, gx + 130, gy); c.stroke();
    }
    // Shelf of spice jars across the upper wall (below the HUD). On boss
    // dishes the far-right column is reserved for the Typhoon avatar, so
    // the shelf stops at x=860 there instead of running under the boss.
    const shelfEnd = game.bossPhase ? 880 : W - 40;
    for (let x = 60; x < shelfEnd; x += 110) {
      const jarColors = ['#e2483d', '#f5a623', '#3fae5a', '#c93b6e', '#ffd23f'];
      const jc = jarColors[(x / 110) % 5 | 0];
      c.fillStyle = 'rgba(30,16,8,0.5)';
      c.fillRect(x - 28, 138, 56, 6);
      c.fillStyle = jc;
      c.beginPath(); c.roundRect(x - 18, 96, 36, 42, 6); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)';
      c.fillRect(x - 18, 100, 36, 8);
      c.fillStyle = '#2a160c';
      c.fillRect(x - 10, 88, 20, 10);
    }
    if (variant === 'depth-b') {
      // Parallax slats lean with the wok tilt.
      c.strokeStyle = 'rgba(255,200,140,0.10)';
      for (let i = 0; i < 6; i++) {
        c.beginPath(); c.moveTo(i * 220 - 40, 120); c.lineTo(i * 220 + 120, H); c.stroke();
      }
    }
    if (variant === 'flat-b') {
      // Warm candle glow pooling at the top of the frame (side-view warmth).
      const cg = c.createRadialGradient(640, 90, 10, 640, 90, 480);
      cg.addColorStop(0, 'rgba(255,170,80,0.22)');
      cg.addColorStop(1, 'rgba(255,170,80,0)');
      c.fillStyle = cg;
      c.fillRect(0, 0, W, 420);
    }
    // Hanging chili garland across the top (below the HUD); it also
    // yields the right-hand column to the boss avatar on boss dishes.
    const garlandEnd = game.bossPhase ? 900 : W;
    for (let x = 40; x < garlandEnd; x += 90) {
      c.fillStyle = '#c93b2a';
      c.beginPath(); c.ellipse(x, 108, 10, 18, 0.3, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#3fae5a';
      c.fillRect(x - 2, 88, 4, 8);
    }
  }

  drawWok(game) {
    const c = this.ctx;
    const variant = game.variant;
    const zx = zoneXOf(game);
    // The great wok: a wide ellipse the ingredients fly across.
    c.save();
    if (variant === 'depth-a' || variant === 'depth-b') {
      c.translate(430, 415);
      c.scale(1, variant === 'depth-b' ? 0.42 : 0.5);
      c.translate(-430, -415);
    }
    // R2: the wok shrank from a frame-crossing ellipse (centre 560,
    // rx 480 — it read as a stray strike-zone ring) to a contained pan
    // on the left (centre 430, rx 330): x 100..760, y 270..560, every
    // pixel inside the frame, and the flight path reads wok -> drums.
    const wg = c.createRadialGradient(430, 415, 40, 430, 415, 340);
    wg.addColorStop(0, '#6b4226');
    wg.addColorStop(0.75, '#4e2e1c');
    wg.addColorStop(1, '#3a2113');
    c.fillStyle = wg;
    c.beginPath(); c.ellipse(430, 415, 330, 145, 0, 0, Math.PI * 2); c.fill();
    // Quilt tiles inside the wok: alternating cream / chili-red diamonds.
    // R3: alpha 0.20 -> 0.12 — the R2 quilt competed with the ingredients
    // and with the combo sub-line that now sits inside the wok.
    c.save();
    c.beginPath(); c.ellipse(430, 415, 322, 138, 0, 0, Math.PI * 2); c.clip();
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 11; col++) {
        const tx = 130 + col * 62 + (row % 2) * 31;
        const ty = 292 + row * 42;
        c.fillStyle = (row + col) % 2 === 0 ? 'rgba(242,230,200,0.12)' : 'rgba(226,72,61,0.12)';
        c.beginPath();
        c.moveTo(tx, ty - 20); c.lineTo(tx + 28, ty); c.lineTo(tx, ty + 20); c.lineTo(tx - 28, ty);
        c.closePath(); c.fill();
      }
    }
    c.restore();
    c.strokeStyle = '#f5a623';
    c.lineWidth = 5;
    c.beginPath(); c.ellipse(430, 415, 330, 145, 0, 0, Math.PI * 2); c.stroke();
    // Quilt tile ring (cream) inside the wok rim.
    c.strokeStyle = 'rgba(242,230,200,0.35)';
    c.lineWidth = 2;
    c.beginPath(); c.ellipse(430, 415, 292, 122, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
    // Fire glow under the wok.
    const fg = c.createRadialGradient(430, 590, 10, 430, 590, 230);
    fg.addColorStop(0, 'rgba(255,110,30,0.55)');
    fg.addColorStop(1, 'rgba(255,110,30,0)');
    c.fillStyle = fg;
    c.fillRect(140, 400, 580, 280);
    // R3: the bottom third was dead wood — only 7 small tongues. Now a
    // glowing ember bed fills y 630-672 across the wok's width, with 9
    // taller flame tongues above it, so the lower frame reads as fire,
    // not empty planks. (All motion is a function of beatNow: deterministic.)
    const eg = c.createLinearGradient(0, 628, 0, 676);
    eg.addColorStop(0, 'rgba(255,110,30,0)');
    eg.addColorStop(0.5, 'rgba(255,110,30,0.35)');
    eg.addColorStop(1, 'rgba(255,60,10,0.55)');
    c.fillStyle = eg;
    c.fillRect(140, 628, 580, 48);
    // Glowing coals dotted along the ember bed (fixed layout, no random).
    for (let i = 0; i < 12; i++) {
      const ex = 170 + i * 48 + ((i * 37) % 23);
      const ey = 650 + ((i * 53) % 18);
      const er = 7 + ((i * 29) % 6);
      const cg2 = c.createRadialGradient(ex, ey, 1, ex, ey, er + 6);
      cg2.addColorStop(0, 'rgba(255,190,90,0.9)');
      cg2.addColorStop(0.6, 'rgba(255,110,30,0.55)');
      cg2.addColorStop(1, 'rgba(255,110,30,0)');
      c.fillStyle = cg2;
      c.beginPath(); c.arc(ex, ey, er + 6, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2a160c';
      c.beginPath(); c.arc(ex, ey, er, 0, Math.PI * 2); c.fill();
    }
    // Flame tongues — taller and wider-spread than R2.
    c.fillStyle = '#ff7b2e';
    for (let i = 0; i < 9; i++) {
      const fx = 170 + i * 58 + Math.sin(game.beatNow * 3 + i) * 8;
      const fh = 42 + Math.sin(game.beatNow * 5 + i * 2) * 14;
      c.beginPath();
      c.moveTo(fx - 17, 648); c.quadraticCurveTo(fx, 648 - fh, fx + 17, 648);
      c.closePath(); c.fill();
    }
    // Inner flame cores, brighter and shorter.
    c.fillStyle = '#ffd23f';
    for (let i = 0; i < 9; i++) {
      const fx = 170 + i * 58 + Math.sin(game.beatNow * 3 + i + 1) * 8;
      const fh = 24 + Math.sin(game.beatNow * 5 + i * 2 + 1) * 9;
      c.beginPath();
      c.moveTo(fx - 9, 648); c.quadraticCurveTo(fx, 648 - fh, fx + 9, 648);
      c.closePath(); c.fill();
    }
  }

  drawStrikeZones(game) {
    const c = this.ctx;
    const centers = drumCenters(game.variant, game.zoneShift);
    const zx = centers[1].x;
    // R2: ONE bold labelled ring encloses the whole drum column — the
    // strike zone reads as a single place, not three stray ellipses.
    // Ring: x zx-102..zx+102, y 168..612 — fully inside the frame.
    c.save();
    c.strokeStyle = '#ffd23f';
    c.lineWidth = 7;
    c.shadowColor = '#ffb347';
    c.shadowBlur = 22;
    c.beginPath(); c.ellipse(zx, 390, 102, 222, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
    c.strokeStyle = 'rgba(242,230,200,0.55)';
    c.lineWidth = 2;
    c.beginPath(); c.ellipse(zx, 390, 92, 212, 0, 0, Math.PI * 2); c.stroke();
    // Label pill riding the top of the ring.
    c.save();
    c.fillStyle = '#8f1d16';
    c.strokeStyle = '#ffd23f';
    c.lineWidth = 3;
    c.beginPath(); c.roundRect(zx - 86, 146, 172, 40, 20); c.fill(); c.stroke();
    c.fillStyle = '#ffd23f';
    c.font = 'bold 21px sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('STRIKE ZONE', zx, 167);
    c.restore();
    // Drums are the visual focus now: wider heads on every variant.
    // Centres sit 90 px apart, so the vertical radius stays at 43 —
    // the three heads read as separate drums, never a merged stack.
    const drumR = game.variant === 'flat-b' ? 64 : 60;
    const drumRy = 43;
    centers.forEach((ctr, i) => {
      // Timing ring sized by the strike window, tight around each drum.
      c.save();
      c.strokeStyle = i === 1 ? '#ffd23f' : '#f5a623';
      c.lineWidth = 3;
      c.shadowColor = '#ffb347';
      c.shadowBlur = 12;
      c.beginPath(); c.ellipse(ctr.x, ctr.y, drumR + 10, drumRy + 8, 0, 0, Math.PI * 2); c.stroke();
      c.restore();
      // Drum head.
      const dg = c.createRadialGradient(ctr.x - 10, ctr.y - 12, 6, ctr.x, ctr.y, drumR + 6);
      dg.addColorStop(0, '#f2e6c8');
      dg.addColorStop(1, '#c9a86a');
      c.fillStyle = dg;
      c.beginPath(); c.ellipse(ctr.x, ctr.y, drumR, drumRy, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#8f1d16';
      c.lineWidth = game.variant === 'flat-b' ? 7 : 5;
      c.beginPath(); c.ellipse(ctr.x, ctr.y, drumR, drumRy, 0, 0, Math.PI * 2); c.stroke();
      // Key label on the drum.
      c.fillStyle = '#8f1d16';
      c.font = `bold ${game.variant === 'flat-b' ? 36 : 32}px sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(['J', 'K', 'L'][i], ctr.x, ctr.y);
    });
    // Instruction line under the ring, centred on the drum column and
    // short enough to never touch either frame edge.
    c.fillStyle = '#f2e6c8';
    c.font = 'bold 14px sans-serif';
    c.textAlign = 'center';
    c.fillText('HIT AS THE SPICE CROSSES', zx, 640);
    c.fillText('THE RING', zx, 660);
  }

  drawIngredient(game, ing) {
    const c = this.ctx;
    const variant = game.variant;
    const zx = zoneXOf(game);
    const x = ingredientX(ing, game.beatNow, zx, SPAWN_X);
    if (x < -40 || x > W + 40) return;
    const def = INGREDIENTS[ing.kind];
    // Depth variants: ingredients grow + lift as they near the zone.
    let scale = 1;
    let y = ing.y;
    if (variant === 'depth-a' || variant === 'depth-b') {
      const t = Math.max(0, Math.min(1, (x - SPAWN_X) / (zx - SPAWN_X)));
      scale = 0.55 + t * 0.75;
      y = ing.y - t * 26;
      // Floor shadow.
      c.fillStyle = 'rgba(0,0,0,0.35)';
      c.beginPath(); c.ellipse(x, ing.y + 52, 26 * scale, 8, 0, 0, Math.PI * 2); c.fill();
    }
    const r = 30 * scale;
    // Ingredient body: a bold coloured orb with a dark rim.
    const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, def.color);
    g.addColorStop(1, def.dark);
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.85)';
    c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
    // Glyph + kind label — but R3: no text label once the ingredient is
    // at/inside the strike zone (x > zx-130). The lead ingredient's CHILI
    // label used to land on the K drum's timing ring; the drum + ring
    // already say which drum to hit, so the label is redundant there.
    // Mid-flight labels stay: they teach the lanes.
    c.fillStyle = '#fff';
    c.font = `bold ${Math.round(22 * scale)}px sans-serif`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(def.glyph, x, y - 2);
    if (x < zx - 130) {
      c.fillStyle = '#f2e6c8';
      c.font = `bold ${Math.round(11 * scale)}px sans-serif`;
      c.fillText(def.label, x, y + r + 12);
    }
    // Rain ingredients wear a hot red ring instead of a text label,
    // so the Typhoon reads at a glance without covering the combo readout.
    if (ing.rain) {
      c.strokeStyle = '#ff3b1f';
      c.lineWidth = 4;
      c.beginPath(); c.arc(x, y, r + 6, 0, Math.PI * 2); c.stroke();
    }
  }

  // The boss as a SUBJECT, not a text line: a giant chili-typhoon
  // character filling the far-right column on boss dishes. Spiral wind
  // spans 320 px wide (>= 1/4 of the frame), the chili body is the face,
  // and a nameplate + HP bar sit directly under it. Everything is drawn
  // inside x 922..1238 / y 92..508 — no part touches a frame edge.
  drawBoss(game) {
    const c = this.ctx;
    if (!game.bossPhase) return;
    const cx = 1080;
    const cy = 252;
    const rot = game.beatNow * 0.7;
    c.save();
    // Typhoon spiral: three wind rings sweeping around the body.
    const rings = [
      { r: 160, col: 'rgba(255,123,46,0.50)', w: 17 },
      { r: 128, col: 'rgba(242,230,200,0.55)', w: 13 },
      { r: 97, col: 'rgba(226,72,61,0.60)', w: 11 },
    ];
    rings.forEach((ring, i) => {
      c.strokeStyle = ring.col;
      c.lineWidth = ring.w;
      c.beginPath();
      c.arc(cx, cy, ring.r, rot + i * 1.15, rot + i * 1.15 + Math.PI * 1.45);
      c.stroke();
    });
    // Wind streak tails flying off the storm (all inside the column).
    c.strokeStyle = 'rgba(255,210,160,0.65)';
    c.lineWidth = 6;
    for (let i = 0; i < 3; i++) {
      const a = rot + i * 2.1;
      const x1 = cx + Math.cos(a) * 150;
      const y1 = cy + Math.sin(a) * 150;
      c.beginPath(); c.moveTo(x1, y1);
      c.quadraticCurveTo(x1 + Math.cos(a) * 26, y1 + Math.sin(a) * 26 + 10, x1 + Math.cos(a) * 44, y1 + Math.sin(a) * 40 + 22);
      c.stroke();
    }
    // Chili body: a big curved pepper, tip sweeping down-left.
    const bg = c.createRadialGradient(cx - 30, cy - 50, 20, cx, cy, 150);
    bg.addColorStop(0, '#ff5a3c');
    bg.addColorStop(0.6, '#e2483d');
    bg.addColorStop(1, '#8f1d16');
    c.fillStyle = bg;
    c.beginPath();
    c.moveTo(cx + 6, cy - 118);
    c.bezierCurveTo(cx + 96, cy - 104, cx + 118, cy - 10, cx + 88, cy + 62);
    c.bezierCurveTo(cx + 64, cy + 118, cx + 4, cy + 142, cx - 58, cy + 128);
    c.bezierCurveTo(cx - 34, cy + 84, cx - 22, cy + 40, cx - 44, cy - 6);
    c.bezierCurveTo(cx - 66, cy - 56, cx - 44, cy - 106, cx + 6, cy - 118);
    c.closePath(); c.fill();
    c.strokeStyle = '#ffd23f';
    c.lineWidth = 4;
    c.stroke();
    // Gloss highlight on the pepper skin.
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.ellipse(cx + 42, cy - 52, 17, 40, 0.5, 0, Math.PI * 2); c.fill();
    // Green stem cap.
    c.fillStyle = '#3fae5a';
    c.beginPath();
    c.moveTo(cx - 34, cy - 112);
    c.quadraticCurveTo(cx + 4, cy - 148, cx + 48, cy - 116);
    c.quadraticCurveTo(cx + 22, cy - 96, cx + 2, cy - 102);
    c.quadraticCurveTo(cx - 18, cy - 96, cx - 34, cy - 112);
    c.closePath(); c.fill();
    c.strokeStyle = '#1d6b32';
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(cx + 8, cy - 128); c.quadraticCurveTo(cx + 30, cy - 152, cx + 54, cy - 150); c.stroke();
    // Angry face: brows, eyes, roaring mouth.
    c.strokeStyle = '#2a160c';
    c.lineWidth = 7;
    c.beginPath(); c.moveTo(cx - 58, cy - 44); c.lineTo(cx - 16, cy - 28); c.stroke();
    c.beginPath(); c.moveTo(cx + 62, cy - 44); c.lineTo(cx + 20, cy - 28); c.stroke();
    for (const ex of [cx - 34, cx + 38]) {
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(ex, cy - 8, 15, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2a160c';
      c.beginPath(); c.arc(ex, cy - 6, 7, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = '#5e130c';
    c.beginPath(); c.ellipse(cx + 2, cy + 52, 26, 19, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff';
    c.fillRect(cx - 20, cy + 38, 44, 9);
    c.fillStyle = '#ff7b2e';
    c.beginPath(); c.ellipse(cx + 2, cy + 62, 13, 7, 0, 0, Math.PI * 2); c.fill();
    c.restore();
    // Nameplate + HP bar under the avatar.
    const hpFrac = Math.max(0.08, Math.min(1, 1 - game.beatNow / Math.max(game.dishBeats || 1, 1)));
    c.save();
    c.fillStyle = 'rgba(10,6,4,0.88)';
    c.strokeStyle = '#ffd23f';
    c.lineWidth = 3;
    c.beginPath(); c.roundRect(940, 424, 296, 84, 12); c.fill(); c.stroke();
    c.textAlign = 'center';
    c.fillStyle = '#ffd23f';
    c.font = 'bold 25px sans-serif';
    c.fillText('CHILI TYPHOON', 1088, 452);
    c.fillStyle = '#f2e6c8';
    c.font = 'bold 12px sans-serif';
    c.fillText(`BOSS - PHASE ${game.bossPhase}/3`, 1088, 470);
    // HP track + fill + readable percentage.
    c.fillStyle = '#3a2113';
    c.fillRect(960, 480, 216, 16);
    c.fillStyle = hpFrac > 0.35 ? '#e2483d' : '#ff3b1f';
    c.fillRect(960, 480, Math.round(216 * hpFrac), 16);
    c.strokeStyle = '#f2e6c8';
    c.lineWidth = 2;
    c.strokeRect(960, 480, 216, 16);
    c.fillStyle = '#fff';
    c.font = 'bold 13px sans-serif';
    c.textAlign = 'left';
    c.fillText(`HP ${Math.round(hpFrac * 100)}%`, 1184, 493);
    c.restore();
  }

  drawFlash(game) {
    const c = this.ctx;
    if (!game.flash || game.beatNow > game.flash.until) return;
    // R3: the flash used to sit at (640,178) where its right edge touched
    // the STRIKE ZONE pill (x>=734). It now rides the wok column at x=430,
    // stacked above the combo readout, clear of every ring and pill.
    c.save();
    c.globalAlpha = 0.95;
    c.fillStyle = game.flash.color;
    c.font = 'bold 38px sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = game.flash.color;
    c.shadowBlur = 24;
    c.fillText(game.flash.text, 430, 186);
    c.restore();
  }

  drawCombo(game) {
    const c = this.ctx;
    if (game.combo < 2) return;
    // R3: the combo block used to sit at x=640, where the strike-zone
    // ring's left edge (x~731-740 at these heights) sliced through the
    // sub-line's tail. The whole block now rides the wok column at x=430:
    // COMBO above the wok rim (rim at y=270 here), sub-line just inside
    // the wok over the dimmed quilt, both clear of the ring (x>=726).
    c.save();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#ffd23f';
    c.font = 'bold 52px sans-serif';
    c.shadowColor = '#ff7b2e';
    c.shadowBlur = 20;
    c.fillText(`COMBO x${game.combo}`, 430, 242);
    c.font = 'bold 19px sans-serif';
    c.fillStyle = '#f2e6c8';
    c.shadowColor = 'rgba(20,8,4,0.9)';
    c.shadowBlur = 8;
    c.fillText(`PERFECT CHAIN x${game.maxCombo} BEST  •  MULTIPLIER x${game.multiplier}`, 430, 302);
    c.restore();
  }
}
