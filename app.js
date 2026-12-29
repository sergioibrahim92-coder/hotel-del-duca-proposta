const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* Header height that stays on screen; pinned sections start under it */
const top_ = $('.top'), small = matchMedia('(max-width: 800px)');
const head = () => { const h = small.matches ? $('.floors').offsetHeight : top_.offsetHeight; root.style.setProperty('--hh', h + 'px'); root.style.setProperty('--off', top_.offsetHeight - h + 'px'); return h; };

/* Hero: one blind goes up on the lit oven. Scrolling brings the photo out of the window, never larger than its real size. */
{
  const hero = $('.hero'), stage = $('.stage'), photo = $('.photo'), up = $('.up'), band = $('.band'), burst = $('.burst'), card = $('img', burst), win = { x: 676, y: 651, w: 114, h: 130 }; let R, B, C, last = 0;
  if (calm) { root.classList.add('still'); hero.append(burst); }
  const lay = () => {
    const hh = head(); band.style.setProperty('--below', stage.getBoundingClientRect().top + scrollY - hh + 'px');
    const vw = photo.clientWidth, A = photo.clientHeight, foot = up.offsetTop + up.offsetHeight, over = small.matches ? 9 : vw * .012; let s, x;
    if (small.matches) { s = Math.max(vw / 850, (A - foot + over) / 1167); x = vw / 2 - 985 * s; } else { s = Math.max(vw / 1936, (A - foot + over) / 1167); x = Math.min(0, Math.max(vw - 1936 * s, vw / 2 - 985 * s)); if (s === vw / 1936) x = 0; }
    const y = foot - 129 * s - over; for (const [k, v] of [['--s', s], ['--x', x + 'px'], ['--y', y + 'px']]) photo.style.setProperty(k, v);
    if (calm) return; card.style.transform = burst.style.clipPath = ''; const b = burst.getBoundingClientRect(), c = card.getBoundingClientRect();
    R = { x: x + win.x * s, y: y + win.y * s, w: win.w * s, h: win.h * s }; B = { w: b.width, h: b.height }; C = { x: c.left - b.left + c.width / 2, y: c.top - b.top + c.height / 2, w: c.width, h: c.height }; draw(last);
  };
  const draw = p => {
    last = p; const q = clamp(p / .55), e = q < .5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2, l = (a, b, k = e) => a + (b - a) * k, m = l(Math.max(R.w / C.w, R.h / C.h) * 1.04, 1), X = l(R.x + R.w / 2, C.x), Y = l(R.y + R.h / 2, C.y);
    // first the photo grows out of the window, then the dark panel opens around it
    const g = clamp((q - .72) / .28), k = g * g * (3 - 2 * g), t = clamp(e * 3), W = l(R.w, C.w * m, t) / 2, H = l(R.h, C.h * m, t) / 2;
    burst.style.visibility = q > 0 ? 'visible' : 'hidden'; burst.style.opacity = clamp(q * 7);
    burst.style.clipPath = q < 1 ? `inset(${l(Y - H, 0, k)}px ${l(B.w - X - W, 0, k)}px ${l(B.h - Y - H, 0, k)}px ${l(X - W, 0, k)}px)` : '';
    card.style.transform = q < 1 ? `translate(${X - C.x}px,${Y - C.y}px) scale(${m})` : ''; stage.classList.toggle('in', q > .9);
  };
  lay(); addEventListener('resize', lay); document.fonts.ready.then(lay); if (!calm) scene(hero, draw, true);
  const pic = $('.house'), go = () => requestAnimationFrame(() => stage.classList.add('open')); pic.decode ? pic.decode().then(go, go) : go();
  if (!calm) $$('a[href="#tavola"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); glide(hero.offsetTop + (hero.offsetHeight - innerHeight) * .8); }));
}

/* Rows that move sideways while you scroll down. Touch and reduced motion get a normal swipe. */
$$('.pan').forEach(el => {
  const ok = matchMedia('(min-width: 801px) and (hover: hover) and (prefers-reduced-motion: no-preference)'), row = $('.pan-row', el), view = $('.pan-view', el), compass = $('.compass', el); let span = 0;
  const turn = x => { if (!compass) return; const w = row.offsetWidth, d = Math.round((((x + view.clientWidth / 2) / w * 360 - 20) + 360) % 360), n = root.lang === 'it' ? ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'] : ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']; compass.children[0].textContent = n[Math.round(d / 45) % 8]; compass.children[1].textContent = d + '°'; };
  const lay = () => { const live = ok.matches; el.classList.toggle('is-live', live); row.style.transform = ''; span = live ? Math.max(0, row.scrollWidth - view.clientWidth) : 0; el.style.height = live ? `calc(100svh + ${Math.round(span * .8)}px)` : ''; live ? view.removeAttribute('tabindex') : view.tabIndex = 0; turn(0); };
  lay(); addEventListener('resize', lay); ok.addEventListener('change', lay); document.fonts.ready.then(lay);
  scene(el, p => { if (span) { row.style.transform = `translate3d(${(-p * span).toFixed(1)}px,0,0)`; turn(p * span); } }, true);
  view.addEventListener('scroll', () => { if (!span) turn(view.scrollLeft); }, { passive: true });
  row.addEventListener('focusin', e => { if (span && e.target.matches(':focus-visible')) { view.scrollLeft = 0; const x = e.target.getBoundingClientRect().left - row.getBoundingClientRect().left; scrollTo(0, el.offsetTop + Math.min(span, Math.max(0, x - 200)) * .8); } });
});

