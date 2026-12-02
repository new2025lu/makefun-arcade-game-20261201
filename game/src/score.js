// Score, combo, lives and waves. Matching catches build a combo that
// multiplies points; a wrong catch or a missed match resets it, so the
// score pays for staying clean under pressure.
import { CONFIG } from './config.js';
import { HUE } from './shards.js';

export class Scoreboard {
  constructor() {
    this.reset();
  }

  reset() {
    this.score = 0;
    this.combo = 0;
    this.multiplier = 1;
    this.lives = CONFIG.lives;
    this.wave = 1;
    this.matches = 0;
    this.bestCombo = 0;
    this.waveAnnounce = 0;
  }

  // Returns the points earned for a caught shard, or 0 for a wrong hue.
  onCatch(shard) {
    if (shard.hue === HUE.GOLD) {
      const points = CONFIG.goldPoints * this.multiplier;
      this.score += points;
      this.matches += 1;
      this.maybeWaveUp();
      return points;
    }
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.multiplier = 1 + Math.min(CONFIG.comboMax - 1, Math.floor(this.combo / CONFIG.comboStep));
    const points = CONFIG.matchPoints * this.multiplier;
    this.score += points;
    this.matches += 1;
    this.maybeWaveUp();
    return points;
  }

  onWrongCatch() {
    this.lives -= 1;
    this.combo = 0;
    this.multiplier = 1;
  }

  onMissedMatch() {
    this.combo = 0;
    this.multiplier = 1;
  }

  onClear(count) {
    const points = count * CONFIG.clearPoints;
    this.score += points;
    return points;
  }

  maybeWaveUp() {
    const wave = 1 + Math.floor(this.matches / CONFIG.matchesPerWave);
    if (wave > this.wave) {
      this.wave = wave;
      this.waveAnnounce = 1.6;
    }
  }

  tick(dt) {
    if (this.waveAnnounce > 0) this.waveAnnounce -= dt;
  }

  get gameOver() {
    return this.lives <= 0;
  }
}
