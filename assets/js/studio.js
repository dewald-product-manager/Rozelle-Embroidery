/* Logo studio: design a logo from text, icons and ornaments, or bring your own, then try it on garments in thread.
   Everything is drawn in the browser. Fonts come from Google Fonts and Fontshare, icons from open-licence sets via Iconify. */
import { TEMPLATES } from './studio-parts.js';
import { ORNAMENTS, SHAPE_GROUPS, PALETTES, SECTORS, THIN, STITCH_GROUPS, PAIRS, ICON_TOPICS, ideas, design, variant, LIBRARY } from './studio-kit.js';
import { layers as garmentLayers, spec, ready, folds, onCloth, hasHd, isReady } from './garments.js';
import { grip } from './grip.js';
import { loadImage, prepare, plan, draw, colours } from './stitch.js';
// Tracing an uploaded logo is loaded the first time it is needed, which keeps the first load small.
const tracer = () => import('./trace.js');

const root = document.querySelector('.studio');
const $ = (s, el = root) => el.querySelector(s), $$ = (s, el = root) => [...el.querySelectorAll(s)];
const board = $('#board'), bctx = board.getContext('2d'), stage = $('.board-stage');
const FABRICS = JSON.parse(root.dataset.fabrics);
// Icon sets with licences that allow use in a logo (MIT, ISC, Apache 2.0 or CC0). No attribution-only or share-alike sets.
// Filled sets stitch best: Glyphs, Heroicons, Famicons, Clarity, Mage and Akar (MIT), Unicons (Apache 2.0). Circle Flags (MIT) are pictures.
const N = 1000, MONO = 'ph,fluent-emoji-high-contrast,material-symbols,mdi,tabler,lucide,mingcute,ic,bi,bxs,majesticons,icon-park-solid,fluent,ion,f7,iconoir,carbon,hugeicons,healthicons,maki,temaki,glyphs,heroicons,famicons,clarity,mage,akar-icons,uil', ART = 'fluent-emoji-flat,fluent-color,flat-color-icons,noto,noto-v1,fxemoji,circle-flags';
const FLAGS = ['za', 'zw', 'bw', 'na', 'mz', 'ls', 'sz', 'ke', 'ng', 'gb', 'gb-eng', 'gb-sct', 'gb-wls', 'ie', 'pt', 'nl', 'de', 'fr', 'it', 'gr', 'ch', 'us', 'ca', 'br', 'ar', 'au', 'nz', 'in', 'cn', 'jp', 'eu'].map((c) => `circle-flags:${c}`);
// Icons drawn as solid shapes: they stitch as filled areas. Outline icons become thin running lines.
const SOLID = /(-fill|-solid|-filled|-bold|-duotone)$|^(mdi|bxs|maki|temaki|icon-park-solid|healthicons|material-symbols|ion):(?!.*(outline|-sharp$))|^famicons:(?!.*-outline$)|^fluent-emoji-high-contrast:|^ic:(baseline|round)-/;
const { PI, sin, cos, atan2, hypot, min, max, abs, round } = Math;
const clamp = (v, a, b) => min(b, max(a, v));
const phone = matchMedia('(max-width: 52rem)');
const uid = () => Math.random().toString(36).slice(2, 9);
const live = $('[data-live]');
const say = (t) => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 40); };

let els = [], sel = null, bg = { kind: 'none', c: ['#ffffff'] }, version = 0;
const images = new Map();   // id -> HTMLImageElement for uploads and icons
const traces = new Map();   // id -> { d, box, w, h } for each traced part of an uploaded logo
const find = (id) => els.find((e) => e.id === id);

/* ---------- Fonts ---------- */
let FONTS = null;
const fontList = () => (FONTS ??= fetch('/Rozelle-Embroidery/assets/js/fonts.json').then((r) => r.json()).then((a) => a.map(([name, cat, w, src]) => ({ name, cat, weights: w.split(',').map(Number), src }))));
const fontUrl = (f, text) => (f.src === 'g'
  ? `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.name).replace(/%20/g, '+')}${text ? '' : `:wght@${f.weights.join(';')}`}&display=swap${text ? `&text=${encodeURIComponent(text)}` : ''}`
  : `https://api.fontshare.com/v2/css?f[]=${f.src.slice(2)}@${text ? f.weights.reduce((a, b) => (abs(b - 400) < abs(a - 400) ? b : a)) : f.weights.join(',')}&display=swap`);
const sheets = new Map();
const link = (href) => {
  if (!sheets.has(href)) sheets.set(href, new Promise((ok) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = l.onerror = ok; document.head.append(l); }));
  return sheets.get(href);
};
// Rasters are cached; this counter changes whenever a font finishes loading, so text is redrawn in the real face.
let fontsDone = 0;
document.fonts.addEventListener('loadingdone', () => { fontsDone++; redraw(); });
async function useFont(name, weight = 400) {
  const f = (await fontList()).find((x) => x.name === name);
  if (!f) return;
  await link(fontUrl(f));
  try { await document.fonts.load(`${weight} 60px "${name}"`, 'ABCabc'); } catch { /* falls back to a system font */ }
  fontsDone++; redraw();
}
const nearestWeight = (f, w) => f.weights.reduce((a, b) => (abs(b - w) < abs(a - w) ? b : a));

/* ---------- Painting: solid colour or a gradient of up to three colours ---------- */
function paintFor(ctx, fill, w, h) {
  if (fill.kind !== 'linear' || fill.c.length < 2) return fill.c[0];
  const a = (fill.angle ?? 90) * PI / 180, L = (abs(w * cos(a)) + abs(h * sin(a))) / 2, g = ctx.createLinearGradient(w / 2 - cos(a) * L, h / 2 - sin(a) * L, w / 2 + cos(a) * L, h / 2 + sin(a) * L);
  fill.c.slice(0, 3).forEach((c, i, all) => g.addColorStop(i / (all.length - 1), c));
  return g;
}

/* ---------- Drawing each element to its own canvas, at a given scale ---------- */
const PAD = 6;
// Letter advances are measured once per text, font and size, and kept: previews, ideas and layout ask for the same ones often.
const layouts = new Map();
function textLayout(el, ctx) {
  const font = `${el.weight} ${el.size}px "${el.font}", Georgia, serif`, key = `${font}|${el.spacing || 0}|${el.lead || 1.15}|${fontsDone}|${el.text}`;
  ctx.font = font;
  let r = layouts.get(key);
  if (r) return r;
  const lines = String(el.text || ' ').split('\n'), sp = (el.spacing || 0) * el.size;
  // Each letter's advance is the growth of the measured run, which keeps kerning; one measurement per letter.
  const adv = (s) => { const a = [...s]; let prev = 0, run = ''; return a.map((ch) => { run += ch; const w = ctx.measureText(run).width, d = w - prev; prev = w; return d + sp; }); };
  const lh = el.size * (el.lead || 1.15);
  r = { lines: lines.map((l) => ({ s: [...l], a: adv(l) })), lh, sp };
  if (layouts.size > 400) layouts.clear();
  layouts.set(key, r);
  return r;
}
function rasterText(el, k) {
  const m = document.createElement('canvas').getContext('2d');
  const { lines, lh, sp } = textLayout(el, m), glyphs = [];
  const curve = lines.length === 1 ? (el.curve || 0) : 0;
  if (!curve) {
    lines.forEach((l, j) => {
      const W = l.a.reduce((x, y) => x + y, 0) - sp;
      let x = -W / 2; const y = (j - (lines.length - 1) / 2) * lh;
      l.s.forEach((ch, i) => { glyphs.push([ch, x + (l.a[i] - sp) / 2, y, 0]); x += l.a[i]; });
    });
  } else {
    const l = lines[0], W = l.a.reduce((x, y) => x + y, 0) - sp, r = W / (abs(curve) * PI / 180), up = curve > 0 ? 1 : -1;
    let s = -W / 2;
    l.s.forEach((ch, i) => { const c = s + (l.a[i] - sp) / 2, f = c / r; glyphs.push([ch, r * sin(f), up * (r - r * cos(f)), up * f]); s += l.a[i]; });
  }
  // Box round all the glyphs, then draw them centred in it.
  const hh = el.size * 0.62;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [ch, x, y] of glyphs) { const w = m.measureText(ch).width / 2 + hh * 0.2; x0 = min(x0, x - w); x1 = max(x1, x + w); y0 = min(y0, y - hh); y1 = max(y1, y + hh); }
  const bw = x1 - x0, bh = y1 - y0, c = document.createElement('canvas');
  c.width = max(1, Math.ceil(bw * k + PAD * 2)); c.height = max(1, Math.ceil(bh * k + PAD * 2));
  const ctx = c.getContext('2d');
  ctx.translate(PAD, PAD); ctx.scale(k, k); ctx.translate(-x0, -y0);
  ctx.font = `${el.weight} ${el.size}px "${el.font}", Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // Centre the ink of the letters on their path, not the font's em box, so curved lettering sits exactly on its circle.
  const ink = ctx.measureText(String(el.text || ' ').replace(/\s+/g, '')), dy = ((ink.actualBoundingBoxAscent || 0) - (ink.actualBoundingBoxDescent || 0)) / 2;
  for (const [ch, x, y, rot] of glyphs) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillText(ch, 0, dy); ctx.restore(); }
  return { c, bw, bh };
}
function rasterPicture(el, k) {
  const img = el.parts ? null : images.get(el.src);
  const ratio = el.parts ? el.ratio : img ? (img.naturalHeight || img.height) / (img.naturalWidth || img.width) || 1 : 1, bw = el.w, bh = el.w * ratio;
  const c = document.createElement('canvas');
  c.width = max(1, Math.ceil(bw * k + PAD * 2)); c.height = max(1, Math.ceil(bh * k + PAD * 2));
  if (img) c.getContext('2d').drawImage(img, PAD, PAD, bw * k, bh * k);
  if (el.parts) {
    const t = document.createElement('canvas'); t.width = c.width; t.height = c.height;
    const tc = t.getContext('2d'), ctx = c.getContext('2d');
    for (const p of el.parts) {
      const part = images.get(p.src);
      if (!part || p.off) continue;
      tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, t.width, t.height); tc.drawImage(part, PAD, PAD, bw * k, bh * k);
      tc.globalCompositeOperation = 'source-in'; tc.fillStyle = p.c; tc.fillRect(0, 0, t.width, t.height);
      ctx.drawImage(t, 0, 0);
    }
  }
  return { c, bw, bh };
}
function raster(el, k) {
  const key = JSON.stringify([el.type, el.text, el.font, el.weight, el.size, el.spacing, el.curve, el.lead, el.w, el.src, el.fill, el.keep, el.parts, k, el.type === 'text' && fontsDone]);
  if (el._key === key) return el._r;
  const r = el.type === 'text' ? rasterText(el, k) : rasterPicture(el, k);
  if (el.type !== 'image' && !el.keep && !el.parts) {
    const ctx = r.c.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = paintFor(ctx, el.fill, r.c.width, r.c.height);
    ctx.fillRect(0, 0, r.c.width, r.c.height);
  }
  el._key = key; el._r = r; el._rk = k; el.bw = r.bw; el.bh = r.bh;
  return r;
}

/* ---------- The board ---------- */
let K = 1, view = 0;
function fit() {
  const s = stage.clientWidth, dpr = min(2, devicePixelRatio || 1);
  board.width = board.height = round(s * dpr);
  board.style.width = board.style.height = `${s}px`;
  K = board.width / N;
  redraw();
}
function fillBackground(ctx, size, solid) {
  if (bg.kind === 'none') { if (solid) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size); } return; }
  ctx.fillStyle = paintFor(ctx, bg, size, size); ctx.fillRect(0, 0, size, size);
}
function compose(ctx, k, { solid = false, background = true } = {}, list = els) {
  if (background) fillBackground(ctx, N * k, solid);
  for (const el of list) {
    if (el.hidden) continue;
    const r = raster(el, k);
    ctx.save(); ctx.translate(el.x * k, el.y * k); ctx.rotate((el.rot || 0) * PI / 180); ctx.globalAlpha = el.alpha ?? 1;
    ctx.drawImage(r.c, -r.c.width / 2, -r.c.height / 2); ctx.restore();
  }
}
/* A small copy of a design, drawn from each part's last raster (scaled), so a thumbnail or the stitch estimate
   never makes the board draw its parts again. */
function paintSmall(ctx, k, list = els) {
  for (const el of list) {
    if (el.hidden) continue;
    const r = raster(el, el._rk || k), f = k / (el._rk || k);
    ctx.save(); ctx.translate(el.x * k, el.y * k); ctx.rotate((el.rot || 0) * PI / 180); ctx.globalAlpha = el.alpha ?? 1; ctx.scale(f, f);
    ctx.drawImage(r.c, -r.c.width / 2, -r.c.height / 2); ctx.restore();
  }
}
let guides = [];
function redraw() {
  cancelAnimationFrame(view);
  view = requestAnimationFrame(() => {
    bctx.clearRect(0, 0, board.width, board.height);
    compose(bctx, K);
    const e = find(sel);
    if (e && !e.hidden) {
      // The frame and its handles are sized in screen pixels, and larger where the pointer is a finger.
      const u = ui(), dot = (fingers ? 9 : 6.5) * u, hw = (e.bw / 2) * K + PAD * u, hh = (e.bh / 2) * K + PAD * u;
      bctx.save(); bctx.translate(e.x * K, e.y * K); bctx.rotate((e.rot || 0) * PI / 180);
      bctx.strokeStyle = '#961732'; bctx.lineWidth = 1.5 * u; bctx.setLineDash([6 * u, 4 * u]); bctx.strokeRect(-hw, -hh, hw * 2, hh * 2); bctx.setLineDash([]);
      bctx.beginPath(); bctx.moveTo(0, -hh); bctx.lineTo(0, -hh - KNOB * u + dot); bctx.stroke();
      bctx.shadowColor = 'rgba(50,10,21,.28)'; bctx.shadowBlur = 4 * u; bctx.shadowOffsetY = u;
      for (const [x, y] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) { bctx.fillStyle = '#fff'; bctx.beginPath(); bctx.arc(x, y, dot, 0, PI * 2); bctx.fill(); }
      bctx.fillStyle = '#961732'; bctx.beginPath(); bctx.arc(0, -hh - KNOB * u, dot, 0, PI * 2); bctx.fill();
      bctx.shadowColor = 'transparent';
      for (const [x, y] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) { bctx.beginPath(); bctx.arc(x, y, dot, 0, PI * 2); bctx.stroke(); }
      bctx.restore();
    }
    bctx.strokeStyle = 'rgba(150,23,50,.55)'; bctx.lineWidth = 1;
    for (const g of guides) { bctx.beginPath(); if (g === 'x') { bctx.moveTo(N / 2 * K, 0); bctx.lineTo(N / 2 * K, N * K); } else { bctx.moveTo(0, N / 2 * K); bctx.lineTo(N * K, N / 2 * K); } bctx.stroke(); }
    board.setAttribute('aria-label', els.length ? `Design board with ${els.length} part${els.length > 1 ? 's' : ''}: ${els.map(label).join(', ')}` : 'Empty design board');
  });
}
/* A part's name in plain words: icon names lose their set and style ("ph:mountains-fill" becomes "mountains"). */
const partName = (e) => (e.type === 'text' ? `“${e.text.replace(/\s+/g, ' ').slice(0, 30)}”` : e.type === 'image' ? 'Your logo' : e.parts ? 'Your logo' : (e.title || e.name || e.type).replace(/^[a-z0-9-]+:/, '').replace(/-(fill|bold|duotone|solid|outline|rounded|sharp|filled|light|thin|regular)$/g, '').replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()));
const partKind = (e) => (e.type === 'text' ? 'Words' : e.type === 'image' ? 'Picture' : e.parts ? 'Shapes' : e.keep ? 'Picture' : String(e.title || e.name || '').includes(':') ? 'Icon' : 'Shape');
const label = (e) => (e.type === 'text' ? `the words ${partName(e)}` : e.type === 'image' ? 'your logo' : e.parts ? 'your logo, editable' : partName(e).toLowerCase());

/* ---------- History ---------- */
let past = [], future = [];
/* origin: what the design on the board was made from (name, second line, icon, layout, font pair, palette, kind of business),
   and a fingerprint of the design as it was made. While the board still matches it, a variation rebuilds the design. */
let origin = null;
const sigOf = (list = els) => { const t = JSON.stringify(list.map(({ _key, _r, _rk, _t, bw, bh, id, ...e }) => e)); let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) | 0; return h; };
const snap = () => JSON.stringify({ els: els.map(({ _key, _r, _rk, _t, ...e }) => e), bg, origin });
let last = snap();
function commit() { const s = snap(); if (s === last) return; past.push(last); if (past.length > 80) past.shift(); future = []; last = s; version++; tools(); keep(); }
function restore(s) { const o = JSON.parse(s); els = o.els; bg = o.bg; origin = o.origin || null; last = s; version++; if (!find(sel)) sel = null; panel(); layers(); redraw(); tools(); keep(); }

/* ---------- Kept on this device ---------- */
/* The board is saved in this browser after every change, with what its pictures were made from, so leaving the studio
   (the back button, a call, a reload) never loses a design. Nothing leaves the device. */
const STORE = 'rozelle-studio-board';
let keepT = 0;
function keep() {
  clearTimeout(keepT);
  keepT = setTimeout(() => {
    try {
      if (!els.length) { localStorage.removeItem(STORE); return; }
      localStorage.setItem(STORE, JSON.stringify({ at: Date.now(), board: last, ...bundle(els) }));
    } catch { /* storage full or switched off: the design simply is not kept */ }
  }, 400);
}
// What the pictures in a design were made from, so the design can be stored and drawn again later.
function bundle(list) {
  const ids = new Set(list.flatMap((e) => [e.src, ...(e.parts || []).map((x) => x.src)]).filter(Boolean)), src = {}, tr = {};
  for (const id of ids) { if (sources.has(id)) src[id] = sources.get(id); if (traces.has(id)) tr[id] = traces.get(id); }
  return { src, tr };
}
async function unbundle(o) {
  await Promise.all(Object.entries(o.src || {}).map(async ([id, [kind, v]]) => { if (!images.has(id)) images.set(id, kind === 'svg' ? await svgImage(v) : await loadImage(v)); sources.set(id, [kind, v]); }));
  for (const [id, t] of Object.entries(o.tr || {})) traces.set(id, t);
}
async function resume() {
  let o = null;
  try { o = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch { return false; }
  if (!o?.board || Date.now() - o.at > 60 * 864e5) return false;
  try {
    await unbundle(o);
    const b = JSON.parse(o.board);
    await Promise.all(b.els.filter((e) => e.type === 'text').map((e) => useFont(e.font, e.weight)));
    restore(o.board); past = []; future = []; tools();
    return true;
  } catch { return false; }
}
const undo = () => { if (!past.length) return; future.push(last); restore(past.pop()); say('Undone'); };
const redo = () => { if (!future.length) return; past.push(last); restore(future.pop()); say('Redone'); };
function tools() {
  $('[data-undo]').disabled = !past.length; $('[data-redo]').disabled = !future.length;
  $('[data-download]').disabled = $('[data-png]').disabled = $('[data-share]').disabled = !els.length;
  $$('[data-try], [data-save]').forEach((b) => { b.disabled = !els.length; });
  // An empty board offers three ways to start; a design gets the variations and the heart under it.
  $('[data-empty]').hidden = !!els.length; $('[data-vary]').hidden = !els.length; $('[data-nextbar]').hidden = !els.length;
  editPill(find(sel));
  if (typeof favSync === 'function') favSync();
  if (typeof check === 'function' && $('[data-check]')) queueMicrotask(check);
}

/* ---------- Adding things ---------- */
function add(el, quiet) {
  el.id = uid(); el.rot ??= 0; el.x ??= N / 2; el.y ??= N / 2;
  els.push(el); sel = el.id;
  if (el.type === 'text') useFont(el.font, el.weight);
  if (!quiet) { commit(); panel(); layers(); redraw(); say(`Added ${label(el)}`); }
  return el;
}
const svgSize = (s) => {
  const vb = (s.match(/viewBox="([^"]+)"/) || [, '0 0 24 24'])[1].split(/[\s,]+/).map(Number), w = vb[2] || 24, h = vb[3] || 24, k = 512 / max(w, h);
  return s.replace(/<svg([^>]*?)\swidth="[^"]*"/, '<svg$1').replace(/<svg([^>]*?)\sheight="[^"]*"/, '<svg$1').replace('<svg', `<svg width="${round(w * k)}" height="${round(h * k)}"`);
};
const svgImage = (svgText) => loadImage(svgUrl(svgSize(svgText.replace(/currentColor/g, '#000'))));
// What each picture on the board was made from (SVG markup, or a PNG for an uploaded picture), so the design can be kept on this device.
const sources = new Map();
async function putSvg(id, text) { images.set(id, await svgImage(text)); sources.set(id, ['svg', text]); }
async function addSvg(svgText, props) {
  const id = `svg-${uid()}`;
  await putSvg(id, svgText);
  return add({ ...props, src: id });
}
/* Icons come from the Iconify API as JSON, one request per icon set, and are turned into SVG here.
   That keeps a search to a few requests and stays well inside the API's limits. */
const iconCache = new Map();
const API = 'https://api.iconify.design';
function iconSvg(data, name) {
  let n = name, ic = data.icons?.[n], extra = {};
  for (let i = 0; !ic && data.aliases?.[n] && i < 5; i++) { extra = { ...data.aliases[n], ...extra }; n = data.aliases[n].parent; ic = data.icons?.[n]; }
  if (!ic) return null;
  const w = ic.width ?? extra.width ?? data.width ?? 16, h = ic.height ?? extra.height ?? data.height ?? 16, l = ic.left ?? data.left ?? 0, t = ic.top ?? data.top ?? 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${l} ${t} ${w} ${h}">${ic.body.replace(/<script[\s\S]*?<\/script>/gi, '')}</svg>`;
}
async function fetchIcons(names) {
  const want = names.filter((n) => !iconCache.has(n)), byPrefix = {};
  for (const n of want) { const [p, i] = n.split(':'); (byPrefix[p] ??= []).push(i); }
  await Promise.all(Object.entries(byPrefix).map(async ([p, list]) => {
    const r = await fetch(`${API}/${p}.json?icons=${list.join(',')}`);
    if (!r.ok) throw new Error('icons');
    const data = await r.json();
    for (const i of list) { const svg = iconSvg(data, i); if (svg) iconCache.set(`${p}:${i}`, svg); }
  }));
  return names.filter((n) => iconCache.has(n));
}
const getIcon = async (name) => { await fetchIcons([name]); if (!iconCache.has(name)) throw new Error('icon'); return iconCache.get(name); };
const svgUrl = (svgText) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
async function addIcon(name, keep, extra = {}) {
  try { return await addSvg(await getIcon(name), { type: 'icon', name, keep, w: 260, fill: { kind: 'solid', c: [pen()] }, ...extra }); } catch { say('That icon could not be loaded. Check your connection and try again.'); }
}
const pen = () => (find(sel)?.fill?.c?.[0]) || '#1d2a4d';
const TEXTS = { heading: { text: 'Your name', size: 150, weight: 700, font: 'Playfair Display' }, sub: { text: 'SUBHEADING', size: 64, weight: 500, font: 'Jost', spacing: 0.25 }, small: { text: 'Est. 2026', size: 44, weight: 400, font: 'Jost', spacing: 0.1 }, curved: { text: 'CURVED LETTERING', size: 70, weight: 600, font: 'Oswald', spacing: 0.15, curve: 140 } };
function addText(kind) {
  const t = TEXTS[kind];
  add({ type: 'text', spacing: 0, curve: 0, lead: 1.15, fill: { kind: 'solid', c: [pen()] }, ...t, y: N / 2 + (els.length % 5) * 40 - 80 });
}

