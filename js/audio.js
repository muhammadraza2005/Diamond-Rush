/**
 * Diamond Rush — Synthesized Web Audio Retro Sound Engine
 * Zero external audio files required; crisp Nokia-inspired chiptune SFX.
 */
(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    tone(freq, duration, type = 'square', volume = 0.08, delay = 0, slideTo = null) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    noise(duration, volume = 0.08, delay = 0) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
    }

    step() {
      this.tone(180, 0.04, 'triangle', 0.04, 0, 140);
    }

    bush() {
      this.noise(0.08, 0.06);
      this.tone(320, 0.05, 'triangle', 0.03, 0.01, 220);
    }

    boulderPush() {
      this.noise(0.1, 0.09);
      this.tone(110, 0.1, 'sawtooth', 0.05, 0, 75);
    }

    boulderThud() {
      this.noise(0.14, 0.14);
      this.tone(95, 0.14, 'triangle', 0.12, 0, 40);
    }

    diamond() {
      this.tone(660, 0.07, 'square', 0.07, 0);
      this.tone(990, 0.11, 'square', 0.07, 0.06);
    }

    redDiamond() {
      this.tone(523.25, 0.08, 'square', 0.08, 0);
      this.tone(659.25, 0.08, 'square', 0.08, 0.07);
      this.tone(783.99, 0.08, 'square', 0.08, 0.14);
      this.tone(1046.5, 0.18, 'square', 0.09, 0.21);
    }

    key() {
      this.tone(880, 0.06, 'triangle', 0.08, 0);
      this.tone(1174.6, 0.12, 'triangle', 0.08, 0.06);
    }

    doorUnlock() {
      this.tone(330, 0.08, 'square', 0.07, 0);
      this.tone(440, 0.08, 'square', 0.07, 0.07);
      this.tone(554.37, 0.14, 'square', 0.07, 0.14);
    }

    switchClick() {
      this.tone(420, 0.06, 'square', 0.07, 0, 560);
    }

    checkpoint() {
      this.tone(440, 0.09, 'triangle', 0.08, 0);
      this.tone(554.37, 0.09, 'triangle', 0.08, 0.08);
      this.tone(659.25, 0.16, 'triangle', 0.09, 0.16);
    }

    hammer() {
      this.noise(0.18, 0.16);
      this.tone(160, 0.15, 'sawtooth', 0.1, 0, 55);
    }

    hook() {
      this.tone(300, 0.12, 'triangle', 0.07, 0, 900);
    }

    iceSlide() {
      this.tone(720, 0.08, 'sine', 0.04, 0, 920);
    }

    hurt() {
      this.noise(0.15, 0.14);
      this.tone(240, 0.18, 'sawtooth', 0.1, 0, 80);
    }

    enemyCrush() {
      this.noise(0.14, 0.12);
      this.tone(300, 0.12, 'square', 0.08, 0, 90);
    }

    bossHit() {
      this.noise(0.22, 0.16);
      this.tone(190, 0.12, 'sawtooth', 0.12, 0, 90);
      this.tone(420, 0.16, 'square', 0.09, 0.1, 620);
    }

    stageClear() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => this.tone(n, 0.14, 'square', 0.08, i * 0.1));
    }

    bossVictory() {
      const notes = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => this.tone(n, i === 5 ? 0.35 : 0.12, 'square', 0.09, i * 0.11));
    }
  }

  window.DRSound = new SoundEngine();
})();
