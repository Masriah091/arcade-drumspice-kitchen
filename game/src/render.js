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
  const baseX = 980 + (zoneShift || 0);
  return [
    { x: baseX, y: DRUM_Y[0] },
    { x: baseX, y: DRUM_Y[1] },
    { x: baseX, y: DRUM_Y[2] },
  ];
}

export function zoneXOf(game) { return 980 + (game.zoneShift || 0); }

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
    // Shelf of spice jars across the upper wall (below the HUD).
    for (let x = 60; x < W - 40; x += 110) {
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
    // Hanging chili garland across the top (below the HUD).
    for (let x = 40; x < W; x += 90) {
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
      c.translate(560, 420);
      c.scale(1, variant === 'depth-b' ? 0.42 : 0.5);
      c.translate(-560, -420);
    }
    const wg = c.createRadialGradient(560, 420, 40, 560, 420, 480);
    wg.addColorStop(0, '#6b4226');
    wg.addColorStop(0.75, '#4e2e1c');
    wg.addColorStop(1, '#3a2113');
    c.fillStyle = wg;
    c.beginPath(); c.ellipse(560, 420, 480, 190, 0, 0, Math.PI * 2); c.fill();
    // Quilt tiles inside the wok: alternating cream / chili-red diamonds.
    c.save();
    c.beginPath(); c.ellipse(560, 420, 470, 182, 0, 0, Math.PI * 2); c.clip();
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 14; col++) {
        const tx = 110 + col * 66 + (row % 2) * 33;
        const ty = 260 + row * 48;
        c.fillStyle = (row + col) % 2 === 0 ? 'rgba(242,230,200,0.20)' : 'rgba(226,72,61,0.20)';
        c.beginPath();
        c.moveTo(tx, ty - 22); c.lineTo(tx + 30, ty); c.lineTo(tx, ty + 22); c.lineTo(tx - 30, ty);
        c.closePath(); c.fill();
      }
    }
    c.restore();
    c.strokeStyle = '#f5a623';
    c.lineWidth = 5;
    c.beginPath(); c.ellipse(560, 420, 480, 190, 0, 0, Math.PI * 2); c.stroke();
    // Quilt tile ring (cream) inside the wok rim.
    c.strokeStyle = 'rgba(242,230,200,0.35)';
    c.lineWidth = 2;
    c.beginPath(); c.ellipse(560, 420, 430, 165, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
    // Fire glow under the wok.
    const fg = c.createRadialGradient(560, 620, 10, 560, 620, 260);
    fg.addColorStop(0, 'rgba(255,110,30,0.55)');
    fg.addColorStop(1, 'rgba(255,110,30,0)');
    c.fillStyle = fg;
    c.fillRect(240, 420, 640, 300);
    // Flame tongues.
    c.fillStyle = '#ff7b2e';
    for (let i = 0; i < 7; i++) {
      const fx = 340 + i * 72 + Math.sin(game.beatNow * 3 + i) * 8;
      const fh = 34 + Math.sin(game.beatNow * 5 + i * 2) * 10;
      c.beginPath();
      c.moveTo(fx - 16, 640); c.quadraticCurveTo(fx, 640 - fh, fx + 16, 640);
      c.closePath(); c.fill();
    }
  }

  drawStrikeZones(game) {
    const c = this.ctx;
    const centers = drumCenters(game.variant, game.zoneShift);
    const w = game.zoneWidth;
    // flat-b is the close-up side view: bigger drum heads, thicker rims.
    const drumR = game.variant === 'flat-b' ? 58 : 46;
    const drumRy = game.variant === 'flat-b' ? 54 : 44;
    centers.forEach((ctr, i) => {
      // Glowing strike zone ring around each drum.
      c.save();
      c.strokeStyle = i === 1 ? '#ffd23f' : '#f5a623';
      c.lineWidth = 4;
      c.shadowColor = '#ffb347';
      c.shadowBlur = 18;
      c.beginPath(); c.ellipse(ctr.x, ctr.y, w / 2 + 34, 52, 0, 0, Math.PI * 2); c.stroke();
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
      c.font = `bold ${game.variant === 'flat-b' ? 32 : 26}px sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(['J', 'K', 'L'][i], ctr.x, ctr.y);
    });
    // Zone labels.
    c.fillStyle = '#f2e6c8';
    c.font = 'bold 15px sans-serif';
    c.textAlign = 'center';
    c.fillText('STRIKE ZONE — hit the drum as the spice crosses the ring', 980 + (game.zoneShift || 0), 560);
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
    // Glyph + kind label.
    c.fillStyle = '#fff';
    c.font = `bold ${Math.round(22 * scale)}px sans-serif`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(def.glyph, x, y - 2);
    c.fillStyle = '#f2e6c8';
    c.font = `bold ${Math.round(11 * scale)}px sans-serif`;
    c.fillText(def.label, x, y + r + 12);
    // Rain ingredients wear a hot red ring instead of a text label,
    // so the Typhoon reads at a glance without covering the combo readout.
    if (ing.rain) {
      c.strokeStyle = '#ff3b1f';
      c.lineWidth = 4;
      c.beginPath(); c.arc(x, y, r + 6, 0, Math.PI * 2); c.stroke();
    }
  }

  drawFlash(game) {
    const c = this.ctx;
    if (!game.flash || game.beatNow > game.flash.until) return;
    c.save();
    c.globalAlpha = 0.95;
    c.fillStyle = game.flash.color;
    c.font = 'bold 38px sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = game.flash.color;
    c.shadowBlur = 24;
    c.fillText(game.flash.text, 640, 178);
    c.restore();
  }

  drawCombo(game) {
    const c = this.ctx;
    if (game.combo < 2) return;
    c.save();
    c.textAlign = 'center';
    c.fillStyle = '#ffd23f';
    c.font = 'bold 54px sans-serif';
    c.shadowColor = '#ff7b2e';
    c.shadowBlur = 20;
    c.fillText(`COMBO x${game.combo}`, 640, 252);
    c.font = 'bold 20px sans-serif';
    c.fillStyle = '#f2e6c8';
    c.shadowBlur = 0;
    c.fillText(`PERFECT CHAIN x${game.maxCombo} BEST  •  MULTIPLIER x${game.multiplier}`, 640, 282);
    c.restore();
  }
}
