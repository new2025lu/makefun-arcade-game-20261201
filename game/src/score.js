// Score, combo, lives and waves. Matching catches build a combo that
// multiplies points; a wrong catch or a missed match resets it, so the
// score pays for staying clean under pressure.
import { CONFIG } from './config.js';
import { HUE } from './shards.js';

// A missed match does not kill the combo at once: the player gets a short
// grace window to catch the next match and keep the combo alive.
const COMBO_GRACE = 0.6;

// Reaching a new wave pays a bonus that grows with the wave, so surviving
// into deeper waves is worth more than farming early ones.
const WAVE_BONUS_PER_WAVE = 10;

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
    this.comboGrace = 0;
    this.comboAtRisk = false;
  }

  // Returns the points earned for a caught shard, or 0 for a wrong hue.
  onCatch(shard) {
    // Any catch saves a combo that a miss put at risk.
    this.comboAtRisk = false;
    this.comboGrace = 0;
    if (shard.hue === HUE.GOLD) {
      const points = CONFIG.goldPoints * this.multiplier;
      this.matches += 1;
      const bonus = this.maybeWaveUp();
      this.score += points + bonus;
      return points + bonus;
    }
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.multiplier = 1 + Math.min(CONFIG.comboMax - 1, Math.floor(this.combo / CONFIG.comboStep));
    const points = CONFIG.matchPoints * this.multiplier;
    this.matches += 1;
    const bonus = this.maybeWaveUp();
    this.score += points + bonus;
    return points + bonus;
  }

  onWrongCatch() {
    this.lives -= 1;
    this.combo = 0;
    this.multiplier = 1;
    this.comboAtRisk = false;
    this.comboGrace = 0;
  }

  onMissedMatch() {
    // A miss puts the combo at risk instead of killing it: catch the next
    // match inside the grace window and the combo survives. A second miss
    // while at risk does not extend the window.
    if (this.combo > 0 && !this.comboAtRisk) {
      this.comboAtRisk = true;
      this.comboGrace = COMBO_GRACE;
    }
  }

  onClear(count) {
    const points = count * CONFIG.clearPoints;
    this.score += points;
    return points;
  }

  // Returns the bonus points for reaching a new wave (0 when the wave
  // does not change). The caller adds them to the catch that triggered it,
  // so the floating "+points" text shows the bonus too.
  maybeWaveUp() {
    const wave = 1 + Math.floor(this.matches / CONFIG.matchesPerWave);
    if (wave > this.wave) {
      this.wave = wave;
      this.waveAnnounce = 1.6;
      return wave * WAVE_BONUS_PER_WAVE;
    }
    return 0;
  }

  tick(dt) {
    if (this.waveAnnounce > 0) this.waveAnnounce -= dt;
    if (this.comboAtRisk) {
      this.comboGrace -= dt;
      if (this.comboGrace <= 0) {
        this.comboAtRisk = false;
        this.combo = 0;
        this.multiplier = 1;
      }
    }
  }

  get gameOver() {
    return this.lives <= 0;
  }
}
