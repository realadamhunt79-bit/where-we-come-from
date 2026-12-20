/* Photo viewer: tap any family photo to open it large, with its caption,
   then swipe (or use the arrows / arrow keys) through the rest of that section's photos. */
(function () {
  const links = [...document.querySelectorAll('.album a[href^="img/"], .hector-album a[href^="img/"]')];
  if (!links.length) return;

  // group the photos by the section they sit in
  const groups = new Map();
  links.forEach(a => {
    const sec = a.closest('section') || document.body;
    if (!groups.has(sec)) groups.set(sec, []);
    const img = a.querySelector('img'), span = a.querySelector('span');
    groups.get(sec).push({ src: a.getAttribute('href'), cap: (span ? span.textContent : img && img.alt) || '', a });
  });
  const titleOf = sec => { const h = sec.querySelector && sec.querySelector('h2'); return h ? h.textContent.replace(/\s+/g, ' ').trim() : ''; };

  // build the viewer once
  const box = document.createElement('div');
  box.className = 'lb';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Photo viewer');
  box.innerHTML = `
    <div class="lb-top"><span class="lb-where"></span><span class="lb-count"></span>
      <button class="lb-close" aria-label="Close">&times;</button></div>
    <div class="lb-stage">
      <button class="lb-prev" aria-label="Previous photo"><svg viewBox="0 0 24 24"><path d="M15 4 L7 12 L15 20"/></svg></button>
      <div class="lb-track"><figure class="lb-slide"><img alt=""></figure></div>
      <button class="lb-next" aria-label="Next photo"><svg viewBox="0 0 24 24"><path d="M9 4 L17 12 L9 20"/></svg></button>
    </div>
    <div class="lb-foot"><p class="lb-cap"></p><div class="lb-dots"></div></div>`;
  document.body.appendChild(box);
  const $ = s => box.querySelector(s);
  const img = $('.lb-slide img'), cap = $('.lb-cap'), count = $('.lb-count'), where = $('.lb-where'), dots = $('.lb-dots'), slide = $('.lb-slide');
  let list = [], idx = 0, lastFocus = null, scrollY0 = 0;

  function show(i, dir = 0) {
    idx = (i + list.length) % list.length;
    const it = list[idx];
    const swap = () => {
      img.src = it.src; img.alt = it.cap;
      cap.textContent = it.cap;
      count.textContent = list.length > 1 ? `${idx + 1} of ${list.length}` : '';
      [...dots.children].forEach((d, k) => d.classList.toggle('on', k === idx));
      slide.style.transition = 'none';
      slide.style.transform = `translateX(${dir * 40}px)`; slide.style.opacity = 0;
      requestAnimationFrame(() => requestAnimationFrame(() => { slide.style.transition = ''; slide.style.transform = ''; slide.style.opacity = 1; }));
    };
    if (dir && box.classList.contains('open')) {
      slide.style.transform = `translateX(${-dir * 40}px)`; slide.style.opacity = 0;
      setTimeout(swap, 160);
    } else swap();
    // fetch the neighbours so swiping feels instant
    [1, -1].forEach(d => { const n = list[(idx + d + list.length) % list.length]; if (n) new Image().src = n.src; });
    const single = list.length < 2;
    $('.lb-prev').hidden = single; $('.lb-next').hidden = single; dots.hidden = single;
  }

  function open(sec, i) {
    list = groups.get(sec); lastFocus = document.activeElement;
    where.textContent = titleOf(sec);
    dots.innerHTML = list.length <= 14 ? list.map((_, k) => `<button aria-label="Photo ${k + 1}"></button>`).join('') : '';
    [...dots.children].forEach((d, k) => d.addEventListener('click', e => { e.stopPropagation(); show(k, k > idx ? 1 : -1); }));
    scrollY0 = scrollY;
    document.documentElement.classList.add('lb-lock');
    box.classList.add('open');
    show(i);
    $('.lb-close').focus({ preventScroll: true });
  }
  function close() {
    box.classList.remove('open');
    document.documentElement.classList.remove('lb-lock');
    window.scrollTo({ top: scrollY0, behavior: 'instant' });
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  groups.forEach((items, sec) => items.forEach((it, i) => it.a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;   // let people still open it in a new tab
    e.preventDefault(); open(sec, i);
  })));

  $('.lb-close').addEventListener('click', close);
  $('.lb-prev').addEventListener('click', e => { e.stopPropagation(); show(idx - 1, -1); });
  $('.lb-next').addEventListener('click', e => { e.stopPropagation(); show(idx + 1, 1); });
  box.addEventListener('click', e => { if (e.target === box || e.target.classList.contains('lb-stage') || e.target.classList.contains('lb-track')) close(); });
  addEventListener('keydown', e => {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(idx + 1, 1);
    else if (e.key === 'ArrowLeft') show(idx - 1, -1);
    else if (e.key === 'Tab') {   // keep focus inside the viewer
      const f = [...box.querySelectorAll('button:not([hidden])')].filter(b => b.offsetParent);
      const a = f.indexOf(document.activeElement);
      if (e.shiftKey && a <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && a === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  // swipe left/right to move through the photos, down to close
  let sx = 0, sy = 0, dx = 0, dy = 0, dragging = false, axis = '';
  const stage = $('.lb-stage');
  stage.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) { dragging = false; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = dy = 0; dragging = true; axis = '';
    slide.style.transition = 'none';
  }, { passive: true });
  stage.addEventListener('touchmove', e => {
    if (!dragging || e.touches.length !== 1) return;
    dx = e.touches[0].clientX - sx; dy = e.touches[0].clientY - sy;
    if (!axis && Math.hypot(dx, dy) > 8) axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (axis === 'x' && list.length > 1) slide.style.transform = `translateX(${dx}px)`;
    else if (axis === 'y' && dy > 0) { slide.style.transform = `translateY(${dy}px) scale(${1 - Math.min(dy, 300) / 1500})`; box.style.setProperty('--lbfade', 1 - Math.min(dy, 300) / 450); }
  }, { passive: true });
  stage.addEventListener('touchend', () => {
    if (!dragging) return; dragging = false;
    slide.style.transition = '';
    box.style.removeProperty('--lbfade');
    if (axis === 'x' && Math.abs(dx) > 50 && list.length > 1) show(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    else if (axis === 'y' && dy > 110) close();
    else slide.style.transform = '';
  });
})();
