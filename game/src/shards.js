// Falling light shards: what they are, how they spawn, how they fall.
// Amber and teal must be caught with a matching prism hue; gold matches
// either hue but falls faster and zigzags, so it is the risk-reward catch.
import { CONFIG } from './config.js';
import { chance, pick, range } from './random.js';

export const HUE = { AMBER: 'amber', TEAL: 'teal', GOLD: 'gold' };

export class Shard {
  constructor(x, y, hue, fallSpeed, drift, spin) {
    this.x = x;
    this.y = y;
    this.hue = hue;
    this.fallSpeed = fallSpeed;
    this.drift = drift;
    this.spin = spin;
    this.angle = 0;
    this.radius = hue === HUE.GOLD ? 19 : CONFIG.shard.radius;
    this.age = 0;
  }

  update(dt) {
    this.age += dt;
    this.y += this.fallSpeed * dt;
    this.x += this.drift * dt;
    if (this.hue === HUE.GOLD) {
      this.x += Math.sin(this.age * 5) * 46 * dt;
    }
    this.angle += this.spin * dt;
  }

  get color() {
    if (this.hue === HUE.AMBER) return CONFIG.colors.amber;
    if (this.hue === HUE.TEAL) return CONFIG.colors.teal;
    return CONFIG.colors.gold;
  }
}

export class ShardField {
  constructor(rng) {
    this.rng = rng;
    this.shards = [];
    this.spawnTimer = 0.4;
  }

  reset() {
    this.shards = [];
    this.spawnTimer = 0.4;
  }

  spawnInterval(wave) {
    const v = CONFIG.shard.baseInterval - wave * CONFIG.shard.intervalPerWave;
    return Math.max(CONFIG.shard.minInterval, v);
  }

  fallSpeed(wave, hue) {
    let v = CONFIG.shard.baseFall + wave * CONFIG.shard.fallPerWave;
    if (hue === HUE.GOLD) v += CONFIG.shard.goldFallBonus;
    return v * range(this.rng, 0.9, 1.12);
  }

  spawnOne(wave, y = -30) {
    const hue = chance(this.rng, CONFIG.shard.goldChance)
      ? HUE.GOLD
      : pick(this.rng, [HUE.AMBER, HUE.TEAL]);
    const x = range(this.rng, 40, CONFIG.width - 40);
    const shard = new Shard(
      x,
      y,
      hue,
      this.fallSpeed(wave, hue),
      range(this.rng, -24, 24),
      range(this.rng, -1.6, 1.6),
    );
    this.shards.push(shard);
    return shard;
  }

  // Returns the shards that fell past the floor this frame.
  update(dt, wave) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnOne(wave);
      if (wave >= 2 && chance(this.rng, CONFIG.shard.pairChance)) {
        this.spawnOne(wave);
      }
      this.spawnTimer = this.spawnInterval(wave);
    }
    const missed = [];
    for (const shard of this.shards) shard.update(dt);
    this.shards = this.shards.filter((shard) => {
      if (shard.y - shard.radius > CONFIG.height) {
        missed.push(shard);
        return false;
      }
      return true;
    });
    return missed;
  }

  remove(shard) {
    const i = this.shards.indexOf(shard);
    if (i >= 0) this.shards.splice(i, 1);
  }

  clearAll() {
    const n = this.shards.length;
    this.shards = [];
    return n;
  }
}
