// Canvas drawing: background, shards, prism, particles, HUD and the
// title and game-over screens. Nothing here changes game state.
import { CONFIG } from './config.js';
import { HUE } from './shards.js';

const STARS = [];
for (let i = 0; i < 90; i += 1) {
  const seed = (i * 2654435761) % 1000 / 1000;
  STARS.push({
    x: (seed * 1280 + i * 137) % 1280,
    y: ((seed * 977 + i * 61) % 640),
    r: 0.6 + ((i * 7) % 10) / 10,
    twinkle: (i % 5) * 0.7,
  });
}

function drawBackground(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
  g.addColorStop(0, CONFIG.colors.bgTop);
  g.addColorStop(1, CONFIG.colors.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  for (const star of STARS) {
    const alpha = 0.25 + 0.35 * Math.abs(Math.sin(time * 0.6 + star.twinkle));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#cdd6ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(141, 147, 184, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.floorY);
  ctx.lineTo(CONFIG.width, CONFIG.floorY);
  ctx.stroke();
}

function drawShard(ctx, shard) {
  ctx.save();
  ctx.translate(shard.x, shard.y);
  ctx.rotate(shard.angle);
  ctx.shadowColor = shard.color;
  ctx.shadowBlur = 18;
  ctx.fillStyle = shard.color;
  const r = shard.radius;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.78, 0);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.78, 0);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.45);
  ctx.lineTo(r * 0.35, 0);
  ctx.lineTo(0, r * 0.45);
  ctx.lineTo(-r * 0.35, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPrism(ctx, prism) {
  const shakeX = prism.shake > 0 ? Math.sin(prism.shake * 90) * 4 : 0;
  const x = prism.x + shakeX;
  const y = prism.y;
  const half = prism.width / 2;
  const h = prism.height;
  ctx.save();
  ctx.shadowColor = prism.color;
  ctx.shadowBlur = 24;
  const g = ctx.createLinearGradient(x - half, y, x + half, y);
  g.addColorStop(0, prism.color);
  g.addColorStop(1, '#ffffff');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.lineTo(x + half, y + h * 0.5);
  ctx.lineTo(x - half, y + h * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(x, y - h * 0.25, 5, 0, Math.PI * 2);
  ctx.fill();
  if (prism.flash > 0) {
    ctx.strokeStyle = prism.color;
    ctx.globalAlpha = prism.flash / 0.18;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y - h * 0.25, 30 + (0.18 - prism.flash) * 160, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = prism.color;
  ctx.fillText(prism.hue === HUE.AMBER ? 'AMBER' : 'TEAL', x, y + h * 0.5 + 22);
}

function drawHud(ctx, score, prism) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // Lives in the top-left corner.
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.dim;
  ctx.fillText('LIVES', 28, 34);
  for (let i = 0; i < CONFIG.lives; i += 1) {
    const x = 34 + i * 30;
    const y = 56;
    ctx.fillStyle = i < score.lives ? CONFIG.colors.danger : 'rgba(139, 147, 184, 0.3)';
    ctx.beginPath();
    ctx.moveTo(x, y - 9);
    ctx.lineTo(x + 9, y + 7);
    ctx.lineTo(x - 9, y + 7);
    ctx.closePath();
    ctx.fill();
  }
  // Clear charge under the lives.
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillStyle = prism.clearReady ? CONFIG.colors.gold : CONFIG.colors.dim;
  ctx.fillText(prism.clearReady ? 'CLEAR READY — SHIFT' : `CLEAR ${prism.charge}/${prism.chargeMax}`, 28, 92);
  ctx.fillStyle = 'rgba(139, 147, 184, 0.35)';
  ctx.fillRect(28, 100, 120, 6);
  ctx.fillStyle = CONFIG.colors.gold;
  ctx.fillRect(28, 100, 120 * (prism.charge / prism.chargeMax), 6);
  // Score at the top, centred.
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.dim;
  ctx.fillText('SCORE', CONFIG.width / 2, 34);
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.white;
  ctx.fillText(String(score.score).padStart(7, '0'), CONFIG.width / 2, 76);
  if (score.combo >= 2) {
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = CONFIG.colors.amber;
    ctx.fillText(`COMBO x${score.multiplier}  (${score.combo})`, CONFIG.width / 2, 106);
  }
  // Wave number in the top-right corner.
  ctx.textAlign = 'right';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.dim;
  ctx.fillText('WAVE', CONFIG.width - 28, 34);
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.white;
  ctx.fillText(String(score.wave), CONFIG.width - 28, 76);
  // Controls hint along the bottom.
  ctx.textAlign = 'center';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.dim;
  ctx.fillText('MOUSE or ARROWS move   ·   SPACE / CLICK flip hue   ·   SHIFT clear   ·   M mute', CONFIG.width / 2, CONFIG.height - 14);
}

function drawTitle(ctx, score, prism) {
  ctx.fillStyle = CONFIG.colors.panel;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.amber;
  ctx.fillText('PRISM', CONFIG.width / 2 - 130, 300);
  ctx.fillStyle = CONFIG.colors.teal;
  ctx.fillText('FALL', CONFIG.width / 2 + 170, 300);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.white;
  ctx.fillText('Catch the light that matches your prism. Wrong hue costs a life.', CONFIG.width / 2, 360);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.dim;
  ctx.fillText('Move with the mouse or arrow keys  ·  SPACE or CLICK flips amber / teal', CONFIG.width / 2, 420);
  ctx.fillText('Gold shards match either hue and pay 50  ·  SHIFT clears the sky when charged', CONFIG.width / 2, 452);
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.gold;
  ctx.fillText('CLICK OR PRESS ENTER TO START', CONFIG.width / 2, 530);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.dim;
  ctx.fillText('PRISM FALL — an original arcade game. All art, sound and code made for this entry.', CONFIG.width / 2, 590);
  drawHud(ctx, score, prism);
}

function drawGameOver(ctx, score, prism) {
  ctx.fillStyle = 'rgba(8, 10, 28, 0.78)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.danger;
  ctx.fillText('GAME OVER', CONFIG.width / 2, 280);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.dim;
  ctx.fillText('FINAL SCORE', CONFIG.width / 2, 340);
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.white;
  ctx.fillText(String(score.score).padStart(7, '0'), CONFIG.width / 2, 420);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.white;
  ctx.fillText(`WAVE REACHED ${score.wave}    ·    BEST COMBO x${Math.max(1, Math.min(CONFIG.comboMax, 1 + Math.floor(score.bestCombo / CONFIG.comboStep)))} (${score.bestCombo})`, CONFIG.width / 2, 480);
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.gold;
  ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', CONFIG.width / 2, 560);
  drawHud(ctx, score, prism);
}

function drawWaveBanner(ctx, score) {
  if (score.waveAnnounce <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, score.waveAnnounce);
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.colors.gold;
  ctx.fillText(`WAVE ${score.wave} — FASTER!`, CONFIG.width / 2, 300);
  ctx.restore();
}

export function renderGame(ctx, game, time) {
  drawBackground(ctx, time);
  for (const shard of game.field.shards) drawShard(ctx, shard);
  drawPrism(ctx, game.prism);
  game.particles.draw(ctx);
  if (game.state === 'title') {
    drawTitle(ctx, game.score, game.prism);
  } else if (game.state === 'over') {
    drawGameOver(ctx, game.score, game.prism);
  } else {
    drawHud(ctx, game.score, game.prism);
    drawWaveBanner(ctx, game.score);
  }
}
