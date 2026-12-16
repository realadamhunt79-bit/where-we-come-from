(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

  /* ---------- nav, progress bar ---------- */
  const nav = $('#topnav'), prog = $('#progress');
  addEventListener('scroll', () => {
    const h = document.documentElement;
    prog.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
    nav.classList.toggle('show', h.scrollTop > innerHeight * 0.7);
  }, { passive: true });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    if (e.target.classList.contains('chapter')) {
      $$('.body p', e.target).forEach((p, i) => setTimeout(() => p.classList.add('in'), 250 + i * 160));
      $$('.rule', e.target).forEach(r => r.classList.add('in'));
      countUp(e.target);
      if (e.target.id === 'john-ridgewell') petals(e.target);
    }
    io.unobserve(e.target);
  }), { threshold: 0.12 });
  $$('.reveal, .chapter, .divider, .hector, .rule').forEach(n => io.observe(n));

  /* ---------- era dial: the year you are reading about ---------- */
  const era = $('#era'), eraY = $('.year', era), eraL = $('.label', era), spine = $('#spine');
  const dated = $$('[data-year]');
  let shownYear = 2025, target = 2025, raf = null;
  function tween() {
    const d = target - shownYear;
    if (Math.abs(d) < 1) { shownYear = target; eraY.textContent = target; raf = null; return; }
    shownYear += d * 0.12; eraY.textContent = Math.round(shownYear);
    raf = requestAnimationFrame(tween);
  }
  addEventListener('scroll', () => {
    const mid = innerHeight * 0.45; let cur = null;
    for (const s of dated) { const r = s.getBoundingClientRect(); if (r.top < mid && r.bottom > mid) { cur = s; break; } }
    era.classList.toggle('show', !!cur); spine.style.opacity = cur ? .6 : 0;
    if (cur) {
      const y = +cur.dataset.year;
      if (y !== target) { target = y; eraL.textContent = cur.dataset.era; if (reduced) eraY.textContent = y; else if (!raf) raf = requestAnimationFrame(tween); }
    }
  }, { passive: true });

  /* ---------- hero: swirling gold ink ---------- */
  const cv = $('#ink');
  if (cv && !reduced) {
    const cx = cv.getContext('2d'); let W, H, parts = [];
    const size = () => { W = cv.width = cv.offsetWidth * devicePixelRatio; H = cv.height = cv.offsetHeight * devicePixelRatio; };
    size(); addEventListener('resize', size);
    for (let i = 0; i < 160; i++) parts.push({ a: Math.random() * Math.PI * 2, r: 0.15 + Math.random() * 0.75, s: (0.0006 + Math.random() * 0.0018) * (Math.random() < .5 ? 1 : -1), w: Math.random() * 6 });
    let t = 0, running = true;
    new IntersectionObserver(([e]) => running = e.isIntersecting).observe(cv);
    (function frame() {
      requestAnimationFrame(frame); if (!running) return; t += 1;
      cx.fillStyle = 'rgba(0,0,0,0.035)'; cx.globalCompositeOperation = 'destination-out'; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'source-over';
      const m = Math.min(W, H) * 0.62;
      for (const p of parts) {
        p.a += p.s; const wob = Math.sin(t * 0.01 + p.w) * 0.06;
        const x = W / 2 + Math.cos(p.a) * (p.r + wob) * m * 1.35, y = H / 2 + Math.sin(p.a * 1.0) * (p.r - wob) * m * 0.9;
        cx.fillStyle = 'rgba(216,191,134,0.55)'; cx.beginPath(); cx.arc(x, y, 1.1 * devicePixelRatio, 0, 7); cx.fill();
      }
    })();
  }

  /* ---------- the interactive family tree ---------- */
  const N = [
    // id, lines, years, side, x(centre), y, w, h, child, target, generation label
    ['gjl', ['George John Leech', '& Charlotte Root'], 'house painter', 'leech', 75, 60, 140, 78, 'gsw', 'sutton', "great-great-great-grandparents"],
    ['jc', ['John Cook', '& Emma Compton'], 'butler', 'leech', 225, 60, 140, 78, 'gsw', 'cook', "great-great-great-grandparents"],
    ['js', ['John Stubbs', '& Anna Smallwood'], 'telegraph boy', 'leech', 375, 60, 140, 78, 'ha', 'stubbs', "great-great-great-grandparents"],
    ['wv', ['William Verdin', '& Maggie Lacey'], 'salt-barge flatman', 'leech', 525, 60, 140, 78, 'ha', 'verdin', "great-great-great-grandparents"],
    ['jr', ['John Ridgewell', '& Sarah Blackman'], 'park gardener', 'ridgewell', 675, 60, 140, 78, 'rd', 'john-ridgewell', "great-great-great-grandparents"],
    ['fw', ['Frederick Woolmer', '& Sarah Mills'], 'milkman', 'ridgewell', 825, 60, 140, 78, 'rd', 'woolmer', "great-great-great-grandparents"],
    ['jh', ['Joseph Hunt', '& Anne Lake'], 'Post Office clerk', 'ridgewell', 975, 60, 140, 78, 'pn', 'hunt', "great-great-great-grandparents"],
    ['fh', ['Fred Hudson', '& Hattie Langrish'], 'schoolmaster', 'ridgewell', 1125, 60, 140, 78, 'pn', 'hudson', "great-great-great-grandparents"],
    ['gsw', ['George Sydney Leech', '& Winifred Cook'], '1899–1980 · born c.1895', 'leech', 150, 200, 250, 78, 'pm', 'sutton', "great-great-grandparents"],
    ['ha', ['Harold Stubbs', '& Alice Verdin'], '1890–1952 · 1892–1947', 'leech', 450, 200, 250, 78, 'pm', 'wallasey', "great-great-grandparents"],
    ['rd', ['Reginald Ridgewell', '& Dorothy Woolmer'], '1905–1986 · 1908–1998', 'ridgewell', 750, 200, 250, 78, 'mc', 'reginald-dorothy', "great-great-grandparents"],
    ['pn', ['Percy Hunt', '& Nancie Hudson'], '1898–1991 · 1908–1992', 'ridgewell', 1050, 200, 250, 78, 'mc', 'percy-nancie', "great-great-grandparents"],
    ['pm', ['Peter Leech', '& Margaret Stubbs'], 'a bank manager and his nurse', 'leech', 300, 340, 300, 78, 'jcl', 'peter-margaret', "great-grandparents"],
    ['mc', ['Maurice Ridgewell', '& Celia Hunt'], 'met in Torquay one summer', 'ridgewell', 900, 340, 300, 78, 'jcl', 'maurice-celia', "great-grandparents"],
    ['jud', ['Judith'], "Jim's sister", 'leech', 110, 475, 170, 56, null, 'peter-margaret', "great-aunt"],
    ['jcl', ['Jim (Pops)', '& Clare (Nana)'], 'BT, and Tesco buying', 'both', 600, 475, 280, 70, 'ec', 'jim-clare', "grandparents: Pops and Nana"],
    ['nick', ['Nick'], "Clare's brother", 'ridgewell', 1090, 475, 170, 56, null, 'maurice-celia', "great-uncle"],
    ['adam', ['Uncle Adam'], 'born Daniel Leech', 'both', 250, 600, 220, 56, null, 'jim-clare', "uncle, who made this"],
    ['ec', ['Emma', '& Charles'], "Hector's parents", 'both', 600, 600, 280, 66, 'hec', 'hector', "parents"],
    ['hec', ['Hector'], 'born 2025', 'hector', 600, 720, 260, 62, null, 'hector', ""],
  ];
  const roots = [
    ['Cotswold roots · 1709', 225, -30, 'leech-roots', 'jc', 'leech'],
    ['Theobald the flatman · 1764', 490, -30, 'verdin', 'wv', 'leech'],
    ['Jarvis of Thaxted · 1566', 710, -86, 'thaxted', 'jr', 'ridgewell'],
    ['Radwinter farm boys · 1881', 710, -30, 'radwinter', 'jr', 'ridgewell'],
    ['The glove-making mayor · 1851', 975, -30, 'lake', 'jh', 'ridgewell'],
  ];
  const svg = $('#treesvg');
  if (svg) {
    svg.setAttribute('viewBox', '0 -120 1200 880');
    const byId = Object.fromEntries(N.map(n => [n[0], n]));
    const linksG = el('g', {}, svg), nodesG = el('g', {}, svg);
    const links = [];
    // root chips
    roots.forEach(([label, x, y, target, to, side], i) => {
      const n = byId[to];
      let p = el('path', { class: 'link', d: `M${x} ${y + 34}V${(y + 34 + n[5]) / 2}H${n[4]}V${n[5]}`, 'data-from': 'root' + i, 'data-to': to }, linksG);
      if (label.startsWith('Jarvis')) p.setAttribute('d', `M${x} ${y + 34}V${y + 56}`);
      links.push(p);
      const g = el('g', { class: 'node ' + side, 'data-id': 'root' + i, 'data-target': target, style: `animation-delay:${0.1 + i * 0.05}s` }, nodesG);
      el('rect', { x: x - 88, y, width: 176, height: 34, rx: 17 }, g);
      const t = el('text', { x, y: y + 22, 'font-size': 14, 'font-style': 'italic' }, g); t.textContent = label;
      g._child = label.startsWith('Jarvis') ? 'root3' : to;
      g._gen = label.startsWith('Jarvis') ? "Hector's 13-times-great-grandparents" : 'further back';
    });
    N.forEach(n => {
      const [id, lines, yrs, side, x, y, w, h, child] = n;
      if (child) {
        const c = byId[child], y1 = y + h, y2 = c[5], mid = (y1 + y2) / 2;
        links.push(el('path', { class: 'link', d: `M${x} ${y1}V${mid}H${c[4]}V${y2}`, 'data-from': id, 'data-to': child }, linksG));
      }
    });
    // siblings hang from their parents' line
    [['jud', 'pm'], ['nick', 'mc'], ['adam', 'jcl']].forEach(([s, p]) => {
      const a = byId[s], b = byId[p]; const y1 = b[5] + b[7], mid = (y1 + a[5]) / 2 + 4;
      links.push(el('path', { class: 'link', d: `M${b[4]} ${y1}V${mid}H${a[4]}V${a[5]}`, 'data-from': p, 'data-to': s, 'stroke-dasharray': '4 5' }, linksG));
    });
    N.forEach((n, i) => {
      const [id, lines, yrs, side, x, y, w, h, child, target] = n;
      const g = el('g', { class: 'node ' + side, 'data-id': id, 'data-target': target, style: `animation-delay:${0.3 + (760 - y) / 900}s` }, nodesG);
      g._child = child; g._gen = n[10] ? "Hector's " + n[10] : 'Hector';
      el('rect', { x: x - w / 2, y, width: w, height: h, rx: 3 }, g);
      const big = id === 'hec' ? 26 : (w > 200 ? 18 : 15.5);
      lines.forEach((l, k) => { const t = el('text', { x, y: y + (lines.length === 1 ? h / 2 - 2 : 22 + k * (big + 2)), 'font-size': big }, g); t.textContent = l; });
      const yt = el('text', { x, y: y + h - 10, class: 'yr' }, g); yt.textContent = yrs.toUpperCase();
    });
    // hover: light up the line from this person down to Hector
    const tip = $('#treetip');
    const chain = id => { const out = []; let cur = id, guard = 0; while (cur && guard++ < 20) { out.push(cur); const g = nodesG.querySelector(`[data-id="${cur}"]`); cur = g && g._child; } return out; };
    $$('.node', nodesG).forEach(g => {
      g.addEventListener('mouseenter', ev => {
        const ids = chain(g.dataset.id);
        $$('.node', nodesG).forEach(n => n.classList.toggle('hot', ids.includes(n.dataset.id)));
        links.forEach(l => l.classList.toggle('hot', ids.includes(l.dataset.from) && ids.includes(l.dataset.to)));
        tip.textContent = g._gen + ' · click to read their story'; tip.style.opacity = 1;
      });
      g.addEventListener('mousemove', ev => { const r = svg.parentNode.getBoundingClientRect(); tip.style.left = (ev.clientX - r.left + 14) + 'px'; tip.style.top = (ev.clientY - r.top + 14) + 'px'; });
      g.addEventListener('mouseleave', () => { $$('.hot', svg).forEach(n => n.classList.remove('hot')); tip.style.opacity = 0; });
      g.addEventListener('click', () => { const t = document.getElementById(g.dataset.target); if (t) t.scrollIntoView({ behavior: 'smooth' }); });
    });
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { svg.classList.add('drawn'); o.disconnect(); } }, { threshold: .25 }).observe(svg);
  }

  /* ---------- timeline: drag to scroll ---------- */
  const tw = $('.tlwrap');
  if (tw) {
    let down = false, sx = 0, sl = 0, moved = false;
    tw.addEventListener('pointerdown', e => { down = true; moved = false; sx = e.clientX; sl = tw.scrollLeft; tw.classList.add('drag'); });
    addEventListener('pointerup', () => { down = false; tw.classList.remove('drag'); });
    tw.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; tw.scrollLeft = sl - dx; });
    tw.addEventListener('click', e => { if (moved) e.preventDefault(); }, true);
    tw.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { const max = tw.scrollWidth - tw.clientWidth; if ((e.deltaY > 0 && tw.scrollLeft < max) || (e.deltaY < 0 && tw.scrollLeft > 0)) { tw.scrollLeft += e.deltaY; e.preventDefault(); } } }, { passive: false });
  }

  /* chapter animations live in chapter-anim.js */

  /* ---------- count up the numbers in the fact boxes ---------- */
  function countUp(sec) {
    $$('.fact .big', sec).forEach(b => {
      const raw = b.dataset.count, m = raw.match(/^([\d,]+)(.*)$/);
      if (!m) return; const n = +m[1].replace(/,/g, ''); if (n >= 1500 && n <= 2100) return;
      const start = performance.now(), dur = 1400;
      (function f(now) { const p = Math.min(1, (now - start) / dur), v = Math.round(n * (1 - Math.pow(1 - p, 3))); b.textContent = v.toLocaleString() + m[2]; if (p < 1) requestAnimationFrame(f); })(start);
    });
  }

  /* ---------- crocus petals drifting over the park chapter ---------- */
  function petals(sec) {
    if (reduced) return;
    const cols = ['#c9a6d8', '#b48ccc', '#f3d27a', '#e6c3e0'];
    for (let i = 0; i < 26; i++) setTimeout(() => {
      const p = document.createElement('span'); p.className = 'petal';
      p.style.left = (Math.random() * 100) + '%'; p.style.top = (-20 + Math.random() * 60) + 'px';
      p.style.background = cols[i % 4]; p.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px');
      p.style.animationDuration = (6 + Math.random() * 6) + 's'; sec.appendChild(p); setTimeout(() => p.remove(), 13000);
    }, i * 260);
  }

  /* ---------- stars around Hector ---------- */
  const con = $('.constellation');
  if (con) for (let i = 0; i < 40; i++) { const s = document.createElement('span'); s.style.left = Math.random() * 100 + '%'; s.style.top = Math.random() * 100 + '%'; s.style.animationDelay = (Math.random() * 4) + 's'; con.appendChild(s); }

  /* ---------- the family map ---------- */
  let map, markers = {}, journeyLayer, pinLayers = {};
  const COL = { leech: '#1f4466', ridgewell: '#2f5d43', both: '#27504f' };
  function initMap() {
    if (map || !window.L) return;
    map = L.map('leaflet', { scrollWheelZoom: false, zoomSnap: .25 }).setView([52.4, -1.6], 6.25);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 18 }).addTo(map);
    map.on('click', () => map.scrollWheelZoom.enable());
    const P = FAMILY.places;
    ['leech', 'ridgewell', 'both'].forEach(s => pinLayers[s] = L.layerGroup().addTo(map));
    Object.entries(P).forEach(([id, [name, lat, lng, side, text, ch]], i) => {
      const icon = L.divIcon({ className: '', html: `<div class="pin ${side}" style="animation-delay:${i * 40}ms"></div>`, iconSize: [18, 18], iconAnchor: [9, 9] });
      const m = L.marker([lat, lng], { icon, title: name }).bindPopup(`<h5>${name}</h5>${text}<br><a href="#${ch}">Read the story →</a>`);
      m.addTo(pinLayers[side]); markers[id] = m;
    });
    journeyLayer = L.layerGroup().addTo(map);
    FAMILY.journeys.forEach(([a, b, side, label]) => {
      const A = P[a], B = P[b]; const lat = (A[1] + B[1]) / 2 + (B[2] - A[2]) * 0.12, lng = (A[2] + B[2]) / 2 - (B[1] - A[1]) * 0.12;
      const pts = []; for (let t = 0; t <= 1.0001; t += 0.05) pts.push([(1 - t) * (1 - t) * A[1] + 2 * (1 - t) * t * lat + t * t * B[1], (1 - t) * (1 - t) * A[2] + 2 * (1 - t) * t * lng + t * t * B[2]]);
      L.polyline(pts, { color: COL[side], weight: 2.2, opacity: .85, className: 'journey' }).bindTooltip(label, { sticky: true }).addTo(journeyLayer);
    });
  }
  const mapEl = $('#leaflet');
  if (mapEl) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { initMap(); o.disconnect(); } }, { rootMargin: '400px' }).observe(mapEl);
  $$('.mapbtns button').forEach(b => b.addEventListener('click', () => {
    initMap(); $$('.mapbtns button').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.filter;
    ['leech', 'ridgewell', 'both'].forEach(s => { const show = f === 'all' || f === 'journeys' || f === s || s === 'both'; show ? pinLayers[s].addTo(map) : map.removeLayer(pinLayers[s]); });
    (f === 'all' || f === 'journeys') ? journeyLayer.addTo(map) : map.removeLayer(journeyLayer);
    if (f === 'journeys') map.flyTo([52.2, -1.4], 6.4);
  }));
  $$('.placechip').forEach(c => c.addEventListener('click', () => {
    initMap(); $('#map').scrollIntoView({ behavior: 'smooth' });
    const m = markers[c.dataset.place]; if (!m) return;
    setTimeout(() => { map.flyTo(m.getLatLng(), 11, { duration: 2 }); setTimeout(() => { m.openPopup(); const p = m.getElement(); if (p) { const d = p.querySelector('.pin'); d.classList.remove('pulse'); void d.offsetWidth; d.classList.add('pulse'); } }, 2100); }, 700);
  }));
})();
