/* Logo preview: artwork is read and stitched in the browser and never uploaded. */
import { loadImage, prepare, plan, draw, sew, colours, recolour, leaveOut } from './stitch.js';

const root = document.querySelector('[data-tool]');
const $ = (s) => root.querySelector(s);
const cloth = $('.cloth'), canvas = $('canvas'), msg = $('.msg'), width = $('[name=width]'), bg = $('[name=bg]');
const simple = root.classList.contains('simple'); // threads are matched for you and shown, not chosen
const PER_CM2 = 310; // typical fill density; the real count comes from the digitised file
let img, art, vector = true, name = 'Rozelle logo (sample)', cancel = () => {}, timer;
// `whole` is all the artwork and `found` its colours. `art` is what is left to stitch.
// part[i] is the thread that sews found[i], or -1 when that colour is left out.
let whole, found = [], part = [], threads = [], chart, open = -1, current;
const kept = () => part.flatMap((t, i) => (t < 0 ? [] : [i]));
const sewn = () => kept().map((i) => threads[part[i]].rgb);

function render(animate) {
  cancel();
  if (!art) return;
  const box = cloth.getBoundingClientRect(), dpr = Math.min(3, Math.max(2, devicePixelRatio || 1));
  const cm = +width.value, ratio = art.height / art.width;
  canvas.width = box.width * dpr;
  canvas.height = box.height * dpr;
  // Fill most of the cloth so lettering can be read. A wider design still looks wider, and its thread finer.
  const share = box.width < 520 ? 0.92 : 0.76 + (cm - 4) / 10 * 0.16;
  const perCm = Math.min(box.width * share / cm, (box.height - 120) / (cm * ratio));
  const w = cm * perCm;
  const p = plan(art, { width: w * dpr, row: Math.min(7, Math.max(2.4, perCm * dpr * 0.036)), palette: kept().map((i) => found[i]), satin: perCm * dpr * 0.75, maxLength: perCm * dpr * 0.42 });
  recolour(p, sewn());
  const ctx = canvas.getContext('2d');
  const ox = (canvas.width - p.w) / 2, oy = Math.max(24 * dpr, (canvas.height - 64 * dpr - p.h) / 2);
  current = { p, ctx, ox, oy };
  if (animate) cancel = sew(ctx, p, ox, oy, 1500); else draw(ctx, p, ox, oy);

  const size = $('.cloth-size');
  size.style.width = `${w}px`;
  size.textContent = `${cm} cm`;
  // Solid shapes are counted by area, lines and lettering by how often the needle crosses them.
  const px = perCm * dpr, lines = p.length.satin / (px * 0.04) * 2 + p.length.running / (px * 0.15) * 2;
  const extra = 12 * p.pieces; // tying on and off at each piece
  const byArea = p.coverage * cm * cm * ratio * PER_CM2;
  const count = Math.max(100, Math.round((Math.max(byArea, lines * 1.35) + extra) / 100) * 100);
  $('[data-count]').textContent = `About ${count.toLocaleString('en-ZA')}`;
  $('[data-size]').textContent = `${cm} × ${(cm * ratio).toFixed(1)} cm`;
  // Lettering shows up as several small shapes of much the same height.
  const mm = p.lettering.map(([, high]) => high / px * 10).filter((v) => v > 0.8 && v < 8).sort((a, b) => a - b);
  const small = mm.find((v) => mm.filter((u) => Math.abs(u - v) < v * 0.12).length >= 4);
  $('[data-letters]').textContent = !small ? 'None found' : small < 4.75 ? `About ${small.toFixed(1)} mm high. Under 5 mm we may need to enlarge or simplify it.` : `About ${small.toFixed(1)} mm high`;
  describe();
}

const fabric = () => $('[name=fabric]:checked');
function describe() {
  const f = fabric(), cm = +width.value;
  $('[data-fabric]').textContent = f.value;
  canvas.setAttribute('aria-label', `${name} drawn in thread on ${f.value.toLowerCase()} fabric, ${cm} cm wide`);
  // A thread that disappears into the garment is the commonest mistake, so say so.
  const ground = lab(rgb(f.dataset.hex.slice(1)));
  const lost = threads.filter((t) => apart(lab(t.rgb), ground) < 22).map((t) => t.name);
  $('[data-contrast]').textContent = lost.length ? `${[...new Set(lost)].join(' and ')} will be hard to see on ${f.value.toLowerCase()}. Try another thread or garment colour.` : '';
  try { sessionStorage.setItem('rozelle-preview', JSON.stringify({ name, cm, fabric: f.value, colours: threads.length, left: part.length - kept().length, threads: threads.map((t) => t.code ? `Marathon ${t.range} ${t.code} ${t.name}` : t.name) })); } catch { /* storage blocked */ }
}

