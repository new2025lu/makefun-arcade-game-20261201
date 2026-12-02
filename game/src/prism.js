// The prism catcher: one triangle at the floor that the player slides
// with mouse or arrow keys. Its hue flips on Space or click; only shards
// of the same hue (or gold) are safe to catch.
import { CONFIG } from './config.js';
import { HUE } from './shards.js';

export class Prism {
  constructor() {
    this.x = CONFIG.width / 2;
    this.hue = HUE.AMBER;
    this.charge = 0;
    this.flash = 0;
    this.shake = 0;
  }

  reset() {
    this.x = CONFIG.width / 2;
    this.hue = HUE.AMBER;
    this.charge = 0;
    this.flash = 0;
    this.shake = 0;
  }

  get y() {
    return CONFIG.prism.y;
  }

  get width() {
    return CONFIG.prism.width;
  }

  get height() {
    return CONFIG.prism.height;
  }

  get color() {
    return this.hue === HUE.AMBER ? CONFIG.colors.amber : CONFIG.colors.teal;
  }

  get chargeMax() {
    return CONFIG.clearEvery;
  }

  get clearReady() {
    return this.charge >= this.chargeMax;
  }

  flip() {
    this.hue = this.hue === HUE.AMBER ? HUE.TEAL : HUE.AMBER;
    this.flash = 0.18;
  }

  addCharge(n) {
    this.charge = Math.min(this.chargeMax, this.charge + n);
  }

  spendCharge() {
    this.charge = 0;
  }

  jolt() {
    this.shake = 0.25;
  }

  move(dt, direction, mouseX) {
    if (mouseX !== null && mouseX !== undefined) {
      const half = this.width / 2;
      const target = Math.max(half, Math.min(CONFIG.width - half, mouseX));
      this.x += (target - this.x) * Math.min(1, CONFIG.prism.lerp * dt * 60);
    }
    if (direction !== 0) {
      this.x += direction * CONFIG.prism.speed * dt;
      const half = this.width / 2;
      this.x = Math.max(half, Math.min(CONFIG.width - half, this.x));
    }
    if (this.flash > 0) this.flash -= dt;
    if (this.shake > 0) this.shake -= dt;
  }

  // A shard is caught when its circle overlaps the prism's body.
  catches(shard) {
    const half = this.width / 2;
    const withinX = Math.abs(shard.x - this.x) <= half + shard.radius * 0.55;
    const withinY = shard.y + shard.radius >= this.y && shard.y - shard.radius <= this.y + this.height;
    return withinX && withinY;
  }
}
