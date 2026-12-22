/* Three small games are hidden in the story. A crow has hopped out of one picture,
   a barrel has rolled out of another, and a telegram is stuck behind a third. */
(() => {
  const EGGS = {
    crows: { chapter: 'radwinter', label: 'A crow, perched on the picture frame', tip: 'Shoo!', what: 'the crow', keep: 'A crow’s feather', game: 'The Crow Boy', hint: 'Look where the crows follow the plough' },
    salt: { chapter: 'verdin', label: 'A barrel of salt, rolled out of the picture', tip: 'All aboard!', what: 'the barrel', keep: 'A pinch of salt', game: 'Salt for Liverpool', hint: 'Look for the salt boat on the Weaver' },
    telegram: { chapter: 'stubbs', label: 'A telegram, tucked behind the picture', tip: 'Urgent!', what: 'the telegram', keep: 'The last telegram', game: 'The Last Telegram', hint: 'Look behind the telegraph boy' },
  };
  const ART = {
    crows: `<svg viewBox="0 0 100 78" aria-hidden="true"><g class="e-body"><path d="M66 44 L97 58 L90 62 L94 66 L62 54Z" fill="#17181d"/><path d="M23 33C26 22 42 22 55 31c12 8 19 16 21 23-12 8-34 9-46 0-8-6-10-13-7-21Z" fill="#23252d"/><path d="M27 40c5 9 17 15 31 15-10 5-22 4-29-2-4-4-4-9-2-13Z" fill="#3a3d49" opacity=".7"/><g class="e-wing"><path d="M36 34c14-6 32 4 47 21-15 3-34 2-43-8-4-4-6-9-4-13Z" fill="#14151a"/><path d="M44 40c12 0 23 6 33 14M43 45c10 1 19 4 27 9M41 36c11-2 25 4 36 14" fill="none" stroke="#4b5a7c" stroke-width="1.1" stroke-linecap="round" opacity=".75"/></g><g class="e-head"><path d="M15 21 C8 21 3 25 0 29 C6 30 12 30 17 28Z" fill="#33353d"/><path d="M1 28.6C6 27 11 26 16 25.6" stroke="#0d0e11" stroke-width=".9" fill="none"/><circle cx="26" cy="24" r="12.5" fill="#23252d"/><path d="M18 15c6-5 16-3 19 5-6-4-13-5-19-5Z" fill="#4b5a7c" opacity=".55"/><circle cx="21.5" cy="21.8" r="2.6" fill="#e4c274"/><circle cx="21.1" cy="21.8" r="1.5" fill="#0c0c0e"/><circle cx="20.6" cy="21.2" r=".5" fill="#fff"/></g></g><g stroke="#2b2a26" stroke-width="2" fill="none" stroke-linecap="round"><path d="M44 58 L42 73 M36 75 L42 73 L48 75 M42 73 L41 76"/><path d="M54 58 L54 73 M48 75.5 L54 73 L60 75 M54 73 L53.5 76"/></g></svg>`,
    salt: `<svg viewBox="0 0 120 74" aria-hidden="true"><path class="e-heap" d="M0 73.5 C7 72.5 10 67 16 62 C22 56 29 49 38 50 C48 51 54 58 60 64 C65 69 69 72.5 75 73.5Z" fill="#fbf8f0" stroke="#b9ab8c" stroke-width=".9"/><path d="M17 70c6-2 11-7 16-12M34 70c5-2 8-6 11-10" stroke="#cfc4a8" stroke-width="1" fill="none" stroke-linecap="round"/><g class="e-barrel"><path d="M55 25 C70 15 95 15 108 25 C114 38 114 52 108 64 C95 74 70 74 55 64 C50 52 50 38 55 25Z" fill="#a8713c"/><path d="M56 34c17-8 38-8 53 0M54 45h58M56 56c17 8 38 8 53 0" stroke="#7a4d25" stroke-width="1.2" fill="none"/><path d="M58 28c16-9 33-9 47-1" stroke="#d6a363" stroke-width="2.4" fill="none" opacity=".8" stroke-linecap="round"/><path d="M69 18.5c-4 16-4 36 0 52M95 18.5c4 16 4 36 0 52" stroke="#4a4038" stroke-width="4" fill="none"/><path d="M68 19c-4 16-4 36 0 52" stroke="#8d8073" stroke-width="1" fill="none"/><ellipse cx="55" cy="44.5" rx="7.5" ry="20" fill="#5a3b1e" stroke="#7a4d25" stroke-width="1.6"/><path d="M49.5 56c1-9 6-14 11-13 2 6 2 13-1 18-3 5-9 2-10-5Z" fill="#fbf8f0"/></g><g fill="#fff" stroke="#c9bd9f" stroke-width=".5"><path d="M22 55l3-2 2 3-3 2Z"/><path d="M41 52l2-1 2 2-3 1Z"/><path d="M12 66l2-2 2 2-2 2Z"/></g></svg>`,
    telegram: `<svg viewBox="0 0 104 74" aria-hidden="true"><path d="M3 6h98v64H3Z" fill="#f7ebcb" stroke="#b08d4a" stroke-width="1.1"/><path d="M3 6h98v5H3Z" fill="#b8352b"/><path d="M4 12 52 44 100 12" fill="none" stroke="#c9a968" stroke-width="1.2"/><path d="M4 69 40 38M100 69 64 38" fill="none" stroke="#dcc592" stroke-width="1"/><circle cx="52" cy="43" r="9.5" fill="#b8352b"/><path d="M45 38c2-5 9-7 14-3" stroke="#e58a7c" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M52 37.4l1.7 3.6 3.9.5-2.9 2.7.8 3.9-3.5-1.9-3.5 1.9.8-3.9-2.9-2.7 3.9-.5Z" fill="#f3d9a0"/><text x="10" y="24" font-family="'Special Elite',monospace" font-size="8.5" fill="#8c2f2a">URGENT</text></svg>`,
  };
  const KEEP = {
    crows: `<svg viewBox="0 0 64 64"><path d="M50 8C34 10 20 22 16 42l-4 14 3 1 5-12c18-2 31-14 32-37Z" fill="#23252d"/><path d="M50 8C38 18 26 30 17 45M44 16l-13 3M38 23l-14 5M31 31l-11 6M47 20l-3 11M40 28l-4 11M32 37l-4 7" stroke="#8fa3cc" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>`,
    salt: `<svg viewBox="0 0 64 64"><path d="M20 30 34 22l14 8v16l-14 8-14-8Z" fill="#fdfaf2" stroke="#7f9bb2" stroke-width="1.4"/><path d="M20 30l14 8 14-8M34 38v16" stroke="#9fb6c9" stroke-width="1.4" fill="none"/><path d="M34 38 48 30v16l-14 8Z" fill="#cfdde8"/><path d="M12 14l8-4 7 4v8l-7 4-8-4Z" fill="#fdfaf2" stroke="#7f9bb2" stroke-width="1.2"/><path d="M12 14l8 4 7-4M20 18v8" stroke="#9fb6c9" stroke-width="1.1" fill="none"/><path d="M50 10l1.6 4.4L56 16l-4.4 1.6L50 22l-1.6-4.4L44 16l4.4-1.6Z" fill="#d9a63c"/></svg>`,
    telegram: `<svg viewBox="0 0 64 64"><g transform="rotate(-7 32 32)"><path d="M8 17h48v32H8Z" fill="#fffaf0" stroke="#9a7738" stroke-width="1.6"/><path d="M8 17h48v5H8Z" fill="#b8352b"/><path d="M9 21l23 15 23-15" fill="none" stroke="#b08d4a" stroke-width="1.5"/><circle cx="32" cy="36" r="6" fill="#b8352b"/><path d="M32 32.4l1.1 2.3 2.5.3-1.8 1.8.5 2.5-2.3-1.2-2.3 1.2.5-2.5-1.8-1.8 2.5-.3Z" fill="#f3d9a0"/></g></svg>`,
  };
  const store = () => { try { return JSON.parse(localStorage.getItem('wwcf.games') || '{}'); } catch (e) { return {}; } };
  const found = () => Object.keys(EGGS).filter(k => (store()[k] || {}).found);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
  const opened = () => { try { return JSON.parse(localStorage.getItem('wwcf.opened') || '[]'); } catch (e) { return []; } }, known = id => opened().includes(id) || found().includes(id), verb = matchMedia('(hover:hover)').matches ? 'Click' : 'Tap';
  let open = null, warmed = false;

  // fetch the game files quietly once somebody is near one, so that it opens quickly
  const warm = () => { if (warmed || (navigator.connection || {}).saveData) return; warmed = true; fetch('games/files.json').then(r => r.json()).then(l => l.forEach(f => { const k = document.createElement('link'); k.rel = 'prefetch'; k.href = 'games/' + f; document.head.append(k); })).catch(() => {}); };

  for (const [id, E] of Object.entries(EGGS)) {
    const kb = document.querySelector(`#${E.chapter} .plate .kb`); if (!kb) continue;
    const w = document.createElement('div'); w.className = 'eggwrap'; kb.replaceWith(w); w.append(kb); w.parentNode.classList.add('hasegg');
    const b = document.createElement('button'); b.className = `egg egg-${id}`; b.type = 'button'; b.setAttribute('aria-label', E.label); b.innerHTML = `<span class="tip">${E.tip}</span><span class="art">${ART[id]}</span><i class="glint"></i>${id === 'salt' ? '<em></em><em></em><em></em><em></em><em></em>' : ''}`; w.append(b);
    b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); play(id, b); });
    b.addEventListener('pointerenter', warm); b.addEventListener('focus', warm);
    new IntersectionObserver(([e]) => { b.classList.toggle('live', e.isIntersecting); if (e.isIntersecting) (window.requestIdleCallback || setTimeout)(warm); }, { rootMargin: '10% 0px' }).observe(b);
    // "What's that?": a little note beside it, until somebody has had a look
    const n = document.createElement('button'); n.type = 'button'; n.className = `eggnote note-${id}`; n.tabIndex = -1; n.setAttribute('aria-hidden', 'true'); n.innerHTML = `<b>What’s that?</b><small>${verb} ${E.what}</small><svg viewBox="0 0 40 26"><path d="M3 6C13 1 26 4 34 17M35 18l-9-3M35 18l1-10"/></svg>`; w.append(n);
    n.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); play(id, b); });
    let t1, t2; const on = v => { n.classList.toggle('in', v); b.classList.toggle('hey', v); };
    new IntersectionObserver(([e]) => { clearTimeout(t1); clearTimeout(t2); if (!e.isIntersecting || known(id)) return on(false); t1 = setTimeout(() => { if (known(id) || open) return; on(true); t2 = setTimeout(() => on(false), 14000); }, 900); }, { rootMargin: '-60px 0px -12% 0px', threshold: .85 }).observe(b);
  }

  // take somebody to one of them
  function goTo(id) { const c = document.getElementById(EGGS[id].chapter); if (!c) return; const off = () => c.getBoundingClientRect().top - 84, at = s => scrollTo({ top: off() + scrollY, behavior: s }); at(calm ? 'instant' : 'smooth'); let k = 0, last = 1e9; const fix = setInterval(() => { const y = scrollY, still = Math.abs(y - last) < 2; last = y; if (++k > 14) return clearInterval(fix); if (still) { if (Math.abs(off()) < 24) clearInterval(fix); else at('smooth'); } }, 350); for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, () => clearInterval(fix), { once: true, passive: true }); }

  async function play(id, from) {
    if (open) return; const E = EGGS[id], r = from.getBoundingClientRect(), box = document.createElement('div'); open = { id, from, had: found().includes(id), y: scrollY };
    box.id = 'eggplay'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', E.game); box.style.setProperty('--x', r.left + r.width / 2 + 'px'); box.style.setProperty('--y', r.top + r.height / 2 + 'px');
    box.innerHTML = `<div class="hold"><div class="art">${KEEP[id]}</div></div><button class="shut" type="button" aria-label="Back to the story">×</button>`; document.body.append(box); open.box = box; box.querySelector('.shut').onclick = shut; from.classList.add('go'); warm(); try { if (!opened().includes(id)) localStorage.setItem('wwcf.opened', JSON.stringify([...opened(), id])); } catch (e) {} document.querySelectorAll('.eggnote.in').forEach(n => n.classList.remove('in')); document.querySelectorAll('.egg.hey').forEach(n => n.classList.remove('hey'));
    try { history.pushState({ egg: id }, ''); open.hist = true; } catch (e) {}
    await wait(calm ? 0 : 260); void box.offsetWidth; box.classList.add('on'); await wait(calm ? 50 : 820); if (!open || open.box !== box) return;
    document.documentElement.classList.add('gaming'); window.__still = true;
    const f = document.createElement('iframe'); f.src = 'games/index.html?g=' + id; f.title = E.game; f.allow = 'autoplay; fullscreen; gamepad; screen-wake-lock'; f.setAttribute('allowfullscreen', ''); box.append(f); open.frame = f;
    f.addEventListener('load', () => { f.classList.add('in'); try { f.contentWindow.focus(); } catch (e) {} });
  }
  async function shut(viaBack) {
    const o = open; if (!o) return; open = null; const { box, from } = o; if (viaBack !== true && o.hist) { try { history.back(); } catch (e) {} }
    document.documentElement.classList.remove('gaming'); window.__still = false; if (window.__stir) window.__stir(); scrollTo({ top: o.y, behavior: 'instant' });
    const r = from.getBoundingClientRect(); box.style.setProperty('--x', r.left + r.width / 2 + 'px'); box.style.setProperty('--y', r.top + r.height / 2 + 'px'); try { o.frame.contentWindow.postMessage({ wwcf: 'stop' }, '*'); } catch (e) {} box.classList.add('off'); await wait(calm ? 0 : 40); box.classList.remove('on'); await wait(calm ? 0 : 800); box.style.display = 'none'; await wait(30); box.remove(); from.classList.remove('go'); try { from.focus({ preventScroll: true }); } catch (e) {}
    draw(); if (!o.had && found().includes(o.id)) toast(o.id);
  }
  addEventListener('popstate', () => { if (open) { open.hist = false; shut(true); } });
  addEventListener('message', e => { if (!open || !e.data || !open.frame || e.source !== open.frame.contentWindow) return; if (e.data.wwcf === 'ready') open.box.classList.add('ready'); if (e.data.wwcf === 'close') shut(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && open && !(open.box.classList.contains('ready'))) shut(); });

  function toast(id) { const n = found().length, t = document.createElement('button'); t.className = 'eggtoast'; t.type = 'button'; t.innerHTML = `<span class="art">${KEEP[id]}</span><span><b>${EGGS[id].keep}</b><small>${n === 3 ? 'All three found. Look at the very end of the story.' : `Kept for you at the end of the story. ${n === 1 ? 'Two more are' : 'One more is'} hiding.`}</small></span>`; document.body.append(t); t.onclick = () => { document.getElementById('keepsakes').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); t.classList.remove('in'); }; setTimeout(() => t.classList.add('in'), 60); new IntersectionObserver(([e], o) => { if (e.isIntersecting) { t.classList.remove('in'); o.disconnect(); } }).observe(shelf.querySelector('.row')); setTimeout(() => t.classList.remove('in'), 7800); setTimeout(() => t.remove(), 8800); }

  // the shelf at the very end
  const shelf = document.getElementById('keepsakes');
  function draw() {
    if (!shelf) return; const db = store(), F = found(), n = F.length; shelf.className = 'n' + n;
    shelf.innerHTML = `<p class="lead">${['Three things are hidden in this story.', 'One found. Two are still hiding.', 'Two found. One is still hiding.', 'All three found.'][n]}</p><div class="row">${Object.entries(EGGS).map(([id, E]) => F.includes(id) ? `<button type="button" class="kp has" data-id="${id}" aria-label="Play ${E.game} again"><span class="m">${KEEP[id]}</span><b>${E.keep}</b><small>Best ${(db[id].best || 0).toLocaleString()}</small></button>` : `<button type="button" class="kp" data-id="${id}" aria-label="Something hidden. Tap for a clue"><span class="m">?</span><b>&nbsp;</b><small>&nbsp;</small></button>`).join('')}</div>${n === 3 ? '<p class="secret">One boy was six, one was ten and one was fifteen.<br>Every one of them is your great-great-great-grandfather, Hector.</p>' : ''}<div class="fall" aria-hidden="true"></div>`;
    shelf.querySelectorAll('.kp').forEach(b => b.onclick = () => { const id = b.dataset.id; if (b.classList.contains('has')) return play(id, b); if (b.classList.contains('hinted')) return goTo(id); b.querySelector('small').innerHTML = `${EGGS[id].hint}. <u>Take me there</u>`; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no', 'hinted'); });
    if (n === 3 && !calm) { const f = shelf.querySelector('.fall'); f.innerHTML = Array.from({ length: 26 }, (_, i) => `<i class="f${i % 3}" style="left:${(i * 37 + 11) % 100}%;--d:${(6 + (i * 7) % 6).toFixed(1)}s;--w:-${(i * 1.7) % 11}s;--s:${.6 + (i * 3 % 7) / 9};--x:${(i % 2 ? 1 : -1) * (12 + i * 5 % 40)}px">${i % 3 === 0 ? KEEP.crows : i % 3 === 1 ? '' : '✶'}</i>`).join(''); }
  }
  draw();

  // once, just after the story begins: three things are hidden
  const tease = () => { if (scrollY < innerHeight * 1.3 || open) return; removeEventListener('scroll', tease); try { if (sessionStorage.getItem('wwcf.teased')) return; sessionStorage.setItem('wwcf.teased', '1'); } catch (e) {} if (Object.keys(EGGS).some(known)) return;
    const t = document.createElement('button'); t.className = 'eggtoast tease'; t.type = 'button'; t.innerHTML = `<span class="art">${ART.crows}</span><span><b>Keep your eyes open</b><small>Three games are hidden in this story. ${verb} here to be shown the first.</small></span>`; document.body.append(t); t.onclick = () => { t.classList.remove('in'); goTo(['salt', 'telegram', 'crows'].find(i => !known(i) && document.querySelector('.egg-' + i).getBoundingClientRect().top > 0) || 'salt'); }; setTimeout(() => t.classList.add('in'), 500); setTimeout(() => t.classList.remove('in'), 11500); setTimeout(() => t.remove(), 12500); };
  addEventListener('scroll', tease, { passive: true });
})();
