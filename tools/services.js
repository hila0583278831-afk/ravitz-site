(function(){
  const $ = (id) => document.getElementById(id), root = document.documentElement, clamp = (v) => Math.min(1, Math.max(0, v));
  const rm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 760px)');
  const calm = () => rm.matches || root.classList.contains('a11y-still');

  // the form on this page opens on lifestyle services
  const sel = document.querySelector('#contact select[name="type"]');
  if (sel) [...sel.options].forEach((o) => { o.defaultSelected = /lifestyle/i.test(o.text); });

  // the film
  const sec = $('beyond'), v = $('svf-v'), ui = $('svf-ui'), end = $('svf-end'), pp = $('svf-pp');
  const caps = [...$('svf-c').children], chs = [...document.querySelectorAll('.svf-ch')];
  const AT = [0, 4.6, 8.8, 13, 17.2, 21.4, 25.6], LAST = AT.length - 2;   // where each scene begins (the middle of its dissolve)
  let seen = false, held = false, ended = false, small = null, open = 1, lr = 0, raf = 0, was;
  const source = () => { if (small === phone.matches) return; small = phone.matches; const s = small ? '-sm' : ''; v.poster = 'assets/services/film' + s + '.jpg'; v.src = 'assets/services/film' + s + '.mp4?v=2'; };
  const sync = () => { if (seen && !held && !ended && !calm()) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); };
  const lock = () => { ui.inert = ended && !phone.matches; ui.classList.toggle('off', open < .6); };   // reachable by keyboard before the frame has opened
  const mark = () => { const p = v.paused; sec.classList.toggle('paused', p); pp.setAttribute('aria-label', p ? 'Play the film' : 'Pause the film'); };
  const finish = (on) => { const held = on && ui.contains(document.activeElement); ended = on; sec.classList.toggle('ended', on); end.inert = !on; lock(); if (held) $('svf-again').focus({ preventScroll: true }); };
  const start = (t) => { finish(false); held = false; v.currentTime = t; v.play().catch(() => {}); };
  function show() {
    const t = v.currentTime; let k = 0; while (k < LAST && t >= AT[k + 1]) k++;
    caps.forEach((c, i) => c.classList.toggle('on', i === k && (v.paused || (t - AT[k] > .45 && (k === LAST || AT[k + 1] - t > .55)))));
    chs.forEach((b, i) => { b.setAttribute('aria-current', String(i === k)); b.lastElementChild.style.setProperty('--f', i < k ? 1 : i > k ? 0 : clamp((t - AT[k]) / (AT[k + 1] - AT[k])).toFixed(3)); });
  }
  const loop = () => { cancelAnimationFrame(lr); const f = () => { show(); if (!v.paused) lr = requestAnimationFrame(f); }; f(); };
  v.addEventListener('play', () => { mark(); loop(); }); v.addEventListener('pause', () => { mark(); show(); });
  v.addEventListener('ended', () => finish(true)); v.addEventListener('seeked', show);
  pp.onclick = () => { if (v.paused) { held = false; v.play().catch(() => {}); } else { held = true; v.pause(); } };
  $('svf-again').onclick = () => { start(0); pp.focus({ preventScroll: true }); };
  chs.forEach((b, i) => { b.onclick = () => start(i ? AT[i] + .1 : 0); });
  ui.addEventListener('focusin', () => { if (open < .6) setTimeout(() => scrollTo({ top: sec.getBoundingClientRect().top + scrollY + innerHeight, behavior: 'auto' }), 60); });
  source(); phone.addEventListener('change', () => { source(); sync(); }); show();

  // scroll: the frame opens; photos drift inside their cells
  const st = $('svf-st'), pics = [...document.querySelectorAll('.svr figure')];
  function update() {
    raf = 0; const vh = innerHeight, r = sec.getBoundingClientRect();
    if (phone.matches) {
      open = 1; const f = v.getBoundingClientRect(); seen = f.top < vh * .75 && f.bottom > vh * .2;
    } else {
      const p = calm() ? 1 : clamp(-r.top / (vh * .95)), q = 1 - (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2), w = sec.clientWidth, px = (n) => (q * n).toFixed(1) + 'px';
      open = p;
      const vars = { p: p.toFixed(4), o: clamp((p - .55) / .35).toFixed(3), t: px(vh * .16), b: px(vh * .13), l: px(w * .46), r: px(w * .0785), q: px(w * .17), x: px(w * .15) };
      for (const k in vars) st.style.setProperty('--' + k, vars[k]);
      seen = r.top < vh * .3 && r.bottom > vh * .4;
    }
    lock(); if (seen !== was) { was = seen; sync(); }
    if (!calm() && !phone.matches) pics.forEach((f) => { const b = f.getBoundingClientRect(); if (b.bottom > 0 && b.top < vh) f.firstElementChild.style.setProperty('--y', (((b.top + b.height / 2) / vh - .5) * -b.height * .1).toFixed(1) + 'px'); });
  }
  const on = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); update();
  let still = calm(); new MutationObserver(() => { if (calm() !== still) { still = calm(); sync(); on(); } }).observe(root, { attributes: true, attributeFilter: ['class'] });
})();
