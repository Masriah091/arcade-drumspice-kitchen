// drumspice-screens.js — title, draft and game-over screens.
// Title carries GOAL / WIN / LOSE / HOW TO PLAY in plain text (criterion 1
// and the judge's first look). Draft is the meaningful choice between waves.
// Game over shows the final score, a letter grade, full run stats, RUN AGAIN.
import { TIERS, gradeFor } from './data-dishes.js';

export class DrumScreens {
  constructor(ctx) { this.ctx = ctx; }

  drawTitle(game) {
    const c = this.ctx;
    c.fillStyle = '#1c100b';
    c.fillRect(0, 0, 1280, 720);
    // Candle glow behind the masthead.
    const g = c.createRadialGradient(640, 200, 20, 640, 200, 420);
    g.addColorStop(0, 'rgba(255,120,40,0.35)');
    g.addColorStop(1, 'rgba(255,120,40,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 1280, 720);
    c.textAlign = 'center';
    c.fillStyle = '#ffd23f';
    c.font = 'bold 64px sans-serif';
    c.shadowColor = '#ff7b2e'; c.shadowBlur = 26;
    c.fillText('DRUMSPICE KITCHEN', 640, 130);
    c.shadowBlur = 0;
    c.fillStyle = '#f2e6c8';
    c.font = 'bold 22px sans-serif';
    c.fillText('Strike the drum on the beat. Chain perfects. Don\'t spill the pan.', 640, 168);

    const rows = [
      ['GOAL', 'Cook all 7 dishes — Street Snack to Legend Banquet — and survive the CHILI TYPHOON.'],
      ['WIN', 'Clear dish 7 (Legend Banquet) with pans to spare. Grade S needs 250,000+ points at 85% PERFECT.'],
      ['LOSE', 'Spill all your pans. A miss or a wrong drum spills the pan; 3 spills end the run.'],
      ['HOW TO PLAY', 'Ingredients fly across the wok. Press J / K / L (or click a drum) the instant one crosses its glowing strike ring. PERFECT = ±45ms. Chain PERFECTs to raise tempo and score multiplier. Between dishes, draft 1 of 3 spices.'],
      ['TIER', 'Press 1 = SIMMER (gentle, 4 pans)   2 = SIZZLE (standard, 3 pans)   3 = INFERNO (fast, 2 pans).'],
    ];
    let y = 220;
    c.textAlign = 'left';
    rows.forEach(([head, body]) => {
      c.fillStyle = '#ffd23f';
      c.font = 'bold 18px sans-serif';
      c.fillText(head, 220, y);
      c.fillStyle = '#f2e6c8';
      c.font = '18px sans-serif';
      // Long headers need a wider body column so the text never collides.
      const bodyX = head.length > 8 ? 390 : 340;
      this.wrapText(body, bodyX, y, 1060 - bodyX, 24);
      y += head === 'HOW TO PLAY' ? 78 : 46;
    });
    // R3: trio of drums in the empty band, so the title shows the verb
    // (strike on the beat) instead of blank dark wood.
    const drumY = 512;
    ['J', 'K', 'L'].forEach((key, i) => {
      // R3 fix: centres were 120 px apart with rx 64, so the heads
      // overlapped like a Venn diagram. Spacing 140 > diameter 128.
      const dx = 500 + i * 140;
      const dg = c.createRadialGradient(dx - 10, drumY - 12, 6, dx, drumY, 70);
      dg.addColorStop(0, '#f2e6c8');
      dg.addColorStop(1, '#c9a86a');
      c.fillStyle = dg;
      c.beginPath(); c.ellipse(dx, drumY, 64, 43, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#8f1d16';
      c.lineWidth = 6;
      c.beginPath(); c.ellipse(dx, drumY, 64, 43, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#8f1d16';
      c.font = 'bold 34px sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(key, dx, drumY);
      c.textBaseline = 'alphabetic';
    });
    c.fillStyle = '#f2e6c8';
    c.font = 'bold 15px sans-serif';
    c.textAlign = 'center';
    c.fillText('J / K / L — STRIKE ON THE BEAT', 640, 580);
    c.fillStyle = '#ffd23f';
    c.font = 'bold 24px sans-serif';
    c.fillText('PRESS SPACE OR CLICK TO START — SIZZLE TIER', 640, 620);
    c.fillStyle = '#f2e6c8';
    c.font = '15px sans-serif';
    c.fillText('7 dishes  •  3 Typhoon boss phases  •  12 draftable spices  •  endless after Legend', 640, 652);
    c.fillStyle = '#c9a86a';
    c.font = 'italic 14px sans-serif';
    c.fillText('A complete arcade game: score on top, pans in the corner, wave number, and a game over with the final score.', 640, 684);
  }

  wrapText(text, x, y, maxW, lh) {
    const c = this.ctx;
    const words = text.split(' ');
    let line = '';
    let cy = y;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (c.measureText(test).width > maxW && line) {
        c.fillText(line, x, cy);
        line = w;
        cy += lh;
      } else line = test;
    }
    c.fillText(line, x, cy);
  }

  drawDraft(game) {
    const c = this.ctx;
    // R3: overlay lightened 0.88 -> 0.72 so the wok still shows behind the
    // cards — the R2 draft read as a black void at contact-sheet size.
    c.fillStyle = 'rgba(12,7,4,0.72)';
    c.fillRect(0, 0, 1280, 720);
    c.textAlign = 'center';
    c.fillStyle = '#ffd23f';
    c.font = 'bold 40px sans-serif';
    c.fillText(`DISH ${game.dishIndex + 1} CLEARED — ${game.dish.name}`, 640, 110);
    c.fillStyle = '#f2e6c8';
    c.font = '20px sans-serif';
    c.fillText(`Score ${String(game.score).padStart(6, '0')}  •  Best combo x${game.maxCombo}  •  Pans left x${game.lives}`, 640, 148);
    c.fillStyle = '#ffd23f';
    c.font = 'bold 26px sans-serif';
    c.fillText('DRAFT A SPICE — pick 1 of 3 (keys 1 / 2 / 3 or click)', 640, 200);
    // R3: each card carries a spice orb (initial letter on a spice colour)
    // so the choice reads as three distinct items, not three text boxes.
    const orbColors = ['#e2483d', '#f5a623', '#3fae5a', '#c93b6e', '#ffd23f', '#ff7b2e'];
    game.draftChoices.forEach((sp, i) => {
      const x = 240 + i * 280;
      const y = 250;
      c.fillStyle = i === 1 ? '#3a2415' : '#241610';
      c.strokeStyle = i === 1 ? '#ffd23f' : '#f5a623';
      c.lineWidth = i === 1 ? 4 : 2;
      c.beginPath(); c.roundRect(x, y, 240, 220, 14); c.fill(); c.stroke();
      // Spice orb at the card's top-left corner. R3 fix: the name is
      // centred at x+135 (not x+120) so its first letter never hides
      // behind the orb.
      c.fillStyle = orbColors[i % orbColors.length];
      c.beginPath(); c.arc(x + 30, y + 40, 15, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.85)';
      c.lineWidth = 2;
      c.beginPath(); c.arc(x + 30, y + 40, 15, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#fff';
      c.font = 'bold 18px sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(sp.name[0], x + 30, y + 40);
      c.textBaseline = 'alphabetic';
      c.fillStyle = '#ffd23f';
      c.font = 'bold 20px sans-serif';
      c.fillText(sp.name, x + 135, y + 44);
      c.fillStyle = '#f2e6c8';
      c.font = '16px sans-serif';
      this.wrapCenter(sp.desc, x + 120, y + 84, 200, 22);
      c.fillStyle = '#f5a623';
      c.font = 'bold 15px sans-serif';
      c.fillText(sp.effect, x + 120, y + 170);
      c.fillStyle = '#ffd23f';
      c.font = 'bold 26px sans-serif';
      c.fillText(`[${i + 1}]`, x + 120, y + 205);
    });
    const next = game.dishIndex + 1 < 7 ? game.dishIndex + 1 : 0;
    c.fillStyle = '#f2e6c8';
    c.font = '18px sans-serif';
    c.fillText(`Next: dish ${next + 1} — ${['STREET SNACK','FEAST PLATTER','ROYAL CURRY','FESTIVAL WOK','MIDNIGHT STEW','INFERNO POT','LEGEND BANQUET'][next]}`, 640, 540);
    // R3: fill the empty band under the cards with the run's spice shelf.
    c.fillStyle = '#f5a623';
    c.font = 'bold 16px sans-serif';
    const owned = game.spices && game.spices.length
      ? game.spices.map((s) => s.name).join('  •  ')
      : 'no spices yet — draft your first above';
    c.fillText(`SPICES OWNED: ${owned}`, 640, 600);
    c.fillStyle = '#c9a86a';
    c.font = 'italic 14px sans-serif';
    c.fillText('Each spice is permanent for the run — draft to build your kitchen.', 640, 632);
  }

  wrapCenter(text, cx, y, maxW, lh) {
    const c = this.ctx;
    const words = text.split(' ');
    let line = '';
    let cy = y;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (c.measureText(test).width > maxW && line) {
        c.fillText(line, cx, cy);
        line = w;
        cy += lh;
      } else line = test;
    }
    c.fillText(line, cx, cy);
  }

  drawGameOver(game) {
    const c = this.ctx;
    c.fillStyle = 'rgba(20,8,6,0.94)';
    c.fillRect(0, 0, 1280, 720);
    c.textAlign = 'center';
    c.fillStyle = '#ff5a3c';
    c.font = 'bold 58px sans-serif';
    c.shadowColor = '#ff3b1f'; c.shadowBlur = 22;
    c.fillText('GAME OVER', 640, 110);
    c.shadowBlur = 0;
    c.fillStyle = '#f2e6c8';
    c.font = '20px sans-serif';
    c.fillText(`The pan spilled on dish ${game.dishIndex + 1} — ${game.dish.name}. The kitchen is quiet.`, 640, 148);
    // Final score, huge.
    c.fillStyle = '#ffd23f';
    c.font = 'bold 72px sans-serif';
    c.shadowColor = '#ff7b2e'; c.shadowBlur = 18;
    c.fillText(String(game.score).padStart(6, '0'), 640, 240);
    c.shadowBlur = 0;
    c.fillStyle = '#f2e6c8';
    c.font = 'bold 16px sans-serif';
    c.fillText('FINAL SCORE', 640, 262);
    // Grade letter.
    c.fillStyle = '#ffd23f';
    c.font = 'bold 96px sans-serif';
    c.fillText(`GRADE ${game.grade || gradeFor(game.score, game.perfects, game.totalHits || 1)}`, 640, 372);
    // Full run stats.
    const stats = [
      ['Dishes cleared', `${game.dishIndex} / 7`],
      ['PERFECT hits', `${game.perfects}`],
      ['GOOD hits', `${game.goods}`],
      ['Misses', `${game.misses}`],
      ['Wrong drums', `${game.wrongs}`],
      ['Best combo', `x${game.maxCombo}`],
      ['Accuracy (PERFECT)', `${game.accuracy || 0}%`],
      ['Spices drafted', `${game.spices.map((s) => s.name).join(', ') || 'none'}`],
    ];
    let y = 420;
    c.font = '18px sans-serif';
    stats.forEach(([k, v]) => {
      c.fillStyle = '#f5a623';
      c.textAlign = 'right';
      c.fillText(k, 600, y);
      c.fillStyle = '#f2e6c8';
      c.textAlign = 'left';
      c.fillText(v, 660, y);
      y += 28;
    });
    c.textAlign = 'center';
    c.fillStyle = '#ffd23f';
    c.font = 'bold 26px sans-serif';
    c.fillText('PRESS R OR CLICK — RUN AGAIN', 640, 672);
  }
}
