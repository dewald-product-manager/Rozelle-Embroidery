/* Quote form: a list of items with quantities, artwork uploads, and a request sent with its files.
   A summary of the request stays in view: a card beside the form on wide screens, a bar at the foot of the screen on
   phones and tablets. Where the server cannot take the request, it writes an email the visitor sends from their own mail app. */
import { list } from './list.js';
import { toast } from './toast.js';

// Lucide icons (ISC), the same set the pages are drawn with.
const svg = (d) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONS = {
  minus: svg('M5 12h14'), plus: svg('M5 12h14m-7-7v14'),
  'trash-2': svg('M10 11v6m4-6v6m5-11v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'),
  shirt: svg('M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23'),
};

const form = document.querySelector('#quote-form'), f = form.elements, TO = form.dataset.to;
const root = document.querySelector('.quote'), bar = document.querySelector('#qbar');
const result = document.querySelector('#quote-result'), sent = document.querySelector('#quote-sent');
const $ = (s) => form.querySelector(s), $$ = (s) => [...form.querySelectorAll(s)];
const live = Object.assign(document.createElement('div'), { className: 'visually-hidden' });
live.setAttribute('aria-live', 'polite');
document.body.append(live);
form.noValidate = true; // checked in page order below, with our own messages
const say = (t) => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 60); };
const value = (name) => f[name]?.value || '';
const ticked = (name) => $$(`input[name="${name}"]:checked`).map((i) => i.value);
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const params = new URLSearchParams(location.search);
let ready = false; // the summary waits until everything below is set up
const sends = () => [...document.querySelectorAll('button[type=submit]')].filter((b) => b.form === form);

/* What the visitor needs decides which questions are asked. */
const asked = params.get('need');
if (['design', 'both'].includes(asked)) { f.need.value = asked; f.art.value = 'Nothing yet'; }
const need = () => {
  const v = value('need'), sew = v !== 'design', draw = v !== 'embroidery', pick = $(`input[name=need][value="${v}"]`);
  $$('[data-sew]').forEach((el) => { el.hidden = !sew; });
  $$('[data-design]').forEach((el) => { el.hidden = !draw; });
  f.brief.required = draw;
  $('#l-items').textContent = v === 'design' ? 'Your design' : v === 'both' ? 'Your items and design' : 'Your items';
  $('#need-say').textContent = pick.dataset.say;
  root.dataset.need = v;
  sum();
};
$$('input[name=need]').forEach((r) => r.addEventListener('change', need));

const where = () => { $('#where').hidden = value('get') !== 'Deliver'; };
$$('input[name=get]').forEach((r) => r.addEventListener('change', where));

/* A reply by phone or WhatsApp needs a number. */
const reply = () => {
  const how = value('reply'), phone = how === 'Phone call' || how === 'WhatsApp';
  f.phone.required = phone;
  $('[data-phone-opt]').hidden = phone;
  $('#e-phone').textContent = how === 'WhatsApp' ? 'Enter the number we can WhatsApp you on.' : 'Enter a phone number we can call you on.';
  if (!phone) { f.phone.classList.remove('shown'); sync(f.phone); }
};
$$('input[name=reply]').forEach((r) => r.addEventListener('change', reply));

