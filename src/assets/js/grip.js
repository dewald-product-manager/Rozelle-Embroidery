/* Move and resize a logo on a garment, the way a phone photo editor works.
   One finger (or the mouse) drags it from anywhere on the picture, so the finger never hides it; a quick tap sends it
   to that spot. Two fingers pinch to resize and move it together, a corner pulls it larger or smaller, and a trackpad
   pinch (Ctrl + wheel) or the + and - keys resize it too. Near one of the usual places it settles there, with a small
   tick on phones that can vibrate.

   grip(stage, o) draws a box with four corners over the picture and returns { sync, to, busy }.
   o.get()        the logo now, in CSS pixels of the stage: { x, y, w, h } (centre and size), or null to hide the box
   o.set(s, end)  take a new { x, y, w }; end is true once a gesture is finished
   o.snaps()      the usual places, [{ x, y }] in CSS pixels
   o.limits()     [narrowest, widest] width in CSS pixels
   o.tag()        words shown under the box while it changes, such as "9 cm"
   o.start()      called as a gesture begins (to hide a hint, or remember where the logo was) */
const ease = (t) => 1 - (1 - t) ** 3;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const tick = () => { try { navigator.vibrate?.(8); } catch { /* not allowed here */ } };

export function grip(stage, o) {
  const box = document.createElement('div'); box.className = 'grip'; box.hidden = true; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `${['nw', 'ne', 'se', 'sw'].map((c) => `<i class="grip-h" data-c="${c}"></i>`).join('')}<span class="grip-tag"></span>`;
  const dots = document.createElement('div'); dots.className = 'grip-dots'; dots.setAttribute('aria-hidden', 'true');
  stage.append(dots, box);
  const tagEl = box.querySelector('.grip-tag');
  const pts = new Map();
  let g = null, snapped = null, anim = 0, wheelT = 0, keyT = 0;

  const local = (e) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function sync() {
    const s = o.get();
    box.hidden = !s;
    if (!s) return;
    box.style.cssText = `--x:${s.x}px;--y:${s.y}px;--w:${s.w}px;--h:${s.h}px`;
    tagEl.textContent = o.tag?.() || '';
  }
  function showDots(on) {
    stage.classList.toggle('gripping', on);
    if (on) dots.replaceChildren(...o.snaps().map((p) => { const i = document.createElement('i'); i.style.cssText = `--x:${p.x}px;--y:${p.y}px`; return i; }));
  }
  // Keep the centre on the picture, the width inside its limits, and settle on a usual place when close to one.
  function apply(s, end = false, snap = true) {
    const W = stage.clientWidth, H = stage.clientHeight, [lo, hi] = o.limits();
    s.w = Math.min(hi, Math.max(lo, s.w)); s.x = Math.min(W, Math.max(0, s.x)); s.y = Math.min(H, Math.max(0, s.y));
    if (snap) {
      const near = o.snaps().map((p) => [Math.hypot(p.x - s.x, p.y - s.y), p]).sort((a, b) => a[0] - b[0])[0];
      const r = Math.max(12, W * 0.035);
      if (near && near[0] < r) { s.x = near[1].x; s.y = near[1].y; if (snapped !== near[1]) { snapped = near[1]; tick(); } } else snapped = null;
    }
    o.set(s, end); sync();
  }
  // A short glide to a new state: after a tap, or back onto the garment.
  function to(target, done) {
    cancelAnimationFrame(anim);
    const from = o.get(); if (!from) return;
    if (still()) { apply({ ...target }, true, false); done?.(); return; }
    const t0 = performance.now(), T = 240;
    const step = (now) => {
      const t = Math.min(1, (now - t0) / T), k = ease(t);
      const s = { x: from.x + (target.x - from.x) * k, y: from.y + (target.y - from.y) * k, w: from.w + (target.w - from.w) * k };
      if (t < 1) { apply(s, false, false); anim = requestAnimationFrame(step); } else { apply({ ...target }, true, false); done?.(); }
    };
    anim = requestAnimationFrame(step);
  }

  stage.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || !o.get() || e.target.closest?.('button, a, input, select')) return; // the buttons on the picture keep their clicks
    cancelAnimationFrame(anim);
    try { stage.setPointerCapture(e.pointerId); } catch { /* a pointer the browser no longer tracks */ }
    const p = local(e); pts.set(e.pointerId, p);
    const s = o.get();
    if (pts.size === 1) {
      o.start?.();
      const corner = e.target.closest?.('.grip-h');
      g = { mode: corner ? 'scale' : 'move', p0: p, s0: s, t0: performance.now(), moved: false, d0: Math.max(8, Math.hypot(p.x - s.x, p.y - s.y)) };
      stage.classList.add(corner ? 'sizing' : 'moving');
    } else if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      g = { mode: 'pinch', s0: s, d0: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), m0: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, moved: true };
      stage.classList.add('sizing');
    }
    showDots(true);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!g || !pts.has(e.pointerId)) return;
    const p = local(e); pts.set(e.pointerId, p);
    if (g.mode === 'pinch' && pts.size >= 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      apply({ x: g.s0.x + m.x - g.m0.x, y: g.s0.y + m.y - g.m0.y, w: g.s0.w * d / g.d0 });
    } else if (g.mode === 'scale') {
      apply({ x: g.s0.x, y: g.s0.y, w: g.s0.w * Math.hypot(p.x - g.s0.x, p.y - g.s0.y) / g.d0 }, false, false);
    } else if (g.mode === 'move') {
      const dx = p.x - g.p0.x, dy = p.y - g.p0.y;
      if (!g.moved && Math.hypot(dx, dy) < 6) return; // still a tap
      g.moved = true;
      apply({ x: g.s0.x + dx, y: g.s0.y + dy, w: g.s0.w });
    }
  });
  const up = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (!g) return;
    if (pts.size === 1 && g.mode === 'pinch') { // one finger lifted: carry on moving with the other
      const [p] = [...pts.values()]; g = { mode: 'move', p0: p, s0: o.get(), moved: true }; return;
    }
    if (pts.size) return;
    const was = g; g = null; stage.classList.remove('moving', 'sizing'); showDots(false);
    if (was.mode === 'move' && !was.moved && e.type === 'pointerup' && performance.now() - was.t0 < 400) {
      // A tap: the logo glides to that spot, settling on a usual place if it is near one.
      const near = o.snaps().map((q) => [Math.hypot(q.x - was.p0.x, q.y - was.p0.y), q]).sort((a, b) => a[0] - b[0])[0];
      const at = near && near[0] < Math.max(12, stage.clientWidth * 0.035) ? near[1] : was.p0;
      to({ x: at.x, y: at.y, w: was.s0.w });
      return;
    }
    const s = o.get(); if (s) apply(s, true, was.mode !== 'scale');
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

  // Trackpad pinch arrives as a wheel with Ctrl held. A plain wheel is left to scroll the page.
  stage.addEventListener('wheel', (e) => {
    if (!e.ctrlKey || !o.get()) return;
    e.preventDefault();
    const s = o.get(); apply({ ...s, w: s.w * Math.exp(-e.deltaY / 160) }, false, false);
    clearTimeout(wheelT); wheelT = setTimeout(() => { const t = o.get(); if (t) apply(t, true, false); }, 220);
  }, { passive: false });

  stage.addEventListener('keydown', (e) => {
    const s = o.get(); if (!s) return;
    const n = e.shiftKey ? 12 : 3, moves = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] }[e.key];
    let next = null;
    if (moves) next = { x: s.x + moves[0], y: s.y + moves[1], w: s.w };
    else if (e.key === '+' || e.key === '=') next = { ...s, w: s.w * 1.06 };
    else if (e.key === '-' || e.key === '_') next = { ...s, w: s.w / 1.06 };
    if (!next) return;
    e.preventDefault(); o.start?.(); apply(next, false, false);
    clearTimeout(keyT); keyT = setTimeout(() => { const t = o.get(); if (t) apply(t, true, !!moves); }, 380);
  });

  return { sync, to, busy: () => !!g };
}
