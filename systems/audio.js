const AudioFX = {
  ctx: null,
  master: null,
  enabled: true,

  init() {
    try {
      this.enabled = localStorage.getItem("kage-sound") !== "off";
    } catch (e) {
      this.enabled = true;
    }
  },

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.4;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  },

  unlock() {
    this.ensure();
  },

  setEnabled(on) {
    this.enabled = !!on;
    try {
      localStorage.setItem("kage-sound", this.enabled ? "on" : "off");
    } catch (e) {
      void e;
    }
  },

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  },

  tone(freq, dur, opts = {}) {
    const ctx = this.ensure();
    if (!ctx) return;
    const type = opts.type || "sine";
    const gain = opts.gain !== undefined ? opts.gain : 0.15;
    const delay = opts.delay || 0;
    const attack = opts.attack || 0.005;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (opts.slide) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.slide), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  },

  noise(dur, opts = {}) {
    const ctx = this.ensure();
    if (!ctx) return;
    const gain = opts.gain !== undefined ? opts.gain : 0.15;
    const delay = opts.delay || 0;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType || "lowpass";
    filter.frequency.value = opts.filter || 1200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.0002, gain), t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  },

  play(name) {
    if (!this.enabled) return;
    switch (name) {
      case "click":
        this.tone(660, 0.05, { type: "square", gain: 0.07 });
        this.tone(880, 0.05, { type: "square", gain: 0.05, delay: 0.03 });
        break;
      case "slash":
        this.noise(0.13, { gain: 0.16, filter: 2600, filterType: "highpass" });
        this.tone(520, 0.1, { type: "sawtooth", gain: 0.05, slide: 180 });
        break;
      case "hit":
        this.noise(0.09, { gain: 0.24, filter: 700 });
        this.tone(130, 0.12, { type: "sine", gain: 0.22, slide: 60 });
        break;
      case "parry":
        this.tone(1200, 0.18, { type: "triangle", gain: 0.16 });
        this.tone(1800, 0.12, { type: "sine", gain: 0.09, delay: 0.02 });
        break;
      case "hurt":
        this.tone(180, 0.2, { type: "sawtooth", gain: 0.18, slide: 80 });
        this.noise(0.12, { gain: 0.12, filter: 500 });
        break;
      case "stealth":
        this.tone(900, 0.12, { type: "sine", gain: 0.1, slide: 1500 });
        this.tone(1400, 0.16, { type: "sine", gain: 0.08, delay: 0.06, slide: 2100 });
        break;
      case "rescue":
        this.tone(523, 0.12, { type: "triangle", gain: 0.12 });
        this.tone(659, 0.12, { type: "triangle", gain: 0.11, delay: 0.07 });
        this.tone(784, 0.16, { type: "triangle", gain: 0.1, delay: 0.14 });
        break;
      case "heal":
        this.tone(392, 0.14, { type: "sine", gain: 0.11 });
        this.tone(523, 0.14, { type: "sine", gain: 0.1, delay: 0.08 });
        this.tone(659, 0.16, { type: "sine", gain: 0.09, delay: 0.16 });
        this.tone(784, 0.2, { type: "sine", gain: 0.08, delay: 0.24 });
        break;
      case "wave":
        this.tone(220, 0.3, { type: "triangle", gain: 0.12 });
        this.tone(330, 0.3, { type: "triangle", gain: 0.09, delay: 0.12 });
        break;
      case "bossDown":
        this.tone(90, 0.6, { type: "sine", gain: 0.28, slide: 40 });
        this.noise(0.5, { gain: 0.18, filter: 300 });
        this.tone(523, 0.25, { type: "triangle", gain: 0.1, delay: 0.35 });
        this.tone(784, 0.35, { type: "triangle", gain: 0.09, delay: 0.5 });
        break;
      case "victory":
        this.tone(523, 0.18, { type: "triangle", gain: 0.13 });
        this.tone(659, 0.18, { type: "triangle", gain: 0.12, delay: 0.12 });
        this.tone(784, 0.18, { type: "triangle", gain: 0.11, delay: 0.24 });
        this.tone(1046, 0.35, { type: "triangle", gain: 0.12, delay: 0.36 });
        break;
      case "gameOver":
        this.tone(440, 0.2, { type: "sawtooth", gain: 0.12 });
        this.tone(349, 0.2, { type: "sawtooth", gain: 0.11, delay: 0.16 });
        this.tone(262, 0.25, { type: "sawtooth", gain: 0.1, delay: 0.32 });
        this.tone(196, 0.4, { type: "sawtooth", gain: 0.09, delay: 0.48 });
        break;
      default:
        break;
    }
  }
};

AudioFX.init();