/* Menu: which floor are we on */
{
  const links = $$('.floors a'), spots = { tavola: $('.table'), noi: $('.us'), camere: $('.rooms'), vista: $('.view') }, order = Object.keys(spots); let q = 0;
  const now = () => { q = 0; const y = innerHeight * .5; let on = $('.stage').classList.contains('in') ? 'tavola' : ''; for (const k of order) if (spots[k].getBoundingClientRect().top < y) on = k; if ($('.land').getBoundingClientRect().top < y) on = ''; links.forEach(a => a.hash === '#' + on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
  addEventListener('scroll', () => { q ||= requestAnimationFrame(now); }, { passive: true }); now();
}

/* Request form: works out the price from the published list. Sends nothing. */
{
  const f = $('form'), it = f.dataset.lang === 'it', sum = $('.sum', f), err = $('.err', f), out = $('output', f), E = f.elements, day = 864e5, P = { low: [0, 40, 70, 90], high: [0, 45, 80, 100] };
  const T = it ? { none: 'Scegli le date per vedere il totale.', order: 'La partenza deve essere dopo l’arrivo.', past: 'L’arrivo è già passato.', ask: 'Per queste date o per quattro persone il listino non dà un prezzo: lo dice l’hotel.', n: n => n === 1 ? '1 notte' : `${n} notti`, est: 'Stima dal listino, considerando i prezzi a notte. Da confermare con l’hotel.', miss: 'Mancano ', a: 'l’arrivo', b: 'la partenza', nm: 'il nome', and: ' e ' }
    : { none: 'Pick your dates to see the total.', order: 'Departure must be after arrival.', past: 'That arrival date has passed.', ask: 'The price list doesn’t cover these dates or four people: the hotel will tell you.', n: n => n === 1 ? '1 night' : `${n} nights`, est: 'Estimate from the price list, taking prices as per night. To be confirmed by the hotel.', miss: 'Please add ', a: 'your arrival', b: 'your departure', nm: 'your name', and: ' and ' };
  const d0 = new Date(), today = new Date(d0 - d0.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); E.a.min = E.b.min = today;
  const calc = () => { const a = Date.parse(E.a.value), b = Date.parse(E.b.value), n = Math.round((b - a) / day), r = +E.r.value; if (!(n > 0)) return { n: NaN, bad: n <= 0 }; if (n > 60 || r > 3) return { n, total: null }; let total = 0;
    for (let i = 0; i < n; i++) { const m = new Date(a + i * day).getUTCMonth() + 1, k = m === 7 || m === 8 ? 'high' : [5, 6, 9, 10].includes(m) ? 'low' : ''; if (!k) return { n, total: null }; total += P[k][r] + (E.d.checked ? 25 * r : 0); } return { n, total }; };
  const show = () => { const c = calc(); sum.textContent = ''; if (c.bad) return sum.append(T.order); if (!c.n) return sum.append(T.none); if (c.total == null) return sum.append(`${T.n(c.n)}. ${T.ask}`); const b = document.createElement('b'); b.textContent = it ? `${c.total} €` : `€${c.total}`; sum.append(b, ` ${T.n(c.n)}. ${T.est}`); };
  f.addEventListener('input', () => { show(); out.hidden = true; $$('[aria-invalid]', f).forEach(e => { if (e.value) e.removeAttribute('aria-invalid'); }); if (!$('[aria-invalid]', f)) err.textContent = ''; });
  E.a.addEventListener('change', () => { if (E.a.value) E.b.min = E.a.value; });
  f.addEventListener('submit', e => { e.preventDefault(); const miss = [['a', T.a], ['b', T.b], ['n', T.nm]].filter(([k]) => !E[k].value.trim()), c = calc(); let bad = miss.map(m => m[0]), msg = miss.length ? T.miss + miss.map(m => m[1]).join(', ').replace(/, ([^,]*)$/, T.and + '$1') + '.' : '';
    if (!msg && E.a.value < today) { bad = ['a']; msg = T.past; } if (!msg && c.bad) { bad = ['b']; msg = T.order; }
    ['a', 'b', 'n'].forEach(k => bad.includes(k) ? E[k].setAttribute('aria-invalid', 'true') : E[k].removeAttribute('aria-invalid')); err.textContent = msg; if (msg) { out.hidden = true; return E[bad[0]].focus(); }
    const D = v => new Date(v).toLocaleDateString(it ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), room = E.r.selectedOptions[0].text.toLowerCase(), din = E.d.checked;
    out.textContent = it ? `Non è partito nulla. All’hotel arriverebbe questo:\n\n«Buongiorno, sono ${E.n.value.trim()}. Vorrei una camera ${room} dal ${D(E.a.value)} al ${D(E.b.value)}${din ? ', con la cena' : ''}. È libera?»\n\nPer chiedere davvero: 0736 829564.`
      : `Nothing was sent. The hotel would receive this:\n\n“Hello, I’m ${E.n.value.trim()}. I’d like a ${room === 'for four' ? 'room for four' : room + ' room'} from ${D(E.a.value)} to ${D(E.b.value)}${din ? ', with dinner' : ''}. Is one free?”\n\nTo ask for real, call +39 0736 829564.`;
    out.hidden = false; out.focus(); });
}

/* Smooth scroll on computers only */
let lenis; function glide(y) { lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: calm ? 'instant' : 'smooth' }); }
if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const s = document.createElement('script'); s.src = new URL('lenis.min.js', document.querySelector('script[src$="app.js"]').src); s.onload = () => { lenis = new Lenis({ autoRaf: true, lerp: .11, anchors: true }); }; document.head.append(s);
}
