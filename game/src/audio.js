// Procedural sound for Wattle's Great Thanksgiving Escape. Every sound is
// synthesised with the Web Audio API — no audio files, no network. A tiny
// pentatonic pluck loop plays underneath, and effects (gobble, jump, coin,
// thud, fanfare) are short oscillator/noise gestures. Audio starts only after
// the player's first gesture, as browsers require.
const NOTE_FREQ = {
  C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.0, A4: 440.0, C5: 523.25, E5: 659.25, G5: 783.99,
};
// A cheerful autumn pluck loop (bar of eight eighth-notes, C major pentatonic).
const MELODY = ['C4', 'E4', 'G4', 'E4', 'A4', 'G4', 'E4', 'D4', 'C4', 'E4', 'G4', 'C5', 'A4', 'G4', 'E4', 'D4'];

export class Sound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.musicTimer = null;
    this.melodyStep = 0;
  }

  // Call from a user gesture (start, jump, click). Safe to call repeatedly.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startMusic();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  // A short oscillator blip with an exponential decay envelope.
  blip(freq, seconds, type = 'sine', volume = 0.2, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  // A filtered noise burst (whoosh / thud / rustle).
  noise(seconds, filterFreq, volume = 0.2, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }

  startMusic() {
    if (this.musicTimer) return;
    // One soft pluck every 0.24s; the loop is quiet so it never fights the effects.
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const note = MELODY[this.melodyStep % MELODY.length];
      this.melodyStep += 1;
      this.blip(NOTE_FREQ[note], 0.22, 'triangle', 0.05);
    }, 240);
  }

  gobble() {
    // A turkey gobble: four quick low clucks falling in pitch.
    [520, 430, 360, 300].forEach((f, i) => this.blip(f, 0.09, 'square', 0.12, i * 0.07));
  }

  jump() {
    this.noise(0.16, 1200, 0.1);
    this.blip(300, 0.12, 'sine', 0.08);
  }

  land() {
    // A soft thud when Wattle's feet touch down again.
    this.noise(0.09, 500, 0.08);
  }

  flap() {
    this.noise(0.12, 1800, 0.09);
  }

  corn() {
    this.blip(880, 0.09, 'sine', 0.14);
    this.blip(1318, 0.14, 'sine', 0.12, 0.07);
  }

  pie() {
    [523, 659, 784].forEach((f, i) => this.blip(f, 0.16, 'triangle', 0.13, i * 0.08));
  }

  feather() {
    this.blip(1046, 0.1, 'sine', 0.1);
    this.blip(1568, 0.16, 'sine', 0.09, 0.06);
  }

  dash() {
    this.noise(0.25, 2400, 0.14);
  }

  hide() {
    this.noise(0.3, 500, 0.1);
  }

  hit() {
    this.noise(0.2, 300, 0.25);
    this.blip(140, 0.22, 'sawtooth', 0.14);
  }

  caught() {
    // Sad slide down: the farmer got his turkey.
    [392, 330, 262, 196].forEach((f, i) => this.blip(f, 0.3, 'sawtooth', 0.1, i * 0.22));
  }

  escaped() {
    // A little fanfare: the gate, the light, freedom.
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.blip(f, 0.35, 'triangle', 0.14, i * 0.11));
  }
}
