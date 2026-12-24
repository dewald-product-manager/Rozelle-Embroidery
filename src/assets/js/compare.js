/* The hoop at the top of the design page: flat artwork on the left, the same logo in thread on the right.
   The seam follows a finger, the mouse or the arrow keys (through a hidden range input), and sweeps in once when the page opens. */
const fig = document.querySelector('[data-compare]');
if (fig) {
  const hoop = fig.querySelector('.cmp-hoop'), cloth = fig.querySelector('.cmp-cloth'), range = fig.querySelector('.cmp-range');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let at = 50, touched = false, raf = 0;
  const set = (v) => { at = Math.max(0, Math.min(100, v)); hoop.style.setProperty('--at', `${at}%`); range.value = Math.round(at); };
  const stop = () => { touched = true; cancelAnimationFrame(raf); };
  const fromX = (x) => { const r = cloth.getBoundingClientRect(); set(((x - r.left) / r.width) * 100); };

  hoop.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    stop(); hoop.setPointerCapture(e.pointerId); hoop.classList.add('dragging'); fromX(e.clientX);
  });
  hoop.addEventListener('pointermove', (e) => { if (hoop.hasPointerCapture(e.pointerId)) fromX(e.clientX); });
  const end = () => hoop.classList.remove('dragging');
  hoop.addEventListener('pointerup', end); hoop.addEventListener('pointercancel', end);
  range.addEventListener('input', () => { stop(); set(+range.value); });

  fig.querySelectorAll('[data-show]').forEach((b) => b.addEventListener('click', () => {
    fig.querySelectorAll('[data-show]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    fig.querySelectorAll('[data-pair]').forEach((p) => { p.hidden = p.dataset.pair !== b.dataset.show; });
  }));

  /* One sweep when the hoop is first seen: the thread side slides in from the right and stops in the middle. */
  if (!still) {
    set(97);
    const img = fig.querySelector('.cmp-pair:not([hidden]) img');
    const go = () => {
      if (touched) return;
      const t0 = performance.now(), from = at, to = 50, dur = 1500;
      const step = (now) => {
        if (touched) return;
        const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
        set(from + (to - from) * e);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const start = () => setTimeout(go, 450);
    (img.complete ? Promise.resolve() : new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); })).then(start);
  }
}

/* A visitor with a logo in progress gets a way straight back to it. */
try { if (localStorage.getItem('rozelle-studio-board')) document.querySelector('[data-resume]')?.removeAttribute('hidden'); } catch { /* storage blocked */ }
