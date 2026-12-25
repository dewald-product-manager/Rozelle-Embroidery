/* Toasts: one short line that confirms what just happened, above the tab bar on a phone, with at most one action
   such as View list or Undo. A new toast replaces the last; pointing at one or focusing its action holds it open. */
const box = document.querySelector('.toasts');
const TICK = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>';
let timer;

const hide = (t) => { if (!t.isConnected || t.classList.contains('out')) return; t.classList.add('out'); setTimeout(() => t.remove(), 220); };

export function toast(text, action) {
  if (!box) return;
  clearTimeout(timer);
  box.querySelectorAll('.toast').forEach(hide);
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `${TICK}<span class="toast-t"></span>`;
  t.querySelector('.toast-t').textContent = text;
  if (action) {
    const a = document.createElement(action.href ? 'a' : 'button');
    a.className = 'toast-act';
    a.textContent = action.label;
    if (action.href) a.href = action.href;
    else { a.type = 'button'; a.addEventListener('click', () => { action.run(); hide(t); }); }
    t.append(a);
  }
  const wait = () => { clearTimeout(timer); timer = setTimeout(() => hide(t), action ? 4500 : 2600); };
  t.addEventListener('pointerenter', () => clearTimeout(timer));
  t.addEventListener('pointerleave', wait);
  t.addEventListener('focusin', () => clearTimeout(timer));
  t.addEventListener('focusout', wait);
  // A flick down sends it away, as on a phone.
  let y0 = null;
  t.addEventListener('pointerdown', (e) => { if (!e.target.closest('.toast-act')) y0 = e.clientY; });
  t.addEventListener('pointerup', (e) => { if (y0 !== null && e.clientY - y0 > 12) hide(t); y0 = null; });
  box.append(t);
  wait();
}
