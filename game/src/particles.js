// Burst particles and floating score text. Pure decoration: the game
// never reads them, so they can never change a catch or a score.
export class Particles {
  constructor() {
    this.bits = [];
    this.texts = [];
  }

  reset() {
    this.bits = [];
    this.texts = [];
  }

  burst(x, y, color, count = 14) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 220;
      this.bits.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0.45 + Math.random() * 0.35,
        age: 0,
        size: 2 + Math.random() * 4,
        color,
      });
    }
  }

  floatText(x, y, text, color) {
    this.texts.push({ x, y, text, color, age: 0, life: 0.9 });
  }

  update(dt) {
    for (const bit of this.bits) {
      bit.age += dt;
      bit.x += bit.vx * dt;
      bit.y += bit.vy * dt;
      bit.vy += 320 * dt;
    }
    this.bits = this.bits.filter((bit) => bit.age < bit.life);
    for (const text of this.texts) {
      text.age += dt;
      text.y -= 42 * dt;
    }
    this.texts = this.texts.filter((text) => text.age < text.life);
  }

  draw(ctx) {
    for (const bit of this.bits) {
      const alpha = 1 - bit.age / bit.life;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = bit.color;
      ctx.fillRect(bit.x - bit.size / 2, bit.y - bit.size / 2, bit.size, bit.size);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px system-ui, sans-serif';
    for (const text of this.texts) {
      const alpha = 1 - text.age / text.life;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = text.color;
      ctx.fillText(text.text, text.x, text.y);
    }
    ctx.globalAlpha = 1;
  }
}
