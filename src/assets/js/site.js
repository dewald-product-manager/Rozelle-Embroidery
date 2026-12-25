/* Shared behaviour: menu, quote list, service index, catalogue filters. Movement is in motion.js. */
import { list, count } from './list.js';
import { toast } from './toast.js';
import './motion.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Safari on an iPhone shows a pressed (:active) state only on pages that listen for touches. This listener does
// nothing else, and being passive it never holds up scrolling.
document.addEventListener('touchstart', () => {}, { passive: true });
count();
const phone = matchMedia('(max-width: 48rem)');
// Where the header slides away while reading down: phones, and any short screen such as a phone on its side.
const tuck = matchMedia('(max-width: 48rem), (max-height: 30rem)');
const vt = (type) => { try { sessionStorage.setItem('rz-vt', type); } catch { /* storage blocked */ } };

/* Phone header, like an app's navigation bar: back on the left, share on the right, and the page's name in place of the
   logo once its headline has scrolled away. Reading down the page slides it up out of the way; scrolling up brings it back. */
const head = $('.head');
$('[data-back]')?.addEventListener('click', (e) => {
  let from = null;
  try { from = new URL(document.referrer); } catch { /* no referrer */ }
  // Back to the page the visitor came from, keeping its scroll position; otherwise up one level.
  if (from && from.origin === location.origin && from.pathname !== location.pathname && history.length > 1) { e.preventDefault(); history.back(); }
  else vt('pop');
});
const share = $('[data-share]');
if (share && (navigator.share || navigator.clipboard)) {
  share.hidden = false;
  share.addEventListener('click', async () => {
    if (navigator.share) { try { await navigator.share({ title: document.title, url: location.href }); } catch { /* closed */ } return; }
    try { await navigator.clipboard.writeText(location.href); toast('Link copied'); } catch { /* not allowed */ }
  });
}
const h1 = $('main h1');
if (head && h1 && location.pathname !== '/') {
  new IntersectionObserver(([e]) => head.classList.toggle('titled', !e.isIntersecting && e.boundingClientRect.top < innerHeight / 2), { rootMargin: '-80px 0px 0px 0px' }).observe(h1);
}
if (head) {
  // The bar hides after a short, deliberate run down the page and comes back after a slightly longer run up, so the
  // small wobbles of a thumb and the bounce at either end of the page never make it flicker.
  let hy = scrollY, run = 0;
  const onScroll = () => {
    const y = scrollY, d = y - hy, end = document.documentElement.scrollHeight - innerHeight;
    hy = y;
    head.classList.toggle('scrolled', y > 8);
    if (!tuck.matches || y < 120 || head.contains(document.activeElement)) { head.classList.remove('away'); run = 0; return; }
    if (y >= end - 2 && d < 0) return;   // the bounce at the foot of the page is not a scroll up
    run = Math.sign(d) === Math.sign(run) ? run + d : d;
    if (run > 14) head.classList.add('away');
    else if (run < -36) head.classList.remove('away');
  };
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });
  head.addEventListener('focusin', () => head.classList.remove('away'));
}
/* Bars that stick under the header (the clothing filters, the fabric preview) are told when they are stuck, so on a
   phone they can fill the strip above them and the page never shows through between them and the floating bar. */
const stickers = $$('.filters, .cloth');
if (stickers.length) {
  let frame = 0;
  const check = () => {
    frame = 0;
    for (const el of stickers) {
      const cs = getComputedStyle(el);
      el.classList.toggle('stuck', cs.position === 'sticky' && scrollY > 0 && el.getBoundingClientRect().top <= parseFloat(cs.top) + 1);
    }
  };
  addEventListener('scroll', () => { frame ||= requestAnimationFrame(check); }, { passive: true });
  addEventListener('resize', check);
  check();
}
/* A tab in the tab bar swaps the screen in place rather than sliding a new one in. */
$$('[data-tab]').forEach((a) => a.addEventListener('click', () => vt('tab')));

/* Ambience: the pools of light drift only while their section is on screen, so nothing moves out of sight. */
const amb = $$('.twill, .foot, .weave, section.pale, .scene-pin');
if (amb.length && !document.querySelector('.studio')) {
  const awake = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('awake', e.isIntersecting)));
  amb.forEach((el) => awake.observe(el));
}

