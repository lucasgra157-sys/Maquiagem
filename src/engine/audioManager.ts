import { h2 } from './utils';
import type { MakeoverConfig } from './library';
import type { TimelineStep } from './faceEngine';

export const AudioManager = {
  ctx: null as AudioContext | null,
  master: null as GainNode | null,
  musicGain: null as GainNode | null,
  sfxGain: null as GainNode | null,
  enabled: true,
  importedBuffer: null as AudioBuffer | null,
  importedName: '',
  liveSource: null as AudioBufferSourceNode | null,
  schedTimer: null as number | null,
  nextBeat: 0,
  beatIdx: 0,
  noiseBuf: null as AudioBuffer | null,

  ensure(): boolean {
    if (this.ctx) return true;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.enabled ? 1 : 0;
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp);
    comp.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.4;
    this.musicGain.connect(this.master);
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.62;
    this.sfxGain.connect(this.master);
    const len = this.ctx.sampleRate * 1.2;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return true;
  },

  setEnabled(on: boolean) {
    this.enabled = on;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.05);
  },

  tone(
    ctx: BaseAudioContext,
    dest: AudioNode,
    freq: number,
    t0: number,
    dur: number,
    type: OscillatorType,
    vol: number
  ) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  },

  noise(
    ctx: BaseAudioContext,
    dest: AudioNode,
    t0: number,
    dur: number,
    vol: number,
    freq: number,
    q: number
  ) {
    const src = ctx.createBufferSource();
    let buf = this.noiseBuf;
    if (ctx !== this.ctx || !buf) {
      const len = ctx.sampleRate * 1.2;
      buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    src.buffer = buf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q || 1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  },

  sfx(name: string, when?: number, dest?: AudioNode, ctx?: BaseAudioContext) {
    const actx = ctx || this.ctx;
    const adest = dest || this.sfxGain;
    if (!actx || !adest) return;
    const t0 = when ?? actx.currentTime;
    switch (name) {
      case 'foam':
        this.noise(actx, adest, t0, 0.5, 0.25, 2600, 0.8);
        this.tone(actx, adest, 880, t0 + 0.05, 0.12, 'sine', 0.1);
        this.tone(actx, adest, 1180, t0 + 0.18, 0.1, 'sine', 0.08);
        break;
      case 'swish':
        this.noise(actx, adest, t0, 0.45, 0.3, 1400, 0.7);
        this.noise(actx, adest, t0 + 0.3, 0.35, 0.2, 1800, 0.8);
        break;
      case 'puff':
        this.noise(actx, adest, t0, 0.3, 0.3, 700, 0.6);
        break;
      case 'pop': {
        const o = actx.createOscillator();
        const g = actx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(520, t0);
        o.frequency.exponentialRampToValueAtTime(180, t0 + 0.12);
        g.gain.setValueAtTime(0.35, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.15);
        o.connect(g);
        g.connect(adest);
        o.start(t0);
        o.stop(t0 + 0.2);
        break;
      }
      case 'slide':
        this.noise(actx, adest, t0, 0.35, 0.22, 2200, 1.4);
        break;
      case 'bell':
        this.tone(actx, adest, 1568, t0, 0.5, 'sine', 0.18);
        this.tone(actx, adest, 2093, t0 + 0.08, 0.5, 'sine', 0.12);
        break;
      case 'chime':
        [1318, 1568, 2093].forEach((f, i) => this.tone(actx, adest, f, t0 + i * 0.09, 0.5, 'sine', 0.16));
        break;
      case 'magic':
        [1046, 1318, 1568, 2093, 2637].forEach((f, i) =>
          this.tone(actx, adest, f, t0 + i * 0.06, 0.6, 'sine', 0.13)
        );
        this.noise(actx, adest, t0, 0.5, 0.08, 5000, 2);
        break;
      case 'spray':
        this.noise(actx, adest, t0, 0.8, 0.3, 4500, 0.6);
        break;
      case 'mist':
        this.noise(actx, adest, t0, 0.5, 0.25, 5200, 0.7);
        break;
      case 'dryer':
        this.noise(actx, adest, t0, 1.4, 0.28, 500, 0.5);
        break;
      case 'comb':
        for (let i = 0; i < 5; i++) this.noise(actx, adest, t0 + i * 0.14, 0.1, 0.18, 3000, 2);
        break;
      case 'fanfare':
        [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => {
          this.tone(actx, adest, f, t0 + i * 0.13, 0.5, 'triangle', 0.2);
          this.tone(actx, adest, f * 2, t0 + i * 0.13, 0.3, 'sine', 0.07);
        });
        this.noise(actx, adest, t0 + 0.8, 0.7, 0.1, 6000, 1);
        break;
    }
  },

  melody: [0, 4, 7, 12, 7, 4, 0, 4, 5, 9, 12, 9, 5, 9, 7, 4, 0, 4, 7, 12, 14, 12, 7, 4, 5, 7, 9, 7, 5, 4, 2, 0],
  bass: [0, -5, -3, -5],
  beatDur: 0.3125,
  noteFreq(semi: number) {
    return 523.25 * Math.pow(2, semi / 12);
  },

  scheduleBeat(ctx: BaseAudioContext, dest: AudioNode, beat: number, t0: number) {
    const m = this.melody[beat % 32];
    if (beat % 2 === 0 || h2(beat, 3) > 0.4) {
      this.tone(ctx, dest, this.noteFreq(m), t0, 0.34, 'sine', 0.16);
      this.tone(ctx, dest, this.noteFreq(m) * 2, t0, 0.2, 'sine', 0.05);
    }
    if (beat % 8 === 0) {
      const b = this.bass[Math.floor(beat / 8) % 4];
      this.tone(ctx, dest, this.noteFreq(b - 12), t0, 0.9, 'triangle', 0.14);
    }
    if (beat % 16 === 0) {
      const root = this.bass[Math.floor(beat / 8) % 4];
      [0, 4, 7].forEach((s) => this.tone(ctx, dest, this.noteFreq(root + s - 6), t0, 2.2, 'sine', 0.045));
    }
    if (beat % 32 === 28) this.tone(ctx, dest, this.noteFreq(24), t0, 0.4, 'sine', 0.06);
  },

  startLive() {
    if (!this.ensure() || !this.ctx || !this.musicGain) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.stopLive();
    if (this.importedBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.importedBuffer;
      src.loop = true;
      src.connect(this.musicGain);
      src.start();
      this.liveSource = src;
    } else {
      this.nextBeat = this.ctx.currentTime + 0.08;
      this.schedTimer = window.setInterval(() => {
        if (!this.ctx || !this.musicGain) return;
        while (this.nextBeat < this.ctx.currentTime + 0.18) {
          this.scheduleBeat(this.ctx, this.musicGain, this.beatIdx, this.nextBeat);
          this.beatIdx++;
          this.nextBeat += this.beatDur;
        }
      }, 90);
    }
  },

  stopLive() {
    if (this.schedTimer !== null) {
      clearInterval(this.schedTimer);
      this.schedTimer = null;
    }
    if (this.liveSource) {
      try {
        this.liveSource.stop();
      } catch {
        // ignore already stopped
      }
      this.liveSource = null;
    }
  },

  async importFile(file: File): Promise<boolean> {
    if (!this.ensure() || !this.ctx) return false;
    try {
      const ab = await file.arrayBuffer();
      this.importedBuffer = await this.ctx.decodeAudioData(ab);
      this.importedName = file.name;
      return true;
    } catch {
      return false;
    }
  },

  async renderScore(_cfg: MakeoverConfig, steps: TimelineStep[], dur: number): Promise<AudioBuffer> {
    const sr = 44100;
    const oc = new OfflineAudioContext(2, Math.ceil(sr * dur), sr);
    const mg = oc.createGain();
    mg.gain.value = 0.4;
    mg.connect(oc.destination);
    const sg = oc.createGain();
    sg.gain.value = 0.62;
    sg.connect(oc.destination);
    if (this.importedBuffer) {
      const src = oc.createBufferSource();
      src.buffer = this.importedBuffer;
      src.loop = true;
      src.connect(mg);
      src.start(0);
    } else {
      const beats = Math.ceil(dur / this.beatDur);
      for (let b = 0; b < beats; b++) this.scheduleBeat(oc, mg, b, b * this.beatDur);
    }
    for (const s of steps) {
      if (!s.sfx || s.id === 'intro') continue;
      const wStart = s.start + s.dur * 0.2;
      this.sfx(s.sfx, wStart, sg, oc);
      if (['swish', 'comb', 'foam'].includes(s.sfx)) this.sfx(s.sfx, s.start + s.dur * 0.55, sg, oc);
      if (s.id !== 'revelacao') this.sfx('chime', s.start + s.dur * 0.9, sg, oc);
    }
    this.sfx('magic', 0.4, sg, oc);
    return await oc.startRendering();
  },
};
