/* The quote list lives in this browser only. */
export const list = {
  get() {
    try {
      const v = JSON.parse(localStorage.getItem('rozelle-quote'));
      return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
    } catch { return []; }
  },
  set(v) {
    try { localStorage.setItem('rozelle-quote', JSON.stringify(v)); } catch { /* storage blocked */ }
    count(v);
  },
};

// The badge on the Quote tab and button. When the number goes up, the badge gives a small hop so the eye catches it.
let shown = null;
export function count(v = list.get()) {
  const grew = shown !== null && v.length > shown;
  shown = v.length;
  document.querySelectorAll('.count').forEach((el) => {
    el.innerHTML = '';
    el.classList.remove('bump');
    if (!v.length) return;
    const n = document.createElement('span'), t = document.createElement('span');
    n.textContent = v.length;
    n.setAttribute('aria-hidden', 'true');
    t.className = 'visually-hidden';
    t.textContent = `, ${v.length} on your list`;
    el.append(n, t);
  });
  // Taking the class off and putting it back a frame later restarts the hop without making the browser lay out the page.
  if (grew) requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('.count').forEach((el) => el.classList.add('bump'))));
}
