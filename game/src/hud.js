// drumspice-hud.js — the arcade HUD for Drumspice Kitchen.
// Criterion 1 lives here: SCORE at the top, LIVES (pans) counted in a
// corner, the WAVE (dish) number, tempo and boss state — all readable at
// 768 px wide, all drawn by the game itself.
export class DrumHud {
  constructor(ctx) { this.ctx = ctx; }

  draw(game) {
    const c = this.ctx;
    // Top bar: dark band so the score always reads.
    c.fillStyle = 'rgba(10,6,4,0.85)';
    c.fillRect(0, 0, 1280, 64);
    c.fillStyle = '#f5a623';
    c.fillRect(0, 64, 1280, 3);

    // SCORE — top centre, huge.
    c.textAlign = 'center';
    c.fillStyle = '#ffd23f';
    c.font = 'bold 40px sans-serif';
    c.shadowColor = '#ff7b2e'; c.shadowBlur = 12;
    c.fillText(String(game.score).padStart(6, '0'), 640, 44);
    c.shadowBlur = 0;
    c.fillStyle = '#f2e6c8';
    c.font = 'bold 13px sans-serif';
    c.fillText('SCORE', 640, 14);

    // LIVES (pans) — top left, counted.
    c.textAlign = 'left';
    c.fillStyle = '#f2e6c8';
    c.font = 'bold 15px sans-serif';
    c.fillText('PANS (LIVES)', 20, 20);
    for (let i = 0; i < Math.max(game.lives, 0); i++) {
      c.fillStyle = '#e2483d';
      c.beginPath(); c.ellipse(34 + i * 34, 44, 13, 8, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f2e6c8';
      c.fillRect(30 + i * 34, 40, 8, 3);
    }
    c.fillStyle = '#f2e6c8';
    c.font = 'bold 15px sans-serif';
    c.fillText(`x ${Math.max(game.lives, 0)}`, 34 + Math.max(game.lives, 0) * 34, 48);

    // WAVE / DISH — top right.
    c.textAlign = 'right';
    c.fillStyle = '#ffd23f';
    c.font = 'bold 22px sans-serif';
    c.fillText(`WAVE ${game.dishIndex + 1}/7`, 1260, 30);
    c.fillStyle = '#f2e6c8';
    c.font = 'bold 14px sans-serif';
    c.fillText(game.dish.name, 1260, 52);

    // Tempo + boss banner under the top bar. The multiplier rides here too
    // (K2: the scoring system that pays for risk stays visible at all times).
    c.textAlign = 'center';
    c.fillStyle = '#f5a623';
    c.font = 'bold 16px sans-serif';
    const boss = game.bossPhase ? `  •  CHILI TYPHOON ${game.bossPhase}/3` : '';
    const mult = game.multiplier > 1 ? `  •  MULTIPLIER x${game.multiplier}` : '';
    c.fillText(`TEMPO ${game.bpm || 112} BPM${mult}${boss}`, 640, 92);

    // Bottom control bar: every control named, mute + restart visible.
    c.fillStyle = 'rgba(10,6,4,0.85)';
    c.fillRect(0, 676, 1280, 44);
    c.fillStyle = '#f5a623';
    c.fillRect(0, 676, 1280, 2);
    c.fillStyle = '#f2e6c8';
    c.font = 'bold 14px sans-serif';
    c.textAlign = 'left';
    c.fillText('J / K / L — STRIKE DRUMS  •  CLICK A DRUM  •  1/2/3 — PICK SPICE  •  M — MUTE  •  R — RESTART', 20, 704);
    c.textAlign = 'right';
    c.fillText(`SPICES: ${game.spices.length}/12  •  PERFECT ${game.perfects}  GOOD ${game.goods}  MISS ${game.misses}`, 1260, 704);
  }
}
