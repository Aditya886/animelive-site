// All sound is synthesised live: engine, tyres, wind, rain, thunder and an original soundtrack. Nothing is recorded or sampled.
import { rng } from '../util';
export class Sound {
  constructor() {
    const A = this.a = new (window.AudioContext || window.webkitAudioContext)(), g = (v, to) => { const n = A.createGain(); n.gain.value = v; n.connect(to); return n; }; this.g = g;
    const comp = A.createDynamicsCompressor(); comp.connect(A.destination); this.master = g(.8, comp); this.fx = g(.9, this.master); this.music = g(.42, this.master);
    const nb = this.nb = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (type, f, q, to) => { const s = A.createBufferSource(); s.buffer = nb; s.loop = true; const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const v = g(0, to); s.connect(b).connect(v); s.start(); return { b, v }; };
    this.tyre = loop('bandpass', 1150, 5, this.fx); this.wind = loop('lowpass', 500, .5, this.fx); this.rain = loop('highpass', 1800, .4, this.fx); this.dirt = loop('lowpass', 210, 1, this.fx); this.ex = loop('bandpass', 160, 1.2, this.fx);
    this.lp = A.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 700; this.lp.Q.value = 1.4; const sh = A.createWaveShaper(), c = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 2.6); } sh.curve = c; this.eng = g(0, this.fx); this.lp.connect(sh).connect(this.eng);
    this.osc = [[.5, 'sawtooth', .34], [1, 'sawtooth', .3], [1.5, 'triangle', .26], [2, 'square', .1], [3, 'sawtooth', .07]].map(([m, t, v]) => { const o = A.createOscillator(); o.type = t; o.connect(g(v, this.lp)); o.start(); return [o, m]; });
    this.delay = A.createDelay(1); this.delay.delayTime.value = .34; const fb = g(.36, this.delay); this.delay.connect(fb); this.delay.connect(g(.5, this.music)); this.step = 0; this.next = 0; this.r = rng(12); this.on = true;
  }
  set(rpm, load, slip, speed, rain, off, inside) { const t = this.a.currentTime, s = (p, v, k = .05) => p.setTargetAtTime(v, t, k), f = rpm / 60 * 3; for (const [o, m] of this.osc) s(o.frequency, f * m * .5, .03); s(this.lp.frequency, 260 + rpm * .13 + load * 1500, .06); s(this.eng.gain, (.085 + load * .13) * (inside ? .7 : 1)); s(this.ex.b.frequency, f); s(this.ex.v.gain, .04 + load * .16); s(this.tyre.v.gain, Math.min(slip, 1) * .2 * (1 - rain * .7)); s(this.tyre.b.frequency, 900 + speed * 5); s(this.wind.v.gain, Math.min(speed / 80, 1) ** 2 * .3); s(this.wind.b.frequency, 300 + speed * 12); s(this.rain.v.gain, rain * .09, .5); s(this.dirt.v.gain, off * Math.min(speed / 20, 1) * .55); }
  hit(v) { this.burst(.5 * Math.min(v / 20, 1) + .1, 300, .18); }
  burst(v, f, d, at = 0, type = 'lowpass') { const A = this.a, t = A.currentTime + at, s = A.createBufferSource(), b = A.createBiquadFilter(), g = this.g(0, this.fx); s.buffer = this.nb; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b).connect(g); s.start(t, Math.random()); s.stop(t + d); }
  thunder(D) { const d = Math.min(D / 343, 4) * .5; for (let i = 0; i < 5; i++) this.burst(.85 / (1 + i * .5), 170 - i * 22, 1.3 + i * .7, d + i * .23); }
  beep(hi) { const A = this.a, o = A.createOscillator(), g = this.g(0, this.master), t = A.currentTime; o.type = 'square'; o.frequency.value = hi ? 880 : 440; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + (hi ? .6 : .22)); o.connect(g); o.start(t); o.stop(t + .7); }
  // original soundtrack: a 124 bpm drive in a Japanese pentatonic scale
  note(f, t, d, v, type, cut, echo) { const A = this.a, o = A.createOscillator(), b = A.createBiquadFilter(), g = A.createGain(); o.type = type; o.frequency.value = f; b.type = 'lowpass'; b.frequency.setValueAtTime(cut, t); b.frequency.exponentialRampToValueAtTime(Math.max(cut * .25, 90), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(b).connect(g); g.connect(this.music); if (echo) g.connect(this.delay); o.start(t); o.stop(t + d + .02); }
  drum(k, t) { const A = this.a, g = A.createGain(); g.connect(this.music); if (k === 0) { const o = A.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .13); g.gain.setValueAtTime(.75, t); g.gain.exponentialRampToValueAtTime(.001, t + .26); o.connect(g); o.start(t); o.stop(t + .28); } else { const s = A.createBufferSource(), b = A.createBiquadFilter(); s.buffer = this.nb; b.type = 'highpass'; b.frequency.value = k === 1 ? 1400 : 7500; g.gain.setValueAtTime(k === 1 ? .3 : .09, t); g.gain.exponentialRampToValueAtTime(.001, t + (k === 1 ? .17 : .045)); s.connect(b).connect(g); s.start(t, Math.random()); s.stop(t + .2); } }
  tick() {
    if (!this.on || this.a.state !== 'running') return; const s16 = 60 / 124 / 4, hz = n => 440 * 2 ** ((n - 69) / 12), SC = [0, 1, 5, 7, 8]; if (this.next < this.a.currentTime) this.next = this.a.currentTime + .05;
    while (this.next < this.a.currentTime + .2) { const s = this.step, bar = s / 16 | 0, q = s % 16, t = this.next, sec = (bar / 8 | 0) % 4, root = [38, 38, 34, 36][(bar / 2 | 0) % 4], full = sec > 0;
      if (full && q % 4 === 0) this.drum(0, t); if (full && (q === 4 || q === 12)) this.drum(1, t); if (q % 2 === 0) this.drum(2, t); if (q % 2 === 0 || q === 7) this.note(hz(root + (q === 14 ? 12 : 0)), t, .2, .34, 'sawtooth', 620);
      if (q === 0 && bar % 2 === 0) for (const k of [12, 19, 24]) this.note(hz(root + k), t, s16 * 30, .06, 'sawtooth', 1300);
      if (sec !== 0 || bar % 2) { const x = this.r(); if ([0, 3, 6, 10, 12].includes(q) && x < .74) { const i = Math.floor(this.r() * 5); this.note(hz(62 + SC[i] + (this.r() < .4 ? 12 : 0)), t, .42, .17, 'triangle', 3600, true); } } if (sec === 3 && q % 4 === 2) this.note(hz(74 + SC[(bar + q) % 5]), t, .14, .07, 'square', 2600, true);
      this.next += s16; this.step++; }
  }
  mute(m) { this.master.gain.setTargetAtTime(m ? 0 : .8, this.a.currentTime, .05); } setMusic(on) { this.on = on; this.music.gain.setTargetAtTime(on ? .42 : 0, this.a.currentTime, .1); }
  pause(p) { p ? this.a.suspend() : this.a.resume(); } dispose() { this.a.close().catch(() => {}); }
}
