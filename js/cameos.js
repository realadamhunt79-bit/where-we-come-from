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
  let GING = null;
  function gingham() {
    if (GING) return GING;
    const s = E('svg', { width: 0, height: 0, style: 'position:absolute', 'aria-hidden': 'true' });
    const p = E('pattern', { id: 'gingham', width: 4, height: 4, patternUnits: 'userSpaceOnUse' }, E('defs', {}, s));
    E('rect', { width: 4, height: 4, fill: '#f4f2ee' }, p);
    E('rect', { width: 2, height: 4, fill: '#2b3550', opacity: .55 }, p);
    E('rect', { width: 4, height: 2, fill: '#2b3550', opacity: .55 }, p);
    document.body.appendChild(s);
    return GING = 'url(#gingham)';
  }
  function toddler(par) {
    const CHECK = gingham(), TEE = '#5a9be0', TEED = '#3f7fc4';
    const g = E('g', {}, par), f = { g };
    const leg = (dx, c) => { const h = E('g', {}, g); h._p = [dx, -20]; limb(h, 15, c, 8.5); E('path', { d: 'M3 15 Q4 21 0 21 L-8 21 Q-10 17 -4 15 Z', fill: SKIN, ...ST, 'stroke-width': 1.4 }, h); E('path', { d: 'M-5 14.5 Q0 16.5 5 14.5', fill: 'none', stroke: '#2b3550', 'stroke-width': 1.2 }, h); rot(h, 0); return h; };
    f.legB = leg(2.5, CHECK); f.legF = leg(-1.5, CHECK);
    const up = f.up = E('g', {}, g); up._p = [0, -20];
    const arm = (bk) => { const s = E('g', {}, up); s._p = [bk ? 2 : -2, -15]; limb(s, 10, SKIN, 5.4); E('line', { x1: 0, y1: 0, x2: 0, y2: 5.5, stroke: INK, 'stroke-width': 10, 'stroke-linecap': 'round' }, s); E('line', { x1: 0, y1: 0, x2: 0, y2: 5.5, stroke: bk ? TEED : TEE, 'stroke-width': 7.4, 'stroke-linecap': 'round' }, s); const e = E('g', {}, s); e._p = [0, 10]; limb(e, 9, SKIN, 5); E('circle', { cx: 0, cy: 10.5, r: 3.4, fill: SKIN, ...ST, 'stroke-width': 1.3 }, e); rot(s, 0); rot(e, 0); return { sh: s, el: e }; };
    f.armB = arm(true);
    E('path', { d: 'M-11 4 Q-14 -16 -2 -19.5 Q11 -19 10 4 Q0 7 -11 4 Z', fill: TEE, ...ST }, up);
    E('path', { d: 'M-6 -19 Q-1 -15.5 4 -19', fill: 'none', stroke: TEED, 'stroke-width': 1.6 }, up);
    E('path', { d: 'M-11 3 L-12 7 Q0 11 11 7 L10 3 Q0 6 -11 3 Z', fill: CHECK, ...ST }, up);
    const head = f.head = E('g', {}, up); head._p = [-1, -18];
    const HAIR = '#ecbf72';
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
    // the big garden broom from the photo: black pole, orange bristles, a bit too big for him
    const g = E('g', {}, par);
    E('line', { x1: -57, y1: -8, x2: 26, y2: -86, stroke: INK, 'stroke-width': 5.6, 'stroke-linecap': 'round' }, g);
    E('line', { x1: -57, y1: -8, x2: 26, y2: -86, stroke: '#3a3936', 'stroke-width': 3.4, 'stroke-linecap': 'round' }, g);
    E('line', { x1: -50, y1: -14.5, x2: -40, y2: -24, stroke: '#a0623a', 'stroke-width': 3.4, 'stroke-linecap': 'round' }, g);
    E('line', { x1: 22, y1: -82, x2: 26, y2: -86, stroke: '#c8572e', 'stroke-width': 3.4, 'stroke-linecap': 'round' }, g);
    E('path', { d: 'M-92 -1 L-22 -1 L-20 6 L-94 6 Z', fill: '#e8743a', ...ST, 'stroke-width': 1.4 }, g);
    for (let i = 0; i < 17; i++) E('line', { x1: -90 + i * 4.2, y1: 0, x2: -91 + i * 4.2, y2: 6, stroke: '#b9532a', 'stroke-width': .9 }, g);
    E('rect', { x: -92, y: -8, width: 70, height: 7.5, rx: 1.5, fill: '#2b2a26', ...ST, 'stroke-width': 1.5 }, g);
    E('circle', { cx: -57, cy: -8.5, r: 3.6, fill: '#e8743a', ...ST, 'stroke-width': 1.2 }, g);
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
      const front = hx + dir * 96 * k, pushing = moving && Math.abs(hx - lastHx) > .01 && broomFall < .1;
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


  /* =====================================================================
     Stafford: John Stubbs, telegraph boy, fifteen and in a hurry
     ===================================================================== */
  function telegraph({ svg, W, k, G, fx, bx, bw }) {
    const world = E('g', {}, svg);
    const sh = shadowEl(world);
    const NAVY = '#24304d', PIPE = '#b5463a';
    const boy = fig(world, {
      legs: NAVY, shoe: '#141312', top: NAVY, arms: NAVY, armW: 6,
      hair: h => { E('path', { d: 'M-12.5 -18 Q-13 -27 -2 -27.5 Q10 -27 10.5 -16 L8 -17 Q6 -22 -3 -22 Q-9 -22 -12.5 -18 Z', fill: '#7a5230', ...ST, 'stroke-width': 1.4 }, h); },
      front: up => {
        E('path', { d: 'M-1 -27 L-1 2', stroke: PIPE, 'stroke-width': 1.3, fill: 'none' }, up);
        [-21, -14, -7].forEach(y => E('circle', { cx: -3.5, cy: y, r: 1.1, fill: '#d4b25a' }, up));
        E('path', { d: 'M-9.6 -4 L9.6 -4', stroke: '#5a3a22', 'stroke-width': 3.2 }, up);
        E('rect', { x: 3, y: -5, width: 8, height: 8, rx: 1.5, fill: '#7a5230', ...ST, 'stroke-width': 1.2 }, up);
        E('path', { d: 'M-9 -27 L-5 -24 M9 -27 L5 -24', stroke: PIPE, 'stroke-width': 1.6, fill: 'none' }, up);
      }
    });
    // the pillbox cap, kept separate so the wind can take it
    const cap = E('g', {}, world);
    E('path', { d: 'M-9 0 L-8 -8 L8 -8 L9 0 Z', fill: NAVY, ...ST, 'stroke-width': 1.4 }, cap);
    E('path', { d: 'M-8.6 -2.6 L8.6 -2.6', stroke: PIPE, 'stroke-width': 1.6 }, cap);
    E('ellipse', { cx: 0, cy: -8, rx: 8, ry: 1.6, fill: '#2f3d5e', ...ST, 'stroke-width': 1 }, cap);
    E('path', { d: 'M-9 0 L-14 1.5 L-8 2', fill: '#141312', ...ST, 'stroke-width': 1 }, cap);
    // the telegram
    const env = E('g', {}, world);
    E('rect', { x: -7, y: -5, width: 14, height: 10, rx: .8, fill: '#f3ead2', ...ST, 'stroke-width': 1.2 }, env);
    E('path', { d: 'M-7 -5 L0 1 L7 -5', fill: 'none', ...ST, 'stroke-width': 1 }, env);
    E('rect', { x: 3, y: -3.6, width: 2.6, height: 2.6, fill: PIPE }, env);
    const gusts = [0, 1, 2, 3].map(() => E('path', { fill: 'none', stroke: MUTED, 'stroke-width': 1.4, 'stroke-linecap': 'round', opacity: 0 }, world));
    const xs = bx + bw * .52, x0 = W + 70 * k, xOut = -140 * k;
    const bub = bubble(svg, ['Telegram!'], W), bubQ = bubble(svg, ['Which house', 'was it now...?'], W);
    let lastX = x0, puffT = 0, capFly = null, said = false, bang = false;
    const capOn = (x, flip) => {
      const L = rad(boy.lean), r = [-1, -57.5], rx = Math.cos(L) * r[0] - Math.sin(L) * r[1], ry = Math.sin(L) * r[0] + Math.cos(L) * r[1];
      return [x + (flip ? -1 : 1) * rx * k, G + boy.bob * k + (-44 - boy.lift + ry) * k, boy.lean * (flip ? -1 : 1)];
    };
    return (t, dt) => {
      const d = dt / 1000;
      let x = xs, flip = false, run = 0, p = { lean: 0, hd: 0 };
      if (t < 2500) { x = lerp(x0, xs, seg(t, 0, 2500)); run = 1.5; p = { lean: -16, hd: -6, af: 110 + Math.sin(t / 50) * 10, ef: 20 }; }
      else if (t < 2900) { const q = seg(t, 2500, 2900); x = xs - 22 * k * Math.sin(q * Math.PI / 2); p = { lean: 10 * (1 - q), lf: -24 * (1 - q), lb: 18 * (1 - q), kf: 0, kb: -10 * (1 - q), af: 90, ef: 30, hd: 4 }; if (t - dt < 2500) for (let i = 0; i < 5; i++) fx.puff(x + rnd(0, 20) * k, G - rnd(0, 4) * k, rnd(3, 5) * k, { vx: rnd(10, 50) * k, vy: -rnd(6, 20) * k, dur: 800, fill: '#e3d6bb' }); }
      else if (t < 4700) { x = xs - 22 * k; p = { lean: 0, af: 72, ef: 70, ab: 66, eb: 76, hd: 12 + Math.sin(t / 300) * 4 }; }
      else if (t < 5300) { x = xs - 22 * k; p = { lean: 4, af: 40, ef: 30, ab: 10, eb: 10, hd: -10 }; }
      else if (t < 6200) { flip = true; x = lerp(xs - 22 * k, xs + 104 * k, seg(t, 5300, 6200)); run = 1.4; p = { lean: -14, af: 30, ef: 20 }; }
      else if (t < 6700) { flip = true; x = xs + 104 * k; const q = Math.sin(Math.PI * seg(t, 6200, 6700)); p = { lean: -40 * q, af: 70 * q, ef: 10, hd: 10 * q }; }
      else if (t < 7900) { x = xs + 104 * k; p = { lean: 0, af: 150 + Math.sin(t / 90) * 10, ef: 40, ab: 0, eb: 10, hd: -4 }; }
      else { x = lerp(xs + 104 * k, xOut, Math.pow(seg(t, 7900, 10300), 1.15)); run = 1.7; p = { lean: -20, hd: -8, af: 120 + Math.sin(t / 45) * 12, ef: 14 }; }
      if (run) walk(boy, t / (run > 1.6 ? 42 : 50), run, 1); else walk(boy, 0, 0, 0);
      pose(boy, p);
      place(boy, x, G, k, flip);
      shadow(sh, x, G + 1, 13, k);
      if (run && (puffT -= dt) <= 0) { fx.puff(x + (flip ? -14 : 14) * k, G - 3 * k, 2.8 * k, { vx: (flip ? -30 : 30) * k, vy: -10 * k, dur: 600, fill: '#e3d6bb' }); puffT = 150; }
      if (t > 7900 && !bang) { bang = true; for (let i = 0; i < 3; i++) fx.text('—', x + (14 + i * 10) * k, G - (40 + i * 14) * k, { size: 18 * k, fill: MUTED, dur: 500, dy: 0 }); }
      // the telegram stays in his front hand
      const hf = handAt(boy, 'f');
      T(env, x + (flip ? -1 : 1) * hf[0] * k, G + boy.bob * k + (hf[1] - 2) * k, (flip ? -1 : 1) * (t > 2900 && t < 4700 ? -8 : 20), k * (t > 2900 && t < 4700 ? 1.25 : 1));
      // the cap: on his head, until the gust
      if (t > 4750 && !capFly) { const [cx, cy, cr] = capOn(x, flip); capFly = { x: cx, y: cy, r: cr, vx: 210 * k, vy: -240 * k, vr: 420 }; fx.text('!', x - 2 * k, G - 128 * k, { bold: true, size: 30 * k, dur: 700, dy: -14 * k }); }
      if (capFly && t < 6450) {
        capFly.vy += 620 * k * d; capFly.x += capFly.vx * d; capFly.y += capFly.vy * d; capFly.r += capFly.vr * d;
        if (capFly.y > G - 1 * k) { capFly.y = G - 1 * k; capFly.vx *= .6; capFly.vy *= -.25; capFly.vr *= .4; if (Math.abs(capFly.vy) < 20 * k) { capFly.vy = 0; capFly.vx *= .8; capFly.r = lerp(capFly.r, Math.round(capFly.r / 360) * 360, .2); } }
        capFly.x = Math.min(capFly.x, xs + 104 * k + 26 * k);
        T(cap, capFly.x, capFly.y, capFly.r, k);
      } else { const [cx, cy, cr] = capOn(x, flip); T(cap, cx, cy, cr, (flip ? -1 : 1) * k, k); }
      // the gust itself
      gusts.forEach((g, i) => {
        const q = seg(t, 4550 + i * 90, 5350 + i * 90);
        if (q <= 0 || q >= 1) { g.setAttribute('opacity', 0); return; }
        const gx = lerp(xs - 220 * k, xs + 260 * k, q), gy = G - (60 + i * 22) * k;
        g.setAttribute('d', `M${gx - 60 * k} ${gy} q ${30 * k} ${-8 * k} ${60 * k} 0 q ${12 * k} ${4 * k} ${8 * k} ${-6 * k}`);
        g.setAttribute('opacity', .55 * Math.sin(q * Math.PI));
      });
      bubQ.show(t, 3200, 4300, x - 4 * k, G - 112 * k, k);
      bub.show(t, 7000, 8000, x - 4 * k, G - 112 * k, k);
      lastX = x;
      return t < 10500;
    };
  }


  /* =====================================================================
     Finale: everyone in the story pours down into Hector's name
     ===================================================================== */
  const H_ = {
    top: c => h => { E('path', { d: 'M-12.5 -18 Q-13 -27 -2 -27.5 Q10 -27 10.5 -16 L8 -17 Q6 -22 -3 -22 Q-9 -22 -12.5 -18 Z', fill: c, ...ST, 'stroke-width': 1.4 }, h); },
    long: c => h => { E('path', { d: 'M8 -24 Q20 -22 17 0 Q13 -6 9 -10 Z', fill: c, ...ST, 'stroke-width': 1.4 }, h); E('path', { d: 'M-12.5 -18 Q-13 -30 0 -29.5 Q12 -29 10.5 -14 Q8 -10 6 -13 Q5 -22 -5 -22.5 Q-10 -22 -12.5 -18 Z', fill: c, ...ST, 'stroke-width': 1.4 }, h); },
    bun: c => h => { E('circle', { cx: 9, cy: -25, r: 5, fill: c, ...ST, 'stroke-width': 1.3 }, h); H_.top(c)(h); },
    tophat: h => { E('rect', { x: -10, y: -46, width: 17, height: 19, fill: INK, ...ST, 'stroke-width': 1.2 }, h); E('path', { d: 'M-15 -27 H12', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' }, h); },
    bowler: h => { E('path', { d: 'M-12 -24 Q-11 -38 -1 -38 Q10 -38 10 -24 Z', fill: '#1d1c1a', ...ST, 'stroke-width': 1.2 }, h); E('path', { d: 'M-16 -24 H13', stroke: INK, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, h); },
    boater: h => { E('rect', { x: -10, y: -33, width: 18, height: 7, fill: '#e8d6a0', ...ST, 'stroke-width': 1.2 }, h); E('path', { d: 'M-10 -30 H8', stroke: '#9c3b2c', 'stroke-width': 2 }, h); E('path', { d: 'M-17 -26 H14', stroke: INK, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, h); },
    cloche: c => h => { E('path', { d: 'M-13.5 -16 Q-14 -33 -1 -33 Q12 -33 12 -16 L14 -15 L-15 -15 Z', fill: c, ...ST, 'stroke-width': 1.3 }, h); },
    flat: c => h => { E('path', { d: 'M-12 -22 Q-11 -31 1 -31 Q11 -30 11 -21 Z', fill: c, ...ST, 'stroke-width': 1.3 }, h); E('path', { d: 'M-12 -22 L-21 -20 Q-15 -17.5 -9 -20.5', fill: c, ...ST, 'stroke-width': 1.2 }, h); },
    peak: c => h => { E('path', { d: 'M-11 -23 L-11 -31 Q0 -35 11 -30 L10 -23 Z', fill: c, ...ST, 'stroke-width': 1.3 }, h); E('path', { d: 'M-11 -23 L-20 -21 L-10 -20', fill: INK, ...ST, 'stroke-width': 1 }, h); E('circle', { cx: -4, cy: -28, r: 1.6, fill: '#d4b25a' }, h); },
    pill: h => { E('path', { d: 'M-9 -25 L-8 -33 L8 -33 L9 -25 Z', fill: '#24304d', ...ST, 'stroke-width': 1.3 }, h); E('path', { d: 'M-8.6 -27.6 H8.6', stroke: '#b5463a', 'stroke-width': 1.6 }, h); },
    nurse: h => { E('path', { d: 'M-11 -24 L-9 -32 L8 -32 L10 -24 Z', fill: '#fff', ...ST, 'stroke-width': 1.2 }, h); E('path', { d: 'M-3 -30 h4 M-1 -32 v4', stroke: '#c8352b', 'stroke-width': 1.3 }, h); },
    veil: c => h => { E('path', { d: 'M6 -27 Q24 -18 22 14 Q14 4 8 -4 Z', fill: '#fbfbf8', opacity: .9, ...ST, 'stroke-width': 1 }, h); H_.long(c)(h); },
  };
  const both = (...fs) => h => fs.forEach(f => f(h));
  const CAST = [
    { legs: SKIN, legW: 5.5, shoe: '#7a2e24', top: '#d46a52', arms: SKIN, armW: 5.2, skirt: '#d46a52', dots: true, hair: hairCelia },
    { legs: '#5d6470', top: '#b48a55', arms: '#b48a55', hair: hairMaurice },
    { legs: '#2f3b4f', top: '#6b4a2f', arms: '#6b4a2f', hair: hairRichard },
    { legs: '#7c7d80', shoe: '#141312', top: '#1f1e1c', arms: '#1f1e1c', hair: H_.top('#8a857c'), behind: up => E('path', { d: 'M6 -4 L16 26 L9 25 L2 3 Z', fill: '#1f1e1c', ...ST }, up), front: up => E('path', { d: 'M-10 -25 L-2.5 -25 L-8.5 -6 Z', fill: '#fbf7ee', ...ST, 'stroke-width': 1.4 }, up) },
    { legs: '#24304d', shoe: '#141312', top: '#24304d', arms: '#24304d', hair: both(H_.top('#7a5230'), H_.pill), front: up => E('path', { d: 'M-9.6 -4 L9.6 -4', stroke: '#5a3a22', 'stroke-width': 3.2 }, up) },
    { legs: '#6d553a', shoe: '#3b2a20', top: '#d9c9a0', arms: '#d9c9a0', skirt: '#d9c9a0', skirtD: 'M-9 -8 L-14 12 Q0 15 14 12 L9 -8 Z', hair: H_.flat('#6b4a2f') },
    { legs: '#6b6a66', top: '#6b6a66', arms: '#6b6a66', hair: both(H_.top('#5b4636'), H_.boater) },
    { legs: SKIN, legW: 5.5, shoe: '#3b2a20', top: '#b85d6a', arms: '#b85d6a', armW: 5.2, skirt: '#b85d6a', hair: H_.cloche('#6f8a9a') },
    { legs: '#2f3340', shoe: '#141312', top: '#2f3340', arms: '#2f3340', hair: both(H_.top('#3b2a20'), H_.bowler), front: up => E('path', { d: 'M-7 -25 L-4 -12 L-1 -25', fill: '#9c3b2c', ...ST, 'stroke-width': .8 }, up) },
    { legs: SKIN, legW: 5.5, shoe: '#fbfbf8', top: '#fbfbf8', arms: '#fbfbf8', armW: 5.2, skirt: '#fbfbf8', hair: both(H_.bun('#3b2a20'), H_.nurse) },
    { legs: '#5b6f8a', shoe: '#141312', top: '#5b6f8a', arms: '#5b6f8a', hair: both(H_.top('#3b2a20'), H_.peak('#4a5d78')) },
    { legs: SKIN, legW: 5.5, shoe: '#3b2a20', top: '#7aa2c4', arms: '#7aa2c4', armW: 5.2, skirt: '#7aa2c4', hair: H_.long('#a0703a'), front: up => { E('rect', { x: -16, y: -2, width: 8, height: 11, rx: 1.5, fill: '#c9ccd0', ...ST, 'stroke-width': 1.2 }, up); } },
    { legs: '#6d6a52', top: '#e8e0cc', arms: '#e8e0cc', hair: H_.flat('#5f6b4a'), front: up => E('path', { d: 'M-9 -14 L9 -14 L11 6 L-11 6 Z', fill: '#4f7a44', ...ST, 'stroke-width': 1.2 }, up) },
    { legs: '#1f1e1c', shoe: '#141312', top: '#1f1e1c', arms: '#1f1e1c', hair: both(H_.top('#8a857c'), H_.tophat), front: up => E('path', { d: 'M-9 -25 Q0 -12 9 -25', fill: 'none', stroke: '#d4b25a', 'stroke-width': 2.2, 'stroke-dasharray': '2 1.5' }, up) },
    { legs: '#3b3a35', top: '#2f4a6a', arms: '#2f4a6a', hair: H_.flat('#3b3a35'), front: up => [-20, -13, -6].forEach(y => E('path', { d: `M-9.5 ${y} H9.5`, stroke: '#e8e0cc', 'stroke-width': 2 }, up)) },
    { legs: '#4a4a52', top: '#e8e0cc', arms: '#e8e0cc', hair: H_.top('#3b2a20'), front: up => { E('path', { d: 'M-9 -25 L-9 2 L9 2 L9 -25', fill: '#5b4a6a', ...ST, 'stroke-width': 1.1 }, up); E('path', { d: 'M-6 -27 L-6 -4 M6 -27 L6 -6', stroke: '#e6c04a', 'stroke-width': 2.2 }, up); } },
    { legs: '#5b4636', top: '#5b4636', arms: '#5b4636', hair: both(H_.top('#3b2a20'), H_.bowler) },
    { legs: SKIN, legW: 5.5, shoe: '#141312', top: '#fbf7ee', arms: '#fbf7ee', armW: 5.2, skirt: '#2f3b4f', hair: H_.bun('#6b4a2f') },
    { legs: '#3c4f6e', top: '#8fb0d4', arms: '#8fb0d4', hair: H_.top('#b8b4ac') },
    { legs: '#6b6457', legW: 5.5, top: '#e8d2b8', arms: '#e8d2b8', armW: 5.2, skirt: '#6b6457', hair: H_.long('#d8b878') },
    { legs: '#fbfbf8', legW: 5.5, shoe: '#fbfbf8', top: '#fbfbf8', arms: SKIN, armW: 5, skirt: '#fbfbf8', skirtD: 'M-9 -8 L-24 24 Q0 30 24 24 L9 -8 Z', hair: H_.veil('#6b4a2f') },
    { legs: '#1f1e1c', shoe: '#141312', top: '#1f1e1c', arms: '#1f1e1c', hair: H_.top('#3b2a20'), front: up => { E('path', { d: 'M-6 -25 L-3 -14 L0 -25', fill: '#fbf7ee', ...ST, 'stroke-width': .8 }, up); E('path', { d: 'M-6 -26 l-3 -2 v4 z M-3 -26 l3 -2 v4 z', fill: INK }, up); } },
    { legs: '#2f3b4f', top: '#7a5a3a', arms: '#7a5a3a', hair: H_.top('#c9a06a'), front: up => [-22, -16, -10, -4].forEach(y => E('path', { d: `M-9.5 ${y} H9.5`, stroke: '#3b2a20', 'stroke-width': .8, opacity: .6 }, up)) },
  ];
  let finaleDone = false;
  /* little things people do on the way: each gets (t, a, x, y, ctx) while they stand still */
  const handW = (a, w, x, y) => { const h = handAt(a.f, w), fl = a.flip ? -1 : 1; return [x + fl * h[0] * a.s, y + a.f.bob * a.s + h[1] * a.s]; };
  const fwd = a => a.flip ? 1 : -1;   // the way they're facing, in screen x
  const prop = (a, make) => a.props[make.name] || (a.props[make.name] = make());
  const ACTS = {
    // Celia: a twirl in her spotty dress
    twirl: { dur: 1700, act(t, a, x, y, c) { a.flip = Math.floor(t / 210) % 2 === 0 ? a.flip0 : !a.flip0; pose(a.f, { af: 60, ab: -60, hd: 6 }); a.dy = -Math.abs(Math.sin(t / 210 * Math.PI)) * 4 * a.s; if (t > 1300) a.flip = a.flip0; } },
    // Maurice: a tennis ball out of his pocket, bounce, bounce, bounce
    ball: { dur: 2000, act(t, a, x, y, c) {
      const ball = prop(a, function ball() { return E('circle', { r: 3.4, fill: '#d6e04a', ...ST, 'stroke-width': 1 }, c.svg); });
      pose(a.f, { af: 30, ef: 40, hd: 18 });
      const [hx, hy] = handW(a, 'f', x, y), p = (t % 500) / 500;
      ball.setAttribute('cx', hx); ball.setAttribute('cy', lerp(hy + 4 * a.s, y - 3 * a.s, Math.sin(p * Math.PI)));
      if (t % 500 < c.dt && t > 100) c.fx.text('pok', hx + fwd(a) * 10 * a.s, y - 6 * a.s, { italic: true, size: Math.max(11, 12 * a.s / .8), fill: MUTED, dur: 500, dy: -10 * a.s });
    } },
    // Richard: revs an imaginary Lambretta
    rev: { dur: 1500, act(t, a, x, y, c) { pose(a.f, { af: 80, ef: 10, ab: 76, eb: 10, lean: -10 + Math.sin(t / 40) * 2, hd: -4 }); a.dy = Math.sin(t / 35) * .8 * a.s; if (c.once(a, 't1', t > 150)) c.fx.text('brrm brrm!', x + fwd(a) * 30 * a.s, y - 90 * a.s, { italic: true, bold: true, size: Math.max(11, 15 * a.s / .8), dur: 1100 }); } },
    // John Cook: consults the pocket watch, then a small bow
    watch: { dur: 2200, act(t, a, x, y, c) {
      const w = prop(a, function w() { const g = E('g', {}, c.svg); E('circle', { r: 4.2, fill: '#d4b25a', ...ST, 'stroke-width': 1 }, g); E('circle', { r: 3, fill: CREAM }, g); return g; });
      const bow = Math.sin(Math.PI * seg(t, 1400, 2200));
      pose(a.f, { ab: 58 * (1 - bow), eb: 92 * (1 - bow), hd: -6 + bow * 10, lean: -36 * bow });
      const [hx, hy] = handW(a, 'b', x, y); T(w, hx, hy - 2 * a.s, 0, a.s / .8); w.setAttribute('opacity', 1 - seg(t, 1300, 1450));
      if (c.once(a, 'tk', t > 400)) c.fx.text('tick', hx, hy - 16 * a.s, { italic: true, size: Math.max(11, 12 * a.s / .8), fill: GOLD_, dur: 700, dy: -12 * a.s });
      if (c.once(a, 'tc', t > 900)) c.fx.text('tock', hx + 10 * a.s, hy - 16 * a.s, { italic: true, size: Math.max(11, 12 * a.s / .8), fill: GOLD_, dur: 700, dy: -12 * a.s });
    } },
    // the crow-scaring boy: CLACK!
    clack: { dur: 1300, act(t, a, x, y, c) {
      const cl_ = prop(a, function cl_() { const g = E('g', {}, c.svg); E('rect', { x: -3, y: -12, width: 6, height: 11, rx: 1.2, fill: '#c19a62', ...ST, 'stroke-width': 1 }, g); return g; });
      pose(a.f, { af: 150 + Math.sin(t / 45) * 25, ef: 10, hd: -6 }); a.dy = -Math.abs(Math.sin(t / 120)) * 6 * a.s;
      const [hx, hy] = handW(a, 'f', x, y); T(cl_, hx, hy, Math.sin(t / 30) * 25, a.s / .8);
      if (c.once(a, 'c1', t > 200)) c.fx.text('CLACK!', hx, hy - 14 * a.s, { bold: true, size: Math.max(11, 15 * a.s / .8), fill: '#8a5a34', dur: 600, dy: -16 * a.s, rot: -10, font: "'Cinzel', Georgia, serif" });
      if (c.once(a, 'c2', t > 700)) c.fx.text('CLACK!', hx + 8 * a.s, hy - 20 * a.s, { bold: true, size: Math.max(11, 15 * a.s / .8), fill: '#8a5a34', dur: 600, dy: -16 * a.s, rot: 12, font: "'Cinzel', Georgia, serif" });
    } },
    // Percy: out comes the sketchbook for a quick watercolour
    sketch: { dur: 2600, act(t, a, x, y, c) {
      const pad = prop(a, function pad() { const g = E('g', {}, c.svg); E('rect', { x: -9, y: -7, width: 18, height: 13, fill: '#fbf8f1', ...ST, 'stroke-width': 1 }, g); g._dots = []; return g; });
      pose(a.f, { af: 70, ef: 60, ab: 50 + Math.sin(t / 60) * 14, eb: 70, hd: 12 });
      const [hx, hy] = handW(a, 'f', x, y); T(pad, hx + fwd(a) * 6 * a.s, hy - 4 * a.s, 0, a.s / .8);
      const n = Math.floor(seg(t, 300, 2000) * 6);
      while (pad._dots.length < n) { const i = pad._dots.length; pad._dots.push(E('rect', { x: -7 + (i % 3) * 5, y: i < 3 ? -5 : 0, width: 5, height: i < 3 ? 5 : 5, fill: i < 3 ? '#9cc0d4' : '#8fb07a', opacity: .8 }, pad)); }
      if (c.once(a, 'ok', t > 2100)) c.fx.text('lovely', hx, hy - 20 * a.s, { italic: true, size: Math.max(11, 12 * a.s / .8), fill: MUTED, dur: 900, dy: -12 * a.s });
    } },
    // Nancie: a wave
    wave: { dur: 1400, act(t, a, x, y, c) { pose(a.f, { af: 160 + Math.sin(t / 90) * 22, ef: 20, hd: -4 }); if (c.once(a, 'w', t > 200)) c.fx.text('yoo-hoo!', x + fwd(a) * 10 * a.s, y - 96 * a.s, { italic: true, size: Math.max(11, 13 * a.s / .8), dur: 1000 }); } },
    // Peter the bank manager: flips a coin
    coin: { dur: 1600, act(t, a, x, y, c) {
      const co = prop(a, function co() { return E('ellipse', { rx: 3.4, ry: 3.4, fill: '#d4b25a', ...ST, 'stroke-width': .9 }, c.svg); });
      pose(a.f, { af: 40, ef: 70, hd: -10 });
      const [hx, hy] = handW(a, 'f', x, y), p = seg(t, 200, 1200);
      co.setAttribute('cx', hx); co.setAttribute('cy', hy - Math.sin(p * Math.PI) * 50 * a.s); co.setAttribute('ry', 3.4 * Math.abs(Math.cos(t / 40)));
      if (c.once(a, 'tg', t > 1200)) c.fx.text('ting!', hx, hy - 14 * a.s, { italic: true, size: Math.max(11, 12 * a.s / .8), fill: GOLD_, dur: 700, dy: -12 * a.s });
    } },
    // Reginald: a salute, then arms out like wings and away
    salute: { dur: 1500, act(t, a, x, y, c) { if (t < 1000) pose(a.f, { af: 150, ef: 125, hd: 0, lean: 2 }); else { pose(a.f, { af: 92, ab: 92, ef: 0, eb: 0, lean: -12 }); a.zoom = 1.9; } if (c.once(a, 'z', t > 1100)) c.fx.text('neeeow', x - fwd(a) * 16 * a.s, y - 70 * a.s, { italic: true, size: Math.max(11, 13 * a.s / .8), fill: MUTED, dur: 900 }); } },
    // Dorothy: leaves a pint of milk on the step
    milk: { dur: 1300, act(t, a, x, y, c) {
      pose(a.f, { lean: -30 * Math.sin(Math.PI * seg(t, 0, 1000)), af: 40, ef: 10 });
      if (c.once(a, 'b', t > 500)) { const b = E('g', {}, c.under); E('path', { d: 'M-3 0 L-3 -9 Q-3 -12 -1.5 -13 L-1.5 -15 L1.5 -15 L1.5 -13 Q3 -12 3 -9 L3 0 Z', fill: '#fbfbf8', ...ST, 'stroke-width': 1 }, b); E('rect', { x: -1.6, y: -16.5, width: 3.2, height: 1.8, fill: '#c8c8c8' }, b); T(b, x + fwd(a) * 18 * a.s, y, 0, a.s / .8); c.leave(b, 2600); c.fx.text('clink', x + fwd(a) * 18 * a.s, y - 26 * a.s, { italic: true, size: Math.max(11, 12 * a.s / .8), fill: MUTED, dur: 700, dy: -10 * a.s }); }
    } },
    // the gardener: stoops and plants a flower
    plant: { dur: 1700, act(t, a, x, y, c) {
      pose(a.f, { lean: -40 * Math.sin(Math.PI * seg(t, 0, 1300)), af: 50, ef: 10, hd: 10 });
      if (c.once(a, 'f', t > 600)) { const fl = E('g', {}, c.under); const st = E('path', { d: 'M0 0 V-14', stroke: '#4f7a44', 'stroke-width': 1.6 }, fl); E('path', { d: 'M0 -6 Q-5 -8 -6 -11 Q-2 -11 0 -7 Z', fill: '#6f9a5a', ...ST, 'stroke-width': .6 }, fl); const head = E('g', { transform: 'translate(0 -15)' }, fl); [0, 72, 144, 216, 288].forEach(r => E('ellipse', { cx: 0, cy: -3, rx: 2.2, ry: 3, fill: '#e6c3e0', ...ST, 'stroke-width': .5, transform: `rotate(${r})` }, head)); E('circle', { r: 1.6, fill: '#f3d27a' }, head); fl._x = x + fwd(a) * 20 * a.s; fl._y = y; fl._s = a.s / .8; T(fl, fl._x, fl._y, 0, 0); c.grow(fl, 500); c.leave(fl, 3200); }
    } },
    // the mayor of glove-makers: holds up a fine glove
    glove: { dur: 1500, act(t, a, x, y, c) {
      const g = prop(a, function g() { const e = E('path', { d: 'M-4 0 L-5 -8 L-7 -15 Q-6 -16.5 -5 -15 L-3 -10 L-3 -17 Q-2 -18.5 -1 -17 L0 -10 L1 -18 Q2 -19.5 3 -18 L3 -10 L5 -16 Q6 -17.5 7 -16 L5 -7 L4 0 Z', fill: '#f3ead2', ...ST, 'stroke-width': 1 }, c.svg); return e; });
      pose(a.f, { af: 150, ef: 10, hd: -8 });
      const [hx, hy] = handW(a, 'f', x, y); T(g, hx, hy + 2 * a.s, Math.sin(t / 110) * 12, a.s * .9 / .8);
      if (c.once(a, 'h', t > 300)) c.fx.text('Hear, hear!', x - fwd(a) * 4 * a.s, y - 104 * a.s, { italic: true, size: Math.max(11, 13 * a.s / .8), dur: 1100 });
    } },
    // the boatman: rolls on his sea legs
    ahoy: { dur: 1600, act(t, a, x, y, c) { pose(a.f, { lean: Math.sin(t / 220) * 12, af: 150, ef: 40, ab: 20, hd: -10 }); if (c.once(a, 'a', t > 200)) c.fx.text('Ahoy!', x + fwd(a) * 10 * a.s, y - 96 * a.s, { italic: true, bold: true, size: Math.max(11, 14 * a.s / .8), dur: 1100 }); } },
    // the tailor: whips out his tape measure
    tape: { dur: 1600, act(t, a, x, y, c) {
      const tp = prop(a, function tp() { return E('line', { stroke: '#e6c04a', 'stroke-width': 2.4, 'stroke-dasharray': '1.2 1', 'stroke-linecap': 'butt' }, c.svg); });
      pose(a.f, { af: 90, ef: 0, ab: 70, eb: 20, hd: 0 });
      const [hx, hy] = handW(a, 'f', x, y), L = 46 * a.s * Math.sin(Math.PI * seg(t, 100, 1300));
      tp.setAttribute('x1', hx); tp.setAttribute('y1', hy); tp.setAttribute('x2', hx + fwd(a) * L); tp.setAttribute('y2', hy);
      if (c.once(a, 's', t > 1300)) c.fx.text('snap!', hx, hy - 12 * a.s, { italic: true, size: Math.max(11, 12 * a.s / .8), fill: MUTED, dur: 600, dy: -10 * a.s });
    } },
    // Harold the clerk: a note in the ledger
    ledger: { dur: 1600, act(t, a, x, y, c) {
      const bk = prop(a, function bk() { const g = E('g', {}, c.svg); E('rect', { x: -8, y: -6, width: 16, height: 11, fill: '#f6efe0', ...ST, 'stroke-width': 1 }, g); E('line', { x1: 0, y1: -6, x2: 0, y2: 5, ...ST, 'stroke-width': .7 }, g); g._l = []; return g; });
      pose(a.f, { af: 60, ef: 70, ab: 60 + Math.sin(t / 50) * 10, eb: 80, hd: 16 });
      const [hx, hy] = handW(a, 'f', x, y); T(bk, hx + fwd(a) * 4 * a.s, hy - 2 * a.s, 0, a.s / .8);
      const n = Math.floor(seg(t, 200, 1300) * 6);
      while (bk._l.length < n) { const i = bk._l.length; bk._l.push(E('line', { x1: (i % 2 ? 1.5 : -6.5), x2: (i % 2 ? 6.5 : -1.5), y1: -3.5 + Math.floor(i / 2) * 3, y2: -3.5 + Math.floor(i / 2) * 3, stroke: INK, 'stroke-width': .6 }, bk)); }
    } },
    // Alice the typist: taps away at an invisible machine
    type: { dur: 1600, act(t, a, x, y, c) {
      pose(a.f, { af: 70, ef: 50 + Math.sin(t / 30) * 14, ab: 66, eb: 54 + Math.cos(t / 33) * 14, hd: 8 });
      if (c.once(a, 'c', t > 150)) c.fx.text('clack clack', x + fwd(a) * 14 * a.s, y - 70 * a.s, { italic: true, size: Math.max(11, 12 * a.s / .8), fill: MUTED, dur: 900 });
      if (c.once(a, 'd', t > 1200)) c.fx.text('ding!', x + fwd(a) * 20 * a.s, y - 90 * a.s, { italic: true, bold: true, size: Math.max(11, 13 * a.s / .8), fill: GOLD_, dur: 700 });
    } },
    // Pops on the dance floor
    dance: { dur: 1900, act(t, a, x, y, c) { const s = Math.sin(t / 150); pose(a.f, { af: 150 + s * 25, ab: 150 - s * 25, ef: 20, eb: 20, lean: s * 8, hd: s * 10 }); a.dy = -Math.abs(Math.sin(t / 150)) * 5 * a.s; if (c.once(a, 'w', t > 300)) c.fx.text('woo!', x, y - 100 * a.s, { italic: true, bold: true, size: Math.max(11, 14 * a.s / .8), dur: 900 }); } },
    // Nana claps along
    clap: { dur: 1900, act(t, a, x, y, c) { const s = Math.sin(t / 75); pose(a.f, { af: 70 + s * 14, ab: 70 - s * 14, ef: 60, eb: 60, hd: -6 }); } },
    // Charles leads Emma in a turn
    lead: { dur: 1900, act(t, a, x, y, c) { pose(a.f, { af: 140, ef: 20, hd: 6 }); } },
    // Uncle Adam: a selfie
    selfie: { dur: 1700, act(t, a, x, y, c) {
      const ph = prop(a, function ph() { return E('rect', { x: -3, y: -5.5, width: 6, height: 11, rx: 1.4, fill: '#2b2a26', ...ST, 'stroke-width': .8 }, c.svg); });
      pose(a.f, { af: 150, ef: 30, hd: -12 });
      const [hx, hy] = handW(a, 'f', x, y); T(ph, hx, hy - 4 * a.s, 0, a.s / .8);
      if (c.once(a, 'f', t > 900)) { const f = E('circle', { cx: hx, cy: hy - 4 * a.s, r: 4, fill: '#fff', opacity: .9 }, c.svg); c.leave(f, 300, true); c.fx.text('click', hx, hy - 18 * a.s, { italic: true, size: Math.max(11, 12 * a.s / .8), fill: MUTED, dur: 700, dy: -10 * a.s }); }
    } },
  };
  const GOLD_ = '#b08d4a';
  // who does what, and with whom
  const ROLE = { 0: 'twirl', 1: 'ball', 2: 'rev', 3: 'watch', 5: 'clack', 6: 'sketch', 7: 'wave', 8: 'coin', 10: 'salute', 11: 'milk', 12: 'plant', 13: 'glove', 14: 'ahoy', 15: 'tape', 16: 'ledger', 17: 'type', 18: 'dance', 19: 'clap', 20: 'twirl', 21: 'lead', 22: 'selfie' };
  const PAIRS = [[1, 0], [6, 7], [8, 9], [18, 19], [21, 20]];   // they walk side by side, and stop together

  function finale(word) {
    if (finaleDone) return; finaleDone = true;
    if (!layer) { layer = document.createElement('div'); layer.className = 'cameo'; layer.setAttribute('aria-hidden', 'true'); document.body.appendChild(layer); }
    const W = innerWidth, H = innerHeight;
    const k = cl(Math.min(W / 1000, H / 760) * 1.12, .56, 1.12) * .82;
    const svg = E('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, layer);
    const under = E('g', {}, svg);
    const fx = FX(svg);
    const actors = [], lefts = [];
    const start = () => {
      const fromTop = Math.random() < .62;
      if (fromTop) return [rnd(.04, .96) * W, -rnd(50, 160) * k, 0];
      const side = Math.random() < .5 ? -1 : 1;
      return [side < 0 ? -50 * k : W + 50 * k, rnd(.02, .32) * H, side];
    };
    const STOPS = [.3, .45, .6, .75, .9, 1.15, 1.3];
    const add = (kind, make, ci) => {
      const [sx, sy, side] = start();
      const a = { kind, ci, ...make(), sx, sy, side, ox: rnd(-1, 1), oy: rnd(-1, 1), ex: rnd(-1, 1), d: rnd(0, 2600), t1: rnd(2700, 3500), t2: rnd(2000, 2700), s: k * rnd(.9, 1.06), ph: rnd(0, 6), flip: false, lx: sx, prog: 0, props: {}, flags: {}, speed: 1, zoom: 1, dy: 0, dx: 0 };
      if (ci != null && ROLE[ci]) a.beat = { name: ROLE[ci], at: STOPS[Math.floor(Math.random() * STOPS.length)] + rnd(-.04, .04), t: 0, done: false };
      if (ci === 4) a.speed = 1.6;                     // the telegraph boy is always in a hurry
      if (ci === 5) a.d += 900;                        // the crow boy dawdles in late
      actors.push(a); return a;
    };
    const order = CAST.map((o, i) => i).sort(() => Math.random() - .5);
    for (let i = 0; i < 4; i++) { const s = add('sheep', () => ({ s_: sheep(svg) })); if (i === 0) s.beat = { name: 'graze', at: .55, t: 0 }; }
    for (let i = 0; i < 3; i++) { const r = add('rabbit', () => ({ r: rabbit(svg, i === 0 ? { racket: true, band: true } : { fur: ['#c8b69c', '#a99579'][i - 1] }) })); if (i === 0) r.beat = { name: 'rally', at: .8, t: 0 }; }
    const byCi = {};
    order.forEach(i => { byCi[i] = add('fig', () => ({ f: fig(svg, CAST[i]) }), i); });
    for (let i = 0; i < 6; i++) add('crow', () => ({ c: crow(svg) }));
    // couples: the second walks beside the first and keeps step
    PAIRS.forEach(([l, f]) => {
      const A = byCi[l], B = byCi[f]; if (!A || !B) return;
      Object.assign(B, { sx: A.sx, sy: A.sy, side: A.side, ox: A.ox, oy: A.oy, ex: A.ex, d: A.d + 120, t1: A.t1, t2: A.t2, lx: A.sx, dx: 26 * k, partner: A });
      if (B.beat && A.beat) B.beat.at = A.beat.at;
      A.partner = B;
    });
    // ctx for the little acts
    const ctx = { svg, under, fx, dt: 16,
      once(a, key, cond) { if (cond && !a.flags[key]) { a.flags[key] = true; return true; } return false; },
      leave(el, ms, quick) { lefts.push({ el, t: 0, ms, quick }); },
      grow(el, ms) { el._g = 0; el._gms = ms; lefts.push({ el, t: 0, ms: 99999, grow: true }); },
    };
    const extra = {
      graze: { dur: 1600, act(t, a, x, y) { rot(a.s_.head, 30 * Math.sin(Math.PI * seg(t, 0, 1400))); if (ctx.once(a, 'm', t > 500)) fx.text('munch', x, y - 30 * a.s, { italic: true, size: Math.max(11, 12 * a.s / .8), fill: MUTED, dur: 800, dy: -10 * a.s }); } },
      rally: { dur: 1500, act(t, a, x, y) { const b = prop(a, function b() { return E('circle', { r: 3, fill: '#d6e04a', ...ST, 'stroke-width': .9 }, svg); }); b.setAttribute('cx', x - 22 * a.s * (a.flip ? -1 : 1)); b.setAttribute('cy', y - 50 * a.s - Math.abs(Math.sin(t / 160)) * 30 * a.s); } },
    };
    let t = 0, last = performance.now();
    word.classList.add('fed-wait');
    requestAnimationFrame(function f(now) {
      const dt = Math.min(50, now - last); last = now; t += dt; ctx.dt = dt;
      fx.tick(dt);
      const r = word.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height * .62, hw = Math.min(r.width * .42, W * .4);
      let alive = false, near = 0;
      actors.forEach(a => {
        if (t < a.d) { a.dy = 0; return position(a, 0, false); }
        // stand still for their moment, or keep walking
        let B = a.beat && !a.beat.done && a.prog >= a.beat.at ? (ACTS[a.beat.name] || extra[a.beat.name]) : null;
        let walking = !B;
        if (B) { if (a.beat.t === 0) a.flip0 = a.flip; a.beat.t += dt; if (a.beat.t >= B.dur) { a.beat.done = true; Object.values(a.props).forEach(p => p.remove()); a.props = {}; a.dy = 0; if (a.flip0 != null) a.flip = a.flip0; B = null; } }
        else { const sp = (a.prog < 1 ? 1 / a.t1 : 1 / a.t2) * a.speed * a.zoom; a.prog = Math.min(2, a.prog + dt * sp); }
        // a partner waits for the other
        if (a.partner && a.partner.beat && !a.partner.beat.done && a.partner.prog >= a.partner.beat.at && !B && a.prog >= a.partner.prog) { a.prog = a.partner.prog; walking = false; }
        if (a.prog < 2) alive = true;
        if ((a.prog > .85 && a.prog < 1.2)) near++;
        position(a, a.prog, walking, B);
      });
      function position(a, s, walking, B) {
        let x, y;
        if (s <= 1) {
          const q = s, e = eio(q);
          const tx = cx + a.ox * hw * lerp(1.6, 1, q), ty = cy + a.oy * 14 * k;
          const hop = a.side ? Math.sin(Math.PI * cl(q * 3.2)) * 50 * k : 0;
          x = lerp(a.sx, tx, a.side ? eo(q) : e) + Math.sin(s * 9 + a.ph) * 10 * k * (1 - q);
          y = lerp(a.sy, ty, a.side ? e : q) - hop;
        } else {
          const q = cl(s - 1);
          const fx0 = cx + a.ox * hw, fy0 = cy + a.oy * 14 * k;
          x = lerp(fx0, cx + a.ex * W * .28, ei(q) * .7 + q * .3);
          y = lerp(fy0, H + 140 * k, ei(q) * .6 + q * .4);
        }
        x += a.dx;
        if (!B) { const ddx = x - a.lx; if (Math.abs(ddx) > .3) a.flip = ddx > 0; }
        a.lx = x;
        const ph = t / 85 + a.ph, sc = a.s, fl = a.flip ? -1 : 1;
        if (a.kind === 'fig') {
          walk(a.f, ph, walking ? 1 : 0, walking ? 1 : 0);
          a.f.lean = -6;
          if (!walking) pose(a.f, { lf: 0, lb: 0, kf: 0, kb: 0, af: 4, ab: -4, ef: 8, eb: 8, lean: 0 });
          if (B) B.act(a.beat.t, a, x, y, ctx);
          place(a.f, x, y + a.dy, sc, a.flip);
        } else if (a.kind === 'sheep') {
          const sw = walking ? Math.sin(ph * 1.3) * 22 : 0;
          a.s_.legs.forEach((l, j) => rot(l, (j % 2 ? sw : -sw)));
          if (B) B.act(a.beat.t, a, x, y); else rot(a.s_.head, 0);
          T(a.s_.g, x, y - (walking ? Math.abs(Math.sin(ph * 1.3)) * 2 * sc : 0), 0, sc * .95 * fl, sc * .95);
        } else if (a.kind === 'rabbit') {
          if (B) B.act(a.beat.t, a, x, y);
          T(a.r.g, x, y - (walking ? Math.abs(Math.sin(ph * .9)) * 14 * sc : 0), 0, sc * .9 * fl, sc * .9);
        } else {
          const flap = Math.sin(t / 55 + a.ph);
          a.c.wF.setAttribute('transform', `translate(2 -3) scale(1 ${flap.toFixed(2)})`);
          a.c.wB.setAttribute('transform', `translate(3 -3) scale(1 ${(flap * .85).toFixed(2)})`);
          T(a.c.g, x, y - 30 * k, Math.sin(t / 200 + a.ph) * 8, sc * .8 * -fl, sc * .8);
        }
        // a heart between a couple when they stop together
        if (a.partner && B && a.dx === 0 && ctx.once(a, 'heart', a.beat.t > 500)) fx.heart(x + 13 * k, y - 100 * sc, sc / .8, { dy: -50 * sc });
      }
      // flowers grow, milk bottles wait, then everything left behind fades
      for (let i = lefts.length - 1; i >= 0; i--) {
        const L = lefts[i]; L.t += dt;
        if (L.grow) { const g = cl(L.t / L.el._gms); T(L.el, L.el._x, L.el._y, 0, Math.max(.001, L.el._s * eo(g))); if (g >= 1) lefts.splice(i, 1); continue; }
        if (L.t > L.ms) { L.el.setAttribute('opacity', Math.max(0, 1 - (L.t - L.ms) / (L.quick ? 200 : 700))); if (L.t > L.ms + (L.quick ? 200 : 700)) { L.el.remove(); lefts.splice(i, 1); } }
      }
      word.classList.toggle('fed', near > 4);
      if (alive || lefts.length || t < 1000) requestAnimationFrame(f);
      else { svg.remove(); word.classList.remove('fed', 'fed-wait'); }
    });
  }
  window.__finale = () => { finaleDone = false; finale(document.querySelector('#hector h2')); };

  /* ---------- when each one appears ---------- */
  const SCENES = { telegraph, lambretta, tennis, sheep: flock, butler: butlerScene, crows, hector: hectorScene };
  window.__cameo = n => play(SCENES[n]);
  const fire = (sel, scene, thr = .35) => {
    const n = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!n) return;
    const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => play(scene), 500); } }), { threshold: thr });
    o.observe(n);
  };
  lambretta.u = flock.u = butlerScene.u = telegraph.u = true;
  // each one waits until the chapter's own drawing near the top has scrolled away,
  // so the two never compete; chapters without a drawing fall back to their last block
  const after = (id, scene) => {
    const sec = document.getElementById(id); if (!sec) return;
    const orn = sec.querySelector('.ornament') || sec.querySelector('h2');
    let armed = false, done = false;
    const check = () => {
      if (done) return;
      const r = orn.getBoundingClientRect(), s = sec.getBoundingClientRect();
      if (r.top < innerHeight) armed = true;
      if (armed && r.bottom < 0 && s.bottom > innerHeight * .4) { done = true; removeEventListener('scroll', check); setTimeout(() => play(scene), 300); }
    };
    addEventListener('scroll', check, { passive: true });
  };
  addEventListener('load', () => {
    after('maurice-celia', lambretta);
    after('maurice-celia', tennis);
    after('leech-roots', flock);
    after('stubbs', telegraph);
    after('cook', butlerScene);
    after('radwinter', crows);
    // when Hector's name comes into view, everyone in the story pours down into it
    const hw = document.querySelector('#hector h2');
    if (hw) { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => finale(hw), 250); } }), { threshold: .9 }); o.observe(hw); }
    // Hector and his broom come as soon as the broom photo is on screen
    const broomImg = document.querySelector('.hector-album img[src*="broom"]');
    if (broomImg) fire(broomImg.closest('a') || broomImg, hectorScene, .55);
  });
})();