/* Marathon thread colours */
const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function lab(c) {
  const [r, g, b] = c.map((v) => { v /= 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; });
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const loadChart = () => fetch('/Rozelle-Embroidery/assets/js/marathon.json').then((r) => r.json()).then((all) => {
  chart = Object.fromEntries(Object.entries(all).map(([range, list]) => [range, list.map(([code, title, hex]) => ({ code, name: title, hex, range, rgb: rgb(hex), lab: lab(rgb(hex)) }))]));
}).catch(() => { /* without the chart, the artwork's own colours are used */ });
const range = () => $('[name=range]:checked').value;
const nearest = (c) => { const q = lab(c); return chart[range()].reduce((a, t) => (apart(t.lab, q) < apart(a.lab, q) ? t : a)); };

function match() {
  threads = found.map((c) => (chart ? nearest(c) : { name: 'Artwork colour', rgb: c }));
  part = found.map((_, i) => i);
  art = whole;
  toggle(-1);
}
/** One spool is one row, however many parts of the logo it sews. */
function tidy() {
  const key = (t) => (t.code ? `${t.range} ${t.code}` : t.rgb.join()), used = threads.filter((_, i) => part.includes(i));
  const spools = used.filter((t, i) => used.findIndex((u) => key(u) === key(t)) === i);
  part = part.map((i) => (i < 0 ? -1 : spools.findIndex((t) => key(t) === key(threads[i]))));
  threads = spools;
}
const focusRow = (i) => ($(`.threads li:nth-child(${i + 1}) button`) || $('.threads button')).focus();
function remove(i) {
  const gone = threads[i], next = part.map((t) => (t === i ? -1 : t));
  const rest = leaveOut(whole, found, new Set(next.flatMap((t, n) => (t < 0 ? [n] : []))));
  if (!rest) return;
  part = next; art = rest;
  toggle(-1);
  say(`${gone.name} is left out. The fabric shows there.`);
  render(false);
  focusRow(Math.min(i, threads.length - 1));
}
function oneColour() {
  // Keep the first thread that can be seen on this fabric.
  const ground = lab(rgb(fabric().dataset.hex.slice(1))), seen = threads.findIndex((t) => apart(lab(t.rgb), ground) >= 22);
  const t = threads[Math.max(0, seen)];
  threads = [t]; part = part.map((i) => (i < 0 ? -1 : 0));
  toggle(-1);
  say(`The whole logo is in ${t.name}. Choose Change for another thread.`);
  repaint();
  focusRow(0);
}
const say = (text) => { $('[data-said]').textContent = text; };
function listThreads() {
  $('.threads').replaceChildren(...threads.map((t, i) => {
    const li = document.createElement('li'), x = document.createElement('button'), b = document.createElement('button'), chip = document.createElement('i'), label = document.createElement('span');
    b.type = 'button'; b.disabled = !chart || simple;
    chip.style.background = `rgb(${t.rgb.map(Math.round).join(',')})`;
    label.textContent = t.code ? `${t.code} ${t.name}` : t.name;
    const act = document.createElement('u'); act.textContent = 'Change';
    b.append(chip, label, act);
    b.setAttribute('aria-expanded', open === i); b.setAttribute('aria-controls', 'chart');
    b.addEventListener('click', () => { const next = open === i ? -1 : i; toggle(next); if (next < 0) focusRow(i); else $('#thread-search').focus(); });
    li.append(b);
    if (threads.length > 1) {
      x.type = 'button'; x.textContent = 'Remove'; x.className = 'text-btn';
      x.setAttribute('aria-label', `Remove ${label.textContent}`);
      x.addEventListener('click', () => remove(i));
      li.append(x);
    }
    return li;
  }));
  $('[data-one]').hidden = threads.length < 2;
  $('[data-all]').hidden = !changed();
}
/** True when the logo is no longer in the colours we matched to it. */
const changed = () => part.some((t) => t < 0) || (chart && kept().some((i) => threads[part[i]] !== nearest(found[i])));
function toggle(i) {
  const t = threads[i];
  tidy();
  open = i < 0 ? -1 : threads.findIndex((u) => u === t);
  $('.chart').hidden = i < 0;
  listThreads();
  if (i >= 0) showChart();
}
function showChart() {
  const q = $('#thread-search').value.trim().toLowerCase(), list = chart[range()].filter((t) => !q || t.code.includes(q) || t.name.toLowerCase().includes(q));
  $('.chart-grid').replaceChildren(...list.map((t) => {
    const b = document.createElement('button');
    b.type = 'button'; b.title = `${t.code} ${t.name}`; b.style.background = `#${t.hex}`;
    b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', t === threads[open]);
    b.addEventListener('click', () => pick(t, b));
    return b;
  }));
  $('[data-found]').textContent = list.length ? `${list.length} ${range()} colours` : 'No thread matches. Try a plain colour name such as blue, or a number.';
  const on = $('.chart-grid [aria-pressed=true]');
  if (on) $('.chart-grid').scrollTop = on.offsetTop - 60;
}
function pick(t, b) {
  threads[open] = t;
  say('');
  $('.chart-grid [aria-pressed=true]')?.setAttribute('aria-pressed', false);
  b.setAttribute('aria-pressed', true);
  $('[data-found]').textContent = `Marathon ${t.range} ${t.code} ${t.name}`;
  listThreads();
  repaint();
}
function repaint() {
  if (!current) return;
  cancel();
  recolour(current.p, sewn());
  draw(current.ctx, current.p, current.ox, current.oy);
  describe();
}
$('#thread-search').addEventListener('input', showChart);
root.querySelectorAll('[name=range]').forEach((r) => r.addEventListener('change', showChart));
$('[data-close]').addEventListener('click', () => { const i = open; toggle(-1); focusRow(Math.min(i, threads.length - 1)); });
$('[data-match]').addEventListener('click', () => { threads[open] = nearest(found[part.indexOf(open)]); listThreads(); showChart(); repaint(); });
$('[data-one]').addEventListener('click', oneColour);
$('[data-all]').addEventListener('click', () => { match(); say('All the colours are back.'); render(false); focusRow(0); });
$('.chart').addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); $('[data-close]').click(); } });

