/* Movement: headings, pictures, sampler tiles, the moving words and the artwork-to-thread scene.
   Most of it is CSS driven by scroll position (see "Movement" in site.css). This file only starts what CSS cannot.
   People who ask their device for less motion get the finished state of everything. */

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (p, a, b) => clamp((p - a) / (b - a));

/* The header lies over the dark hero, then turns white before the headline reaches it. */
// The design studio's dark top does the same. Inner pages open on light cloth, so their header stays white.
const head = $('.head'), hero = $('.hero') ?? $('main > .top.studio-hero');
if (hero) {
  const title = $('h1', hero), home = hero.matches('.hero');
  let bar = head.offsetHeight, tick = 0;
  const turn = () => { tick = 0; head.classList.toggle('over', (home ? title.getBoundingClientRect().top : hero.getBoundingClientRect().bottom) > bar + 4); head.classList.toggle('moved', scrollY > 24); };
  // Measured at most once a frame while scrolling, and again once the fonts are in: they move the headline, enough on a
  // short screen to change the answer.
  turn(); addEventListener('scroll', () => { tick ||= requestAnimationFrame(turn); }, { passive: true });
  addEventListener('resize', () => { bar = head.offsetHeight; turn(); }); document.fonts?.ready.then(turn);
}

/* Phones: the tab bar is always in place (site.css), like an app, so it needs no script. */

if (!calm) {
  document.documentElement.classList.add('moves');
  // Every position is read before anything on the page changes: one layout, not one for each heading and picture.
  const fold = innerHeight * 0.92, below = (el) => el.getBoundingClientRect().top > fold;
  const heads = $$('main h2, .close h2').filter((h) => !h.closest('.hero, .scene, .hoop, .sampler, .posts, .family, .studio') && !h.children.length && below(h));
  const pics = $$('.pics img, .duo img, .wide-pic img, .team-pic img, .family img, .design-pic img').filter(below);
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -5% 0px', threshold: 0 });

  /* Headings come up word by word. Each word stays real text, so it can be read aloud, selected and translated. */
  for (const h of heads) {
    h.classList.add('words');
    const words = h.textContent.trim().split(/\s+/);
    h.replaceChildren(...words.flatMap((w, i) => { const o = document.createElement('span'), s = document.createElement('span'); s.textContent = w; s.style.setProperty('--i', i); o.append(s); return i ? [' ', o] : [o]; }));
    seen.observe(h);
  }
  /* Pictures fill in row by row, the way a shape fills with thread. */
  // Starts a little before the picture is fully in view, waits until it has loaded, and drops the mask when done.
  const fill = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const im = e.target; fill.unobserve(im);
    const go = () => requestAnimationFrame(() => im.classList.add('in'));
    im.complete && im.naturalWidth ? go() : (im.addEventListener('load', go, { once: true }), im.addEventListener('error', go, { once: true }), im.loading = 'eager');
    im.addEventListener('transitionend', (t) => { if (t.propertyName === '--fill') im.classList.add('done'); });
  }), { rootMargin: '0px 0px -4% 0px', threshold: 0.04 });
  for (const im of pics) { im.classList.add('fills'); fill.observe(im); }
}

/* Sampler: each tile shows the artwork first and is then sewn. A soft light follows the pointer across the cloth; the tile itself never tilts. */
const tiles = $$('.tile');
if (tiles.length) {
  if (!calm) {
    const io = new IntersectionObserver((es) => es.forEach(async (e) => { if (!e.isIntersecting) return; io.unobserve(e.target); await $('.thread', e.target).decode().catch(() => {}); e.target.classList.add('sewn'); }), { threshold: 0.45 });
    // A picture that is fully clipped is never fetched by lazy loading, so fetch it when the tile comes close.
    const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { near.unobserve(e.target); $('.thread', e.target).loading = 'eager'; } }), { rootMargin: '500px' });
    tiles.forEach((t) => {
      t.classList.add('waits'); near.observe(t); io.observe(t);
      const th = $('.thread', t); th.addEventListener('transitionend', (e) => { if (e.propertyName === '--sew') th.classList.add('done'); });
    });
  }
  if (!calm && matchMedia('(hover: hover)').matches) for (const t of tiles) {
    const cloth = $('.tile-cloth', t);
    t.addEventListener('pointermove', (e) => { const b = cloth.getBoundingClientRect(), x = clamp((e.clientX - b.left) / b.width), y = clamp((e.clientY - b.top) / b.height); cloth.style.setProperty('--x', x); cloth.style.setProperty('--y', y); });
    t.addEventListener('pointerleave', () => { cloth.style.removeProperty('--x'); cloth.style.removeProperty('--y'); });
  }
}

