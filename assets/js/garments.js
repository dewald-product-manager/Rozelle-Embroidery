/* Garments for "Try it on" (design studio) and "Place your logo" (quote page).
   When tools/tryon.py has made a photo of a garment, the photo is recoloured to the chosen fabric here.
   Otherwise the drawn garment from studio-parts.js is used. Both give the same three things on a 1000 by 1000 board:
   base (the cloth), shade (folds that also fall over the stitching) and spec (name, units per cm, logo places). */
import { GARMENTS, garmentSvg } from './studio-parts.js';
import { loadImage } from './stitch.js';

const N = 1000;
let M = {}, ready_;
export const ready = () => (ready_ ??= fetch('/Rozelle-Embroidery/assets/img/try/try.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((m) => { M = m || {}; return M; }));

/** Name, perCm and places for a garment; photo places win once the manifest is in. */
export const spec = (key) => {
  const g = GARMENTS[key], p = M[key];
  return p ? { ...g, perCm: p.perCm, places: p.places, photo: true } : { ...g, photo: false };
};

const rgbOf = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
// The grey of each photo, read once. The 2000 board (-hd) is kept for the last two garments only: it is 16 MB of pixels.
const grey = new Map(), greyHd = new Map();
function photoPixels(key, hd = false) {
  const cache = hd ? greyHd : grey;
  if (!cache.has(key)) {
    cache.set(key, loadImage(`/Rozelle-Embroidery/assets/img/try/${key}${hd ? '-hd' : ''}.webp?v=${hd ? M[key].hd : M[key].v}`).then((img) => {
      const S = img.naturalWidth || N, c = document.createElement('canvas'); c.width = c.height = S;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, S, S);
      return x.getImageData(0, 0, S, S);
    }));
    if (hd && greyHd.size > 2) greyHd.delete(greyHd.keys().next().value);
  }
  return cache.get(key);
}
/** Whether the board point x, y (0 to 1000) lies on the garment's cloth. Drawn garments always answer yes. */
export async function onCloth(key, x, y) {
  await ready();
  if (!M[key]) return true;
  try {
    const px = await photoPixels(key), i = (Math.round(Math.min(N - 1, Math.max(0, y))) * N + Math.round(Math.min(N - 1, Math.max(0, x)))) * 4;
    return px.data[i + 3] > 128;
  } catch { return true; }
}
/** Whether a large photo exists for a garment, and whether it is ready to draw now without waiting. */
export const hasHd = (key) => !!M[key]?.hd;
export const isReady = (key, hex, hd = false) => done.has(`${key}|${hex}|${hd && hasHd(key) ? 'hd' : 'sd'}`);

/* The photo's grey, relative to its middle grey, says how much light falls on each point.
   The cloth takes most of that shading; the rest is kept for a layer that also falls over the stitches,
   so a logo bends into the same folds as the shirt. Dark fabrics get a little extra sheen, or their folds vanish. */
function tint(src, mid, hex) {
  const [R, G, B] = rgbOf(hex), dark = (0.299 * R + 0.587 * G + 0.114 * B) < 70, W = src.width, H = src.height;
  const base = new ImageData(W, H), shade = new ImageData(W, H), s0 = src.data, b = base.data, d = shade.data;
  for (let i = 0; i < s0.length; i += 4) {
    const a = s0[i + 3]; if (!a) continue;
    const s = s0[i] / mid, f = s < 1 ? 1 - 0.68 * (1 - s) : 1, lift = s > 1 ? Math.min(1, (s - 1) * 1.4) * 0.42 : 0, sheen = dark ? (s - 1) * 34 : 0;
    const r = R * f, g = G * f, bl = B * f;
    b[i] = r + (255 - r) * lift + sheen; b[i + 1] = g + (255 - g) * lift + sheen; b[i + 2] = bl + (255 - bl) * lift + sheen;
    b[i + 3] = a;
    if (s < 1) { d[i + 3] = a * Math.min(1, 0.34 * (1 - s)); }
    else { d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = a * 0.22 * Math.min(1, (s - 1) * 1.4); }
  }
  const out = (data) => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(data, 0, 0); return c; };
  return { base: out(base), shade: out(shade) };
}