/* A design from the kit arrives with hints: fit (widest a line may be), arc (sit on a circle) and left (start here).
   They are resolved once the fonts are in, then the whole design is centred and kept inside the board. */
const measureCtx = document.createElement('canvas').getContext('2d');
const textWidth = (e) => { const { lines, sp } = textLayout(e, measureCtx); return max(...lines.map((l) => l.a.reduce((x, y) => x + y, 0) - sp)); };
function settle(list) {
  for (const e of list) {
    if (e.type !== 'text') continue;
    if (e.fit) { const w = textWidth(e); if (w > e.fit) e.size = max(12, Math.floor(e.size * e.fit / w)); }
    if (e.arc) {
      const { cx, cy, r, top, span = 150 } = e.arc;
      let deg = textWidth(e) / r * 180 / PI;
      if (deg > span) { e.size = max(12, Math.floor(e.size * span / deg)); deg = textWidth(e) / r * 180 / PI; }
      e.curve = round(deg * 10) / 10 * (top ? 1 : -1);
      // The lettering's box spans the centres of its first and last letters, so it is placed from those, not the full width.
      const { lines, sp } = textLayout(e, measureCtx), l = lines[0], W = l.a.reduce((x, y) => x + y, 0) - sp, rr = W / (abs(e.curve) * PI / 180);
      const end = max(W / 2 - (l.a[0] - sp) / 2, W / 2 - (l.a[l.a.length - 1] - sp) / 2) / rr, mid = rr - rr * (1 - cos(end)) / 2;
      e.x = cx; e.y = top ? cy - mid : cy + mid;
    }
    if (e.left != null) e.x = e.left + textWidth(e) / 2;
    delete e.fit; delete e.arc; delete e.left;
  }
  const vis = list.filter((e) => !e.hidden);
  if (!vis.length) return;
  vis.forEach((e) => raster(e, 0.25));
  const x0 = min(...vis.map((e) => e.x - e.bw / 2)), x1 = max(...vis.map((e) => e.x + e.bw / 2)), y0 = min(...vis.map((e) => e.y - e.bh / 2)), y1 = max(...vis.map((e) => e.y + e.bh / 2));
  const k = min(1, 880 / max(x1 - x0, y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  for (const e of vis) {
    e.x = N / 2 + (e.x - cx) * k; e.y = N / 2 + (e.y - cy) * k;
    if (k < 1) { if (e.type === 'text') e.size = max(8, round(e.size * k)); else e.w = round(e.w * k); }
  }
}
async function prepareDesign(t) {
  const parts = await Promise.all(t.els.map(async (raw) => {
    const e = structuredClone(raw);
    try {
      if (e.type === 'shape') { const id = `svg-${uid()}`; await putSvg(id, ORNAMENTS[e.name]); return { ...e, type: 'icon', title: e.name, src: id }; }
      if (e.type === 'icon') { const id = `svg-${uid()}`; await putSvg(id, await getIcon(e.name)); return { ...e, src: id }; }
    } catch { return null; } // an icon is skipped when offline
    return { lead: 1.15, ...e };
  }));
  await Promise.all(parts.filter((e) => e?.type === 'text').map((e) => fontList().then((all) => { const f = all.find((x) => x.name === e.font); return f && link(fontUrl(f)).then(() => document.fonts.load(`${e.weight} 60px "${e.font}"`, e.text)).catch(() => {}); })));
  const list = parts.filter(Boolean);
  settle(list);
  return list;
}
const prepared = (t) => (t._ready ??= prepareDesign(t));
let loading = 0;
async function loadTemplate(t, auto = false, note = '') {
  const ticket = ++loading, v0 = version;
  // Prepare the whole design first, then swap it in one step, so a second click never mixes two designs.
  const parts = await prepared(t);
  if (ticket !== loading || (auto && version !== v0)) return; // the starter design never replaces work already begun
  const before = snap();
  els = parts.map(({ _key, _r, _rk, ...e }) => ({ ...structuredClone(e), id: uid(), rot: e.rot ?? 0 })); sel = null; bg = { kind: 'none', c: ['#ffffff'] };
  origin = t.make ? { make: { ...t.make, sector: t.sector || t.make.sector || 'business', style: t.style || t.make.style || 'any' }, sig: sigOf() } : null;
  past.push(before); if (past.length > 80) past.shift(); future = []; last = snap(); version++;
  panel(); layers(); redraw(); tools(); keep();
  say(note || `${t.name} is on the board. Change anything, or undo to go back.`);
}
async function preview(t, canvas) {
  const parts = await prepared(t), s = canvas.width, ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, s, s); compose(ctx, s / N, { background: false }, parts);
}

/* ---------- Uploading your own logo ---------- */
async function upload(file) {
  if (!file) return;
  if (file.size > 15e6) { say('That file is over 15 MB. Save a smaller copy and try again.'); return; }
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url), clean = $('[name=clean]').checked;
    const art = prepare(img, { removeBackground: clean, vector: /svg/.test(file.type) });
    if (!art) { say('We could not find a shape in that file.'); return; }
    $('[data-upname]').textContent = file.name;
    if ($('[name=trace]').checked) {
      say('Tracing your logo into shapes…');
      await new Promise((ok) => setTimeout(ok, 30)); // let the message show before the work starts
      const t = await traced(art, file.name);
      if (t) { add(t, true); commit(); panel(); layers(); redraw(); say(`Your logo is now ${t.parts.length} editable shape${t.parts.length > 1 ? 's' : ''}, one per thread colour. Change the colours in the panel.`); return; }
      say('That picture could not be traced, so it was added as it is.');
    }
    const id = `up-${uid()}`, keepImg = await loadImage(art.toDataURL('image/png'));
    images.set(id, keepImg); sources.set(id, ['png', keepImg.src]);
    add({ type: 'image', name: file.name.slice(0, 60), src: id, w: 600, ...(art.dataset.bg ? { bgc: art.dataset.bg.split(',').map(Number) } : {}) });
  } catch { say('This browser cannot open that file. Use a PNG, JPG or SVG here, and email us the original with your quote.'); }
  finally { URL.revokeObjectURL(url); }
}

/* Tracing: a picture becomes one vector shape per thread colour. Each part keeps the whole logo's frame, so they line up. */
async function traced(art, name, bg) {
  const { trace, traceSvg } = await tracer();
  const t = trace(art, { bg });
  if (!t) return null;
  const parts = await Promise.all(t.parts.map(async (p) => {
    const id = `tr-${uid()}`;
    await putSvg(id, traceSvg(p.d, `0 0 ${t.w} ${t.h}`));
    traces.set(id, { d: p.d, box: p.box, w: t.w, h: t.h });
    return { src: id, c: p.c };
  }));
  const ratio = t.h / t.w;
  return { type: 'icon', title: 'Your logo, editable', name: String(name || '').slice(0, 60), parts, ratio, w: round(600 * min(1, 1 / ratio)) };
}
async function makeEditable(e) {
  const art = images.get(e.src);
  if (!art) return;
  say('Tracing your logo into shapes…');
  await new Promise((ok) => setTimeout(ok, 30));
  const t = await traced(art, e.name, e.bgc);
  if (!t) { say('That picture could not be traced. Try a file with a plain background and flat colours.'); return; }
  const i = els.indexOf(e);
  Object.assign(t, { id: uid(), x: e.x, y: e.y, rot: e.rot || 0, w: e.w });
  els.splice(i, 1, t); sel = t.id;
  commit(); panel(); layers(); redraw();
  say(`Your logo is now ${t.parts.length} editable shape${t.parts.length > 1 ? 's' : ''}. Undo to go back to the picture.`);
}
// Split a traced logo into separate shapes, one per colour, each cropped to its own size, so each can be moved on its own.
async function split(e) {
  const { traceSvg } = await tracer();
  const out = [];
  for (const [n, p] of e.parts.entries()) {
    const tr = traces.get(p.src);
    if (!tr || p.off) continue;
    const { box } = tr, s = e.w / tr.w, id = `svg-${uid()}`;
    await putSvg(id, traceSvg(tr.d, `${box.x} ${box.y} ${box.w} ${box.h}`));
    const ox = (box.x + box.w / 2 - tr.w / 2) * s, oy = (box.y + box.h / 2 - tr.h / 2) * s, a = (e.rot || 0) * PI / 180;
    out.push({ type: 'icon', title: `logo part ${n + 1}`, id: uid(), src: id, w: max(4, round(box.w * s * 10) / 10), rot: e.rot || 0, x: e.x + ox * cos(a) - oy * sin(a), y: e.y + ox * sin(a) + oy * cos(a), fill: { kind: 'solid', c: [p.c] } });
  }
  if (!out.length) return;
  els.splice(els.indexOf(e), 1, ...out); sel = out[out.length - 1].id;
  commit(); panel(); layers(); redraw();
  say(`Split into ${out.length} shapes. Select any of them to move, resize or recolour it.`);
}

