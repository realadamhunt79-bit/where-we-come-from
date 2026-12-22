/* Title cards, score, results: the paper-and-gold bits that sit over the 3D. */
import { cl, TEST } from './engine.js';
const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
const store = { get() { try { return JSON.parse(localStorage.getItem('wwcf.games') || '{}'); } catch (e) { return {}; } }, set(v) { try { localStorage.setItem('wwcf.games', JSON.stringify(v)); } catch (e) {} } };
const FAMILY = ['Hector', 'Emma', 'Charles', 'Uncle Adam', 'Nana', 'Pops', 'Nono', 'Guest'];
const RING = '<svg viewBox="0 0 100 100"><circle class="a" cx="50" cy="50" r="30"/><circle class="b" cx="50" cy="50" r="30"/></svg>';
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9 5.6 21.4 7 14.3l-5.3-5 7.2-.9z"/></svg>';
export class UI {
  constructor(game, o) { // o: title, kicker, story, how, keepsake, thresholds, facts, chapter
    this.g = game; this.o = o; this.root = document.getElementById('ui'); this.score = 0; this.shown = 0; this.mult = 1;
    const r = this.root; r.innerHTML = '';
    this.hud = $('div', 'hud', `<div class="left"><div class="score"><span class="n">0</span><span class="m"></span></div><div class="rank"></div><div class="tag"></div></div><div class="mid"><div class="bar"><i></i></div><div class="act"></div></div>`); r.append(this.hud);
    this.menu = $('button', 'pausebtn', '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>'); this.menu.setAttribute('aria-label', 'Pause'); r.append(this.menu); this.menu.onclick = e => { e.stopPropagation(); this.pause(true); };
    this.cap = $('div', 'caption'); r.append(this.cap); this.pops = $('div', 'pops'); r.append(this.pops); this.big = $('div', 'bigword'); r.append(this.big);
    this.sN = this.hud.querySelector('.n'); this.sM = this.hud.querySelector('.m'); this.bar = this.hud.querySelector('.bar i'); this.act = this.hud.querySelector('.act'); this.rk = this.hud.querySelector('.rank'); this.tg = this.hud.querySelector('.tag'); this.ri = 0; this.best0 = this.best();
    addEventListener('keydown', e => { if (e.key === 'Escape' && this.playing) this.pause(!this.paused); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.playing) this.pause(true); });
  }
  rankAt(s) { const R = this.o.ranks; let i = 0; while (i < R.length - 1 && s >= R[i + 1][0]) i++; return i; }
  best() { return (store.get()[this.o.id] || {}).best || 0; }
  title(onStart) {
    const b = this.best(), c = this.card = $('div', 'card title', `<div class="kick">${this.o.kicker}</div><h1>${this.o.title}</h1><div class="orn"></div><p class="tale">${this.o.story}</p><p class="how">${this.o.how}</p><button class="go"><span>Play</span></button>${b ? `<div class="bestline">Best so far: <b>${b.toLocaleString()}</b> · <i>${this.o.ranks[this.rankAt(b)][1]}</i></div><p class="master">${this.o.master}</p>` : ''}`);
    this.root.append(c); document.body.classList.add('titling'); requestAnimationFrame(() => c.classList.add('in'));
    const go = e => { e.stopPropagation(); if (this.started) return; this.started = true; this.g.sound.unlock(); c.classList.remove('in'); document.body.classList.remove('titling'); setTimeout(() => c.remove(), 700); this.playing = true; this.hud.classList.add('on'); this.menu.classList.add('on'); onStart(); };
    c.querySelector('.go').addEventListener('click', go); this._go = go;
    addEventListener('keydown', e => { if (!this.started && (e.key === 'Enter' || e.key === ' ')) go(e); });
    this.leaveBtn(c);
  }
  leaveBtn(c) { const x = $('button', 'leave', '&times;'); x.setAttribute('aria-label', 'Close the game'); x.onclick = e => { e.stopPropagation(); this.leave(); }; c.append(x); }
  leave() { try { this.g.sound.stopMusic(.2); } catch (e) {} if (parent !== window) parent.postMessage({ wwcf: 'close', id: this.o.id }, '*'); else location.href = '../#' + (this.o.chapter || ''); }
  pause(p) {
    if (p === this.paused || (this.ended && p)) return; this.paused = p; this.g.eng.running = !p; this.g.sound.pause(p);
    if (p) { const c = this.pc = $('div', 'card pausecard in', `<h2>Paused</h2><button class="go"><span>Keep playing</span></button><button class="alt snd"></button><button class="alt out">Back to the story</button>`); const s = c.querySelector('.snd'), lab = () => s.textContent = this.g.sound.muted ? 'Turn the sound on' : 'Turn the sound off'; lab(); s.onclick = () => { this.g.sound.mute(!this.g.sound.muted); lab(); }; c.querySelector('.go').onclick = e => { e.stopPropagation(); this.pause(false); }; c.querySelector('.out').onclick = () => this.leave(); this.root.append(c); }
    else if (this.pc) { this.pc.remove(); this.pc = null; }
  }
  add(n, at, label, cls = '') { this.score += n; if (this.playing) { const i = this.rankAt(this.score); if (i > this.ri) { this.ri = i; this.rk.textContent = this.o.ranks[i][1]; this.rk.classList.remove('up'); void this.rk.offsetWidth; this.rk.classList.add('on', 'up'); if (i > 1) this.g.sound.chime(79, [0, 4, 7, 12], .07); } if (this.best0 && this.score > this.best0 && !this.beat) { this.beat = 1; this.hud.classList.add('best'); this.word('A new best!', 1500); this.g.sound.chime(72, [0, 4, 7, 12, 16]); } } if (at) this.pop((label ? `<em>${label}</em>` : '') + (n ? `+${n}` : ''), at, cls); this.sN.classList.remove('bump'); void this.sN.offsetWidth; this.sN.classList.add('bump'); }
  pop(html, at, cls = '') { if (this.pops.childElementCount > 14) this.pops.firstChild.remove(); const e = $('div', 'pop ' + cls, html); e.style.left = cl(at.x, 46, innerWidth - 46) + 'px'; e.style.top = cl(at.y, 90, innerHeight - 60) + 'px'; this.pops.append(e); setTimeout(() => e.remove(), 1150); }
  say(html, ms = 4200) { clearTimeout(this._c); this.cap.innerHTML = html; this.cap.classList.add('on'); this._c = setTimeout(() => this.cap.classList.remove('on'), ms); }
  word(html, ms = 1500, cls = '') { clearTimeout(this._w); this.big.className = 'bigword ' + cls; this.big.innerHTML = html; void this.big.offsetWidth; this.big.classList.add('on'); this._w = setTimeout(() => this.big.classList.remove('on'), ms); }
  combo(m) { if (m === this.mult) return; this.mult = m; this.sM.textContent = m > 1 ? '×' + m : ''; this.sM.classList.toggle('on', m > 1); this.sM.classList.toggle('gold', m > this.o.cap); this.hiM = Math.max(this.hiM || 1, m); this.sM.classList.remove('bump'); void this.sM.offsetWidth; this.sM.classList.add('bump'); }
  dropped() { this.sM.classList.remove('drop'); void this.sM.offsetWidth; this.sM.classList.add('drop'); }
  tag(t) { if (t === this._tg) return; this._tg = t; if (t) this.tg.textContent = t; this.tg.classList.toggle('on', !!t); }
  beat_(k, at) { // a gold ring that closes on the moment; k runs 0 to 1, and 1 is now
    if (k === null) { if (this.bt) { this.bt.remove(); this.bt = null; } return; } if (!this.bt) { this.bt = $('div', 'beat', RING); this.root.append(this.bt); this.btb = this.bt.querySelector('.b'); } this.bt.style.left = at.x + 'px'; this.bt.style.top = at.y + 'px'; const s = 1 + (1 - k) * .75; this.btb.style.transform = `scale(${s.toFixed(3)})`; this.btb.style.opacity = (.25 + k * .75).toFixed(2);
  }
  progress(k, name) { this.bar.style.transform = `scaleX(${cl(k)})`; if (name !== undefined && name !== this._an) { this._an = name; this.act.textContent = name; } }
  tick(dt) { if (this.shown !== this.score) { const d = this.score - this.shown; this.shown += Math.sign(d) * Math.max(1, Math.ceil(Math.abs(d) * Math.min(1, dt * 9))); if ((d > 0) !== (this.score - this.shown > 0) && this.score !== this.shown) this.shown = this.score; this.sN.textContent = this.shown.toLocaleString(); } }
  finish({ headline, tale, tally = [], onAgain, tip }) {
    this.ended = true; this.playing = false; this.hud.classList.remove('on'); this.menu.classList.remove('on'); this.cap.classList.remove('on');
    const T = this.o.stars, n = 1 + (this.score >= T[0]) + (this.score >= T[1]), db = store.get(), me = db[this.o.id] = db[this.o.id] || { best: 0, table: [] }, rec = this.score > me.best && me.best > 0; me.best = Math.max(me.best, this.score); me.found = true; me.plays = (me.plays || 0) + 1; store.set(db); if (parent !== window) parent.postMessage({ wwcf: 'keepsake', id: this.o.id }, '*');
    const ri = this.rankAt(this.score), nx = this.o.ranks[ri + 1], lo = this.o.ranks[ri][0], prog = nx ? cl((this.score - lo) / (nx[0] - lo), .02, 1) : 1; const c = $('div', 'card results', `<div class="kick">${this.o.title}</div><h2>${headline}</h2><div class="stars">${[1, 2, 3].map(i => `<span class="${i <= n ? 'on' : ''}" style="--i:${i}">${STAR}</span>`).join('')}</div><div class="final"><b>0</b>${rec ? '<i>A new best!</i>' : ''}</div><div class="rankline"><b>${this.o.ranks[ri][1]}</b>${nx ? `<span>${nx[1]} at ${nx[0].toLocaleString()}</span>` : '<span>There is nothing above this.</span>'}<i><u style="transform:scaleX(${prog})"></u></i></div><div class="tally">${tally.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>${tip && me.plays > 1 ? `<p class="tip">${tip}</p>` : `<p class="tale">${tale}</p>`}<div class="who"><span>Who was playing?</span><div class="chips">${FAMILY.map(f => `<button>${f}</button>`).join('')}</div></div><ol class="table"></ol><div class="btns"><button class="go again"><span>Play again</span></button><button class="alt out">Back to the story</button></div>`);
    const tb = c.querySelector('.table'), draw = () => { tb.innerHTML = me.table.slice(0, 5).map(r => `<li class="${r === mine ? 'me' : ''}"><span>${r.n}</span><b>${r.s.toLocaleString()}</b></li>`).join(''); }; let mine = null; draw();
    c.querySelectorAll('.chips button').forEach(b => b.onclick = e => { e.stopPropagation(); if (mine) { mine.n = b.textContent; } else { mine = { n: b.textContent, s: this.score }; me.table.push(mine); me.table.sort((p, q) => q.s - p.s); me.table = me.table.slice(0, 20); } c.querySelectorAll('.chips button').forEach(q => q.classList.toggle('on', q === b)); store.set(db); draw(); this.g.sound.pop(4); });
    c.querySelector('.again').onclick = e => { e.stopPropagation(); onAgain ? onAgain() : location.reload(); }; c.querySelector('.out').onclick = () => this.leave(); this.leaveBtn(c);
    this.root.append(c); setTimeout(() => c.classList.add('in'), 30);
    const F = c.querySelector('.final b'), t0 = performance.now(); const up = () => { const k = cl((performance.now() - t0 - 500) / 1300); F.textContent = Math.round(this.score * (1 - Math.pow(1 - k, 3))).toLocaleString(); if (k < 1) requestAnimationFrame(up); }; up();
    for (let i = 1; i <= n; i++) setTimeout(() => this.g.sound.pop(i * 3), 500 + i * 380);
  }
}
export { store };
