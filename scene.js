/* scene: one scroll progress (0 to 1) per element. Shared by hero/aperture.js and scroll/track.js.
   Measures only when sizes change, never while scrolling. Works with native scroll and with Lenis.
   scene(el, p => { ... })          0 when el enters at the bottom, 1 when it leaves at the top
   scene(el, p => { ... }, true)    for a tall section with a sticky child: 0 when it pins, 1 when it lets go */
window.scene = (() => {
  const all = []; let vh = 0, queued = 0;
  const clamp = v => Math.max(0, Math.min(1, v));
  const frame = () => { queued = 0; const y = scrollY;
    for (const s of all) { const p = clamp(s.pin ? (y - s.top) / Math.max(1, s.h - vh) : (y + vh - s.top) / (s.h + vh)); if (Math.abs(p - s.p) > .0002) s.draw(s.p = p); } };
  const ask = () => { queued ||= requestAnimationFrame(frame); };
  const measure = () => { vh = document.documentElement.clientHeight; for (const s of all) { const b = s.el.getBoundingClientRect(); s.top = b.top + scrollY; s.h = b.height; s.p = -1; } ask(); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', measure); addEventListener('load', measure);
  new ResizeObserver(measure).observe(document.documentElement);
  return (el, draw, pin = false) => { const s = { el, draw, pin, p: -1 }; all.push(s); measure(); return () => all.splice(all.indexOf(s), 1); };
})();