/* Seams sew as they come into view. Their progress eases towards the scroll position instead of following it step by step. */
const seams = $$('.seam');
if (seams.length && !calm) {
  const all = seams.map((el) => ({ el, now: 0, shown: -1 }));
  let id = 0, last = 0;
  // Time-based easing: the same glide at 60 Hz or 144 Hz, and no stepping when a frame is late.
  const glide = (t = performance.now()) => {
    id = 0; let moving = false;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 1 / 60), k = 1 - Math.exp(-dt * 4.2); last = t;
    // Every position is read before any style is written, so the browser lays the page out once a frame, not once a seam.
    const boxes = all.map((s) => s.el.getBoundingClientRect());
    for (const [i, s] of all.entries()) {
      const b = boxes[i];
      if (b.bottom < -200 || b.top > innerHeight + 200) { if (s.now !== s.shown) { s.shown = s.now; s.el.style.setProperty('--p', s.now.toFixed(4)); } continue; }
      const raw = clamp((innerHeight * 0.96 - b.top) / (innerHeight * 0.7)), goal = raw * raw * (3 - 2 * raw), gap = goal - s.now;
      if (Math.abs(gap) < 0.0004) { if (s.now !== goal) { s.now = goal; s.el.style.setProperty('--p', goal.toFixed(4)); } continue; }
      s.now += gap * k; moving = true;
      if (Math.abs(s.now - s.shown) > 0.0002) { s.shown = s.now; s.el.style.setProperty('--p', s.now.toFixed(4)); }
    }
    if (moving) id = requestAnimationFrame(glide); else last = 0;
  };
  all.forEach((s) => s.el.style.setProperty('--p', 0));
  addEventListener('scroll', () => { if (!id) id = requestAnimationFrame(glide); }, { passive: true });
  glide();
}

/* Moving words lean with the speed of the scroll, then settle. */
const band = $('.kinetic');
if (band && !calm) {
  let last = scrollY, lean = 0, on = false, id = 0;
  const step = () => { id = 0; const v = scrollY - last; last = scrollY; lean += (clamp(v / 9, -9, 9) - lean) * 0.14; band.style.setProperty('--lean', `${lean.toFixed(2)}deg`); if (on && (Math.abs(lean) > 0.02 || v)) id = requestAnimationFrame(step); };
  new IntersectionObserver((es) => { on = es.at(-1).isIntersecting; last = scrollY; }).observe(band);
  addEventListener('scroll', () => { if (on && !id) id = requestAnimationFrame(step); }, { passive: true });
}

