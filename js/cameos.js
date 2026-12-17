/* Cameos: little characters who wander across the whole page, once each,
   when you reach their part of the story. Drawn in SVG, no images. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const NS = 'http://www.w3.org/2000/svg';
  const INK = '#2b2a26', CREAM = '#f6efe0', SKIN = '#f1d2b4', MUTED = '#6b6457';
  const E = (tag, a = {}, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const lerp = (a, b, p) => a + (b - a) * p;
  const eo = p => 1 - Math.pow(1 - p, 3);
  const ei = p => p * p * p;
  const eio = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const back = p => { const c = 2.2; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const T = (g, x = 0, y = 0, r = 0, sx = 1, sy = sx) => g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
  const rot = (g, r) => { g._r = r; T(g, g._p[0], g._p[1], r); };
  const ST = { stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  const rad = d => d * Math.PI / 180;
  const R = (th, d) => [-d * Math.sin(rad(th)), d * Math.cos(rad(th))];   // (0,d) rotated by th

  // a limb: ink outline under a coloured stroke, pointing down from its pivot
  function limb(p, len, col, w) {
    E('line', { x1: 0, y1: 0, x2: 0, y2: len, stroke: INK, 'stroke-width': w + 3, 'stroke-linecap': 'round' }, p);
    E('line', { x1: 0, y1: 0, x2: 0, y2: len, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, p);
  }

  /* ---------- a person, facing left, feet at 0, about 100 units tall ---------- */
  function fig(par, o) {
    const f = { o }; const g = f.g = E('g', {}, par);
    const leg = (bk) => {
      const hip = E('g', {}, g); hip._p = [bk ? 2 : -1, -44];
      const c = bk ? (o.legsB || o.legs) : o.legs;
      limb(hip, 22, c, o.legW || 7.5);
      const knee = E('g', {}, hip); knee._p = [0, 22];
      limb(knee, 20, c, (o.legW || 7.5) - .5);
      E('path', { d: 'M4 17 Q5 24 0 24 L-11 24 Q-13 19 -6 17 Z', fill: o.shoe || INK, ...ST, 'stroke-width': 1.5 }, knee);
      rot(hip, 0); rot(knee, 0); return { hip, knee };
    };
    const arm = (bk, up) => {
      const sh = E('g', {}, up); sh._p = [bk ? 3 : -1, -27];
      const c = bk ? (o.armsB || o.arms) : o.arms;
      limb(sh, 14, c, o.armW || 6.5);
      const el = E('g', {}, sh); el._p = [0, 14];
      limb(el, 13, c, (o.armW || 6.5) - .5);
      E('circle', { cx: 0, cy: 15, r: 3.4, fill: o.hand || SKIN, ...ST, 'stroke-width': 1.4 }, el);
      rot(sh, 0); rot(el, 0); return { sh, el };
    };
    f.legB = leg(true); f.legF = leg(false);
    const up = f.up = E('g', {}, g); up._p = [0, -44];
    if (o.behind) o.behind(up, f);
    f.armB = arm(true, up);
    E('path', { d: o.torsoD || 'M-9 3 L-10 -25 Q0 -33 10 -25 L9 3 Z', fill: o.top, ...ST }, up);
    if (o.skirt) {
      E('path', { d: o.skirtD || 'M-9 -8 L-21 21 Q0 27 21 21 L9 -8 Z', fill: o.skirt, ...ST }, up);
      if (o.dots) for (const [x, y] of [[-12, 12], [-4, 4], [5, 14], [13, 9], [-15, 19], [1, 20], [12, 19], [-5, -3], [4, -4]]) E('circle', { cx: x, cy: y, r: 1.6, fill: CREAM }, up);
    }
    if (o.front) o.front(up, f);
    const head = f.head = E('g', {}, up); head._p = [0, -30];
    E('line', { x1: 0, y1: 0, x2: 0, y2: -6, stroke: INK, 'stroke-width': 8, 'stroke-linecap': 'round' }, head);
    E('line', { x1: 0, y1: 0, x2: 0, y2: -6, stroke: SKIN, 'stroke-width': 5.5, 'stroke-linecap': 'round' }, head);
    E('ellipse', { cx: 4, cy: -15, rx: 2.6, ry: 3.6, fill: SKIN, ...ST, 'stroke-width': 1.4 }, head);
    E('circle', { cx: -1, cy: -16, r: 11, fill: SKIN, ...ST }, head);
    if (o.hair) o.hair(head);
    E('circle', { cx: -6.5, cy: -17, r: 1.4, fill: INK }, head);
    E('path', { d: 'M-11.5 -17 q-2.8 3 0 4.4', fill: 'none', ...ST, 'stroke-width': 1.4 }, head);
    E('path', { d: o.mouth || 'M-9.5 -9.5 q2 1.6 4.2 0', fill: 'none', ...ST, 'stroke-width': 1.4 }, head);
    E('circle', { cx: -6, cy: -11.5, r: 2.6, fill: '#e59a8c', opacity: .35 }, head);
    if (o.face) o.face(head);
    rot(head, 0);
    f.armF = arm(false, up);
    if (o.top2) o.top2(up, f);
    rot(up, 0); f.bob = 0; f.lean = 0; f.lift = 0;
    return f;
  }
  function walk(f, ph, a = 1, arms = 1) {
    const s = Math.sin(ph), c = -s;
    rot(f.legF.hip, 26 * s * a); rot(f.legB.hip, 26 * c * a);
    rot(f.legF.knee, -Math.max(0, Math.cos(ph)) * 42 * a); rot(f.legB.knee, -Math.max(0, -Math.cos(ph)) * 42 * a);
    if (arms) { rot(f.armF.sh, -22 * s * a * arms); rot(f.armB.sh, -22 * c * a * arms); rot(f.armF.el, 16 * arms); rot(f.armB.el, 16 * arms); }
    f.bob = -Math.abs(Math.cos(ph)) * 2.2 * a;
  }
  function pose(f, p) {
    if ('lf' in p) rot(f.legF.hip, p.lf); if ('kf' in p) rot(f.legF.knee, p.kf);
    if ('lb' in p) rot(f.legB.hip, p.lb); if ('kb' in p) rot(f.legB.knee, p.kb);
    if ('af' in p) rot(f.armF.sh, p.af); if ('ef' in p) rot(f.armF.el, p.ef);
    if ('ab' in p) rot(f.armB.sh, p.ab); if ('eb' in p) rot(f.armB.el, p.eb);
    if ('lean' in p) f.lean = p.lean; if ('hd' in p) rot(f.head, p.hd);
  }
  const POSE_KEYS = ['lf', 'kf', 'lb', 'kb', 'af', 'ef', 'ab', 'eb', 'lean', 'hd'];
  function mix(a, b, p) { const o = {}; for (const k of POSE_KEYS) if (k in a || k in b) o[k] = lerp(a[k] || 0, b[k] || 0, p); return o; }
  function place(f, x, y, s, flip = false) {
    T(f.up, 0, -44 - f.lift, f.lean);
    T(f.g, x, y + f.bob * s, 0, flip ? -s : s, s);
  }
  // where a hand is, in the figure's own units (before place)
  function handAt(f, which) {
    const a = which === 'f' ? f.armF : f.armB, L = f.lean, s0 = a.sh._r, e0 = a.el._r;
    const sx = a.sh._p[0], sy = a.sh._p[1];
    const sp = [-sx * 0 + Math.cos(rad(L)) * sx - Math.sin(rad(L)) * sy, Math.sin(rad(L)) * sx + Math.cos(rad(L)) * sy];
    const e1 = R(L + s0, 14), h1 = R(L + s0 + e0, 15);
    return [sp[0] + e1[0] + h1[0], -44 - f.lift + sp[1] + e1[1] + h1[1]];
  }

  /* ---------- speech bubbles and little effects ---------- */
  function bubble(svg, lines, W) {
    const g = E('g', { opacity: 0 }, svg);
    const box = E('rect', { fill: CREAM, ...ST, 'stroke-width': 1.6 }, g);
    const tail = E('path', { fill: CREAM, stroke: INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, g);
    const cover = E('line', { stroke: CREAM, 'stroke-width': 3 }, g);
    const tx = lines.map((l, i) => { const t = E('text', { x: 0, y: i * 21, 'text-anchor': 'middle', 'font-family': "'EB Garamond', Georgia, serif", 'font-style': 'italic', 'font-size': 18, fill: INK }, g); t.textContent = l; return t; });
    const w = Math.max(...tx.map(t => t.getComputedTextLength())) + 28, h = lines.length * 21 + 13, b = h - 18;
    E('rect', {}, g).remove();
    Object.entries({ x: -w / 2, y: -18, width: w, height: h, rx: 13 }).forEach(([k, v]) => box.setAttribute(k, v));
    return {
      g, show(t, a, z, x, y, s) {
        if (t < a || t > z + 250) { g.setAttribute('opacity', 0); return; }
        const half = w / 2 * s, cx = cl(x, half + 8, W - half - 8), off = cl((x - cx) / s, -w / 2 + 16, w / 2 - 16);
        tail.setAttribute('d', `M${off - 7} ${b} L${off + (off > 0 ? 6 : -6) * .3} ${b + 13} L${off + 7} ${b}`);
        cover.setAttribute('x1', off - 6); cover.setAttribute('x2', off + 6); cover.setAttribute('y1', b); cover.setAttribute('y2', b);
        const p = seg(t, a, a + 280), q = 1 - seg(t, z, z + 250);
        g.setAttribute('opacity', q);
        T(g, cx, y - (b + 13) * s * back(p), 0, s * back(p));
      }
    };
  }
  function FX(svg) {
    const list = [];
    const api = {
      text(str, x, y, o = {}) {
        const el = E('text', { 'text-anchor': 'middle', 'font-family': o.font || "'Cormorant Garamond', Georgia, serif", 'font-style': o.italic ? 'italic' : 'normal', 'font-weight': o.bold ? 700 : 500, 'font-size': o.size || 18, fill: o.fill || INK, 'letter-spacing': o.ls || 0, stroke: o.stroke || 'none', 'stroke-width': o.sw || 0, 'paint-order': 'stroke' }, svg);
        el.textContent = str; list.push({ el, k: 'text', x, y, t: 0, dur: o.dur || 900, dy: o.dy ?? -28, r: o.rot || 0, s: o.s || 1 });
      },
      puff(x, y, r, o = {}) {
        const el = E('circle', { r, fill: o.fill || '#ebe4d4', stroke: INK, 'stroke-width': 1, 'stroke-opacity': .3 }, svg);
        list.push({ el, k: 'puff', x, y, t: 0, dur: o.dur || 1100, vx: o.vx ?? 30, vy: o.vy ?? -20, g: o.grow || 2, op: o.op || .85 });
      },
      heart(x, y, s, o = {}) {
        const el = E('path', { d: 'M0 5 C-11 -3 -7 -13 0 -6 C7 -13 11 -3 0 5 Z', fill: o.fill || '#d4574b', ...ST, 'stroke-width': 1.4 }, svg);
        list.push({ el, k: 'heart', x, y, t: 0, dur: o.dur || 1800, s, dx: o.dx || 0, dy: o.dy ?? -60 });
      },
      tick(dt) {
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i]; p.t += dt; const q = p.t / p.dur;
          if (q >= 1) { p.el.remove(); list.splice(i, 1); continue; }
          if (p.k === 'text') { T(p.el, p.x, p.y + p.dy * eo(q), p.r, p.s * back(cl(q * 3.5))); p.el.setAttribute('opacity', q > .65 ? (1 - q) / .35 : 1); }
          else if (p.k === 'puff') { T(p.el, p.x + p.vx * q, p.y + p.vy * q, 0, 1 + (p.g - 1) * eo(q)); p.el.setAttribute('opacity', p.op * (1 - q)); }
          else { T(p.el, p.x + p.dx * q + Math.sin(q * 9) * 4, p.y + p.dy * eo(q), Math.sin(q * 7) * 10, p.s * back(cl(q * 3))); p.el.setAttribute('opacity', q > .7 ? (1 - q) / .3 : 1); }
        }
      },
      get size() { return list.length; }
    };
    return api;
  }
  const shadowEl = (p) => E('ellipse', { rx: 1, ry: 1, fill: INK, opacity: .13 }, p);
  const shadow = (el, x, y, w, s) => { el.setAttribute('cx', x); el.setAttribute('cy', y); el.setAttribute('rx', w * s); el.setAttribute('ry', 3.2 * s); };

  /* ---------- the engine: one cameo at a time ---------- */
  let layer = null, busy = false; const queue = [];
  function play(scene) {
    if (busy) { queue.push(scene); return; }
    busy = true;
    if (!layer) { layer = document.createElement('div'); layer.className = 'cameo'; layer.setAttribute('aria-hidden', 'true'); document.body.appendChild(layer); }
    const W = innerWidth, H = innerHeight;
    const k = cl(Math.min(W / 1000, H / 760) * 1.12, .56, 1.12);
    const svg = E('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, layer);
    let step, fx;
    if (scene.u && W < 700 && H > W) {
      /* phones: the walkers come round a U. The scene is drawn on one long strip whose
         ground runs down the right edge from halfway up, along the bottom, and up the left
         edge to halfway; three copies of the strip, each bent to its own edge, show it. */
      const g = 8, Hs = Math.round(Math.min(W * .42, 230)), arm = H / 2 - g;
      const c1 = arm, bw = W - 2 * g, c2 = c1 + bw, L = c2 + arm;
      const uid = 'u' + Date.now();
      const defs = E('defs', {}, svg);
      const clip = (id, pts) => { const c = E('clipPath', { id: uid + id, clipPathUnits: 'userSpaceOnUse' }, defs); E('polygon', { points: pts.map(p => p.join(',')).join(' ') }, c); return `url(#${uid + id})`; };
      const cB = clip('b', [[0, H], [Hs, H - Hs], [W - Hs, H - Hs], [W, H]]);
      const cL = clip('l', [[0, H / 2], [Hs, H / 2], [Hs, H - Hs], [0, H]]);
      const cR = clip('r', [[W, H], [W - Hs, H - Hs], [W - Hs, H / 2], [W, H / 2]]);
      const gb = E('g', { 'clip-path': cB }, svg);
      const strip = E('g', { id: uid, transform: `translate(${g - c1} ${H - Hs})` }, gb);
      const inner = E('g', {}, strip);
      strip.removeAttribute('id'); inner.setAttribute('id', uid);
      E('use', { href: '#' + uid, transform: `matrix(0 1 -1 0 ${Hs} ${H - g - c1})` }, E('g', { 'clip-path': cL }, svg));
      E('use', { href: '#' + uid, transform: `matrix(0 -1 1 0 ${W - Hs} ${H - g + c2})` }, E('g', { 'clip-path': cR }, svg));
      fx = FX(inner);
      step = scene({ svg: inner, W: L, H: Hs, k, G: Hs - g, fx, bx: c1, bw });
    } else {
      fx = FX(svg);
      step = scene({ svg, W, H, k, G: H - 8, fx, bx: 0, bw: W });
    }
    let t = 0, last = performance.now();
    requestAnimationFrame(function f(now) {
      const dt = Math.min(50, now - last) * 1.25; last = now; t += dt;
      let done;
      try { done = step(t, dt) === false; } catch (e) { console.error(e); done = true; }
      fx.tick(dt);
      if (done) { svg.remove(); busy = false; const n = queue.shift(); if (n) setTimeout(() => play(n), 1200); return; }
      requestAnimationFrame(f);
    });
  }

  /* =====================================================================
     1. Torquay: Richard's Lambretta, Celia steps into the road
     ===================================================================== */
  const hairCelia = h => {
    E('path', { d: 'M7 -25 Q21 -25 18 -5 Q15 -11 9 -14 Q6 -18 7 -25 Z', fill: '#2a2220', ...ST, 'stroke-width': 1.5 }, h);
    E('path', { d: 'M-12.5 -18 Q-13 -30 0 -29.5 Q12 -29 10.5 -14 Q8 -10 6 -13 Q5 -22 -5 -22.5 Q-10 -22 -12.5 -18 Z', fill: '#2a2220', ...ST, 'stroke-width': 1.5 }, h);
    E('path', { d: 'M6 -28 l6 -4 l0 7 z M6 -28 l7 2 l-4 5 z', fill: '#f3d27a', ...ST, 'stroke-width': 1.2 }, h);
  };
  const hairMaurice = h => {
    E('path', { d: 'M-12 -19 Q-11 -29.5 1 -29 Q12 -28.5 10.5 -15 L7.5 -16 Q5 -23 -4 -23.5 Q-9 -23 -12 -19 Z', fill: '#3b2a20', ...ST, 'stroke-width': 1.5 }, h);
    E('path', { d: 'M-12.5 -20 Q-16 -28 -5 -30 Q3 -31 6 -28', fill: '#3b2a20', ...ST, 'stroke-width': 1.5 }, h);
  };
  const hairRichard = h => {
    E('path', { d: 'M-12 -19 Q-13 -26 -8 -29 L-6 -33 L-3 -29 L1 -33 L3 -29 L8 -31 L8 -26 Q12 -23 10.5 -15 L7.5 -16 Q5 -23 -4 -23.5 Q-9 -23 -12 -19 Z', fill: '#b5793e', ...ST, 'stroke-width': 1.5 }, h);
    E('path', { d: 'M-12 -24 L10 -24', stroke: '#5b4030', 'stroke-width': 2.5 }, h);
    E('ellipse', { cx: -9, cy: -24.5, rx: 4.2, ry: 3, fill: '#a9cfe0', ...ST, 'stroke-width': 1.4 }, h);
  };
  function scooter(par) {
    const g = E('g', {}, par), s = {};
    const MINT = '#9fcfbd';
    const wheel = x => { const w = E('g', {}, g); w._p = [x, -11]; E('circle', { r: 11, fill: INK }, w); E('circle', { r: 5.5, fill: '#d9d4c7', ...ST, 'stroke-width': 1.4 }, w); E('line', { x1: -5, x2: 5, stroke: INK, 'stroke-width': 1.3 }, w); E('line', { y1: -5, y2: 5, stroke: INK, 'stroke-width': 1.3 }, w); rot(w, 0); return w; };
    s.wR = wheel(40); s.wF = wheel(-48);
    E('path', { d: 'M-60 -12 Q-48 -30 -36 -12', fill: MINT, ...ST }, g);
    E('rect', { x: 52, y: -56, width: 17, height: 12, rx: 2.5, fill: '#b5463a', ...ST }, g);
    E('path', { d: 'M56.5 -56 q4 -5 8 0', fill: 'none', ...ST }, g);
    E('path', { d: 'M-4 -9 L62 -9 Q74 -11 71 -24 Q65 -43 32 -43 Q8 -43 0 -31 Z', fill: MINT, ...ST }, g);
    E('path', { d: 'M6 -21 Q36 -16 66 -22', fill: 'none', stroke: CREAM, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
    E('circle', { cx: 69, cy: -28, r: 2.6, fill: '#c8473a', ...ST, 'stroke-width': 1 }, g);
    E('path', { d: 'M-36 -9 L2 -9 L2 -16 L-32 -16 Z', fill: '#e9e0cc', ...ST }, g);
    E('path', { d: 'M-38 -9 Q-48 -33 -42 -60 L-33 -60 Q-34 -33 -26 -16 Z', fill: MINT, ...ST }, g);
    E('path', { d: 'M-38 -60 L-40 -70', ...ST, 'stroke-width': 4.5 }, g);
    E('path', { d: 'M-27 -70 L-24 -80', ...ST, 'stroke-width': 1.6 }, g);
    E('circle', { cx: -23.5, cy: -82, r: 3.2, fill: '#cfd3d6', ...ST, 'stroke-width': 1.3 }, g);
    E('path', { d: 'M-50 -71 L-26 -71', ...ST, 'stroke-width': 3.4 }, g);
    E('circle', { cx: -47, cy: -64, r: 5.8, fill: '#f3d27a', ...ST }, g);
    E('path', { d: 'M-2 -42 Q-2 -48 8 -48 L46 -48 Q52 -47 50 -42 Z', fill: '#6b4a2f', ...ST }, g);
    s.g = g; return s;
  }
  function lambretta({ svg, W, k, G, fx, bx, bw }) {
    const world = E('g', {}, svg);
    const shC = shadowEl(world), shM = shadowEl(world), shS = shadowEl(world);
    const celia = fig(world, { legs: SKIN, legW: 5.5, shoe: '#7a2e24', top: '#d46a52', arms: SKIN, armW: 5.2, skirt: '#d46a52', dots: true, hair: hairCelia });
    const sc = scooter(world);
    const richard = fig(sc.g, {
      legs: '#2f3b4f', top: '#6b4a2f', arms: '#6b4a2f', hair: hairRichard,
      top2: (up, f) => { f.scarf = E('path', { fill: 'none', stroke: '#c9a13a', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, up); }
    });
    const maurice = fig(world, { legs: '#5d6470', top: '#b48a55', arms: '#b48a55', hair: hairMaurice,
      front: up => E('path', { d: 'M-9 -25 L-4 -21 L1 -26', fill: 'none', stroke: CREAM, 'stroke-width': 2.4 }, up) });
    const RIDE_R = { lf: 62, kf: -52, lb: 56, kb: -50, af: 96, ef: -6, ab: 92, eb: -4, lean: -14, hd: 6 };
    const RIDE_M = { lf: 52, kf: -44, lb: 46, kb: -42, af: 64, ef: 34, ab: 58, eb: 38, lean: -6, hd: 0 };
    const STAND = { lf: 0, kf: 0, lb: 0, kb: 0, af: 4, ef: 8, ab: -4, eb: 8, lean: 0, hd: 0 };
    pose(richard, RIDE_R); place(richard, 8, -1, 1);
    const cx = bx + bw * .36, xStop = cx + 96 * k, x0 = W + 110 * k, xOut = -160 * k;
    const bub1 = bubble(svg, ['May I introduce you', 'to the San Remo Hotel?'], W);
    const bub2 = bubble(svg, ['This one seems a bit tricky for me.', 'Better handle this one, Maurice!'], W);
    const bub3 = bubble(svg, ['Hello.'], W);
    let wa = 0, lastX = x0, puffT = 0, puttT = 0, dismounted = false, hearts = false;
    const mStand = cx + 32 * k;
    return (t, dt) => {
      // --- the scooter
      let sx, pitch = 0;
      if (t < 4400) sx = lerp(x0, xStop, eo(seg(t, 0, 4400)) * .98 + seg(t, 0, 4400) * .02);
      else if (t < 11400) sx = xStop;
      else sx = lerp(xStop, xOut, ei(seg(t, 11400, 14600)));
      if (t > 3700 && t < 4700) pitch = -3.2 * Math.sin(Math.PI * seg(t, 3700, 4700));
      if (t > 11300 && t < 12000) pitch = 2.4 * Math.sin(Math.PI * seg(t, 11300, 12000));
      const moving = Math.abs(sx - lastX) > .05;
      const bobS = (t < 11400 || moving) ? Math.sin(t / 55) * .9 : 0;
      wa += (sx - lastX) / (11 * k) * 57.3; lastX = sx;
      rot(sc.wR, wa); rot(sc.wF, wa);
      sc.g.setAttribute('transform', `translate(${sx} ${G + bobS}) scale(${k}) rotate(${pitch} -48 0)`);
      shadow(shS, sx + 4 * k, G + 1, 66, k);
      // exhaust
      puffT -= dt; puttT -= dt;
      if (sx < W + 40 && sx > -60 && puffT <= 0) { fx.puff(sx + 74 * k, G - 7 * k, (moving ? 4 : 2.6) * k, { vx: (moving ? 46 : 22) * k, vy: -16 * k, dur: moving ? 900 : 1300 }); puffT = moving ? 110 : 420; }
      if (sx < W - 20 && sx > 20 && puttT <= 0) { fx.text(moving ? 'putt putt' : 'putt…', sx + 80 * k, G - 22 * k, { italic: true, size: 15 * k, fill: MUTED, dur: 1000, dy: -18 * k }); puttT = moving ? 900 : 1700; }
      // Richard's scarf flutters
      const fl = Math.sin(t / 90) * 3, fl2 = Math.sin(t / 70 + 1) * 4;
      richard.scarf.setAttribute('d', `M2 -26 Q12 ${-31 + fl} 22 ${-27 + fl2 * .6} Q30 ${-23 + fl} 38 ${-28 + fl2}`);
      // Richard: turns to Maurice, then shrugs and waves off
      let rp = { ...RIDE_R };
      if (t > 7300 && t < 9900) rp.hd = -10;
      richard.head.setAttribute('transform', `translate(0 -30) rotate(${rp.hd}) scale(${t > 7300 && t < 9900 ? -1 : 1} 1)`);
      pose(richard, { ...rp, hd: rp.hd });
      richard.head.setAttribute('transform', `translate(0 -30) rotate(${rp.hd}) scale(${t > 7300 && t < 9900 ? -1 : 1} 1)`);
      richard.lift = (t > 10300 && t < 11100) ? Math.sin(Math.PI * seg(t, 10300, 11100)) * 4 : 0;
      if (t > 12500) pose(richard, { af: 140 + Math.sin(t / 90) * 18, ef: 20 });
      place(richard, 8, -1, 1);
      bub2.show(t, 7400, 9700, sx + 4 * k, G - 112 * k, k);

      // --- Celia: walks in, turns, steps into the road
      let ccx, cflip = true;
      celia.bob = 0;
      if (t < 3300) { ccx = lerp(-40 * k, cx - 14 * k, seg(t, 0, 3300)); walk(celia, t / 170, .9); }
      else if (t < 3800) { ccx = lerp(cx - 14 * k, cx, eo(seg(t, 3300, 3800))); walk(celia, t / 130, .7 * (1 - seg(t, 3300, 3800))); }
      else ccx = cx;
      if (t >= 3600 && t < 12600) {
        const up = seg(t, 3600, 3950), down = seg(t, 5600, 6100);
        const wave = Math.sin(t / 95) * 10 * (1 - down);
        pose(celia, { lf: 0, kf: 0, lb: 0, kb: 0, ab: -6, eb: 10, af: lerp(4, 158 + wave, up * (1 - down)), ef: lerp(8, -28, up), lean: 3 * up * (1 - down), hd: -4 * up });
      }
      if (t >= 12600) { cflip = false; ccx = cx - (t - 12900) / 1000 * 92 * k * (t > 12900); walk(celia, t / 165, .85); pose(celia, { ab: -38, eb: 0 }); }
      if (t > 10200 && t < 12600) pose(celia, { af: 8, ef: 30, hd: -8 + Math.sin(t / 160) * 3 });
      place(celia, ccx, G, k, cflip);
      shadow(shC, ccx, G + 1, 13, k);
      bub1.show(t, 4200, 7000, ccx + 2 * k, G - 110 * k, k);

      // --- Maurice: riding pillion, hops off, walks off with Celia
      let mx, my, mflip = false;
      if (t < 9900) { mx = sx + 36 * k; my = G - 1 * k + bobS; pose(maurice, RIDE_M); maurice.bob = 0; }
      else if (t < 10700) {
        if (!dismounted) { dismounted = true; world.insertBefore(maurice.g, sc.g); world.insertBefore(shM, sc.g); }
        const p = eio(seg(t, 9900, 10700)); mx = lerp(xStop + 36 * k, mStand, p); my = G - 1 * k - Math.sin(Math.PI * p) * 34 * k;
        pose(maurice, mix(RIDE_M, { ...STAND, af: 30, ab: 40, lf: -10, lb: 12 }, cl(p * 1.6))); maurice.bob = 0;
      } else if (t < 12600) {
        mx = mStand; my = G; pose(maurice, { ...STAND, af: lerp(30, 6, seg(t, 10700, 11000)), hd: 4 }); maurice.bob = 0;
        if (t > 10700 && t < 11000) maurice.bob = Math.sin(Math.PI * seg(t, 10700, 11000)) * 3;
      } else { mx = mStand - (t - 12900) / 1000 * 92 * k * (t > 12900); my = G; walk(maurice, t / 165 + 2.2, .85); pose(maurice, { af: 34, ef: 4 }); }
      place(maurice, mx, my, k, mflip);
      shadow(shM, mx, G + 1, 13, k);
      bub3.show(t, 10750, 11900, mx - 2 * k, G - 110 * k, k);
      if (t > 11950 && !hearts) { hearts = true; const hx = (cx + mStand) / 2; fx.heart(hx, G - 92 * k, 1.5 * k, { dy: -70 * k }); setTimeout(() => fx.heart(hx - 16 * k, G - 84 * k, .9 * k, { dy: -60 * k, dx: -10 * k }), 180); setTimeout(() => fx.heart(hx + 16 * k, G - 86 * k, 1 * k, { dy: -64 * k, dx: 10 * k }), 340); }
      return !(t > 15000 && mx < -60 * k && ccx < -60 * k);
    };
  }

  /* =====================================================================
     2. Maurice's Rabbits chase a tennis ball round the screen
     ===================================================================== */
  function rabbit(par, o = {}) {
    const g = E('g', {}, par), r = { g };
    const FUR = o.fur || '#b9a58c';
    E('ellipse', { cx: 11, cy: -5, rx: 9, ry: 5, fill: FUR, ...ST, 'stroke-width': 1.6 }, g);
    E('ellipse', { cx: 3, cy: -14, rx: 15, ry: 11.5, fill: FUR, ...ST, 'stroke-width': 1.8 }, g);
    E('circle', { cx: 18, cy: -16, r: 5, fill: '#fbf7ee', ...ST, 'stroke-width': 1.4 }, g);
    const head = r.head = E('g', {}, g); head._p = [-9, -21];
    const ear = (dx, a, c) => { const e = E('g', {}, head); e._p = [dx, -6]; E('ellipse', { cx: 0, cy: -10, rx: 3.6, ry: 11, fill: c, ...ST, 'stroke-width': 1.5 }, e); E('ellipse', { cx: -.4, cy: -10, rx: 1.6, ry: 7.5, fill: '#e9b3ac' }, e); rot(e, a); return e; };
    r.earB = ear(3, 22, o.furB || '#a8947b'); r.earF = ear(-1, 8, FUR);
    E('circle', { cx: -3, cy: 0, r: 9.5, fill: FUR, ...ST, 'stroke-width': 1.8 }, head);
    if (o.band) E('path', { d: 'M-8 -6.5 Q-2 -9.5 5 -6', fill: 'none', stroke: '#c8473a', 'stroke-width': 3.2, 'stroke-linecap': 'round' }, head);
    E('circle', { cx: -8, cy: -1.5, r: 1.8, fill: INK }, head); E('circle', { cx: -8.6, cy: -2.2, r: .6, fill: '#fff' }, head);
    r.nose = E('circle', { cx: -12.2, cy: 2, r: 1.7, fill: '#d98b86' }, head);
    E('path', { d: 'M-12 3 L-20 1 M-12 3.5 L-19 5', stroke: INK, 'stroke-width': .7, opacity: .6 }, head);
    rot(head, 0);
    E('ellipse', { cx: -9, cy: -2, rx: 4.5, ry: 3, fill: FUR, ...ST, 'stroke-width': 1.4 }, g);
    if (o.racket) { const rk = E('g', { transform: 'translate(-10 -4) rotate(-35)' }, g); E('line', { x1: 0, y1: 0, x2: 0, y2: -14, stroke: '#8a5a34', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, rk); E('ellipse', { cx: 0, cy: -22, rx: 6, ry: 8.5, fill: 'rgba(246,239,224,.5)', stroke: '#2f5d43', 'stroke-width': 2 }, rk); for (const d of [-3, 0, 3]) { E('line', { x1: d, y1: -29, x2: d, y2: -15, stroke: INK, 'stroke-width': .5, opacity: .6 }, rk); E('line', { x1: -5, y1: -22 + d * 1.5, x2: 5, y2: -22 + d * 1.5, stroke: INK, 'stroke-width': .5, opacity: .6 }, rk); } }
    return r;
  }
  function tennis({ svg, W, H, k, G, fx }) {
    const world = E('g', {}, svg);
    const R0 = 9 * k, floor = G - R0;
    const bunnies = [{ o: { racket: true, band: true } }, { o: { fur: '#c8b69c' } }, { o: { fur: '#a99579', furB: '#968266' } }].map((b, i) => ({ ...b, sh: shadowEl(world), r: rabbit(world, b.o), x: W + 60 * k + i * 70 * k, ph: i * .33, dir: -1, start: 1700 + i * 380, s: k * (i === 0 ? 1.75 : 1.55 - i * .06), pause: 0 }));
    const bsh = shadowEl(world);
    const ball = E('g', {}, svg);
    E('circle', { r: 9, fill: '#d7e24a', ...ST, 'stroke-width': 1.6 }, ball);
    E('path', { d: 'M-6 -6.5 Q0 0 -6 6.5 M6 -6.5 Q0 0 6 6.5', fill: 'none', stroke: '#fbf7ee', 'stroke-width': 1.6 }, ball);
    let x = W + 20, y = H * .3, vx = -Math.max(W / 2.6, 300), vy = -120, spin = 0, sq = 0, walls = 0, gone = false;
    const gr = 1500;
    return (t, dt) => {
      const d = dt / 1000;
      if (!gone) {
        vy += gr * d; x += vx * d; y += vy * d; spin += vx * d * 3;
        if (y > floor) { y = floor; vy = -Math.max(Math.abs(vy) * .8, Math.min(H * 1.25, 820)); sq = 1; fx.text('pock!', x, floor - 14 * k, { italic: true, size: 16 * k, fill: '#2f5d43', dur: 700, dy: -20 * k }); }
        if (walls < 2 && x < R0 + 4 && vx < 0) { x = R0 + 4; vx = -vx; walls++; sq = .8; fx.text('pock!', x + 18 * k, y, { italic: true, size: 16 * k, fill: '#2f5d43', dur: 700, dy: -16 * k }); }
        if (walls < 2 && x > W - R0 - 4 && vx > 0) { x = W - R0 - 4; vx = -vx; walls++; sq = .8; fx.text('pock!', x - 18 * k, y, { italic: true, size: 16 * k, fill: '#2f5d43', dur: 700, dy: -16 * k }); }
        if (x < -40) gone = true;
      }
      sq = Math.max(0, sq - d * 6);
      const nearFloor = y > floor - 2;
      T(ball, x, y + (nearFloor ? sq * 3 * k : 0), spin, k * (1 + sq * .35), k * (1 - sq * .3));
      shadow(bsh, x, G + 1, 8 * (1 - cl((floor - y) / (H * .8)) * .7), k);
      // the rabbits give chase
      let allOut = true;
      bunnies.forEach((b, i) => {
        if (t < b.start) { b.r.g.setAttribute('opacity', 0); allOut = false; return; }
        b.r.g.setAttribute('opacity', 1);
        const target = gone ? -200 * k : x + (i + 1) * 70 * k * (vx < 0 ? 1 : -1);
        const want = Math.sign(target - b.x) || b.dir;
        // the last rabbit stops for a moment in the middle to look at you
        if (i === 2 && gone && !b.done && b.x < W * .55 && b.x > W * .2) { b.pause += dt; if (b.pause > 1600) b.done = true; }
        const paused = i === 2 && gone && !b.done && b.pause > 0;
        if (Math.abs(target - b.x) > 10 * k && !paused) { if (want !== b.dir) b.dir = want; b.ph += dt / 430; b.x += b.dir * (gone ? 300 : 250) * k * d * (1 + i * .05); }
        else if (!paused) b.ph = Math.round(b.ph);
        const p = b.ph % 1, hop = paused ? 0 : Math.sin(Math.PI * p);
        const stretch = 1 + hop * .14;
        T(b.r.g, b.x, G - hop * 24 * k, -b.dir * hop * 8 * (p < .5 ? 1 : -1) * -1, b.s * stretch * (b.dir < 0 ? 1 : -1), b.s / stretch);
        rot(b.r.earF, 8 - hop * 22 + (paused ? Math.sin(t / 120) * 10 : 0)); rot(b.r.earB, 22 - hop * 26 + (paused ? Math.sin(t / 150 + 1) * 8 : 0));
        b.r.nose.setAttribute('cx', -12.2 + (paused ? Math.sin(t / 40) * .8 : 0));
        rot(b.r.head, paused ? -6 : 0);
        shadow(b.sh, b.x, G + 1, 14 * (1 - hop * .4), b.s);
        if (b.x > -50 * k) allOut = false;
      });
      return !(gone && allOut);
    };
  }

  /* =====================================================================
     3. A flock of Cotswold sheep; one stops to stare at you
     ===================================================================== */
  function sheep(par) {
    const g = E('g', {}, par), s = { g };
    const WOOL = '#f2ead8';
    s.legs = [-15, -7, 9, 17].map((x, i) => { const l = E('g', {}, g); l._p = [x, -15]; E('line', { x1: 0, y1: 0, x2: 0, y2: 15, stroke: i % 2 ? '#3a352e' : '#4a443b', 'stroke-width': 3.6, 'stroke-linecap': 'round' }, l); rot(l, 0); return l; });
    const body = s.body = E('g', {}, g);
    const blobs = [[-19, -24, 8], [-11, -31, 9], [-1, -34, 9.5], [9, -33, 9], [18, -28, 8.5], [22, -20, 7], [14, -16, 8], [2, -15, 9], [-10, -16, 8.5], [-20, -18, 7], [0, -24, 13]];
    blobs.forEach(([x, y, r]) => E('circle', { cx: x, cy: y, r: r + 2, fill: INK }, body));
    blobs.forEach(([x, y, r]) => E('circle', { cx: x, cy: y, r, fill: WOOL }, body));
    E('circle', { cx: 25, cy: -22, r: 3, fill: WOOL, ...ST, 'stroke-width': 1.5 }, body);
    const head = s.head = E('g', {}, g); head._p = [-22, -27];
    const prof = s.prof = E('g', {}, head);
    E('ellipse', { cx: 5, cy: -2, rx: 6, ry: 2.6, fill: '#e7dcc6', ...ST, 'stroke-width': 1.4, transform: 'rotate(25 5 -2)' }, prof);
    E('ellipse', { cx: -6, cy: 3, rx: 7.5, ry: 6.5, fill: '#efe5d1', ...ST, 'stroke-width': 1.7, transform: 'rotate(-25 -6 3)' }, prof);
    [[-3, -4, 4], [-8, -5, 3.6], [1, -1, 3.6]].forEach(([x, y, r]) => { E('circle', { cx: x, cy: y, r: r + 1.6, fill: INK }, prof); });
    [[-3, -4, 4], [-8, -5, 3.6], [1, -1, 3.6]].forEach(([x, y, r]) => { E('circle', { cx: x, cy: y, r, fill: WOOL }, prof); });
    s.eye = E('ellipse', { cx: -9, cy: 2, rx: 1.4, ry: 1.4, fill: INK }, prof);
    E('path', { d: 'M-13.5 6.5 q1.5 1 3 0', fill: 'none', ...ST, 'stroke-width': 1.2 }, prof);
    const fr = s.front = E('g', { opacity: 0 }, head);
    E('ellipse', { cx: -11, cy: -2, rx: 5.5, ry: 2.4, fill: '#e7dcc6', ...ST, 'stroke-width': 1.4, transform: 'rotate(-20 -11 -2)' }, fr);
    E('ellipse', { cx: 9, cy: -2, rx: 5.5, ry: 2.4, fill: '#e7dcc6', ...ST, 'stroke-width': 1.4, transform: 'rotate(20 9 -2)' }, fr);
    E('ellipse', { cx: -1, cy: 4, rx: 7, ry: 8.5, fill: '#efe5d1', ...ST, 'stroke-width': 1.7 }, fr);
    [[-5, -4, 3.8], [3, -4, 3.8], [-1, -7, 4]].forEach(([x, y, r]) => E('circle', { cx: x, cy: y, r: r + 1.6, fill: INK }, fr));
    [[-5, -4, 3.8], [3, -4, 3.8], [-1, -7, 4]].forEach(([x, y, r]) => E('circle', { cx: x, cy: y, r, fill: WOOL }, fr));
    s.eyesF = [E('ellipse', { cx: -4, cy: 3, rx: 1.5, ry: 1.5, fill: INK }, fr), E('ellipse', { cx: 2, cy: 3, rx: 1.5, ry: 1.5, fill: INK }, fr)];
    E('path', { d: 'M-3 9.5 q2 1.6 4 0', fill: 'none', ...ST, 'stroke-width': 1.2 }, fr);
    rot(head, 0);
    return s;
  }
  function flock({ svg, W, k, G, fx, bx, bw }) {
    const world = E('g', {}, svg);
    const N = bw < 600 ? 5 : 7, star = Math.floor(N / 2);
    const sp = 64 * k, speed = 120 * k * Math.pow(W / bw, .6);
    const F = [];
    for (let i = 0; i < N; i++) { const sh = shadowEl(world); F.push({ sh, s: sheep(world), x: W + 50 * k + i * sp + rnd(-8, 8) * k, ph: rnd(0, 6), sc: k * rnd(.88, 1.06), st: 0 }); }
    F[star].sc = k * 1.02;
    const bub = bubble(svg, ['Baa.'], W);
    let tStop = -1, startled = false;
    return (t, dt) => {
      let out = true;
      F.forEach((f, i) => {
        let v = speed * (1 + Math.sin(i * 1.7) * .05), trot = 1;
        if (i === star) {
          if (tStop < 0 && f.x < bx + bw * .5) tStop = t;
          if (tStop >= 0) {
            const u = t - tStop;
            if (u < 3200) { v = speed * (1 - seg(u, 0, 400)); trot = 1 - seg(u, 0, 400); }
            else if (u < 3600) { v = 0; trot = 0; }
            else { v = speed * 2.6; trot = 1.8; if (!startled) { startled = true; fx.text('!', f.x - 10 * k, G - 64 * k, { bold: true, size: 30 * k, dur: 700, dy: -16 * k }); } }
            // look at you, blink, baa
            const look = u > 500 && u < 3200;
            f.s.prof.setAttribute('opacity', look ? 0 : 1); f.s.front.setAttribute('opacity', look ? 1 : 0);
            const blink = (u > 1500 && u < 1620) || (u > 2500 && u < 2600);
            f.s.eyesF.forEach(e => e.setAttribute('ry', blink ? .2 : 1.5));
            bub.show(t, tStop + 1700, tStop + 2900, f.x - 20 * k, G - 52 * k * (f.sc / k), k);
          }
        }
        f.x -= v * dt / 1000;
        f.ph += dt / 1000 * 9 * (v / speed || 0);
        const sw = Math.sin(f.ph) * 22 * cl(trot);
        f.s.legs.forEach((l, j) => rot(l, (j % 2 ? sw : -sw) * (j < 2 ? 1 : .9)));
        const hop = i === star && startled ? Math.abs(Math.sin(f.ph * .5)) * 10 : Math.abs(Math.sin(f.ph)) * 2.2 * cl(trot);
        T(f.s.g, f.x, G - hop * k, i === star && startled ? -6 : 0, f.sc);
        T(f.s.body, 0, Math.sin(f.ph * 2) * .8 * cl(trot));
        rot(f.s.head, Math.sin(f.ph * .5 + i) * 4 * cl(trot));
        shadow(f.sh, f.x, G + 1, 24, f.sc);
        if (f.x > -60 * k) out = false;
      });
      if (t > 900 && t < 1000 && !F._b) { F._b = 1; fx.text('baa', bx + bw - 60 * k, G - 70 * k, { italic: true, size: 16 * k, fill: MUTED, dur: 1100 }); }
      return !out;
    };
  }

  /* =====================================================================
     4. John Cook, butler: glides in, consults the watch, bows
     ===================================================================== */
  function butlerScene({ svg, W, k, G, fx, bx, bw }) {
    const world = E('g', {}, svg);
    const sh = shadowEl(world);
    const b = fig(world, {
      legs: '#7c7d80', shoe: '#141312', top: '#1f1e1c', arms: '#1f1e1c', armW: 6.5,
      hair: h => { E('path', { d: 'M-12 -19 Q-11 -29.5 1 -29.5 Q12 -29 10.5 -15 L7.5 -16 Q6 -23 -2 -24 L-2 -26 L-4 -23.5 Q-9 -23 -12 -19 Z', fill: '#4b4640', ...ST, 'stroke-width': 1.5 }, h); },
      face: h => { E('path', { d: 'M-13 -11.5 q3.5 -2.6 7 -.4 q-3.5 3 -7 .4 Z', fill: '#4b4640', ...ST, 'stroke-width': 1 }, h); },
      mouth: 'M-9 -8.5 l3 0',
      behind: up => E('path', { d: 'M6 -4 L16 26 L9 25 L2 3 Z', fill: '#1f1e1c', ...ST }, up),
      front: up => { E('path', { d: 'M-10 -25 L-2.5 -25 L-8.5 -6 Z', fill: '#fbf7ee', ...ST, 'stroke-width': 1.4 }, up); E('path', { d: 'M-12 -28 L-7 -25.5 L-12 -23 Z M-2.5 -28 L-7 -25.5 L-2.5 -23 Z', fill: INK }, up); }
    });
    // stripes on the trousers
    [b.legF.hip, b.legB.hip].forEach(h => E('line', { x1: -1.5, y1: 2, x2: -1.5, y2: 21, stroke: '#5b5c5f', 'stroke-width': .9 }, h));
    const tray = E('g', {}, world);
    E('ellipse', { cx: 0, cy: 0, rx: 19, ry: 3.6, fill: '#cfd3d6', ...ST, 'stroke-width': 1.5 }, tray);
    E('ellipse', { cx: 0, cy: -.8, rx: 14, ry: 2, fill: '#e8ebec' }, tray);
    const spark = E('path', { d: 'M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2 Z', fill: '#fff', stroke: '#cfd3d6', 'stroke-width': .6, opacity: 0 }, tray);
    const watch = E('g', {}, world);
    E('path', { d: 'M3 2 q8 6 14 0', fill: 'none', stroke: '#b08d4a', 'stroke-width': 1.3, 'stroke-dasharray': '1.6 1.4' }, watch);
    const lid = E('ellipse', { cx: 0, cy: -2, rx: 5.4, ry: 5.4, fill: '#d4b25a', ...ST, 'stroke-width': 1.3 }, watch);
    E('circle', { cx: 0, cy: -2, r: 5.4, fill: '#d4b25a', ...ST, 'stroke-width': 1.3 }, watch);
    const dial = E('circle', { cx: 0, cy: -2, r: 4, fill: CREAM, opacity: 0 }, watch);
    const hand = E('line', { x1: 0, y1: -2, x2: 0, y2: -5.4, stroke: INK, 'stroke-width': .9, opacity: 0 }, watch);
    E('circle', { cx: 0, cy: -8.4, r: 1.3, fill: '#d4b25a', ...ST, 'stroke-width': .8 }, watch);
    const xMid = bx + bw * .5, x0 = W + 60 * k, xOut = -80 * k;
    const TRAY = { af: 6, ef: 98 };
    let ticks = 0;
    const bub = bubble(svg, ['Ahem.'], W);
    return (t, dt) => {
      let x, glide = 0;
      if (t < 4200) { x = lerp(x0, xMid, eo(seg(t, 0, 4200)) * .9 + seg(t, 0, 4200) * .1); glide = 1 - seg(t, 3600, 4200); }
      else if (t < 9400) x = xMid;
      else { x = lerp(xMid, xOut, ei(seg(t, 9400, 12600)) * .7 + seg(t, 9400, 12600) * .3); glide = seg(t, 9400, 9800); }
      // tiny quick steps, perfectly level body
      walk(b, t / 70, .28 * glide, 0); b.bob = 0;
      let p = { ...TRAY, ab: -3, eb: 6, lean: 0, hd: 7 };
      // take the watch out, look at it, put it back
      const lift = seg(t, 4700, 5200) * (1 - seg(t, 7000, 7500));
      p.ab = lerp(-3, 58, lift); p.eb = lerp(6, 92, lift); p.hd = lerp(7, -6, lift);
      // a deep bow, the tray kept dead level
      const bow = Math.sin(Math.PI * seg(t, 7800, 9200));
      p.lean = -42 * bow; p.hd += 10 * bow; p.af = TRAY.af + 42 * bow; p.ef = TRAY.ef;
      pose(b, p);
      place(b, x, G, k);
      shadow(sh, x, G + 1, 14, k);
      const hf = handAt(b, 'f'), hb = handAt(b, 'b');
      const tx = x + hf[0] * k - 9 * k, ty = G + (hf[1] - 4) * k;
      T(tray, tx, ty, 0, k);
      const onTray = [tx - 4 * k, ty - 4 * k], inHand = [x + hb[0] * k - 3 * k, G + (hb[1] - 3) * k];
      const wx = lerp(onTray[0], inHand[0], lift), wy = lerp(onTray[1], inHand[1], lift) - Math.sin(Math.PI * lift) * 6 * k;
      T(watch, wx, wy, 0, k * (1 + lift * .35));
      const open = seg(t, 5300, 5500) * (1 - seg(t, 6800, 6950));
      lid.setAttribute('cy', -2 - open * 9); lid.setAttribute('ry', 5.4 * (1 - open * .75));
      dial.setAttribute('opacity', open); hand.setAttribute('opacity', open);
      hand.setAttribute('transform', `rotate(${t / 10} 0 -2)`);
      if (open > .9 && t > 5600 + ticks * 520 && ticks < 2) { fx.text(ticks % 2 ? 'tock' : 'tick', wx + (ticks % 2 ? 26 : -22) * k, wy - 18 * k, { italic: true, size: 17 * k, fill: '#b08d4a', dur: 900, dy: -18 * k }); ticks++; }
      const sp = (t % 2600) / 2600; spark.setAttribute('opacity', sp < .15 ? Math.sin(sp / .15 * Math.PI) : 0); T(spark, 9 - sp * 2, -2, sp * 200, 1);
      bub.show(t, 4300, 4700 + 300, x - 6 * k, G - 112 * k, k);
      return t < 12800;
    };
  }

  /* =====================================================================
     5. Radwinter: the crow-scaring boy, and a flurry of crows
     ===================================================================== */
  function crow(par) {
    const g = E('g', {}, par), c = { g };
    c.wB = E('g', {}, g); c.wB._p = [3, -3];
    E('path', { d: 'M0 0 Q-5 -17 -17 -24 Q-14 -14 -16 -9 Q-6 -8 6 1 Z', fill: '#34312d' }, c.wB);
    E('path', { d: 'M11 -1 L26 -6 L25 1 L26 5 Z', fill: '#1d1c1a' }, g);
    E('ellipse', { cx: 1, cy: 0, rx: 13.5, ry: 7, fill: '#1d1c1a' }, g);
    E('circle', { cx: -12, cy: -3.5, r: 6.2, fill: '#1d1c1a' }, g);
    E('path', { d: 'M-17 -5 L-26 -2 L-17 0.5 Z', fill: '#4a4640' }, g);
    E('circle', { cx: -13.5, cy: -4.6, r: 1.3, fill: '#e8e0cc' }, g);
    c.wF = E('g', {}, g); c.wF._p = [2, -3];
    E('path', { d: 'M0 0 Q-4 -19 -18 -28 Q-15 -17 -18 -11 Q-6 -9 8 2 Z M-18 -28 l-3 4 M-18 -20 l-4 2', fill: '#141312', stroke: '#141312', 'stroke-width': 1 }, c.wF);
    rot(c.wB, 0); rot(c.wF, 0);
    return c;
  }
  function crows({ svg, W, H, k, G, fx }) {
    const world = E('g', {}, svg);
    const birdsG = E('g', {}, world);
    const sh = shadowEl(world);
    const boy = fig(world, {
      legs: '#6d553a', shoe: '#3b2a20', top: '#d9c9a0', arms: '#d9c9a0', skirt: '#d9c9a0', skirtD: 'M-9 -8 L-14 12 Q0 15 14 12 L9 -8 Z',
      hair: h => { E('path', { d: 'M-12 -18 Q-14 -15 -11 -14 M9 -16 Q12 -13 10 -11', fill: 'none', stroke: '#8a5a34', 'stroke-width': 2.5 }, h); E('path', { d: 'M-13 -21 Q-12 -31.5 1 -30.5 Q11.5 -29.5 11 -20 Z', fill: '#6b4a2f', ...ST, 'stroke-width': 1.5 }, h); E('path', { d: 'M-12 -21 L-21 -19 Q-15 -16.5 -9 -19.5', fill: '#5b3e27', ...ST, 'stroke-width': 1.4 }, h); },
      mouth: 'M-10 -10 q2 2.6 4.4 .2'
    });
    const clap = E('g', {}, world);
    E('line', { x1: 0, y1: 0, x2: 0, y2: -9, stroke: '#8a5a34', 'stroke-width': 3, 'stroke-linecap': 'round' }, clap);
    const b1 = E('rect', { x: -4, y: -23, width: 8, height: 14, rx: 1.5, fill: '#c19a62', ...ST, 'stroke-width': 1.4 }, clap);
    const b2 = E('rect', { x: -4, y: -23, width: 8, height: 14, rx: 1.5, fill: '#a77f49', ...ST, 'stroke-width': 1.4 }, clap);
    const N = W < 600 ? 26 : 46, birds = [];
    for (let i = 0; i < N; i++) {
      const c = crow(birdsG), fromX = rnd(-.05, 1.05) * W;
      const ang = rnd(-.95, .95) + (fromX < W * .3 ? .35 : 0);
      const sp = rnd(.75, 1.35) * Math.max(H, 600) * 1.05;
      birds.push({ c, x: fromX, y: G + rnd(-10, 40) * k, vx: Math.sin(ang) * sp * .75, vy: -Math.cos(ang) * sp, delay: 520 + rnd(0, 420), f: rnd(15, 22), ph: rnd(0, 6), s: k * rnd(.7, 1.3) });
    }
    const feathers = [];
    const x0 = -60 * k, x1 = W + 80 * k;
    let caws = 0, clacks = 0;
    return (t, dt) => {
      const d = dt / 1000;
      // screen shake as the flurry goes up
      const shake = t > 540 && t < 1200 ? (1 - seg(t, 540, 1200)) * 4 : 0;
      T(world, rnd(-shake, shake), rnd(-shake, shake));
      // the boy runs across, swinging his clapper
      const bx = lerp(x0, x1, seg(t, 0, 3800));
      walk(boy, t / 62, 1.45, 1); pose(boy, { lean: -12, hd: -6, af: 150 + Math.sin(t / 45) * 25, ef: 10 });
      place(boy, bx, G, k, true);
      shadow(sh, bx, G + 1, 13, k);
      const hp = handAt(boy, 'f');
      const cxp = bx - hp[0] * k, cyp = G + boy.bob * k + hp[1] * k;
      const flap = Math.sin(t / 30) * 22;
      T(clap, cxp, cyp, -(150 + Math.sin(t / 45) * 25) + 180, k);
      b1.setAttribute('transform', `rotate(${flap} 0 -9)`); b2.setAttribute('transform', `rotate(${-flap} 0 -9)`);
      if (t > 150 + clacks * 330 && clacks < 9 && bx < W) { fx.text('CLACK!', cxp + rnd(-14, 14) * k, cyp - 30 * k, { bold: true, size: 17 * k, fill: '#8a5a34', dur: 600, dy: -22 * k, rot: rnd(-14, 14), font: "'Cinzel', Georgia, serif" }); clacks++; }
      // the crows
      birds.forEach(b => {
        if (t < b.delay) { b.c.g.setAttribute('opacity', 0); return; }
        b.c.g.setAttribute('opacity', 1);
        b.vx += Math.sin(t / 300 + b.ph) * 40 * d; b.vy -= 160 * d;
        b.x += b.vx * d; b.y += b.vy * d;
        const fl = Math.sin(t / 1000 * b.f * Math.PI * 2 + b.ph);
        b.c.wF.setAttribute('transform', `translate(2 -3) scale(1 ${fl.toFixed(2)})`);
        b.c.wB.setAttribute('transform', `translate(3 -3) scale(1 ${(fl * .85).toFixed(2)})`);
        const right = b.vx > 0, tilt = Math.atan2(b.vy, Math.abs(b.vx)) * 57.3 * .45;
        T(b.c.g, b.x, b.y, right ? tilt : -tilt, right ? -b.s : b.s, b.s);
        if (!b.fe && b.y < H * .55 && Math.random() < .5) { b.fe = 1; feathers.push({ x: b.x, y: b.y, ph: rnd(0, 6), vy: rnd(38, 70) * k, s: k * rnd(.8, 1.3), el: null }); }
      });
      if (t > 600 && t > 600 + caws * 170 && caws < 8) { fx.text('CAW!', rnd(.1, .9) * W, rnd(.25, .75) * H, { bold: true, size: rnd(22, 34) * k, dur: 800, dy: -30 * k, rot: rnd(-18, 18), font: "'Cinzel', Georgia, serif" }); caws++; }
      feathers.forEach(f => {
        if (!f.el) { f.el = E('g', {}, world); E('path', { d: 'M0 -10 Q5 -2 1 10 Q-4 0 0 -10 Z', fill: '#1d1c1a' }, f.el); E('line', { x1: 0, y1: -9, x2: .8, y2: 12, stroke: '#4a4640', 'stroke-width': .7 }, f.el); f.t = 0; }
        f.t += dt; f.y += f.vy * d;
        const sw = Math.sin(f.t / 520 + f.ph);
        T(f.el, f.x + sw * 34 * k, f.y, sw * 50, f.s);
        f.el.setAttribute('opacity', f.y > G - 30 * k ? cl((G - f.y) / (30 * k)) : 1);
      });
      return t < 2400 || feathers.some(f => f.y < G) || t < 4000;
    };
  }

  /* =====================================================================
     6. Hector and the big broom
     ===================================================================== */
  function toddler(par) {
    const g = E('g', {}, par), f = { g };
    const leg = (dx, c) => { const h = E('g', {}, g); h._p = [dx, -20]; limb(h, 16, c, 8); E('path', { d: 'M3 14 Q4 21 0 21 L-9 21 Q-11 16 -5 14 Z', fill: '#b5463a', ...ST, 'stroke-width': 1.5 }, h); rot(h, 0); return h; };
    f.legB = leg(2.5, '#2e4a6b'); f.legF = leg(-1.5, '#3d5a80');
    const up = f.up = E('g', {}, g); up._p = [0, -20];
    const arm = (bk) => { const s = E('g', {}, up); s._p = [bk ? 2 : -2, -15]; limb(s, 10, bk ? '#d29a2e' : '#e9b949', 6); const e = E('g', {}, s); e._p = [0, 10]; limb(e, 9, bk ? '#d29a2e' : '#e9b949', 5.5); E('circle', { cx: 0, cy: 10.5, r: 3.4, fill: SKIN, ...ST, 'stroke-width': 1.3 }, e); rot(s, 0); rot(e, 0); return { sh: s, el: e }; };
    f.armB = arm(true);
    E('path', { d: 'M-11 3 Q-14 -16 -2 -19.5 Q11 -19 10 3 Q0 7 -11 3 Z', fill: '#e9b949', ...ST }, up);
    E('path', { d: 'M-12 -5 Q0 -3 11 -5 M-12 -11 Q0 -9 11 -11', fill: 'none', stroke: '#c98f2e', 'stroke-width': 2.2 }, up);
    E('path', { d: 'M-11 2 L-12 6 Q0 10 11 6 L10 2', fill: '#3d5a80', ...ST }, up);
    const head = f.head = E('g', {}, up); head._p = [-1, -18];
    const HAIR = '#a87a4e';
    const prof = f.prof = E('g', {}, head);
    E('ellipse', { cx: 9, cy: -12, rx: 2.8, ry: 3.8, fill: SKIN, ...ST, 'stroke-width': 1.3 }, prof);
    E('circle', { cx: -1, cy: -13, r: 13.5, fill: SKIN, ...ST }, prof);
    [[-12, -21, 3.4], [-6, -26.5, 3.8], [1.5, -27, 3.6], [8, -23, 3.6], [11, -16, 3]].forEach(([x, y, r]) => E('circle', { cx: x, cy: y, r, fill: HAIR, ...ST, 'stroke-width': 1.3 }, prof));
    E('path', { d: 'M-14 -16 Q-13 -26 0 -25.5 Q11 -25 12 -12 Q9 -9 7 -12.5 Q7 -19 0 -19.5 Q-8 -20 -14 -16 Z', fill: HAIR, ...ST, 'stroke-width': 1.4 }, prof);
    E('circle', { cx: -8.5, cy: -13, r: 1.7, fill: INK }, prof);
    E('circle', { cx: -7, cy: -8, r: 3.2, fill: '#f0a8a0', opacity: .6 }, prof);
    E('path', { d: 'M-15.5 -13 q-2.4 2 0 3.4', fill: 'none', ...ST, 'stroke-width': 1.3 }, prof);
    f.mouth = E('path', { d: 'M-12.5 -6 q2 2.2 4.4 .4', fill: 'none', ...ST, 'stroke-width': 1.3 }, prof);
    const fr = f.front = E('g', { opacity: 0 }, head);
    E('ellipse', { cx: -13.5, cy: -12, rx: 2.8, ry: 3.8, fill: SKIN, ...ST, 'stroke-width': 1.3 }, fr);
    E('ellipse', { cx: 11.5, cy: -12, rx: 2.8, ry: 3.8, fill: SKIN, ...ST, 'stroke-width': 1.3 }, fr);
    E('circle', { cx: -1, cy: -13, r: 13.5, fill: SKIN, ...ST }, fr);
    [[-12, -20, 3.4], [-7, -25.5, 3.8], [-1, -27.5, 3.8], [5, -25.5, 3.8], [10, -20, 3.4]].forEach(([x, y, r]) => E('circle', { cx: x, cy: y, r, fill: HAIR, ...ST, 'stroke-width': 1.3 }, fr));
    E('path', { d: 'M-14 -14 Q-13 -26 -1 -25.5 Q11 -26 12 -14 Q7 -21 -1 -20.5 Q-9 -21 -14 -14 Z', fill: HAIR, ...ST, 'stroke-width': 1.4 }, fr);
    E('circle', { cx: -5.5, cy: -13, r: 1.8, fill: INK }, fr); E('circle', { cx: 3.5, cy: -13, r: 1.8, fill: INK }, fr);
    E('circle', { cx: -8.5, cy: -8, r: 3, fill: '#f0a8a0', opacity: .6 }, fr); E('circle', { cx: 6.5, cy: -8, r: 3, fill: '#f0a8a0', opacity: .6 }, fr);
    E('path', { d: 'M-6.5 -6.5 Q-1 -1 4.5 -6.5 Z', fill: '#b5463a', ...ST, 'stroke-width': 1.3 }, fr);
    rot(head, 0);
    f.armF = arm(false);
    rot(up, 0);
    return f;
  }
  function twalk(h, ph, a) { const s = Math.sin(ph); rot(h.legF, 30 * s * a); rot(h.legB, -30 * s * a); }
  function broom(par) {
    const g = E('g', {}, par);
    E('line', { x1: -56, y1: -6, x2: 8, y2: -66, stroke: INK, 'stroke-width': 5.2, 'stroke-linecap': 'round' }, g);
    E('line', { x1: -56, y1: -6, x2: 8, y2: -66, stroke: '#b9874f', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    E('path', { d: 'M-72 -1 L-42 -1 L-40 4 L-74 4 Z', fill: '#d6ae5a', ...ST, 'stroke-width': 1.4 }, g);
    for (let i = 0; i < 8; i++) E('line', { x1: -70 + i * 4, y1: -1, x2: -71 + i * 4, y2: 4, stroke: '#9b7a36', 'stroke-width': .8 }, g);
    E('rect', { x: -71, y: -10, width: 28, height: 9, rx: 2.5, fill: '#8a5a34', ...ST, 'stroke-width': 1.5 }, g);
    return g;
  }
  function hectorScene({ svg, W, H, k, G, fx, bx, bw }) {
    k = k * 1.3;
    const world = E('g', {}, svg);
    const leafG = E('g', {}, world);
    const COLS = ['#c4682f', '#d9a441', '#8f4a2a', '#6f8a3a', '#e6c3e0', '#c9a6d8', '#b5463a', '#d9a441'];
    const NL = bw < 600 ? 22 : 40;
    const leaves = [];
    for (let i = 0; i < NL; i++) {
      const el = E('g', {}, leafG), c = COLS[i % COLS.length];
      E('path', { d: 'M0 -6 Q6 -2 0 6 Q-6 -2 0 -6 Z', fill: c, stroke: INK, 'stroke-width': .8, 'stroke-opacity': .5 }, el);
      E('line', { x1: 0, y1: -5, x2: 0, y2: 5, stroke: INK, 'stroke-width': .6, opacity: .4 }, el);
      const gx = bx + rnd(.12, .92) * bw;
      leaves.push({ el, x: gx + rnd(-60, 60), y: -rnd(10, 160), gx, gy: G - rnd(1, 5) * k, r: rnd(0, 360), gr: rnd(60, 120) * (Math.random() < .5 ? 1 : -1), delay: rnd(0, 900), s: k * rnd(1, 1.5), ph: rnd(0, 6), state: 'fall' });
    }
    const sh = shadowEl(world);
    const bg = E('g', {}, world);
    const brm = broom(bg);
    const h = toddler(world);
    let hx = W + 90 * k, dir = -1, lastHx = hx, plonked = false, giggle = false, flew = false, oops = false;
    const bub = bubble(svg, ['Oops!'], W);
    const xMid = bx + bw * .56;
    return (t0, dt) => {
      const t = t0 - 1500;
      const d = dt / 1000;
      let moving = false, wob = 0, sit = 0, broomFall = 0, look = false, spd = 0;
      // --- the plan, such as it is
      if (t < 1900) { hx = W + 90 * k; }
      else if (t < 6000) { const p = seg(t, 1900, 6000); hx = lerp(W + 90 * k, xMid, p) + Math.sin(t / 260) * 6 * k; moving = true; spd = 1; }
      else if (t < 6300) { moving = false; }
      if (t >= 6000 && t < 8600) { // trips and sits down with a plonk
        sit = eo(seg(t, 6100, 6400)) * (1 - eio(seg(t, 8200, 8600)));
        broomFall = Math.min(1, seg(t, 6050, 6500) * 1.15) * (1 - eio(seg(t, 8200, 8600)));
        look = t > 6600 && t < 8100;
        if (!plonked && t > 6400) { plonked = true; fx.text('plonk!', hx + 8 * k, G - 40 * k, { italic: true, bold: true, size: 20 * k, dur: 900, dy: -22 * k }); for (let i = 0; i < 6; i++) fx.puff(hx + rnd(-16, 22) * k, G - rnd(0, 6) * k, rnd(3, 6) * k, { vx: rnd(-40, 40) * k, vy: -rnd(6, 24) * k, dur: 900, fill: '#e3d6bb' }); }
        if (!giggle && t > 7400) { giggle = true; fx.text('hee hee', hx + 34 * k, G - 66 * k, { italic: true, size: 16 * k, fill: MUTED, dur: 1100, dy: -16 * k }); }
      }
      if (t >= 8700 && t < 10200) { // off the wrong way
        dir = 1; const p = seg(t, 8800, 9900); hx = xMid + eio(p) * 70 * k; moving = p > 0 && p < 1; spd = .8;
      }
      if (t >= 10200 && t < 10500) { dir = 1; moving = false; look = t > 10250; }
      if (t >= 10500) { dir = -1; const p = seg(t, 10500, 13600); hx = lerp(xMid + 70 * k, -170 * k, ei(p) * .55 + p * .45); moving = true; spd = 1.6; }
      // --- toddling: wobbly, a bit too fast
      if (moving) { const ph = t / (spd > 1.2 ? 85 : 120); twalk(h, ph, 1.15); wob = Math.sin(ph) * 7 + Math.sin(t / 330) * 3; h.bob = -Math.abs(Math.cos(ph)) * 3; }
      else { twalk(h, 0, 0); h.bob = 0; }
      // sitting: legs out in front, bottom on the ground
      if (sit > 0) { rot(h.legF, lerp(h.legF._r, 82, sit)); rot(h.legB, lerp(h.legB._r, 74, sit)); }
      const lean = moving ? -14 - (spd > 1.2 ? 8 : 0) : lerp(-6, 6, sit);
      rot(h.armF.sh, lerp(78, 20, broomFall)); rot(h.armF.el, lerp(24, -10, broomFall)); rot(h.armB.sh, lerp(70, -10, broomFall)); rot(h.armB.el, lerp(30, 20, broomFall));
      if (look && sit > .5) { rot(h.armF.sh, 140 + Math.sin(t / 110) * 12); rot(h.armF.el, 10); }
      h.prof.setAttribute('opacity', look ? 0 : 1); h.front.setAttribute('opacity', look ? 1 : 0);
      rot(h.head, moving ? Math.sin(t / 200) * 6 : 0);
      T(h.up, 0, -20 + sit * 2, lean + wob * .4);
      const yy = G + h.bob * k + sit * 15 * k;
      T(h.g, hx, yy, moving ? wob * .5 : 0, dir < 0 ? k : -k, k);
      shadow(sh, hx + dir * 20 * k, G + 1, 24, k);
      bub.show(t, 6700, 7900, hx + (dir < 0 ? -4 : 4) * k, G - 80 * k + sit * 15 * k, k);
      // broom: pushed ahead, or tipped over behind him
      const bw = broomFall * 50;
      bg.setAttribute('transform', `translate(${hx} ${G + h.bob * k * .3}) scale(${dir < 0 ? k : -k} ${k}) rotate(${bw} -57 2) rotate(${moving ? wob * .3 : 0} -57 2)`);
      // --- leaves: flutter down, then get swept
      const front = hx + dir * 74 * k, pushing = moving && Math.abs(hx - lastHx) > .01 && broomFall < .1;
      const goingDir = Math.sign(hx - lastHx) || dir;
      leaves.forEach(L => {
        if (L.state === 'fall') {
          if (t0 < L.delay) { L.el.setAttribute('opacity', 0); return; }
          L.el.setAttribute('opacity', 1);
          L.y += (230 + 70 * Math.sin(L.ph)) * d; L.ph += d * 3;
          L.x += (L.gx - L.x) * d * 1.2 + Math.sin(t / 300 + L.ph) * 30 * k * d;
          L.r += L.gr * d;
          if (L.y >= L.gy) { L.y = L.gy; L.state = 'ground'; L.r = rnd(-40, 40) + 90; }
        } else if (L.state === 'ground' || L.state === 'pushed') {
          if (pushing && goingDir === dir && dir * (L.x - front) <= 0 && dir * (L.x - hx) > -8 * k) {
            if (L.state !== 'pushed') { L.state = 'pushed'; L.pr = rnd(0, 12) * k; L.ph2 = rnd(0, 7) * k; L.rr = rnd(-60, 60); }
            L.x = front - dir * L.pr; L.y = G - 2 * k - L.ph2; L.r = L.rr + Math.sin(t / 90 + L.pr) * 12;
          } else if (L.state === 'pushed') L.state = 'ground';
          if (t > 10500 && front < 30 * k && L.state === 'pushed' && !L.fly) { L.state = 'fly'; L.vx = -rnd(120, 360) * k; L.vy = -rnd(160, 420) * k; L.vr = rnd(-400, 400); if (!flew) { flew = true; fx.text('whoosh!', 70 * k, G - 60 * k, { italic: true, size: 18 * k, fill: MUTED, dur: 900 }); } }
        } else if (L.state === 'fly') {
          L.vy += 500 * k * d; L.x += L.vx * d; L.y += L.vy * d; L.r += L.vr * d;
          if (L.y > G - 2 * k && L.vy > 0) { L.y = G - 2 * k; L.vx *= .5; L.vy = 0; L.vr = 0; L.state = 'ground'; }
        }
        T(L.el, L.x, L.y, L.r, L.s);
      });
      lastHx = hx;
      // when he has gone, the leaves fade away
      if (t > 13800) leafG.setAttribute('opacity', 1 - seg(t, 13800, 15000));
      if (!oops) oops = true;
      return t < 15000;
    };
  }

  /* ---------- when each one appears ---------- */
  const SCENES = { lambretta, tennis, sheep: flock, butler: butlerScene, crows, hector: hectorScene };
  window.__cameo = n => play(SCENES[n]);
  const fire = (sel, scene, thr = .35) => {
    const n = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!n) return;
    const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => play(scene), 500); } }), { threshold: thr });
    o.observe(n);
  };
  lambretta.u = flock.u = butlerScene.u = hectorScene.u = true;
  // each one waits for the quiet end of its chapter (the map chips and reading links),
  // well after the chapter's own drawing has played
  const endOf = id => document.querySelector(`#${id} .extras`) || document.getElementById(id);
  addEventListener('load', () => {
    fire(endOf('maurice-celia'), lambretta, .6);
    fire(endOf('maurice-celia'), tennis, .6);
    fire(endOf('leech-roots'), flock, .6);
    fire(endOf('cook'), butlerScene, .6);
    fire(endOf('radwinter'), crows, .6);
    fire('.hector-album', hectorScene, .5);
  });
})();
