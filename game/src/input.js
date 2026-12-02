// Keyboard and mouse input. The game reads edges (pressed this frame),
// never raw events, so one press is one flip, one clear, one restart.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.left = false;
    this.right = false;
    this.mouseX = null;
    this.flipQueued = false;
    this.clearQueued = false;
    this.startQueued = false;
    this.restartQueued = false;
    this.muteQueued = false;

    window.addEventListener('keydown', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { this.left = true; e.preventDefault(); }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { this.right = true; e.preventDefault(); }
      else if (e.code === 'Space') { this.flipQueued = true; e.preventDefault(); }
      else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { this.clearQueued = true; }
      else if (e.code === 'Enter') { this.startQueued = true; }
      else if (e.code === 'KeyR') { this.restartQueued = true; }
      else if (e.code === 'KeyM') { this.muteQueued = true; }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.left = false;
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') this.right = false;
    });
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((e.clientX - rect.left) / rect.width) * 1280;
    });
    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) { this.flipQueued = true; this.startQueued = true; this.restartQueued = true; }
      else if (e.button === 2) { this.clearQueued = true; }
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  moveDirection() {
    return (this.right ? 1 : 0) - (this.left ? 1 : 0);
  }

  consumeFlip() { const v = this.flipQueued; this.flipQueued = false; return v; }
  consumeClear() { const v = this.clearQueued; this.clearQueued = false; return v; }
  consumeStart() { const v = this.startQueued; this.startQueued = false; return v; }
  consumeRestart() { const v = this.restartQueued; this.restartQueued = false; return v; }
  consumeMute() { const v = this.muteQueued; this.muteQueued = false; return v; }

  clearQueues() {
    this.flipQueued = false;
    this.clearQueued = false;
    this.startQueued = false;
    this.restartQueued = false;
    this.muteQueued = false;
  }
}
