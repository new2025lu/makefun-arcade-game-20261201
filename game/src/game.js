// The game itself: state machine (title / playing / over), collisions,
// difficulty, restart. It owns the prism, the shard field, the score and
// the particles, and nothing else owns them.
import { CONFIG } from './config.js';
import { makeRng } from './random.js';
import { Input } from './input.js';
import { Sound } from './audio.js';
import { Prism } from './prism.js';
import { ShardField, HUE } from './shards.js';
import { Scoreboard } from './score.js';
import { Particles } from './particles.js';
import { renderGame } from './render.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.sound = new Sound();
    this.rng = makeRng((Date.now() % 2147483647) || 1);
    this.prism = new Prism();
    this.field = new ShardField(this.rng);
    this.score = new Scoreboard();
    this.particles = new Particles();
    this.state = 'title';
    this.time = 0;
    this.frozen = false;
  }

  start() {
    this.prism.reset();
    this.field.reset();
    this.score.reset();
    this.particles.reset();
    this.state = 'playing';
    this.input.clearQueues();
  }

  endGame() {
    this.state = 'over';
    this.sound.gameOverTune();
  }

  update(dt) {
    this.time += dt;
    if (this.input.consumeMute()) this.sound.muted = !this.sound.muted;
    if (this.state === 'title') {
      this.field.update(dt, 1);
      if (this.input.consumeStart()) {
        this.sound.ensure();
        this.start();
      }
      return;
    }
    if (this.state === 'over') {
      this.particles.update(dt);
      if (this.input.consumeRestart()) {
        this.sound.ensure();
        this.start();
      }
      return;
    }
    // Playing.
    if (this.input.consumeFlip()) {
      this.prism.flip();
      this.sound.ensure();
    }
    if (this.input.consumeClear() && this.prism.clearReady) {
      const cleared = this.field.clearAll();
      const points = this.score.onClear(cleared);
      this.prism.spendCharge();
      this.sound.clearBlast();
      this.particles.floatText(this.prism.x, this.prism.y - 60, `CLEAR +${points}`, CONFIG.colors.gold);
    }
    this.prism.move(dt, this.input.moveDirection(), this.input.mouseX);
    const missed = this.field.update(dt, this.score.wave);
    for (const shard of missed) {
      if (shard.hue === this.prism.hue) this.score.onMissedMatch();
    }
    for (const shard of [...this.field.shards]) {
      if (!this.prism.catches(shard)) continue;
      this.field.remove(shard);
      if (shard.hue === HUE.GOLD) {
        const points = this.score.onCatch(shard);
        this.prism.addCharge(1);
        this.sound.goldNote();
        this.particles.burst(shard.x, shard.y, shard.color, 18);
        this.particles.floatText(shard.x, shard.y - 20, `+${points}`, CONFIG.colors.gold);
      } else if (shard.hue === this.prism.hue) {
        const points = this.score.onCatch(shard);
        this.prism.addCharge(1);
        this.sound.catchNote(this.score.combo);
        this.particles.burst(shard.x, shard.y, shard.color, 12);
        this.particles.floatText(shard.x, shard.y - 20, `+${points}`, shard.color);
        if (this.score.waveAnnounce > 1.5) this.sound.waveChime();
      } else {
        this.score.onWrongCatch();
        this.prism.jolt();
        this.sound.wrongBuzz();
        this.particles.burst(shard.x, shard.y, CONFIG.colors.danger, 16);
        this.particles.floatText(shard.x, shard.y - 20, 'WRONG HUE!', CONFIG.colors.danger);
        if (this.score.gameOver) {
          this.endGame();
          return;
        }
      }
    }
    this.score.tick(dt);
    this.particles.update(dt);
  }

  render() {
    renderGame(this.ctx, this, this.time);
  }
}