/* From artwork to thread: a crest is planned and sewn as the page is scrolled, and unpicked on the way back up. */
// Started without waiting, so that nothing else on the page is held up while the scene loads.
const scene = $('.scene');
if (scene) (async () => {
  await new Promise((go) => new IntersectionObserver((es, io) => { if (es.at(-1).isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '600px' }).observe(scene));
  const { loadImage, planned, stepper } = await import('./stitch.js');
  const THREAD = [[164, 28, 56], [222, 176, 70], [250, 246, 238], [190, 142, 42], [24, 38, 80]];
  // Planned ahead of time: working the stitches out here would hold up the page for a second or more.
  const [art, p] = await Promise.all([loadImage('/Rozelle-Embroidery/assets/img/crest.webp'), planned('/Rozelle-Embroidery/assets/js/crest-plan.json', THREAD)]), sew = stepper(p);
  const canvas = $('canvas', scene), ctx = canvas.getContext('2d'), steps = $$('.scene-step', scene), count = $('.scene-count', scene);
  let w, h, dpr, k = 1, size = '', was = -1, id = 0;
  const lines = (n, alpha) => {
    const by = THREAD.map(() => new Path2D());
    for (let i = 0; i < n; i += 2) { const s = p.stitches[i]; by[s[4]].moveTo(s[0], s[1]); by[s[4]].lineTo(s[2], s[3]); }
    ctx.save(); ctx.translate((w - p.w * k) / 2, (h - p.h * k) / 2); ctx.scale(k, k); ctx.globalAlpha = alpha; ctx.lineWidth = Math.max(0.6, dpr * 0.5) / k;
    by.forEach((path, k) => { ctx.strokeStyle = ['#e0577a', '#e8c272', '#f4efe6', '#c99a45', '#9fb2e0'][k]; ctx.stroke(path); });
    ctx.restore();
  };
  const needle = (x, y, n, colour) => {
    // Each stitch is one stroke of the needle: it lifts and drops as the count moves on, and pulls its thread from the machine above.
    const lift = (0.5 + 0.5 * Math.sin(n * 1.7)) * 7 * dpr; x += Math.cos(-1.02) * lift; y += Math.sin(-1.02) * lift;
    const eye = [x + Math.cos(-1.02) * 104 * dpr, y + Math.sin(-1.02) * 104 * dpr];
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = colour; ctx.lineWidth = 1.6 * dpr; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 4 * dpr; ctx.shadowOffsetY = 3 * dpr;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(eye[0] + 26 * dpr, eye[1] + 30 * dpr, eye[0], eye[1]); ctx.quadraticCurveTo(eye[0] - 10 * dpr, eye[1] - 60 * dpr, eye[0] + 18 * dpr, -10); ctx.stroke();
    // A small bright point where the needle meets the cloth.
    const spot = ctx.createRadialGradient(x, y, 0, x, y, 9 * dpr); spot.addColorStop(0, 'rgba(255,240,225,.55)'); spot.addColorStop(1, 'rgba(255,240,225,0)');
    ctx.shadowColor = 'transparent'; ctx.fillStyle = spot; ctx.fillRect(x - 9 * dpr, y - 9 * dpr, 18 * dpr, 18 * dpr); ctx.restore();
    const l = 120 * dpr, a = -1.02, g = ctx.createLinearGradient(x - 3 * dpr, y, x + 3 * dpr, y + 3 * dpr); g.addColorStop(0, '#fff'); g.addColorStop(0.5, '#a9a3a6'); g.addColorStop(1, '#4b4347');
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 10 * dpr; ctx.shadowOffsetX = 8 * dpr; ctx.shadowOffsetY = 16 * dpr;
    const c = Math.cos(a), s = Math.sin(a), b = 2.3 * dpr; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + c * l * 0.16 - s * b, y + s * l * 0.16 + c * b); ctx.lineTo(x + c * l - s * b, y + s * l + c * b); ctx.lineTo(x + c * (l + 6 * dpr), y + s * (l + 6 * dpr)); ctx.lineTo(x + c * l + s * b, y + s * l - c * b); ctx.lineTo(x + c * l * 0.16 + s * b, y + s * l * 0.16 - c * b); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  };
  const paint = (q) => {
    const planned = part(q, 0.14, 0.44), sewn = calm ? 1 : part(q, 0.5, 0.93), n = Math.round(p.stitches.length * sewn);
    ctx.clearRect(0, 0, w, h);
    const flat = 1 - part(q, 0.12, 0.3) * 0.93; ctx.globalAlpha = sewn === 1 ? 0 : flat; ctx.drawImage(art, (w - p.w * k) / 2, (h - p.h * k) / 2, p.w * k, p.h * k); ctx.globalAlpha = 1;
    if (planned && sewn < 0.6) lines(Math.round(p.stitches.length * planned), 0.85 * (1 - sewn / 0.6) ** 2);
    if (n) {
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 9 * dpr; ctx.shadowOffsetX = 3 * dpr; ctx.shadowOffsetY = 6 * dpr;
      const t = sew.to(n); ctx.drawImage(t, (w - p.w * k) / 2 - p.pad * k, (h - p.h * k) / 2 - p.pad * k, t.width * k, t.height * k); ctx.restore();
    }
    const at = sewn > 0 && sewn < 1 ? p.stitches[Math.min(n, p.stitches.length - 1)] : null;
    if (at) needle((w - p.w * k) / 2 + at[2] * k, (h - p.h * k) / 2 + at[3] * k, n, `rgb(${THREAD[at[4]].join(',')})`);
    // As the last stitches go in, a warm light comes up behind the finished crest.
    scene.style.setProperty('--glow', (calm ? 1 : part(q, 0.84, 0.97)).toFixed(3));
    const stage = q < 0.16 ? 0 : q < 0.5 ? 1 : 2; steps.forEach((s, i) => s.classList.toggle('on', i === stage));
    const shown = stage === 2 || calm ? n : Math.round(p.stitches.length * planned); count.textContent = stage || calm ? `${shown.toLocaleString('en-ZA')} of ${p.stitches.length.toLocaleString('en-ZA')} stitches` : '';
  };
  const where = () => { const b = scene.getBoundingClientRect(); return calm ? 1 : clamp(-b.top / Math.max(1, b.height - innerHeight)); };
  // Eased towards the scroll position over time, so the sewing glides instead of jumping with each turn of the wheel.
  let now = where(), tl = 0;
  const frame = (t = performance.now()) => {
    id = 0; const goal = where(), dt = Math.min(0.05, tl ? (t - tl) / 1000 : 1 / 60); tl = t;
    now += (goal - now) * (1 - Math.exp(-dt * 6)); if (Math.abs(goal - now) < 0.0003) now = goal;
    if (w && Math.abs(now - was) > 0.0002) { was = now; paint(now); }
    if (now !== goal) id = requestAnimationFrame(frame); else tl = 0;
  };
  const ask = () => { if (!id) id = requestAnimationFrame(frame); };
  const fit = () => {
    const b = canvas.parentElement.getBoundingClientRect(), key = `${Math.round(b.width)}x${Math.round(b.height)}`; if (key === size || !b.width) return; size = key;
    dpr = Math.min(2, devicePixelRatio || 1); w = canvas.width = Math.round(b.width * dpr); h = canvas.height = Math.round(b.height * dpr);
    k = Math.min(h * 0.84 / p.h, w * 0.8 / p.w); was = -1; ask();
  };
  if (!calm) scene.classList.add('on');
  fit(); let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(fit, 120); }).observe(canvas.parentElement);
  addEventListener('scroll', ask, { passive: true });
})();