const made = new Map(), done = new Set();
/** { base, shade, photo } for a garment in a fabric colour. base and shade draw at any size over the 1000 board.
    hd asks for the 2000 board, for large screens, the close-up and downloads; it falls back to the 1000 one. */
export async function layers(key, hex, hd = false) {
  await ready();
  const big = hd && hasHd(key), id = `${key}|${hex}|${big ? 'hd' : 'sd'}`;
  if (!made.has(id)) {
    made.set(id, (async () => {
      if (M[key]) {
        try { const l = { ...tint(await photoPixels(key, big), M[key].mid || 180, hex), photo: true }; done.add(id); return l; } catch { /* fall back to the drawing */ }
      }
      const svg = (part) => loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(garmentSvg(key, hex, part))}`);
      const [base, shade] = await Promise.all([svg('base'), svg('shade')]);
      done.add(id);
      return { base, shade, photo: false };
    })());
    // Large boards are 32 MB each once tinted, so only a few are kept; small ones are cheap.
    const keys = [...made.keys()], bigs = keys.filter((k) => k.endsWith('|hd'));
    if (bigs.length > 3) { made.delete(bigs[0]); done.delete(bigs[0]); }
    if (keys.length - bigs.length > 40) { const old = keys.find((k) => !k.endsWith('|hd')); made.delete(old); done.delete(old); }
  }
  return made.get(id);
}

/** Only the broad folds of a garment's shading, without its weave: the shading shrunk a long way and blown back up.
    Thread lies on top of the weave, so stitches take these folds and not the knit or twill. */
const foldsMade = new WeakMap();
export function folds(shade) {
  if (!foldsMade.has(shade)) {
    const tiny = document.createElement('canvas'); tiny.width = tiny.height = 80;
    const t = tiny.getContext('2d'); t.imageSmoothingQuality = 'high'; t.drawImage(shade, 0, 0, 80, 80);
    const c = document.createElement('canvas'); c.width = c.height = N;
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(tiny, 0, 0, N, N);
    foldsMade.set(shade, c);
  }
  return foldsMade.get(shade);
}

/** Lay stitches on a garment: draw(sc) puts them on a clear layer the size of the garment picture, which then takes
    the garment's folds (not its weave) and is set down whole, so the thread reads solid and bends with the cloth. */
export function sew(ctx, shade, size, draw) {
  const l = document.createElement('canvas'); l.width = l.height = size;
  const sc = l.getContext('2d'); draw(sc);
  sc.save(); sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalCompositeOperation = 'source-atop'; sc.globalAlpha = 0.45; sc.drawImage(folds(shade), 0, 0, size, size); sc.restore();
  ctx.drawImage(l, 0, 0);
}

/** A small picture of the garment in a colour, for buttons and lists. A photographed garment is recoloured from its
    small copy (tools/tryon.py makes it), so a page of cards does not download every full-size photo. */
export async function thumb(key, hex, size = 320) {
  await ready();
  if (M[key]) {
    try {
      const img = await loadImage(`/Rozelle-Embroidery/assets/img/try/${key}-thumb.webp?v=${M[key].v}`), w = img.naturalWidth || img.width;
      const p = document.createElement('canvas'); p.width = p.height = w;
      const px = p.getContext('2d', { willReadFrequently: true }); px.drawImage(img, 0, 0);
      const { base, shade } = tint(px.getImageData(0, 0, w, w), M[key].mid || 180, hex);
      const c = document.createElement('canvas'); c.width = c.height = size;
      const x = c.getContext('2d'); x.drawImage(base, 0, 0, size, size); x.globalAlpha = 0.9; x.drawImage(shade, 0, 0, size, size);
      return await encode(c);
    } catch { /* fall back to the full photo below */ }
  }
  const { base, shade } = await layers(key, hex), c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); x.drawImage(base, 0, 0, size, size); x.globalAlpha = 0.9; x.drawImage(shade, 0, 0, size, size);
  return encode(c);
}
// toBlob encodes off the main thread, where toDataURL blocks it.
const encode = (c) => new Promise((ok) => c.toBlob((b) => ok(b ? URL.createObjectURL(b) : c.toDataURL('image/webp', 0.86)), 'image/webp', 0.86));