/* ---------- Pointer: select, move, scale, rotate ---------- */
const toBoard = (e) => { const r = board.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * N, (e.clientY - r.top) / r.height * N]; };
const local = (el, x, y) => { const a = -(el.rot || 0) * PI / 180, dx = x - el.x, dy = y - el.y; return [dx * cos(a) - dy * sin(a), dx * sin(a) + dy * cos(a)]; };
// Screen pixels per board pixel, and whether the last pointer was a finger: fingers get larger handles and a looser hit.
const ui = () => board.width / max(1, board.clientWidth), KNOB = 30;
let fingers = matchMedia('(pointer: coarse)').matches;
function hit(x, y) {
  const slack = (fingers ? 10 : 4) * ui() / K;
  for (let i = els.length - 1; i >= 0; i--) { const e = els[i]; if (e.hidden || e.locked) continue; const [u, v] = local(e, x, y); if (abs(u) <= e.bw / 2 + slack && abs(v) <= e.bh / 2 + slack) return e; }
  return null;
}
function handle(e, x, y) {
  if (!e) return null;
  const s = ui() / K, [u, v] = local(e, x, y), p = PAD * s, hw = e.bw / 2 + p, hh = e.bh / 2 + p, r = (fingers ? 24 : 14) * s;
  if (hypot(u, v + hh + KNOB * s) < r) return 'rotate';
  for (const [cx, cy] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) if (hypot(u - cx, v - cy) < r) return 'scale';
  return null;
}
let drag = null, tap2 = null;
const touch = new Map();
// A two-finger tap undoes, as in most drawing apps: two fingers down and up again quickly, without moving.
const tapStart = () => { tap2 = touch.size === 2 ? { t: performance.now(), at: [...touch.values()].map((p) => [...p]) } : null; };
const pinchOf = () => { const [a, b] = [...touch.values()]; return { d: hypot(a[0] - b[0], a[1] - b[1]), a: atan2(b[1] - a[1], b[0] - a[0]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; };
board.addEventListener('pointerdown', (ev) => {
  const was = fingers; fingers = ev.pointerType !== 'mouse'; if (was !== fingers) redraw();
  touch.set(ev.pointerId, toBoard(ev));
  if (ev.pointerType === 'touch') tapStart(); else tap2 = null;
  const sel0 = find(sel);
  if (touch.size === 2 && sel0) { // a second finger: pinch and twist the selected part
    try { board.setPointerCapture(ev.pointerId); } catch { /* the pointer has already gone */ }
    const p = pinchOf();
    drag = { mode: 'pinch', d0: max(4, p.d), a0: p.a, m0: p.m, ox: sel0.x, oy: sel0.y, size: sel0.type === 'text' ? sel0.size : sel0.w, rot: sel0.rot || 0 };
    return;
  }
  if (touch.size > 1) return;
  const [x, y] = toBoard(ev), cur = find(sel), h = handle(cur, x, y);
  const target = h ? cur : hit(x, y);
  if (!target) { sel = null; panel(); layers(); redraw(); return; }
  if (sel !== target.id) { sel = target.id; panel(); layers(); }
  try { board.setPointerCapture(ev.pointerId); } catch { /* the pointer has already gone */ }
  drag = { mode: h || 'move', x, y, ox: target.x, oy: target.y, size: target.type === 'text' ? target.size : target.w, d0: hypot(x - target.x, y - target.y), a0: atan2(y - target.y, x - target.x), rot: target.rot || 0 };
  redraw();
});
board.addEventListener('pointermove', (ev) => {
  if (touch.has(ev.pointerId)) touch.set(ev.pointerId, toBoard(ev));
  if (tap2 && tap2.at.some((p, i) => { const q = [...touch.values()][i]; return q && hypot(q[0] - p[0], q[1] - p[1]) > 14 * ui() / K; })) tap2 = null;
  const [x, y] = toBoard(ev), e = find(sel);
  if (drag?.mode === 'pinch') {
    if (!e || touch.size < 2) return;
    const p = pinchOf(), f = clamp(p.d / drag.d0, 0.05, 20);
    if (e.type === 'text') e.size = clamp(round(drag.size * f), 8, 900); else e.w = clamp(round(drag.size * f), 16, 2400);
    let r = drag.rot + (p.a - drag.a0) * 180 / PI; r = ((r % 360) + 540) % 360 - 180;
    const near = round(r / 90) * 90; if (abs(r - near) < 4) r = near;
    e.rot = round(r * 10) / 10;
    e.x = clamp(drag.ox + p.m[0] - drag.m0[0], 0, N); e.y = clamp(drag.oy + p.m[1] - drag.m0[1], 0, N);
    redraw(); sync(); return;
  }
  if (!drag) { const h = handle(e, x, y); board.style.cursor = h === 'rotate' ? 'grab' : h ? 'nwse-resize' : hit(x, y) ? 'move' : 'default'; return; }
  if (!e) return;
  if (drag.mode === 'move') {
    let nx = drag.ox + x - drag.x, ny = drag.oy + y - drag.y; const had = guides; guides = [];
    // The centre lines catch a part that comes near them, with a small tick on phones that can give one.
    const snapAt = 10 * ui() / K;
    if (abs(nx - N / 2) < snapAt) { nx = N / 2; guides.push('x'); }
    if (abs(ny - N / 2) < snapAt) { ny = N / 2; guides.push('y'); }
    if (guides.some((g) => !had.includes(g))) navigator.vibrate?.(8);
    e.x = clamp(nx, 0, N); e.y = clamp(ny, 0, N);
  } else if (drag.mode === 'scale') {
    const f = clamp(hypot(x - e.x, y - e.y) / max(1, drag.d0), 0.05, 20);
    if (e.type === 'text') e.size = clamp(round(drag.size * f), 8, 900); else e.w = clamp(round(drag.size * f), 16, 2400);
  } else {
    let r = drag.rot + (atan2(y - e.y, x - e.x) - drag.a0) * 180 / PI;
    r = ((r % 360) + 540) % 360 - 180;
    const step = ev.shiftKey ? 15 : 90, near = round(r / step) * step;
    if (ev.shiftKey || abs(r - near) < 3) r = near;
    e.rot = round(r * 10) / 10;
  }
  redraw(); sync();
});
const end = (ev) => {
  touch.delete(ev.pointerId);
  const tapped = tap2 && !touch.size && performance.now() - tap2.t < 320;
  if (!touch.size) tap2 = null;
  if (tapped) {
    // Put back anything the two fingers nudged, then undo the last change.
    const e = find(sel);
    if (drag && e) { e.x = drag.ox; e.y = drag.oy; e.rot = drag.rot; if (e.type === 'text') e.size = drag.size; else e.w = drag.size; }
    drag = null; guides = []; redraw(); undo(); return;
  }
  if (!drag) return; if (drag.mode === 'pinch' && touch.size) return; drag = null; guides = []; commit(); redraw();
};
board.addEventListener('pointerup', end); board.addEventListener('pointercancel', end);
board.addEventListener('keydown', (ev) => {
  const e = find(sel), mod = ev.ctrlKey || ev.metaKey;
  if (mod && ev.key.toLowerCase() === 'z') { ev.preventDefault(); ev.shiftKey ? redo() : undo(); return; }
  if (mod && ev.key.toLowerCase() === 'y') { ev.preventDefault(); redo(); return; }
  if (!e) { if (ev.key === 'Tab' || !els.length) return; return; }
  const step = ev.shiftKey ? 20 : 2, moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
  if (moves[ev.key]) { ev.preventDefault(); e.x = clamp(e.x + moves[ev.key][0], 0, N); e.y = clamp(e.y + moves[ev.key][1], 0, N); redraw(); clearTimeout(e._t); e._t = setTimeout(commit, 400); }
  else if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); remove(e.id); }
  else if (mod && ev.key.toLowerCase() === 'd') { ev.preventDefault(); duplicate(e); }
  else if (ev.key === 'Escape') { sel = null; panel(); layers(); redraw(); }
});
board.addEventListener('dragover', (e) => { e.preventDefault(); stage.classList.add('over'); });
board.addEventListener('dragleave', () => stage.classList.remove('over'));
board.addEventListener('drop', (e) => { e.preventDefault(); stage.classList.remove('over'); upload(e.dataTransfer.files[0]); });

function remove(id) { const i = els.findIndex((e) => e.id === id); if (i < 0) return; const [gone] = els.splice(i, 1); sel = els[min(i, els.length - 1)]?.id ?? null; commit(); panel(); layers(); redraw(); say(`Removed ${label(gone)}`); }
function duplicate(e) { const { _key, _r, ...c } = structuredClone({ ...e, _r: null }); c.id = uid(); c.x = clamp(e.x + 30, 0, N); c.y = clamp(e.y + 30, 0, N); els.push(c); sel = c.id; commit(); panel(); layers(); redraw(); say(`Copied ${label(c)}`); }
function order(e, d) { const i = els.indexOf(e), j = clamp(i + d, 0, els.length - 1); if (i === j) return; els.splice(i, 1); els.splice(j, 0, e); commit(); layers(); redraw(); }

/* ---------- Layers ---------- */
function layers() {
  const ul = $('[data-layers]');
  ul.replaceChildren(...[...els].reverse().map((e) => {
    const li = document.createElement('li'), b = document.createElement('button'), x = document.createElement('button');
    b.type = x.type = 'button'; b.setAttribute('aria-pressed', e.id === sel);
    const k = document.createElement('span'), n = document.createElement('span'); k.className = 'kind'; n.className = 'name';
    k.textContent = partKind(e); n.textContent = partName(e); b.append(k, n);
    b.addEventListener('click', () => { sel = e.id; panel(); layers(); redraw(); board.focus(); });
    x.className = 'x'; x.setAttribute('aria-label', `Remove ${label(e)}`); x.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
    x.addEventListener('click', () => remove(e.id));
    li.append(b, x); return li;
  }));
  $('[data-nolayers]').hidden = !!els.length;
  // The Words and Templates panels follow the board.
  if (!$('[data-drawer=text]').hidden) listWords();
  if (!$('[data-drawer=templates]').hidden) syncWords();
}

/* ---------- Properties of the selected part ---------- */
const SWATCHES = ['#111111', '#ffffff', '#1d2a4d', '#961732', '#5e1526', '#c8172b', '#f26a1b', '#d9a93a', '#f9cf1c', '#1f8f3f', '#4c5f3f', '#0f5fb8', '#7fb4e0', '#54307d', '#ec7fae', '#8a7a6b', '#cbbfa8', '#85888c'];
function fillControls(target, onChange) {
  const box = document.createElement('div'); box.className = 'fillbox';
  const draw = () => {
    const f = target.fill, grad = f.kind === 'linear';
    box.innerHTML = `<div class="seg" role="radiogroup" aria-label="Fill"><button type="button" role="radio" aria-checked="${!grad}" data-k="solid">Solid</button><button type="button" role="radio" aria-checked="${grad}" data-k="linear">Gradient</button></div>
      <div class="stops">${f.c.map((c, i) => `<label class="stop"><input type="color" value="${c}" data-i="${i}" aria-label="Colour ${i + 1}"><span>${c.toUpperCase()}</span></label>`).join('')}${grad && f.c.length < 3 ? '<button type="button" class="text-btn" data-more>Add a third colour</button>' : ''}${grad && f.c.length === 3 ? '<button type="button" class="text-btn" data-less>Use two colours</button>' : ''}</div>
      ${grad ? `<label class="row">Angle <input type="range" min="0" max="360" step="5" value="${f.angle ?? 90}" data-angle><output>${f.angle ?? 90}°</output></label>` : ''}
      <div class="swatches-mini" role="group" aria-label="Quick colours">${SWATCHES.map((c) => `<button type="button" style="--c:${c}" data-sw="${c}" aria-label="${c}"></button>`).join('')}</div>`;
  };
  let active = 0;
  box.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    const f = target.fill;
    if (t.dataset.k) { if (t.dataset.k === 'linear' && f.c.length < 2) f.c.push(f.c[0] === '#ffffff' ? '#961732' : '#ffffff'); if (t.dataset.k === 'solid') f.c = [f.c[0]]; f.kind = t.dataset.k; f.angle ??= 90; }
    else if ('more' in t.dataset) f.c.push('#d9a93a');
    else if ('less' in t.dataset) f.c = f.c.slice(0, 2);
    else if (t.dataset.sw) f.c[min(active, f.c.length - 1)] = t.dataset.sw;
    else return;
    draw(); onChange(true);
  });
  box.addEventListener('focusin', (e) => { if (e.target.dataset.i) active = +e.target.dataset.i; });
  box.addEventListener('input', (e) => {
    const f = target.fill;
    if (e.target.dataset.i) { active = +e.target.dataset.i; f.c[active] = e.target.value; e.target.nextElementSibling.textContent = e.target.value.toUpperCase(); }
    if ('angle' in e.target.dataset) { f.angle = +e.target.value; e.target.nextElementSibling.textContent = `${f.angle}°`; }
    onChange(false);
  });
  box.addEventListener('change', () => onChange(true));
  draw();
  return box;
}
let syncers = [];
const sync = () => syncers.forEach((f) => f());
function panel() {
  const box = $('[data-props]'), e = find(sel);
  editPill(e);
  syncers = [];
  box.replaceChildren();
  $('[data-noprops]').hidden = !!e;
  if (!e) return;
  const head = document.createElement('div'); head.className = 'props-head';
  head.innerHTML = `<h3>${e.type === 'text' ? 'Text' : e.type === 'image' || e.parts ? 'Your logo' : 'Icon or shape'}</h3><div class="icon-acts"><button type="button" data-a="up" aria-label="Bring forward" title="Bring forward"><svg viewBox="0 0 20 20"><path d="M10 4v12M5 9l5-5 5 5"/></svg></button><button type="button" data-a="down" aria-label="Send backward" title="Send backward"><svg viewBox="0 0 20 20"><path d="M10 16V4M5 11l5 5 5-5"/></svg></button><button type="button" data-a="dup" aria-label="Duplicate" title="Duplicate"><svg viewBox="0 0 20 20"><rect x="7" y="7" width="9" height="9" rx="1.5"/><path d="M13 4H5.5A1.5 1.5 0 0 0 4 5.5V13"/></svg></button><button type="button" data-a="del" aria-label="Delete" title="Delete"><svg viewBox="0 0 20 20"><path d="M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10"/></svg></button></div>`;
  head.addEventListener('click', (ev) => { const a = ev.target.closest('[data-a]')?.dataset.a; if (a === 'up') order(e, 1); if (a === 'down') order(e, -1); if (a === 'dup') duplicate(e); if (a === 'del') remove(e.id); });
  box.append(head);
  const changed = (done) => { redraw(); if (done) commit(); };
  const range = (name, min_, max_, step, get, set, unit = '') => {
    const l = document.createElement('label'); l.className = 'row';
    l.innerHTML = `${name} <input type="range" min="${min_}" max="${max_}" step="${step}"><output></output>`;
    const i = l.querySelector('input'), o = l.querySelector('output');
    const show = () => { i.value = get(); o.textContent = `${round(get() * 100) / 100}${unit}`; };
    i.addEventListener('input', () => { set(+i.value); o.textContent = `${i.value}${unit}`; changed(false); });
    i.addEventListener('change', () => commit());
    syncers.push(show); show(); box.append(l);
  };
  if (e.type === 'text') {
    const t = document.createElement('label'); t.className = 'stack-field'; t.innerHTML = '<span>Words</span><textarea rows="2"></textarea>';
    const ta = t.querySelector('textarea'); ta.value = e.text;
    ta.addEventListener('input', () => { e.text = ta.value; changed(false); clearTimeout(ta._t); ta._t = setTimeout(commit, 500); });
    box.append(t);
    const fb = document.createElement('button'); fb.type = 'button'; fb.className = 'font-btn'; fb.innerHTML = `<span style="font-family:'${e.font}'">${e.font}</span><small>Change font</small>`;
    fb.addEventListener('click', () => openFonts(e, fb));
    box.append(fb);
    const ws = document.createElement('label'); ws.className = 'row'; ws.innerHTML = 'Weight <select></select>';
    fontList().then((all) => { const f = all.find((x) => x.name === e.font); const w = f ? f.weights : [400, 700]; ws.querySelector('select').innerHTML = w.map((v) => `<option value="${v}"${v === e.weight ? ' selected' : ''}>${{ 100: 'Thin', 200: 'Extra light', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'Semi bold', 700: 'Bold', 800: 'Extra bold', 900: 'Black' }[v] || v}</option>`).join(''); });
    ws.querySelector('select').addEventListener('change', (ev) => { e.weight = +ev.target.value; useFont(e.font, e.weight); changed(true); });
    box.append(ws);
    range('Size', 12, 600, 1, () => e.size, (v) => { e.size = v; });
    range('Letter spacing', -0.1, 0.8, 0.01, () => e.spacing || 0, (v) => { e.spacing = v; });
    range('Curve', -300, 300, 5, () => e.curve || 0, (v) => { e.curve = v; }, '°');
  } else {
    range('Size', 16, 1400, 2, () => e.w, (v) => { e.w = v; });
  }
  range('Rotate', -180, 180, 1, () => e.rot || 0, (v) => { e.rot = v; }, '°');
  range('Opacity', 0.1, 1, 0.05, () => e.alpha ?? 1, (v) => { e.alpha = v; });
  const align = document.createElement('div'); align.className = 'icon-acts wide';
  align.innerHTML = '<button type="button" data-c="x">Centre across</button><button type="button" data-c="y">Centre down</button>';
  align.addEventListener('click', (ev) => { const c = ev.target.dataset.c; if (c === 'x') e.x = N / 2; if (c === 'y') e.y = N / 2; changed(true); });
  box.append(align);
  if (e.type === 'icon' && e.name && ART.split(',').some((p) => e.name.startsWith(`${p}:`))) {
    const k = document.createElement('label'); k.className = 'check'; k.innerHTML = '<input type="checkbox"> Keep the picture’s own colours';
    k.querySelector('input').checked = !!e.keep;
    k.querySelector('input').addEventListener('change', (ev) => { e.keep = ev.target.checked; changed(true); panel(); });
    box.append(k);
  }
  if (e.type === 'image') {
    const b = document.createElement('div'); b.className = 'trace-box';
    b.innerHTML = '<p class="small soft">This is a flat picture, so its colours cannot be changed. Turn it into shapes to recolour it and check it for stitching.</p><button type="button" class="btn ghost small">Make it editable</button>';
    b.querySelector('button').addEventListener('click', () => makeEditable(e));
    box.append(b);
  }
  if (e.parts) {
    const h = document.createElement('h4'); h.textContent = 'Thread colours';
    const list = document.createElement('div'); list.className = 'trace-parts';
    list.innerHTML = e.parts.map((p, i) => `<div class="trace-part${p.off ? ' off' : ''}"><label class="stop"><input type="color" value="${p.c}" data-i="${i}" aria-label="Colour ${i + 1}"><span>${p.c.toUpperCase()}</span></label><label class="check"><input type="checkbox" data-off="${i}"${p.off ? '' : ' checked'}> Stitch</label></div>`).join('');
    list.addEventListener('input', (ev) => { const i = ev.target.dataset.i; if (i == null) return; e.parts[i].c = ev.target.value; ev.target.nextElementSibling.textContent = ev.target.value.toUpperCase(); changed(false); });
    list.addEventListener('change', (ev) => {
      const o = ev.target.dataset.off;
      if (o != null) { e.parts[o].off = !ev.target.checked; ev.target.closest('.trace-part').classList.toggle('off', !ev.target.checked); }
      changed(true);
    });
    const note = document.createElement('p'); note.className = 'small soft';
    note.textContent = 'Untick a colour to leave it out, such as a white box behind the logo. Words in your logo are traced as shapes: to change them, add new text instead.';
    const sp = document.createElement('button'); sp.type = 'button'; sp.className = 'btn ghost small'; sp.textContent = 'Split into separate shapes';
    sp.addEventListener('click', () => split(e));
    box.append(h, list, note, sp);
  }
  if (e.type !== 'image' && !e.keep && !e.parts) { const h = document.createElement('h4'); h.textContent = 'Colour'; box.append(h, fillControls(e, changed)); }
}

