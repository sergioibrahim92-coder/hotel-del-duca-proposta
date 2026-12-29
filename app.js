const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* Hero: the real photo has holes where the blinds are. The camera goes in through the large left window. */
{
  const hero = $('.hero'), stage = $('.stage'), cams = $$('.cam'), oven = $('.oven'), up = $('.up'), ground = $('.ground'), fire = $('.fire');
  const win = { x: 733, y: 716, w: 113, h: 122 }; let vw, vh, s, cx, cy, Z, last = 0;
  const lay = () => {
    vw = stage.clientWidth; vh = stage.clientHeight; const small = vw <= 800; let x;
    const bar = $('.bar').getBoundingClientRect().bottom - $('.top').getBoundingClientRect().top;
    stage.style.setProperty('--ut', bar + (small ? 6 : 10) + 'px');
    const foot = up.offsetTop + up.offsetHeight;                       // the roof ridge covers the feet of the letters
    if (small) { s = Math.max(vw / 850, vh * .56 / 1296); x = vw / 2 - 985 * s; } else { s = vw / 1936; x = 0; }
    let y = foot - 129 * s - (small ? 10 : vw * .024); if (y + 1296 * s < vh - (small ? 60 : 0)) { if (small) y = Math.max(y, 0); else { s = (vh - y) / 1296; x = (vw - 1936 * s) / 2; } }
    stage.style.setProperty('--s', s); stage.style.setProperty('--x', x + 'px'); stage.style.setProperty('--y', y + 'px');
    cx = x + win.x * s; cy = y + win.y * s; Z = Math.max(vw / (win.w * s * .9), vh / (win.h * s * .84)); draw(last);
  };
  const draw = p => {
    last = p; if (calm) return;
    const q = clamp(p / .62), z = Z ** (q * q * (3 - 2 * q)), k = (1 - 1 / z) / (1 - 1 / Z), X = cx + (vw / 2 - cx) * k, Y = cy + (vh / 2 - cy) * k;
    for (const c of cams) { c.style.transform = `translate(${X - cx * z}px,${Y - cy * z}px) scale(${z})`; c.style.visibility = q >= 1 ? 'hidden' : ''; c.style.willChange = q < 1 ? 'transform' : ''; }
    const m0 = Math.max(win.h * s * 1.5 / vh, win.w * s * 1.15 / vw), m = m0 ** (1 - k), hw = win.w * s * z * .58 / m, hh = win.h * s * z * .66 / m;
    oven.style.transform = `translate(${X - vw / 2}px,${Y - vh / 2}px) scale(${m})`;
    oven.style.clipPath = q >= 1 ? '' : `inset(${Math.max(0, vh / 2 - hh)}px ${Math.max(0, vw / 2 - hw)}px)`;
    ground.style.opacity = clamp(1 - q * 5); ground.style.visibility = q > .2 ? 'hidden' : ''; stage.style.setProperty('--shade', q < .5 ? 1 - q * 2 : clamp((p - .6) * 8));
    stage.classList.toggle('in', p > .66);
  };
  if (calm) { root.classList.add('still'); const flat = oven.cloneNode(true); flat.classList.add('flat'); flat.append(fire); hero.append(flat); }
  lay(); addEventListener('resize', lay); document.fonts.ready.then(lay); if (!calm) scene(hero, draw, true);
  const pic = $('.front img'), go = () => requestAnimationFrame(() => stage.classList.add('open'));
  pic.decode ? pic.decode().then(go, go) : go();
  // Anchor for "Tavola": the moment the camera is inside
  $$('a[href="#tavola"]').forEach(a => a.addEventListener('click', e => { if (calm) return; e.preventDefault(); glide(hero.offsetTop + (hero.offsetHeight - vh) * .8); }));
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

/* Rooms: the blind comes down, the room changes, the blind goes up. */
{
  const sec = $('.rooms'), pane = $('.pane'), bs = $$('.pick button'); let job;
  bs.forEach(b => b.addEventListener('click', () => { if (b.getAttribute('aria-pressed') === 'true') return; bs.forEach(o => o.setAttribute('aria-pressed', o === b)); clearTimeout(job); pane.classList.add('shut');
    job = setTimeout(() => { sec.classList.toggle('verde', b.dataset.room === 'verde'); job = setTimeout(() => pane.classList.remove('shut'), calm ? 0 : 120); }, calm ? 0 : 760); }));
}

/* Lift panel: which floor are we on */
{
  const links = $$('.lift a'), spots = { tavola: $('.hero'), noi: $('.us'), camere: $('.rooms'), vista: $('.view') }, order = Object.keys(spots); let q = 0;
  const now = () => { q = 0; const y = innerHeight * .5; let on = ''; for (const k of order) if (spots[k].getBoundingClientRect().top < y) on = k; if (on === 'tavola' && scrollY < innerHeight * .9) on = ''; links.forEach(a => a.hash === '#' + on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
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
