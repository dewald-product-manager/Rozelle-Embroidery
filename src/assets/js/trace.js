/* Tracer: turns a flat logo picture (PNG, JPG) into vector shapes, one shape per thread colour.
   Works in the browser: reduce to a few colours, tidy stray pixels, follow the outline of each colour,
   then smooth the steps into curves while keeping sharp corners sharp. */
import { quantise } from './stitch.js';

const SIZE = 900;      // working size of the longest side, in pixels
const MIN_AREA = 9;    // loops smaller than this (square pixels) are specks, not artwork

const hex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

/* Where a colour meets another, the picture has pixels blended between the two. Such a pixel sits on the line between
   two thread colours, so it belongs to whichever end it is nearer, never to a third colour that happens to be close. */
function blendOf(px, a, b) {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2 || 1;
  const t = ((px[0] - a[0]) * ab[0] + (px[1] - a[1]) * ab[1] + (px[2] - a[2]) * ab[2]) / L2;
  if (t <= 0.05 || t >= 0.95) return null;
  return { t, q: (a[0] + ab[0] * t - px[0]) ** 2 + (a[1] + ab[1] * t - px[1]) ** 2 + (a[2] + ab[2] * t - px[2]) ** 2 };
}
/** Give each pixel a thread colour, or -1 where the picture is clear. */
function label(d, n, palette, bg) {
  // The background that was cleared joins in as one more colour, so pixels blended into it are cleared too.
  if (bg) palette = [...palette, bg];
  const L = new Int8Array(n), P = palette.length, px = [0, 0, 0], clear = bg ? P - 1 : -2;
  for (let i = 0; i < n; i++) {
    if (d[i * 4 + 3] < 128) { L[i] = -1; continue; }
    px[0] = d[i * 4]; px[1] = d[i * 4 + 1]; px[2] = d[i * 4 + 2];
    let best = 0, m = Infinity;
    for (let k = 0; k < P; k++) { const p = palette[k], q = (p[0] - px[0]) ** 2 + (p[1] - px[1]) ** 2 + (p[2] - px[2]) ** 2; if (q < m) { m = q; best = k; } }
    if (m > 400) {
      for (let a = 0; a < P; a++) for (let b = a + 1; b < P; b++) {
        const r = blendOf(px, palette[a], palette[b]);
        if (r && r.q < m * 0.35) { m = r.q; best = r.t < 0.5 ? a : b; }
      }
    }
    L[i] = best === clear ? -1 : best;
  }
  return L;
}
/** A small colour that is only a blend of two others is an edge effect, not a thread. */
function dropBlends(palette, d, n) {
  const share = palette.map(() => 0);
  for (let i = 0; i < n; i += 3) {
    if (d[i * 4 + 3] < 128) continue;
    let best = 0, m = Infinity;
    palette.forEach((p, k) => { const q = (p[0] - d[i * 4]) ** 2 + (p[1] - d[i * 4 + 1]) ** 2 + (p[2] - d[i * 4 + 2]) ** 2; if (q < m) { m = q; best = k; } });
    share[best]++;
  }
  const total = share.reduce((a, b) => a + b, 0) || 1;
  return palette.filter((c, k) => share[k] / total > 0.04 || !palette.some((a, i) => palette.some((b, j) => i < j && i !== k && j !== k && (blendOf(c, a, b)?.q ?? Infinity) < 500)));
}

/** Blended pixels along an edge often land on a third colour. A pixel with few neighbours like it takes the most common one around it. */
function tidy(L, w, h, passes = 2) {
  const count = new Int32Array(9);
  for (let pass = 0; pass < passes; pass++) {
    const out = L.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, own = L[i];
      let same = 0;
      count.fill(0);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const v = L[i + dy * w + dx]; count[v + 1]++; if (v === own) same++; }
      if (same > 2) continue;
      let best = own + 1;
      for (let k = 0; k < 9; k++) if (count[k] > count[best]) best = k;
      out[i] = best - 1;
    }
    L.set(out);
  }
}

function dilate(m, w, h) {
  const out = m.slice();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (m[y * w + x]) continue;
    for (let dy = -1; dy <= 1 && !out[y * w + x]; dy++) for (let dx = -1; dx <= 1; dx++) {
      const yy = y + dy, xx = x + dx;
      if (yy >= 0 && yy < h && xx >= 0 && xx < w && m[yy * w + xx]) { out[y * w + x] = 1; break; }
    }
  }
  return out;
}

/** Follow the boundary of a mask: every pixel side between inside and outside, joined into closed loops. */
function loops(m, w, h) {
  const CW = w + 1, from = [], to = [], out1 = new Int32Array(CW * (h + 1)).fill(-1), out2 = out1.slice();
  const edge = (a, b) => { const e = from.length; from.push(a); to.push(b); if (out1[a] < 0) out1[a] = e; else out2[a] = e; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!m[y * w + x]) continue;
    const c = y * CW + x;
    if (y === 0 || !m[(y - 1) * w + x]) edge(c, c + 1);
    if (x === w - 1 || !m[y * w + x + 1]) edge(c + 1, c + CW + 1);
    if (y === h - 1 || !m[(y + 1) * w + x]) edge(c + CW + 1, c + CW);
    if (x === 0 || !m[y * w + x - 1]) edge(c + CW, c);
  }
  const used = new Uint8Array(from.length), all = [];
  for (let s = 0; s < from.length; s++) {
    if (used[s]) continue;
    const pts = [];
    let e = s;
    while (e >= 0 && !used[e]) {
      used[e] = 1;
      const a = from[e], b = to[e];
      // The middle of each pixel side: this takes the stair steps out of slopes and curves.
      pts.push([((a % CW) + (b % CW)) / 2, (Math.floor(a / CW) + Math.floor(b / CW)) / 2]);
      e = !used[out1[b]] ? out1[b] : out2[b] >= 0 && !used[out2[b]] ? out2[b] : -1;
    }
    if (pts.length > 3) all.push(pts);
  }
  return all;
}