// A moment for the page to respond between two pieces of work (scheduler.yield where the browser has it).
const pause = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise((go) => setTimeout(go, 0)));
async function load() {
  whole = img && prepare(img, { removeBackground: bg.checked, vector });
  found = whole ? colours(whole) : [];
  match();
  say('');
  if (!art) {
    msg.textContent = 'We could not find a shape to stitch in that file. Use a logo on a plain background, or turn off "Leave out the background".';
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    return;
  }
  msg.textContent = '';
  await pause(); // the artwork is read; it is sewn in the next piece of work
  render(true);
}

async function take(file) {
  if (!file) return;
  if (file.size > 15e6) { msg.textContent = 'That file is over 15 MB. Save a smaller copy and choose it again.'; return; }
  const url = URL.createObjectURL(file);
  try {
    img = await loadImage(url);
    vector = /svg/.test(file.type);
    name = file.name.slice(0, 60);
    $('[data-file]').textContent = name;
    await load();
  } catch {
    msg.textContent = 'This browser cannot open that file type. Use a JPG, PNG, SVG or BMP here, and email us the original with your quote.';
  } finally { URL.revokeObjectURL(url); }
}

$('[type=file]').addEventListener('change', (e) => take(e.target.files[0]));
cloth.addEventListener('dragover', (e) => { e.preventDefault(); cloth.classList.add('drag'); });
cloth.addEventListener('dragleave', () => cloth.classList.remove('drag'));
cloth.addEventListener('drop', (e) => { e.preventDefault(); cloth.classList.remove('drag'); take(e.dataTransfer.files[0]); });
bg.addEventListener('change', load);
width.addEventListener('input', () => {
  $('output').textContent = `${width.value} cm`;
  clearTimeout(timer);
  timer = setTimeout(() => render(false), 120);
});
root.querySelectorAll('[name=fabric]').forEach((r) => r.addEventListener('change', () => {
  cloth.style.setProperty('--fabric', r.dataset.hex);
  cloth.classList.toggle('pale', 'pale' in r.dataset);
  describe();
}));

new IntersectionObserver(async (es, ob) => {
  if (!es.some((e) => e.isIntersecting)) return;
  ob.disconnect();
  if (!chart) await loadChart();
  // The sample is our logo as the tool would prepare it (2000 px, cropped), saved as a picture: drawing the SVG that
  // large takes over a second the first time, and the page would stop scrolling while it did. A PNG with a palette
  // (white in 256 strengths) is exact and small. createImageBitmap decodes it away from the page, so drawing it later
  // does not wait for the browser to finish decoding the page's other pictures.
  if (!img) {
    const url = '/Rozelle-Embroidery/assets/img/logo-sample.png';
    const sample = await fetch(url).then((r) => r.blob()).then((b) => createImageBitmap(b)).catch(() => loadImage(url));
    if (!img) { img = sample; vector = false; load(); }
  }
  let w = cloth.clientWidth;
  new ResizeObserver(() => {
    if (cloth.clientWidth === w) return;
    w = cloth.clientWidth;
    clearTimeout(timer);
    timer = setTimeout(() => render(false), 120);
  }).observe(cloth);
}, { rootMargin: '-15% 0px' }).observe(cloth);