/* Drawer. The sheet's visibility is the source of truth, however it was moved. */
const drawer = $('#drawer'), openBtn = $('#drawer-open');
if (drawer) {
  const scroller = $('.drawer-scroll', drawer), sheet = $('.drawer-sheet', drawer);
  let shown = false;
  const close = () => scroller.scrollTo({ left: 0, behavior: 'auto' });
  const expanded = (v) => [openBtn, ...$$('[data-menu]')].forEach((b) => b.setAttribute('aria-expanded', v));
  const closed = () => { shown = false; drawer.close(); expanded('false'); };
  openBtn.addEventListener('click', () => { drawer.showModal(); scroller.scrollTo({ left: scroller.scrollWidth, behavior: 'auto' }); });
  $('#drawer-close').addEventListener('click', close);
  drawer.addEventListener('click', (e) => { if (!sheet.contains(e.target)) close(); });
  drawer.addEventListener('cancel', (e) => { if (e.cancelable) { e.preventDefault(); close(); } });
  new IntersectionObserver((es) => {
    const r = es.at(-1).intersectionRatio;
    if (r > 0.95) { shown = true; expanded('true'); }
    else if (r < 0.01 && shown) closed();
  }, { root: drawer, threshold: [0, 0.01, 0.95, 1] }).observe(sheet);
  matchMedia('(min-width: 56.01rem)').addEventListener('change', (e) => { if (e.matches && drawer.open) closed(); });
}

/* Menu panels: a button opens each one; hovering opens it too on a mouse. Escape, a click elsewhere or moving on closes it. */
const subs = $$('.head .has-sub');
const shut = (except) => subs.forEach((li) => { if (li !== except) { li.classList.remove('open'); $('.sub-btn', li).setAttribute('aria-expanded', 'false'); } });
subs.forEach((li) => {
  const btn = $('.sub-btn', li);
  const set = (open) => { shut(li); li.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  let t, hovered = 0;
  // A click that lands just after hovering opened the panel keeps it open, rather than closing it again.
  btn.addEventListener('click', () => set(!li.classList.contains('open') || performance.now() - hovered < 500));
  li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(t); if (!li.classList.contains('open')) hovered = performance.now(); set(true); } });
  li.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') t = setTimeout(() => set(false), 180); });
  li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) set(false); });
  li.addEventListener('keydown', (e) => { if (e.key === 'Escape' && li.classList.contains('open')) { set(false); btn.focus(); } });
});
document.addEventListener('click', (e) => { if (!e.target.closest('.head .has-sub')) shut(); });

/* Lists that change the picture beside them: the service index, and the clothing list on the home page. */
for (const [list, box] of [['.index-list', '.index > .index-pic'], ['.swap-list', '.swap-pic']]) {
  const pics = $$(box + ' img');
  $$(list + ' a').forEach((a, i, all) => {
    const on = () => { if (a.classList.contains('on')) return; pics.forEach((p, k) => { p.classList.toggle('was', p.classList.contains('on')); p.classList.toggle('on', k === i); }); all.forEach((x) => x.classList.toggle('on', x === a)); };
    a.addEventListener('pointerenter', on);
    a.addEventListener('focus', on);
  });
}

/* Catalogue */
// Each item toggles on the list. A toast says what happened and offers the next step: View list after adding, Undo after removing.
const adds = $$('.add[data-item]');
const paintAdd = (b) => { const on = list.get().includes(b.dataset.item); b.setAttribute('aria-pressed', on); $('.add-t', b).textContent = on ? 'On your list' : 'Add to quote'; };
adds.forEach((b) => {
  const name = b.dataset.item;
  b.addEventListener('click', () => {
    const v = list.get(), had = v.includes(name);
    list.set(had ? v.filter((x) => x !== name) : [...v, name]);
    paintAdd(b);
    if (had) toast(`${name} removed`, { label: 'Undo', run: () => { if (!list.get().includes(name)) list.set([...list.get(), name]); paintAdd(b); } });
    else toast(`Added: ${name}`, { label: `View list (${list.get().length})`, href: '/quote/' });
  });
  paintAdd(b);
});
// Coming back to the page (or changing the list in another tab) shows the list as it is now.
addEventListener('pageshow', () => { count(); adds.forEach(paintAdd); });
addEventListener('storage', (e) => { if (e.key === 'rozelle-quote') { count(); adds.forEach(paintAdd); } });
/* The catalogue. Find an item by name (or a word people use for it, such as "polo"), narrow the list to a kind of
   workplace, and jump between kinds of clothing with the bar that stays at the top. Without JavaScript the bar is a
   row of plain links and every item shows. */
