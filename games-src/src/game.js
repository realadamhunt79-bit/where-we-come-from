import { Engine, TEST, cl } from './core/engine.js';
import { Sound } from './core/audio.js';
import { UI } from './core/ui.js';
/* what every game shares: boot, taps, pointer, start/finish */
export class Game {
  constructor(info) {
    this.canvas = document.getElementById('c'); this.eng = new Engine(this.canvas, info.scale); this.sound = new Sound(); this.ui = new UI(this, info); this.info = info; this.state = 'title'; this.t = 0; this.sure = 0; this.ptr = { x: innerWidth / 2, y: innerHeight * .6, down: false, seen: false };
    const cv = this.canvas, at = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); this.sound.unlock(); const p = at(e); Object.assign(this.ptr, p, { down: true, seen: true, id: e.pointerId }); if (this.state === 'play' && !this.ui.paused) this.tap(p); });
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || this.ptr.id === e.pointerId) Object.assign(this.ptr, at(e), { seen: true }); });
    const up = e => { if (this.ptr.id === e.pointerId) this.ptr.down = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('touchend', () => this.sound.unlock(), { passive: true });
    this.keys = {}; addEventListener('keydown', e => { this.keys[e.key] = true; if (this.state !== 'play' || this.ui.paused || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); this.keyTap(); } else if (e.key.length === 1) this.tap({ x: this.eng.w * (.12 + Math.random() * .76), y: this.eng.h * (.3 + Math.random() * .5) }, true); }); // small hands on the keyboard count too
    addEventListener('keyup', e => { this.keys[e.key] = false; }); addEventListener('blur', () => { this.keys = {}; });
    addEventListener('message', e => { if (e.source === parent && e.data && e.data.wwcf === 'stop') { this.eng.running = false; this.sound.mute2 && this.sound.mute2(); } });
    this.eng.updaters.push(dt => { if (this.state === 'play') this.t += dt; if (info.hold && this.state === 'play' && this.ptr.down) { this.holdT = (this.holdT || 0) + dt; if (this.holdT > .42) { this.holdT -= .3; this.tap({ x: this.ptr.x, y: this.ptr.y }); } } else this.holdT = 0; this.update(dt); if (info.lift) { const c = this.state === 'title' && this.ui.card, w = c && this.eng.portrait ? cl(c.offsetHeight / this.eng.h - info.lift, 0, .3) : 0; this.lift = (this.lift ?? w) + (w - (this.lift ?? w)) * Math.min(1, dt * 1.6); if (this.lift > .002) this.eng.cam.setViewOffset(this.eng.w, this.eng.h, 0, this.lift * this.eng.h, this.eng.w, this.eng.h); else if (this.eng.cam.view) { this.eng.cam.clearViewOffset(); } } this.ui.tick(dt); });
  }
  tap() {} keyTap() { this.tap({ x: this.ptr.x, y: this.ptr.y }); } update() {}
  /* the golden multiplier: clean play builds it without limit, and each slip halves it */
  gold(step) { return Math.floor(this.sure / step); }
  slip(step) { const g = this.gold(step); this.sure = Math.floor(this.sure / 2); if (g > 0 && this.ui.mult > this.info.cap) { this.ui.combo(this.info.cap + this.gold(step)); this.ui.dropped(); this.sound.osc(240, 'triangle', this.sound.t, .22, .12, { to: 120 }); } }
  buzz(ms = 12) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }
  async boot() {
    const e = this.eng; e.step(.016); if (TEST) e.render(); else await e.warm(); e.step(.016); e.render(); document.body.classList.add('ready'); if (parent !== window) parent.postMessage({ wwcf: 'ready' }, '*'); e.start(); this.ui.title(() => { this.state = 'play'; this.begin(); });
    window.__g = this; window.__fps = () => ({ hdr: !e.ldr, msaa: e.msaa, prog: e.r.info.programs.length, geo: e.r.info.memory.geometries, ms: e.ms, scale: e.scale, level: e.level, W: e.W, H: e.H, calls: e.r.info.render.calls, tris: e.r.info.render.triangles });
  }
  /* test helper: run the clock forward without drawing */
  run(sec, dt = 1 / 30, bot) { for (let t = 0; t < sec; t += dt) { if (bot) bot(this, t); this.eng.step(dt); } }
}
