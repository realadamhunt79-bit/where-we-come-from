/* Hero animations: "In their own hand" (left) and "In their own likeness" (right).
   Everything is drawn in, stroke by stroke, like ink on the page. */
(function () {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const NS = 'http://www.w3.org/2000/svg';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- tiny helpers ---------- */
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
  const lin = t => t;
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- a pausable clock ---------- */
  let paused = false;
  const SPEED = 1.25;   // a touch quicker than real time
  const frame = () => new Promise(r => requestAnimationFrame(r));
  async function tween(ms, fn, e = ease) {
    if (reduced || ms <= 0) { fn(1); return; }
    let t = 0, last = performance.now();
    fn(0);
    while (t < ms) {
      await frame();
      const n = performance.now();
      if (!paused) t += Math.min(n - last, 64) * SPEED;
      last = n;
      fn(e(Math.min(t / ms, 1)));
    }
  }
  const wait = ms => tween(ms, () => {}, lin);

  /* ---------- drawing in and out ---------- */
  const STROKED = 'path,line,polyline,polygon,circle,ellipse,rect';
  function prep(g) {
    const els = [...g.querySelectorAll(STROKED)];
    return els.map(el => {
      const cs = getComputedStyle(el);
      const stroked = cs.stroke && cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0;
      const filled = cs.fill && cs.fill !== 'none';
      let len = 0;
      if (stroked) { try { len = el.getTotalLength(); } catch (e) { len = 0; } }
      return { el, stroked: stroked && len > 0, filled, len, fo: parseFloat(cs.fillOpacity) || 1 };
    });
  }
  async function drawIn(g, ms = 900, stagger = .55) {
    const items = prep(g);
    const n = items.length || 1;
    items.forEach(it => {
      if (it.stroked) { it.el.style.strokeDasharray = it.len + ' ' + it.len; it.el.style.strokeDashoffset = it.len; }
      if (it.filled) it.el.style.fillOpacity = 0;
    });
    g.style.opacity = 1;
    await tween(ms, p => {
      items.forEach((it, i) => {
        const s = (i / n) * stagger, q = Math.max(0, Math.min(1, (p - s) / (1 - stagger)));
        if (it.stroked) it.el.style.strokeDashoffset = it.len * (1 - q);
        if (it.filled) it.el.style.fillOpacity = it.fo * Math.max(0, (q - .45) / .55);
      });
    }, lin);
    items.forEach(it => { it.el.style.strokeDasharray = ''; it.el.style.strokeDashoffset = ''; it.el.style.fillOpacity = ''; });
  }
  async function drawOut(g, ms = 600) {
    const items = prep(g);
    items.forEach(it => { if (it.stroked) it.el.style.strokeDasharray = it.len + ' ' + it.len; });
    await tween(ms, p => {
      items.forEach(it => {
        if (it.stroked) it.el.style.strokeDashoffset = -it.len * p;
        if (it.filled) it.el.style.fillOpacity = it.fo * (1 - p);
      });
      g.style.opacity = 1 - p * p;
    }, ease);
    g.remove();
  }
  const fade = (el, from, to, ms, e = ease) => tween(ms, p => el.style.opacity = lerp(from, to, p), e);

  /* ---------- scene scaffolding ---------- */
  const scenes = {};
  function scene(side) {
    const wrap = document.createElement('div');
    wrap.className = 'scene ' + side;
    wrap.setAttribute('aria-hidden', 'true');
    const svg = mk('svg', { viewBox: '0 0 400 620', preserveAspectRatio: 'xMidYMid meet' });
    wrap.appendChild(svg);
    hero.insertBefore(wrap, hero.querySelector('.card'));
    return { wrap, svg };
  }
  scenes.left = scene('left');
  scenes.right = scene('right');

  const mobQ = matchMedia('(max-width:700px)');
  function place() {
    const card = hero.querySelector('.card');
    if (!card) return;
    if (mobQ.matches) {   // phones: each scene gets its own full-width band under the card
      for (const side of ['left', 'right']) {
        const s = scenes[side].wrap;
        s.classList.add('mob');
        s.style.cssText = '';
      }
      return true;
    }
    for (const side of ['left', 'right']) scenes[side].wrap.classList.remove('mob');
    const hr = hero.getBoundingClientRect(), cr = card.getBoundingClientRect();
    const gutter = cr.left - hr.left;
    let w = Math.min(gutter - Math.max(24, gutter * .1), 440);
    let h = w * 1.55;
    const maxH = hr.height * .86;
    if (h > maxH) { h = maxH; w = h / 1.55; }
    const ok = w >= 210;
    for (const side of ['left', 'right']) {
      const s = scenes[side].wrap;
      s.style.display = ok ? '' : 'none';
      s.style.width = w + 'px'; s.style.height = h + 'px';
      s.style.top = ((hr.height - h) / 2 + 10) + 'px';
      s.style[side] = ((gutter - w) / 2) + 'px';
    }
    return ok;
  }
  addEventListener('resize', place);

  /* ---------- common ink styles (set in CSS) ---------- */
  function heading(svg, text) {
    const g = mk('g', { class: 'head' }, svg);
    const t = mk('text', { x: 200, y: 34, 'text-anchor': 'middle', class: 'hd' }, g);
    t.textContent = text;
    mk('path', { d: 'M110 48 C 150 40, 170 56, 200 48 S 250 40, 290 48', class: 'ln thin gold' }, g);
    mk('circle', { cx: 200, cy: 48, r: 2.2, class: 'dot' }, g);
    return g;
  }

  /* =========================================================
     LEFT: the written word
     ========================================================= */
  const L = scenes.left.svg;
  const LINE_X0 = 74, LINE_X1 = 382;
  const BASE = i => 122 + i * 66;

  /* --- the implements, drawn with their writing point at 0,0 --- */
  function quillMarkup() {
    let s = `<path class="lf" d="M0 -24 C -8 -36 -19 -60 -19 -88 C -19 -110 -12 -125 -5 -136 C -1 -128 3 -118 6 -108 C 11 -96 13 -82 11 -66 C 9 -50 5 -36 0 -30 Z"/>`;
    for (let y = -32; y > -130; y -= 6.5) {
      const t = (-y - 24) / 110, wl = 18 * Math.sin(Math.PI * Math.min(1, t * 1.02)) + 1.5, wr = 10 * Math.sin(Math.PI * Math.min(1, t)) + 1;
      const sx = -t * t * 4.5;
      s += `<path class="ln hair" d="M${sx.toFixed(1)} ${y} Q ${(sx - wl * .55).toFixed(1)} ${y - 4} ${(sx - wl * .95).toFixed(1)} ${(y - 11).toFixed(1)}"/>`;
      s += `<path class="ln hair" d="M${sx.toFixed(1)} ${y} Q ${(sx + wr * .55).toFixed(1)} ${y - 4} ${(sx + wr * .95).toFixed(1)} ${(y - 9).toFixed(1)}"/>`;
    }
    s += `<path class="ln" d="M0 0 C 0.6 -40 -1 -92 -5.5 -138"/>`;
    s += `<path class="lf" d="M-2.6 -17 L0 0 L2.6 -17 Z"/><path class="ln hair" d="M0 0 L0 -9"/>`;
    return s;
  }
  const DIP = `<path class="lf" d="M-5 -40 C -5.6 -72 -4.6 -110 -3.6 -142 C -3 -148 3 -148 3.6 -142 C 4.6 -110 5.6 -72 5 -40 Z"/>
    <path class="ln hair" d="M-1.8 -52 C -1.9 -86 -1.4 -118 -1 -136"/><path class="ln hair" d="M1.6 -60 C 1.7 -90 1.3 -112 1 -128"/>
    <rect class="lf" x="-5.4" y="-40" width="10.8" height="13" rx="1"/><path class="ln hair" d="M-5 -36 H5 M-5 -31 H5"/>
    <path class="lf" d="M0 0 L-5 -15 C -6.4 -21 -5.6 -25 -4.6 -27.5 L4.6 -27.5 C 5.6 -25 6.4 -21 5 -15 Z"/>
    <path class="ln hair" d="M0 0 L0 -11.5"/><circle class="ln hair" cx="0" cy="-13.2" r="1.3"/>`;
  const FOUNTAIN = `<path class="lf" d="M-7.5 -98 L-7.5 -138 C -7.5 -145 7.5 -145 7.5 -138 L7.5 -98 Z"/>
    <path class="ln" d="M7.5 -134 L10.8 -132 L10.8 -106 C 10.8 -103 9 -101.5 7.8 -102.5"/><path class="ln hair" d="M-7.5 -103 H7.5"/>
    <path class="lf" d="M-6.2 -42 L-6.6 -100 L6.6 -100 L6.2 -42 Z"/>
    <path class="ln hair" d="M-6.2 -45 H6.2 M-6.2 -48 H6.2"/>
    <path class="lf" d="M-4.5 -23 L-5.6 -42 L5.6 -42 L4.5 -23 Z"/>
    <path class="lf" d="M0 0 L-4.5 -13 C -5.6 -18 -5 -21.5 -4.5 -23.5 L4.5 -23.5 C 5 -21.5 5.6 -18 4.5 -13 Z"/>
    <path class="ln hair" d="M0 0 L0 -10 M-3 -18 Q 0 -15 3 -18"/><circle class="ln hair" cx="0" cy="-11.2" r="1.1"/>`;
  const BIRO = `<path class="lf" d="M-5.6 -96 L-5.6 -131 C -5.6 -134 5.6 -134 5.6 -131 L5.6 -96 Z"/>
    <path class="ln" d="M5.6 -127 L8.4 -125 L8.4 -101 L5.6 -99"/>
    <path class="lf" d="M-4.6 -20 L-4.6 -97 L4.6 -97 L4.6 -20 Z"/>
    <path class="ln hair" d="M-1.5 -22 V-95 M1.5 -22 V-95"/><path class="ln hair ink2" d="M0 -22 V-94"/>
    <path class="lf" d="M-2.2 -6 L-4.6 -20 L4.6 -20 L2.2 -6 Z"/><path class="lf" d="M0 0 L-2.2 -6.2 L2.2 -6.2 Z"/>`;
  function typewriterMarkup() {
    let s = `<path class="lf" d="M-42 12 L42 12 L50 44 C 50 47 48 48.5 46 48.5 L-46 48.5 C -48 48.5 -50 47 -50 44 Z"/>
      <path class="ln hair" d="M-38 18 H38"/><circle class="lf" cx="-25" cy="15.5" r="3.6"/><circle class="lf" cx="25" cy="15.5" r="3.6"/>
      <rect class="lf" x="-47" y="1.5" width="94" height="10.5" rx="5.2"/><circle class="lf" cx="-51" cy="6.8" r="4.2"/><circle class="lf" cx="51" cy="6.8" r="4.2"/>
      <path class="ln" d="M54 3.5 L66 -6 L71 -4"/><path class="ln hair" d="M-4 4 V0 H4 V4"/>`;
    [[24, -32, 9], [31, -28, 8], [38, -24, 7]].forEach(([y, x0, n]) => { for (let i = 0; i < n; i++) s += `<circle class="lf" cx="${x0 + i * 8}" cy="${y}" r="2.4"/>`; });
    s += `<rect class="lf" x="-20" y="42" width="40" height="3.2" rx="1.6"/>`;
    s += `<path class="ln strike" d="M0 15 L0 2.5" style="opacity:0"/>`;
    return s;
  }
  function laptopMarkup() {
    let s = `<rect class="lf" x="-38" y="7" width="76" height="46" rx="3.5"/><rect class="ln hair" x="-33" y="11.5" width="66" height="36.5" rx="1.5"/>
      <path class="lf" d="M-45 53 L45 53 L53 63 C 53 65 52 66 50 66 L-50 66 C -52 66 -53 65 -53 63 Z"/>`;
    let k = '';
    [56.4, 59.4].forEach((y, r) => { for (let x = -39 + r * 2; x < 38; x += 5) k += `M${x} ${y} h3 `; });
    s += `<path class="ln hair" d="${k}"/><rect class="ln hair" x="-9" y="61.4" width="18" height="3" rx="1"/>`;
    s += `<rect class="scr1 glow" x="-29" y="16" width="0" height="2.2"/><rect class="scr2 glow" x="-29" y="22" width="0" height="2.2"/>`;
    return s;
  }
  function phoneMarkup() {
    let s = `<rect class="lf" x="-21" y="9" width="42" height="80" rx="7"/><rect class="ln hair" x="-18" y="13.5" width="36" height="71" rx="4.5"/>
      <rect class="fillln" x="-5.5" y="16" width="11" height="3" rx="1.5"/>
      <rect class="ln hair" x="-15.5" y="52" width="31" height="5.5" rx="2.7"/>`;
    let k = '';
    [62, 69, 76].forEach((y, r) => { const n = 9 - r, x0 = -15.5 + r * 1.8; for (let i = 0; i < n; i++) k += `M${(x0 + i * 3.5).toFixed(1)} ${y} h2.6 v4.6 h-2.6 Z `; });
    s += `<path class="ln hair" d="${k}"/><rect class="mini ln hair" x="-14" y="26" width="0" height="7" rx="3.5"/>`;
    return s;
  }

  /* --- handwriting generator: cursive-like loops and humps --- */
  function scribble(base, st, R) {
    const words = []; let x = LINE_X0 + 2;
    const xEnd = LINE_X1 - 8 - R() * 30;
    while (x < xEnd - 24) {
      const n = 2 + Math.floor(R() * 4), pts = [], dots = [];
      let cx = x; pts.push([cx - 4, base + 1.5]);
      for (let g = 0; g < n && cx < xEnd; g++) {
        const r = R();
        const type = r < .17 ? 'asc' : r < .27 ? 'desc' : r < .62 ? 'loop' : 'hump';
        const gw = st.gw * (.8 + R() * .5);
        const h = type === 'asc' ? st.asc * (.85 + R() * .3) : st.xh * (.8 + R() * .4);
        const a = type === 'hump' ? gw * (.04 + R() * .1) : gw * (type === 'loop' ? .22 + R() * .08 : .33) * st.loop;
        for (let k = 1; k <= 16; k++) {
          const th = k / 16 * Math.PI * 2;
          let px = cx + gw * (k / 16) - a * Math.sin(th);
          const py = type === 'desc' ? base + st.desc * (1 - Math.cos(th)) / 2 : base - h * (1 - Math.cos(th)) / 2;
          px += st.slant * (base - py);
          pts.push([px + (R() - .5) * st.jit, py + (R() - .5) * st.jit]);
        }
        if (R() < .14 && type !== 'asc') dots.push([cx + gw * .5 + st.slant * st.xh * 1.9, base - st.xh * 1.95]);
        cx += gw;
      }
      pts.push([cx + 3, base - 1.5]);
      let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
        d += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
      }
      words.push({ d, dots });
      x = cx + st.space * (.8 + R() * .5);
    }
    return words;
  }

  const PENS = [
    { name: 'quill', hw: 'q', markup: quillMarkup(), lean: 36, ink: 'ink-quill', st: { slant: .38, xh: 8.5, asc: 22, desc: 13, gw: 9.5, loop: 1.15, jit: .7, space: 12, w: 1.7 }, nib: true, speed: 3.4 },
    { name: 'dip pen', hw: 'd', markup: DIP, lean: 31, ink: 'ink-dip', st: { slant: .55, xh: 7, asc: 25, desc: 16, gw: 8.5, loop: 1.3, jit: .35, space: 13, w: 1.1 }, nib: true, speed: 3.1 },
    { name: 'fountain pen', hw: 'f', markup: FOUNTAIN, lean: 28, ink: 'ink-fountain', st: { slant: .3, xh: 8, asc: 18, desc: 12, gw: 9, loop: 1, jit: .3, space: 12, w: 1.4 }, speed: 2.9 },
    { name: 'biro', hw: 'b', markup: BIRO, lean: 24, ink: 'ink-biro', st: { slant: .14, xh: 7.6, asc: 15, desc: 10, gw: 8.6, loop: .9, jit: .35, space: 11, w: 1.15 }, speed: 2.6 },
  ];

  async function writeByHand(layer, i, pen) {
    const base = BASE(i), R = rnd(1000 + i * 77 + Math.floor(Math.random() * 1e6));
    const words = scribble(base, pen.st, R);
    const ink = mk('g', { class: 'ink ' + pen.ink }, layer);
    const tool = frag(pen.markup, layer, { class: 'tool' });
    const pos = (x, y, wob = 0) => tool.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(pen.lean + wob).toFixed(1)})`);
    const start = words[0] ? words[0].d.match(/M([\d.]+) ([\d.]+)/) : null;
    let px = start ? +start[1] : LINE_X0, py = start ? +start[2] : base;
    pos(px, py - 2);
    await drawIn(tool, 650, .5);
    for (const [wi, w] of words.entries()) {
      const p = mk('path', { d: w.d, class: 'stroke', 'stroke-width': pen.st.w }, ink);
      const twin = pen.nib ? mk('path', { d: w.d, class: 'stroke twin', 'stroke-width': pen.st.w * .55, transform: 'translate(.7 -.8)' }, ink) : null;
      const len = p.getTotalLength();
      [p, twin].forEach(e => { if (e) { e.style.strokeDasharray = len + ' ' + len; e.style.strokeDashoffset = len; } });
      const s0 = p.getPointAtLength(0);
      const fx = px, fy = py;
      await tween(150, t => pos(lerp(fx, s0.x, t), lerp(fy, s0.y, t) - Math.sin(t * Math.PI) * 5), ease);
      if (pen.name === 'quill' && wi === 0) mk('circle', { cx: s0.x - 1.2, cy: s0.y + .6, r: 1.9 + R(), class: 'blot' }, ink);
      let t0 = 0;
      await tween(len * pen.speed, t => {
        const L = len * t, q = p.getPointAtLength(L);
        [p, twin].forEach(e => { if (e) e.style.strokeDashoffset = len - L; });
        pos(q.x, q.y, Math.sin((t0 += .25)) * 1.8);
        px = q.x; py = q.y;
      }, lin);
      for (const [dx, dy] of w.dots) {
        await tween(110, t => pos(lerp(px, dx, t), lerp(py, dy, t) - Math.sin(t * Math.PI) * 4), ease);
        mk('circle', { cx: dx, cy: dy, r: pen.st.w * .75, class: 'dotink' }, ink);
        px = dx; py = dy;
      }
    }
    await tween(220, t => pos(lerp(px, px + 10, t), lerp(py, py - 12, t)), ease);
    drawOut(tool, 520);
    await wait(260);
  }


  /* real words, in each pen's own hand: revealed left to right as the nib moves along */
  let clipN = 0;
  async function writeWords(layer, i, pen, text) {
    const base = BASE(i);
    const ink = mk('g', { class: 'ink ' + pen.ink }, layer);
    const t = mk('text', { class: 'hw ' + pen.hw, x: LINE_X0 + 3, y: base }, ink);
    t.textContent = text;
    let w = t.getComputedTextLength();
    const room = LINE_X1 - LINE_X0 - 8;
    if (w > room) { const fs = parseFloat(getComputedStyle(t).fontSize) * room / w; t.style.fontSize = fs.toFixed(1) + 'px'; w = room; }
    const id = 'hwclip' + (++clipN);
    const cp = mk('clipPath', { id }, layer);
    const r = mk('rect', { x: LINE_X0 - 6, y: base - 40, width: 0, height: 60 }, cp);
    t.setAttribute('clip-path', `url(#${id})`);
    const tool = frag(pen.markup, layer, { class: 'tool' });
    const pos = (x, y, wob = 0) => tool.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(pen.lean + wob).toFixed(1)})`);
    const x0 = LINE_X0 + 3;
    pos(x0, base - 6);
    await drawIn(tool, 650, .5);
    if (pen.name === 'quill') mk('circle', { cx: x0 + 1, cy: base + 1, r: 2.2, class: 'blot' }, ink);
    // the nib rides up and down the letters as it goes, a little faster through the spaces
    const ms = Math.max(1600, w * pen.speed * 6.2);
    let lastSpace = 0;
    await tween(ms, p => {
      const x = x0 + w * p;
      r.setAttribute('width', (x - LINE_X0 + 8).toFixed(1));
      const h = Math.abs(Math.sin(p * text.length * 1.6)) * pen.st.xh * 1.2;
      pos(x + 2, base - 2 - h, Math.sin(p * 60) * 2);
    }, lin);
    t.removeAttribute('clip-path'); cp.remove();
    await tween(220, q => pos(lerp(x0 + w + 2, x0 + w + 14, q), lerp(base - 4, base - 16, q)), ease);
    drawOut(tool, 520);
    await wait(260);
  }

  function charAdvance(layer, cls, ch = 'M') {
    const t = mk('text', { class: cls, x: 0, y: -999 }, layer); t.textContent = ch;
    const w = t.getComputedTextLength(); t.remove(); return w;
  }

  async function typewriter(layer, i, text) {
    const base = BASE(i);
    let adv = charAdvance(layer, 'tw') || 10;
    const fit = Math.min(1, (LINE_X1 - LINE_X0 - 8) / (adv * text.length));
    adv *= fit;
    const tool = frag(typewriterMarkup(), layer, { class: 'tool' });
    const strike = tool.querySelector('.strike');
    let x = LINE_X0 + 2;
    tool.setAttribute('transform', `translate(${x + adv / 2} ${base + 4})`);
    await drawIn(tool, 800, .6);
    for (const ch of text) {
      if (ch !== ' ') {
        strike.style.opacity = 1;
        const t = mk('text', { class: 'tw', x: x.toFixed(1), y: (base + (Math.random() - .5) * 1.1).toFixed(1) }, layer);
        t.textContent = ch; t.style.opacity = .72 + Math.random() * .28;
        if (fit < 1) t.style.fontSize = (16.5 * fit).toFixed(1) + 'px';
        await wait(46); strike.style.opacity = 0;
      }
      x += adv;
      tool.setAttribute('transform', `translate(${(x + adv / 2).toFixed(1)} ${base + 4}) translate(${(Math.random() - .5) * .8} 0)`);
      await wait(ch === ' ' ? 60 : 70 + Math.random() * 60);
    }
    const bell = mk('g', { class: 'bell', transform: `translate(${x + 12} ${base - 6})` }, layer);
    [5, 9, 13].forEach(r => mk('path', { d: `M${r * .7} ${-r * .7} A ${r} ${r} 0 0 1 ${r * .7} ${r * .7}`, class: 'ln thin' }, bell));
    await drawIn(bell, 300, .5);
    fade(bell, 1, 0, 600).then(() => bell.remove());
    await drawOut(tool, 520);
  }

  async function computer(layer, i, text) {
    const base = BASE(i);
    let adv = charAdvance(layer, 'vt') || 9;
    const fit = Math.min(1, (LINE_X1 - LINE_X0 - 8) / (adv * text.length));
    adv *= fit;
    const tool = frag(laptopMarkup(), layer, { class: 'tool' });
    let x = LINE_X0 + 2;
    const cursor = mk('rect', { class: 'cursor', x, y: base - 13, width: adv * .9, height: 15 }, layer);
    tool.setAttribute('transform', `translate(${x + 30} ${base + 4})`);
    await drawIn(tool, 800, .6);
    const s1 = tool.querySelector('.scr1'), s2 = tool.querySelector('.scr2');
    for (let b = 0; b < 2; b++) { cursor.style.opacity = 0; await wait(260); cursor.style.opacity = 1; await wait(260); }
    let n = 0;
    for (const ch of text) {
      const t = mk('text', { class: 'vt', x: x.toFixed(1), y: base }, layer); t.textContent = ch;
      if (fit < 1) t.style.fontSize = (21 * fit).toFixed(1) + 'px';
      x += adv; n++;
      cursor.setAttribute('x', x.toFixed(1));
      s1.setAttribute('width', Math.min(58, n * 2.3).toFixed(1));
      if (n > 25) s2.setAttribute('width', ((n - 25) * 2.3).toFixed(1));
      tool.setAttribute('transform', `translate(${(Math.min(x, LINE_X1 - 30) + 30 - Math.min(n, 10) * 2).toFixed(1)} ${base + 4})`);
      await wait(ch === ' ' ? 90 : 55 + Math.random() * 40);
    }
    for (let b = 0; b < 3; b++) { cursor.style.opacity = 0; await wait(300); cursor.style.opacity = 1; await wait(300); }
    cursor.remove();
    await drawOut(tool, 520);
  }

  async function phone(layer, i, text) {
    const base = BASE(i);
    const t = mk('text', { class: 'sms', x: 0, y: 0 }, layer); t.textContent = text;
    const tw = t.getComputedTextLength(); t.remove();
    const tool = frag(phoneMarkup(), layer, { class: 'tool' });
    tool.setAttribute('transform', `translate(${LINE_X0 + 30} ${base + 2})`);
    await drawIn(tool, 800, .6);
    const bx = LINE_X0 + 2, bw = tw + 26, bh = 26, by = base - 19;
    const bubble = mk('path', { class: 'bubble', d: `M${bx + 13} ${by} H${bx + bw - 13} A13 13 0 0 1 ${bx + bw} ${by + 13} A13 13 0 0 1 ${bx + bw - 13} ${by + bh} H${bx + 13} C ${bx + 8} ${by + bh + 4} ${bx + 2} ${by + bh + 5} ${bx - 3} ${by + bh + 4} C ${bx + 1} ${by + bh} ${bx} ${by + bh - 3} ${bx} ${by + 13} A13 13 0 0 1 ${bx + 13} ${by}` }, layer);
    const mini = tool.querySelector('.mini');
    const dots = mk('g', { class: 'typing' }, layer);
    [0, 1, 2].forEach(k => mk('circle', { cx: bx + 16 + k * 8, cy: by + 13, r: 2.3 }, dots));
    bubble.style.opacity = 0;
    await tween(380, p => { bubble.style.opacity = p; bubble.setAttribute('transform', `translate(${bx} ${by + bh}) scale(${.6 + .4 * p}) translate(${-bx} ${-(by + bh)})`); }, easeOut);
    for (let k = 0; k < 6; k++) { [...dots.children].forEach((c, j) => c.style.opacity = (k + j) % 3 === 0 ? 1 : .35); await wait(170); }
    dots.remove();
    const tx = mk('text', { class: 'sms', x: bx + 13, y: by + 17.5 }, layer);
    for (let k = 1; k <= text.length; k++) {
      tx.textContent = text.slice(0, k);
      mini.setAttribute('width', Math.min(26, k * 2.4));
      await wait(70 + Math.random() * 60);
    }
    const sent = mk('text', { class: 'tiny', x: bx + bw, y: by + bh + 14, 'text-anchor': 'end' }, layer);
    sent.textContent = 'Delivered';
    await fade(sent, 0, 1, 500);
    const heart = mk('path', { class: 'heart', d: 'M0 3 C -6 -2 -5 -7 -2 -7 C -1 -7 0 -6 0 -5 C 0 -6 1 -7 2 -7 C 5 -7 6 -2 0 3 Z', transform: `translate(${bx + bw + 2} ${by + 2}) scale(0)` }, layer);
    await tween(420, p => heart.setAttribute('transform', `translate(${bx + bw + 2} ${by + 2}) scale(${(1.6 * Math.sin(p * Math.PI * .75) / Math.sin(Math.PI * .75) * (p < 1 ? 1 : 1)).toFixed(2)})`), easeOut);
    await drawOut(tool, 520);
  }

  async function leftLoop() {
    heading(L, 'In their own hand');
    const rules = mk('g', { class: 'rules' }, L);
    const labels = mk('g', {}, L);
    for (let i = 0; i < 7; i++) mk('path', { d: `M${LINE_X0} ${BASE(i) + 3} H${LINE_X1}`, class: 'ln rule' }, rules);
    await wait(1200);
    await drawIn(rules, 1600, .6);
    const NAMES = ['quill', 'dip pen', 'fountain pen', 'biro', 'typewriter', 'computer', 'phone'];
    // one sentence, carried down the centuries, a line per way of writing
    const VERSES = [
      ['Long ago, in Thaxted,', 'by barge, by field and by fire,', 'through two world wars,', 'down to Pops and Nana:', 'this is where we come from,', 'the Leeches & the Ridgewells,', 'now born in Hector Instone'],
      ['Telegrams in Stafford,', 'a butler and his pocket watch,', 'a nurse who married her patient,', 'a cottage by the Norfolk sea:', 'every one of them family,', 'every one of them a story,', 'now born in Hector Instone'],
      ['Gloves sewn in Torrington,', 'a milkman’s round at dawn,', 'a painting, then a dash for the train,', 'a Lambretta in Torquay:', 'all of it handed down,', 'from them, to us,', 'now born in Hector Instone'],
    ];
    let verse = 0;
    while (true) {
      const LINES = VERSES[verse++ % VERSES.length];
      const layer = mk('g', {}, L);
      for (let i = 0; i < 7; i++) {
        const lab = mk('text', { class: 'lab', x: LINE_X0 - 9, y: BASE(i) + 1, 'text-anchor': 'end' }, labels);
        lab.textContent = NAMES[i];
        fade(lab, 0, 1, 700);
        if (i < 4) await writeWords(layer, i, PENS[i], LINES[i]);
        else if (i === 4) await typewriter(layer, i, LINES[4]);
        else if (i === 5) await computer(layer, i, LINES[5]);
        else await phone(layer, i, LINES[6]);
      }
      if (reduced) return;
      await wait(5200);
      await Promise.all([fade(layer, 1, 0, 1400), fade(labels, 1, 0, 1400)]);
      layer.remove(); labels.innerHTML = ''; labels.style.opacity = 1;
      await wait(500);
    }
  }

  /* =========================================================
     RIGHT: the captured likeness
     ========================================================= */
  const Rt = scenes.right.svg;
  const DEV = { x: 200, y: 128 }, STAGE = { x: 200, y: 318 };
  const SLOTS = [[72, 490], [200, 490], [328, 490], [72, 578], [200, 578], [328, 578]];

  const PALETTE = `<path class="lf" d="M-70 10 C -72 -30 -20 -48 30 -40 C 70 -34 82 -6 64 14 C 50 30 30 18 18 30 C 8 40 16 52 0 56 C -40 62 -68 44 -70 10 Z"/>
    <ellipse class="ln" cx="-30" cy="30" rx="10" ry="8"/>
    <circle class="blob" style="fill:#b5553c" cx="-45" cy="-8" r="7"/><circle class="blob" style="fill:#c9a24a" cx="-18" cy="-24" r="7.5"/>
    <circle class="blob" style="fill:#6b4a2b" cx="14" cy="-26" r="6.5"/><circle class="blob" style="fill:#2b2a26" cx="42" cy="-16" r="6.5"/><circle class="blob" style="fill:#f6efe0" cx="52" cy="6" r="5"/>`;
  const BRUSH = `<path class="lf" d="M-3.6 -34 C -4.2 -70 -3 -110 -2 -142 C -1.6 -148 1.6 -148 2 -142 C 3 -110 4.2 -70 3.6 -34 Z"/>
    <rect class="lf" x="-4" y="-34" width="8" height="15" rx="1"/><path class="ln hair" d="M-4 -30 H4 M-4 -24 H4"/>
    <path class="wet" d="M0 0 C -3 -5 -4.2 -12 -3.8 -19 L3.8 -19 C 4.2 -12 3 -5 0 0 Z"/>`;
  const PLATE = `<path class="lf" d="M-70 -54 C -56 -62 -40 -60 -34 -52 L-34 -6 C -40 8 -52 22 -72 36 C -80 14 -82 -24 -70 -54 Z"/>
    <path class="ln hair" d="M-62 -46 C -66 -20 -66 4 -64 26 M-50 -50 C -52 -26 -50 0 -48 14"/>
    <rect class="lf" x="-36" y="-48" width="12" height="56"/>
    <path class="lf" d="M-24 -42 L-16 -46 L-8 -40 L0 -44 L8 -38 L16 -41 L22 -36 L22 6 L16 9 L8 4 L0 9 L-8 4 L-16 9 L-24 6 Z"/>
    <path class="ln hair" d="M-16 -46 V9 M-8 -40 V4 M0 -44 V9 M8 -38 V4 M16 -41 V9"/>
    <rect class="lf" x="22" y="-44" width="9" height="54"/><rect class="lf" x="31" y="-26" width="18" height="18"/>
    <path class="ln hair" d="M36 -26 V-8 M42 -26 V-8"/><ellipse class="lf" cx="49" cy="-17" rx="3.2" ry="9"/>
    <rect class="lf" x="-40" y="8" width="76" height="6"/><rect class="lf" x="-8" y="14" width="16" height="5"/>
    <path class="ln" d="M-4 19 L-40 98 M4 19 L34 98"/><path class="ln hair" d="M0 19 L-2 94"/>
    <path class="ln" d="M72 98 L72 -36"/><path class="lf" d="M58 -38 L86 -38 L83 -45 L61 -45 Z"/>`;
  const BROWNIE = `<path class="lf" d="M30 -34 L52 -46 L52 32 L30 44 Z"/><path class="lf" d="M-40 -34 L-18 -46 L52 -46 L30 -34 Z"/>
    <rect class="lf" x="-40" y="-34" width="70" height="78"/>
    <circle class="lf" cx="-5" cy="12" r="15"/><circle class="lf" cx="-5" cy="12" r="9"/><circle class="fillln" cx="-5" cy="12" r="3.6"/>
    <rect class="lf" x="-34" y="-28" width="13" height="10"/><path class="lf" d="M20 -40 L28 -44 L38 -44 L30 -40 Z"/>
    <ellipse class="lf" cx="41" cy="-12" rx="3" ry="6"/><path class="ln" d="M-6 -42 C -2 -58 22 -60 28 -44"/>
    <path class="ln lever" d="M44 20 L47 8"/><path class="ln hair" d="M-24 38 H14"/>`;
  const INSTANT = `<path class="lf" d="M-58 -28 L-44 -52 L44 -52 L58 -28 L58 30 C 58 34 56 36 52 36 L-52 36 C -56 36 -58 34 -58 30 Z"/>
    <path class="ln hair" d="M-58 -28 H58"/>
    <path class="rb" style="stroke:#b5553c" d="M-6 -52 V36"/><path class="rb" style="stroke:#d9893a" d="M-3 -52 V36"/><path class="rb" style="stroke:#d9b84a" d="M0 -52 V36"/>
    <path class="rb" style="stroke:#4f8a5a" d="M3 -52 V36"/><path class="rb" style="stroke:#3f6f9a" d="M6 -52 V36"/>
    <circle class="lf" cx="-30" cy="2" r="14"/><circle class="lf" cx="-30" cy="2" r="8"/><circle class="fillln" cx="-30" cy="2" r="3"/>
    <rect class="lf" x="26" y="-46" width="16" height="10"/><circle class="lf" cx="32" cy="-14" r="4"/>
    <circle class="btn" cx="44" cy="10" r="5"/><path class="ln" d="M-42 30 H42"/>`;
  const DIGITAL = `<rect class="lf" x="-54" y="-34" width="108" height="68" rx="9"/>
    <rect class="lf" x="-40" y="-41" width="16" height="7" rx="2"/><rect class="lf" x="-18" y="-38" width="8" height="4" rx="1.5"/>
    <circle class="lf" cx="14" cy="0" r="24"/><circle class="lf" cx="14" cy="0" r="17"/><circle class="lf" cx="14" cy="0" r="10"/><circle class="fillln" cx="14" cy="0" r="4"/>
    <rect class="lf" x="-46" y="-26" width="22" height="10" rx="2"/><circle class="led" cx="-36" cy="-2" r="2.6"/>
    <path class="ln hair" d="M-54 -12 C -47 -12 -45 12 -54 14"/>`;
  const PHONE = `<rect class="lf" x="-36" y="-62" width="72" height="124" rx="12"/><rect class="scrn" x="-32" y="-56" width="64" height="112" rx="9"/>
    <rect class="fillln" x="-9" y="-52" width="18" height="5" rx="2.5"/>
    <path class="ln hair" d="M-6 -32 a10 11 0 1 0 12 0 a10 11 0 1 0 -12 0 Z M-22 22 Q-22 -2 0 -4 Q22 -2 22 22 M-6 -40 Q0 -46 8 -38"/>
    <circle class="lf" cx="0" cy="42" r="7"/><circle class="ln" cx="0" cy="42" r="9.5"/>`;

  /* --- pictures; each returns {g, w, h, develop} built around 0,0 --- */
  function silhouettePic(layer) {
    const g = mk('g', {}, layer);
    frag(`<ellipse class="gilt" cx="0" cy="0" rx="64" ry="82"/><ellipse class="ln thin gold" cx="0" cy="0" rx="59" ry="77"/>
      <ellipse class="paper" cx="0" cy="0" rx="57" ry="75"/>
      <path class="gilt" d="M0 -82 C -8 -94 -18 -92 -14 -85 C -10 -80 -4 -82 0 -82 C 4 -82 10 -80 14 -85 C 18 -92 8 -94 0 -82 Z"/>`, g, { class: 'frame' });
    const inner = mk('g', { transform: 'translate(-46 -54) scale(.66)' }, g);
    const d = 'M78 22 C 64 24 54 36 53 52 L50 60 C 48 66 42 74 37 80 C 40 83 44 84 46 85 C 44 88 44 90 46 92 C 44 94 43 97 46 100 C 46 106 49 112 56 116 C 60 118 63 120 64 126 C 64 136 60 146 50 156 C 44 164 40 172 38 180 L124 180 C 118 166 108 156 104 146 C 101 136 101 126 104 118 C 108 106 112 96 112 86 C 126 84 134 70 128 58 C 122 46 108 44 102 50 C 100 36 92 24 78 22 Z';
    const fill = mk('path', { d, class: 'sil' }, inner);
    const line = mk('path', { d, class: 'silline' }, inner);
    const curl = mk('path', { d: 'M104 64 C 112 58 122 62 120 72 M108 92 C 104 100 96 102 92 98', class: 'silline' }, inner);
    fill.style.opacity = 0;
    return {
      g, w: 136, h: 186, async develop(brushTool) {
        await drawIn(g.querySelector('.frame'), 700, .5);
        const len = line.getTotalLength();
        line.style.strokeDasharray = len + ' ' + len; line.style.strokeDashoffset = len;
        curl.style.opacity = 0;
        const bt = frag(BRUSH, inner, { class: 'tool' });
        bt.style.opacity = 0;
        const p0 = line.getPointAtLength(0);
        bt.setAttribute('transform', `translate(${p0.x} ${p0.y}) scale(1.5) rotate(28)`);
        await fade(bt, 0, 1, 300);
        await tween(2600, t => {
          const q = line.getPointAtLength(len * t);
          line.style.strokeDashoffset = len * (1 - t);
          bt.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(1.5) rotate(${(28 + Math.sin(t * 40) * 4).toFixed(1)})`);
        }, lin);
        await fade(curl, 0, 1, 200);
        await Promise.all([fade(fill, 0, 1, 1100), fade(bt, 1, 0, 600).then(() => bt.remove())]);
      }
    };
  }
  function photoPic(layer, key, opts) {
    const P = (window.HERO_PHOTOS || {})[key];
    const w = P ? P.w : 220, h = P ? P.h : 150;
    const g = mk('g', {}, layer);
    const pad = opts.pad, mw = w + pad * 2, mh = h + pad * 2 + (opts.foot || 0);
    const mount = mk('rect', { x: -mw / 2, y: -mh / 2, width: mw, height: mh, rx: opts.rx || 1.5, class: opts.mountClass }, g);
    if (opts.deckle) mount.setAttribute('filter', 'url(#deckle)');
    const ox = -w / 2, oy = -mh / 2 + pad;
    const lines = mk('g', { class: 'contours ' + (opts.lineClass || ''), transform: `translate(${ox} ${oy})` }, g);
    if (P) P.d.forEach(d => mk('path', { d }, lines));
    const img = mk('image', { href: opts.img, x: ox, y: oy, width: w, height: h, preserveAspectRatio: 'xMidYMid slice' }, g);
    img.style.opacity = 0;
    if (opts.foot) mk('path', { d: `M${-w * .22} ${mh / 2 - opts.foot * .55} H${w * .22}`, class: 'ln hair gold' }, g);
    return {
      g, w: mw, h: mh, async develop() {
        await drawIn(mount.parentNode === g ? wrapOne(mount) : g, 500, .3);
        await drawIn(lines, 2200, .75);
        await fade(img, 0, 1, 1400);
        fade(lines, 1, .0, 900);
      }
    };
  }
  const wrapOne = el => { const p = el.parentNode, w = mk('g', {}); p.insertBefore(w, el); w.appendChild(el); return w; };

  function polaroidPic(layer) {
    const g = mk('g', {}, layer);
    mk('rect', { x: -75, y: -90, width: 150, height: 180, rx: 2, class: 'polar' }, g);
    const sc = mk('g', { transform: 'translate(-67 -82)' }, g);
    mk('clipPath', { id: 'polclip' }, sc).appendChild(mk('rect', { width: 134, height: 134 }));
    const s = mk('g', { 'clip-path': 'url(#polclip)' }, sc);
    frag(`<rect width="134" height="70" style="fill:#bcd7e6"/><circle cx="104" cy="26" r="11" style="fill:#f3d98a"/>
      <rect y="62" width="134" height="26" style="fill:#6f9fb8"/><path d="M0 86 C 30 80 70 84 134 78 L134 134 L0 134 Z" style="fill:#e3cf9e"/>
      <g class="art">
        <path d="M0 62 H134"/><path d="M8 70 q6 -3 12 0 t12 0 M60 74 q6 -3 12 0 t12 0 M96 68 q6 -3 12 0 t12 0"/>
        <path d="M0 86 C 30 80 70 84 134 78"/>
        <path d="M31 72 L34 26 L44 26 L47 72 Z" style="fill:#f6f4ee"/>
        <path d="M33.2 56 L44.8 56 L45.6 66 L32.4 66 Z" style="fill:#b5553c"/><path d="M34.1 40 L43.9 40 L44.5 49 L33.5 49 Z" style="fill:#b5553c"/>
        <path d="M34.4 26 L43.6 26 L43.9 31 L34.1 31 Z" style="fill:#b5553c"/>
        <rect x="35" y="18" width="8" height="8" style="fill:#f6f4ee"/><path d="M34 18 Q 39 11 44 18 Z" style="fill:#2b2a26"/><path d="M32 26 H46"/>
        <path d="M78 116 L82 90 L120 96 L116 122 Z" style="fill:#f6f4ee"/>
        <path d="M84.5 116.6 L88.3 91 L94.6 92 L90.8 117.6 Z" style="fill:#b5553c"/><path d="M97.2 118.4 L101 93 L107.3 94 L103.5 119.4 Z" style="fill:#2f6f8f"/>
        <path d="M86 32 l4 3 l4 -3 M70 22 l3 2 l3 -2"/>
      </g>`, s);
    const dev = mk('rect', { width: 134, height: 134, class: 'develop' }, s);
    const cap = mk('text', { class: 'scrawl', x: 0, y: 72, 'text-anchor': 'middle' }, g);
    cap.textContent = 'Happisburgh';
    cap.style.opacity = 0;
    return {
      g, w: 150, h: 180, async develop() {
        await Promise.all([fade(dev, 1, 0, 3200, lin), drawIn(s.querySelector('.art'), 2600, .7)]);
        await fade(cap, 0, 1, 700);
      }
    };
  }
  function digitalPic(layer) {
    // Peter and Maggie at the Ritz: drawn in, then the pixels arrive, then the real print
    const P = (window.HERO_PHOTOS || {}).ritz;
    const g = mk('g', {}, layer);
    const mount = mk('rect', { x: -104, y: -80, width: 208, height: 172, class: 'print' }, g);
    const s = mk('g', { transform: 'translate(-100 -76)' }, g);
    const lines = mk('g', { class: 'contours grey' }, s);
    if (P) P.d.forEach(d => mk('path', { d }, lines));
    const img = mk('image', { href: 'img/anim_ritz.jpg', x: 0, y: 0, width: 200, height: 152, preserveAspectRatio: 'xMidYMid slice' }, s);
    img.style.opacity = 0;
    const px = mk('g', {}, s), cells = [];
    if (P && P.cells) P.cells.forEach((row, r) => row.forEach((col, c) => {
      const el = mk('rect', { x: c * 20, y: r * 19, width: 20.4, height: 19.4, style: `fill:${col}` }, px);
      el.style.opacity = 0; el.dataset.t = Math.random(); cells.push(el);
    }));
    const name = mk('text', { class: 'filename', x: 0, y: 87, 'text-anchor': 'middle' }, g);
    name.textContent = 'IMG_0412.JPG'; name.style.opacity = 0;
    return {
      g, w: 208, h: 172, async develop() {
        await drawIn(wrapOne(mount), 400, .3);
        await drawIn(lines, 1600, .75);
        await tween(700, p => cells.forEach(c => c.style.opacity = p > +c.dataset.t * .8 ? 1 : 0), lin);
        img.style.opacity = 1; lines.style.opacity = 0;
        await tween(1100, p => cells.forEach(c => c.style.opacity = p > +c.dataset.t ? 0 : 1), lin);
        px.remove();
        await fade(name, 0, 1, 500);
      }
    };
  }
  function phonePic(layer) {
    // Uncle Adam's selfie outside the cottage
    const P = (window.HERO_PHOTOS || {}).selfie;
    const g = mk('g', {}, layer);
    mk('rect', { x: -58, y: -100, width: 116, height: 200, rx: 14, class: 'screenpic' }, g);
    const cp = mk('clipPath', { id: 'selfieclip' }, g);
    mk('rect', { x: -52, y: -88, width: 104, height: 176, rx: 6 }, cp);
    const s = mk('g', { 'clip-path': 'url(#selfieclip)' }, g);
    const lines = mk('g', { class: 'contours light', transform: 'translate(-52 -88)' }, s);
    if (P) P.d.forEach(d => mk('path', { d }, lines));
    const img = mk('image', { href: 'img/anim_selfie.jpg', x: -52, y: -88, width: 104, height: 176, preserveAspectRatio: 'xMidYMid slice' }, s);
    img.style.opacity = 0;
    // a camera-app shutter ring at the bottom of the screen
    const ring = mk('circle', { cx: 0, cy: 76, r: 7, class: 'shutter' }, g);
    const tx = mk('text', { class: 'phonecap', x: 0, y: -91, 'text-anchor': 'middle' }, g);
    tx.textContent = 'Laurel Lodge'; tx.style.opacity = 0;
    return {
      g, w: 116, h: 200, async develop() {
        await drawIn(lines, 1500, .75);
        await tween(220, p => ring.setAttribute('r', 7 - 2.5 * Math.sin(p * Math.PI)));
        await Promise.all([fade(img, 0, 1, 900), fade(lines, 1, 0, 900), fade(ring, 1, 0, 600)]);
        await fade(tx, 0, 1, 600);
      }
    };
  }

  const setT = (g, x, y, s = 1, r = 0) => g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})`);

  async function flash(svg, x, y, strong = .8) {
    const f = mk('circle', { cx: x, cy: y, r: 10, class: 'flash' }, svg);
    await tween(520, p => { f.setAttribute('r', 10 + p * 300); f.style.opacity = strong * (1 - p); }, easeOut);
    f.remove();
  }
  async function puff(svg, x, y) {
    const g = mk('g', {}, svg);
    const cs = [0, 1, 2, 3, 4].map(i => mk('circle', { cx: x + (i - 2) * 5, cy: y, r: 4, class: 'ln thin' }, g));
    await tween(1600, p => cs.forEach((c, i) => {
      c.setAttribute('cy', y - p * (40 + i * 8)); c.setAttribute('cx', x + (i - 2) * (5 + p * 6)); c.setAttribute('r', 4 + p * (8 + i * 2)); c.style.opacity = 1 - p;
    }), easeOut);
    g.remove();
  }

  async function rightLoop() {
    heading(Rt, 'In their own likeness');
    const albumRule = mk('path', { d: 'M40 452 C 120 444 280 460 360 452', class: 'ln thin gold' }, Rt);
    await wait(1400);
    await drawIn(wrapOne(albumRule), 900);
    const LABELS = ['by hand', 'plate camera', 'box camera', 'instant camera', 'digital camera', 'phone'];
    while (true) {
      const layer = mk('g', {}, Rt), thumbs = mk('g', {}, layer), stageL = mk('g', {}, layer), devL = mk('g', {}, layer);
      let dev = null;
      for (let i = 0; i < 6; i++) {
        const newDev = frag([PALETTE, PLATE, BROWNIE, INSTANT, DIGITAL, PHONE][i], devL, { class: 'tool' });
        const dy = [DEV.y - 6, DEV.y - 26, DEV.y, DEV.y - 4, DEV.y, DEV.y - 4][i];
        setT(newDev, DEV.x, dy, [1.05, .9, 1.05, 1.1, 1.1, .92][i]);
        if (dev) drawOut(dev, 550);
        await drawIn(newDev, 1000, .6);
        dev = newDev;
        let pic;
        if (i === 0) {
          pic = silhouettePic(stageL); setT(pic.g, STAGE.x, STAGE.y, 1, -1.5);
          await pic.develop();
        } else if (i === 1) {
          pic = photoPic(stageL, 'hunts', { pad: 10, foot: 18, rx: 4, mountClass: 'card', img: 'img/anim_hunts.jpg', lineClass: 'sepia' });
          setT(pic.g, STAGE.x, STAGE.y, 1, 1.2);
          pic.g.style.opacity = 0;
          await wait(300);
          puff(Rt, DEV.x + 72 * .9, dy - 46 * .9);
          await flash(Rt, DEV.x + 72 * .9, dy - 46 * .9, .85);
          pic.g.style.opacity = 1;
          await pic.develop();
        } else if (i === 2) {
          const lever = newDev.querySelector('.lever');
          await tween(160, p => lever.setAttribute('transform', `rotate(${-28 * Math.sin(p * Math.PI)} 44 20)`));
          pic = photoPic(stageL, 'hudsons', { pad: 8, rx: 0, mountClass: 'deckle', deckle: true, img: 'img/anim_hudsons.jpg', lineClass: 'grey' });
          setT(pic.g, STAGE.x, STAGE.y, 1, -1);
          await pic.develop();
        } else if (i === 3) {
          const btn = newDev.querySelector('.btn');
          await tween(240, p => btn.setAttribute('r', 5 - 1.6 * Math.sin(p * Math.PI)));
          flash(Rt, DEV.x - 30 * 1.1, dy, .5);
          pic = polaroidPic(stageL);
          stageL.parentNode.insertBefore(stageL, devL);
          const slotY = dy + 30 * 1.1;
          await tween(1500, p => setT(pic.g, DEV.x, slotY - 46 + p * 92, .5), lin);
          await tween(900, p => setT(pic.g, DEV.x, lerp(slotY + 46, STAGE.y, p), lerp(.5, 1, p), lerp(0, 2, p)), ease);
          await pic.develop();
        } else if (i === 4) {
          const led = newDev.querySelector('.led');
          for (let k = 0; k < 2; k++) { led.style.fill = '#e06a3c'; await wait(140); led.style.fill = ''; await wait(140); }
          const br = mk('g', { class: 'brackets' }, Rt);
          const bw = 70, bh = 52;
          [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => mk('path', { d: `M${STAGE.x + sx * bw} ${STAGE.y + sy * (bh - 12)} V${STAGE.y + sy * bh} H${STAGE.x + sx * (bw - 12)}`, class: 'ln focus' }, br));
          await tween(500, p => br.setAttribute('transform', `translate(${STAGE.x} ${STAGE.y}) scale(${1.25 - .25 * p}) translate(${-STAGE.x} ${-STAGE.y})`), easeOut);
          await wait(200); br.remove();
          flash(Rt, DEV.x - 36, dy - 21, .6);
          pic = digitalPic(stageL); setT(pic.g, STAGE.x, STAGE.y, 1, .8);
          await pic.develop();
        } else {
          const scrn = newDev.querySelector('.scrn');
          await wait(300);
          await tween(380, p => scrn.style.fillOpacity = .15 + .85 * Math.sin(p * Math.PI));
          pic = phonePic(stageL); setT(pic.g, STAGE.x, STAGE.y, 1, -.6);
          await pic.develop();
        }
        await wait(1100);
        const [sx, sy] = SLOTS[i];
        const s = Math.min(100 / pic.w, 60 / pic.h), rot = [-4, 3, -2, 4, -3, 2][i];
        const cur = pic.g.getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\) scale\(([-\d.]+)\)/);
        const [x0, y0, r0, s0] = cur ? cur.slice(1).map(Number) : [STAGE.x, STAGE.y, 0, 1];
        thumbs.appendChild(pic.g);
        await tween(900, p => setT(pic.g, lerp(x0, sx, p), lerp(y0, sy, p) - Math.sin(p * Math.PI) * 30, lerp(s0, s, p), lerp(r0, rot, p)), ease);
        const lab = mk('text', { class: 'lab', x: sx, y: sy + 43, 'text-anchor': 'middle' }, thumbs);
        lab.textContent = LABELS[i];
        fade(lab, 0, 1, 600);
      }
      if (dev) drawOut(dev, 700);
      if (reduced) return;
      await wait(6000);
      await fade(layer, 1, 0, 1400);
      layer.remove();
      await wait(500);
    }
  }

  /* ---------- defs ---------- */
  const defs = mk('defs', {}, Rt);
  defs.innerHTML = `<filter id="deckle" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>`;

  /* ---------- start, pause when out of view ---------- */
  // run only while a scene is on screen (on a phone the scenes sit below the title card)
  const seen = new Map();
  const io = new IntersectionObserver(es => {
    es.forEach(e => seen.set(e.target, e.isIntersecting));
    paused = ![...seen.values()].some(Boolean);
  }, { threshold: .08 });
  io.observe(scenes.left.wrap); io.observe(scenes.right.wrap);
  document.addEventListener('visibilitychange', () => { if (document.hidden) paused = true; else paused = ![...seen.values()].some(Boolean); });

  const go = () => {
    const ok = place();
    if (!ok) { // too narrow for the side panels: try again if the window grows
      const retry = () => { if (place()) { removeEventListener('resize', retry); go(); } };
      addEventListener('resize', retry); return;
    }
    scenes.left.wrap.classList.add('on'); scenes.right.wrap.classList.add('on');
    leftLoop(); rightLoop();
  };
  const hands = document.fonts && document.fonts.load ? Promise.all(['italic 21px "IM Fell English"', '22px "Pinyon Script"', '19px "La Belle Aurore"', '500 22px "Caveat"', '16px "Special Elite"', '21px "VT323"'].map(f => document.fonts.load(f).catch(() => {}))) : Promise.resolve();
  Promise.race([Promise.all([hands, document.fonts ? document.fonts.ready : null]), new Promise(r => setTimeout(r, 4000))]).then(() => setTimeout(go, reduced ? 0 : 900));
})();