const fams = $$('.family');
if (fams.length && $('#find')) {
  const find = $('#find'), clear = $('.find-x'), shown = $('#shown'), none = $('#find-none'), box = $('.families');
  const chips = $$('.chip[data-use]'), bar = $('.cats'), row = $('.wrap', bar), cats = $$('.cat', bar);
  const smooth = () => matchMedia('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'auto';
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  // Words people use for the same thing in South Africa.
  const SAME = { polo: ['golf shirt'], golfer: ['golf shirt'], tee: ['t shirt'], tshirt: ['t shirt'], hat: ['cap', 'hat', 'beanie'], jersey: ['sweatshirt', 'hoodie', 'fleece'], jumper: ['sweatshirt', 'hoodie'], sweater: ['sweatshirt', 'hoodie', 'fleece'], hoody: ['hoodie'], overall: ['boiler suit', 'conti suit'], uniform: ['shirt', 'scrub', 'tunic', 'combat'], blazer: ['jacket'], hivis: ['high visibility'], reflective: ['high visibility'], bag: ['bag', 'backpack'] };
  const alts = (w) => { const one = w.length > 3 ? w.replace(/(es|s)$/, '') : w; return [w, one, ...(SAME[w] || SAME[one] || [])]; };
  // An item is found by its name, its description and the workplaces it is listed for; the name of its kind is tried only for words no item uses.
  const rows = $$('.items li').map((li) => { const f = li.closest('.family'); return { li, f, own: norm(`${li.textContent} ${li.dataset.use}`), more: norm($('h2', f).textContent) }; });
  let use = 'all';
  const label = () => chips.find((c) => c.dataset.use === use)?.textContent || '';
  const many = (n) => `${n} ${n === 1 ? 'item' : 'items'}`;
  const apply = () => {
    const typed = find.value.trim(), words = norm(typed) ? norm(typed).split(' ') : [];
    const test = (w, t) => alts(w).some((a) => t.includes(a));
    // A word that names no item (such as "kitchen") is tried against the kind of clothing.
    const wide = words.map((w) => !rows.some((r) => test(w, r.own)));
    const hit = (r) => words.every((w, i) => test(w, r.own) || (wide[i] && test(w, r.more)));
    let n = 0;
    for (const r of rows) { const ok = (use === 'all' || r.li.dataset.use.split(' ').includes(use)) && hit(r); r.li.hidden = !ok; n += ok; }
    fams.forEach((f) => { f.hidden = !f.querySelector('.items li:not([hidden])'); });
    cats.forEach((c) => { c.hidden = $(c.hash).hidden; });
    box.classList.toggle('searching', words.length > 0);
    clear.hidden = !typed;
    shown.textContent = words.length ? `${many(n)} for “${typed}”${use === 'all' ? '' : ` in ${label()}`}` : use === 'all' ? '' : `${many(n)} for ${label()}`;
    none.hidden = n > 0 || !words.length;
    if (!none.hidden) {
      $$('[data-q]', none).forEach((b) => { b.textContent = `“${typed}”`; });
      $('[data-show-all]', none).hidden = use === 'all' || !rows.some(hit);
    }
    spy();
  };
  find.addEventListener('input', apply);
  find.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); find.blur(); } });
  clear.addEventListener('click', () => { find.value = ''; apply(); find.focus(); });
  chips.forEach((c) => c.addEventListener('click', () => {
    use = c.dataset.use;
    chips.forEach((x) => x.setAttribute('aria-pressed', x === c));
    apply();
  }));
  $('[data-show-all]', none).addEventListener('click', () => chips[0].click());
  // Add the item anyway: we source most garments, so a missing name is a request, not a dead end.
  $('[data-add-q]', none).addEventListener('click', () => {
    const t = find.value.trim().slice(0, 80), name = t.charAt(0).toUpperCase() + t.slice(1);
    if (!name) return;
    if (!list.get().some((x) => x.toLowerCase() === name.toLowerCase())) list.set([...list.get(), name]);
    toast(`Added: ${name}`, { label: `View list (${list.get().length})`, href: '/quote/' });
  });

  // The bar: the kind you are reading is marked, and a tap scrolls to the start of a kind, below the bar.
  // On a phone the bar floats, and the bars stuck under it sit half a rem lower (--head), so count that gap too.
  const headH = (down) => (tuck.matches && down) || !head ? 0 : head.offsetHeight + (phone.matches ? 8 : 0);
  const go = (el, focus) => {
    const y = el.getBoundingClientRect().top + scrollY, down = y > scrollY;
    scrollTo({ top: Math.max(0, y - bar.offsetHeight - headH(down) - 12), behavior: smooth() });
    if (focus) { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
  };
  cats.forEach((c) => c.addEventListener('click', (e) => { e.preventDefault(); go($(c.hash), true); }));
  // The search box rises to the top of the screen, so on a phone the results show above the keyboard.
  const toFind = () => { const t = $('.find').getBoundingClientRect().top; scrollTo({ top: Math.max(0, scrollY + t - headH(t > 0) - 12), behavior: smooth() }); };
  find.addEventListener('focus', () => { const t = $('.find').getBoundingClientRect().top; if (phone.matches && (t < 0 || t > innerHeight * .3)) toFind(); });
  $('.cat-find', bar).addEventListener('click', () => { if (!phone.matches) toFind(); find.focus({ preventScroll: true }); });
  let on = null, ticking = false;
  function spy() {
    // A kind is the one being read once its heading is in the top quarter of the screen, under the bar.
    const line = bar.getBoundingClientRect().bottom + innerHeight * .25;
    let cur = null;
    for (const f of fams) if (!f.hidden && f.getBoundingClientRect().top <= line) cur = f;
    const tab = cur && cats.find((c) => c.hash === `#${cur.id}`);
    if (tab === on) return;
    on?.removeAttribute('aria-current'); on = tab;
    if (!tab) return;
    tab.setAttribute('aria-current', 'true');
    const r = tab.getBoundingClientRect(), b = row.getBoundingClientRect();
    if (r.left < b.left + 40 || r.right > b.right - 40) row.scrollTo({ left: row.scrollLeft + r.left - b.left - 56, behavior: smooth() });
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; spy(); }); } }, { passive: true });

  // A link can open the list already narrowed: /corporate-clothing/?use=school or ?q=chef.
  const qs = new URLSearchParams(location.search);
  const pre = chips.find((c) => c.dataset.use === qs.get('use'));
  if (pre) { use = pre.dataset.use; chips.forEach((x) => x.setAttribute('aria-pressed', x === pre)); }
  if (qs.get('q')) find.value = qs.get('q').slice(0, 80);
  if (pre || find.value) apply(); else spy();
}