/* ---------- Font picker ---------- */
const picker = $('.fonts'), plist = $('.font-list', picker);
let target = null, opener = null, previewIO;
async function openFonts(el, btn) {
  target = el; opener = btn; picker.hidden = false; $('#font-q').value = ''; if (!fingers) $('#font-q').focus(); else picker.focus?.();
  opened('fonts', closeFonts);
  await listFonts();
}
const CAT = { sans: 'Sans', serif: 'Serif', display: 'Display', script: 'Script', mono: 'Mono' };
async function listFonts() {
  const all = await fontList(), q = $('#font-q').value.trim().toLowerCase(), cat = $('[name=fcat]:checked').value;
  const byName = new Map(all.map((f) => [f.name, f])), match = (f) => !q || f.name.toLowerCase().includes(q);
  // "Stitches well" is a hand-picked list in groups; the other choices filter the whole library.
  const groups = cat === 'stitch'
    ? STITCH_GROUPS.map(([g, names]) => [g, names.map((n) => byName.get(n)).filter((f) => f && match(f))]).filter(([, l]) => l.length)
    : [[null, all.filter((f) => (cat === 'all' || f.cat === cat) && match(f)).slice(0, 400)]];
  const words = $('[data-fsample]').checked && target?.text?.trim() ? target.text.replace(/\s+/g, ' ').trim().slice(0, 28) : '';
  previewIO?.disconnect();
  previewIO = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { const f = x.target._f; link(fontUrl(f, words + f.name)); previewIO.unobserve(x.target); } }), { root: plist, rootMargin: '200px' });
  const row = (f) => {
    const b = document.createElement('button'); b.type = 'button'; b._f = f; b.style.fontFamily = `"${f.name}", system-ui`;
    const big = document.createElement('span'), small = document.createElement('small');
    big.textContent = words || f.name;
    small.textContent = `${words ? `${f.name}. ` : ''}${CAT[f.cat]}${f.src === 'g' ? '' : ', Fontshare'}${THIN.has(f.name) ? '. Keep it large' : ''}`;
    b.append(big, small); b.setAttribute('aria-pressed', target?.font === f.name); b.setAttribute('aria-label', f.name);
    b.addEventListener('click', () => { target.font = f.name; target.weight = nearestWeight(f, target.weight); useFont(f.name, target.weight); commit(); closeFonts(); panel(); });
    previewIO.observe(b); return b;
  };
  plist.classList.toggle('words', !!words);
  plist.replaceChildren(...groups.flatMap(([g, l]) => { const rows = l.map(row); if (!g) return rows; const h = document.createElement('h3'); h.className = 'font-group'; h.textContent = g; return [h, ...rows]; }));
  const n = groups.reduce((a, [, l]) => a + l.length, 0);
  $('[data-fcount]').textContent = `${n === 400 ? '400+' : n} font${n === 1 ? '' : 's'}`;
  if (!n) { const p = document.createElement('p'); p.className = 'small soft'; p.textContent = cat === 'stitch' ? 'None of the fonts that stitch well match. Try All.' : 'No fonts match. Try a shorter word.'; plist.append(p); }
}
function closeFonts() { if (picker.hidden) return; picker.hidden = true; closed('fonts'); opener?.isConnected ? opener.focus({ preventScroll: true }) : $('.font-btn')?.focus({ preventScroll: true }); }
$('#font-q').addEventListener('input', () => { clearTimeout(plist._t); plist._t = setTimeout(listFonts, 150); });
$$('[name=fcat]').forEach((r) => r.addEventListener('change', listFonts));
$('[data-fsample]').addEventListener('change', listFonts);
$('[data-fclose]').addEventListener('click', closeFonts);
picker.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeFonts(); } });

/* ---------- Drawer: templates, text, icons, pictures, shapes, upload, background ---------- */
const drawers = $$('[data-drawer]'), rail = $$('.rail [data-open]');
const PHONE_BAR = new Set(['text', 'icons', 'colours', 'font', 'more']);
// One tool's drawer. On a phone a tool reached through More keeps More lit in the bar, with a way back to it at the top.
function drawer(name) {
  const lit = phone.matches && !PHONE_BAR.has(name) ? 'more' : name;
  rail.forEach((x) => x.setAttribute('aria-pressed', x.dataset.open === lit));
  drawers.forEach((d) => { d.hidden = d.dataset.drawer !== name; });
  if (name === 'templates') { listTpl(); syncWords(); }
  if (name === 'icons' && !$('[data-icon-results]').children.length) showTopic(0);
  if (name === 'text') listWords();
  if (name === 'font') listPairs();
  if (name === 'art' && !$('[data-art-results]').children.length) searchIcons('art', 'flower');
  $('.drawer-pane').scrollTop = 0;
}
rail.forEach((b) => b.addEventListener('click', (ev) => {
  // On a phone the tools open in a sheet over the foot of the screen; tapping the open tool again closes it.
  const again = b.getAttribute('aria-pressed') === 'true' && root.classList.contains('sheet-open') && $('.drawer-pane').classList.contains('open');
  if (ev.isTrusted && phone.matches) openSheet(again ? null : 'tools');
  drawer(b.dataset.open);
}));
for (const d of drawers) {
  if (PHONE_BAR.has(d.dataset.drawer)) continue;
  const up = document.createElement('button'); up.type = 'button'; up.className = 'drawer-up';
  up.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5"/></svg>More';
  up.addEventListener('click', () => drawer('more'));
  d.prepend(up);
}
// From More, the quick actions and links into the studio: a tool by name, in its sheet on a phone.
function tool(name) { show('design'); drawer(name); if (phone.matches) openSheet('tools'); }
$$('[data-goto]').forEach((b) => b.addEventListener('click', () => tool(b.dataset.goto)));
$$('[data-goto-parts]').forEach((b) => b.addEventListener('click', () => openSheet('parts')));
$$('[data-go=templates]').forEach((b) => b.addEventListener('click', () => { if (phone.matches) openSheet(null); openStart('gallery', sBrief ? 'ideas' : 'All'); }));
/* Cards that draw a design when they scroll into view. */
// Cards are drawn a few at a time, about 10 ms of work per frame, so scrolling and tapping stay smooth while a long list fills in.
const toDraw = new Set();
let drawing = false;
async function drainDraws() {
  if (drawing) return; drawing = true;
  let t0 = performance.now();
  for (const c of toDraw) {
    toDraw.delete(c);
    if (c.isConnected) { await preview(c._t, c.querySelector('canvas')).catch(() => {}); c.classList.add('drawn'); }
    if (performance.now() - t0 > 10) { await new Promise((ok) => requestAnimationFrame(() => setTimeout(ok))); t0 = performance.now(); }
  }
  drawing = false;
}
// Each card's fonts and icons are fetched as soon as it comes near, all at once; the drawing then follows a few at a time.
const drawWhenSeen = new IntersectionObserver((es) => { for (const x of es) if (x.isIntersecting) { drawWhenSeen.unobserve(x.target); prepared(x.target._t).catch(() => {}); toDraw.add(x.target); } drainDraws(); }, { rootMargin: '300px' });
function card(t, className, onPick) {
  const b = document.createElement('button'); b.type = 'button'; b.className = className;
  const c = document.createElement('canvas'); c.width = c.height = 320; c._t = t; c.setAttribute('aria-hidden', 'true');
  const cap = document.createElement('span'); cap.textContent = t.name;
  b.append(c, cap); b.addEventListener('click', () => onPick(t));
  b._t = t; drawWhenSeen.observe(b); // the card, not the canvas: an off-screen card skips layout (content-visibility), so its insides are not measured
  return b;
}
const GROUP_OF = { 'Club badge': 'Badges', 'Coffee shop': 'Wordmarks', Monogram: 'Monograms', 'Site team': 'Crests', 'School crest': 'Crests', 'Script name': 'Script' };
const ALL_TEMPLATES = [...LIBRARY, ...TEMPLATES.map((t) => ({ ...t, group: GROUP_OF[t.name] || 'Wordmarks' }))];
/* Every template that the kit drew is redrawn with the visitor's words: the name they typed, else the words on the board,
   so the templates always match Your words. Each version is made once per name. */
let mine = null, brief = null, seen = null;
const yours = new WeakMap();
function personal(t) {
  const w = mine || seen;
  if (!w || !t.make) return t;
  const key = `${w.name}\n${w.tag}`, had = yours.get(t);
  if (had?.key === key) return had.t;
  const p = { ...design({ ...t.make, name: w.name, tag: w.tag || t.make.tag }), sector: t.sector, group: t.group };
  yours.set(t, { key, t: p });
  return p;
}
/* The Templates panel: the words on the logo, a new design, and the first templates of a kind, each with the name on it. */
const TPL_SHOWN = 16;
function listTpl() {
  const g = $('[name=tgroup]:checked').value, sector = sBrief?.sector && sBrief.sector !== 'business' ? sBrief.sector : '';
  let list = ALL_TEMPLATES.filter((t) => g === 'All' || t.group === g);
  if (sector) list = [...list].sort((a, b) => (b.sector === sector) - (a.sector === sector));
  $('[data-templates]').replaceChildren(...list.slice(0, TPL_SHOWN).map(personal).map((t) => card(t, 'tcard', (x) => loadTemplate(x))));
  $('[data-seeall]').textContent = list.length > TPL_SHOWN ? `See all ${list.length} ${g === 'All' ? 'designs' : g.toLowerCase()}` : 'See them larger';
}
$$('[name=tgroup]').forEach((r) => r.addEventListener('change', listTpl));
$('[data-seeall]').addEventListener('click', () => openStart('gallery', $('[name=tgroup]:checked').value));
// The name and second line, read off the board (the largest words), else as typed on the start screen.
function syncWords() {
  const n = $('[data-tw=name]'), t = $('[data-tw=tag]');
  const b = els.length ? briefFromBoard() : null, was = seen;
  seen = b?.name ? { name: b.name, tag: b.tag || '' } : null;
  if (!mine && JSON.stringify(was) !== JSON.stringify(seen)) listTpl();
  if (document.activeElement === n || document.activeElement === t) return;
  n.value = b?.name ?? mine?.name ?? ''; t.value = b?.tag ?? mine?.tag ?? '';
}
// Typing changes the logo itself: a design made in the studio is drawn again around the new words, so it still fits;
// any other design has its largest words retyped, in capitals where they were in capitals.
async function retype() {
  const name = $('[data-tw=name]').value.trim(), tag = $('[data-tw=tag]').value.trim();
  const next = name ? { name, tag } : null;
  if (JSON.stringify(next) !== JSON.stringify(mine)) { mine = next; if (sBrief && name) { sBrief = { ...sBrief, name, tag }; brief = sBrief; } listTpl(); }
  if (!name || !els.length) return;
  if (fresh()) {
    const m = { ...origin.make, name, tag };
    if (m.name === origin.make.name && (m.tag || '') === (origin.make.tag || '')) return;
    await loadTemplate({ ...design(m), sector: m.sector, style: m.style }, false, 'The words on the logo are changed. Undo to go back.');
    return;
  }
  const w = els.filter((e) => e.type === 'text' && !e.hidden && e.text.trim()).sort((a, b) => b.size - a.size);
  const put = (e, v) => { if (!e) return; const up = e.text === e.text.toUpperCase() && /\p{L}/u.test(e.text); e.text = up ? v.toUpperCase() : v; };
  put(w[0], name); if (tag) put(w[1], tag);
  commit(); redraw(); panel(); layers();
}
$$('[data-tw]').forEach((i) => {
  i.addEventListener('input', () => { clearTimeout(retype._t); retype._t = setTimeout(retype, 450); });
  i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (i.dataset.tw === 'name') $('[data-tw=tag]').focus(); else i.blur(); } });
});