const area = (p) => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return s / 2; };

/** Fewer points along nearly straight runs (Ramer, Douglas and Peucker), done on a closed loop. */
function simplify(p, eps) {
  const n = p.length;
  let far = 0, fd = -1;
  for (let i = 1; i < n; i++) { const d = (p[i][0] - p[0][0]) ** 2 + (p[i][1] - p[0][1]) ** 2; if (d > fd) { fd = d; far = i; } }
  const keep = new Uint8Array(n); keep[0] = keep[far] = 1;
  const stack = [[0, far], [far, n]];
  while (stack.length) {
    const [a, b] = stack.pop(), A = p[a], B = p[b % n], dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy) || 1;
    let best = -1, bd = eps;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * (p[i][0] - A[0]) - dx * (p[i][1] - A[1])) / len; if (d > bd) { bd = d; best = i; } }
    if (best > 0) { keep[best] = 1; stack.push([a, best], [best, b]); }
  }
  return p.filter((_, i) => keep[i]);
}

const f1 = (v) => Math.round(v * 10) / 10;
/** Smooth the outline. A gentle bend is rounded over a long stretch, so a curve flows; a tighter one over a short stretch,
    so straight runs stay straight and facets stay crisp. The rounding never strays more than about a pixel from the outline.
    A sharp turn stays a hard corner. */
const SAG = 5;
function pathOf(p) {
  const n = p.length, at = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const len = p.map((v, i) => Math.hypot(p[(i + 1) % n][0] - v[0], p[(i + 1) % n][1] - v[1]) || 1);
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], li = len[(i - 1 + n) % n], lo = len[i];
    const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]];
    const cosT = (u[0] * v[0] + u[1] * v[1]) / (li * lo), sharp = cosT < 0.3; // turns by more than about 72 degrees
    const reach = SAG / Math.max(0.05, Math.acos(Math.max(-1, Math.min(1, cosT))));
    const pin = at(b, a, Math.min(0.5, reach / li)), pout = at(b, c, Math.min(0.5, reach / lo));
    d += `${i ? 'L' : 'M'}${f1(pin[0])} ${f1(pin[1])}`;
    d += sharp ? `L${f1(b[0])} ${f1(b[1])}L${f1(pout[0])} ${f1(pout[1])}` : `Q${f1(b[0])} ${f1(b[1])} ${f1(pout[0])} ${f1(pout[1])}`;
  }
  return `${d}Z`;
}

/**
 * Trace a picture (canvas or image) of a logo.
 * Returns { w, h, parts: [{ c: '#rrggbb', d: 'svg path', box: {x, y, w, h} }] } with parts ordered back to front, or null.
 */
export function trace(art, { colours: most = 6, bg } = {}) {
  const iw = art.naturalWidth || art.width, ih = art.naturalHeight || art.height;
  if (!iw || !ih) return null;
  const k = Math.min(1.6, SIZE / Math.max(iw, ih)), w = Math.max(1, Math.round(iw * k)), h = Math.max(1, Math.round(ih * k));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(art, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data, n = w * h;
  const palette = dropBlends(quantise(d, n, most, 0.003), d, n);
  if (!palette.length) return null;
  bg ??= art.dataset?.bg?.split(',').map(Number);
  const L = label(d, n, palette, bg);
  tidy(L, w, h);

  // Back to front: the colour covering most of the logo first. Each colour reaches 2 px under the ones in front of it,
  // so no hairline of background shows between neighbouring colours.
  const areaOf = palette.map((_, j) => { let s = 0; for (let i = 0; i < n; i++) if (L[i] === j) s++; return s; });
  const order = palette.map((_, j) => j).filter((j) => areaOf[j] > n * 0.0004).sort((a, b) => areaOf[b] - areaOf[a]);
  const rank = new Int8Array(palette.length).fill(-1); order.forEach((j, r) => { rank[j] = r; });
  const parts = [];
  order.forEach((j, r) => {
    let m = new Uint8Array(n);
    for (let i = 0; i < n; i++) if (L[i] === j) m[i] = 1;
    const grown = dilate(dilate(m, w, h), w, h);
    for (let i = 0; i < n; i++) if (grown[i] && !m[i] && L[i] >= 0 && rank[L[i]] > r) m[i] = 1;
    const shapes = loops(m, w, h).map((p) => simplify(p, 1.3)).filter((p) => p.length > 2 && Math.abs(area(p)) >= MIN_AREA);
    if (!shapes.length) return;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of shapes) for (const [x, y] of p) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
    parts.push({ c: hex(palette[j]), d: shapes.map(pathOf).join(''), box: { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) } });
    m = null;
  });
  return parts.length ? { w, h, parts } : null;
}

/** An SVG document for one traced part, showing the whole logo area or only the part's own box. */
export const traceSvg = (d, vb) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><path fill="#000" fill-rule="evenodd" d="${d}"/></svg>`;
