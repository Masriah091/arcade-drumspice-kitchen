// drumspice-input.js — keyboard + mouse input for Drumspice Kitchen.
// Three drums: keys J / K / L (also D / F / G for left-hand players), and
// mouse clicks directly on a drum. Every press is answered the same frame:
// the game records the press time and the strike is judged immediately.
export class DrumInput {
  constructor(canvas) {
    this.canvas = canvas;
    this.pressQueue = [];   // { drum: 0|1|2, at: performance.now() }
    this.keyQueue = [];     // non-drum keys pressed this frame
    this.mouse = { x: 0, y: 0, clicked: false };
    this.onKey = this.onKey.bind(this);
    this.onMouse = this.onMouse.bind(this);
    this.onMove = this.onMove.bind(this);
    window.addEventListener('keydown', this.onKey);
    canvas.addEventListener('mousedown', this.onMouse);
    canvas.addEventListener('mousemove', this.onMove);
    // Touch taps strike drums exactly like mouse clicks.
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.touches[0];
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = (t.clientX - rect.left) * (this.canvas.width / rect.width);
      this.mouse.y = (t.clientY - rect.top) * (this.canvas.height / rect.height);
      this.mouse.clicked = true;
    }, { passive: false });
  }

  onKey(e) {
    const k = e.key.toLowerCase();
    const map = { j: 0, d: 0, k: 1, f: 1, l: 2, g: 2 };
    if (k in map) {
      this.pressQueue.push({ drum: map[k], at: performance.now() });
      e.preventDefault();
      return;
    }
    if ([' ', 'enter', 'escape', 'm', 'r', '1', '2', '3', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      this.keyQueue.push(k);
      e.preventDefault();
    }
  }

  onMouse(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
    this.mouse.y = (e.clientY - rect.top) * (this.canvas.height / rect.height);
    this.mouse.clicked = true;
  }

  onMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
    this.mouse.y = (e.clientY - rect.top) * (this.canvas.height / rect.height);
  }

  // Drain drum presses since last call.
  takePresses() {
    const out = this.pressQueue;
    this.pressQueue = [];
    return out;
  }

  // Drain menu keys since last call.
  takeKeys() {
    const out = this.keyQueue;
    this.keyQueue = [];
    return out;
  }

  takeClick() {
    const c = this.mouse.clicked;
    this.mouse.clicked = false;
    return c ? { x: this.mouse.x, y: this.mouse.y } : null;
  }
}