/* Thread palettes: recolour the whole design. Light colours stay light; the rest take the dark, then the accent. */
const lum = (hex) => { const n = parseInt(hex.slice(1, 7), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
// Every colour a part is sewn in, as a slot that can be read and set: one for a text or icon, one per colour of a traced logo.
const slots = (e) => (e.parts ? e.parts.filter((p) => !p.off).map((p) => ({ get: () => p.c, set: (c) => { p.c = c; } }))
  : e.type === 'image' || e.keep || !e.fill ? [] : [{ get: () => e.fill.c[0], set: (c) => { e.fill = { kind: 'solid', c: [c] }; } }]);
function recolour(C, name) {
  const roles = new Map();
  // The biggest words claim the dark thread first, then other words, then shapes and icons.
  const byRole = [...els].sort((x, y) => (y.type === 'text') - (x.type === 'text') || (y.size || 0) - (x.size || 0));
  for (const e of byRole) for (const s of slots(e)) { const c = s.get().toLowerCase(); if (lum(c) < 0.8 && !roles.has(c)) roles.set(c, roles.size); }
  const all = els.flatMap(slots);
  if (!all.length) return;
  // A design with more dark colours than the set has keeps them apart with blends of the set, so no detail vanishes.
  const mix = (x, y, t) => `#${[0, 2, 4].map((i) => round(parseInt(x.slice(1 + i, 3 + i), 16) * (1 - t) + parseInt(y.slice(1 + i, 3 + i), 16) * t).toString(16).padStart(2, '0')).join('')}`;
  const tones = [C[0], C[1], mix(C[0], C[1], 0.5), mix(C[1], C[2], 0.45), mix(C[0], C[2], 0.4), mix(C[0], '#000000', 0.35)];
  for (const s of all) { const c = s.get().toLowerCase(); s.set(lum(c) >= 0.8 ? C[2] : tones[min(tones.length - 1, roles.get(c) ?? 0)]); }
  commit(); panel(); redraw(); say(`Recoloured in ${name.toLowerCase()}.`);
}
$('[data-palettes]').append(...PALETTES.map(([name, C]) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'pal';
  b.innerHTML = `<span class="dots">${C.map((c) => `<i style="--c:${c}"></i>`).join('')}</span><span>${name}</span>`;
  b.addEventListener('click', () => recolour(C, name));
  return b;
}));
$('[data-onecolour]').addEventListener('click', () => {
  const first = els.flatMap(slots).map((s) => s.get()).find((c) => lum(c) < 0.8) || '#1d2a4d';
  // A traced logo keeps its light details, so white lettering on a dark badge stays readable.
  els.forEach((e) => { if (e.parts) slots(e).forEach((s) => { if (lum(s.get()) < 0.8) s.set(first); }); else slots(e).forEach((s) => s.set(first)); });
  commit(); panel(); redraw(); say('The whole design is now one thread colour.');
});

/* Stitch check: what would not sew well at the width chosen under Try it on. */
function check() {
  const box = $('[data-check]'), vis = els.filter((e) => !e.hidden);
  if (!vis.length) { box.replaceChildren(); return; }
  vis.forEach((e) => { if (e.bw == null) raster(e, K); });
  const W = max(1, max(...vis.map((e) => e.x + e.bw / 2)) - min(...vis.map((e) => e.x - e.bw / 2))), mm = tryIt.cm * 10 / W;
  const notes = [], quote = (t) => `“${t.replace(/\s+/g, ' ').slice(0, 24)}${t.length > 24 ? '…' : ''}”`;
  vis.filter((e) => e.type === 'text').map((e) => [e, e.size * 0.7 * mm]).filter(([, h]) => h < 5).sort((a, b) => a[1] - b[1]).slice(0, 2)
    .forEach(([e, h]) => notes.push([`${quote(e.text)} would be ${h.toFixed(1)} mm tall. Letters need about 5 mm to stitch cleanly, so make it bigger or leave it out.`]));
  [...new Set(vis.filter((e) => e.type === 'text' && THIN.has(e.font)).map((e) => e.font))].forEach((f) => notes.push([`${f} has hairline strokes. It stitches well large, but not on a small chest logo.`]));
  if (vis.some((e) => e.fill?.kind === 'linear' && !e.keep)) notes.push(['Thread cannot blend colours, so a gradient is sewn as one solid colour.', 'Make colours solid', () => { els.forEach((e) => { if (e.fill?.kind === 'linear') e.fill = { kind: 'solid', c: [e.fill.c[0]] }; }); commit(); panel(); redraw(); }]);
  const inks = new Set(vis.flatMap((e) => (e.parts ? slots(e).map((s) => s.get().toLowerCase()) : e.type === 'image' || e.keep || !e.fill ? [] : e.fill.c.map((c) => c.toLowerCase()))));
  if (inks.size > 6) notes.push(['Up to 6 thread colours keeps the price down and the design clear.', 'Try other colours', () => vary('colours')]);
  if (vis.some((e) => e.keep)) notes.push(['Full-colour pictures are simplified to a few thread colours when we digitise them.']);
  const flat = vis.find((e) => e.type === 'image');
  if (flat) notes.push(['Your logo is a flat picture, so its colours and sizes cannot be checked.', 'Make it editable', () => makeEditable(flat)]);
  const head = document.createElement('p'); head.className = 'check-h';
  head.innerHTML = notes.length ? `<b>Stitch check</b> for a logo ${tryIt.cm} cm wide` : `<b>Ready to stitch</b> at ${tryIt.cm} cm wide.`;
  box.classList.toggle('ok', !notes.length);
  // Thread colours, counted live, and a rough stitch count from the filled area at this width.
  const stats = document.createElement('div'); stats.className = 'check-stats';
  const n = inks.size, dots = [...inks].slice(0, 8).map((c) => `<i style="--c:${c}"></i>`).join(''), est = stitchEstimate(vis, mm);
  stats.innerHTML = `${n ? `<span class="stat${n > 6 ? ' warn' : ''}"><span class="inks" aria-hidden="true">${dots}</span>${n} thread colour${n > 1 ? 's' : ''}</span>` : ''}${est ? `<span class="stat"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 14c2.5-6 4.5-6 7 0s4.5 6 7 0"/><path d="M3 6h3M8.5 6h3M14 6h3"/></svg>About ${est.toLocaleString('en-ZA')} stitches</span>` : ''}`;
  const foot = document.createElement('p'); foot.className = 'check-foot';
  foot.textContent = 'The stitch count is a rough estimate. The final count comes from digitising your logo for the garment.';
  box.replaceChildren(head, ...(stats.innerHTML ? [stats] : []), ...notes.map(([t, act, fn]) => {
    const p = document.createElement('p'); p.textContent = t;
    if (act) { const b = document.createElement('button'); b.type = 'button'; b.className = 'text-btn'; b.textContent = act; b.addEventListener('click', fn); p.append(' ', b); }
    return p;
  }), ...(est ? [foot] : []));
}
/* A rough stitch count: about 1,800 stitches for each square inch (6.45 cm²) of filled area, from a small copy of the design,
   plus an outline for each letter that grows with its height, and a little for each colour change. */
const est = document.createElement('canvas'), ectx = est.getContext('2d', { willReadFrequently: true }), ES = 200;
est.width = est.height = ES;
function stitchEstimate(vis, mm) {
  ectx.clearRect(0, 0, ES, ES); paintSmall(ectx, ES / N, vis);
  const d = ectx.getImageData(0, 0, ES, ES).data;
  let filled = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 110) filled++;
  if (!filled) return 0;
  const cm2 = filled * (N / ES) ** 2 * (mm / 10) ** 2;
  let n = cm2 / 6.45 * 1800;
  for (const e of vis) if (e.type === 'text') n += [...e.text.replace(/\s+/g, '')].length * (20 + 12 * e.size * 0.7 * mm);
  n += 40 * max(1, els.flatMap(slots).length);
  return n < 1e4 ? max(100, round(n / 100) * 100) : round(n / 500) * 500;
}
$$('[data-add-text]').forEach((b) => b.addEventListener('click', () => addText(b.dataset.addText)));
/* Words: every line of lettering on the board, to retype in place, each with its font a tap away. */
function listWords() {
  const box = $('[data-words]');
  if (box.contains(document.activeElement)) return;
  const list = els.filter((e) => e.type === 'text').sort((a, b) => b.size - a.size);
  if (!list.length) { const p = document.createElement('p'); p.className = 'small soft'; p.textContent = 'There are no words on the board yet. Add a name below.'; box.replaceChildren(p); return; }
  box.replaceChildren(...list.map((e, i) => {
    const l = document.createElement('div'); l.className = 'word';
    const k = document.createElement('label'), ta = document.createElement('textarea'), f = document.createElement('button');
    ta.id = `w-${e.id}`; k.htmlFor = ta.id; k.textContent = i === 0 ? 'Name' : i === 1 ? 'Second line' : `Line ${i + 1}`;
    ta.rows = 1; ta.value = e.text; ta.spellcheck = false; ta.setAttribute('autocapitalize', i === 0 ? 'words' : 'sentences'); ta.setAttribute('enterkeyhint', 'done');
    ta.addEventListener('input', () => { e.text = ta.value; redraw(); clearTimeout(ta._t); ta._t = setTimeout(() => { commit(); if (sel === e.id) panel(); }, 500); });
    ta.addEventListener('focus', () => { if (sel !== e.id) { sel = e.id; panel(); redraw(); } });
    f.type = 'button'; f.className = 'word-font'; f.textContent = 'Aa'; f.style.fontFamily = `"${e.font}", serif`; f.setAttribute('aria-label', `Font for ${partName(e)}: ${e.font}`);
    f.addEventListener('click', () => openFonts(e, f));
    l.append(k, ta, f); return l;
  }));
}
$('[data-allfonts]').addEventListener('click', (ev) => {
  const e = find(sel)?.type === 'text' ? find(sel) : els.filter((x) => x.type === 'text').sort((a, b) => b.size - a.size)[0];
  if (!e) { toast('Add words first, then choose their font.'); return; }
  openFonts(e, ev.currentTarget);
});
/* Font pairs: a name and a second line in two faces that suit each other, shown in the visitor's own words. */
const pairBox = $('[data-pairs]');
let pairsFor = null;
function listPairs() {
  const name = mine?.name || 'Your name', tag = mine?.tag || 'Second line', key = `${name}\n${tag}`;
  if (pairsFor === key) return;
  pairsFor = key;
  fontList().then((all) => {
    const fonts = new Map(all.map((f) => [f.name, f]));
    pairBox.replaceChildren(...Object.values(PAIRS).map((p) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pair';
      const h = document.createElement('span'), t = document.createElement('span'), cap = document.createElement('small');
      h.className = 'ph'; t.className = 'ps';
      h.textContent = p.h.up ? name.toUpperCase() : name; t.textContent = tag.toUpperCase(); cap.textContent = p.name;
      h.style.cssText = `font-family:"${p.h.font}",serif;font-weight:${p.h.weight};letter-spacing:${p.h.spacing}em`;
      t.style.cssText = `font-family:"${p.s.font}",sans-serif;font-weight:${p.s.weight};letter-spacing:${p.s.spacing}em`;
      for (const [part, text] of [[p.h, h.textContent], [p.s, t.textContent]]) { const f = fonts.get(part.font); if (f) link(fontUrl(f, text)); }
      b.setAttribute('aria-label', `${p.name} pair: ${p.h.font} and ${p.s.font}`);
      b.append(h, t, cap);
      b.addEventListener('click', () => addPair(p, name === 'Your name' ? name : mine.name, tag === 'Second line' ? 'SECOND LINE' : mine.tag || 'SECOND LINE'));
      return b;
    }));
  });
}
async function addPair(p, name, tag, keepWidth = false) {
  const words = els.filter((e) => e.type === 'text' && !e.hidden);
  // With lettering on the board, a pair restyles it: the biggest words take the name face, the rest the second face.
  if (words.length) {
    // For a variation each line keeps its width, so the new fonts sit where the old ones were.
    const w0 = keepWidth ? new Map(words.map((e) => [e, textWidth(e)])) : null;
    const [first, ...rest] = [...words].sort((x, y) => y.size - x.size);
    // Script never goes on a curve, and script set in capitals is hard to read, so capitals become title case.
    const title = (t) => t.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
    const set = (e, f) => {
      if (p.script && f === p.h && e.curve) f = { ...p.s, up: true };
      e.font = f.font; e.weight = f.weight; e.spacing = f.spacing;
      if (f.up) e.text = e.text.toUpperCase(); else if (p.script && f === p.h && e.text === e.text.toUpperCase()) e.text = title(e.text);
    };
    set(first, p.h); rest.forEach((e) => set(e, p.s));
    await Promise.all(words.map((e) => useFont(e.font, e.weight)));
    if (w0) for (const e of words) { const a = w0.get(e), b = textWidth(e); if (a > 0 && b > 0) e.size = clamp(round(e.size * a / b), round(e.size * 0.55), round(e.size * 1.6)); }
    commit(); panel(); layers(); redraw();
    say(`Your lettering is now in the ${p.name.toLowerCase()} pair. Undo to go back.`);
    return;
  }
  loading++; // a starter design still on its way must not land on top of this pair
  const c = pen(), base = { type: 'text', curve: 0, lead: 1.15, x: N / 2, fill: { kind: 'solid', c: [c] } };
  const h = { ...base, text: p.h.up ? name.toUpperCase() : name, font: p.h.font, weight: p.h.weight, size: 140, spacing: p.h.spacing, y: 470, fit: 780 };
  const t = { ...base, text: tag.toUpperCase(), font: p.s.font, weight: p.s.weight, size: 48, spacing: p.s.spacing, y: 590, fit: 620 };
  await Promise.all([useFont(h.font, h.weight), useFont(t.font, t.weight)]);
  settle([h, t]);
  [h, t].forEach((e) => add(e, true));
  sel = h.id; commit(); panel(); layers(); redraw();
  say(`Added ${name} in ${p.h.font}, with ${tag.toLowerCase()} in ${p.s.font}.`);
}

