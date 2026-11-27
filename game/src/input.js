// Keyboard and mouse input for Wattle's Great Thanksgiving Escape.
// Tracks which keys are held and which were just pressed (edge-triggered, so a
// jump fires once per press, not once per frame). Mouse click and touch count
// as a jump, so the game is playable with a mouse alone.
export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set(); // cleared by main.js at the end of each frame
    this.onFirstGesture = null; // set by main.js: unlocks audio on first input
    this._gestured = false;

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      this.held.add(event.code);
      this.pressed.add(event.code);
      this._gesture();
      // Keep Space / arrows from scrolling the page while playing.
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
        event.preventDefault();
      }
    });
    window.addEventListener('keyup', (event) => {
      this.held.delete(event.code);
    });
    window.addEventListener('blur', () => {
      this.held.clear();
    });
    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.pressed.add('Pointer');
      this._gesture();
    });
  }

  _gesture() {
    if (!this._gestured) {
      this._gestured = true;
      if (this.onFirstGesture) this.onFirstGesture();
    }
  }

  isHeld(...codes) {
    return codes.some((c) => this.held.has(c));
  }

  wasPressed(...codes) {
    return codes.some((c) => this.pressed.has(c));
  }

  endFrame() {
    this.pressed.clear();
  }

  // Convenience predicates, named for what the player means to do.
  // J is an alternate jump and K an alternate dash, for players who prefer
  // the home row.
  get jumpPressed() {
    return this.wasPressed('Space', 'KeyW', 'KeyJ', 'ArrowUp', 'Pointer');
  }

  get duckHeld() {
    return this.isHeld('KeyS', 'ArrowDown');
  }

  get dashPressed() {
    return this.wasPressed('ShiftLeft', 'ShiftRight', 'KeyK');
  }

  get hideHeld() {
    return this.isHeld('KeyH');
  }

  get pausePressed() {
    return this.wasPressed('KeyP', 'Escape');
  }

  get restartPressed() {
    return this.wasPressed('KeyR');
  }

  get mutePressed() {
    return this.wasPressed('KeyM');
  }

  get confirmPressed() {
    return this.wasPressed('Enter', 'Space', 'Pointer');
  }
}