/* Items: one row each, with a picture, a quantity and a button to remove it. The list is shared with the catalogue pages. */
const QTY = 'rozelle-qty';
const qty = (() => { try { return JSON.parse(localStorage.getItem(QTY)) || {}; } catch { return {}; } })();
const keep = () => { try { localStorage.setItem(QTY, JSON.stringify(qty)); } catch { /* storage blocked */ } };
const pills = $('#pills'), adder = $('#add-item'), empty = $('#cart-empty'), more = $('#cart-more');
// Each item is shown with the closest of the garment samples, in grey. Items typed in by hand get a plain tile.
const KIND = [[/golf shirt/i, 'polo'], [/t-shirt/i, 'tee'], [/hood|sweatshirt/i, 'hoodie'], [/vis|reflect/i, 'vest'], [/chef|lab coat/i, 'chef'], [/scrub|tunic/i, 'scrubs'], [/apron/i, 'apron'], [/beanie/i, 'beanie'], [/\bcaps?\b|\bhats?\b/i, 'cap'], [/towel|gown|napkin|linen/i, 'towel'], [/tote|cooler/i, 'tote'], [/\bbag|backpack/i, 'backpack'], [/jacket|warmer|fleece/i, 'jacket'], [/shirt|blouse|suit|coat|wear/i, 'work']];
const kindOf = (name) => KIND.find(([re]) => re.test(name))?.[1];
const samples = fetch('/Rozelle-Embroidery/assets/img/try/try.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
const row = (name, i) => {
  const li = document.createElement('li'), id = `q-${i}`, k = kindOf(name);
  li.className = 'row';
  li.innerHTML = `<span class="row-pic">${k ? '<img alt="" width="64" height="64" decoding="async">' : ICONS.shirt}</span><span class="row-name"></span>`
    + `<span class="stepper"><button type="button" class="st" data-d="-1">${ICONS.minus}</button><label class="visually-hidden"></label><input type="number" min="1" step="1" inputmode="numeric" enterkeyhint="done" placeholder="Qty"><button type="button" class="st" data-d="1">${ICONS.plus}</button></span>`
    + `<button type="button" class="x">${ICONS['trash-2']}</button><p class="row-err">Enter how many you need.</p>`;
  li.querySelector('.row-name').textContent = name;
  if (k) samples.then((m) => { li.querySelector('img').src = `/Rozelle-Embroidery/assets/img/try/${k}-thumb.webp${m[k]?.v ? `?v=${m[k].v}` : ''}`; });
  const label = li.querySelector('label'), input = li.querySelector('input'), [minus, plus] = li.querySelectorAll('.st'), x = li.querySelector('.x');
  label.textContent = `How many: ${name}`; label.htmlFor = input.id = id;
  minus.setAttribute('aria-label', `One fewer: ${name}`); plus.setAttribute('aria-label', `One more: ${name}`); x.setAttribute('aria-label', `Remove ${name}`);
  const show = () => { minus.disabled = !(Number(input.value) > 1); };
  const set = (n) => { qty[name] = n > 0 ? String(n) : ''; input.value = qty[name]; keep(); li.classList.remove('bad'); show(); sum(); };
  input.value = qty[name] || '';
  show();
  input.addEventListener('input', () => { qty[name] = input.value; keep(); li.classList.remove('bad'); show(); sum(); });
  input.addEventListener('change', () => set(Math.max(0, Math.round(Number(input.value) || 0))));
  li.querySelectorAll('.st').forEach((b) => b.addEventListener('click', () => set(Math.max(1, (Math.round(Number(input.value)) || 0) + Number(b.dataset.d)))));
  x.addEventListener('click', () => {
    const had = qty[name], at = list.get().indexOf(name);
    li.classList.add('going');
    setTimeout(() => {
      list.set(list.get().filter((n) => n !== name)); delete qty[name]; keep();
      paint(); sum();
      (pills.children[Math.min(at, pills.children.length - 1)]?.querySelector('.x') ?? empty.querySelector('a')).focus({ preventScroll: true });
      toast(`${name} removed`, { label: 'Undo', run: () => {
        const v = list.get();
        if (!v.includes(name)) { v.splice(Math.min(at, v.length), 0, name); list.set(v); }
        if (had) { qty[name] = had; keep(); }
        paint(); sum();
      } });
    }, 180);
  });
  return li;
};
const paint = () => {
  const items = list.get();
  pills.replaceChildren(...items.map(row));
  pills.hidden = !items.length; empty.hidden = !!items.length; more.hidden = !items.length;
  if (items.length) form.classList.remove('no-items');
};
const addItem = () => {
  const typed = adder.value.trim().replace(/\s+/g, ' ').slice(0, 80);
  if (!typed) { adder.focus(); return; }
  const name = ALL.find((n) => n.toLowerCase() === typed.toLowerCase()) || typed;
  const items = list.get(), have = items.find((n) => n.toLowerCase() === name.toLowerCase());
  if (!have) list.set([...items, name]);
  adder.value = '';
  paint(); sum();
  const at = pills.children[list.get().indexOf(have || name)];
  at?.querySelector('input').focus();
  at?.scrollIntoView({ block: 'nearest' });
  say(have ? `${have} is already on your list` : `${name} added. Enter how many.`);
};
$('#add-btn').addEventListener('click', addItem);

/* Suggestions: our own list under the field, so it looks the same in every browser. They open as you type, or with the
   down arrow. Arrow keys move, Enter picks, Escape closes. */
const ALL = [...$('#catalogue').options].map((o) => o.value), sug = $('#suggest');
let hits = [], act = -1;
adder.removeAttribute('list');
const showSug = () => {
  const t = adder.value.trim().toLowerCase();
  hits = ALL.filter((n) => !t || n.toLowerCase().includes(t)).slice(0, 12); act = -1;
  sug.replaceChildren(...hits.map((n, i) => { const li = document.createElement('li'); li.id = `sug-${i}`; li.setAttribute('role', 'option'); li.textContent = n; li.addEventListener('pointerdown', (e) => { e.preventDefault(); adder.value = n; hideSug(); addItem(); }); return li; }));
  const open = hits.length > 0; sug.hidden = !open; adder.setAttribute('aria-expanded', open); adder.removeAttribute('aria-activedescendant');
};
const hideSug = () => { sug.hidden = true; adder.setAttribute('aria-expanded', 'false'); adder.removeAttribute('aria-activedescendant'); act = -1; };
const mark = (i) => { act = (i + hits.length) % hits.length; [...sug.children].forEach((li, j) => li.setAttribute('aria-selected', j === act)); sug.children[act].scrollIntoView({ block: 'nearest' }); adder.setAttribute('aria-activedescendant', `sug-${act}`); };
adder.addEventListener('input', () => (adder.value.trim() ? showSug() : hideSug()));
adder.addEventListener('blur', () => setTimeout(hideSug, 120));
adder.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (sug.hidden) showSug(); if (hits.length) mark(act + (e.key === 'ArrowDown' ? 1 : -1)); }
  else if (e.key === 'Escape' && !sug.hidden) { e.preventDefault(); hideSug(); }
  else if (e.key === 'Enter') { e.preventDefault(); if (act >= 0) adder.value = hits[act]; hideSug(); addItem(); }
});