/* Talk to us: WhatsApp links open a sheet with both numbers, which first offers the quote form.
   Without JavaScript the same links go straight to WhatsApp. */
const chat = $('#chat');
if (chat) {
  const inner = $('.chat-in', chat);
  const shut = () => { if (!chat.open) return; chat.classList.add('leaving'); setTimeout(() => { chat.classList.remove('leaving'); chat.close(); inner.style.translate = ''; }, 200); };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-chat]');
    if (t && !e.defaultPrevented && !e.metaKey && !e.ctrlKey) { e.preventDefault(); chat.showModal(); }
    else if (e.target.closest('[data-chat-close]') || e.target === chat) shut();
  });
  chat.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
  // Pull the sheet down to close it, as on a phone.
  let y0 = null, dy = 0;
  inner.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' && (e.target.closest('.chat-grab, .chat-top') || inner.scrollTop <= 0) && !e.target.closest('a, button')) { y0 = e.clientY; dy = 0; } });
  inner.addEventListener('pointermove', (e) => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); inner.style.translate = `0 ${dy}px`; });
  const up = () => { if (y0 === null) return; y0 = null; if (dy > 90) shut(); else inner.style.translate = ''; };
  inner.addEventListener('pointerup', up); inner.addEventListener('pointercancel', up);
}

