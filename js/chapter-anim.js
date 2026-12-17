/* Chapter scenes: one small engraved animation for each chapter, telling its story.
   Each scene draws itself in like ink, plays out, holds, fades and begins again.
   Scenes only run while they are on screen. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = {
    ink: '#2b2a26', gold: '#b08d4a', goldl: '#d8bf86', blue: '#1f4466', green: '#2f5d43', teal: '#27504f',
    sepia: '#8a6a3c', paper: '#f6efe0', wash: '#ebe1c9', muted: '#6b6457', red: '#9c3b2c', sky: '#dfe6e6', water: '#dde5e4'
  };
  const W = 560, H = 200;

  /* ---------- helpers ---------- */
  const mk = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const frag = (markup, parent, attrs = {}) => {
    const g = mk('g', attrs, parent);
    const doc = new DOMParser().parseFromString(`<svg xmlns="${NS}">${markup}</svg>`, 'image/svg+xml');
    [...doc.documentElement.childNodes].forEach(n => g.appendChild(document.importNode(n, true)));
    return g;
  };
  const rnd = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeIn = t => t * t * t;
  const lin = t => t;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const tr = (el, x, y, r = 0, s = 1, sy) => el.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)})${r ? ` rotate(${r.toFixed(2)})` : ''}${s !== 1 || sy !== undefined ? ` scale(${s},${sy === undefined ? s : sy})` : ''}`);
  const wavePath = (y, amp = 2, wl = 16, x0 = -48, x1 = W + 48) => { let d = `M${x0} ${y}`; for (let x = x0; x < x1; x += wl) d += ` q${wl / 4} ${-amp} ${wl / 2} 0 t${wl / 2} 0`; return d; };
  const STOP = Symbol('stop');

  /* ---------- the stage ---------- */
  const STROKED = 'path,line,polyline,polygon,circle,ellipse,rect';
  class Stage {
    constructor(host, key) {
      this.key = key;
      host.innerHTML = '';
      host.classList.add('has-stage');
      const wrap = document.createElement('div');
      wrap.className = 'ostage';
      this.svg = mk('svg', { viewBox: `0 0 ${W} ${H}`, class: 'ost', role: 'img' });
      wrap.appendChild(this.svg);
      const defs = frag(`<defs>
        <filter id="wc-${key}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
        <radialGradient id="glow-${key}"><stop offset="0" stop-color="${C.goldl}" stop-opacity=".9"/><stop offset="1" stop-color="${C.goldl}" stop-opacity="0"/></radialGradient>
      </defs>`, this.svg);
      this.defs = defs.querySelector('defs');
      this.root = mk('g', { fill: 'none', stroke: C.ink, 'stroke-width': 1.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, this.svg);
      this.cap = document.createElement('p');
      this.cap.className = 'ocap';
      this.cap.innerHTML = '&nbsp;';
      wrap.appendChild(this.cap);
      host.appendChild(wrap);
      this.visible = false; this.tickers = []; this.clock = 0; this.last = performance.now(); this.instant = false;
      const loop = now => {
        requestAnimationFrame(loop);
        const dt = Math.min(now - this.last, 64) * 1.25; this.last = now;
        if (!this.visible || document.hidden || this.instant) return;
        this.clock += dt;
        for (const f of this.tickers) f(dt, this.clock);
      };
      requestAnimationFrame(loop);
      this.waiters = [];
      new IntersectionObserver(([e]) => {
        this.visible = e.isIntersecting;
        if (this.visible) { this.waiters.forEach(r => r()); this.waiters = []; }
      }, { rootMargin: '60px' }).observe(wrap);
    }
    whenVisible() { return this.visible ? Promise.resolve() : new Promise(r => this.waiters.push(r)); }
    async tween(ms, fn, e = ease) {
      if (this.instant || ms <= 0) { fn(e(1)); return; }
      let t = 0, last = performance.now();
      fn(e(0));
      while (t < ms) {
        await new Promise(r => requestAnimationFrame(r));
        const n = performance.now();
        if (this.visible && !document.hidden) t += Math.min(n - last, 64) * 1.25;
        last = n;
        fn(e(Math.min(t / ms, 1)));
      }
    }
    wait(ms) { return this.tween(ms, () => {}, lin); }
    layer(attrs = {}) { return mk('g', attrs, this.root); }
    frag(m, parent, attrs) { return frag(m, parent || this.root, attrs); }
    tick(fn) { this.tickers.push(fn); return fn; }
    untick(fn) { this.tickers = this.tickers.filter(f => f !== fn); }
    say(text) {
      const cap = this.cap;
      if (this.instant) { cap.textContent = text; return; }
      cap.style.opacity = 0;
      setTimeout(() => { cap.textContent = text; cap.style.opacity = 1; }, 420);
    }
    prep(g) {
      return [...g.querySelectorAll(STROKED)].map(el => {
        const cs = getComputedStyle(el);
        const stroked = cs.stroke && cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0;
        const filled = cs.fill && cs.fill !== 'none';
        let len = 0;
        if (stroked) { try { len = el.getTotalLength(); } catch (e) { len = 0; } }
        return { el, stroked: stroked && len > 0, filled, len, fo: parseFloat(el.getAttribute('fill-opacity') || cs.fillOpacity) || 1 };
      });
    }
    async drawIn(g, ms = 1000, stagger = .55) {
      const items = this.prep(g), n = items.length || 1;
      items.forEach(it => {
        if (it.stroked) { it.el.style.strokeDasharray = it.len + ' ' + it.len; it.el.style.strokeDashoffset = it.len; }
        if (it.filled) it.el.style.fillOpacity = 0;
      });
      g.style.opacity = 1;
      await this.tween(ms, p => {
        items.forEach((it, i) => {
          const s = (i / n) * stagger, q = clamp((p - s) / (1 - stagger));
          if (it.stroked) it.el.style.strokeDashoffset = it.len * (1 - q);
          if (it.filled) it.el.style.fillOpacity = it.fo * clamp((q - .4) / .6);
        });
      }, lin);
      items.forEach(it => { it.el.style.strokeDasharray = ''; it.el.style.strokeDashoffset = ''; it.el.style.fillOpacity = ''; });
    }
    async drawOut(g, ms = 700) { await this.fade(g, 1, 0, ms); g.remove(); }
    fade(el, a, b, ms, e = ease) { el.style.opacity = a; return this.tween(ms, p => el.style.opacity = lerp(a, b, p), e); }
    clear() { this.tickers = []; this.root.innerHTML = ''; this.root.style.opacity = 1; }
    /* a path you can travel along */
    along(path) {
      const len = path.getTotalLength();
      return t => { const a = path.getPointAtLength(clamp(t) * len), b = path.getPointAtLength(clamp(t + .004) * len); return { x: a.x, y: a.y, ang: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI }; };
    }
    /* a scrolling wave band */
    waves(parent, ys, col = C.blue, speed = .012, amp = 2, wl = 18) {
      const g = this.frag(ys.map((y, i) => `<path d="${wavePath(y, amp, wl)}" stroke="${col}" stroke-width="${1.1 - i * .15}" opacity="${.75 - i * .15}"/>`).join(''), parent);
      [...g.children].forEach((p, i) => this.tick((dt, t) => tr(p, ((t * speed * (i % 2 ? -.7 : 1)) % wl), 0)));
      return g;
    }
    text(parent, x, y, s, { size = 12, col = C.ink, cls = '', anchor = 'start', op = 1 } = {}) {
      const t = mk('text', { x, y, 'font-size': size, fill: col, stroke: 'none', 'text-anchor': anchor, class: cls }, parent);
      t.textContent = s; t.style.opacity = op; return t;
    }
    /* reveal text left to right, like ink */
    async write(t, ms = 1200) {
      const id = 'clip-' + this.key + '-' + Math.random().toString(36).slice(2, 7);
      const bb = t.getBBox();
      const cp = mk('clipPath', { id }, this.defs); const r = mk('rect', { x: bb.x - 2, y: bb.y - 4, width: 0, height: bb.height + 8 }, cp);
      t.setAttribute('clip-path', `url(#${id})`); t.style.opacity = 1;
      await this.tween(ms, p => r.setAttribute('width', (bb.width + 4) * p), lin);
      t.removeAttribute('clip-path'); cp.remove();
    }
  }

  /* ---------- a little person ---------- */
  function person(S, parent, { x = 0, y = 0, s = 1, col = C.ink, fill = C.paper, dress = false, hat = null, flip = false } = {}) {
    const g = mk('g', {}, parent);
    const inner = mk('g', {}, g);
    const legA = S.frag(`<path d="M0 -7V0" stroke="${col}" stroke-width="1.4"/>`, inner), legB = S.frag(`<path d="M0 -7V0" stroke="${col}" stroke-width="1.4"/>`, inner);
    const armA = S.frag(`<path d="M0 -15L0 -8" stroke="${col}" stroke-width="1.2"/>`, inner), armB = S.frag(`<path d="M0 -15L0 -8" stroke="${col}" stroke-width="1.2"/>`, inner);
    const body = dress
      ? `<path d="M-1.8 -16.5h3.6L5 -5H-5z" fill="${fill}" stroke="${col}" stroke-width="1"/>`
      : `<path d="M-2.6 -16.5h5.2l.8 9.5h-6.8z" fill="${fill}" stroke="${col}" stroke-width="1"/>`;
    const hats = {
      cap: `<path d="M-3.2 -21.6h6.4l2 .6" stroke="${col}" stroke-width="1.4"/><path d="M-3 -21.6q3-3.2 6 0" fill="${col}" stroke="${col}" stroke-width=".8"/>`,
      nurse: `<path d="M-3.2 -22.6h6.4v-1.8h-6.4z" fill="#fff" stroke="${col}" stroke-width=".7"/>`,
      flat: `<path d="M-3.4 -21.8q3.4-3 6.8 0l1.6 .6" fill="${col}" stroke="${col}" stroke-width="1"/>`,
      bonnet: `<path d="M-3.8 -19q0-6 3.8-6t3.8 6" fill="${fill}" stroke="${col}" stroke-width=".9"/>`,
      boater: `<path d="M-5.2 -21.4h10.4" stroke="${col}" stroke-width="1.1"/><path d="M-3 -21.4v-2.6h6v2.6z" fill="#e8d6a0" stroke="${col}" stroke-width=".8"/><path d="M-3 -22.4h6" stroke="#9c3b2c" stroke-width=".9"/>`,
      cloche: `<path d="M-3.8 -19.6q0-5.6 3.8-5.6t3.8 5.6l1 .6h-9.6z" fill="#6f8a9a" stroke="${col}" stroke-width=".8"/>`,
    };
    S.frag(`${body}<circle cx="0" cy="-19.5" r="2.9" fill="${C.paper}" stroke="${col}" stroke-width="1"/>${hat ? hats[hat] : ''}`, inner);
    const o = {
      g, x, y,
      move(nx, ny = o.y) { o.x = nx; o.y = ny; g.setAttribute('transform', `translate(${nx.toFixed(1)},${ny.toFixed(1)}) scale(${(flip ? -s : s)},${s})`); },
      face(f) { flip = f; o.move(o.x, o.y); },
      step(ph, amt = 24) { const a = Math.sin(ph) * amt; legA.setAttribute('transform', `translate(0,-7) rotate(${a}) translate(0,7)`); legB.setAttribute('transform', `translate(0,-7) rotate(${-a}) translate(0,7)`); armA.setAttribute('transform', `translate(0,-15) rotate(${-a * .8}) translate(0,15)`); armB.setAttribute('transform', `translate(0,-15) rotate(${a * .8}) translate(0,15)`); inner.setAttribute('transform', `translate(0,${-Math.abs(Math.cos(ph)) * .8})`); },
      arm(a, b = a) { armA.setAttribute('transform', `translate(0,-15) rotate(${a}) translate(0,15)`); armB.setAttribute('transform', `translate(0,-15) rotate(${b}) translate(0,15)`); },
      stand() { o.step(0, 0); },
    };
    o.move(x, y); o.stand();
    return o;
  }
  async function walk(S, p, x0, x1, ms, y0 = p.y, y1 = y0, stride = .32) {
    p.face(x1 < x0);
    await S.tween(ms, q => { const x = lerp(x0, x1, q); p.move(x, lerp(y0, y1, q)); p.step(x * stride); }, lin);
    p.stand();
  }
  function gull(S, parent, x, y, s = 1) {
    const g = S.frag(`<path d="M-7 0q3.5-4 7 0q3.5-4 7 0" stroke="${C.ink}" stroke-width="1.1"/>`, parent);
    const p = g.firstChild;
    return { g, set(nx, ny, t) { const f = Math.sin(t * .012) * 3; p.setAttribute('d', `M-7 ${f}q3.5-4 7 0q3.5-4 7 0`); g.setAttribute('d', ''); tr(g, nx, ny, 0, s); } };
  }

  /* =====================================================================
     1. Peter and Maggie: the sea-air hospital at Ventnor
     ===================================================================== */
  async function ventnor(S) {
    const L = S.layer();
    S.say('Ventnor, Isle of Wight: a hospital built for the sea air');
    const sun = S.frag(`<g><circle r="11" fill="${C.goldl}" stroke="${C.gold}"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 -15V-20" stroke="${C.gold}" transform="rotate(${a})"/>`).join('')}</g>`, L);
    tr(sun, 528, 140);
    S.frag(`<rect x="0" y="126" width="${W}" height="80" fill="${C.paper}" stroke="none"/><rect x="0" y="126" width="${W}" height="80" fill="${C.water}" stroke="none" opacity=".7"/>`, L);
    const sea = S.frag(`<path d="M0 126H${W}" stroke="${C.blue}" stroke-width="1.2"/>`, L);
    const waves = S.waves(L, [140, 155, 170, 185], C.blue, .01);
    waves.style.opacity = 0;
    const land = S.frag(`<path d="M0 99 C90 96 170 100 250 98 S410 95 488 99 C504 101 514 112 522 126 H0Z" fill="${C.wash}" stroke="none"/>
      <path d="M0 99 C90 96 170 100 250 98 S410 95 488 99 C504 101 514 112 522 126" stroke="${C.sepia}" stroke-width="1.3"/>
      <path d="M498 104l-6 8M506 110l-7 9M512 117l-6 8M40 112h30M150 116h40M300 113h26M400 117h34" stroke="${C.sepia}" stroke-width=".8" opacity=".6"/>
      <path d="M0 110 C120 108 260 112 480 108" stroke="${C.sepia}" stroke-width=".8" stroke-dasharray="2 4" opacity=".7"/>`, L);
    const pav = S.frag(Array.from({ length: 8 }, (_, i) => {
      const x = 30 + i * 56;
      return `<path d="M${x} 99V74h38v25" fill="${C.paper}"/><path d="M${x - 3} 74L${x + 19} 62L${x + 41} 74Z" fill="${C.wash}"/><path d="M${x + 16} 99v-8h6v8" stroke-width=".9"/>
        <path d="M${x + 4} 78h6v6h-6zM${x + 16} 78h6v6h-6zM${x + 28} 78h6v6h-6z" stroke-width=".8"/>
        <path d="M${x - 3} 88h44M${x + 4} 88v4M${x + 34} 88v4" stroke="${C.gold}" stroke-width="1"/>`;
    }).join(''), L);
    S.tween(4200, p => tr(sun, 528, lerp(140, 44, p)), easeOut);
    await S.drawIn(sea, 600);
    S.fade(waves, 0, 1, 1200);
    await S.drawIn(land, 1200, .3);
    await S.drawIn(pav, 2600, .75);
    S.say('Beds wheeled out on the balconies: rest, fresh air and time');
    const beds = S.frag([1, 3, 5, 6].map(i => { const x = 30 + i * 56; return `<path d="M${x + 6} 86.5h18M${x + 6} 86.5v2.5M${x + 24} 86.5v2.5" stroke-width="1.1"/><ellipse cx="${x + 9}" cy="84.6" rx="3" ry="1.6" fill="#fff" stroke-width=".7"/><path d="M${x + 12} 85.4h11" stroke="${C.blue}" stroke-width="1.6"/>`; }).join(''), L);
    await S.drawIn(beds, 1000, .5);
    const breeze = S.frag([0, 1, 2].map(i => `<path d="M0 0c8-5 16 5 24 0s16-5 24 0" stroke="${C.blue}" stroke-width=".9" opacity=".45" transform="translate(${600 + i * 210},${40 + i * 9})"/>`).join(''), L);
    [...breeze.children].forEach((b, i) => S.tick((dt, t) => tr(b, 640 - ((t * .05 + i * 230) % 720), 36 + i * 10 + Math.sin(t * .002 + i) * 3)));
    await S.wait(1400);
    S.say('Maggie, down from Wallasey, was one of his nurses');
    const nurse = person(S, L, { x: -10, y: 112, s: 1.15, col: C.blue, fill: '#fff', dress: true, hat: 'nurse' });
    await walk(S, nurse, -10, 334, 4200, 112, 112, .34);
    nurse.face(false); nurse.arm(-150, 10);
    await S.wait(500);
    const heart = S.frag(`<path d="M0 3C-6 -2 -6 -7 -3 -8S0 -6 0 -5C0 -6 1 -9 3 -8S6 -2 0 3Z" fill="${C.red}" stroke="none"/>`, L);
    S.tween(1800, p => { tr(heart, 336 + Math.sin(p * 9) * 2, lerp(78, 36, p), 0, lerp(.6, 1.4, p)); heart.style.opacity = p < .7 ? 1 : 1 - (p - .7) / .3; }, lin);
    await S.wait(1100);
    nurse.stand();
    S.say('Peter got better. They married in Wallasey in 1955');
    const rings = S.frag(`<circle cx="436" cy="36" r="10" stroke="${C.gold}" stroke-width="2"/><circle cx="450" cy="36" r="10" stroke="${C.gold}" stroke-width="2"/>`, L);
    await S.drawIn(rings, 1200, .4);
    const y = S.text(L, 443, 62, '1955', { size: 11, col: C.gold, cls: 'lab', anchor: 'middle', op: 0 });
    await S.write(y, 700);
  }

  /* =====================================================================
     2. Wallasey: across the Mersey from Liverpool
     ===================================================================== */
  async function wallasey(S) {
    const L = S.layer();
    S.say('Wallasey, looking across the Mersey at Liverpool');
    S.frag(`<rect x="0" y="112" width="${W}" height="48" fill="${C.water}" stroke="none"/>`, L);
    const ripples = S.waves(L, [122, 134, 147], C.blue, .008, 1.6, 20);
    ripples.style.opacity = 0;
    const far = S.frag(`<path d="M0 112H${W}" stroke-width="1.2"/>
      <path d="M190 112v-14h26v14M222 112v-20h18v20M246 112v-10h24v10" fill="${C.wash}" stroke-width="1"/>
      <path d="M196 98l14-26M210 72h16M226 72v8" stroke-width="1"/>
      <path d="M280 112V72h44v40" fill="${C.paper}"/>
      <path d="M284 72V56h9v16M311 72V56h9v16" fill="${C.paper}"/><path d="M283 56q5.5-9 11 0M310 56q5.5-9 11 0" fill="${C.wash}"/>
      <path d="M286 47q2.5-3 5 0M313 47q2.5-3 5 0" stroke="${C.green}" stroke-width="1.4"/>
      <path d="M285 80h36M285 88h36M285 96h36M285 104h36" stroke-width=".6" opacity=".7"/>
      <path d="M330 112V86h40v26" fill="${C.paper}"/><path d="M334 92h32M334 99h32M334 106h32" stroke-width=".6" opacity=".7"/>
      <path d="M376 112V84h40v28" fill="${C.paper}"/><path d="M387 84a9 9 0 0 1 18 0" fill="${C.wash}"/><path d="M396 75v-5" />
      <path d="M430 112v-12h22v12M456 112v-16h16v16" fill="${C.wash}" stroke-width="1"/>
      <path d="M478 112V58h26v54" fill="${C.paper}"/><path d="M476 58h30M480 58v-7M489 58v-9M493 58v-9M502 58v-7" stroke-width="1.1"/><path d="M486 70v12l5-4 5 4V70" stroke-width=".8"/>
      <path d="M504 112c10-4 30-6 56-4" stroke-width="1"/>`, L);
    await S.drawIn(far, 3000, .7);
    S.fade(ripples, 0, 1, 1200);
    const near = S.frag(`<path d="M0 160H${W}" stroke-width="1.3"/><rect x="0" y="160" width="${W}" height="40" fill="${C.wash}" stroke="none"/>
      ${Array.from({ length: 47 }, (_, i) => `<path d="M${6 + i * 12} 160v-7" stroke-width=".8"/>`).join('')}<path d="M0 153.5H${W}" stroke-width=".8"/>
      <path d="M38 160q22-10 44 0" fill="${C.sepia}" fill-opacity=".5" stroke="${C.sepia}"/>
      <path d="M53 155L56 96h12l3 59z" fill="${C.paper}"/><path d="M52 96h20M54 90h16v6M55 90l7-7 7 7" fill="${C.wash}"/><circle cx="62" cy="86" r="2" fill="${C.gold}" stroke="none"/>`, L);
    await S.drawIn(near, 1600, .5);
    // the lighthouse beam sweeps
    const beam = S.frag(`<path d="M0 0L150 -14L150 14Z" fill="${C.goldl}" fill-opacity=".45" stroke="none"/>`, L);
    S.tick((dt, t) => { const c = Math.cos(t * .0016); beam.setAttribute('transform', `translate(62,87) scale(${c.toFixed(3)},${(.5 + .5 * Math.abs(c)).toFixed(3)})`); beam.style.opacity = .3 + .7 * Math.abs(c); });
    // the big wheel at the fair
    const wheel = S.frag(`<path d="M120 159L140 126L160 159" stroke-width="1.2"/><circle cx="140" cy="126" r="23" stroke-width="1.1"/><g class="spokes">${Array.from({ length: 8 }, (_, i) => `<path d="M0 0L0 -23" stroke-width=".7" transform="rotate(${i * 45})"/><circle cx="0" cy="-23" r="2.6" fill="${i % 2 ? C.red : C.gold}" stroke="none" transform="rotate(${i * 45})"/>`).join('')}</g>`, L);
    const spokes = wheel.querySelector('.spokes');
    await S.drawIn(wheel, 900, .3);
    S.tick((dt, t) => tr(spokes, 140, 126, t * .02));
    S.say('The ferry, back and forth across the river');
    const ferry = S.frag(`<path d="M-24 0h48l-6 6h-36z" fill="${C.ink}" stroke="none"/><path d="M-16 0v-6h28v6" fill="${C.paper}" stroke-width="1"/><path d="M-12 -3h20" stroke-width=".6"/><path d="M2 -6l1 -9h6l1 9" fill="${C.red}" stroke-width=".9"/><path d="M2 -12h8" stroke="${C.ink}" stroke-width="2"/>`, L);
    const puffs = mk('g', {}, L);
    let lastPuff = 0, fx = 0, fy = 0, fs = 1;
    const puffT = S.tick((dt, t) => {
      if (t - lastPuff > 380) {
        lastPuff = t; const c = mk('circle', { cx: fx + 6 * fs, cy: fy - 16 * fs, r: 2 * fs, fill: '#fff', stroke: C.muted, 'stroke-width': .6 }, puffs); c._b = t; c._s = fs;
      }
      [...puffs.children].forEach(c => { const a = (t - c._b) / 2600; if (a > 1) return c.remove(); c.setAttribute('cy', +c.getAttribute('cy') - dt * .012); c.setAttribute('cx', +c.getAttribute('cx') + dt * .006); c.setAttribute('r', (2 + a * 5) * c._s); c.style.opacity = 1 - a; });
    });
    await S.tween(6200, p => { fx = lerp(470, 300, p); fy = lerp(152, 122, p); fs = lerp(1, .55, p); tr(ferry, fx, fy, 0, fs); }, ease);
    S.say('New Brighton: the lighthouse, the pier and the fair');
    const gulls = [gull(S, L, 0, 0, 1.1), gull(S, L, 0, 0, .8)];
    S.tick((dt, t) => { gulls[0].set(80 + (t * .03) % 520, 40 + Math.sin(t * .001) * 8, t); gulls[1].set(40 + (t * .025 + 200) % 520, 58 + Math.sin(t * .0013 + 2) * 6, t + 300); });
    await S.tween(4200, p => { fx = lerp(300, 200, p); fy = lerp(122, 118, p); fs = lerp(.55, .45, p); tr(ferry, fx, fy, 0, fs); }, ease);
  }

  /* =====================================================================
     3. The Verdins: a Mersey flat carrying salt down the Weaver
     ===================================================================== */
  async function barge(S) {
    const L = S.layer();
    S.say('Northwich: salt boiled out of brine in great iron pans');
    S.frag(`<rect x="0" y="118" width="${W}" height="56" fill="${C.water}" stroke="none"/>`, L);
    const works = S.frag(`<path d="M0 118H${W}" stroke-width="1.1"/>
      <path d="M18 118V92h58v26" fill="${C.paper}"/><path d="M14 92L47 74L80 92Z" fill="${C.wash}"/><path d="M30 98h8v8h-8zM56 98h8v8h-8z" stroke-width=".8"/>
      <path d="M84 118V30h11v88" fill="${C.paper}"/><path d="M82 30h15M84 40h11" stroke-width="1"/>
      <path d="M104 118v-14h40v14" fill="${C.wash}"/><path d="M100 104l24-10 24 10" />
      <path d="M152 118c40-4 90-2 140-3s140 0 268 2" stroke-width=".8" opacity=".6"/>`, L);
    await S.drawIn(works, 2000, .6);
    const smoke = mk('g', {}, L);
    let ls = 0;
    S.tick((dt, t) => {
      if (t - ls > 300) { ls = t; const c = mk('circle', { cx: 89.5, cy: 28, r: 3, fill: C.paper, stroke: C.muted, 'stroke-width': .7 }, smoke); c._b = t; }
      [...smoke.children].forEach(c => { const a = (t - c._b) / 4200; if (a > 1) return c.remove(); c.setAttribute('cy', 28 - a * 30); c.setAttribute('cx', 89.5 + a * 70 + Math.sin(a * 6 + c._b) * 3); c.setAttribute('r', 3 + a * 9); c.style.opacity = .9 * (1 - a); });
    });
    const ripples = S.waves(L, [132, 146, 160], C.blue, .009, 1.5, 22);
    const mud = S.frag(`<path d="M0 150 C120 147 300 152 ${W} 148 V174 H0Z" fill="#cdb994" stroke="none"/><path d="M20 158l8 4M70 162l8 3M140 157l7 4M230 163l8 3M320 158l7 4M410 162l8 3M500 158l7 4" stroke="${C.sepia}" stroke-width=".8"/>`, L);
    mud.style.opacity = 0;
    S.frag(`<path d="M0 174H${W}" stroke-width="1.2"/><rect x="0" y="174" width="${W}" height="30" fill="${C.wash}" stroke="none"/><path d="M30 182l6-5M90 186l6-5M160 182l6-5M250 186l6-5M340 182l6-5M430 186l6-5M520 182l6-5" stroke="${C.green}" stroke-width=".9"/>`, L);
    // the flat
    const flat = S.frag(`
      <path d="M-62 -14h134q-2 9-10 14h-118q-8-4-6-14z" fill="#5a4630" stroke="${C.ink}"/>
      <path d="M-62 -14h134" stroke="${C.goldl}" stroke-width="1"/>
      <path d="M-58 -14v-10h20v10" fill="${C.paper}" stroke-width="1"/><rect class="lamp" x="-52" y="-21" width="5" height="4" fill="${C.paper}" stroke-width=".7"/>
      <path d="M-38 -24h-24" stroke-width="1"/><path d="M-50 -24v-5" stroke-width="1.6"/>
      <path d="M6 -14q14-12 30-12t26 12z" fill="#fbf8f1" stroke="${C.muted}" stroke-width=".9"/><path d="M14 -18q6-2 10 0M30 -21q6-2 10 0" stroke="${C.muted}" stroke-width=".6"/>
      <path d="M-14 -14V-96" stroke-width="2"/>
      <path class="sail" d="M-12 -92L36 -80L44 -20H-12Z" fill="#b98754" fill-opacity=".85" stroke="${C.sepia}"/>
      <path d="M-12 -20H44M-12 -92L36 -80" stroke="${C.ink}" stroke-width="1.1"/>
      <path d="M-14 -96l-6 4 6 3" fill="${C.red}" stroke="none"/>`, L);
    flat.style.opacity = 0;
    tr(flat, -120, 150);
    await S.wait(200);
    flat.style.opacity = 1;
    const sail = flat.querySelector('.sail');
    let bx = -120, by = 150, settle = 0;
    S.tick((dt, t) => { tr(flat, bx, by + Math.sin(t * .002) * 1.2 * (1 - settle) + settle * 3, Math.sin(t * .0016) * .8 * (1 - settle)); sail.setAttribute('d', `M-12 -92L${36 + Math.sin(t * .003) * 2} -80L${44 + Math.sin(t * .003) * 3} -20H-12Z`); });
    S.say('A Mersey flat: seventy feet long, her bottom flat as a table');
    await S.tween(6000, p => bx = lerp(-120, 300, p), ease);
    S.say('1871: Captain Verdin, the “Captain’s Wife” and two little boys, counted aboard');
    const lamp = flat.querySelector('.lamp');
    const glow = mk('circle', { r: 16, fill: `url(#glow-${S.key})`, stroke: 'none' }, L); glow.style.opacity = 0;
    S.tick(() => tr(glow, bx - 49.5, by - 19 + settle * 3));
    await S.tween(900, p => { glow.style.opacity = p; lamp.setAttribute('fill', p > .3 ? C.goldl : C.paper); });
    const label = S.text(L, 226, 108, '“Captain’s Wife”', { size: 12.5, col: C.gold, anchor: 'middle', op: 0 });
    await S.write(label, 1100);
    await S.wait(1300);
    S.fade(label, 1, 0, 600);
    S.say('At low tide she sat on the mud, and floated off again');
    S.fade(mud, 0, 1, 1800);
    S.fade(ripples, 1, .15, 1800);
    await S.tween(1800, p => settle = p);
    await S.wait(1200);
    S.fade(mud, 1, 0, 1600);
    S.fade(ripples, .15, 1, 1600);
    await S.tween(1600, p => settle = 1 - p);
    S.say('Salt for Liverpool, and the world beyond');
    await S.tween(3600, p => bx = lerp(300, 450, p), ease);
  }

  /* =====================================================================
     4. John Stubbs, the telegraph boy: HECTOR down the wire
     ===================================================================== */
  async function morse(S) {
    const L = S.layer();
    S.say('Stafford, 1871: a message goes down the wire');
    const key = S.frag(`<rect x="14" y="160" width="84" height="12" rx="2" fill="${C.sepia}" stroke="${C.ink}"/>
      <path d="M34 160v-10M78 160v-6" stroke="${C.gold}" stroke-width="3"/>`, L);
    const lever = S.frag(`<path d="M78 152L28 147" stroke="${C.gold}" stroke-width="3"/><ellipse cx="25" cy="146" rx="9" ry="4" fill="${C.ink}" stroke="none"/>`, L);
    const poles = S.frag([150, 280, 410].map(x => `<path d="M${x} 186V60M${x - 16} 68h32" stroke="${C.sepia}" stroke-width="2"/><circle cx="${x - 12}" cy="65" r="2" fill="${C.paper}" stroke-width=".8"/><circle cx="${x + 12}" cy="65" r="2" fill="${C.paper}" stroke-width=".8"/>`).join(''), L);
    const wire = mk('path', { d: 'M98 156 C116 130 128 72 162 65 Q221 84 268 65 Q345 84 398 65 C430 64 456 82 472 118', stroke: C.ink, 'stroke-width': 1.1 }, L);
    const sounder = S.frag(`<rect x="462" y="118" width="40" height="18" rx="2" fill="${C.sepia}"/><path d="M470 118v-6h24v6" stroke="${C.gold}" stroke-width="2"/>`, L);
    const tape = S.frag(`<path d="M300 136h232v28H300z" fill="#fbf8f1" stroke="${C.gold}" stroke-width="1"/><path d="M502 136h30" stroke="${C.gold}" stroke-width=".8"/>`, L);
    S.frag(`<path d="M0 196H${W}" stroke-width="1"/>`, L);
    await S.drawIn(key, 700); await S.drawIn(lever, 400);
    await S.drawIn(poles, 1400, .6); await S.drawIn(wire, 900); await S.drawIn(sounder, 500); await S.drawIn(tape, 700);
    S.say('Dot, dash: tapped out in Morse code');
    const code = { H: '....', E: '.', C: '-.-.', T: '-', O: '---', R: '.-.' };
    const go = S.along(wire);
    const letters = 'HECTOR'.split('');
    let cap = '';
    for (let li = 0; li < letters.length; li++) {
      const ch = letters[li], sym = code[ch].split('');
      const lx = 312 + li * 36;
      let mx = lx;
      const flights = [];
      for (const s of sym) {
        const dur = s === '.' ? 130 : 360;
        await S.tween(90, p => tr(lever, 0, 0), lin);
        lever.setAttribute('transform', 'rotate(-4 78 152)');
        const bead = s === '.' ? mk('circle', { r: 2.8, fill: C.gold, stroke: 'none' }, L) : mk('rect', { x: -6, y: -2.2, width: 12, height: 4.4, rx: 2.2, fill: C.gold, stroke: 'none' }, L);
        const halo = mk('circle', { r: 7, fill: `url(#glow-${S.key})`, stroke: 'none' }, L);
        const myx = mx; mx += s === '.' ? 6 : 12;
        flights.push(S.tween(900, p => { const q = go(p); tr(bead, q.x, q.y, q.ang); tr(halo, q.x, q.y); }, lin).then(() => {
          bead.remove(); halo.remove();
          S.frag(s === '.' ? `<circle cx="${myx + 2}" cy="145" r="1.8" fill="${C.ink}" stroke="none"/>` : `<rect x="${myx}" y="143.4" width="9" height="3.2" rx="1.6" fill="${C.ink}" stroke="none"/>`, L);
        }));
        await S.wait(dur);
        lever.setAttribute('transform', '');
        await S.wait(110);
      }
      await Promise.all(flights);
      S.text(L, lx + 8, 159, ch, { size: 13, cls: 'lab', anchor: 'middle' });
      cap += (cap ? ' · ' : '') + ch; S.cap.textContent = cap;
      await S.wait(200);
    }
    await S.wait(500);
    S.say('A shilling a telegram, and a telegraph boy to run it to the door');
    const env = S.frag(`<path d="M-7 -5h14v10h-14z" fill="#fff" stroke-width=".9"/><path d="M-7 -5l7 5 7-5" stroke-width=".8"/>`, L);
    await S.tween(700, p => tr(env, 420, lerp(150, 124, p), 0, lerp(.4, 1, p)), easeOut);
    const boy = person(S, L, { x: 600, y: 196, s: 1.15, col: C.blue, fill: C.blue, hat: 'cap' });
    await walk(S, boy, 600, 432, 1500, 196, 196, .5);
    await S.tween(350, p => tr(env, lerp(420, 428, p), lerp(124, 178, p), 0, lerp(1, .55, p)), ease);
    boy.face(true);
    await S.tween(2800, p => { const x = lerp(432, -40, p); boy.move(x, 196); boy.step(x * .5, 30); tr(env, x - 4, 178 + Math.sin(x * .5) * .8, 0, .55); }, lin);
  }

  /* =====================================================================
     5. The Leeches of Sutton: a house painter graining pine into oak
     ===================================================================== */
  async function brush(S) {
    const L = S.layer();
    S.say('White lead, linseed oil and colour, mixed by hand');
    const id = S.key;
    const ladder = S.frag(`<path d="M30 194L52 24M62 194L82 24" stroke="${C.sepia}" stroke-width="2"/>${Array.from({ length: 9 }, (_, i) => { const y = 180 - i * 19; const f = (194 - y) / 170; return `<path d="M${30 + f * 22} ${y}H${62 + f * 20}" stroke="${C.sepia}" stroke-width="1.6"/>`; }).join('')}`, L);
    const pot = S.frag(`<path d="M86 166h30l-3 26h-24z" fill="${C.paper}"/><ellipse cx="101" cy="166" rx="15" ry="3" fill="#efe9dc"/><path d="M90 178h22" stroke-width=".6"/><path d="M104 165l18-28" stroke="${C.sepia}" stroke-width="2.4"/>`, L);
    S.text(pot, 101, 187, 'LEAD', { size: 5.5, cls: 'lab', anchor: 'middle' });
    S.frag(`<path d="M0 194H${W}" stroke-width="1"/>`, L);
    await S.drawIn(ladder, 1000, .5); await S.drawIn(pot, 700);
    const panel = S.frag(`<rect x="140" y="26" width="200" height="158" fill="#f1e3bd"/><rect x="152" y="38" width="176" height="134" stroke-width=".9"/>
      <path d="M190 40c2 40-3 80 2 130M250 40c-3 50 4 90 0 130M300 40c3 40-2 80 1 130" stroke="#d6bf8c" stroke-width=".9"/><ellipse cx="214" cy="96" rx="4" ry="6" fill="#c9a86a" stroke="#a88a52" stroke-width=".7"/><ellipse cx="282" cy="140" rx="3" ry="5" fill="#c9a86a" stroke="#a88a52" stroke-width=".7"/>`, L);
    await S.drawIn(panel, 1200, .4);
    S.text(L, 240, 20, 'plain pine', { size: 12, col: C.muted, anchor: 'middle' });
    // ground coat, laid on by the brush
    mk('clipPath', { id: 'g1-' + id }, S.defs).appendChild(mk('rect', { x: 152, y: 38, width: 176, height: 0, class: 'r' }));
    const r1 = S.defs.querySelector(`#g1-${id} rect`);
    const ground = mk('rect', { x: 152, y: 38, width: 176, height: 134, fill: '#d6a866', stroke: 'none', 'clip-path': `url(#g1-${id})` }, L);
    const br = S.frag(`<path d="M0 0v-26" stroke="${C.sepia}" stroke-width="3"/><path d="M-5 0h10v7h-10z" fill="${C.ink}" stroke="none"/><path d="M-5 7h10l-1 6h-8z" fill="#d6a866" stroke="none"/>`, L);
    await S.tween(3000, p => { const rows = 6, rp = p * rows, row = Math.floor(rp), f = rp - row, x = row % 2 ? lerp(320, 160, f) : lerp(160, 320, f); tr(br, x, 34 + Math.min(row + f, rows) * 22); r1.setAttribute('height', Math.min(134, (row + f) * 22.4)); }, lin);
    S.say('A graining comb, drawn through the glaze, turns cheap pine into oak');
    // grain lines, revealed under the comb
    const R = rnd(7);
    mk('clipPath', { id: 'g2-' + id }, S.defs).appendChild(mk('rect', { x: 150, y: 38, width: 180, height: 0 }));
    const r2 = S.defs.querySelector(`#g2-${id} rect`);
    let lines = '';
    for (let i = 0; i < 32; i++) {
      const x = 155 + i * 5.4 + R() * 2; let d = `M${x} 38`;
      for (let y = 38; y < 172; y += 12) d += ` Q${x + Math.sin(y * .05 + i) * 3 + (R() - .5) * 2} ${y + 6} ${x + Math.sin((y + 12) * .05 + i * .7) * 2.4} ${y + 12}`;
      lines += `<path d="${d}" stroke="#7a4e24" stroke-width="${.6 + R() * .7}" opacity="${.45 + R() * .4}"/>`;
    }
    const grain = S.frag(`<rect x="152" y="38" width="176" height="134" fill="#8a5a2c" fill-opacity=".18" stroke="none"/>${lines}`, L, { 'clip-path': `url(#g2-${id})` });
    br.remove();
    const comb = S.frag(`<rect x="-30" y="-10" width="60" height="8" fill="${C.goldl}" stroke="${C.gold}"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${-28 + i * 5} -2v6" stroke="${C.gold}" stroke-width="1.2"/>`).join('')}`, L);
    await S.tween(3200, p => { const y = lerp(38, 172, p); tr(comb, 240 + Math.sin(p * 18) * 4, y); r2.setAttribute('height', y - 38); }, lin);
    S.fade(comb, 1, 0, 400);
    // the heart of the oak, figured in with a rag
    const figure = S.frag([0, 1, 2, 3, 4].map(i => `<path d="M${226 - i * 6} 150 Q240 ${70 + i * 9} ${254 + i * 6} 150" stroke="#6a3f1a" stroke-width="${1.1 - i * .12}" opacity=".7"/>`).join('') + `<path d="M178 70l4 3M296 110l5 2M200 130l4 2M276 60l4 3" stroke="#f1e3bd" stroke-width="2" opacity=".8"/>`, L);
    await S.drawIn(figure, 1400, .5);
    S.text(L, 240, 20, '', {});
    L.querySelectorAll('text').forEach(t => { if (t.textContent === 'plain pine') { S.fade(t, 1, 0, 400).then(() => { t.textContent = 'oak, so it seems'; S.fade(t, 0, 1, 500); }); } });
    S.say('And a feather turns plain plaster into marble');
    const plaster = S.frag(`<rect x="364" y="26" width="168" height="158" fill="#f1eee7"/><rect x="376" y="38" width="144" height="134" fill="#ece8df" stroke-width=".9"/>`, L);
    await S.drawIn(plaster, 900, .3);
    const veins = S.frag(`<path d="M380 60 C410 70 420 100 450 104 S490 140 516 150" stroke="#8d8a84" stroke-width="1.3"/><path d="M450 104 C460 90 480 84 500 60" stroke="#8d8a84" stroke-width=".8"/>
      <path d="M392 166 C420 150 430 132 466 128" stroke="#a5a29a" stroke-width=".9"/><path d="M420 40 C430 60 470 70 516 74" stroke="${C.gold}" stroke-width=".8"/>`, L);
    const feather = S.frag(`<path d="M0 0C6 -10 16 -26 30 -34C22 -20 12 -8 0 0Z" fill="#fff" stroke="${C.muted}" stroke-width=".8"/><path d="M0 0L26 -30" stroke="${C.muted}" stroke-width=".6"/>`, L);
    const vp = [...veins.children];
    for (const v of vp) {
      const len = v.getTotalLength(), go = S.along(v);
      v.style.strokeDasharray = len; v.style.strokeDashoffset = len;
      await S.tween(900, p => { v.style.strokeDashoffset = len * (1 - p); const q = go(p); tr(feather, q.x, q.y); }, ease);
    }
    S.fade(feather, 1, 0, 500);
    S.text(L, 448, 20, 'marble, so it seems', { size: 12, col: C.muted, anchor: 'middle', op: 0 });
    await S.fade(L.lastChild, 0, 1, 600);
  }

  /* =====================================================================
     6. John Cook's watch: four generations
     ===================================================================== */
  async function watch(S) {
    const L = S.layer();
    S.say('Cherington Park, 1901: John Cook, the butler, and his watch');
    const cx = 132, cy = 108;
    const chain = mk('path', { d: `M${cx} 34 C200 0 270 30 320 70 S430 140 548 96`, stroke: C.gold, 'stroke-width': 2.6, 'stroke-dasharray': '3.5 2.5' }, L);
    chain.style.opacity = 0;
    const body = S.frag(`<circle cx="${cx}" cy="38" r="8" stroke="${C.gold}" stroke-width="3"/><rect x="${cx - 5}" y="43" width="10" height="7" rx="2" fill="${C.goldl}" stroke="${C.gold}"/>
      <circle cx="${cx}" cy="${cy}" r="60" fill="${C.goldl}" stroke="${C.gold}" stroke-width="2.5"/>
      <circle cx="${cx}" cy="${cy}" r="53" fill="#fbf8f1" stroke="${C.gold}"/><circle cx="${cx}" cy="${cy}" r="47" stroke="${C.goldl}" stroke-width=".8"/>
      ${Array.from({ length: 60 }, (_, i) => `<path d="M${cx} ${cy - 50}v${i % 5 ? 2.5 : 5}" stroke-width="${i % 5 ? .6 : 1.4}" transform="rotate(${i * 6} ${cx} ${cy})"/>`).join('')}
      <circle cx="${cx}" cy="${cy + 24}" r="10" stroke-width=".7"/>`, L);
    ['XII', 'III', 'VI', 'IX'].forEach((n, i) => { const a = i * Math.PI / 2; S.text(body, cx + Math.sin(a) * 37, cy - Math.cos(a) * 37 + 4, n, { size: 10.5, anchor: 'middle', cls: 'num' }); });
    const hh = mk('path', { d: `M${cx} ${cy + 4}V${cy - 26}`, stroke: C.ink, 'stroke-width': 3 }, L);
    const mh = mk('path', { d: `M${cx} ${cy + 5}V${cy - 40}`, stroke: C.ink, 'stroke-width': 1.8 }, L);
    const sh = mk('path', { d: `M${cx} ${cy + 24}v-9`, stroke: C.red, 'stroke-width': .9 }, L);
    mk('circle', { cx, cy, r: 3, fill: C.ink, stroke: 'none' }, L);
    const lid = S.frag(`<circle cx="${cx}" cy="${cy}" r="60" fill="${C.goldl}" stroke="${C.gold}" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="48" stroke="${C.gold}" stroke-width=".8"/><circle cx="${cx}" cy="${cy}" r="40" stroke="${C.gold}" stroke-width=".5"/>${Array.from({ length: 24 }, (_, i) => `<path d="M${cx} ${cy - 40}l0 -8" stroke="${C.gold}" stroke-width=".5" transform="rotate(${i * 15} ${cx} ${cy})"/>`).join('')}`, L);
    S.text(lid, cx, cy + 9, 'JC', { size: 26, col: C.gold, anchor: 'middle' });
    await S.drawIn(body, 1400, .5);
    await S.drawIn(lid, 900, .4);
    await S.drawIn(chain, 1400);
    const setTime = mins => { hh.setAttribute('transform', `rotate(${(mins / 720) * 360} ${cx} ${cy})`); mh.setAttribute('transform', `rotate(${(mins % 60) * 6} ${cx} ${cy})`); };
    setTime(10 * 60 + 8);
    let sec = 0; S.tick(dt => { sec += dt; sh.setAttribute('transform', `rotate(${Math.floor(sec / 1000) * 6} ${cx} ${cy + 24})`); });
    // the lid swings open on its hinge
    const mono = lid.querySelector('text');
    await S.tween(1200, p => { const k = lerp(1, -.16, p); lid.setAttribute('transform', `translate(${cx - 60} ${cy}) scale(${k.toFixed(3)} 1) translate(${-(cx - 60)} ${-cy})`); if (k < .15) mono.style.opacity = 0; }, ease);
    const go = S.along(chain);
    const year = S.text(L, 388, 186, '1901', { size: 30, col: C.ink, anchor: 'middle' });
    const tag = async (t, name, yr) => {
      const q = go(t), g = S.frag(`<circle cx="${q.x}" cy="${q.y}" r="4" fill="${C.paper}" stroke="${C.gold}" stroke-width="1.6"/>`, L);
      const a = S.text(L, q.x, q.y + 20, name, { size: 12.5, anchor: 'middle', op: 0 }); const b = S.text(L, q.x, q.y + 32, yr, { size: 8.5, col: C.gold, cls: 'lab', anchor: 'middle', op: 0 });
      await S.drawIn(g, 400); await S.write(a, 600); S.fade(b, 0, 1, 400);
    };
    await tag(.3, 'John Cook', '1901');
    let m = 10 * 60 + 8;
    const run = async (y0, y1, ms) => { await S.tween(ms, p => { year.textContent = Math.round(lerp(y0, y1, p)); m += 9; setTime(m); }, ease); };
    S.say('Then to his grandson, Peter');
    await run(1901, 1929, 2600);
    await tag(.6, 'Peter', '1929');
    S.say('And to Daniel, on his eighteenth birthday');
    await run(1929, 2009, 3200);
    await tag(.92, 'Daniel', '2009');
    S.say('Four generations, and it still ticks');
  }

  /* =====================================================================
     7. Cotswold stone and wool: the oldest Leech-side names, 1709
     ===================================================================== */
  async function sheep(S) {
    const L = S.layer();
    S.say('The wool and stone country of the southern Cotswolds');
    const hills = S.frag(`<path d="M0 86 C90 66 170 80 260 72 S430 58 ${W} 76 V200 H0Z" fill="#e6e2cc" stroke="none"/>
      <path d="M0 86 C90 66 170 80 260 72 S430 58 ${W} 76" stroke="${C.muted}" stroke-width="1"/>
      <path d="M0 116 C100 96 220 110 320 98 S470 94 ${W} 106 V200 H0Z" fill="#dfe0c4" stroke="none"/>
      <path d="M0 116 C100 96 220 110 320 98 S470 94 ${W} 106" stroke="${C.green}" stroke-width="1.1"/>
      <path d="M40 112l60-8M60 118l70-10M150 110l60-6M180 116l70-8M470 104l60-4M490 110l60-4" stroke="${C.green}" stroke-width=".6" opacity=".5"/>
      <path d="M0 150 C120 134 260 146 380 138 S500 132 ${W} 140 V200 H0Z" fill="#e8e3c9" stroke="none"/>
      <path d="M0 150 C120 134 260 146 380 138 S500 132 ${W} 140" stroke="${C.green}" stroke-width="1.2"/>
      <path d="M60 80c4-12 14-12 18 0M86 76c4-10 12-10 16 0M500 70c4-10 12-10 16 0" fill="${C.green}" fill-opacity=".35" stroke="${C.green}" stroke-width=".8"/>`, L);
    await S.drawIn(hills, 2200, .6);
    const church = S.frag(`<path d="M390 100V60h20v40" fill="#efe6cf"/><path d="M388 60h24M390 60v-6M396 60v-4M404 60v-4M410 60v-6" stroke-width="1.1"/>
      <path d="M397 72q3-6 6 0v8h-6z" stroke-width=".8"/><path d="M410 100V82h34v18" fill="#efe6cf"/><path d="M408 82l18-9 20 9" fill="${C.wash}"/><path d="M416 88q2-4 4 0v6h-4zM428 88q2-4 4 0v6h-4z" stroke-width=".7"/>`, L);
    await S.drawIn(church, 1400, .5);
    S.say('Fields walled with dry stone, laid one stone at a time');
    // the dry-stone wall, built course by course
    const R = rnd(11), stones = [];
    for (let row = 0; row < 3; row++) {
      let x = -6 + (row % 2) * 8;
      while (x < W + 10) { const w = 11 + R() * 12, h = 7.5 + R() * 1.5; stones.push({ x, y: 190 - row * 9 - h, w, h, r: (R() - .5) * 4 }); x += w + 1.2; }
    }
    for (let x = -4; x < W + 8; x += 6.4) stones.push({ x, y: 156, w: 4.6, h: 9 + R() * 3, r: -14 + R() * 6, cope: true });
    const wall = mk('g', {}, L);
    const els = stones.map(s => { const e = mk('rect', { x: s.x, y: s.y, width: s.w, height: s.h, rx: 2.4, fill: s.cope ? '#cdbf9a' : ['#d8ccab', '#cfc29f', '#e0d5b6'][Math.floor(R() * 3)], stroke: C.sepia, 'stroke-width': .8, transform: `rotate(${s.r} ${s.x + s.w / 2} ${s.y + s.h / 2})` }, wall); e.style.opacity = 0; return e; });
    const n = els.length;
    await S.tween(4200, p => { const k = p * n; els.forEach((e, i) => { const q = clamp(k - i); e.style.opacity = q; e.style.transform = `translateY(${(1 - q) * -8}px)`; }); }, lin);
    // sheep wander in and graze
    const flock = [[620, 470, 146], [660, 320, 152], [700, 200, 147]].map(([x0, x1, y], i) => {
      const g = S.frag(`<path d="M-11 -4c-2-6 4-9 7-7 2-4 9-4 11 0 4-2 9 1 7 6 3 3 0 8-4 7-2 3-8 3-10 0-3 2-9 1-9-3-3-1-4-3-2-3z" fill="#fbf8f1" stroke="${C.ink}" stroke-width=".9"/>
        <g class="hd"><ellipse cx="13" cy="-4" rx="4" ry="3" fill="${C.ink}" stroke="none"/><path d="M11 -7l-2-2" stroke="${C.ink}"/></g>
        <path class="l1" d="M-6 3v6M5 3v6" stroke-width="1.3"/><path class="l2" d="M-2 3v6M9 3v6" stroke-width="1.3"/>`, L);
      tr(g, x0, y); return { g, x0, x1, y, hd: g.querySelector('.hd'), i };
    });
    await Promise.all(flock.map(sh => S.tween(4200 + sh.i * 500, p => { const x = lerp(sh.x0, sh.x1, p); tr(sh.g, x, sh.y + Math.abs(Math.sin(x * .2)) * -.8); }, easeOut)));
    flock.forEach(sh => S.tick((dt, t) => sh.hd.setAttribute('transform', `rotate(${(Math.sin(t * .002 + sh.i * 2) > .3 ? 28 : 0)} 9 -4)`)));
    S.say('Richard Mann and Sarah Bayly, married in 1709');
    const t = S.text(L, 196, 40, 'Richard Mann & Sarah Bayly · 1709', { size: 19, col: C.gold, anchor: 'middle', op: 0 });
    await S.write(t, 2000);
  }

  /* =====================================================================
     8. Maurice and Celia: Torquay, the Lambretta, and the Rabbits
     ===================================================================== */
  async function tennis(S) {
    let L = S.layer();
    S.say('Torquay, one summer, and a friend with a Lambretta');
    S.frag(`<rect x="0" y="100" width="300" height="56" fill="${C.water}" stroke="none"/>`, L);
    const sea = S.frag(`<path d="M0 100H300" stroke="${C.blue}"/>`, L);
    const wv = S.waves(L, [112, 126, 140], C.blue, .01, 1.6, 18);
    const palms = S.frag([[196, 0], [246, 1]].map(([x, k]) => `<path d="M${x} 166 C${x - 4} 130 ${x + 6} 100 ${x + (k ? -4 : 4)} 70" stroke="${C.sepia}" stroke-width="3"/>
      ${[-70, -30, 10, 40, 80, 120].map(a => `<path d="M${x + (k ? -4 : 4)} 70 q${Math.cos(a * Math.PI / 180) * 14} ${-8 + Math.sin(a * Math.PI / 180) * 4} ${Math.cos(a * Math.PI / 180) * 26} ${Math.sin(a * Math.PI / 180) * 14 + 6}" stroke="${C.green}" stroke-width="2"/>`).join('')}`).join(''), L);
    const hotel = S.frag(`<path d="M300 166V42h240v124" fill="#fbf8f1"/><path d="M296 42h248v-8H296z" fill="${C.wash}"/>
      ${[0, 1, 2].map(r => Array.from({ length: 7 }, (_, c) => `<path d="M${314 + c * 32} ${70 + r * 26}h14v16h-14z" stroke-width=".8" fill="${C.sky}"/>`).join('')).join('')}
      <path d="M306 100h228M306 126h228" stroke="${C.gold}" stroke-width=".8"/>
      <path d="M402 166v-28h36v28" fill="${C.wash}"/><path d="M394 138h52l-6-8h-40z" fill="${C.red}" fill-opacity=".85" stroke="${C.red}"/>`, L);
    S.frag(`<path d="M0 166H${W}M0 172H${W}" stroke-width="1"/>`, L);
    await S.drawIn(sea, 500);
    await S.drawIn(hotel, 2200, .6);
    const sign = S.text(L, 420, 59, 'SAN REMO HOTEL', { size: 12, col: C.gold, cls: 'lab', anchor: 'middle', op: 0 });
    S.write(sign, 1100);
    await S.drawIn(palms, 1500, .5);
    // the Lambretta
    const scoot = S.frag(`<path d="M-20 -6q2-10 14-10h10l6-12h4l-4 14q14 0 16 8z" fill="${C.teal}" stroke="${C.ink}" stroke-width=".9"/><path d="M8 -28l-2-4h6" stroke-width="1.2"/>
      <g class="w1"><circle cx="-14" cy="-3" r="5.5" fill="${C.ink}" stroke="none"/><path d="M-17 -3h6" stroke="#fff" stroke-width=".8"/></g><g class="w2"><circle cx="16" cy="-3" r="5.5" fill="${C.ink}" stroke="none"/><path d="M13 -3h6" stroke="#fff" stroke-width=".8"/></g>`, L);
    const rider1 = person(S, scoot, { x: 2, y: -10, s: 1, col: C.ink, fill: C.blue }), rider2 = person(S, scoot, { x: -10, y: -10, s: 1, col: C.ink, fill: C.sepia });
    rider1.arm(-70, -70); rider2.arm(-60, -60);
    const w1 = scoot.querySelector('.w1 path'), w2 = scoot.querySelector('.w2 path');
    let sx = -60;
    S.say('Maurice rode along with his friend Richard');
    await S.tween(3200, p => { sx = lerp(-60, 262, p); tr(scoot, sx, 166, 0, 1.4); w1.setAttribute('transform', `rotate(${sx * 8} -14 -3)`); w2.setAttribute('transform', `rotate(${sx * 8} 16 -3)`); }, easeOut);
    // Celia steps boldly into the road
    const celia = person(S, L, { x: 420, y: 166, s: 1.5, col: C.ink, fill: C.red, dress: true });
    await walk(S, celia, 420, 312, 1800, 166, 170, .3);
    celia.face(true); celia.arm(-80, 10);
    const bub = S.frag(`<path d="M30 22H226Q234 22 234 30V60Q234 68 226 68H224L298 126L204 68H30Q22 68 22 60V30Q22 22 30 22Z" fill="#fff" stroke="${C.gold}"/>`, L);
    await S.drawIn(bub, 600);
    S.say('Celia stepped into the road and introduced herself');
    const q1 = S.text(L, 128, 42, '“May I introduce you to', { size: 14, anchor: 'middle', op: 0 }), q2 = S.text(L, 128, 59, 'the San Remo Hotel?”', { size: 14, anchor: 'middle', op: 0 });
    await S.write(q1, 1000); await S.write(q2, 900);
    await S.wait(2600);
    await S.fade(L, 1, 0, 800); L.remove(); S.tickers = [];
    // forty years of tennis
    L = S.layer();
    S.say('St George’s Hill, Weybridge: forty years of tennis with the Rabbits');
    const P = (u, v) => ({ x: lerp(lerp(190, 370, u), lerp(70, 490, u), v), y: lerp(64, 186, v) }); // u across, v down the court
    const line = (u0, v0, u1, v1, w = 1.2) => { const a = P(u0, v0), b = P(u1, v1); return `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#fff" stroke-width="${w}"/>`; };
    const court = S.frag(`<path d="M${P(-.08, -.05).x} ${P(-.08, -.05).y}L${P(1.08, -.05).x} ${P(1.08, -.05).y}L${P(1.08, 1.04).x} ${P(1.08, 1.04).y}L${P(-.08, 1.04).x} ${P(-.08, 1.04).y}Z" fill="#6f8f5a" stroke="none"/>
      ${line(0, 0, 1, 0)}${line(0, 1, 1, 1)}${line(0, 0, 0, 1)}${line(1, 0, 1, 1)}${line(.12, 0, .12, 1, .8)}${line(.88, 0, .88, 1, .8)}${line(.12, .27, .88, .27, .8)}${line(.12, .73, .88, .73, .8)}${line(.5, .27, .5, .73, .8)}`, L);
    await S.drawIn(court, 1300, .5);
    const n0 = P(-.06, .5), n1 = P(1.06, .5);
    const net = S.frag(`<path d="M${n0.x} ${n0.y}V${n0.y - 18}M${n1.x} ${n1.y}V${n1.y - 18}" stroke="${C.ink}" stroke-width="2"/><path d="M${n0.x} ${n0.y - 16}H${n1.x}" stroke="#fff" stroke-width="2.2"/>
      ${Array.from({ length: 34 }, (_, i) => `<path d="M${lerp(n0.x, n1.x, i / 33)} ${n0.y - 15}V${n0.y}" stroke="${C.ink}" stroke-width=".35"/>`).join('')}${[0, 1, 2, 3].map(i => `<path d="M${n0.x} ${n0.y - 12 + i * 4}H${n1.x}" stroke="${C.ink}" stroke-width=".35"/>`).join('')}`, L);
    await S.drawIn(net, 700, .3);
    const far = person(S, L, { x: P(.4, .05).x, y: P(.4, .05).y, s: 1.15, col: C.ink, fill: '#fff' }), nearP = person(S, L, { x: P(.6, .98).x, y: P(.6, .98).y, s: 1.8, col: C.ink, fill: '#fff' });
    const shadow = mk('ellipse', { rx: 3, ry: 1.2, fill: C.ink, 'fill-opacity': .3, stroke: 'none' }, L);
    const ball = mk('circle', { r: 3, fill: '#d9e36b', stroke: '#8a9a2c', 'stroke-width': .6 }, L);
    const rabbit = S.frag(`<path d="M-8 0c-4 0-6-6-2-9 3-3 9-3 12 0l3-9q2-2 2 1l-1 8 2-7q2-1 2 1l-2 8c3 2 3 6 0 8z" fill="#8a7a62" stroke="none"/><circle cx="-9" cy="-4" r="2.4" fill="#fff" stroke="none"/>`, L);
    tr(rabbit, 600, 194);
    const hop = S.tween(9000, p => { const x = lerp(600, -40, p), h = Math.abs(Math.sin(p * Math.PI * 14)) * 10; tr(rabbit, x, 194 - h, 0, -1, 1); }, lin);
    let from = { u: .6, v: .96 }, to;
    for (let k = 0; k < 6; k++) {
      to = k % 2 ? { u: .3 + Math.random() * .4, v: .9 } : { u: .25 + Math.random() * .5, v: .08 };
      const pl = k % 2 ? nearP : far;
      const px0 = pl.x, py0 = pl.y, tgt = P(to.u, to.v);
      await S.tween(1100, p => {
        const u = lerp(from.u, to.u, p), v = lerp(from.v, to.v, p), g = P(u, v), sc = lerp(.7, 1.3, v), h = Math.sin(p * Math.PI) * 40 * sc + 6 * sc;
        tr(ball, g.x, g.y - h, 0, sc); tr(shadow, g.x, g.y, 0, sc);
        pl.move(lerp(px0, tgt.x + 6, p), lerp(py0, tgt.y + 2, p)); pl.step(p * 9, 14);
      }, lin);
      pl.arm(-120, 10); setTimeout(() => pl.stand(), 250);
      from = to;
    }
    await hop;
  }

  /* =====================================================================
     9. Reginald and Dorothy: RAF ground crew, and the Moon
     ===================================================================== */
  async function plane(S) {
    const L = S.layer();
    const night = mk('rect', { x: 0, y: 0, width: W, height: 150, fill: '#1d2a3f', stroke: 'none' }, L); night.style.opacity = 0;
    const stars = mk('g', {}, L); stars.style.opacity = 0;
    const R = rnd(5); for (let i = 0; i < 46; i++) mk('circle', { cx: R() * W, cy: R() * 140, r: R() * 1.1 + .3, fill: '#fff', stroke: 'none', opacity: .5 + R() * .5 }, stars);
    S.say('Norfolk, the 1930s: an RAF airfield, flat as a table');
    const field = S.frag(`<path d="M0 150H${W}" stroke-width="1.2"/><rect x="0" y="150" width="${W}" height="50" fill="#e3dfc3" stroke="none"/><path d="M0 162h80M120 172h120M280 160h90M400 176h150" stroke="${C.green}" stroke-width=".7" opacity=".6"/>
      <path d="M440 150c2-8 6-8 8 0M460 150c3-10 8-10 10 0M520 150c2-7 6-7 8 0" fill="${C.green}" fill-opacity=".4" stroke="${C.green}" stroke-width=".7"/>`, L);
    const hangar = S.frag(`<path d="M24 150V108Q97 64 170 108V150" fill="${C.wash}"/><path d="M40 150V112Q97 82 154 112V150" fill="#d6ceb6" stroke-width=".9"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${46 + i * 25} 150V${110 - Math.sin((i + .5) / 5 * Math.PI) * 16}" stroke-width=".6"/>`).join('')}`, L);
    const sock = S.frag(`<path d="M206 150V96" stroke-width="1.4"/><path class="sk" d="M206 98l26 4-1 6-25 2z" fill="#e07a3f" stroke="${C.ink}" stroke-width=".8"/>`, L);
    await S.drawIn(field, 1000, .4); await S.drawIn(hangar, 1400, .5); await S.drawIn(sock, 600);
    const sk = sock.querySelector('.sk');
    S.tick((dt, t) => sk.setAttribute('d', `M206 98l26 ${4 + Math.sin(t * .005) * 2}-1 6-25 2z`));
    // the biplane
    const bp = S.frag(`<path d="M-56 -18l6-12h6l4 10z" fill="${C.paper}"/><path d="M-60 -18c0-3 4-6 12-6h70c8 0 12 4 14 8l-2 6h-70z" fill="#c9c8a8"/>
      <path d="M-24 -14h40" stroke-width=".6"/><circle cx="-18" cy="-16" r="4.5" fill="${C.blue}" stroke="none"/><circle cx="-18" cy="-16" r="3" fill="#fff" stroke="none"/><circle cx="-18" cy="-16" r="1.6" fill="${C.red}" stroke="none"/>
      <path d="M-20 -44h56v5h-56zM-14 -18h44v4h-44z" fill="#b8b694"/><path d="M-10 -39l4 21M26 -39l-4 21M-2 -39v15M18 -39v15" stroke-width=".9"/>
      <path d="M4 -24l6 -6h6" stroke-width="1"/><path d="M0 -12l6 10M16 -12l-6 10" stroke-width="1"/><circle cx="6" cy="-3" r="4" fill="${C.ink}" stroke="none"/><circle cx="12" cy="-3" r="4" fill="${C.ink}" stroke="none"/><path d="M-56 -12l-4 10" stroke-width="1"/>
      <circle cx="37" cy="-16" r="2.4" fill="${C.ink}" stroke="none"/>`, L);
    const prop = mk('ellipse', { cx: 0, cy: 0, rx: 1.4, ry: 13, fill: C.sepia, stroke: 'none' }, L);
    let px = 300, py = 150, pr = 0;
    const place = () => { tr(bp, px, py, pr); prop.setAttribute('transform', `translate(${px},${py}) rotate(${pr}) translate(38,-16)`); };
    place();
    await S.drawIn(bp, 1800, .6);
    S.say('Reginald served in the ranks: most of the RAF worked on the ground');
    const mech = person(S, L, { x: 372, y: 150, s: 1.25, col: C.ink, fill: '#6d6a52', hat: 'flat' });
    mech.face(true);
    const spanner = S.frag(`<path d="M0 0l-7 -2" stroke="${C.muted}" stroke-width="1.6"/>`, L);
    await S.tween(3000, p => { const a = Math.sin(p * Math.PI * 8) * 30; mech.arm(-100 + a, 20); tr(spanner, 365, 133 + Math.sin(p * Math.PI * 8) * 2); }, lin);
    spanner.remove();
    mech.stand();
    await walk(S, mech, 372, 430, 1300, 150, 150, .4);
    mech.face(true); mech.arm(-160, -20);
    // the engine catches
    let spin = 0;
    S.tick((dt, t) => { spin += dt * .06 * Math.min(1, (t % 100000) / 1); prop.setAttribute('ry', (13 * Math.abs(Math.cos(spin))).toFixed(2)); });
    await S.wait(900);
    await S.tween(1800, p => { px = lerp(300, 420, p); place(); }, easeIn);
    await S.tween(2200, p => { px = lerp(420, 640, p); py = lerp(150, 60, p * p); pr = -10 * Math.min(1, p * 2); place(); }, lin);
    S.say('Dorothy was born before the first aeroplane flight in Britain…');
    await S.wait(1800);
    S.fade(night, 0, .92, 2000); S.fade(stars, 0, 1, 2600); S.fade(mech.g, 1, 0, 1200);
    S.say('…and lived to see men walk on the Moon');
    const moon = S.frag(`<circle cx="466" cy="58" r="30" fill="#f3efe2" stroke="${C.goldl}"/><circle cx="456" cy="50" r="6" fill="#e2dccb" stroke="none"/><circle cx="476" cy="68" r="4.5" fill="#e2dccb" stroke="none"/><circle cx="474" cy="44" r="3" fill="#e2dccb" stroke="none"/>
      <path d="M452 72v-12" stroke="${C.ink}" stroke-width=".8"/><path d="M452 60h7v4h-7" fill="#fff" stroke="${C.ink}" stroke-width=".5"/>`, L);
    await S.drawIn(moon, 2000, .4);
    const yr = S.text(L, 466, 112, '1969', { size: 11, col: C.goldl, cls: 'lab', anchor: 'middle', op: 0 });
    await S.write(yr, 800);
  }

  /* =====================================================================
     10. John Ridgewell: a gardener's year in St James’s Park, 1911
     ===================================================================== */
  async function petals(S) {
    const L = S.layer();
    S.say('St James’s Park, beside the palace, 1911');
    const back = S.frag(`<path d="M110 130V84h340v46" fill="${C.wash}" stroke="${C.muted}" stroke-width=".9"/><path d="M110 84h340" stroke="${C.muted}"/>${Array.from({ length: 17 }, (_, i) => `<path d="M${120 + i * 20} 92v8M${120 + i * 20} 108v8" stroke="${C.muted}" stroke-width=".8"/>`).join('')}
      <path d="M250 84v-8h60v8" stroke="${C.muted}" stroke-width=".9"/><path d="M280 76v-10" stroke="${C.muted}" stroke-width=".8"/><path d="M280 66h7l-7 3" fill="${C.red}" stroke="none"/>`, L);
    back.style.opacity = .8;
    const mem = S.frag(`<path d="M244 150h72v-8h-72zM254 142v-16h52v16" fill="#efeadc"/><path d="M270 126V78h20v48" fill="#f3efe4"/><path d="M266 78h28v-6h-28z" fill="#efeadc"/>
      <path d="M280 72v-14" stroke="${C.gold}" stroke-width="2"/><path d="M280 50c-3 2-3 6 0 8 3-2 3-6 0-8zM280 54c-8-6-14-2-16 2 6-1 11 0 16-2zM280 54c8-6 14-2 16 2-6-1-11 0-16-2z" fill="${C.goldl}" stroke="${C.gold}" stroke-width=".8"/>`, L);
    const trees = S.frag(`<path d="M48 150v-26" stroke="${C.sepia}" stroke-width="3"/><path d="M48 128c-26 2-30-30-10-34 0-14 24-18 28-4 18 0 18 30-2 36-4 4-12 4-16 2z" fill="#9db58a" stroke="${C.green}" stroke-width="1"/>
      <path d="M512 150v-28" stroke="${C.sepia}" stroke-width="3"/><path d="M512 126c-22 2-28-26-10-32 2-14 26-14 28 0 16 4 12 32-6 34-4 2-8 2-12-2z" fill="#9db58a" stroke="${C.green}" stroke-width="1"/>`, L);
    S.frag(`<rect x="0" y="150" width="${W}" height="50" fill="#d9e2c0" stroke="none"/><path d="M0 150H${W}" stroke="${C.green}" stroke-width="1.1"/>`, L);
    await S.drawIn(back, 1600, .5); await S.drawIn(mem, 1400, .5); await S.drawIn(trees, 1000, .4);
    S.say('Spring: crocuses come up through the grass');
    const R = rnd(3), crocs = [];
    for (let i = 0; i < 22; i++) {
      const x = 14 + i * 25 + R() * 10, y = 162 + R() * 28, c = ['#9b70b6', '#b48ccc', '#f3c34a', '#fff'][i % 4];
      const g = S.frag(`<path class="st" d="M0 0v-10" stroke="${C.green}" stroke-width="1.2"/><g class="fl"><path d="M0 -10c-4-2-4-8 0-11 4 3 4 9 0 11z" fill="${c}" stroke="${C.ink}" stroke-width=".5"/><path d="M0 -10c-6 0-7-6-5-9 3 2 5 5 5 9zM0 -10c6 0 7-6 5-9-3 2-5 5-5 9z" fill="${c}" stroke="${C.ink}" stroke-width=".5"/></g>`, L);
      tr(g, x, y); const fl = g.querySelector('.fl'), st = g.querySelector('.st'); fl.style.opacity = 0; st.style.opacity = 0; crocs.push({ g, fl, st, x, y, d: R() * .5 });
    }
    await S.tween(2600, p => crocs.forEach(c => { const q = clamp((p - c.d) / .5); c.st.style.opacity = q > 0 ? 1 : 0; c.st.setAttribute('transform', `scale(1,${q})`); const f = clamp((p - c.d - .35) / .25); c.fl.style.opacity = f; c.fl.setAttribute('transform', `translate(0,${-10 * (1 - q)}) scale(${f}) `); }), lin);
    await S.wait(1600);
    S.say('Summer: thousands of young plants bedded out in patterns');
    await Promise.all(crocs.map(c => S.fade(c.g, 1, 0, 700)));
    const bed = S.frag(`<ellipse cx="280" cy="176" rx="150" ry="19" fill="#8a6a46" fill-opacity=".35" stroke="${C.sepia}"/>`, L);
    await S.drawIn(bed, 900);
    const plants = [];
    for (let ring = 0; ring < 3; ring++) { const n = 30 - ring * 8; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; plants.push({ x: 280 + Math.cos(a) * (136 - ring * 40), y: 176 + Math.sin(a) * (15 - ring * 4.4), ring }); } }
    const pg = mk('g', {}, L);
    const pels = plants.map(pl => { const g = S.frag(`<circle r="3" fill="#6f9a52" stroke="${C.green}" stroke-width=".6"/><circle class="fl" r="2.6" cx="0" cy="-1.5" fill="${pl.ring === 1 ? '#fff' : '#d8362a'}" stroke="none"/>`, pg); tr(g, pl.x, pl.y, 0, 0); g.querySelector('.fl').style.opacity = 0; return g; });
    await S.tween(2200, p => pels.forEach((g, i) => tr(g, plants[i].x, plants[i].y, 0, easeOut(clamp(p * pels.length / 18 - i / 18)))), lin);
    S.say('22 June 1911: the beds blaze scarlet as the King is crowned');
    await S.tween(1600, p => pels.forEach((g, i) => g.querySelector('.fl').style.opacity = clamp(p * 2 - i / pels.length)), lin);
    const bunt = mk('path', { d: 'M0 18 Q140 44 280 24 T560 18', stroke: C.ink, 'stroke-width': .8 }, L);
    await S.drawIn(bunt, 900);
    const go = S.along(bunt), flags = mk('g', {}, L);
    for (let i = 0; i < 28; i++) { const q = go((i + .5) / 28); const f = S.frag(`<path d="M-5 0h10l-5 9z" fill="${[C.red, '#fff', C.blue][i % 3]}" stroke="${C.ink}" stroke-width=".4"/>`, flags); tr(f, q.x, q.y, q.ang); f.style.opacity = 0; }
    await S.tween(1200, p => [...flags.children].forEach((f, i) => f.style.opacity = clamp(p * 28 - i)), lin);
  }

  /* =====================================================================
     11. Radwinter: the plough team, eleven miles to the acre
     ===================================================================== */
  async function plough(S) {
    const L = S.layer();
    S.say('Radwinter, 1881: two horses, a plough and a man');
    const land = S.frag(`<path d="M0 74 C80 66 160 72 240 68 S420 54 ${W} 60" stroke="${C.green}" stroke-width="1.1"/>
      <path d="M0 76c10-8 16-8 22 0 6-9 14-9 20 0 8-8 14-8 20 0 6-9 14-9 20 0 8-8 14-8 20 0" fill="${C.green}" fill-opacity=".3" stroke="${C.green}" stroke-width=".8"/>
      <path d="M180 70v-20" stroke="${C.sepia}" stroke-width="2"/><path d="M180 54c-16 0-18-20-4-22 2-10 18-10 18 0 12 2 10 22-4 22z" fill="#9db58a" stroke="${C.green}" stroke-width=".9"/>
      <rect x="0" y="80" width="${W}" height="120" fill="#e2d6b4" stroke="none"/><path d="M0 80H${W}" stroke="${C.sepia}" stroke-width=".9"/>`, L);
    const hut = S.frag(`<path d="M452 56V40h30v16" fill="${C.wash}"/><path d="M450 40q17-10 34 0" fill="${C.sepia}" fill-opacity=".6"/><circle cx="458" cy="58" r="3.4" fill="${C.paper}"/><circle cx="476" cy="58" r="3.4" fill="${C.paper}"/><path d="M482 50l8 6" stroke-width=".9"/><path d="M462 36v-4" stroke-width="1.4"/>`, L);
    await S.drawIn(land, 1500, .5); await S.drawIn(hut, 900);
    S.text(L, 467, 26, 'the shepherd’s hut', { size: 11, col: C.muted, anchor: 'middle' });
    // a horse, facing right; legs swing as it walks
    const horse = (dx, col) => `<g transform="translate(${dx},0)"><path d="M-20 -16C-20 -25 10 -27 16 -22L23 -33C26 -36 31 -35 32 -32L34 -25C34 -23 32 -22 30 -23L23 -18C21 -12 17 -10 14 -10L-16 -10C-21 -10 -22 -13 -20 -16Z" fill="${col}" stroke="none"/><path d="M-20 -16C-26 -14 -27 -6 -24 -2" stroke="${col}" stroke-width="2.4"/><path d="M22 -31l-6 6" stroke="#e2d6b4" stroke-width=".8"/>
      <path class="lg" d="M-15 -11V0M-11 -11V0M9 -11V0M13 -11V0" stroke="${col}" stroke-width="2.6"/></g>`;
    const team = S.frag(`${horse(10, '#5b4630')}${horse(0, '#7a5c3c')}<path d="M-22 -15L-48 -6" stroke="${C.ink}" stroke-width="1"/><path d="M-44 -4L-52 2L-40 2z" fill="${C.muted}" stroke="none"/><path d="M-48 -6l-10 -12M-46 -5l-8 -13" stroke="${C.sepia}" stroke-width="1.6"/>`, L);
    const man = person(S, team, { x: -64, y: 0, s: 1.1, col: C.ink, fill: '#c7b48c', hat: 'flat' });
    man.arm(-60, -60);
    const legs = [...team.querySelectorAll('.lg')];
    const counter = S.text(L, 18, 32, 'walked: 0 miles', { size: 13, col: C.sepia });
    S.say('Up and down, furrow after furrow');
    const rows = [104, 136, 168], total = 11;
    let walked = 0;
    for (let r = 0; r < rows.length; r++) {
      const y = rows[r], dir = r % 2 ? -1 : 1, x0 = dir > 0 ? -70 : 630, x1 = dir > 0 ? 630 : -70;
      const fur = mk('path', { d: '', stroke: C.sepia, 'stroke-width': 1.8 }, L), turned = mk('g', {}, L);
      L.insertBefore(fur, team); L.insertBefore(turned, team);
      let lastMark = x0;
      await S.tween(4200, p => {
        const x = lerp(x0, x1, p), sx = x - dir * 46;
        tr(team, x, y + 4, 0, dir, 1);
        legs.forEach((l, i) => l.setAttribute('transform', `skewX(${Math.sin(x * .25 + i) * 14})`));
        man.step(x * .35, 16); man.arm(-60, -60);
        fur.setAttribute('d', `M${x0 - dir * 46} ${y + 6}L${sx} ${y + 6}`);
        if (Math.abs(sx - lastMark) > 9) { lastMark = sx; S.frag(`<path d="M${sx} ${y + 2}l${dir * 4} -3" stroke="${C.sepia}" stroke-width=".9" opacity=".7"/>`, turned); }
        counter.textContent = `walked: ${Math.min(total, Math.round(walked + p * total / rows.length))} miles`;
      }, lin);
      walked += total / rows.length;
    }
    team.remove();
    counter.textContent = 'walked: 11 miles';
    S.say('Eleven miles of walking to plough a single acre');
    // rooks rise from the furrows
    const rooks = [0, 1, 2, 3, 4, 5].map(i => ({ g: gull(S, L, 0, 0, .9), x: 80 + i * 80, y: 140 - (i % 2) * 30, i }));
    await S.tween(3200, p => rooks.forEach(r => { r.g.set(r.x + p * 120, r.y - p * (80 + r.i * 6), S.clock + r.i * 200); r.g.g.style.opacity = 1 - clamp((p - .7) / .3); }), lin);
  }

  /* =====================================================================
     12. Thaxted, 1566: fifteen generations to Hector
     ===================================================================== */
  async function greats(S) {
    const L = S.layer();
    S.say('Thaxted church: already old in 1566');
    const church = S.frag(`<path d="M0 162H${W}" stroke-width="1"/>
      <path d="M22 162V84h28v78" fill="#efe6cf"/><path d="M20 84h32M22 84v-5M30 84v-4M42 84v-4M50 84v-5" stroke-width="1"/>
      <path d="M28 79L36 12L44 79" fill="#e6dcc0"/><path d="M31 60l-3 1M41 60l3 1M32 46l-3 1M40 46l3 1M33 32l-2 1M39 32l2 1" stroke-width=".7"/><path d="M36 12v-6M33 9h6" stroke="${C.gold}" stroke-width="1.2"/>
      <path d="M32 100q4-8 8 0v12h-8z" stroke-width=".8"/>
      <path d="M50 162V112h120v50" fill="#efe6cf"/><path d="M50 112l10-10h100l10 10" fill="${C.wash}"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${64 + i * 22} 128q5-10 10 0v18h-10z" stroke-width=".8"/>`).join('')}
      <path d="M190 162v-26h52v26" fill="#efe6cf"/><path d="M186 136h60v-14h-60z" fill="#efe6cf"/><path d="M190 136l12 26M216 136l-12 26M216 136l12 26M242 136l-12 26M186 122l14 14M200 122l-14 14M226 122l14 14M240 122l-14 14" stroke="${C.sepia}" stroke-width=".9"/><path d="M184 122l32-12 32 12" fill="${C.sepia}" fill-opacity=".45" stroke="${C.sepia}"/>`, L);
    await S.drawIn(church, 2800, .6);
    S.text(L, 216, 104, 'the Guildhall', { size: 11, col: C.muted, anchor: 'middle' });
    S.say('Jacob Jarvis marries Catherine Pory, 8 September 1566');
    const path = mk('path', { d: 'M270 150 C300 120 300 70 345 66 S400 132 440 118 S490 60 534 46', stroke: C.gold, 'stroke-width': 1.2, 'stroke-dasharray': '2 4' }, L);
    await S.drawIn(path, 1500);
    const go = S.along(path), dots = [];
    const labels = { 0: ['1566', 'Jacob & Catherine', 1], 4: ['1637', 'Abraham & Maria', -1], 10: ['c.1807', 'Rebecca Jarvis', 1] };
    const count = S.text(L, 470, 190, '', { size: 14, col: C.green, anchor: 'middle' });
    for (let i = 0; i < 15; i++) {
      const q = go(i / 15), d = mk('circle', { cx: q.x, cy: q.y, r: 0, fill: i ? C.goldl : C.gold, stroke: C.gold }, L);
      dots.push(d);
      if (i === 1) S.say('Fifteen generations, one after another…');
      await S.tween(i < 2 ? 500 : 240, p => d.setAttribute('r', 4.6 * easeOut(p)), lin);
      if (labels[i]) { const [a, b, dn] = labels[i]; S.text(L, q.x, q.y + (dn > 0 ? 20 : -12), a, { size: 9.5, col: C.gold, cls: 'lab', anchor: 'middle' }); S.text(L, q.x, q.y + (dn > 0 ? 34 : -25), b, { size: 12, anchor: 'middle' }); }
      count.textContent = `generation ${i + 1}`;
    }
    const q = go(1);
    const star = S.frag(`<path d="M0 -11L3 -3.5L11 -3.5L4.5 1.5L7 9.5L0 4.5L-7 9.5L-4.5 1.5L-11 -3.5L-3 -3.5Z" fill="${C.goldl}" stroke="${C.gold}"/>`, L);
    tr(star, q.x, q.y, 0, 0);
    S.say('…down to Hector');
    await S.tween(900, p => tr(star, q.x, q.y, p * 72, easeOut(p) * 1.3), lin);
    S.text(L, q.x - 8, q.y + 28, 'Hector, 2025', { size: 13, anchor: 'middle', col: C.ink });
    count.textContent = '';
    const g = S.text(L, 300, 22, 'Jacob and Catherine: Hector’s 13-times-great-grandparents', { size: 13.5, col: C.green, anchor: 'middle', op: 0 });
    await S.write(g, 1800);
  }

  /* =====================================================================
     13. Frederick Woolmer: the milk train at 3 a.m. and the round
     ===================================================================== */
  async function churn(S) {
    const L = S.layer();
    const sky = mk('rect', { x: 0, y: 0, width: W, height: 200, fill: '#22324a', stroke: 'none' }, L);
    const stars = mk('g', {}, L); const R = rnd(9);
    for (let i = 0; i < 40; i++) mk('circle', { cx: R() * W, cy: R() * 90, r: R() * 1 + .3, fill: '#fff', stroke: 'none' }, stars);
    const sun = S.frag(`<circle r="13" fill="#f3c97a" stroke="${C.gold}"/>`, L); tr(sun, 520, 150);
    S.say('Three in the morning: the milk train comes in from the country');
    const plat = S.frag(`<rect x="0" y="128" width="300" height="72" fill="#cfc6b0" stroke="none"/><path d="M0 128H300V200" stroke="${C.goldl}" stroke-width="1.2"/>
      <path d="M10 60H290" stroke="${C.goldl}" stroke-width="1.4"/>${Array.from({ length: 28 }, (_, i) => `<path d="M${10 + i * 10} 60l5 6 5-6" stroke="${C.goldl}" stroke-width=".8"/>`).join('')}<path d="M40 60v68M150 60v68M260 60v68" stroke="${C.goldl}" stroke-width="1.4"/>
      <path d="M0 146H${W}M0 151H${W}" stroke="${C.goldl}" stroke-width="1"/>`, L);
    const lamp = S.frag(`<circle cx="150" cy="72" r="14" fill="url(#glow-${S.key})" stroke="none"/><path d="M147 66h6v6h-6z" fill="${C.goldl}" stroke="${C.gold}" stroke-width=".7"/>`, L);
    await S.drawIn(plat, 1600, .5); await S.drawIn(lamp, 400);
    const train = S.frag(`<g><path d="M-250 -38h96v34h-96z" fill="#4c4a3e" stroke="${C.goldl}" stroke-width=".8"/><path d="M-240 -30h20v12h-20zM-212 -30h20v12h-20zM-184 -30h20v12h-20z" fill="#e9dcb0" fill-opacity=".8" stroke="none"/>
      <circle cx="-236" cy="-2" r="5" fill="#222" stroke="${C.goldl}" stroke-width=".7"/><circle cx="-168" cy="-2" r="5" fill="#222" stroke="${C.goldl}" stroke-width=".7"/>
      <path d="M-148 -40h70v36h-70z" fill="#4c4a3e" stroke="${C.goldl}" stroke-width=".8"/><text x="-113" y="-18" font-size="8" fill="${C.goldl}" stroke="none" text-anchor="middle" class="lab">MILK</text>
      <circle cx="-138" cy="-2" r="5" fill="#222" stroke="${C.goldl}" stroke-width=".7"/><circle cx="-88" cy="-2" r="5" fill="#222" stroke="${C.goldl}" stroke-width=".7"/>
      <path d="M-70 -50h24v46h-24z" fill="#2b3a2c" stroke="${C.goldl}" stroke-width=".8"/><path d="M-66 -46h14v10h-14z" fill="#f3c97a" fill-opacity=".8" stroke="none"/><path d="M-46 -32h44q6 0 6 6v22h-50z" fill="#2b3a2c" stroke="${C.goldl}" stroke-width=".8"/><path d="M-18 -32v-12h7v12" fill="#2b3a2c" stroke="${C.goldl}" stroke-width=".8"/>
      <circle cx="-56" cy="-4" r="7" fill="#222" stroke="${C.goldl}" stroke-width=".8"/><circle cx="-36" cy="-4" r="7" fill="#222" stroke="${C.goldl}" stroke-width=".8"/><circle cx="-14" cy="-3" r="5" fill="#222" stroke="${C.goldl}" stroke-width=".8"/><circle cx="2" cy="-12" r="2" fill="#f3c97a" stroke="none"/></g>`, L);
    const steam = mk('g', {}, L);
    let tx = -40, ls = 0, moving = 1;
    S.tick((dt, t) => {
      if (t - ls > (moving ? 220 : 700)) { ls = t; const c = mk('circle', { cx: tx - 14.5, cy: 98, r: 4, fill: '#e8e4da', stroke: 'none' }, steam); c._b = t; }
      [...steam.children].forEach(c => { const a = (t - c._b) / 2400; if (a > 1) return c.remove(); c.setAttribute('cy', 98 - a * 50); c.setAttribute('cx', +c.getAttribute('cx') - dt * .02 * moving); c.setAttribute('r', 4 + a * 12); c.style.opacity = .85 * (1 - a); });
    });
    await S.tween(4200, p => { tx = lerp(-40, 330, p); tr(train, tx, 146); }, easeOut);
    moving = 0;
    S.say('The churns come off, and the milkmen set out');
    const ch = (x) => `<g transform="translate(${x},128)"><path d="M-6 0v-16l2-4h8l2 4v16z" fill="#c9c3b5" stroke="${C.ink}" stroke-width=".8"/><path d="M-3 -20v-3h6v3" fill="#8f8a7d" stroke="${C.ink}" stroke-width=".6"/><path d="M-6 -10h12" stroke="${C.ink}" stroke-width=".5"/></g>`;
    for (const x of [70, 86, 102]) { const c = S.frag(ch(x), L); await S.drawIn(c, 380); }
    // dawn
    S.fade(stars, 1, 0, 2600);
    S.tween(3600, p => { sky.style.opacity = 1 - p * .97; tr(sun, 520, lerp(150, 34, p)); }, ease);
    await S.tween(2400, p => { tx = lerp(330, 700, p); tr(train, tx, 146); moving = 1; }, easeIn);
    S.fade(lamp, 1, 0, 600);
    // the street
    const street = S.frag(`<rect x="318" y="86" width="242" height="96" fill="#d9c6a6" stroke="none"/><path d="M318 86h242M318 182h242" stroke="${C.sepia}"/>
      ${[0, 1, 2].map(i => { const x = 330 + i * 78; return `<path d="M${x} 182v-44h24v44" fill="${[C.green, C.red, C.blue][i]}" fill-opacity=".75" stroke="${C.ink}"/><circle cx="${x + 19}" cy="162" r="1.2" fill="${C.gold}" stroke="none"/><path d="M${x + 32} 104h32v26h-32zM${x + 48} 104v26M${x + 32} 117h32" fill="#f1ead9" stroke="${C.ink}" stroke-width=".8"/><path d="M${x - 2} 182h28v4h-28z" fill="#cfc6b0"/>`; }).join('')}
      <path d="M0 192H${W}" stroke-width="1"/>`, L);
    await S.drawIn(street, 1600, .5);
    const jug = S.frag(`<path d="M-5 0v-10q0-3 3-3h4q4 0 4 3v10z" fill="#e8d7b0" stroke="${C.ink}" stroke-width=".8"/><path d="M5 -9q4 1 2 6" stroke-width=".8"/><rect class="milk" x="-4" y="0" width="8" height="0" fill="#fff" stroke="none"/>`, L);
    tr(jug, 434, 182);
    await S.drawIn(jug, 500);
    S.say('A churn on the handcart, and each customer’s own jug');
    const cart = S.frag(`<path d="M-22 -14h32v-6h-32z" fill="${C.sepia}" stroke="${C.ink}" stroke-width=".8"/><path d="M10 -16l12 -6" stroke="${C.sepia}" stroke-width="2"/><circle cx="-8" cy="-6" r="7" fill="none" stroke="${C.ink}" stroke-width="1.2"/><path class="sp" d="M-15 -6h14M-8 -13v14" stroke-width=".6"/>${ch(-6).replace('translate(-6,128)', 'translate(-6,-20)')}`, L);
    const man = person(S, L, { x: 0, y: 192, s: 1.2, col: C.ink, fill: '#f1ead9', hat: 'cap' });
    const sp = cart.querySelector('.sp');
    await S.tween(3800, p => { const x = lerp(-60, 396, p); tr(cart, x, 192); sp.setAttribute('transform', `rotate(${x * 6} -8 -6)`); man.move(x + 30, 192); man.step(x * .32); man.arm(-70, -70); }, easeOut);
    man.stand();
    await walk(S, man, 426, 446, 600, 192);
    man.face(true); man.arm(-100, 10);
    const ladle = S.frag(`<path d="M0 0l10-12" stroke="${C.muted}" stroke-width="1.4"/><path d="M-3 0a3 3 0 0 0 6 0z" fill="${C.muted}" stroke="none"/>`, L);
    tr(ladle, 438, 160);
    S.frag(`<path d="M437 162V171" stroke="${C.muted}" stroke-width="3.2"/>`, L); const stream = mk('path', { d: 'M437 162V171', stroke: '#fff', 'stroke-width': 2 }, L); stream.previousSibling.style.transition = 'none';
    const milk = jug.querySelector('.milk');
    await S.tween(1600, p => { milk.setAttribute('y', -9 * p); milk.setAttribute('height', 9 * p); stream.style.opacity = p < .9 ? 1 : 0; }, lin);
    S.say('Three rounds a day, seven days a week');
  }

  /* =====================================================================
     14. Percy: a holiday watercolour, then a dash for the train
     ===================================================================== */
  async function paint(S) {
    let L = S.layer();
    const id = S.key;
    S.say('Every holiday, out came Percy’s watercolours');
    mk('clipPath', { id: 'win-' + id }, S.defs).appendChild(mk('rect', { x: 30, y: 20, width: 250, height: 150, rx: 6 }));
    const view = mk('g', { 'clip-path': `url(#win-${id})` }, L);
    S.frag(`<rect x="30" y="20" width="250" height="150" fill="#e4ecee" stroke="none"/><path d="M30 112 C80 90 130 104 180 92 S250 86 280 98 V170 H30Z" fill="#c9d6b0" stroke="none"/><path d="M30 128 C90 116 160 126 280 118 V170 H30Z" fill="#b5c79a" stroke="none"/><path d="M60 128v-14M53 116h14" stroke="${C.sepia}" stroke-width="1.6"/><path d="M110 124v-10" stroke="${C.sepia}" stroke-width="1.6"/><circle cx="110" cy="108" r="8" fill="#8fae7a" stroke="${C.green}" stroke-width=".8"/>`, view);
    S.frag(`<path d="M30 156H280" stroke="${C.ink}" stroke-width="1"/>${Array.from({ length: 26 }, (_, i) => `<path d="M${34 + i * 10} 154v4" stroke="${C.sepia}" stroke-width=".8"/>`).join('')}<path d="M226 156v-6h54v6" fill="#cfc6b0" stroke="${C.ink}" stroke-width=".8"/><path d="M236 150v-18h26v18" fill="#efe6d0" stroke="${C.ink}" stroke-width=".8"/><path d="M232 132l17 -9l17 9z" fill="#8a3a2a" stroke="${C.ink}" stroke-width=".8"/><path d="M246 150v-10h6v10" fill="${C.blue}" stroke="none"/>`, view);
    const frame = S.frag(`<rect x="30" y="20" width="250" height="150" rx="6" stroke="${C.gold}" stroke-width="2"/>`, L);
    await S.drawIn(frame, 1000, .4);
    // the sketchbook, and the painting on it
    const pad = mk('g', {}, L);
    const book = S.frag(`<rect x="312" y="30" width="226" height="148" fill="#fbf8f1" stroke="${C.muted}"/>${Array.from({ length: 14 }, (_, i) => `<circle cx="${320 + i * 16}" cy="30" r="3" fill="none" stroke="${C.muted}" stroke-width=".8"/>`).join('')}`, pad);
    await S.drawIn(book, 900, .3);
    const wc = `url(#wc-${id})`;
    mk('clipPath', { id: 'pg-' + id }, S.defs).appendChild(mk('rect', { x: 318, y: 38, width: 214, height: 134 }));
    const art = mk('g', { 'clip-path': `url(#pg-${id})` }, pad);
    const washes = [
      `<rect x="318" y="38" width="214" height="80" fill="#9cc0d4" fill-opacity=".55" stroke="none" filter="${wc}"/>`,
      `<path d="M318 118 C360 98 410 110 450 100 S510 94 532 104 V172 H318Z" fill="#8fb07a" fill-opacity=".65" stroke="none" filter="${wc}"/>`,
      `<path d="M318 140 C380 128 450 136 532 128 V172 H318Z" fill="#6f9a5a" fill-opacity=".6" stroke="none" filter="${wc}"/>`,
      `<path d="M470 128v-22" stroke="#6b4a2a" stroke-width="3" filter="${wc}"/><circle cx="470" cy="96" r="16" fill="#4f7a44" fill-opacity=".7" stroke="none" filter="${wc}"/>`,
      `<path d="M340 118v-12M334 108h12" stroke="#6b4a2a" stroke-width="1.6" filter="${wc}"/>`,
    ];
    const brushG = S.frag(`<path d="M0 0l22 -40" stroke="${C.sepia}" stroke-width="2.4"/><path d="M0 0l3 -6" stroke="${C.ink}" stroke-width="3.5"/>`, L);
    const stroke = async (m, ms) => {
      const w = S.frag(m, art); w.style.opacity = 0;
      const bb = w.getBBox();
      await S.tween(ms, p => { w.style.opacity = easeOut(p); tr(brushG, bb.x + bb.width * (p * 3 % 1), bb.y + bb.height * (.3 + .4 * p)); }, lin);
    };
    for (let i = 0; i < 4; i++) await stroke(washes[i], 1300);
    // the train appears in the distance
    const train = S.frag(`<g><rect x="-150" y="138" width="40" height="14" fill="#8a3a2a" stroke="${C.ink}" stroke-width=".8"/><rect x="-104" y="138" width="40" height="14" fill="#8a3a2a" stroke="${C.ink}" stroke-width=".8"/>${[-146, -136, -126, -100, -90, -80].map(x => `<rect x="${x}" y="141" width="7" height="5" fill="#e9dcb0" stroke="none"/>`).join('')}<path d="M-58 152v-13h28v-8h10v8h16v13z" fill="#3e3c34" stroke="${C.ink}" stroke-width=".8"/><path d="M-10 139v-9h5v9" fill="#3e3c34" stroke="${C.ink}" stroke-width=".8"/>${[-140, -118, -94, -72, -48, -34, -14].map(x => `<circle cx="${x}" cy="153" r="3" fill="${C.ink}" stroke="none"/>`).join('')}</g>`, view);
    let tx = -10, puffT = 0;
    const puffs = [];
    S.tick(dt => {
      puffT += dt;
      if (puffT > 260) { puffT = 0; const c = mk('circle', { cx: tx - 7, cy: 128, r: 3, fill: '#f4f1ea', 'fill-opacity': .9, stroke: '#cfc8b8', 'stroke-width': .6 }, view); c._a = 0; puffs.push(c); }
      for (let i = puffs.length - 1; i >= 0; i--) { const c = puffs[i]; c._a += dt / 1800; c.setAttribute('cy', 128 - c._a * 40); c.setAttribute('r', 3 + c._a * 9); c.setAttribute('fill-opacity', Math.max(0, .9 - c._a)); if (c._a >= 1) { c.remove(); puffs.splice(i, 1); } }
    });
    S.say('Then, far off: a whistle');
    const toot = S.text(L, 70, 112, 'toot toot!', { size: 11, col: C.sepia, op: 0 });
    S.fade(toot, 0, 1, 300).then(() => S.wait(1200)).then(() => S.fade(toot, 1, 0, 400));
    const run = S.tween(4400, p => { tx = lerp(-10, 236, p); tr(train, tx, 0); }, easeOut);
    // one last hurried dab, initials, done
    await stroke(washes[4], 500);
    const sig = S.text(pad, 520, 168, 'P.H.', { size: 11, col: C.sepia, anchor: 'end', op: 0 });
    await S.tween(260, p => tr(brushG, lerp(470, 520, p), 164), ease);
    await S.write(sig, 350);
    await run;
    // quick! the painting shrinks into the bag
    S.say('Quick! Into the bag with it');
    const bag = S.frag(`<path d="M392 186 L398 146 Q425 136 452 146 L458 186 Z" fill="#8a5a3a" stroke="${C.ink}" stroke-width="1.2"/><path d="M398 158 Q425 152 452 158 M396 172 Q425 166 454 172" stroke="#c9a06a" stroke-width="1.2"/><path d="M410 146 Q425 120 440 146" stroke="${C.ink}" stroke-width="2.2"/>`, L);
    const mouth = S.frag(`<path d="M398 146 Q425 156 452 146" stroke="${C.ink}" stroke-width="1.2" fill="#3a2a1e"/>`, L);
    bag.style.opacity = 0; mouth.style.opacity = 0;
    S.fade(bag, 0, 1, 250); S.fade(mouth, 0, 1, 250);
    const cx = 425, cy = 104;
    await S.tween(900, p => { const s = lerp(1, .06, p); pad.setAttribute('transform', `translate(${lerp(cx, 425, p)} ${lerp(cy, 146, p)}) rotate(${p * 200}) scale(${s}) translate(${-cx} ${-cy})`); }, easeIn);
    pad.remove();
    await S.tween(450, p => tr(brushG, lerp(520, 430, p), lerp(164, 150, p) - Math.sin(p * Math.PI) * 40, p * 260), lin);
    brushG.remove();
    const snap = S.text(L, 462, 140, 'snap!', { size: 11, col: C.sepia });
    await S.tween(160, p => mouth.setAttribute('transform', `translate(0 ${-4 * p})`));
    await S.wait(700); snap.remove();
    await S.fade(L, 1, 0, 600); L.remove(); S.tickers = [];

    // ---- the dash for the train
    L = S.layer();
    S.say('And then the whole family ran for it');
    const scene = S.frag(`<path d="M0 162H${W}" stroke="${C.ink}" stroke-width="1"/><rect x="0" y="163" width="${W}" height="37" fill="#e7dcc3" stroke="none"/><path d="M0 166H${W}" stroke="${C.goldl}" stroke-width="2.4" stroke-dasharray="10 6"/>
      <path d="M20 62H210" stroke="${C.ink}" stroke-width="1.2"/><path d="M14 62l10 -10h182l10 10" fill="#8a3a2a" fill-opacity=".85" stroke="${C.ink}" stroke-width="1"/>${[0, 1, 2, 3].map(i => `<path d="M${36 + i * 56} 62v100" stroke="${C.ink}" stroke-width="1.4"/>`).join('')}
      <circle cx="120" cy="80" r="9" fill="#fbf8f1" stroke="${C.ink}" stroke-width="1"/><path d="M120 80V74M120 80l4 2" stroke="${C.ink}" stroke-width="1"/><path d="M120 62v9" stroke="${C.ink}" stroke-width=".8"/>`, L);
    await S.drawIn(scene, 1100, .4);
    // the train waits at the platform, steam up
    const T2 = S.frag(`<g>
      ${[0, 1].map(c => `<rect x="${150 + c * 118}" y="112" width="112" height="40" rx="3" fill="#8a3a2a" stroke="${C.ink}" stroke-width="1"/><path d="M${150 + c * 118} 112h112" stroke="#6b2a1e" stroke-width="3"/>${[0, 1, 2, 3, 4].map(w => `<rect x="${158 + c * 118 + w * 21}" y="119" width="13" height="12" fill="#e9dcb0" stroke="${C.ink}" stroke-width=".6"/>`).join('')}`).join('')}
      <path d="M392 152v-26h70v26z" fill="#3e3c34" stroke="${C.ink}"/><path d="M462 152v-34h30v34z" fill="#3e3c34" stroke="${C.ink}"/><path d="M466 118v-6h22v6" fill="#2b2a26" stroke="${C.ink}"/><rect x="470" y="124" width="14" height="10" fill="#e9dcb0" stroke="${C.ink}" stroke-width=".6"/>
      <path d="M408 126v-16h10v16" fill="#2b2a26" stroke="${C.ink}"/><path d="M436 126v-8a6 6 0 0 1 12 0v8" fill="${C.gold}" stroke="${C.ink}" stroke-width=".8"/><path d="M380 152h8l-4 6z" fill="${C.ink}"/>
      ${[164, 200, 236, 282, 318, 354, 404, 430, 470, 486].map(x => `<circle cx="${x}" cy="156" r="${x > 460 ? 7 : 5}" fill="${C.ink}" stroke="${C.ink}"/>`).join('')}
    </g>`, L);
    // the carriage door the family climbs into
    const door = S.frag(`<rect x="0" y="0" width="16" height="34" fill="#a04a36" stroke="${C.ink}" stroke-width="1"/><rect x="3" y="4" width="10" height="10" fill="#e9dcb0" stroke="${C.ink}" stroke-width=".6"/>`, L);
    const DX = 244; let doorA = 1;
    const setDoor = a => { doorA = a; door.setAttribute('transform', `translate(${DX} 116) scale(${lerp(1, -.25, a)} 1)`); };
    setDoor(0);
    await S.fade(T2, 0, 1, 500);
    let tX = 0, ph = 0;
    const steam = [];
    S.tick(dt => {
      ph += dt;
      if (ph > 300) { ph = 0; const c = mk('circle', { cx: 413 + tX, cy: 108, r: 4, fill: '#f4f1ea', 'fill-opacity': .9, stroke: '#cfc8b8', 'stroke-width': .6 }, L); c._a = 0; steam.push(c); }
      for (let i = steam.length - 1; i >= 0; i--) { const c = steam[i]; c._a += dt / 2000; c.setAttribute('cy', 108 - c._a * 60); c.setAttribute('cx', +c.getAttribute('cx') - dt * .012); c.setAttribute('r', 4 + c._a * 14); c.setAttribute('fill-opacity', Math.max(0, .9 - c._a)); if (c._a >= 1) { c.remove(); steam.splice(i, 1); } }
    });
    // the guard
    const guard = person(S, L, { x: 520, y: 192, s: 1.45, col: C.ink, fill: '#2f3b4f', hat: 'cap' });
    guard.face(true);
    const flag = S.frag(`<path d="M0 0v-14" stroke="${C.sepia}" stroke-width="1"/><path d="M0 -14h9v6h-9z" fill="#4f8a4a" stroke="${C.ink}" stroke-width=".6"/>`, L);
    tr(flag, 512, 170); flag.style.opacity = 0;
    // the family: Percy with the bag, Nancie holding her hat, and the three girls
    const fam = [
      { p: person(S, L, { x: -30, y: 194, s: 1.55, col: C.ink, fill: '#4a4a52', hat: 'boater' }), lag: 0 },
      { p: person(S, L, { x: -60, y: 194, s: 1.45, col: C.ink, fill: '#b85d6a', dress: true, hat: 'cloche' }), lag: 320 },
      { p: person(S, L, { x: -84, y: 194, s: 1.05, col: C.ink, fill: '#e3b04a', dress: true }), lag: 520 },
      { p: person(S, L, { x: -104, y: 194, s: 1, col: C.ink, fill: '#7aa2c4', dress: true }), lag: 700 },
      { p: person(S, L, { x: -122, y: 194, s: .9, col: C.ink, fill: '#c9a6d8', dress: true }), lag: 880 },
    ];
    const carry = S.frag(`<path d="M-7 0 L-6 -9 Q0 -11 6 -9 L7 0 Z" fill="#8a5a3a" stroke="${C.ink}" stroke-width=".9"/><path d="M-3 -9 Q0 -14 3 -9" stroke="${C.ink}" stroke-width="1"/>`, L);
    const peep = S.text(L, 506, 148, 'peep!', { size: 11, col: C.sepia, op: 0 });
    S.fade(peep, 0, 1, 200).then(() => S.wait(700)).then(() => S.fade(peep, 1, 0, 300));
    const doorOpen = S.tween(400, p => setDoor(p));
    // they run along the platform
    await S.tween(3600, q => {
      fam.forEach((f, i) => {
        const t = clamp((q * 3600 - f.lag) / 2900);
        const x = lerp(-30 - i * 24, DX + 8 - i * 2, easeOut(t));
        f.p.move(x, 194); f.p.step(q * 3600 / 55 + i, t < .98 ? 30 : 0);
      });
      const pp = fam[0].p; tr(carry, pp.x + 7, 190 - Math.abs(Math.sin(q * 60)) * 1.5);
    }, lin);
    await doorOpen;
    S.say('All aboard!');
    // one by one they hop up into the carriage
    for (const [i, f] of fam.entries()) {
      const x0 = f.p.x;
      await S.tween(380, p => { f.p.move(lerp(x0, DX + 8, p), 194 - Math.sin(p * Math.PI) * 18 - p * 10); if (i === 0) tr(carry, f.p.x + 7, f.p.y - 4); f.p.g.style.opacity = 1 - clamp((p - .6) / .4); }, ease);
      if (i === 0) carry.remove();
      f.p.g.remove();
    }
    const slam = S.text(L, DX + 20, 108, 'slam!', { size: 11, col: C.sepia });
    await S.tween(220, p => setDoor(1 - p), easeIn);
    await S.wait(400); slam.remove();
    // the guard waves them off; Percy's painting waves from the window
    flag.style.opacity = 1;
    const peep2 = S.text(L, 506, 148, 'peeeep!', { size: 11, col: C.sepia });
    S.tick((dt, t) => tr(flag, 512, 170, Math.sin(t / 120) * 18));
    const wave = S.frag(`<rect x="-5" y="-4" width="10" height="7" fill="#9cc0d4" stroke="${C.ink}" stroke-width=".6"/><path d="M-5 1 Q0 -1 5 0" stroke="#6f9a5a" stroke-width="1.6"/>`, L);
    S.tick((dt, t) => tr(wave, 221 + tX, 110 + Math.sin(t / 140) * 2, Math.sin(t / 110) * 22));
    await S.wait(700); peep2.remove();
    S.say('Just in time, every time');
    // and away
    await S.tween(4200, p => { tX = 600 * easeIn(p); tr(T2, tX, 0); door.setAttribute('transform', `translate(${DX + tX} 116)`); }, lin);
    await S.wait(800);
  }

  /* =====================================================================
     15. Joseph Hunt: the Post Office, and telegrams by tube
     ===================================================================== */
  async function tube(S) {
    const L = S.layer();
    S.say('G.P.O. North, St Martin’s-le-Grand, beside St Paul’s');
    const town = S.frag(`<path d="M0 96H${W}" stroke-width="1.2"/>
      <path d="M62 96V66h56v30" fill="#efeadc"/><path d="M70 66V56h40v10" fill="#efeadc"/><path d="M70 56a20 20 0 0 1 40 0" fill="${C.wash}"/><path d="M86 36h8v-8h-8zM90 28v-8M87 23h6" stroke-width="1"/>${[0, 1, 2, 3].map(i => `<path d="M${70 + i * 12} 70v20" stroke-width=".7"/>`).join('')}
      <path d="M150 96V42h170v54" fill="#f3efe4"/>${[0, 1, 2].map(r => Array.from({ length: 10 }, (_, c) => `<path d="M${158 + c * 16} ${50 + r * 14}h8v8h-8z" stroke-width=".6"/>`).join('')).join('')}<path d="M146 42h178" stroke-width="1.4"/>
      <path d="M340 96V58h70v38" fill="#efeadc"/>${Array.from({ length: 4 }, (_, c) => `<path d="M${348 + c * 16} 66v22" stroke-width=".8"/>`).join('')}
      <path d="M458 96V52h72v44" fill="#f3efe4"/>${[0, 1].map(r => Array.from({ length: 4 }, (_, c) => `<path d="M${466 + c * 16} ${62 + r * 16}h8v8h-8z" stroke-width=".6"/>`).join('')).join('')}`, L);
    await S.drawIn(town, 2400, .6);
    S.text(L, 235, 36, 'G.P.O.', { size: 10, cls: 'lab', col: C.gold, anchor: 'middle' });
    // under the streets
    const R = rnd(2);
    const soil = S.frag(`<rect x="0" y="97" width="${W}" height="103" fill="#d8c8a6" fill-opacity=".5" stroke="none"/>${Array.from({ length: 70 }, () => { const x = R() * W, y = 104 + R() * 92; return `<path d="M${x} ${y}l4 -3" stroke="${C.sepia}" stroke-width=".6" opacity=".5"/>`; }).join('')}`, L);
    await S.fade(soil, 0, 1, 800);
    const d = 'M235 96 V140 C235 168 270 172 320 166 S420 150 470 172 C500 184 494 130 494 96';
    const pipeO = mk('path', { d, stroke: C.muted, 'stroke-width': 10 }, L), pipeI = mk('path', { d, stroke: '#efe9dc', 'stroke-width': 6.5 }, L);
    S.say('Telegrams shot under the streets by air');
    await S.drawIn(pipeO, 1200); pipeI.style.opacity = 1;
    const go = S.along(pipeI);
    const cap = S.frag(`<rect x="-8" y="-3" width="16" height="6" rx="3" fill="${C.green}" stroke="none"/>`, L);
    const trail = mk('g', {}, L);
    for (let k = 0; k < 3; k++) {
      await S.tween(1500, p => { const q = go(k % 2 ? 1 - p : p); tr(cap, q.x, q.y, q.ang); if (Math.random() < .5) { const s = mk('circle', { cx: q.x, cy: q.y, r: 1.4, fill: '#fff', stroke: 'none' }, trail); S.fade(s, .9, 0, 500).then(() => s.remove()); } }, ease);
      const end = go(k % 2 ? 0 : 1), pop = S.frag(`<path d="M-6 -4l-4 -4M0 -6v-6M6 -4l4 -4" stroke="${C.gold}" stroke-width="1.2"/>`, L);
      tr(pop, end.x, end.y - 6); S.fade(pop, 1, 0, 600).then(() => pop.remove());
      await S.wait(300);
    }
    S.say('Post a letter in the morning, and have the answer by teatime');
    const clock = S.frag(`<circle cx="530" cy="24" r="16" fill="#fbf8f1" stroke="${C.gold}" stroke-width="1.6"/>${Array.from({ length: 12 }, (_, i) => `<path d="M530 10v2.5" stroke-width=".8" transform="rotate(${i * 30} 530 24)"/>`).join('')}`, L);
    await S.drawIn(clock, 600);
    const hh = mk('path', { d: 'M530 24V15', stroke: C.ink, 'stroke-width': 2 }, L), mh = mk('path', { d: 'M530 24V11', stroke: C.ink, 'stroke-width': 1 }, L);
    const arc = mk('path', { d: 'M235 40 Q370 -20 494 48', stroke: C.gold, 'stroke-width': .8, 'stroke-dasharray': '2 4' }, L);
    const ga = S.along(arc);
    const env = S.frag(`<path d="M-7 -5h14v10h-14z" fill="#fff" stroke-width=".8"/><path d="M-7 -5l7 5 7-5" stroke-width=".7"/>`, L);
    const delivered = S.text(L, 410, 190, '', { size: 12, col: C.sepia, anchor: 'middle' });
    await S.tween(5200, p => {
      const h = lerp(9, 16, p); hh.setAttribute('transform', `rotate(${h * 30} 530 24)`); mh.setAttribute('transform', `rotate(${h * 360} 530 24)`);
      const leg = p < .5 ? p * 2 : 2 - p * 2, q = ga(leg); tr(env, q.x, q.y, 0, 1);
      delivered.textContent = `delivery ${Math.min(12, 1 + Math.floor(p * 12))} of 12`;
    }, lin);
    S.text(L, 530, 54, 'tea!', { size: 11, col: C.gold, anchor: 'middle' });
  }

  /* =====================================================================
     16. Thomas Hancock Lake: eight men cutting, a thousand women sewing
     ===================================================================== */
  async function counter(S) {
    const L = S.layer();
    S.say('Great Torrington, 1851: eight men cutting leather in Well Street');
    const hide = S.frag(`<path d="M30 52 C60 30 150 26 200 40 C236 50 248 90 236 130 C226 168 170 186 110 178 C60 172 24 150 22 110 C20 86 18 64 30 52Z" fill="#c69a68" fill-opacity=".8" stroke="${C.sepia}"/>`, L);
    await S.drawIn(hide, 1200);
    const gloveD = 'M104 164 L100 112 L84 82 Q80 74 87 72 Q92 71 95 78 L104 98 L102 56 Q102 48 109 48 Q116 48 116 56 L118 92 L122 50 Q123 42 130 43 Q137 44 136 52 L133 94 L140 58 Q142 50 149 52 Q155 54 153 62 L146 100 L153 74 Q156 67 162 70 Q167 73 164 80 L154 122 Q150 150 146 164 Z';
    const outline = mk('path', { d: gloveD, stroke: '#fff', 'stroke-width': 1.3, 'stroke-dasharray': '3 3' }, L);
    await S.drawIn(outline, 1200);
    const cut = mk('path', { d: gloveD, stroke: C.ink, 'stroke-width': 1.3 }, L);
    const len = cut.getTotalLength(); cut.style.strokeDasharray = len; cut.style.strokeDashoffset = len;
    const sc = S.frag(`<g class="a"><path d="M0 0l16 -3" stroke="${C.muted}" stroke-width="2"/><circle cx="-5" cy="2" r="3" stroke="${C.ink}" stroke-width="1.2"/></g><g class="b"><path d="M0 0l16 3" stroke="${C.muted}" stroke-width="2"/><circle cx="-5" cy="-2" r="3" stroke="${C.ink}" stroke-width="1.2"/></g>`, L);
    const go = S.along(cut), a = sc.querySelector('.a'), b = sc.querySelector('.b');
    await S.tween(3600, p => { cut.style.strokeDashoffset = len * (1 - p); const q = go(p); tr(sc, q.x, q.y, q.ang + 180); const o = Math.abs(Math.sin(p * 80)) * 12; a.setAttribute('transform', `rotate(${-o})`); b.setAttribute('transform', `rotate(${o})`); }, lin);
    S.fade(sc, 1, 0, 300); outline.remove();
    const piece = S.frag(`<path d="${gloveD}" fill="#d9b088" stroke="${C.ink}" stroke-width="1.2"/>`, L);
    cut.remove();
    S.say('Bundles sent out to women sewing at home');
    const stitch = mk('path', { d: gloveD, stroke: C.paper, 'stroke-width': 1, 'stroke-dasharray': '2 2.5', transform: 'translate(0,0)' }, piece);
    await S.drawIn(stitch, 1600);
    // the valley of cottages
    const hill = S.frag(`<path d="M260 200 C290 120 340 70 400 58 S500 90 ${W} 120 V200Z" fill="#dfe0c4" stroke="none"/><path d="M260 200 C290 120 340 70 400 58 S500 90 ${W} 120" stroke="${C.green}" stroke-width="1.1"/>
      <path d="M392 58V30M386 42h12M388 58V44h8v14" stroke-width="1"/><path d="M392 30l-4 12h8z" fill="${C.wash}" stroke-width=".9"/>`, L);
    await S.drawIn(hill, 1200, .4);
    const R = rnd(21), wins = [];
    for (let i = 0; i < 20; i++) {
      const x = 290 + R() * 250, y = 100 + R() * 88;
      if (y < 200 - (x - 260) * .9 - 20 && x < 340) continue;
      const g = S.frag(`<path d="M-7 0v-9h14v9z" fill="#f1ead9" stroke="${C.ink}" stroke-width=".7"/><path d="M-9 -9l9 -7 9 7z" fill="${C.sepia}" fill-opacity=".6" stroke="${C.ink}" stroke-width=".7"/><rect class="w" x="-3" y="-7" width="5" height="4" fill="#8f8a7d" stroke="none"/>`, L);
      tr(g, x, y); g.style.opacity = 0; wins.push(g);
    }
    await S.tween(1000, p => wins.forEach((g, i) => g.style.opacity = clamp(p * wins.length - i)), lin);
    S.say('A thousand women, stitching gloves at their windows');
    const tally = S.text(L, 410, 20, '0 women sewing', { size: 13, col: C.green, anchor: 'middle' });
    const per = 1000 / wins.length;
    for (let i = 0; i < wins.length; i++) {
      const w = wins[i].querySelector('.w'), halo = mk('circle', { r: 7, fill: `url(#glow-${S.key})`, stroke: 'none' }, L);
      const bb = wins[i].getCTM ? null : null;
      halo.setAttribute('transform', wins[i].getAttribute('transform') + ' translate(-0.5,-5)');
      w.setAttribute('fill', C.goldl);
      tally.textContent = `${Math.round((i + 1) * per).toLocaleString()} women sewing`;
      await S.wait(170);
    }
    tally.textContent = '1,000 women sewing';
  }

  /* =====================================================================
     17. Fred Hudson: the schoolmaster and the Singer that rang like a bell
     ===================================================================== */
  async function bell(S) {
    const L = S.layer();
    S.say('A pupil teacher at fourteen, teaching the little ones');
    const board = S.frag(`<path d="M50 120l-14 66M186 120l14 66M118 120v66" stroke="${C.sepia}" stroke-width="2"/><rect x="26" y="22" width="184" height="100" fill="#2f3a33" stroke="${C.sepia}" stroke-width="4"/><path d="M30 126h176" stroke="${C.sepia}" stroke-width="3"/>`, L);
    await S.drawIn(board, 1200, .4);
    const chalk = { stroke: '#f1eee6', 'stroke-width': 2 };
    const writing = S.frag(`<path d="M52 66 c-8 -8 -18 4 -10 10 c6 4 10 -2 10 -10 v12 c2 2 4 1 6 -1"/><path d="M68 46 v30 c2 -10 16 -12 14 -2 c-1 6 -10 6 -14 2"/><path d="M104 62 c-6 -6 -16 0 -12 9 c3 6 10 6 14 1"/>
      <path d="M124 60l4 -4v24"/><path d="M138 68h12M144 62v12"/><path d="M158 60l4 -4v24"/><path d="M170 65h12M170 71h12"/><path d="M188 60c4 -6 12 -4 10 4c-2 6 -10 10 -12 14h14"/><path d="M50 98 h120" stroke-dasharray="1 4"/>`, L, chalk);
    await S.drawIn(writing, 2600, .85);
    const t = person(S, L, { x: 230, y: 186, s: 1.5, col: C.ink, fill: '#3e4a5a', hat: null });
    t.face(true); t.arm(-120, 10);
    await S.fade(t.g, 0, 1, 500);
    await S.wait(900);
    S.say('1921: a headmaster now, off to Skegness by motor car');
    const road = S.frag(`<path d="M0 190H${W}" stroke-width="1.2"/><path d="M262 194h40M340 194h40M418 194h40M496 194h40" stroke="${C.muted}" stroke-width="1"/>
      <path d="M520 190V128" stroke="${C.sepia}" stroke-width="2"/><path d="M482 132h62l8 7-8 7h-62z" fill="${C.paper}" stroke="${C.ink}"/>`, L);
    await S.drawIn(road, 1000, .4);
    S.text(L, 513, 143, 'SKEGNESS', { size: 7.5, cls: 'lab', anchor: 'middle' });
    S.fade(t.g, 1, 0, 400);
    const car = S.frag(`<path d="M-44 -14h16l6 -10h30l10 -6h20q8 0 8 8v8h4v8h-94z" fill="#3d5a4a" stroke="${C.ink}" stroke-width=".9"/>
      <path d="M44 -22h6v14h-6z" fill="#d6d2c4" stroke="${C.ink}" stroke-width=".7"/><path d="M45 -20h4M45 -17h4M45 -14h4M45 -11h4" stroke="${C.ink}" stroke-width=".4"/>
      <path d="M8 -30l-4 -12" stroke="${C.ink}" stroke-width="1.4"/><path d="M-30 -24q-8 -10 2 -12q6 0 8 12" fill="${C.sepia}" stroke="${C.ink}" stroke-width=".8"/>
      <g class="wa"><circle cx="-26" cy="-4" r="10" fill="#fbf8f1" stroke="${C.ink}" stroke-width="2"/>${Array.from({ length: 8 }, (_, i) => `<path d="M-26 -4l0 -9" stroke-width=".6" transform="rotate(${i * 45} -26 -4)"/>`).join('')}</g>
      <g class="wb"><circle cx="30" cy="-4" r="10" fill="#fbf8f1" stroke="${C.ink}" stroke-width="2"/>${Array.from({ length: 8 }, (_, i) => `<path d="M30 -4l0 -9" stroke-width=".6" transform="rotate(${i * 45} 30 -4)"/>`).join('')}</g>`, L);
    const driver = person(S, car, { x: -6, y: -14, s: 1.15, col: C.ink, fill: '#5a4630', hat: 'flat' });
    driver.arm(-70, -70);
    const wa = car.querySelector('.wa'), wb = car.querySelector('.wb');
    const rings = mk('g', {}, L);
    let cx = -80, lastRing = 0;
    S.say('in an old Singer whose engine rang like a bell');
    await S.tween(8000, p => {
      cx = lerp(-80, 640, p);
      const bob = Math.sin(cx * .3) * .6;
      tr(car, cx, 190 + bob, 0, 1.3);
      wa.setAttribute('transform', `rotate(${cx * 4} -26 -4)`); wb.setAttribute('transform', `rotate(${cx * 4} 30 -4)`);
      if (S.clock - lastRing > 650 && cx > 20 && cx < 500) {
        lastRing = S.clock;
        const g = S.frag(`<path d="M0 -8a8 8 0 0 1 0 16M5 -13a14 14 0 0 1 0 26" stroke="${C.gold}" stroke-width="1.2"/><text x="10" y="-14" font-size="11" fill="${C.gold}" stroke="none">ding</text>`, rings);
        tr(g, cx + 66, 166); g._b = S.clock;
      }
      [...rings.children].forEach(g => { const a = (S.clock - g._b) / 900; if (a > 1) return g.remove(); g.style.opacity = 1 - a; tr(g, +g.getAttribute('transform').match(/translate\(([-\d.]+)/)[1], 166 - a * 10, 0, 1 + a * .4); });
    }, lin);
    S.say('Still remembered in Bottesford as the much-loved Sunday school teacher');
  }

  /* =====================================================================
     18. Jim and Clare: two families down the same wires
     ===================================================================== */
  async function wires(S) {
    const L = S.layer();
    S.say('1871: John Stubbs, a telegraph boy in Stafford');
    const a = mk('path', { d: 'M18 52 C90 48 130 70 180 64 S260 86 300 104', stroke: C.blue, 'stroke-width': 2 }, L);
    const b = mk('path', { d: 'M18 156 C90 160 130 140 180 146 S260 124 300 112', stroke: C.green, 'stroke-width': 2 }, L);
    const la = S.text(L, 18, 40, 'John Stubbs · Stafford, 1871', { size: 12.5, col: C.blue, op: 0 });
    const lb = S.text(L, 18, 178, 'Joseph Hunt · London, 1881', { size: 12.5, col: C.green, op: 0 });
    const pole = S.frag(`<path d="M160 88V30M150 36h20" stroke="${C.sepia}" stroke-width="1.6"/>`, L);
    const key = S.frag(`<rect x="146" y="150" width="32" height="7" rx="1.5" fill="${C.sepia}" stroke="none"/><path d="M172 150l-22 -4" stroke="${C.gold}" stroke-width="2"/>`, L);
    S.write(la, 1200); await S.drawIn(pole, 600); await S.drawIn(a, 1600);
    S.say('1881: Joseph Hunt, a telegraph clerk in London');
    S.write(lb, 1200); await S.drawIn(key, 600); await S.drawIn(b, 1600);
    S.say('A century on, BT Centre rose on the very same ground, 1984');
    const bt = S.frag(`<path d="M300 124V34h66v90" fill="#eef0ee" stroke="${C.ink}"/>${Array.from({ length: 8 }, (_, r) => `<path d="M304 ${42 + r * 10}h58" stroke="${C.teal}" stroke-width="1.4" opacity=".7"/>`).join('')}<path d="M296 124h74" stroke-width="1.4"/>`, L);
    await S.drawIn(bt, 1500, .5);
    S.text(L, 333, 140, 'BT Centre · 1984', { size: 10, col: C.teal, cls: 'lab', anchor: 'middle' });
    const c = mk('path', { d: 'M366 96 C400 96 410 86 440 86 S500 70 530 60', stroke: C.teal, 'stroke-width': 2.2 }, L);
    await S.drawIn(c, 1200);
    const heart = S.frag(`<path d="M0 6C-10 -2 -10 -10 -5 -12S0 -9 0 -8C0 -9 2 -14 5 -12S10 -2 0 6Z" fill="${C.red}" stroke="none"/>`, L);
    tr(heart, 440, 82, 0, 0);
    S.say('Jim spent his whole career at BT. With Clare, two families became one line');
    await S.tween(800, p => tr(heart, 440, 82, 0, easeOut(p) * 1.3), lin);
    S.text(L, 440, 116, 'Jim & Clare', { size: 13, anchor: 'middle' });
    const star = S.frag(`<path d="M0 -10L3 -3L10 -3L4 1.5L6.5 9L0 4.5L-6.5 9L-4 1.5L-10 -3L-3 -3Z" fill="${C.goldl}" stroke="${C.gold}"/>`, L);
    tr(star, 534, 58, 0, 0);
    await S.tween(800, p => tr(star, 534, 58, p * 72, easeOut(p) * 1.2), lin);
    S.text(L, 534, 88, 'Hector', { size: 13, anchor: 'middle' });
    // pulses run down both family lines, through BT, and on to Hector
    const runs = [S.along(a), S.along(b)], onward = S.along(c);
    const pulse = (go, col, ms) => { const d = mk('circle', { r: 3, fill: col, stroke: 'none' }, L), h = mk('circle', { r: 8, fill: `url(#glow-${S.key})`, stroke: 'none' }, L); return S.tween(ms, p => { const q = go(p); tr(d, q.x, q.y); tr(h, q.x, q.y); }, lin).then(() => { d.remove(); h.remove(); }); };
    for (let k = 0; k < 3; k++) {
      await Promise.all([pulse(runs[0], C.gold, 1500), pulse(runs[1], C.gold, 1500)]);
      await pulse(onward, C.goldl, 1000);
    }
  }

  /* ---------- wire each chapter's ornament to its scene ---------- */
  const SCENES = { lungs: ventnor, waves: wallasey, barge, morse, brush, watch, sheep, tennis, plane, petals, plough, greats, churn, paint, tube, counter, bell, wires };
  const LABELS = {
    lungs: 'Ventnor hospital, a nurse, and a wedding in 1955', waves: 'The Mersey between Wallasey and Liverpool, with ferry and lighthouse', barge: 'A sailing barge carrying salt down the River Weaver',
    morse: 'HECTOR sent in Morse code, and a telegraph boy', brush: 'A painter graining pine to look like oak and plaster like marble', watch: 'John Cook’s pocket watch passing down four generations',
    sheep: 'Cotswold hills, a dry-stone wall and sheep', tennis: 'A Lambretta in Torquay, then a game of tennis', plane: 'An RAF biplane takes off, then the Moon',
    petals: 'Crocuses and scarlet geraniums in St James’s Park, 1911', plough: 'A horse-drawn plough turning furrows', greats: 'Fifteen generations from Thaxted church to Hector',
    churn: 'The milk train at night, and a milkman’s round at dawn', paint: 'A holiday watercolour, a bag, and a dash for the train', tube: 'Telegrams by pneumatic tube under London',
    counter: 'A glove cut from leather, and a thousand cottage windows', bell: 'A blackboard, then a vintage Singer car driving to Skegness', wires: 'Two family telegraph lines meeting at BT Centre',
  };
  function start(host) {
    const key = host.dataset.orn, fn = SCENES[key];
    if (!fn) return;
    const S = new Stage(host, key);
    S.svg.setAttribute('aria-label', LABELS[key] || '');
    (async () => {
      if (reduced) { S.instant = true; try { await fn(S); } catch (e) { console.warn(e); } return; }
      for (;;) {
        await S.whenVisible();
        S.clear();
        try { await fn(S); } catch (e) { console.warn('scene', key, e); }
        await S.wait(3200);
        await S.fade(S.root, 1, 0, 900);
      }
    })();
  }
  document.querySelectorAll('.ornament[data-orn]').forEach(start);
})();
