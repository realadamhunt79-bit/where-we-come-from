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

  /* ---------- little animations for each chapter ---------- */
  const ORN = {
    lungs: `<svg class="lungs" width="70" height="46" viewBox="0 0 70 46"><path d="M33 6v14c-4 0-8-6-14-6S5 22 5 32s6 10 12 10 14-6 16-12z" fill="none" stroke="#1f4466" stroke-width="1.6"/><path d="M37 6v14c4 0 8-6 14-6s14 8 14 18-6 10-12 10-14-6-16-12z" fill="none" stroke="#1f4466" stroke-width="1.6"/></svg><span>Rest, fresh air and time: the sea-air cure</span>`,
    waves: `<svg class="waves" width="110" height="40" viewBox="0 0 110 40"><path d="M0 12q10-8 20 0t20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#1f4466" stroke-width="1.5"/><path d="M0 22q10-8 20 0t20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#b08d4a" stroke-width="1.5"/><path d="M0 32q10-8 20 0t20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#1f4466" stroke-width="1.2" opacity=".6"/></svg><span>Across the Mersey from Liverpool</span>`,
    barge: `<svg width="130" height="60" viewBox="0 0 130 60"><g class="barge"><path d="M15 40h90l-10 10H25z" fill="#5a4630"/><path d="M58 8v32" stroke="#2b2a26" stroke-width="2"/><path d="M60 10q30 14 2 28z" fill="#d8bf86" stroke="#b08d4a"/><rect x="30" y="33" width="24" height="7" fill="#f6efe0" stroke="#b08d4a"/></g><g class="waves"><path d="M0 52q8-6 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0" fill="none" stroke="#1f4466" stroke-width="1.4"/></g></svg><span>Four people in a cabin at the stern</span>`,
    brush: `<svg class="brushstroke" width="140" height="40" viewBox="0 0 140 40"><path d="M5 25c20-14 40 6 60-6s40 10 70-4" fill="none" stroke="#8a6a3c" stroke-width="7" stroke-linecap="round" opacity=".7"/><path d="M5 31c25-8 45 4 70-4s40 6 60-2" fill="none" stroke="#b08d4a" stroke-width="3" stroke-linecap="round"/></svg><span>Graining pine to look like oak, by hand</span>`,
    watch: `<svg class="watch" width="64" height="74" viewBox="0 0 100 116"><circle cx="50" cy="12" r="7" fill="none" stroke="#b08d4a" stroke-width="3"/><circle cx="50" cy="56" r="40" fill="#f6efe0" stroke="#b08d4a" stroke-width="4"/><circle cx="50" cy="56" r="34" fill="none" stroke="#d8bf86"/>${Array.from({length:12},(_, i)=>`<line x1="50" y1="${i%3?26:24}" x2="50" y2="30" stroke="#2b2a26" stroke-width="${i%3?1.2:2.4}" transform="rotate(${i*30} 50 56)"/>`).join('')}<line class="min" x1="50" y1="56" x2="50" y2="32" stroke="#2b2a26" stroke-width="2.5"/><line class="hand" x1="50" y1="60" x2="50" y2="26" stroke="#9c3b2c" stroke-width="1.2"/><circle cx="50" cy="56" r="3" fill="#2b2a26"/></svg><span>The watch that came down to Peter, still ticking in the family</span>`,
    sheep: `<svg width="140" height="44" viewBox="0 0 140 44"><path d="M0 40q35-14 70 0t70 0" fill="none" stroke="#2f5d43" stroke-width="1.4"/><g class="sheep"><ellipse cx="30" cy="26" rx="13" ry="8" fill="#fbf7ee" stroke="#6b6457"/><circle cx="43" cy="24" r="4" fill="#2b2a26"/><path d="M24 33v5M36 33v5" stroke="#2b2a26" stroke-width="1.5"/></g></svg><span>Cotswold wool and Cotswold stone</span>`,
    tennis: `<svg width="120" height="64" viewBox="0 0 120 64"><path d="M0 60h120" stroke="#2f5d43" stroke-width="2"/><path d="M80 60V34M80 34h40" stroke="#b08d4a" stroke-width="1.5"/><path d="M80 38h40M80 44h40M80 50h40M80 56h40" stroke="#d8bf86" stroke-width=".8"/><g class="ball"><circle cx="40" cy="22" r="9" fill="#d9e36b" stroke="#8a9a2c"/><path d="M33 16q7 6 0 13M47 16q-7 6 0 13" fill="none" stroke="#fff" stroke-width="1.4"/></g></svg><span>The Rabbits: friendly games, every week</span>`,
    plane: `<svg width="220" height="46" viewBox="0 0 220 46" style="overflow:visible"><g class="plane"><path d="M10 24h40l8-4h-48z" fill="#2f5d43"/><path d="M24 12h14v24H24z" fill="none" stroke="#2f5d43" stroke-width="2"/><path d="M8 18v12" stroke="#2f5d43" stroke-width="3"/><circle cx="58" cy="22" r="3" fill="#b08d4a"/></g></svg><span>The young Royal Air Force, born 1918</span>`,
    petals: `<svg width="70" height="56" viewBox="0 0 70 56"><path d="M35 56V26" stroke="#2f5d43" stroke-width="2"/><path d="M35 28c-10-6-10-20 0-26 10 6 10 20 0 26z" fill="#b48ccc"/><path d="M35 28c-14 0-18-12-12-20 8 4 12 12 12 20z" fill="#9b70b6"/><path d="M35 28c14 0 18-12 12-20-8 4-12 12-12 20z" fill="#9b70b6"/><circle cx="35" cy="22" r="2.5" fill="#f3c34a"/></svg><span>Crocuses in the grass of St James's Park</span>`,
    plough: `<svg width="150" height="40" viewBox="0 0 150 40"><g fill="none" stroke="#8a6a3c" stroke-width="1.5"><path class="furrow" d="M0 30H150"/><path class="furrow" d="M0 22H150"/><path class="furrow" d="M0 14H150"/></g></svg><span>Eleven miles of walking to plough one acre</span>`,
    greats: `<div class="greats">Hector's <b></b>grandparents</div>`,
    churn: `<svg width="120" height="56" viewBox="0 0 120 56"><circle class="sun" cx="90" cy="30" r="14"/><path d="M0 44h120" stroke="#b08d4a"/><path d="M30 14h18l3 6v24H27V20z" fill="#c9c3b5" stroke="#6b6457"/><rect x="33" y="9" width="12" height="5" fill="#6b6457"/></svg><span>Three or four in the morning, when the milk train came in</span>`,
    paint: `<svg width="150" height="50" viewBox="0 0 150 50"><g class="brushstroke"><path d="M8 30c25-18 45 8 70-6s45 8 66-4" fill="none" stroke="#7aa6c2" stroke-width="10" stroke-linecap="round" opacity=".5"/><path d="M8 38c30-10 50 4 75-4s40 6 60-2" fill="none" stroke="#d7a86e" stroke-width="7" stroke-linecap="round" opacity=".55" style="animation-delay:.6s"/></g></svg><span>Percy's watercolours, finished as the train pulled in</span>`,
    tube: `<svg class="tube" width="190" height="40" viewBox="0 0 190 40"><rect x="5" y="14" width="180" height="12" rx="6" fill="none" stroke="#b08d4a" stroke-width="1.5"/><rect class="cap" x="10" y="16" width="22" height="8" rx="4" fill="#2f5d43"/></svg><span>Telegrams shot under the streets by air</span>`,
    counter: `<div class="glovegrid" style="display:grid;grid-template-columns:repeat(25,8px);gap:3px"></div><span class="gcount">0 women</span>`,
    bell: `<svg width="60" height="44" viewBox="0 0 40 40"><g class="bell"><path d="M20 6c-8 0-11 7-11 14v7l-3 4h28l-3-4v-7c0-7-3-14-11-14z" fill="#d8bf86" stroke="#b08d4a"/><circle cx="20" cy="34" r="3" fill="#b08d4a"/></g></svg><span>An old Singer car whose engine rang like a bell</span>`,
    wires: `<svg class="wire" width="200" height="50" viewBox="0 0 200 50"><path d="M10 10v40M190 10v40" stroke="#2b2a26" stroke-width="2"/><path d="M10 14q90 22 180 0" fill="none" stroke="#b08d4a" stroke-width="2"/><path d="M10 22q90 22 180 0" fill="none" stroke="#27504f" stroke-width="2"/></svg><span>Stafford · · · — London: the same national wires</span>`,
  };
  $$('.ornament').forEach(o => { const k = o.dataset.orn; if (k === 'morse') o.innerHTML = morse(); else if (ORN[k]) o.innerHTML = `<div class="orn">${ORN[k]}</div>`; });

  function morse() {
    const code = { H: '....', E: '.', C: '-.-.', T: '-', O: '---', R: '.-.' };
    const bits = []; 'HECTOR'.split('').forEach((ch, i) => { if (i) bits.push('gap'); code[ch].split('').forEach(s => bits.push(s === '.' ? 'dot' : 'dash')); });
    return `<div class="orn"><div class="morse">${bits.map(b => `<i class="${b}"></i>`).join('')}</div><span>“HECTOR”, tapped out in Morse</span></div>`;
  }
  // animate the Morse lamps one after another
  $$('.morse').forEach(m => {
    const is = $$('i', m).filter(i => !i.classList.contains('gap')); let k = 0;
    if (!reduced) setInterval(() => { is.forEach(i => i.classList.remove('on')); is[k % is.length].classList.add('on'); k++; }, 260);
  });
  // thirteen greats, appearing one by one
  $$('.greats b').forEach(b => {
    let n = 0; const go = () => { if (n >= 13) return; b.textContent += 'great-'; n++; setTimeout(go, 220); };
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { go(); o.disconnect(); } }).observe(b);
  });
  // a thousand glove-makers, ten to a dot
  $$('.glovegrid').forEach(gg => {
    for (let i = 0; i < 100; i++) { const d = document.createElement('i'); d.style.cssText = 'width:8px;height:8px;border-radius:50%;background:#2f5d43;opacity:.12;transition:opacity .3s'; gg.appendChild(d); }
    const lab = gg.parentNode.querySelector('.gcount');
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return; o.disconnect(); let k = 0;
      const t = setInterval(() => { if (k >= 100) { clearInterval(t); lab.textContent = '1,000 women, sewing at home'; return; } gg.children[k++].style.opacity = 1; lab.textContent = (k * 10).toLocaleString() + ' women'; }, 30);
    }).observe(gg);
  });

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