/* Arriving from a service or catalogue page with an item in the link: it goes on the list, once. */
const want = (params.get('item') || '').trim().replace(/\s+/g, ' ').slice(0, 80);
if (want) {
  const name = ALL.find((n) => n.toLowerCase() === want.toLowerCase()) || want;
  if (!list.get().some((n) => n.toLowerCase() === name.toLowerCase())) { list.set([...list.get(), name]); toast(`Added: ${name}`); }
  params.delete('item');
  history.replaceState(history.state, '', `${location.pathname}${params.size ? `?${params}` : ''}${location.hash}`);
}
paint();

// The list can be shared, for a colleague to check before it is sent.
const listText = () => list.get().map((n) => `${n}: ${qty[n] || '?'}`).join('\n');
form.querySelector('[data-share-list]').addEventListener('click', async () => {
  const text = `Embroidery quote list for Rozelle Embroidery\n\n${listText()}`;
  if (navigator.share) { try { await navigator.share({ title: 'Embroidery quote list', text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast('List copied'); } catch { toast('The list could not be copied'); }
});

/* Uploads: pills with the file size and a cross. */
const OK = $('#files').accept.split(','), MAX = 5, BIG = 10 * 1024 * 1024, TOTAL = 15 * 1024 * 1024, OWN = /^logo-placements/;
const files = [];
const filePills = $('#file-pills'), drop = $('#drop'), fileError = $('#e-files');
const size = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const watchers = [];
const CROSS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
const showFiles = () => {
  watchers.forEach((w) => w());
  filePills.replaceChildren(...files.map((file, i) => {
    const li = document.createElement('li');
    li.className = 'pill file';
    li.innerHTML = `<span class="pill-name"></span><span class="pill-size"></span><button type="button" class="x">${CROSS}</button>`;
    li.querySelector('.pill-name').textContent = file.name;
    li.querySelector('.pill-size').textContent = size(file.size);
    const x = li.querySelector('button');
    x.setAttribute('aria-label', `Remove ${file.name}`);
    x.addEventListener('click', () => { files.splice(i, 1); showFiles(); (filePills.children[Math.min(i, files.length - 1)]?.querySelector('button') ?? $('#files')).focus(); say(`${file.name} removed`); });
    return li;
  }));
  filePills.hidden = !files.length;
  sum();
};
const take = (picked) => {
  const wrong = [];
  for (const file of picked) {
    const ext = `.${file.name.split('.').pop().toLowerCase()}`;
    if (!OK.includes(ext)) { wrong.push(`${file.name} is not a file type we can use`); continue; }
    if (file.size > BIG) { wrong.push(`${file.name} is larger than 10 MB`); continue; }
    if (files.some((g) => g.name === file.name && g.size === file.size)) continue;
    if (files.reduce((n, g) => n + g.size, 0) + file.size > TOTAL) { wrong.push(`${file.name} takes the total over 15 MB. Email it to ${TO}`); continue; }
    if (files.length >= MAX) { wrong.push(`Only ${MAX} files can be sent here. Email the rest to ${TO}`); break; }
    files.push(file);
  }
  fileError.textContent = wrong.length ? `${wrong.join('. ')}.` : '';
  fileError.classList.toggle('on', !!wrong.length);
  showFiles();
  if (picked.length) say(`${files.length} file${files.length === 1 ? '' : 's'} ready to send`);
};
$('#files').addEventListener('change', (e) => { take([...e.target.files]); e.target.value = ''; });
['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (e) => take([...e.dataTransfer.files]));

/* Arriving from the logo studio: the concept, the mock-up, the garment and the size come along. */
if (params.get('from') === 'studio') {
  let s = null;
  try { s = JSON.parse(sessionStorage.getItem('rozelle-studio')); } catch { /* storage blocked */ }
  if (s) {
    const asFile = async (url, name) => new File([await (await fetch(url)).blob()], name, { type: url.slice(5, url.indexOf(';')) });
    Promise.all([asFile(s.design, 'logo-studio-concept.png'), asFile(s.mock, 'logo-studio-mock-up.jpg')]).then(take).catch(() => {});
    if (s.garment && !list.get().includes(s.garment)) { list.set([...list.get(), s.garment]); paint(); }
    const w = s.cm < 6.5 ? 'About 5 cm' : s.cm < 9 ? '8 cm' : s.cm < 15 ? '10 cm' : s.cm >= 18 ? '20 to 28 cm (back)' : 'Not sure';
    const wr = $(`input[name=width][value="${w}"]`); if (wr) wr.checked = true;
    if (!s.own) f.art.value = 'Print-ready file';
    if (f.notes && !f.notes.value) f.notes.value = `${s.summary}${s.own ? ' I will attach the original logo file.' : ''}`;
    say('Your studio concept and mock-up are attached below. Add how many you need.');
  }
}
showFiles();

/* Place your logo: samples of every item, loaded when the page is idle. */
let placements = { text: () => '', count: () => 0 };
import('./place.js').then(({ placer }) => {
  placements = placer({
    files: () => files, take, say,
    put: (file) => { const i = files.findIndex((x) => x.name === file.name); if (i >= 0) files.splice(i, 1); take([file]); },
    drop: (name) => { const i = files.findIndex((x) => x.name === name); if (i >= 0) { files.splice(i, 1); showFiles(); } },
    addItem: (name) => { if (list.get().includes(name)) return false; list.set([...list.get(), name]); paint(); sum(); return true; },
    removeItem: (name) => { list.set(list.get().filter((n) => n !== name)); delete qty[name]; keep(); paint(); sum(); },
    tick: (v) => { const b = $(`input[name=position][value="${v}"]`); if (b) b.checked = true; },
    width: (v) => { const r = $(`input[name=width][value="${v}"]`); if (r) r.checked = true; },
    onFiles: (fn) => watchers.push(fn),
    changed: () => sum(),
  });
  sum();
}).catch(() => {});

/* Saved logo preview, if the visitor tried one. */
try {
  const p = JSON.parse(sessionStorage.getItem('rozelle-preview'));
  if (p && !p.name.includes('(sample)')) {
    f.notes.value = `From the logo preview: ${p.name} on ${p.fabric} fabric, ${p.threads?.length ? `thread: ${p.threads.join(', ')}` : `${p.colours} thread colour${p.colours === 1 ? '' : 's'}`}${p.left ? `, with ${p.left} colour${p.left === 1 ? '' : 's'} of the artwork left out` : ''}.`;
    const w = $$('input[name=width]').find((r) => parseFloat(r.value) === Number(p.cm));
    if (w) w.checked = true; else f.notes.value += ` Width: ${p.cm} cm.`;
  }
} catch { /* no preview saved */ }
const now = new Date();
f.date.min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
f.date.addEventListener('change', () => sum());

/* The summary: the card beside the form, the bar at the foot of a phone, and the line above the send button. */
const S = Object.fromEntries(['need', 'items', 'none', 'files', 'places', 'date'].map((k) => [k, document.querySelector(`[data-sum-${k}]`)]));
const B = { count: bar.querySelector('[data-bar-count]'), sub: bar.querySelector('[data-bar-sub]') }, line = $('[data-sum-line]');
const day = (v) => new Date(`${v}T00:00`).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long' });
function sum() {
  if (!ready) return;
  const v = value('need'), sew = v !== 'design', items = sew ? list.get() : [];
  const pieces = items.reduce((t, n) => t + (Number(qty[n]) || 0), 0), missing = items.filter((n) => !(Number(qty[n]) > 0)).length;
  const mine = files.filter((x) => !OWN.test(x.name)).length, placed = sew ? placements.count() : 0;
  S.need.textContent = $(`input[name=need][value="${v}"]`).dataset.long;
  S.items.replaceChildren(...items.map((n) => {
    const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b');
    a.textContent = n; b.textContent = Number(qty[n]) > 0 ? qty[n] : 'How many?'; b.classList.toggle('miss', !(Number(qty[n]) > 0));
    li.append(a, b); return li;
  }));
  S.items.hidden = !items.length; S.none.hidden = !!items.length;
  S.none.textContent = sew ? 'Nothing on your list yet.' : 'Tell us what to design on the left.';
  S.files.textContent = mine ? plural(mine, 'file') : 'None yet';
  S.places.textContent = placed ? plural(placed, 'placement') : 'None yet';
  S.date.textContent = f.date.value ? day(f.date.value) : 'No date yet';
  B.count.textContent = !sew ? (v === 'design' ? 'Logo design' : 'Design and embroidery') : items.length ? plural(items.length, 'item') : 'No items yet';
  B.sub.textContent = !sew ? (mine ? `${plural(mine, 'file')} attached` : 'Tell us what to design')
    : !items.length ? 'Tap to add your items' : missing ? `Add how many for ${missing === 1 ? 'one item' : `${missing} items`}` : `${plural(pieces, 'piece')}${mine ? `, ${plural(mine, 'file')}` : ''}`;
  const bits = [sew && items.length ? `${plural(items.length, 'item')}${pieces ? ` (${plural(pieces, 'piece')})` : ''}` : '', mine ? plural(mine, 'file') : '', placed ? plural(placed, 'placement') : '', f.date.value ? `needed by ${day(f.date.value)}` : ''].filter(Boolean);
  line.textContent = bits.length ? `Your request: ${bits.join(', ')}.` : '';
}

/* The bar at the foot of a phone: out of the way while you type, and while the send button at the end is on screen. */
let typing = false, atEnd = false;
const barShow = () => bar.classList.toggle('off', typing || atEnd || form.hidden);
const TYPE = 'input:not([type=radio], [type=checkbox], [type=file], [type=range], [type=submit]), textarea';
form.addEventListener('focusin', (e) => { if (e.target.matches(TYPE)) { typing = true; barShow(); } });
form.addEventListener('focusout', () => setTimeout(() => { typing = !!document.activeElement?.matches?.(TYPE) && form.contains(document.activeElement); barShow(); }, 60));
if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; barShow(); }).observe($('#qsend'));
bar.querySelector('[data-jump]').addEventListener('click', () => {
  const to = value('need') === 'design' ? f.brief : (pills.hidden ? adder : pills);
  to.closest('fieldset').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
});
ready = true;
need(); where(); reply(); barShow();

/* Error messages sit under the fields, and screen readers hear them. */
function sync(el) {
  if (!el.dataset?.error) return;
  if (el.validity.valid) el.classList.remove('shown');
  const bad = el.matches(':user-invalid') || el.classList.contains('shown'), id = el.dataset.error;
  el.setAttribute('aria-invalid', bad);
  const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((x) => x && x !== id);
  if (bad) ids.push(id);
  if (ids.length) el.setAttribute('aria-describedby', ids.join(' ')); else el.removeAttribute('aria-describedby');
}
form.addEventListener('focusout', (e) => requestAnimationFrame(() => sync(e.target)));
form.addEventListener('input', (e) => sync(e.target));
form.addEventListener('invalid', (e) => {
  e.preventDefault();
  e.target.classList.add('shown');
  if (form.querySelector('input:invalid, textarea:invalid') === e.target) { e.target.focus(); say(`${e.target.labels?.[0]?.textContent || 'This field'}: ${document.getElementById(e.target.dataset.error)?.textContent || 'please check it'}`); }
  requestAnimationFrame(() => sync(e.target));
}, true);

const itemsOk = () => {
  if (value('need') === 'design') return true;
  if (!list.get().length) {
    const e = $('#e-items');
    form.classList.add('no-items');
    e.closest('fieldset').scrollIntoView({ block: 'start' });
    e.focus({ preventScroll: true });
    say(e.textContent);
    return false;
  }
  const none = [...pills.children].filter((li) => !(Number(li.querySelector('input').value) > 0));
  none.forEach((li) => li.classList.add('bad'));
  if (none.length) { none[0].querySelector('input').focus(); say(`Enter how many for ${none[0].querySelector('.row-name').textContent}`); return false; }
  return true;
};

function compose() {
  const v = value('need'), sew = v !== 'design', rows = [];
  const put = (k, val) => { if (val && String(val).trim()) rows.push([k, String(val).trim()]); };
  put('Name', f.name.value); put('Organisation', f.org.value); put('Email', f.email.value); put('Phone', f.phone.value); put('Reply by', value('reply'));
  put('Request', $(`input[name=need][value="${v}"]`).dataset.long);
  if (v !== 'embroidery') put('To design', f.brief.value);
  if (sew) {
    put('Items', listText());
    put('Colours and sizes', f.detail.value); put('Logo placements', placements.text()); put('Positions', ticked('position').join(', ')); put('Width', value('width'));
    put('Thread colours', value('colours')); put('Extras', ticked('extra').join(', ')); put('Garments', value('source')); put('Preferred brand', f.brand.value);
  }
  put('Artwork', value('art')); put('Files', files.map((x) => `${x.name} (${size(x.size)})`).join('\n'));
  put('Needed by', f.date.value); put('Collection or delivery', value('get') === 'Deliver' ? `Deliver to ${f.area.value || '(suburb not given)'}` : value('get'));
  put('Notes', f.notes.value);
  return rows.map(([k, val]) => (val.includes('\n') ? `${k}:\n${val}` : `${k}: ${val}`)).join('\n\n');
}

const fallback = (text) => {
  const subject = `Quote request from ${f.org.value.trim() || f.name.value.trim()}`;
  const href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
  result.querySelector('pre').textContent = text;
  result.querySelector('[data-mail]').href = href;
  result.querySelector('[data-attach]').textContent = files.length ? `Attach ${files.length === 1 ? 'your file' : `your ${files.length} files`} (${files.map((x) => x.name).join(', ')}), then send it.` : 'Attach your logo or sketch, then send it.';
  result.hidden = false; result.focus();
  location.href = href;
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const firstBad = form.querySelector('input:invalid, textarea:invalid');
  if (firstBad && firstBad.compareDocumentPosition($('#step-items')) & Node.DOCUMENT_POSITION_FOLLOWING) { form.checkValidity(); return; }
  if (!itemsOk() || !form.checkValidity()) return;
  const text = compose(), buttons = sends();
  const data = new FormData();
  data.append('summary', text); data.append('name', f.name.value); data.append('email', f.email.value); data.append('org', f.org.value); data.append('website', f.website.value);
  data.append('t', Math.round(performance.now())); // time on the page: the server ignores requests sent in under 1.5 seconds
  files.forEach((x) => data.append('files[]', x, x.name));
  buttons.forEach((b) => { b.disabled = true; b.dataset.html ??= b.innerHTML; b.textContent = 'Sending…'; });
  try {
    const r = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    const j = r.ok && (r.headers.get('content-type') || '').includes('json') ? await r.json() : null;
    if (!j?.ok) throw new Error('not sent');
    form.hidden = true; root.classList.add('sent'); barShow(); sent.hidden = false;
    sent.scrollIntoView({ block: 'center' }); sent.focus({ preventScroll: true });
    list.set([]); try { localStorage.removeItem(QTY); } catch { /* storage blocked */ }
  } catch {
    fallback(text);
  } finally { buttons.forEach((b) => { b.disabled = false; b.innerHTML = b.dataset.html; }); }
});
result.querySelector('[data-copy]').addEventListener('click', async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(`To: ${TO}\n\n${compose()}`); b.textContent = 'Details copied'; } catch { getSelection().selectAllChildren(result.querySelector('pre')); b.textContent = 'Selected, press Ctrl+C'; }
  setTimeout(() => { b.textContent = 'Copy details'; }, 3000);
});
// Coming back to the page, or changing the list in another tab, shows the list as it is now.
addEventListener('pageshow', (e) => { if (e.persisted) { paint(); sum(); } });
addEventListener('storage', (e) => { if (e.key === 'rozelle-quote') { paint(); sum(); } });