$('[data-shapes]').append(...SHAPE_GROUPS.flatMap(([group, names]) => {
  const h = document.createElement('h3'); h.className = 'sub-h'; h.textContent = group;
  const box = document.createElement('div'); box.className = 'results shapes';
  box.append(...names.map((name) => {
    const s = ORNAMENTS[name], b = document.createElement('button'); b.type = 'button'; b.title = name; b.setAttribute('aria-label', `Add ${name}`);
    b.innerHTML = s.replace('<svg', '<svg aria-hidden="true"');
    b.addEventListener('click', () => addSvg(s, { type: 'icon', title: name, w: 420, fill: { kind: 'solid', c: [pen()] } }));
    return b;
  }));
  return [h, box];
}));
function showIcons(out, names, kind) {
  out.replaceChildren(...names.map((name) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Add ${name.split(':')[1].replace(/-(fill|solid|filled)$/, '').replace(/-/g, ' ')}`); b.title = name;
    const img = document.createElement('img'); img.alt = ''; img.width = img.height = 40; img.decoding = 'async'; img.loading = 'lazy'; img.src = svgUrl(svgSize(iconCache.get(name).replace(/currentColor/g, '#320a15')));
    b.append(img);
    b.addEventListener('click', () => addIcon(name, kind === 'art'));
    return b;
  }));
}
$('[data-sector-icons]').addEventListener('change', async (e) => {
  const S = SECTORS.find((x) => x.key === e.target.value), note = $('[data-icons-note]'); if (!S) return;
  topicBtns.forEach((x) => x.setAttribute('aria-pressed', 'false'));
  note.textContent = 'Loading…';
  try { const names = await fetchIcons(S.icons); showIcons($('[data-icon-results]'), names, 'icons'); note.textContent = `${names.length} icons for ${S.name.toLowerCase()}. Search for more.`; }
  catch { note.textContent = 'Icons need an internet connection. Try again when you are online.'; }
});
const topicBtns = $$('[data-topic]');
async function showTopic(i) {
  const [name, icons] = ICON_TOPICS[i], note = $('[data-icons-note]');
  topicBtns.forEach((x) => x.setAttribute('aria-pressed', x.dataset.topic === String(i)));
  note.textContent = 'Loading…';
  try { const names = await fetchIcons(icons); showIcons($('[data-icon-results]'), names, 'icons'); note.textContent = `${names.length} icons for ${name.toLowerCase()}. Search for more.`; }
  catch { note.textContent = 'Icons need an internet connection. Try again when you are online.'; }
}
topicBtns.forEach((b) => b.addEventListener('click', () => showTopic(+b.dataset.topic)));
let lastIconSearch = '';
async function searchIcons(kind, q) {
  const out = $(`[data-${kind === 'icons' ? 'icon' : 'art'}-results]`), note = $(`[data-${kind}-note]`);
  q = q.trim(); if (!q) return;
  note.textContent = 'Searching…';
  // Flags are named by country code, so a search for flags shows a chosen set: southern Africa first.
  if (kind === 'art' && /^flags?$/i.test(q)) {
    try { const names = await fetchIcons(FLAGS); showIcons(out, names, 'art'); note.textContent = `${names.length} flags, from Circle Flags. Search a country code, such as za, for another.`; }
    catch { note.textContent = 'Pictures need an internet connection. Try again when you are online.'; }
    return;
  }
  try {
    const r = await fetch(`${API}/search?query=${encodeURIComponent(q)}&limit=${kind === 'icons' ? 160 : 80}&prefixes=${kind === 'icons' ? MONO : ART}`).then((x) => x.json());
    let found = r.icons, hidden = 0;
    if (kind === 'icons') {
      topicBtns.forEach((x) => x.setAttribute('aria-pressed', 'false')); lastIconSearch = q;
      found.sort((a, b) => SOLID.test(b) - SOLID.test(a));
      if ($('[data-solid]').checked) { const solid = found.filter((n) => SOLID.test(n)); hidden = found.length - solid.length; found = solid; }
    }
    const names = await fetchIcons(found);
    showIcons(out, names, kind);
    note.textContent = found.length ? `${found.length} results for “${q}”${hidden ? `, and ${hidden} outline icons hidden` : ''}`
      : hidden ? `Only outline icons for “${q}”. Untick Solid icons only to see them.` : `Nothing found for “${q}”. Try a simpler word, such as leaf or star.`;
  } catch { note.textContent = navigator.onLine ? 'The icon library is busy. Try again in a minute.' : 'Icons need an internet connection. Try again when you are online.'; }
}
for (const kind of ['icons', 'art']) {
  const form = $(`[data-search=${kind}]`);
  form.addEventListener('submit', (e) => { e.preventDefault(); searchIcons(kind, form.elements.q.value); });
  $$('[data-q]', form.parentElement).forEach((b) => b.addEventListener('click', () => { form.elements.q.value = b.dataset.q; searchIcons(kind, b.dataset.q); }));
}
$('[data-solid]').addEventListener('change', () => { if (lastIconSearch) searchIcons('icons', lastIconSearch); });
$('#up-file').addEventListener('change', (e) => { upload(e.target.files[0]); e.target.value = ''; });
const bgBox = $('[data-bg]');
function bgControls() {
  bgBox.replaceChildren();
  const seg = document.createElement('div'); seg.className = 'seg'; seg.setAttribute('role', 'radiogroup'); seg.setAttribute('aria-label', 'Background');
  seg.innerHTML = ['none', 'solid', 'linear'].map((k) => `<button type="button" role="radio" aria-checked="${bg.kind === k}" data-k="${k}">${{ none: 'None', solid: 'Colour', linear: 'Gradient' }[k]}</button>`).join('');
  seg.addEventListener('click', (e) => { const k = e.target.dataset.k; if (!k) return; bg.kind = k; if (k === 'linear' && bg.c.length < 2) bg.c = ['#f6f4f4', '#e9d8dc']; if (k === 'solid') bg.c = [bg.c[0]]; commit(); redraw(); bgControls(); });
  bgBox.append(seg);
  if (bg.kind !== 'none') { const proxy = { fill: bg }; bgBox.append(fillControls(proxy, (done) => { redraw(); if (done) commit(); })); }
  const p = document.createElement('p'); p.className = 'small soft'; p.textContent = 'The background is for your downloaded concept. It is not stitched: the garment shows through instead.'; bgBox.append(p);
}
bgControls();

/* ---------- Downloads ---------- */
async function exportDesign({ size = 2000, solid = true, trim = false, background = true } = {}) {
  const k = size / N;
  if (!trim) { const c = document.createElement('canvas'); c.width = c.height = size; compose(c.getContext('2d'), k, { solid, background }); return c; }
  // Find the edges on a small copy (reading every pixel of a large canvas back is slow), then draw only that part, full size.
  const P = 500, probe = document.createElement('canvas'); probe.width = probe.height = P;
  const pctx = probe.getContext('2d', { willReadFrequently: true });
  compose(pctx, P / N, { solid, background });
  const d = pctx.getImageData(0, 0, P, P).data;
  let x0 = P, y0 = P, x1 = -1, y1 = -1;
  for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) if (d[(y * P + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0) return null;
  const u = N / P, ux0 = max(0, (x0 - 0.5) * u), uy0 = max(0, (y0 - 0.5) * u), ux1 = min(N, (x1 + 1.5) * u), uy1 = min(N, (y1 + 1.5) * u);
  const t = document.createElement('canvas'); t.width = Math.ceil((ux1 - ux0) * k) + 8; t.height = Math.ceil((uy1 - uy0) * k) + 8;
  const tctx = t.getContext('2d'); tctx.translate(4 - ux0 * k, 4 - uy0 * k);
  compose(tctx, k, { solid, background });
  return t;
}
const save = (c, name, type = 'image/jpeg') => new Promise((ok) => c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); ok(); }, type, 0.92));
$('[data-download]').addEventListener('click', async () => { await save(await exportDesign(), 'rozelle-logo-concept.jpg'); say('Your concept was downloaded as a JPEG.'); stitchedSoon('Downloaded as a JPEG'); });
$('[data-png]').addEventListener('click', async () => { if (!els.length) return; await save(await exportDesign({ solid: false, background: bg.kind !== 'none' }), 'rozelle-logo-concept.png', 'image/png'); say('Downloaded as a PNG with a clear background.'); stitchedSoon('Downloaded as a PNG'); });
$('[data-undo]').addEventListener('click', undo); $('[data-redo]').addEventListener('click', redo);
$('[data-clear]').addEventListener('click', () => { if (!els.length) return; els = []; sel = null; commit(); panel(); layers(); redraw(); say('The board is clear. Undo brings it back.'); });

/* ---------- Try it on ---------- */
/* The logo sits on a photo of the garment at its real width. It can be dragged anywhere on the cloth, pinched or pulled
   by a corner to resize, and it settles on the usual places (left chest, cap front, and so on) when it comes near one. */
const mock = $('#mock'), mctx = mock.getContext('2d'), mstage = $('.mock-stage');
const ZOOM = 2.6;
const tryIt = { g: 'polo', fabric: 'Navy', place: 0, cm: 9, x: N / 2, y: N / 2, close: false, vx: N / 2, vy: N / 2 };
let twill, sewnCache = { key: '' }, mockTimer;
const hexOf = (name) => FABRICS.find(([n]) => n === name)?.[1] || '#1d2a4d';
async function stitched(px) {
  const key = `${version}|${round(px)}`;
  if (sewnCache.key === key) return sewnCache;
  const art0 = await exportDesign({ size: 1400, solid: false, background: false, trim: true });
  if (!art0) return null;
  const art = prepare(art0, { removeBackground: false }), perCm = px / tryIt.cm;
  const p = plan(art, { width: px, row: clamp(perCm * 0.036, 1.4, 6), palette: colours(art, 6), satin: perCm * 0.75, maxLength: perCm * 0.42 });
  const l = document.createElement('canvas'); l.width = p.w + 80; l.height = p.h + 80;
  draw(l.getContext('2d'), p, 40, 40);
  sewnCache = { key, layer: l, w: p.w, h: p.h, colours: p.palette.length };
  return sewnCache;
}
// The view: the whole garment, or a close-up centred on (vx, vy). Board units (0 to 1000) to CSS pixels of the stage and back.
const zoomOf = () => (tryIt.close ? ZOOM : 1);
const viewOf = () => (tryIt.close ? [tryIt.vx, tryIt.vy] : [N / 2, N / 2]);
const cssOf = (bx, by) => { const S = mstage.clientWidth / N, z = zoomOf(), [vx, vy] = viewOf(); return [((bx - vx) * z + N / 2) * S, ((by - vy) * z + N / 2) * S]; };
const boardOf = (cx, cy) => { const S = mstage.clientWidth / N, z = zoomOf(), [vx, vy] = viewOf(); return [(cx / S - N / 2) / z + vx, (cy / S - N / 2) / z + vy]; };
const cssPerCm = () => spec(tryIt.g).perCm * zoomOf() * mstage.clientWidth / N;
const maxCm = () => round(max(...spec(tryIt.g).places.map((p) => p[3])) * 1.6);
const cmText = (v) => `${round(v * 2) / 2} cm`;
const placeName = () => (tryIt.place >= 0 ? spec(tryIt.g).places[tryIt.place][0] : 'Your own spot');

// The backdrop and the dressed garment, with its blurred shadow, are made once per garment, colour, size, view and photo size.
// Moving or resizing the logo then only redraws the stitches.
let dressed = { key: '' };
async function dress(size, colour, hd, keep = true) {
  const z = zoomOf(), [vx, vy] = viewOf(), key = `${tryIt.g}|${colour}|${size}|${z}|${vx},${vy}|${hd}`;
  if (dressed.key === key) return dressed;
  const { base, shade, photo } = await garmentLayers(tryIt.g, colour, hd);
  twill ??= await loadImage('/Rozelle-Embroidery/assets/img/twill.png');
  const k = size / N, c = document.createElement('canvas'); c.width = c.height = size;
  const ctx = c.getContext('2d');
  const back = ctx.createRadialGradient(size * 0.4, size * 0.3, size * 0.1, size * 0.5, size * 0.5, size * 0.8);
  back.addColorStop(0, '#f7f3f0'); back.addColorStop(1, '#e4dbd6');
  ctx.fillStyle = back; ctx.fillRect(0, 0, size, size);
  ctx.translate(size / 2, size / 2); ctx.scale(z, z); ctx.translate(-vx * k, -vy * k);
  ctx.imageSmoothingQuality = 'high';
  // The garment with a soft shadow, then the weave of the cloth over it.
  const layer = document.createElement('canvas'); layer.width = layer.height = size;
  const lc = layer.getContext('2d'); lc.imageSmoothingQuality = 'high'; lc.drawImage(base, 0, 0, size, size);
  if (!photo) { // a photo has its own weave; the drawing gets a twill texture
    lc.globalCompositeOperation = 'source-atop'; lc.globalAlpha = 0.28; lc.fillStyle = lc.createPattern(twill, 'repeat');
    lc.setTransform(k * 0.55, 0, 0, k * 0.55, 0, 0); lc.fillRect(0, 0, size / (k * 0.55), size / (k * 0.55)); lc.setTransform(1, 0, 0, 1, 0, 0);
  }
  ctx.shadowColor = 'rgba(40,10,20,.28)'; ctx.shadowBlur = 30 * k * z; ctx.shadowOffsetY = 18 * k; ctx.drawImage(layer, 0, 0);
  // The cloth takes all of its folds and weave here, before any stitching.
  ctx.shadowColor = 'transparent'; ctx.globalAlpha = 0.9; ctx.drawImage(shade, 0, 0, size, size); ctx.globalAlpha = 1;
  // Thread lies on top of the weave, so the stitches take only the broad folds (see folds in garments.js).
  const made = { key, canvas: c, shade: folds(shade) };
  if (keep) dressed = made; // the large download is not kept
  return made;
}
let sLayer = null;
const stitchLayer = (size) => { if (!sLayer || sLayer.width !== size) { sLayer = document.createElement('canvas'); sLayer.width = sLayer.height = size; } return sLayer; };
async function renderMock(size = mock.width, ctx = mctx, quick = false) {
  const g = spec(tryIt.g), colour = hexOf(tryIt.fabric), z = zoomOf(), [vx, vy] = viewOf(), k = size / N;
  // The 2000 photo is used once the picture is larger than the 1000 one: big screens, the close-up and downloads.
  // On screen the small photo shows first and the large one replaces it when it is ready.
  const wantHd = size * z > 1100 && hasHd(tryIt.g), onScreen = ctx === mctx;
  const hd = wantHd && (!onScreen || isReady(tryIt.g, colour, true));
  if (wantHd && !hd) garmentLayers(tryIt.g, colour, true).then(() => queueMock()).catch(() => {});
  const { canvas: back, shade } = await dress(size, colour, hd, onScreen);
  // The design, sewn at its real width for this garment. While it moves or resizes, the last stitching is scaled instead.
  const px = tryIt.cm * g.perCm * k * z;
  let s = null, scale = 1;
  if (els.length) {
    if (quick && sewnCache.layer && sewnCache.key.startsWith(`${version}|`)) { s = sewnCache; scale = px / s.w; }
    else s = await stitched(px);
  }
  ctx.drawImage(back, 0, 0);
  if (s) {
    // The stitches go on a layer of their own, take the folds of the cloth there, and are then laid on the garment whole:
    // solid thread that bends with the fabric, not a print that the weave shows through.
    const sl = onScreen ? stitchLayer(size) : document.createElement('canvas'); if (!onScreen) sl.width = sl.height = size;
    const sc = sl.getContext('2d');
    sc.clearRect(0, 0, size, size);
    sc.save(); sc.translate(size / 2, size / 2); sc.scale(z, z); sc.translate(-vx * k, -vy * k);
    sc.save(); sc.scale(1 / z, 1 / z); // the stitches were planned at the zoomed size, so they are drawn without scaling
    const cx = tryIt.x * k * z, cy = tryIt.y * k * z, w = s.layer.width * scale, h = s.layer.height * scale;
    sc.drawImage(s.layer, cx - w / 2, cy - h / 2, w, h); sc.restore();
    sc.globalCompositeOperation = 'source-atop'; sc.globalAlpha = 0.45; sc.drawImage(shade, 0, 0, size, size);
    sc.restore();
    ctx.drawImage(sl, 0, 0);
  }
  if (!onScreen) return;
  $('[data-mocksay]').textContent = s ? `${g.name} in ${tryIt.fabric.toLowerCase()}, ${placeName().toLowerCase()}, ${cmText(tryIt.cm)} wide, about ${s.colours} thread colour${s.colours > 1 ? 's' : ''}.` : 'Add something to your design to see it here.';
  mock.setAttribute('aria-label', `Your design embroidered on a ${g.name.toLowerCase()}`);
}
function mockFit() { const s = mstage.clientWidth, dpr = min(2, devicePixelRatio || 1); if (!s) return; mock.width = mock.height = round(s * dpr); mock.style.width = mock.style.height = `${s}px`; gripper.sync(); queueMock(); }
const queueMock = () => { clearTimeout(mockTimer); mockTimer = setTimeout(() => renderMock().catch(() => {}), 60); };
// While the logo moves or resizes: the last stitching, scaled, once a frame. The real stitching follows when it is let go.
let quickId = 0;
const quickMock = () => { if (!quickId) quickId = requestAnimationFrame(() => { quickId = 0; renderMock(mock.width, mctx, true).catch(() => {}); }); };

/* Each place has a usual width and the most height that fits there (between seams, flaps, strings or folds).
   A round or tall design starts narrower, so it sits inside that space as it would on a real order. */
let shapeOf = { v: -1, a: 1 }, ownCm = false;
async function designShape() {
  if (shapeOf.v !== version) { const c = els.length ? await exportDesign({ size: 300, solid: false, background: false, trim: true }) : null; shapeOf = { v: version, a: c ? c.width / c.height : 1 }; }
  return shapeOf.a;
}
const nearestPlace = () => spec(tryIt.g).places.map((p) => [hypot(p[1] - tryIt.x, p[2] - tryIt.y), p]).sort((a, b) => a[0] - b[0])[0][1];
async function usualCm(p = tryIt.place >= 0 ? spec(tryIt.g).places[tryIt.place] : nearestPlace()) {
  const a = await designShape();
  return max(2, round(min(p[3], (p[4] || 99) * a) * 2) / 2);
}
async function fitCm() { ownCm = false; tryIt.cm = await usualCm(); setCm(); gripper.sync(); queueMock(); }
const cm = $('#mock-cm');
function setCm() {
  cm.max = maxCm(); cm.value = tryIt.cm;
  const t = cmText(tryIt.cm);
  $('output[for=mock-cm]').textContent = t;
  $('[data-mpill]').textContent = `${placeName()}, ${t}`;
  usualCm().then((u) => { const b = $('[data-usual]'); b.textContent = `Usual size here, ${cmText(u)}`; b.disabled = abs(u - tryIt.cm) < 0.25; });
}
// The usual places as buttons. A logo dragged away from all of them is at "your own spot".
function places() {
  const g = spec(tryIt.g);
  $('[data-spots]').replaceChildren(...g.places.map(([n], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'spot'; b.dataset.j = i; b.textContent = n; return b; }));
  setPlace(0);
}
function markPlace() {
  $$('[data-spots] .spot').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.j === tryIt.place));
  $('[data-pname]').textContent = placeName();
}
function setPlace(j, move = true) {
  tryIt.place = j; markPlace();
  if (!move || j < 0) return;
  const p = spec(tryIt.g).places[j]; tryIt.x = p[1]; tryIt.y = p[2];
  if (tryIt.close) { tryIt.vx = p[1]; tryIt.vy = p[2]; }
  fitCm();
}
$('[data-spots]').addEventListener('click', async (e) => {
  const b = e.target.closest('.spot'); if (!b) return;
  const j = +b.dataset.j, p = spec(tryIt.g).places[j];
  if (tryIt.close) { setPlace(j); return; }
  // The logo glides to the place and takes its usual size.
  tryIt.place = j; markPlace(); ownCm = false;
  const w = await usualCm(p), [x, y] = cssOf(p[1], p[2]);
  gripper.to({ x, y, w: w * cssPerCm() }, () => { tryIt.x = p[1]; tryIt.y = p[2]; tryIt.cm = w; setCm(); queueMock(); });
  say(`${p[0]}, ${cmText(w)} wide`);
});

/* Moving and resizing on the picture. */
let before = null;
const tip = $('[data-tip]');
const hideTip = () => { if (!tip.hidden) { tip.classList.add('gone'); setTimeout(() => { tip.hidden = true; }, 300); try { localStorage.setItem('rozelle-grip-tip', '1'); } catch { /* private mode */ } } };
try { if (localStorage.getItem('rozelle-grip-tip')) tip.hidden = true; } catch { /* private mode */ }
const gripper = grip(mstage, {
  get: () => { if (!els.length || !mstage.clientWidth) return null; const [x, y] = cssOf(tryIt.x, tryIt.y), w = tryIt.cm * cssPerCm(); return { x, y, w, h: w / (shapeOf.a || 1) }; },
  set: (s, end) => {
    const [bx, by] = boardOf(s.x, s.y), was = tryIt.cm;
    tryIt.x = clamp(bx, 0, N); tryIt.y = clamp(by, 0, N); tryIt.cm = s.w / cssPerCm();
    if (abs(tryIt.cm - was) > 0.01) ownCm = true;
    if (end) { tryIt.cm = max(2, round(tryIt.cm * 2) / 2); settleLogo(); }
    else { const t = cmText(tryIt.cm); $('output[for=mock-cm]').textContent = t; cm.value = tryIt.cm; quickMock(); }
  },
  snaps: () => spec(tryIt.g).places.map((p) => { const [x, y] = cssOf(p[1], p[2]); return { x, y }; }),
  limits: () => [2 * cssPerCm(), maxCm() * cssPerCm()],
  tag: () => cmText(tryIt.cm),
  start: () => { before ??= { x: tryIt.x, y: tryIt.y }; hideTip(); },
});
async function settleLogo() {
  const g = spec(tryIt.g), j = g.places.findIndex((p) => abs(p[1] - tryIt.x) < 1.5 && abs(p[2] - tryIt.y) < 1.5);
  if (j >= 0) { tryIt.x = g.places[j][1]; tryIt.y = g.places[j][2]; }
  tryIt.place = j; markPlace();
  const was = before; before = null;
  if (was && !(await onCloth(tryIt.g, tryIt.x, tryIt.y))) { // dropped off the garment: it glides back to where it was
    const [x, y] = cssOf(was.x, was.y); gripper.to({ x, y, w: tryIt.cm * cssPerCm() }); say('Keep the logo on the garment.'); return;
  }
  // In the close-up, a logo moved near the edge brings the view with it.
  if (tryIt.close) { const [x, y] = cssOf(tryIt.x, tryIt.y), S = mstage.clientWidth; if (abs(x - S / 2) > S * 0.32 || abs(y - S / 2) > S * 0.32) { tryIt.vx = tryIt.x; tryIt.vy = tryIt.y; } }
  setCm(); gripper.sync(); check(); queueMock();
  if (j >= 0) say(`${g.places[j][0]}, ${cmText(tryIt.cm)} wide`);
}

/* Width: slider, steps of half a centimetre, and the usual size for the place. */
function setWidth(v, now = false) {
  ownCm = true; tryIt.cm = clamp(round(v * 2) / 2, 2, maxCm());
  const t = cmText(tryIt.cm); cm.value = tryIt.cm; $('output[for=mock-cm]').textContent = t; $('[data-mpill]').textContent = `${placeName()}, ${t}`;
  gripper.sync(); quickMock(); clearTimeout(mockTimer); mockTimer = setTimeout(() => { setCm(); renderMock().catch(() => {}); check(); }, now ? 0 : 320);
}
cm.addEventListener('input', () => setWidth(+cm.value));
$$('[data-step]').forEach((b) => b.addEventListener('click', () => setWidth(tryIt.cm + +b.dataset.step, true)));
$('[data-usual]').addEventListener('click', async () => { const u = await usualCm(); const [x, y] = cssOf(tryIt.x, tryIt.y); ownCm = false; gripper.to({ x, y, w: u * cssPerCm() }); });

// The colour each garment is usually ordered in. It is shown first, until a colour is picked by hand.
const USUAL = { polo: 'Navy', tee: 'White', hoodie: 'Charcoal', jacket: 'Black', work: 'Khaki', chef: 'White', scrubs: 'Atlantic', vest: 'Safety yellow', apron: 'Black', cap: 'Navy', beanie: 'Maroon', tote: 'Natural', backpack: 'Charcoal', towel: 'White' };
let ownFabric = false;
function setFabric(name) { tryIt.fabric = name; $('[data-mfabric]').textContent = name; const r = $(`[name=mfabric][value="${name}"]`); if (r) r.checked = true; }
$$('[name=garment]').forEach((r) => r.addEventListener('change', () => {
  tryIt.g = r.value; $('[data-gname]').textContent = spec(r.value).name;
  if (!ownFabric && USUAL[r.value]) setFabric(USUAL[r.value]);
  places(); queueMock();
  r.closest('label').scrollIntoView({ block: 'nearest', inline: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}));
$$('[name=mfabric]').forEach((r) => r.addEventListener('change', () => { ownFabric = true; setFabric(r.value); queueMock(); }));
// Close-up: the view moves in on the logo, at 2.6 times, so the stitches can be judged.
const zoomBtn = $('[data-zoom]');
zoomBtn.addEventListener('click', () => {
  tryIt.close = !tryIt.close; zoomBtn.setAttribute('aria-pressed', tryIt.close);
  if (tryIt.close) { tryIt.vx = tryIt.x; tryIt.vy = tryIt.y; }
  gripper.sync(); queueMock(); say(tryIt.close ? 'Close-up of the stitches' : 'The whole garment');
});
// On a phone the settings are one row at a time under the picture: garment, colour, position or width.
$$('[data-tool]').forEach((t) => t.addEventListener('click', () => {
  $$('[data-tool]').forEach((x) => x.setAttribute('aria-selected', x === t));
  $$('[data-panel]').forEach((p) => p.classList.toggle('on', p.dataset.panel === t.dataset.tool));
}));
$('[data-mockdl]').addEventListener('click', async () => { const c = document.createElement('canvas'); c.width = c.height = 2000; sewnCache.key = ''; await renderMock(2000, c.getContext('2d')); sewnCache.key = ''; queueMock(); await save(c, `rozelle-${tryIt.g}-mockup.jpg`); say('Your mock-up was downloaded as a JPEG, 2000 pixels square.'); stitchedSoon('Mock-up downloaded'); });

/* Tabs between designing and trying on. */
const tabs = $$('[data-tab]');
function show(which) {
  tabs.forEach((t) => { const on = t.dataset.tab === which; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
  $$('#tab-design, #tab-try').forEach((p) => { p.hidden = p.id !== `tab-${which}`; });
  openSheet(null);
  if (which === 'try') { mockFit(); if (!ownCm) fitCm(); } // the design may have changed shape since the width was set
  else fit();
}
tabs.forEach((t) => {
  t.addEventListener('click', () => show(t.dataset.tab));
  t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const i = (tabs.indexOf(t) + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length; tabs[i].focus(); show(tabs[i].dataset.tab); } });
});
$$('[data-try]').forEach((b) => b.addEventListener('click', () => { show('try'); $('[data-tab=try]').focus({ preventScroll: true }); }));

/* ---------- Send it with a quote ---------- */
async function toQuote(b = $('[data-quote]')) {
  const was = b.textContent; b.disabled = true; b.textContent = 'Preparing…';
  try {
    await ready();
    const d = await exportDesign({ size: 1200, solid: false, background: bg.kind !== 'none', trim: false });
    const m = document.createElement('canvas'); m.width = m.height = 1200; sewnCache.key = ''; await renderMock(1200, m.getContext('2d')); sewnCache.key = '';
    const g = spec(tryIt.g), place = placeName();
    const fonts = [...new Set(els.filter((e) => e.type === 'text').map((e) => `${e.font} ${e.weight}`))];
    const inks = [...new Set(els.flatMap((e) => (e.parts ? slots(e).map((x) => x.get()) : e.fill && !e.keep ? e.fill.c : [])))];
    const summary = `From the logo studio: ${g.name.toLowerCase()} in ${tryIt.fabric.toLowerCase()}, ${place.toLowerCase()}, ${tryIt.cm} cm wide.${fonts.length ? ` Fonts: ${fonts.join(', ')}.` : ''}${inks.length ? ` Colours: ${inks.join(', ')}.` : ''}${els.some((e) => e.type === 'image' || e.parts) ? ' Includes my own logo.' : ''}`;
    sessionStorage.setItem('rozelle-studio', JSON.stringify({ design: d.toDataURL('image/png'), mock: m.toDataURL('image/jpeg', 0.86), garment: g.name, cm: tryIt.cm, summary, own: els.some((e) => e.type === 'image' || e.parts) }));
    location.href = '/Rozelle-Embroidery/quote/?from=studio';
  } catch { say('The design is too large to pass to the quote form. Download it instead and attach it there.'); b.disabled = false; b.textContent = was; }
}
$('[data-quote]').addEventListener('click', () => toQuote());

/* ---------- The studio as an app screen ---------- */
// Back goes to the page the visitor came from when it is ours, which the browser shows again at once; else to the design page.
$('[data-back]').addEventListener('click', (e) => {
  try { if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.go(-1 - layers_.length); } } catch { /* follow the link */ }
});
const menu = $('#studio-more');
menu.addEventListener('click', (e) => { if (e.target.closest('button')) menu.hidePopover?.(); });
/* On a phone the tools and the selected part open in sheets over the foot of the screen, as in a phone app.
   A sheet is dragged down by its handle, or closed with its cross or Escape. The board stays usable above it. */
function openSheet(name) {
  if (name && phone.matches) opened('sheet', () => openSheet(null)); else closed('sheet');
  $$('[data-sheet]').forEach((s) => s.classList.toggle('open', s.dataset.sheet === name));
  root.classList.toggle('sheet-open', !!name);
  editPill(find(sel)); requestAnimationFrame(boardRoom);
}
// On a phone the part chosen on the board shows under it, with Edit and Delete; with nothing chosen, a hint.
function editPill(e) {
  const r = $('[data-selrow]'), h = $('[data-selhint]');
  if (!r) return;
  r.hidden = !e; h.hidden = !!e || !els.length;
  if (!e) return;
  $('[data-selkind]').textContent = partKind(e); $('[data-selname]').textContent = partName(e);
  $('[data-seledit]').setAttribute('aria-label', `Edit ${partName(e)}`);
}
// While a sheet is open the board shrinks (a transform, so nothing is redrawn) to stay whole above it.
function boardRoom() {
  const sh = $('.sheet.open');
  if (!phone.matches || !sh || $('#tab-design').hidden) { stage.style.scale = ''; return; }
  const top = stage.getBoundingClientRect().top, free = innerHeight - sh.offsetHeight - top - 10;
  stage.style.scale = String(clamp(free / max(1, stage.offsetHeight), 0.42, 1));
}
$('[data-seledit]').addEventListener('click', () => openSheet('parts'));
$('[data-seldel]').addEventListener('click', () => { const e = find(sel); if (e) { remove(e.id); toast(`Removed ${label(e)}`, 'Undo', undo); } });
$$('[data-sheet-close]').forEach((b) => b.addEventListener('click', () => openSheet(null)));
root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('sheet-open') && phone.matches && !e.defaultPrevented) openSheet(null); });
$$('[data-sheet]').forEach((s) => {
  const grab = s.querySelector('.sheet-grab'); let y0 = null, t0 = 0;
  grab.addEventListener('pointerdown', (e) => { y0 = e.clientY; t0 = performance.now(); grab.setPointerCapture(e.pointerId); s.style.transition = 'none'; });
  grab.addEventListener('pointermove', (e) => { if (y0 !== null) s.style.translate = `0 ${max(0, e.clientY - y0)}px`; });
  const up = (e) => {
    if (y0 === null) return;
    const dy = e.clientY - y0, fast = dy / max(1, performance.now() - t0) > 0.5; y0 = null;
    // Inline styles are dropped in the same frame as the class, so the sheet glides on from where the finger left it.
    s.style.transition = ''; s.style.translate = '';
    if (dy > 90 || (fast && dy > 24)) openSheet(null);
  };
  grab.addEventListener('pointerup', up); grab.addEventListener('pointercancel', up);
});
phone.addEventListener('change', () => openSheet(null));

/* ---------- Layers and the Back gesture ----------
   Each sheet or dialog that opens adds a step to the browser history, so the phone's Back gesture closes it instead of
   leaving the studio. Closing it with its own button takes that step away again. */
const layers_ = [];
let popping = false, skipPop = 0, deferred = null;
const push = (name) => { try { history.pushState({ studio: name }, ''); } catch { /* history is not available */ } };
function opened(name, close) {
  if (layers_.some((l) => l.name === name)) return;
  layers_.push({ name, close });
  // While a step back is still on its way (one layer closing as another opens), the new step waits for it.
  if (skipPop) deferred = name; else push(name);
}
function closed(name) {
  const i = layers_.findIndex((l) => l.name === name);
  if (i < 0) return;
  layers_.splice(i, 1);
  if (!popping && history.state?.studio === name) { skipPop++; history.back(); }
}
addEventListener('popstate', () => {
  if (skipPop) { skipPop--; if (!skipPop && deferred) { push(deferred); deferred = null; } return; }
  const l = layers_.pop();
  if (!l) return;
  popping = true;
  try { l.close(); } finally { popping = false; }
});
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Toast: one short line at the foot, with an optional action ---------- */
const toastEl = $('[data-toast]'), toastAct = $('[data-toast-act]');
let toastT = 0;
function hideToast() { toastEl.classList.remove('on'); clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; try { toastEl.hidePopover?.(); } catch { /* not shown */ } }, 220); }
function toast(text, act, fn) {
  clearTimeout(toastT);
  $('[data-toast-text]').textContent = text;
  toastAct.hidden = !act; toastAct.textContent = act || ''; toastAct.onclick = fn ? () => { hideToast(); fn(); } : null;
  toastEl.hidden = false;
  // As a popover the toast shows above an open dialog too; shown again, it goes back on top.
  try { if (toastEl.matches(':popover-open')) toastEl.hidePopover(); toastEl.showPopover(); } catch { /* no popover support: it sits in the page */ }
  requestAnimationFrame(() => toastEl.classList.add('on'));
  toastT = setTimeout(hideToast, act ? 5200 : 3200);
}
toastEl.setAttribute('popover', 'manual');

/* ---------- Dialogs: the guided start, My logos and Get this stitched ----------
   On a phone each one is a sheet that rises from the foot and is dragged down by its handle to close. */
function openDialog(d, name) {
  d.dataset.layer = name;
  if (!d.open) { d.showModal(); opened(name, () => d.close()); }
}
// Closing in code takes its step out of the history at once, so another dialog can open straight after.
function shut(d) { if (d.open) d.close(); closed(d.dataset.layer); }
for (const [d, name] of [[$('[data-startsheet]'), 'start'], [$('[data-mylogos]'), 'mylogos'], [$('[data-stitched]'), 'stitched']]) {
  d.dataset.layer = name;
  d.addEventListener('close', () => closed(name));
  // A tap on the dimmed backdrop closes it.
  d.addEventListener('click', (e) => { if (e.target === d) shut(d); });
  $$('[data-dclose]', d).forEach((b) => b.addEventListener('click', () => shut(d)));
  const grab = $('.dsheet-grab', d);
  if (!grab) continue;
  let y0 = null, t0 = 0;
  grab.addEventListener('pointerdown', (e) => { y0 = e.clientY; t0 = performance.now(); grab.setPointerCapture(e.pointerId); d.style.transition = 'none'; });
  grab.addEventListener('pointermove', (e) => { if (y0 !== null) d.style.translate = `0 ${max(0, e.clientY - y0)}px`; });
  const up = (e) => {
    if (y0 === null) return;
    const dy = e.clientY - y0, fast = dy / max(1, performance.now() - t0) > 0.5; y0 = null;
    d.style.transition = ''; d.style.translate = '';
    if (dy > 80 || (fast && dy > 24)) shut(d);
  };
  grab.addEventListener('pointerup', up); grab.addEventListener('pointercancel', up);
}

/* ---------- My logos: designs kept on this device, up to 24, each with a small picture ---------- */
const MINE = 'rozelle-studio-logos', MAX_MINE = 24;
const myLogos = () => { try { return JSON.parse(localStorage.getItem(MINE) || '[]'); } catch { return []; } };
function storeLogos(all) { try { localStorage.setItem(MINE, JSON.stringify(all)); return true; } catch { return false; } }
function thumbOf(list, back) {
  const S = 220, c = document.createElement('canvas'); c.width = c.height = S;
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, S, S);
  if (back && back.kind !== 'none') { ctx.fillStyle = paintFor(ctx, back, S, S); ctx.fillRect(0, 0, S, S); }
  paintSmall(ctx, S / N, list);
  return c.toDataURL('image/jpeg', 0.84);
}
const titleOf = (list, o) => o?.make?.name || list.filter((e) => e.type === 'text' && e.text.trim()).sort((a, b) => b.size - a.size)[0]?.text.replace(/\s+/g, ' ').trim().slice(0, 40) || (list.some((e) => e.parts || e.type === 'image') ? 'My own logo' : 'Untitled logo');
const conceptKey = (t) => JSON.stringify([t.make || t.name, t.sector || '']);
function addLogo(entry) {
  const all = myLogos();
  if (all.length >= MAX_MINE) { toast(`My logos holds ${MAX_MINE}. Delete one to keep another.`, 'Open', openMyLogos); return false; }
  all.unshift(entry);
  if (!storeLogos(all)) { toast('There is no room left on this device. Delete a saved logo and try again.', 'Open', openMyLogos); return false; }
  return true;
}
function dropLogo(id) {
  const all = myLogos(), i = all.findIndex((x) => x.id === id);
  if (i < 0) return null;
  const [gone] = all.splice(i, 1); storeLogos(all);
  return { gone, i };
}
function saveBoard() {
  if (!els.length) return;
  els.forEach((e) => raster(e, e._rk || K));
  const title = titleOf(els, origin);
  if (addLogo({ id: uid(), at: Date.now(), title, sig: sigOf(), thumb: thumbOf(els, bg), board: snap(), ...bundle(els) })) {
    toast(`Saved “${title}” to My logos`, 'View', openMyLogos); say(`Saved ${title} to My logos.`);
  }
  favSync();
}
async function toggleConcept(t) {
  const key = conceptKey(t), had = myLogos().find((x) => x.key === key);
  if (had) { dropLogo(had.id); toast('Removed from My logos'); favSync(); return false; }
  const parts = (await prepared(t)).map(({ _key, _r, _rk, ...e }) => ({ ...structuredClone(e), id: uid(), rot: e.rot ?? 0 }));
  const o = t.make ? { make: { ...t.make, sector: t.sector || 'business', style: t.style || 'any' }, sig: sigOf(parts) } : null;
  const ok = addLogo({ id: uid(), at: Date.now(), key, title: t.make?.name || t.name, sub: t.name, sig: sigOf(parts), thumb: thumbOf(parts), board: JSON.stringify({ els: parts, bg: { kind: 'none', c: ['#ffffff'] }, origin: o }), ...bundle(parts) });
  if (ok) toast('Kept in My logos', 'View', openMyLogos);
  favSync();
  return ok;
}
// The heart under the board is filled while the design on the board is one of My logos.
const favBtn = $('[data-fav]');
function favSync() {
  const sig = els.length ? sigOf() : null, on = !!sig && myLogos().some((x) => x.sig === sig);
  favBtn.setAttribute('aria-pressed', on); favBtn.setAttribute('aria-label', on ? 'Saved in My logos. Tap to remove it' : 'Save to My logos');
  $('[data-favword]').textContent = on ? 'Saved' : 'Save';
}
favBtn.addEventListener('click', () => {
  const sig = sigOf(), had = myLogos().find((x) => x.sig === sig);
  if (had) { const r = dropLogo(had.id); favSync(); toast('Removed from My logos', 'Undo', () => { const all = myLogos(); all.splice(r.i, 0, r.gone); storeLogos(all); favSync(); }); return; }
  saveBoard();
  if (!calm()) { favBtn.classList.remove('pop'); void favBtn.offsetWidth; favBtn.classList.add('pop'); }
});
$$('[data-save]').forEach((b) => b.addEventListener('click', () => { if (phone.matches) openSheet(null); saveBoard(); }));
const myD = $('[data-mylogos]'), myGrid = $('[data-mygrid]');
const when = (t) => { const d = new Date(t), now = new Date(), day = 864e5, a = new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate()); return a <= 0 ? `Today, ${d.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })}` : a <= day ? 'Yesterday' : d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' }); };
function renderMy() {
  const all = myLogos();
  $('[data-mynote]').textContent = all.length ? `${all.length} of ${MAX_MINE}` : '';
  $('[data-myempty]').hidden = !!all.length;
  myGrid.replaceChildren(...all.map((x) => {
    const li = document.createElement('div'); li.className = 'mycard';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mypick';
    const img = document.createElement('img'); img.src = x.thumb; img.alt = ''; img.width = img.height = 220; img.decoding = 'async';
    const cap = document.createElement('span'), t = document.createElement('b'), w = document.createElement('small');
    t.textContent = x.title; w.textContent = when(x.at); cap.append(t, w); b.append(img, cap);
    b.setAttribute('aria-label', `Open ${x.title}, saved ${w.textContent}`);
    b.addEventListener('click', () => openLogo(x));
    const del = document.createElement('button'); del.type = 'button'; del.className = 'mydel'; del.setAttribute('aria-label', `Delete ${x.title}`);
    del.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10"/></svg>';
    del.addEventListener('click', () => {
      const r = dropLogo(x.id); if (!r) return;
      renderMy(); favSync();
      toast(`Deleted “${x.title}”`, 'Undo', () => { const now = myLogos(); now.splice(r.i, 0, r.gone); storeLogos(now); renderMy(); favSync(); });
    });
    li.append(b, del); return li;
  }));
}
function openMyLogos() { renderMy(); openDialog(myD, 'mylogos'); }
$$('[data-mylogos-open]').forEach((b) => b.addEventListener('click', () => { if (phone.matches) openSheet(null); openMyLogos(); }));
async function openLogo(x) {
  shut(myD); shut(startD);
  try {
    await unbundle(x);
    const b = JSON.parse(x.board);
    await Promise.all(b.els.filter((e) => e.type === 'text').map((e) => useFont(e.font, e.weight)));
    loading++; // a design still on its way must not land on top of this one
    if (els.length) { past.push(last); if (past.length > 80) past.shift(); future = []; }
    sel = null; restore(x.board); show('design');
    say(`${x.title} is on the board. Undo to go back.`);
  } catch { toast('That logo could not be opened.'); }
}

/* ---------- Variations: Layout, Colours, Fonts, or all three ---------- */
const fresh = () => !!origin && origin.sig === sigOf();
// What a design is made from, read off the board when it was made by hand or changed since: the largest words are the name.
function briefFromBoard() {
  const o = origin?.make, words = els.filter((e) => e.type === 'text' && !e.hidden && e.text.trim()).sort((a, b) => b.size - a.size);
  if (!words.length) return null;
  const long = words.filter((e) => e.text.trim().length > 3), pickName = (long[0] || words[0]).text.replace(/\s+/g, ' ').trim();
  const pickTag = (long[1] && long[1] !== long[0] ? long[1].text.replace(/\s+/g, ' ').trim() : '');
  const tidy = (t, was) => (was && t.toLowerCase() === was.toLowerCase() ? was : t === t.toUpperCase() && /\p{L}{2}/u.test(t) ? t.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : t);
  const ic = els.find((e) => e.type === 'icon' && String(e.name || '').includes(':') && !e.keep && !e.hidden)?.name;
  const sector = o?.sector || brief?.sector || 'business', S = SECTORS.find((x) => x.key === sector) || SECTORS[0];
  // The palette nearest the colour of the name, and the pair whose name face is the name's font, when there is one.
  const ink = words[0].fill?.c?.[0] || '#1d2a4d', rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const near = PALETTES.map(([, C], i) => [rgb(C[0]).reduce((a, v, j) => a + (v - rgb(ink)[j]) ** 2, 0), i]).sort((a, b) => a[0] - b[0])[0][1];
  const pair = o?.pair || Object.keys(PAIRS).find((k) => PAIRS[k].h.font === words[0].font) || S.pairs[0];
  return { name: tidy(pickName, o?.name), tag: tidy(pickTag, o?.tag), icon: ic, layout: o?.layout, pair, palette: o?.palette ?? near, sector, style: o?.style || 'any' };
}
const salt = Math.floor(Math.random() * 997);
let palAt = null, pairAt = null;
const VARY_SAY = { layout: 'New layout', colours: 'New colours', fonts: 'New fonts', all: 'A surprise' };
async function vary(what) {
  if (!els.length) return;
  const btns = $$(`[data-vary-k="${what}"]`), own = els.some((e) => e.type === 'image' || e.parts);
  if (btns.some((b) => b.getAttribute('aria-busy') === 'true')) return;
  btns.forEach((b) => b.setAttribute('aria-busy', 'true'));
  try {
    // A design made in the studio and not changed since is made again with one part changed, so everything still fits.
    if (fresh() || ((what === 'layout' || what === 'all') && !own)) {
      const base = fresh() ? origin.make : briefFromBoard();
      if (!base) { toast('Add a name to the board first, then try a new layout.'); return; }
      const m = variant(base, what, salt), t = { ...design(m), sector: m.sector, style: m.style };
      const L = t.name.split(',')[0];
      await loadTemplate(t, false, `${VARY_SAY[what]}: ${t.name}. Undo to go back.`);
      toast(`${VARY_SAY[what]}: ${what === 'colours' ? PALETTES[m.palette][0].toLowerCase() : what === 'fonts' ? `${PAIRS[m.pair].name.toLowerCase()} fonts` : L.toLowerCase()}`, 'Undo', undo);
      return;
    }
    if (what === 'layout') { toast('New layouts work on designs made in the studio. For your own logo, try Colours.'); return; }
    // Otherwise the design keeps its layout and changes in place: the next palette, the next font pair, or both.
    const sector = origin?.make?.sector || brief?.sector || 'business', style = origin?.make?.style || 'any', words = els.some((e) => e.type === 'text' && !e.hidden);
    if (what === 'fonts' && !words) { toast('There are no words on the board to restyle.'); return; }
    const p0 = past.length;
    let said = '';
    if (what === 'colours' || what === 'all') {
      palAt = variant({ sector, style, palette: palAt ?? origin?.make?.palette ?? -1 }, 'colours', salt).palette;
      const [name, C] = PALETTES[palAt]; recolour(C, name); said = `New colours: ${name.toLowerCase()}`;
    }
    const p1 = past.length;
    if ((what === 'fonts' || what === 'all') && words) {
      pairAt = variant({ sector, style, pair: pairAt ?? origin?.make?.pair }, 'fonts', salt).pair;
      const p = PAIRS[pairAt];
      await addPair(p, '', '', true);
      if (what === 'all' && p1 > p0 && past.length > p1) past.splice(p1, 1); // colours and fonts together are one step to undo
      said = what === 'all' ? `A surprise: ${p.name.toLowerCase()} fonts${said ? ` in ${said.slice(13)}` : ''}` : `New fonts: ${p.name.toLowerCase()}`;
    }
    if (said) toast(said, 'Undo', undo);
  } finally { btns.forEach((b) => b.removeAttribute('aria-busy')); }
}
$$('[data-vary-k]').forEach((b) => b.addEventListener('click', () => { if (b.closest('.mlist') && phone.matches) openSheet(null); vary(b.dataset.varyK); }));

/* ---------- The start screen: three ways in, then the name, then one gallery of designs ----------
   Every way into the studio goes through here: the first visit, an empty board, Templates, and New design. */
const startD = $('[data-startsheet]'), sSteps = $$('[data-sstep]', startD), nameForm = $('[data-sstep=name]', startD);
const concepts = $('[data-concepts]'), sBody = $('.start-body', startD), gName = $('[data-galname]', startD);
const CRUMB = { home: '', name: 'Your name', gallery: 'Pick a look' };
let sBrief = null, sSeed = 0, sAt = 'home', sTrail = [], galAt = 'All';
function showStep(n, dir = 'fwd') {
  sAt = n; startD.dataset.at = n;
  sSteps.forEach((x) => { const on = x.dataset.sstep === n; x.hidden = !on; x.classList.remove('in-fwd', 'in-back'); if (on && !calm()) { void x.offsetWidth; x.classList.add(`in-${dir}`); } });
  $('[data-sback]', startD).hidden = !sTrail.length;
  $('[data-scrumb]', startD).textContent = CRUMB[n];
  sBody.scrollTop = 0;
}
// On a computer the name field is ready to type in; on a phone the keyboard waits for a tap, so the screen is seen whole first.
function focusStep(n) {
  if (n === 'name' && !matchMedia('(pointer: coarse)').matches) nameForm.elements.name.focus();
  else $(n === 'home' ? '#start-h' : n === 'name' ? '#name-h' : '#gal-h', startD).focus({ preventScroll: true });
}
function go(n) { if (n !== sAt) sTrail.push(sAt); showStep(n, 'fwd'); focusStep(n); }
function openStart(step = 'home', filter) {
  const f = nameForm.elements;
  if (!f.name.value && mine) { f.name.value = mine.name; f.tag.value = mine.tag; }
  // A design on the board, or saved ones, can be picked up again from the first screen.
  const saved = myLogos().length, board_ = $('[data-from=board]', startD);
  $('[data-from=saved]', startD).hidden = !saved;
  $('[data-resume-n]', startD).textContent = `${saved} saved on this device`;
  board_.hidden = !els.length;
  if (els.length) { els.forEach((e) => raster(e, e._rk || K)); $('[data-resume-pic]', startD).src = thumbOf(els, bg); }
  $('[data-resume]', startD).hidden = !saved && !els.length;
  $('[data-serr]', startD).hidden = true;
  if (step === 'gallery') gallery(filter);
  sTrail = [];
  if (!startD.open) openDialog(startD, 'start');
  showStep(step); focusStep(step);
}
function conceptCard(t) {
  const wrap = document.createElement('div'); wrap.className = 'concept';
  const b = card(t, 'idea', pickConcept);
  const h = document.createElement('button'); h.type = 'button'; h.className = 'heart';
  h.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16.5s-6.5-3.9-6.5-8.6A3.6 3.6 0 0 1 10 5.6a3.6 3.6 0 0 1 6.5 2.3c0 4.7-6.5 8.6-6.5 8.6z"/></svg>';
  const sync = () => { const on = myLogos().some((x) => x.key === conceptKey(t)); h.setAttribute('aria-pressed', on); h.setAttribute('aria-label', on ? `Remove ${t.name} from My logos` : `Keep ${t.name} in My logos`); };
  h.addEventListener('click', async () => { h.disabled = true; await toggleConcept(t); h.disabled = false; sync(); if (!calm()) { h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); } });
  sync(); wrap.append(b, h); return wrap;
}
// The designs to show: ideas made for the name, or the templates of one kind, each with the name on it.
function galleryList() {
  if (galAt === 'ideas') return ideas(sBrief, sSeed).map((t) => ({ ...t, sector: sBrief.sector, style: sBrief.style }));
  const sector = sBrief?.sector && sBrief.sector !== 'business' ? sBrief.sector : '';
  let list = ALL_TEMPLATES.filter((t) => galAt === 'All' || t.group === galAt);
  if (sector) list = [...list].sort((a, b) => (b.sector === sector) - (a.sector === sector)); // the visitor's kind of business first
  return list.map(personal);
}
function renderGallery(more = false) {
  if (!more) sSeed = 0;
  const cards = galleryList().map(conceptCard);
  if (more) concepts.append(...cards); else concepts.replaceChildren(...cards);
  const n = concepts.children.length, kind = galAt === 'ideas' ? 'logos' : galAt === 'All' ? 'designs' : galAt.toLowerCase();
  $('[data-smore-wrap]', startD).hidden = galAt !== 'ideas';
  $('[data-sfor]', startD).textContent = galAt === 'ideas' ? `Logos for ${sBrief.name}` : 'Templates';
  $('[data-gcount]', startD).textContent = `${n} ${kind}${mine && galAt !== 'ideas' ? ', each with your name' : ''}`;
  return cards;
}
function gallery(filter) {
  if (filter) galAt = filter;
  if (galAt === 'ideas' && !sBrief) galAt = 'All';
  $('[data-forme]', startD).hidden = !sBrief;
  const r = $(`[name=gal][value="${galAt}"]`, startD); if (r) r.checked = true;
  if (document.activeElement !== gName) gName.value = mine?.name || '';
  renderGallery();
}
$$('[name=gal]', startD).forEach((r) => r.addEventListener('change', () => { galAt = r.value; renderGallery(); sBody.scrollTo({ top: 0 }); }));
// A name typed over the gallery goes on every card at once, and brings a set of logos made for it.
gName.addEventListener('input', () => {
  clearTimeout(gName._t);
  gName._t = setTimeout(() => {
    const name = gName.value.trim();
    if ((mine?.name || '') === name) return;
    const f = nameForm.elements; f.name.value = name;
    mine = name ? { name, tag: f.tag.value.trim() } : null;
    sBrief = name ? { ...(sBrief || { tag: mine.tag, sector: f.ssector.value || 'business', style: f.sstyle.value }), name } : null;
    brief = sBrief;
    syncWords();
    gallery();
  }, 380);
});
gName.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); gName.blur(); } });
async function pickConcept(t) {
  shut(startD);
  if (phone.matches) openSheet(null);
  show('design');
  await loadTemplate(t, false, `${t.name} is on the board. Change anything, or undo to go back.`);
  toast(phone.matches ? 'Tap a part to change it, or use the tools below' : 'Try Layout, Colours or Fonts under the board for more');
}
nameForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = nameForm.elements, name = f.name.value.trim();
  if (!name) { $('[data-serr]', startD).hidden = false; f.name.focus(); if (!calm()) { f.name.parentElement.classList.remove('shake'); void f.name.offsetWidth; f.name.parentElement.classList.add('shake'); } return; }
  $('[data-serr]', startD).hidden = true;
  sBrief = { name, tag: f.tag.value.trim(), sector: f.ssector.value || 'business', style: f.sstyle.value };
  brief = sBrief; mine = { name, tag: sBrief.tag };
  const pick = $('[data-sector-icons]'); if (!pick.value && f.ssector.value) pick.value = f.ssector.value;
  f.name.blur(); f.tag.blur();
  syncWords();
  gallery('ideas'); go('gallery');
  say(`Twelve logos for ${name}. Pick one to put it on the board.`);
});
nameForm.elements.name.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); nameForm.elements.tag.focus(); } });
$('[data-smore]', startD).addEventListener('click', () => {
  sSeed++;
  const cards = renderGallery(true);
  cards[0]?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
  say(`Twelve more logos for ${sBrief.name}.`);
});
$('[data-sback]', startD).addEventListener('click', () => { const n = sTrail.pop(); if (n) { showStep(n, 'back'); focusStep(n); } });
$('[data-sskip]', startD).addEventListener('click', () => shut(startD));
startD.addEventListener('close', () => { if (!els.length) $('[data-empty] button')?.focus({ preventScroll: true }); });

/* The three ways to start, on the start screen and on an empty board. */
function startFrom(k) {
  if (k === 'name') { if (startD.open) go('name'); else openStart('name'); return; }
  if (k === 'template') { const f = sBrief ? 'ideas' : 'All'; if (startD.open) { gallery(f); go('gallery'); } else openStart('gallery', f); return; }
  shut(startD);
  if (k === 'file') { $('#up-file').click(); return; }
  if (k === 'saved') openMyLogos();
}
$$('[data-from]').forEach((b) => b.addEventListener('click', () => startFrom(b.dataset.from)));
$$('[data-go=home]').forEach((b) => b.addEventListener('click', () => openStart('home')));

/* ---------- Share, and Get this stitched ---------- */
const stD = $('[data-stitched]');
let stitchedT = 0;
// After a download or a share: the way to get the logo embroidered, with the quote form first.
function stitchedSoon(done) {
  clearTimeout(stitchedT);
  stitchedT = setTimeout(() => { const d = $('[data-stitched-done]'); d.textContent = done; d.hidden = !done; openDialog(stD, 'stitched'); }, 650);
}
$('[data-askwa]').addEventListener('click', () => { clearTimeout(stitchedT); $('[data-stitched-done]').hidden = true; openDialog(stD, 'stitched'); });
$('[data-squote]').addEventListener('click', (e) => toQuote(e.currentTarget));
const shareFile = async () => {
  const c = await exportDesign({ size: 1600, solid: true });
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
  return { v: version, c, file: new File([blob], 'my-logo.png', { type: 'image/png' }) };
};
let shareReady = null;
// The picture is made when the menu opens, so Share can hand it over at once: some phones only share straight after a tap.
menu.addEventListener('toggle', (e) => { if (e.newState === 'open' && els.length && navigator.canShare && shareReady?.v !== version) shareReady = shareFile().catch(() => null); });
const canShareFiles = () => { try { return !!navigator.canShare?.({ files: [new File([''], 'x.png', { type: 'image/png' })] }); } catch { return false; } };
if (!canShareFiles()) { const sm = $('[data-share] small'); if (sm) sm.textContent = 'Saves the logo, ready to send'; }
$('[data-share]').addEventListener('click', async () => {
  if (!els.length) return;
  let ready_ = await shareReady;
  if (!ready_ || ready_.v !== version) ready_ = await shareFile();
  shareReady = null;
  if (navigator.canShare?.({ files: [ready_.file] })) {
    try {
      await navigator.share({ files: [ready_.file], title: 'My logo', text: 'A logo I designed in the Rozelle Embroidery studio' });
      stitchedSoon('Shared'); return;
    } catch (err) { if (err?.name === 'AbortError') return; }
  }
  await save(ready_.c, 'rozelle-logo.png', 'image/png');
  say('Your logo was downloaded as a PNG.'); stitchedSoon('Downloaded as a PNG');
});

/* ---------- Start ---------- */
// The board and the garment follow the size of their own boxes: the window, the phone turning, or a panel opening.
const sized = new ResizeObserver(() => { if (!$('#tab-design').hidden) { fit(); boardRoom(); } else mockFit(); });
sized.observe(stage); sized.observe(mstage);
fit(); layers(); panel(); tools(); places(); listTpl(); syncWords();
ready().then(() => { places(); if (!$("#tab-try").hidden) queueMock(); });
/* "Open in the studio" on the samples below the studio: the sample's template goes on the board, and the page moves up to it. */
document.querySelectorAll('[data-start]').forEach((b) => b.addEventListener('click', async () => {
  const t = TEMPLATES.find((x) => x.name === b.dataset.start);
  if (!t) return;
  show('design');
  root.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  await loadTemplate(t);
}));
/* Opening the studio: a template named in the address (?start=Club badge), else the design kept from last time, else the first
   template. ?open=upload (or any tool) opens that tool, and #try opens Try it on. */
const q = new URLSearchParams(location.search), start = q.get('start');
const firstTemplate = () => loadTemplate(TEMPLATES.find((t) => t.name === start) || TEMPLATES[0], true).then(() => { if (els.length && version === 1) { past = []; future = []; last = snap(); tools(); } });
// While the design from last time, or the one named in the address, is on its way, the empty board's choices stay hidden.
// A slow network never leaves the board without its choices for long.
root.classList.add('booting');
const unboot = setTimeout(() => root.classList.remove('booting'), 9000);
(start ? firstTemplate() : resume().then((ok) => { if (ok) say('Your last design is back. Clear starts a new one.'); else if (!q.get('open') && location.hash !== '#try') openStart('home'); syncWords(); }))
  .finally(() => { clearTimeout(unboot); root.classList.remove('booting'); })
  .then(() => { if (location.hash === '#try') show('try'); });
const OPEN = q.get('open');
if (OPEN === 'text' || OPEN === 'name') openStart('name'); else if (OPEN === 'templates') openStart('gallery', 'All'); else if (OPEN && $(`[data-drawer="${OPEN}"]`)) tool(OPEN);
