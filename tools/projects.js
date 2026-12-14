(function(){
  const root = document.documentElement, clamp = (v) => Math.min(1, Math.max(0, v)), $ = (id) => document.getElementById(id);
  const rm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 760px)');
  const calm = () => rm.matches || root.classList.contains('a11y-still');
  const still = () => calm() || phone.matches;   // phones show the sukkah as one still block

  // each project: the list drives the picture; left alone, the pictures change by themselves
  document.querySelectorAll('.pw').forEach((p) => {
    const ims = [...p.querySelectorAll('.pw-im img')], bs = [...p.querySelectorAll('.pw-l button')];
    let k = Math.max(0, bs.findIndex((b) => b.classList.contains('on'))), hold = false, seen = false, want = k;
    const get = (i) => { const m = ims[i]; if (m && m.dataset.src) { m.loading = 'eager'; m.src = m.dataset.src; delete m.dataset.src; } return m; };
    const show = (i) => {
      want = i; const m = get(i); bs.forEach((b, j) => b.classList.toggle('on', j === i));
      if (phone.matches) { const l = bs[i].closest('ol'); l.scrollTo({ left: bs[i].offsetLeft - l.offsetLeft - (l.clientWidth - bs[i].offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); }
      const go = () => { if (want !== i) return; k = i; ims.forEach((x, j) => { x.classList.toggle('on', j === i); x.alt = j === i ? bs[i].textContent : ''; }); get((i + 1) % ims.length); };
      if (m.complete && m.naturalWidth) go(); else m.decode().then(go, go);
    };
    bs.forEach((b, i) => { b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hold = true; show(i); } }); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { hold = true; show(i); } }); });
    const pl = p.querySelector('.pw-l'); let t = 0;
    pl.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hold = false; });
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach((n) => pl.addEventListener(n, () => { hold = true; clearTimeout(t); t = setTimeout(() => { hold = false; }, 7000); }, { passive: true }));   // a finger on the list stops it from moving by itself
    p.querySelector('.pw-l').addEventListener('focusout', () => { hold = false; });
    new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; if (seen) get((k + 1) % ims.length); }, { threshold: .25 }).observe(p.querySelector('.pw-im'));
    setInterval(() => { if (seen && !hold && !calm() && !document.hidden && !$('tour').classList.contains('on')) show((k + 1) % ims.length); }, 4200);
  });

  // the sukkah terrace: scroll tells it
  const sec = $('sukkah'), st = $('pk-st'), cv = $('pk-cv'), g = cv.getContext('2d'), copy = st.querySelector('.pk-b'), svg = st.querySelector('.pk-o');
  const N = 75, im = []; let step = 1, raf = 0, last = null, asked = false;
  const load = () => { if (asked) return; asked = true; step = phone.matches || (innerWidth <= 1100 && matchMedia('(pointer:coarse)').matches) ? 2 : 1; for (const s of [16, 8, 4, 2, 1]) for (let f = 0; f < N; f += s) if (f % step === 0 && !im[f]) { const i = im[f] = new Image(); i.onload = () => { i.ok = true; draw(); }; i.src = 'assets/tour/spirit/11/' + (step === 2 ? 'm/' : '') + String(f + 1).padStart(2, '0') + '.webp?v=3'; } };
  let at = 0;
  const draw = () => {
    for (let d = 0; d < N; d++) { const i = im[at - d] && im[at - d].ok ? im[at - d] : im[at + d] && im[at + d].ok ? im[at + d] : null; if (!i) continue; if (i === last) return; last = i; if (cv.width !== i.naturalWidth) { cv.width = i.naturalWidth; cv.height = i.naturalHeight; } g.drawImage(i, 0, 0); return; }
  };
  const outline = () => {                              // the gold line around the frame follows the curve of its corner
    const w = svg.clientWidth, h = svg.clientHeight, o = Math.max(8, h * .018), r = w * .42 + o; if (!w || outline.k === w + '|' + h) return; outline.k = w + '|' + h;
    svg.innerHTML = `<path pathLength="1" d="M${-o} ${h + o} V${-o} H${w + o - r} A${r} ${r} 0 0 1 ${w + o} ${r - o} V${h + o} Z"/>`;
  };
  function update() {
    raf = 0; const vh = innerHeight, r = sec.getBoundingClientRect(); outline();
    if (r.top < vh * 2.5 && r.bottom > -vh) load(); else return;
    const p = still() ? 1 : clamp(-r.top / (r.height - vh)), s = (a, b) => { const t = clamp((p - a) / (b - a)); return (t * t * (3 - 2 * t)).toFixed(3); }, v = { a1: still() ? 1 : .35 + .65 * s(-.12, .02), a2: s(.02, .08), a3: s(.08, .14), out: s(.22, .3), dr: s(.26, .42), op: s(.36, .5), b: s(.4, .5), k1: s(.5, .57), k2: s(.57, .64), k3: s(.64, .71), k4: s(.7, .76) };
    for (const k in v) st.style.setProperty('--' + k, v[k]);
    copy.classList.toggle('off', p < .7); at = Math.round(clamp((p - .36) / .6) * (N - 1) / step) * step; draw();
  }
  copy.addEventListener('focusin', () => { if (!still() && copy.classList.contains('off')) setTimeout(() => scrollTo({ top: sec.getBoundingClientRect().top + scrollY + (sec.offsetHeight - innerHeight) * .85, behavior: 'auto' }), 60); });
  const on = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); update();
  new MutationObserver(on).observe(root, { attributes: true, attributeFilter: ['class'] });
})();
