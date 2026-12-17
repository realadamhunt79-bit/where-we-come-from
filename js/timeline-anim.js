/* Timeline: every so often a tiny thing from that moment in the story
   travels along the line (down it, on a phone), or happens at its dot. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const track = document.querySelector('.tltrack'), wrap = document.querySelector('.tlwrap');
  if (!track) return;
  const NS = 'http://www.w3.org/2000/svg';
  const INK = '#2b2a26', GOLD = '#b08d4a', CREAM = '#f6efe0', BLUE = '#1f4466', GREEN = '#2f5d43', RED = '#b5463a';
  const E = (tag, a = {}, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const S = { stroke: INK, 'stroke-width': .9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const eio = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const T = (g, x, y, r = 0, s = 1) => g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s})`);
  const rnd = (a, b) => a + Math.random() * (b - a);

  const svg = E('svg', { class: 'tlanim', 'aria-hidden': 'true' });
  track.insertBefore(svg, track.firstChild);
  const phone = matchMedia('(max-width:700px)');

  /* each glyph is drawn about 20 units tall, standing on y = 0 */
  const G = {
    // 1566 Thaxted: two wedding rings roll along together
    rings: { travel: 1, dur: 5200, build(g) {
      const a = E('g', {}, g), b = E('g', {}, g);
      E('circle', { cx: 0, cy: 0, r: 4.6, fill: 'none', stroke: GOLD, 'stroke-width': 1.8 }, a);
      E('circle', { cx: 0, cy: 0, r: 4.6, fill: 'none', stroke: GOLD, 'stroke-width': 1.8 }, b);
      return (p, t) => { T(a, -3, -5, t / 8); T(b, 3, -5, t / 8 + 40); };
    } },
    // 1637 the parish register: a quill writes along the line
    quill: { travel: 1, dur: 5600, trail: 1, build(g, ctx) {
      const q = E('g', {}, g);
      E('path', { d: 'M0 0 L2 -4 C 8 -12 14 -18 20 -22 C 16 -14 10 -6 3 -2 Z', fill: CREAM, ...S }, q);
      E('path', { d: 'M2 -4 L17 -19', fill: 'none', ...S, 'stroke-width': .5 }, q);
      return (p, t) => T(q, 0, -1.5 + Math.sin(t / 70) * 1.6, -8 + Math.sin(t / 90) * 6);
    } },
    // 1709 Cotswold wool: a sheep trots along
    sheep: { travel: 1, dur: 6200, build(g) {
      const legs = [-5, -2, 3, 6].map(x => E('line', { x1: x, y1: -4, x2: x, y2: 0, ...S, 'stroke-width': 1.3 }, g));
      const body = E('g', {}, g);
      E('path', { d: 'M-8 -6 C -10 -11 -5 -14 -2 -12 C 0 -15 5 -15 6 -12 C 10 -13 11 -8 8 -6 C 6 -3 -5 -3 -8 -6 Z', fill: '#fbf7ee', ...S }, body);
      E('ellipse', { cx: -9, cy: -10, rx: 2.6, ry: 2, fill: INK }, body);
      return (p, t) => { legs.forEach((l, i) => l.setAttribute('transform', `rotate(${Math.sin(t / 70 + i * 1.6) * 22} ${l.getAttribute('x1')} -4)`)); T(body, 0, -Math.abs(Math.sin(t / 140)) * 1.2); };
    } },
    // 1764 flatman: a Mersey flat under sail
    flat: { travel: 1, dur: 7000, build(g) {
      const b = E('g', {}, g);
      E('path', { d: 'M-11 -3 L11 -3 L8 1 L-9 1 Z', fill: '#7a5a3c', ...S }, b);
      E('line', { x1: 0, y1: -3, x2: 0, y2: -20, ...S }, b);
      E('path', { d: 'M0 -19 L0 -5 L9 -5 Z', fill: '#c9a57a', ...S }, b);
      E('path', { d: 'M-1 -17 L-1 -6 L-8 -6 Z', fill: '#d9c2a0', ...S }, b);
      return (p, t) => T(b, 0, Math.sin(t / 260) * .8, Math.sin(t / 330) * 3);
    } },
    // 1851 the mayor's glove factory: a glove floats past, waving
    glove: { travel: 1, dur: 5600, build(g) {
      const w = E('g', {}, g);
      E('path', { d: 'M-4 0 L-5 -8 L-7 -15 Q-6 -16.5 -5 -15 L-3 -10 L-3 -17 Q-2 -18.5 -1 -17 L0 -10 L1 -18 Q2 -19.5 3 -18 L3 -10 L5 -16 Q6 -17.5 7 -16 L5 -7 L4 0 Z', fill: '#e9d6b4', ...S }, w);
      E('path', { d: 'M-4.5 -2 H4.5', ...S, 'stroke-width': .6 }, w);
      return (p, t) => T(w, 0, -4 + Math.sin(t / 300) * 3, Math.sin(t / 160) * 14);
    } },
    // 1866 John Ridgewell born: a seedling grows at the dot
    sprout: { here: 1, dur: 4800, build(g) {
      const stem = E('path', { d: 'M0 0 C 0 -6 1 -10 0 -16', fill: 'none', stroke: GREEN, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, g);
      const L1 = E('path', { d: 'M0 -9 C -6 -10 -8 -14 -8 -16 C -4 -16 -1 -13 0 -9 Z', fill: '#7da068', ...S, 'stroke-width': .6 }, g);
      const L2 = E('path', { d: 'M0 -13 C 6 -14 8 -18 8 -20 C 4 -20 1 -17 0 -13 Z', fill: '#7da068', ...S, 'stroke-width': .6 }, g);
      stem.setAttribute('pathLength', 1); stem.style.strokeDasharray = 1;
      return (p, t) => {
        stem.style.strokeDashoffset = 1 - seg(t, 0, 1200);
        [L1, L2].forEach((l, i) => { const s = seg(t, 900 + i * 400, 1700 + i * 400); l.setAttribute('transform', `scale(${s.toFixed(2)})`); l.style.transformOrigin = `0px ${i ? -13 : -9}px`; l.style.transformBox = 'view-box'; });
      };
    } },
    // 1871 John Stubbs's telegrams: an envelope zips along
    telegram: { travel: 1, dur: 2600, build(g) {
      const e = E('g', {}, g);
      E('rect', { x: -6, y: -11, width: 12, height: 8, fill: '#f3ead2', ...S }, e);
      E('path', { d: 'M-6 -11 L0 -6.5 L6 -11', fill: 'none', ...S, 'stroke-width': .7 }, e);
      const sl = [0, 1, 2].map(i => E('line', { x1: 0, y1: -9 + i * 2.5, x2: 0, y2: -9 + i * 2.5, stroke: INK, 'stroke-width': .6, opacity: .5 }, g));
      return (p, t, dir) => { T(e, 0, Math.sin(t / 50) * .7, dir * 4); sl.forEach((l, i) => { l.setAttribute('x1', -dir * (9 + i)); l.setAttribute('x2', -dir * (15 + i * 2 + Math.sin(t / 40 + i) * 2)); }); };
    } },
    // 1874 the great fire of Radwinter: a flame flickers, then smoke
    fire: { here: 1, dur: 4600, build(g) {
      const f = E('path', { fill: '#e08a3a', stroke: RED, 'stroke-width': .8 }, g);
      const puffs = [0, 1, 2, 3].map(() => E('circle', { r: 2, fill: '#cfc6b6', opacity: 0 }, g));
      return (p, t) => {
        const h = 11 * Math.sin(Math.PI * seg(t, 0, 3000)) * (1 + Math.sin(t / 60) * .12);
        const w = 4 + Math.sin(t / 45) * .6;
        f.setAttribute('d', `M${-w} -1 C ${-w} ${-h * .5} ${-1} ${-h * .6} ${Math.sin(t / 70) * 1.5} ${-h - 2} C 1 ${-h * .6} ${w} ${-h * .5} ${w} -1 Z`);
        puffs.forEach((c, i) => { const q = seg(t, 1400 + i * 500, 3800 + i * 500); c.setAttribute('cx', Math.sin(q * 4 + i) * 3 + q * 4); c.setAttribute('cy', -10 - q * 26); c.setAttribute('r', 2 + q * 4); c.setAttribute('opacity', q > 0 && q < 1 ? .55 * (1 - q) : 0); });
      };
    } },
    // 1893 John Cook the butler: his pocket watch swings below the line
    watch: { here: 1, dur: 4800, below: 1, build(g) {
      const w = E('g', {}, g);
      E('line', { x1: 0, y1: 0, x2: 0, y2: 11, stroke: GOLD, 'stroke-width': .7, 'stroke-dasharray': '1 1' }, w);
      E('circle', { cx: 0, cy: 16, r: 5, fill: '#d4b25a', ...S }, w);
      E('circle', { cx: 0, cy: 16, r: 3.6, fill: CREAM, stroke: 'none' }, w);
      const h = E('line', { x1: 0, y1: 16, x2: 0, y2: 13.4, ...S, 'stroke-width': .6 }, w);
      return (p, t) => { T(w, 0, 0, Math.sin(t / 380) * 18 * Math.sin(Math.PI * p)); h.setAttribute('transform', `rotate(${t / 8} 0 16)`); };
    } },
    // 1897 a Sutton wedding: confetti
    confetti: { here: 1, dur: 3600, build(g) {
      const C = ['#e6c3e0', '#f3d27a', '#c9a6d8', '#f6efe0', '#a9cbef'];
      const bits = Array.from({ length: 16 }, (_, i) => ({ el: E('rect', { x: -1.2, y: -.8, width: 2.4, height: 1.6, fill: C[i % 5], stroke: INK, 'stroke-width': .2 }, g), vx: rnd(-14, 14), vy: rnd(-30, -16), r: rnd(0, 360), vr: rnd(-300, 300) }));
      return (p, t) => { const s = t / 1000; bits.forEach(b => { b.el.setAttribute('transform', `translate(${(b.vx * s).toFixed(1)} ${(b.vy * s + 22 * s * s).toFixed(1)}) rotate(${(b.r + b.vr * s).toFixed(0)})`); b.el.setAttribute('opacity', 1 - p); }); };
    } },
    // 1901 Post Office HQ: morse pulses run down the wire
    morse: { travel: 1, dur: 3400, build(g) {
      const code = [3, 1, 1, 3, 1, 3, 3, 1];
      let x = 0; const parts = code.map(c => { const el = E('line', { x1: x, y1: -3, x2: x + (c === 3 ? 6 : 1.2), y2: -3, stroke: BLUE, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g); x += (c === 3 ? 6 : 1.2) + 3; return el; });
      return (p, t, dir) => parts.forEach((el, i) => el.setAttribute('opacity', .4 + .6 * (Math.sin(t / 90 - i) > 0)));
    } },
    // 1911 Coronation summer: a string of bunting
    bunting: { here: 1, span: 1, dur: 5000, build(g, ctx) {
      const L = ctx.len, n = Math.max(4, Math.floor(L / 16)), C = [RED, '#f6efe0', BLUE];
      const flags = Array.from({ length: n }, (_, i) => E('path', { d: 'M-4 0 L4 0 L0 7 Z', fill: C[i % 3], ...S, 'stroke-width': .5 }, g));
      const cord = E('path', { fill: 'none', stroke: INK, 'stroke-width': .5 }, g);
      return (p, t) => {
        const grow = seg(t, 0, 1400), gone = seg(t, 3800, 5000), sag = 7;
        const pts = flags.map((f, i) => { const u = (i + .5) / n; return [u * L * grow, 3 + Math.sin(u * Math.PI) * sag * grow]; });
        cord.setAttribute('d', `M0 3 Q ${L * grow / 2} ${3 + sag * 2 * grow} ${L * grow} 3`);
        flags.forEach((f, i) => { T(f, pts[i][0], pts[i][1], Math.sin(t / 200 + i) * 8); f.setAttribute('opacity', (grow > (i + .5) / n ? 1 : 0) * (1 - gone)); });
        cord.setAttribute('opacity', 1 - gone);
      };
    } },
    // 1917 Percy goes to war: a poppy drifts down
    poppy: { here: 1, dur: 5200, build(g) {
      const f = E('g', {}, g);
      for (let i = 0; i < 4; i++) E('ellipse', { cx: 0, cy: -3.2, rx: 3, ry: 3.4, fill: '#c8352b', stroke: '#8a2a20', 'stroke-width': .4, transform: `rotate(${i * 90})` }, f);
      E('circle', { cx: 0, cy: 0, r: 1.5, fill: INK }, f);
      return (p, t) => T(f, Math.sin(t / 500) * 7, -26 + p * 40, Math.sin(t / 400) * 25, .9);
    } },
    // 1927 Maggie born: a pram trundles along
    pram: { travel: 1, dur: 6400, build(g) {
      const wh = [-5, 5].map(x => { const w = E('g', {}, g); E('circle', { cx: 0, cy: 0, r: 2.8, fill: CREAM, ...S }, w); E('line', { x1: -2.8, y1: 0, x2: 2.8, y2: 0, ...S, 'stroke-width': .5 }, w); w._x = x; return w; });
      const body = E('g', {}, g);
      E('path', { d: 'M-8 -4 Q -8 -10 0 -10 L8 -10 L7 -4 Z', fill: '#e6c3e0', ...S }, body);
      E('path', { d: 'M-8 -6 Q -9 -15 -1 -15 L0 -10', fill: '#d4a6c8', ...S }, body);
      E('path', { d: 'M7 -9 L12 -14 L14 -14', fill: 'none', ...S }, body);
      return (p, t, dir) => { wh.forEach(w => T(w, w._x, -3, t / 5 * dir)); T(body, 0, Math.sin(t / 90) * .4); };
    } },
    // 1931 Reginald's RAF: a biplane flies along
    plane: { travel: 1, dur: 4400, build(g) {
      const pl = E('g', {}, g);
      E('path', { d: 'M-10 -14 L8 -14 Q 11 -14 11 -12 L-8 -11 Z', fill: '#b7b9a8', ...S }, pl);
      E('line', { x1: -6, y1: -19, x2: 6, y2: -19, ...S, 'stroke-width': 1.6 }, pl);
      E('line', { x1: -5, y1: -11, x2: 5, y2: -11, ...S, 'stroke-width': 1.6 }, pl);
      E('line', { x1: -3, y1: -19, x2: -3, y2: -12, ...S, 'stroke-width': .5 }, pl); E('line', { x1: 3, y1: -19, x2: 3, y2: -12, ...S, 'stroke-width': .5 }, pl);
      E('path', { d: 'M-10 -14 L-13 -19 L-10 -17 Z', fill: '#b7b9a8', ...S }, pl);
      E('circle', { cx: 2, cy: -15.6, r: 1, fill: '#1f4466' }, pl); E('circle', { cx: 2, cy: -15.6, r: .45, fill: RED }, pl);
      const prop = E('line', { x1: 11.5, y1: -16, x2: 11.5, y2: -10, ...S, 'stroke-width': .7 }, pl);
      return (p, t, dir) => { T(pl, 0, Math.sin(t / 240) * 2.5 - 4, Math.sin(t / 300) * 4); pl.setAttribute('transform', pl.getAttribute('transform') + ` scale(${dir} 1)`); prop.setAttribute('y1', -13 - 3 * Math.abs(Math.sin(t / 25))); prop.setAttribute('y2', -13 + 3 * Math.abs(Math.sin(t / 25))); };
    } },
    // 1955 Peter marries his nurse: a heart floats up
    heart: { here: 1, dur: 3800, build(g) {
      const h = E('path', { d: 'M0 4 C-8 -2 -5 -9 0 -4.5 C5 -9 8 -2 0 4 Z', fill: '#d4574b', ...S, 'stroke-width': .7 }, g);
      return (p, t) => { T(h, Math.sin(t / 260) * 3, -8 - p * 26, Math.sin(t / 200) * 8, .9 + Math.sin(t / 150) * .08); h.setAttribute('opacity', p < .15 ? p / .15 : p > .7 ? (1 - p) / .3 : 1); };
    } },
    // 1970 NatWest: a penny rolls along the line
    coin: { travel: 1, dur: 4200, build(g) {
      const c = E('g', {}, g);
      E('circle', { cx: 0, cy: 0, r: 5, fill: '#c98a4a', ...S }, c);
      E('circle', { cx: 0, cy: 0, r: 3.6, fill: 'none', stroke: '#8a5a2a', 'stroke-width': .5 }, c);
      E('text', { x: 0, y: 1.8, 'text-anchor': 'middle', 'font-size': 5, 'font-family': 'Georgia,serif', fill: '#6b3f1c' }, c).textContent = '1';
      return (p, t, dir) => T(c, 0, -5, t / 4.5 * dir);
    } },
    // 1984 BT Centre on the old telegraph ground: signals pulse out from the dot
    signal: { here: 1, dur: 3600, build(g) {
      const arcs = [0, 1, 2].map(i => E('path', { fill: 'none', stroke: BLUE, 'stroke-width': .9, 'stroke-linecap': 'round' }, g));
      return (p, t) => arcs.forEach((a, i) => { const q = ((t / 1200) + i / 3) % 1, r = 4 + q * 14; a.setAttribute('d', `M${-r * .7} ${-r * .7 - 4} A ${r} ${r} 0 0 1 ${r * .7} ${-r * .7 - 4}`); a.setAttribute('opacity', (1 - q) * Math.sin(Math.PI * p)); });
    } },
    // 1991 Daniel born: a balloon floats up
    balloon: { here: 1, dur: 5400, build(g) {
      const b = E('g', {}, g);
      E('path', { d: 'M0 0 C 2 5 -2 9 0 14', fill: 'none', stroke: INK, 'stroke-width': .5 }, b);
      E('ellipse', { cx: 0, cy: -5, rx: 4.4, ry: 5.4, fill: '#a9cbef', ...S }, b);
      E('path', { d: 'M-1 0.3 L1 0.3 L0 -1 Z', fill: '#a9cbef', ...S, 'stroke-width': .5 }, b);
      return (p, t) => { T(b, Math.sin(t / 380) * 5, -10 - p * 46, Math.sin(t / 300) * 6); b.setAttribute('opacity', p > .75 ? (1 - p) / .25 : 1); };
    } },
    // 2025 Hector: little footprints toddle on along the line
    steps: { travel: 1, dur: 4600, steps: 1, build(g) { return () => {}; } }
  };
  const PICK = { 1566: 'rings', 1637: 'quill', 1709: 'sheep', 1764: 'flat', 1851: 'glove', 1866: 'sprout', 1871: 'telegram', 1874: 'fire', 1893: 'watch', 1897: 'confetti', 1901: 'morse', 1911: 'bunting', 1917: 'poppy', 1927: 'pram', 1931: 'plane', 1955: 'heart', 1970: 'coin', 1984: 'signal', 1991: 'balloon', 2025: 'steps' };

  const items = [...track.querySelectorAll('.tl')];
  function dots() {
    const ph = phone.matches;
    return items.map(el => ph ? { x: 14.5, y: el.offsetTop + 17.5 } : { x: el.offsetLeft + el.offsetWidth / 2, y: 46.5 });
  }
  function visible(i) {
    const r = items[i].getBoundingClientRect(), w = wrap.getBoundingClientRect();
    return r.top > 40 && r.bottom < innerHeight - 20 && r.left > w.left && r.right < w.right;
  }

  let live = 0, last = -1, inView = false;
  function spawn(force) {
    const vis = items.map((_, i) => i).filter(i => i !== last && visible(i));
    if (force == null && !vis.length) return;
    const i = force != null ? force : vis[Math.floor(Math.random() * vis.length)]; last = i;
    const year = items[i].querySelector('.y').textContent.trim();
    const def = G[PICK[year]]; if (!def) return;
    const D = dots(), ph = phone.matches, a = D[i], b = D[i + 1] || (ph ? { x: a.x, y: a.y + 90 } : { x: a.x + 160, y: a.y });
    const len = ph ? b.y - a.y : b.x - a.x;
    const g = E('g', { class: 'tlg' }, svg);
    const inner = E('g', {}, E('g', { transform: `scale(${ph ? 1.15 : 1.3})` }, g));
    const upd = def.build(inner, { len: len - 24 });
    const prints = def.steps ? [] : null;
    const trail = def.trail ? E('path', { fill: 'none', stroke: INK, 'stroke-width': .6, opacity: .45 }, svg) : null;
    let trailD = '';
    live++;
    const t0 = performance.now(), dur = def.dur;
    (function f(now) {
      const t = now - t0, p = cl(t / dur);
      let x = a.x, y = a.y, dir = 1;
      if (def.travel) {
        const u = eio(p), d = 12 + u * (len - 24);
        if (ph) y = a.y + d; else x = a.x + d;
        if (ph) { inner.setAttribute('transform', 'rotate(0)'); }
      }
      if (def.span) { if (ph) { x = a.x; y = a.y + 12; } else x = a.x + 12; }
      else if (def.here && !ph) x = a.x + 40;   // beside the year, not on top of it
      // on a phone the line runs downwards: things sit just to the right of it
      const ox = ph && (def.travel || def.span) ? 0 : 0, oy = ph && def.travel ? 8 : 0;
      g.setAttribute('transform', `translate(${(x + ox).toFixed(1)} ${(y + oy).toFixed(1)})` + (ph && def.span ? ' rotate(90)' : ''));
      const fadeIn = def.travel ? seg(p, 0, .1) : 1, fadeOut = def.travel ? 1 - seg(p, .88, 1) : 1;
      g.setAttribute('opacity', (fadeIn * fadeOut * .9).toFixed(2));
      upd(p, t, dir);
      if (trail) { trailD += (trailD ? ' L' : 'M') + `${x.toFixed(1)} ${(y + oy + (ph ? 0 : -1) + Math.sin(t / 70) * 1.6).toFixed(1)}`; trail.setAttribute('d', trailD); trail.setAttribute('opacity', .45 * (1 - seg(p, .7, 1))); }
      if (prints) {
        const n = Math.floor(p * 9);
        while (prints.length < n) {
          const k = prints.length, d = 14 + (k / 9) * (len - 30), side = k % 2 ? 1 : -1;
          const fp = E('ellipse', { rx: 1.5, ry: 2.4, fill: INK, opacity: .5 }, svg);
          if (ph) fp.setAttribute('transform', `translate(${a.x + side * 2.4} ${a.y + d}) rotate(0)`);
          else fp.setAttribute('transform', `translate(${a.x + d} ${a.y - 3 + side * 2.2}) rotate(90)`);
          prints.push(fp);
        }
        prints.forEach((fp, k) => fp.setAttribute('opacity', .5 * (1 - seg(p, .6 + k * .03, .9 + k * .01))));
      }
      if (t < dur) requestAnimationFrame(f);
      else { g.remove(); if (trail) trail.remove(); if (prints) prints.forEach(fp => fp.remove()); live--; }
    })(t0);
  }
  window.__tl = i => spawn(i);
  function loop() {
    if (inView && !document.hidden && live < 2) spawn();
    setTimeout(loop, rnd(2600, 4600));
  }
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: .15 }).observe(track);
  setTimeout(loop, 1500);
})();
