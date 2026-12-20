// All audio is synthesised live with WebAudio: a gamelan-tinged marimba
// loop for music, engine drone tied to throttle, wind, ring chimes,
// splash, warning horn and the squall rumble. No audio files, offline.
export class SoundSynth {
  constructor() { this.ctx = null; this.musicOn = true; this.step = 0; }
  ensure() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    // engine: two detuned saws through a lowpass, gain follows throttle
    this.engineGain = this.ctx.createGain(); this.engineGain.gain.value = 0;
    const filter = this.ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 420;
    this.engineOsc = [55, 55.7].map((fr) => {
      const o = this.ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = fr;
      o.connect(filter); o.start(); return o;
    });
    filter.connect(this.engineGain); this.engineGain.connect(this.master);
    this.musicTimer = setInterval(() => this.playMusicStep(), 265);
  }
  setEngine(throttle, flying) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.engineGain.gain.setTargetAtTime(flying ? 0.05 + throttle * 0.10 : 0, t, 0.12);
    for (const o of this.engineOsc) o.frequency.setTargetAtTime(48 + throttle * 62, t, 0.12);
  }
  tone(freq, dur, type = "sine", gain = 0.16, when = 0, slideTo = null) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(this.master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  noise(dur, gain = 0.2, freq = 900) {
    if (!this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = gain;
    src.connect(f); f.connect(g); g.connect(this.master); src.start();
  }
  playMusicStep() {
    if (!this.musicOn || !this.ctx) return;
    // pelog-flavoured marimba line over a soft gong pulse
    const scale = [261.6, 293.7, 349.2, 392.0, 440.0, 523.3, 587.3, 698.5];
    const melody = [0, 2, 4, 3, 2, 4, 5, 4, 2, 1, 2, 4, 3, 2, 1, 0, 0, 2, 4, 6, 5, 4, 3, 2, 1, 2, 3, 2, 1, 0, -1, 0];
    const note = melody[this.step % melody.length];
    if (note >= 0) this.tone(scale[note], 0.42, "triangle", 0.075);
    if (this.step % 8 === 0) this.tone(130.8, 1.6, "sine", 0.10);
    if (this.step % 4 === 2) this.noise(0.05, 0.018, 5200);
    this.step++;
  }
  ringChime(n) { this.tone(784 + n * 60, 0.5, "sine", 0.18); this.tone(1175 + n * 60, 0.7, "sine", 0.12, 0.07); }
  splash(soft) { this.noise(soft ? 0.7 : 1.3, soft ? 0.16 : 0.34, 700); if (!soft) this.tone(90, 0.8, "sine", 0.25, 0, 42); }
  warningHorn() { this.tone(220, 0.28, "square", 0.07); this.tone(220, 0.28, "square", 0.07, 0.34); }
  squallRumble() { this.noise(1.8, 0.13, 240); }
  uiClick() { this.tone(660, 0.09, "triangle", 0.08); }
  fanfare() { [523, 659, 784, 1047].forEach((fr, i) => this.tone(fr, 0.55, "triangle", 0.14, i * 0.13)); }
  toggleMusic() { this.musicOn = !this.musicOn; return this.musicOn; }
}
