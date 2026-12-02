// Synthesized sound: every effect is an oscillator, no audio files.
// The context is created lazily on the first user gesture, so the game
// stays silent (and error-free) in screenshots and before play starts.
export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (Ctor) this.ctx = new Ctor();
      } catch (err) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  tone(freq, dur, type, vol, delay = 0, slideTo = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  catchNote(combo) {
    this.ensure();
    const step = Math.min(combo, 12);
    const base = 440 * Math.pow(2, step / 12);
    this.tone(base, 0.09, 'sine', 0.16);
    this.tone(base * 1.5, 0.07, 'sine', 0.08, 0.02);
  }

  goldNote() {
    this.ensure();
    this.tone(880, 0.1, 'triangle', 0.18);
    this.tone(1318, 0.12, 'triangle', 0.14, 0.05);
  }

  wrongBuzz() {
    this.ensure();
    this.tone(150, 0.2, 'square', 0.14, 0, 90);
  }

  waveChime() {
    this.ensure();
    this.tone(660, 0.1, 'sine', 0.14);
    this.tone(880, 0.14, 'sine', 0.14, 0.09);
  }

  clearBlast() {
    this.ensure();
    this.tone(300, 0.25, 'sawtooth', 0.1, 0, 1200);
  }

  gameOverTune() {
    this.ensure();
    this.tone(392, 0.16, 'triangle', 0.16);
    this.tone(311, 0.16, 'triangle', 0.16, 0.15);
    this.tone(233, 0.3, 'triangle', 0.16, 0.3);
  }
}