/* A table wider than its column scrolls sideways. Only then does it get a tab stop and a name, so keyboard and
   screen reader users can reach and scroll it; a table that fits adds no extra stop. */
const wide = $$('.scroll');
if (wide.length && 'ResizeObserver' in window) {
  const mark = (w) => {
    if (w.scrollWidth > w.clientWidth + 1) {
      const h = w.previousElementSibling?.matches('h2, h3') ? w.previousElementSibling.textContent : '';
      w.tabIndex = 0; w.setAttribute('role', 'region'); w.setAttribute('aria-label', w.querySelector('caption')?.textContent || h || 'Table');
    } else if (w.hasAttribute('tabindex')) { w.removeAttribute('tabindex'); w.removeAttribute('role'); w.removeAttribute('aria-label'); }
  };
  const ro = new ResizeObserver((es) => es.forEach((e) => mark(e.target)));
  wide.forEach((w) => ro.observe(w));
}

/* The tab bar's More opens the menu. */
$$('[data-menu]').forEach((b) => b.addEventListener('click', () => openBtn?.click()));

/* Desktop: the floating buttons arrive once the visitor scrolls past the first screen, and step aside near the footer. */
const floats = $('.floats');
if (floats) {
  const foot = $('.foot'); let nearFoot = false, lastY = scrollY, tucked = false;
  // Where the margins are narrow (site.css), reading down the page tucks the buttons away and scrolling up brings them back.
  const roomy = matchMedia('(min-width: 101.01rem)');
  const set = () => {
    const y = scrollY;
    if (Math.abs(y - lastY) > 12) { tucked = y > lastY && !roomy.matches; lastY = y; }
    floats.classList.toggle('shown', y > innerHeight * 0.6 && !nearFoot);
    floats.classList.toggle('tucked', tucked && !document.querySelector('.chat[open]'));
  };
  if (foot) new IntersectionObserver((es) => { nearFoot = es.at(-1).isIntersecting; set(); }, { rootMargin: '0px 0px -30% 0px' }).observe(foot);
  addEventListener('scroll', set, { passive: true }); set();
  // Google reviews (Elfsight): fetched only on a large screen, the first time the floating buttons show, and never again once hidden this visit.
  const box = $('[data-reviews]', floats), wide = matchMedia('(min-width: 48.01rem)');
  let asked = false;
  const load = () => {
    if (asked || !box || !wide.matches || !floats.classList.contains('shown')) return;
    try { if (sessionStorage.getItem('rozelle-reviews-off')) return; } catch { /* storage blocked */ }
    asked = true;
    const slot = document.createElement('div'); slot.className = `elfsight-app-${box.dataset.reviews}`; slot.setAttribute('data-elfsight-app-lazy', '');
    box.append(slot); box.hidden = false;
    const js = document.createElement('script'); js.src = 'https://elfsightcdn.com/platform.js'; js.async = true; document.head.append(js);
  };
  new MutationObserver(load).observe(floats, { attributes: true, attributeFilter: ['class'] });
  // The widget's Custom JS (docs/elfsight.md) reports the live rating; keep the menu's numbers in step with it.
  addEventListener('rozelle:reviews', ({ detail: d }) => {
    if (!(d?.rating > 0)) return;
    $$('[data-rating]').forEach((n) => { n.textContent = d.rating.toFixed(1); });
    $$('[data-count]').forEach((n) => { n.textContent = d.count; });
    // Same fill as starFill() in lib.mjs: whole stars, then the part of the next star's own shape.
    const n = Math.floor(d.rating), f = d.rating - n, fill = Math.min(100, (n * 1.11 + (f > 0 ? (2.8 + f * 18.4) / 24 : 0)) / 5.44 * 100);
    $$('.stars').forEach((s) => s.style.setProperty('--r', `${fill.toFixed(1)}%`));
  });
  $('.fr-x', floats)?.addEventListener('click', () => { box.hidden = true; try { sessionStorage.setItem('rozelle-reviews-off', '1'); } catch { /* storage blocked */ } });
  load();
}
