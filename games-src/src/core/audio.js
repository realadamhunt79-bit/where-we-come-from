/* A little synthesised orchestra and sound-effects box. No samples. */
import { rnd, pick } from './engine.js';
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const note = s => { const m = /^([A-G])(#|b)?(\d)$/.exec(s); return NAMES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; };
/* "E4:1 B4:.5 -:1" → [[midi, beats], …] */
export const tune = s => s.trim().split(/\s+/).map(q => { const [n, b] = q.split(':'); return [n === '-' ? null : n.split('+').map(note), +(b || 1)]; });

export class Sound {
  constructor() { this.muted = false; try { this.muted = localStorage.getItem('wwcf.mute') === '1'; } catch (e) {} this.loops = []; }
  unlock() {
    if (this.x) { if (this.x.state !== 'running') this.x.resume().catch(() => {}); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const x = this.x = new A(), t = x.currentTime; this.master = x.createGain(); this.master.gain.value = this.muted ? 0 : 1.45;
    const c = x.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 4; c.attack.value = .004; c.release.value = .2; this.master.connect(c); c.connect(x.destination);
    this.sfx = x.createGain(); this.sfx.gain.value = .9; this.sfx.connect(this.master); this.mus = x.createGain(); this.mus.gain.value = .5; this.mus.connect(this.master); this.amb = x.createGain(); this.amb.gain.value = .55; this.amb.connect(this.master);
    const L = Math.floor(x.sampleRate * 2.4), ir = x.createBuffer(2, L, x.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < L; i++) { const k = i / L; lp += ((Math.random() * 2 - 1) - lp) * (.7 - k * .55); d[i] = lp * Math.pow(1 - k, 2.6); } }
    this.rev = x.createConvolver(); this.rev.buffer = ir; const rg = x.createGain(); rg.gain.value = .5; this.rev.connect(rg); rg.connect(this.master);
    const nb = this.noiseB = x.createBuffer(1, x.sampleRate * 3, x.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (x.state !== 'running') x.resume().catch(() => {}); if (this.onReady) this.onReady();
  }
  mute2() { if (this.x) { this.master.gain.setTargetAtTime(0, this.x.currentTime, .08); setTimeout(() => this.x.suspend && this.x.suspend(), 400); } }
  mute(m) { this.muted = m; try { localStorage.setItem('wwcf.mute', m ? '1' : '0'); } catch (e) {} if (this.x) this.master.gain.setTargetAtTime(m ? 0 : 1.45, this.x.currentTime, .05); }
  pause(p) { if (!this.x) return; p ? this.x.suspend() : this.x.resume(); }
  get t() { return this.x ? this.x.currentTime : 0; }
  env(g, t, a, peak, d, s = 0, hold = 0) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); if (hold) g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(Math.max(.0001, peak * s + .0001), t + a + hold + d); }
  out(g, dest, wet, pan) { const x = this.x; let n = g; if (pan) { const p = x.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); n.connect(p); n = p; } n.connect(dest); if (wet) { const w = x.createGain(); w.gain.value = wet; n.connect(w); w.connect(this.rev); } }
  osc(f, type, t, dur, vol, { a = .004, dest = this.sfx, wet = .2, to, pan = 0, vib = 0, lp, det = 0, toT } = {}) {
    if (!this.x) return; const x = this.x, o = x.createOscillator(), g = x.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + (toT || dur)); o.detune.value = det;
    if (vib) { const v = x.createOscillator(), vg = x.createGain(); v.frequency.value = 5.4; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * vib, t + .18); v.connect(vg); vg.connect(o.frequency); v.start(t); v.stop(t + dur + .1); }
    let n = o; if (lp) { const q = x.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; o.connect(q); n = q; } n.connect(g); this.env(g, t, a, vol, dur); this.out(g, dest, wet, pan); o.start(t); o.stop(t + a + dur + .05);
  }
  noise(t, dur, vol, { f = 1000, q = 1, type = 'bandpass', to, a = .003, wet = .15, pan = 0, dest = this.sfx, rate = 1 } = {}) {
    if (!this.x) return; const x = this.x, s = x.createBufferSource(), b = x.createBiquadFilter(), g = x.createGain(); s.buffer = this.noiseB; s.playbackRate.value = rate; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur); b.Q.value = q; s.connect(b); b.connect(g); this.env(g, t, a, vol, dur); this.out(g, dest, wet, pan); s.start(t, Math.random() * 2); s.stop(t + a + dur + .05);
  }
  /* instruments */
  play(inst, m, t, dur, vol = .2, o = {}) {
    if (!this.x) return; const f = hz(m), d = this.mus;
    if (inst === 'pluck') { this.osc(f, 'triangle', t, Math.max(.35, dur * 1.5), vol, { dest: d, wet: .25, ...o }); this.osc(f * 2, 'sine', t, .25, vol * .35, { dest: d, wet: .1 }); this.osc(f * 3.01, 'sine', t, .1, vol * .18, { dest: d }); }
    else if (inst === 'box') { this.osc(f, 'sine', t, 1.5, vol, { dest: d, wet: .5, ...o }); this.osc(f * 3, 'sine', t, .5, vol * .22, { dest: d, wet: .4 }); this.osc(f * 5.4, 'sine', t, .16, vol * .14, { dest: d, wet: .3 }); }
    else if (inst === 'bell') { [[1, 1, 3], [2, .6, 2.2], [2.4, .42, 1.7], [3, .3, 1.3], [4.5, .2, .8], [.5, .35, 3.5]].forEach(([r, v, l]) => this.osc(f * r, 'sine', t, l, vol * v, { dest: d, wet: .5, ...o })); }
    else if (inst === 'fiddle') { this.osc(f, 'sawtooth', t, dur * .95, vol * .55, { a: .05, dest: d, wet: .35, vib: .007, lp: Math.min(5200, f * 5), ...o }); this.osc(f, 'triangle', t, dur * .95, vol * .5, { a: .05, dest: d, wet: .2, vib: .006 }); }
    else if (inst === 'reed') { this.osc(f, 'square', t, dur * .9, vol * .33, { a: .025, dest: d, wet: .2, lp: 1900, det: 5, ...o }); this.osc(f, 'sawtooth', t, dur * .9, vol * .33, { a: .03, dest: d, wet: .2, lp: 2300, det: -6 }); }
    else if (inst === 'flute') { this.osc(f, 'sine', t, dur * .95, vol, { a: .04, dest: d, wet: .4, vib: .006, ...o }); this.osc(f * 2, 'sine', t, dur * .8, vol * .16, { a: .05, dest: d, wet: .3 }); this.noise(t, .09, vol * .22, { f: f * 2, q: 2, dest: d }); }
    else if (inst === 'choir') { for (const dt of [-7, 0, 8]) { this.osc(f, 'sawtooth', t, dur * 1.05, vol * .2, { a: .16, dest: d, wet: .7, lp: 950, det: dt, vib: .004 }); } this.osc(f, 'sine', t, dur * 1.05, vol * .4, { a: .14, dest: d, wet: .6, vib: .004 }); }
    else if (inst === 'bass') { this.osc(f, 'triangle', t, Math.max(.2, dur * .9), vol, { dest: d, wet: .08, lp: 700 }); this.osc(f, 'sine', t, Math.max(.2, dur * .9), vol * .7, { dest: d }); }
    else if (inst === 'tick') { this.noise(t, .035, vol, { f: 6500, q: .8, type: 'highpass', dest: d }); }
    else if (inst === 'drum') { this.osc(130, 'sine', t, .2, vol * 1.4, { to: 48, dest: d }); this.noise(t, .05, vol * .4, { f: 900, dest: d }); }
    else if (inst === 'jingle') { for (const r of [1, 1.19, 1.41]) this.noise(t + rnd(.012), .07, vol * .5, { f: 7200 * r, q: 9, dest: d, wet: .25 }); }
  }
  /* looping music: parts [{inst, notes, vol, oct}], bpm */
  music(parts, bpm, { fade = 1.2, vol = .5, once } = {}) {
    if (!this.x) { this.pendingMusic = [parts, bpm, { fade, vol, once }]; return; }
    this.stopMusic(.5); const id = this.mid = {}, sp = 60 / bpm; this.bpm = bpm; this.m0 = this.t + .15; this.mus.gain.cancelScheduledValues(this.t); this.mus.gain.setValueAtTime(.001, this.t); this.mus.gain.linearRampToValueAtTime(vol, this.t + fade);
    const ps = parts.map(p => ({ ...p, i: 0, t: this.t + .15 }));
    const go = () => { if (this.mid !== id) return; const until = this.t + .5; for (const p of ps) { let guard = 0; while (p.t < until && guard++ < 200) { if (p.i >= p.notes.length) { if (once) { p.t = 1e9; break; } p.i = 0; } const [n, b] = p.notes[p.i++]; if (n && !(p.gate && !p.gate())) for (const m of n) this.play(p.inst, m + (p.oct || 0) * 12, p.t + (p.hum ? rnd(p.hum) : 0), b * sp, p.vol || .2); p.t += b * sp; } } id.h = setTimeout(go, 150); };
    go();
  }
  stopMusic(f = .6) { if (this.mid) { clearTimeout(this.mid.h); this.mid = null; } if (this.x) this.mus.gain.setTargetAtTime(0, this.t, f / 3); }
  duck(v = .25, d = 1) { if (!this.x) return; const g = this.mus.gain, n = this.t; const c = g.value; g.cancelScheduledValues(n); g.setValueAtTime(c, n); g.linearRampToValueAtTime(c * v, n + .08); g.linearRampToValueAtTime(c, n + d); }
  /* continuous filtered noise: wind, water, rain */
  bed(name, { f = 500, q = .6, vol = .1, type = 'bandpass', lfo = .1, depth = .4 } = {}) {
    if (!this.x) return; if (this[name]) { this[name].g.gain.setTargetAtTime(vol, this.t, .8); this[name].b.frequency.setTargetAtTime(f, this.t, .8); return; }
    const x = this.x, s = x.createBufferSource(), b = x.createBiquadFilter(), g = x.createGain(), l = x.createOscillator(), lg = x.createGain(); s.buffer = this.noiseB; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; g.gain.setTargetAtTime(vol, this.t, 1); l.frequency.value = lfo; lg.gain.value = f * depth; l.connect(lg); lg.connect(b.frequency); s.connect(b); b.connect(g); g.connect(this.amb); s.start(); l.start(); this[name] = { s, b, g };
  }
  /* effects shared by the games */
  pop(n = 0, pan = 0) { const t = this.t, s = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, n)]; this.osc(hz(72 + s), 'triangle', t, .28, .2, { pan, wet: .3 }); this.osc(hz(84 + s), 'sine', t + .02, .35, .1, { pan, wet: .4 }); }
  chime(base = 72, notes = [0, 4, 7, 12, 16], gap = .07, v = .16) { notes.forEach((n, i) => { this.osc(hz(base + n), 'sine', this.t + i * gap, .9, v, { wet: .6 }); this.osc(hz(base + n) * 2.76, 'sine', this.t + i * gap, .25, v * .25, { wet: .4 }); }); }
  whoosh(v = .25, f = 500, to = 2400, d = .5, pan = 0) { this.noise(this.t, d, v, { f, to, q: 1.1, a: d * .35, pan, wet: .3 }); }
  thud(v = .5) { this.osc(110, 'sine', this.t, .22, v, { to: 42 }); this.noise(this.t, .09, v * .4, { f: 300, type: 'lowpass' }); }
  splash(v = .3, pan = 0) { this.noise(this.t, .5, v, { f: 1400, to: 500, q: .6, pan, wet: .3 }); this.noise(this.t + .03, .22, v * .6, { f: 4200, q: .5, pan }); }
}
