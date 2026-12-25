/* Stitch engine: turns artwork into rows of thread and draws them on a canvas.
   Used by the home page hero and the logo preview tool. Nothing leaves the browser. */

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const dist = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

// Decoded before it is handed over, away from the page's own work, so the first drawing of it does not hold the page up.
export const loadImage = (src) => new Promise((ok, fail) => {
  const img = new Image();
  img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => ok(img));
  img.onerror = () => fail(new Error('unreadable'));
  img.src = src;
});

/** Crop away empty margins so the chosen width is the width of the design itself. */
export function prepare(img, { removeBackground = true, vector = false } = {}) {
  const iw = img.naturalWidth || img.width || 600;
  const ih = img.naturalHeight || img.height || 600;
  // Keep plenty of pixels: small lettering is lost for good if the artwork is shrunk here.
  // Vector files have no size of their own, so they are always drawn large.
  const big = Math.max(iw, ih), k = vector ? 2000 / big : clamp(big, 500, 2000) / big;
  const w = Math.max(1, Math.round(iw * k)), h = Math.max(1, Math.round(ih * k));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h), d = data.data;

  let removed = null;
  if (removeBackground) {
    const corners = [0, w - 1, (h - 1) * w, h * w - 1].map((p) => [d[p * 4], d[p * 4 + 1], d[p * 4 + 2], d[p * 4 + 3]]);
    const solid = corners.every((q) => q[3] > 200 && dist(q, corners[0]) < 1600);
    if (solid) {
      // Flood in from the edges, so white inside a logo stays as thread.
      const bg = corners[0], seen = new Uint8Array(w * h), stack = [];
      for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
      for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
      while (stack.length) {
        const p = stack.pop();
        if (seen[p]) continue;
        seen[p] = 1;
        if (dist([d[p * 4], d[p * 4 + 1], d[p * 4 + 2]], bg) > 4200) continue;
        d[p * 4 + 3] = 0;
        const x = p % w;
        if (x > 0) stack.push(p - 1);
        if (x < w - 1) stack.push(p + 1);
        if (p >= w) stack.push(p - w);
        if (p < w * (h - 1)) stack.push(p + w);
      }
      ctx.putImageData(data, 0, 0);
      removed = bg.slice(0, 3);
    }
  }
  const out = crop(c, d);
  // The tracer uses the cleared colour to drop the pixels blended into it along the edge.
  if (out && removed) out.dataset.bg = removed.join(',');
  return out;
}

/** Cut a canvas down to the part that has something on it. */
function crop(c, d) {
  const w = c.width, h = c.height;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (d[(y * w + x) * 4 + 3] > 120) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < x0) return null;
  const out = document.createElement('canvas');
  out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
  // Kept in ordinary memory, not on the graphics chip: every later step reads its pixels, and reading them back from the chip is slow.
  out.getContext('2d', { willReadFrequently: true }).drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

/** Reduce the artwork to a handful of thread colours. */
export function quantise(d, n, max = 6, share = 0.025) {
  const bins = new Map();
  for (let i = 0; i < n; i++) {
    if (d[i * 4 + 3] < 130) continue;
    const key = (d[i * 4] >> 4) << 8 | (d[i * 4 + 1] >> 4) << 4 | d[i * 4 + 2] >> 4;
    const b = bins.get(key) || [0, 0, 0, 0];
    b[0] += d[i * 4]; b[1] += d[i * 4 + 1]; b[2] += d[i * 4 + 2]; b[3]++;
    bins.set(key, b);
  }
  const pts = [...bins.values()].map((b) => ({ c: [b[0] / b[3], b[1] / b[3], b[2] / b[3]], n: b[3] })).sort((a, b) => b.n - a.n);
  if (!pts.length) return [];
  const total = pts.reduce((s, p) => s + p.n, 0);
  let cs = [pts[0].c];
  while (cs.length < max) {
    let best = null, score = 0;
    for (const p of pts) {
      if (p.n < total * 0.004) continue;
      const m = Math.min(...cs.map((c) => dist(c, p.c)));
      if (m < 2600) continue;
      const s = m * Math.sqrt(p.n);
      if (s > score) { score = s; best = p; }
    }
    if (!best) break;
    cs.push(best.c);
  }
  for (let it = 0; it < 5; it++) {
    const acc = cs.map(() => [0, 0, 0, 0]);
    for (const p of pts) {
      let j = 0, m = Infinity;
      cs.forEach((c, k) => { const q = dist(c, p.c); if (q < m) { m = q; j = k; } });
      acc[j][0] += p.c[0] * p.n; acc[j][1] += p.c[1] * p.n; acc[j][2] += p.c[2] * p.n; acc[j][3] += p.n;
    }
    cs = acc.map((a, k) => (a[3] ? [a[0] / a[3], a[1] / a[3], a[2] / a[3], a[3]] : [...cs[k], 0]));
  }
  // Blended edge pixels are not a thread colour of their own.
  const big = cs.filter((c) => c[3] > total * share);
  return (big.length ? big : cs).map((c) => c.slice(0, 3));
}

/** Distance from each inside pixel to the nearest outside pixel (exact, two passes). */
function distances(inside, w, h, border = true) {
  const INF = 1e9, g = new Float32Array(w * h), n = Math.max(w, h);
  for (let i = 0; i < w * h; i++) g[i] = inside[i] ? INF : 0;
  const f = new Float64Array(n + 2), v = new Int32Array(n + 2), z = new Float64Array(n + 3);
  const pass = (len, first, step) => {
    // Nothing to measure on a line with no inside pixels.
    let any = false;
    for (let q = 0, i = first; q < len; q++, i += step) { f[q + 1] = g[i]; if (g[i]) any = true; }
    if (!any) return;
    // One extra pixel either side, so the edge of the canvas can count as outside.
    f[0] = f[len + 1] = border ? 0 : INF;
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < len + 2; q++) {
      const fq = f[q] + q * q;
      let x = (fq - f[v[k]] - v[k] * v[k]) / (2 * (q - v[k]));
      while (x <= z[k] && k > 0) { k--; x = (fq - f[v[k]] - v[k] * v[k]) / (2 * (q - v[k])); }
      v[++k] = q; z[k] = x; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 1, i = first; q <= len; q++, i += step) {
      while (z[k + 1] < q) k++;
      if (g[i]) g[i] = (q - v[k]) * (q - v[k]) + f[v[k]];
    }
  };
  for (let x = 0; x < w; x++) pass(h, x, w);
  for (let y = 0; y < h; y++) pass(w, y * w, 1);
  for (let i = 0; i < g.length; i++) if (g[i]) g[i] = Math.sqrt(g[i]);
  return g;
}

/** Thin a shape to its centre line (Zhang and Suen). */
function centreLine(shape, w, h) {
  const m = new Uint8Array((w + 2) * (h + 2)), W = w + 2;
  let list = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (shape[y * w + x]) { const p = (y + 1) * W + x + 1; m[p] = 1; list.push(p); }
  const N = [-W, -W + 1, 1, W + 1, W, W - 1, -1, -W - 1];
  // Only the rim can change, so keep a list of rim pixels rather than checking every one.
  const queued = new Uint8Array(m.length);
  let rim = list.filter((p) => !(m[p - W] && m[p + 1] && m[p + W] && m[p - 1]));
  for (const p of rim) queued[p] = 1;
  for (let changed = true; changed;) {
    changed = false;
    for (let pass = 0; pass < 2; pass++) {
      const gone = [];
      for (const p of rim) {
        const a = m[p + N[0]], c = m[p + N[2]], e = m[p + N[4]], g = m[p + N[6]];
        if (pass ? (a && c && g) || (a && e && g) : (a && c && e) || (c && e && g)) continue;
        let count = 0, turns = 0;
        for (let i = 0; i < 8; i++) { const q = m[p + N[i]]; count += q; if (!q && m[p + N[(i + 1) & 7]]) turns++; }
        if (count > 1 && count < 7 && turns === 1) gone.push(p);
      }
      if (gone.length) { changed = true; for (const p of gone) m[p] = 0; for (const p of gone) for (const o of N) if (m[p + o] && !queued[p + o]) { queued[p + o] = 1; rim.push(p + o); } rim = rim.filter((p) => m[p]); }
    }
  }
  list = list.filter((p) => m[p]);
  return { m, W, N, list };
}

/**
 * Decide where each stitch goes, the way a digitiser would:
 * satin across lines and lettering, running stitch along hairlines, rows of fill in large shapes.
 * @param art       canvas from prepare()
 * @param width     finished width in device pixels
 * @param row       thickness of the thread in device pixels
 * @param satin     widest line to cover in one satin stitch, in device pixels
 * @param maxLength longest fill stitch in device pixels
 * @param palette   colours found in the artwork, from colours()
 */
export function plan(art, { width, row = 3, satin = 60, maxLength = 26, angle = -32, palette } = {}) {
  const w = Math.max(2, Math.round(width)), h = Math.max(2, Math.round(width * art.height / art.width));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(art, 0, 0, w, h);
  const image = ctx.getImageData(0, 0, w, h), d = image.data;
  palette ??= quantise(d, w * h);
  const label = new Int8Array(w * h).fill(-1), under = new Uint8Array(w * h);
  let filled = 0, mixed = [];
  for (let i = 0; i < w * h; i++) {
    if (d[i * 4 + 3] < 8) continue;
    let m = Infinity, best = 0;
    palette.forEach((p, k) => {
      const q = (p[0] - d[i * 4]) ** 2 + (p[1] - d[i * 4 + 1]) ** 2 + (p[2] - d[i * 4 + 2]) ** 2;
      if (q < m) { m = q; best = k; }
    });
    if (d[i * 4 + 3] >= 110) { label[i] = best; filled++; if (m > 1200) mixed.push(i); }
    under[i] = best;
  }
  // Where two colours meet, the blend between them can look like a third thread. Take the thread of a clean neighbour instead.
  const unsure = new Uint8Array(w * h);
  for (const i of mixed) unsure[i] = 1;
  for (let pass = 0; mixed.length && pass < 4; pass++) {
    const found = [], rest = [];
    for (const i of mixed) {
      const x = i % w, near = [x && i - 1, x < w - 1 && i + 1, i >= w && i - w, i < w * (h - 1) && i + w].filter((j) => j && label[j] >= 0 && !unsure[j]);
      if (near.length) found.push([i, label[near.reduce((a, j) => { const q = (k) => Math.abs(d[k * 4] - d[i * 4]) + Math.abs(d[k * 4 + 1] - d[i * 4 + 1]) + Math.abs(d[k * 4 + 2] - d[i * 4 + 2]); return q(j) < q(a) ? j : a; })]]); else rest.push(i);
    }
    for (const [i, k] of found) { label[i] = under[i] = k; unsure[i] = 0; }
    mixed = rest;
  }
  // The outline that trims the thread, spread slightly as digitisers do to allow for pull.
  const flat = document.createElement('canvas'), edge = document.createElement('canvas');
  const pad = Math.ceil(row);
  flat.width = edge.width = w + pad * 2; flat.height = edge.height = h + pad * 2;
  const ex = edge.getContext('2d'), grow = Math.min(0.8, row * 0.2);
  for (let i = 0; i < 8; i++) ex.drawImage(c, pad + Math.cos(i * Math.PI / 4) * grow, pad + Math.sin(i * Math.PI / 4) * grow);

  let pieces = 0;
  const stitches = [], lettering = [], length = { satin: 0, running: 0 };
  palette.forEach((_, k) => {
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && label[y * w + x] === k;
    const inside = new Uint8Array(w * h), covered = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) inside[i] = label[i] === k ? 1 : 0;
    const dt = distances(inside, w, h);

    // Anything within reach of a deep core is a large shape. The rest is line work.
    const half = satin / 2, shallow = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) shallow[i] = dt[i] > half ? 0 : 1;
    // A letter with one heavy stem is still a letter: only fill a shape if most of it is deep.
    // Small leftovers at the corners of a filled shape are filled with it.
    const seen = new Uint8Array(w * h), filledShape = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      if (!inside[i] || seen[i]) continue;
      const shape = [i]; let core = 0;
      seen[i] = 1;
      for (let n = 0; n < shape.length; n++) {
        const q = shape[n], x = q % w;
        if (!shallow[q]) core++;
        if (x > 0 && inside[q - 1] && !seen[q - 1]) { seen[q - 1] = 1; shape.push(q - 1); }
        if (x < w - 1 && inside[q + 1] && !seen[q + 1]) { seen[q + 1] = 1; shape.push(q + 1); }
        if (q >= w && inside[q - w] && !seen[q - w]) { seen[q - w] = 1; shape.push(q - w); }
        if (q < w * (h - 1) && inside[q + w] && !seen[q + w]) { seen[q + w] = 1; shape.push(q + w); }
      }
      if (core && core < shape.length * 0.12) for (const q of shape) shallow[q] = 1;
      else if (core > shape.length * 0.3) for (const q of shape) filledShape[q] = 1;
    }
    const cores = shallow.includes(0), toCore = cores ? distances(shallow, w, h, false) : null, line = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) line[i] = inside[i] && !filledShape[i] && (!cores || toCore[i] > half + 1.5) ? 1 : 0;

    const add = (x1, y1, x2, y2, kind, size) => {
      stitches.push([x1, y1, x2, y2, k, kind, size]);
      if (!kind) return;
      const len = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(len / Math.max(1, size * 0.4)) || 1, r = Math.ceil(size * 0.5);
      for (let s = 0; s <= n; s++) {
        const px = Math.round(x1 + (x2 - x1) * s / n), py = Math.round(y1 + (y2 - y1) * s / n);
        for (let yy = Math.max(0, py - r); yy <= Math.min(h - 1, py + r); yy++) for (let xx = Math.max(0, px - r); xx <= Math.min(w - 1, px + r); xx++) covered[yy * w + xx] = 1;
      }
    };
    const rows = (a, test, shortest) => {
      const ux = Math.cos(a), uy = Math.sin(a), R = Math.hypot(w, h) / 2;
      for (let t = -R, r = 0; t <= R; t += row, r++) {
        const ox = w / 2 - uy * t, oy = h / 2 + ux * t;
        let start = null;
        for (let s = -R; s <= R + 1; s++) {
          const x = Math.round(ox + ux * s), y = Math.round(oy + uy * s);
          const hit = s <= R && x >= 0 && y >= 0 && x < w && y < h && test(y * w + x);
          if (hit && start === null) start = s;
          else if (!hit && start !== null) {
            if (s - start > shortest) {
              // Long runs break in a brick pattern, the way a tatami fill does.
              let from = start, cut = s - start > maxLength * 1.35 ? start + maxLength * (0.35 + (r % 3) * 0.3) : s;
              while (from < s) {
                const to = s - cut < maxLength * 0.3 ? s : Math.min(cut, s);
                add(ox + ux * from, oy + uy * from, ox + ux * to, oy + uy * to, 0, row);
                from = to; cut = to + maxLength;
              }
            }
            start = null;
          }
        }
      }
    };

    const a0 = (angle + k * 47) * Math.PI / 180;
    if (cores) rows(a0, (i) => inside[i] && !line[i], 1.2);

    // Follow each centre line from end to end, so it sews in the order a machine would.
    const { m, W, N, list } = centreLine(line, w, h), state = new Uint8Array(m.length);
    const near = (p) => N.filter((o) => m[p + o]);
    const ends = list.filter((p) => near(p).length < 2);
    const cell = Math.max(1, row * 0.92), grid = new Map();
    const free = (x, y) => {
      const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) for (const q of grid.get((gy + j) * 1e5 + gx + i) || []) if ((q[0] - x) ** 2 + (q[1] - y) ** 2 < cell * cell) return false;
      return true;
    };
    const take = (x, y) => { const key = Math.floor(y / cell) * 1e5 + Math.floor(x / cell); (grid.get(key) || grid.set(key, []).get(key)).push([x, y]); };
    // Direction of the line at p, from the centre pixels joined to it nearby.
    const heading = (p, reach) => {
      const seen = new Set([p]); let front = [p];
      for (let r = 0; r < reach && front.length; r++) {
        const next = [];
        for (const q of front) for (const o of N) if (m[q + o] && !seen.has(q + o)) { seen.add(q + o); next.push(q + o); }
        front = next;
      }
      let mx = 0, my = 0, xx = 0, yy = 0, xy = 0;
      for (const q of seen) { mx += q % W; my += (q / W) | 0; }
      mx /= seen.size; my /= seen.size;
      for (const q of seen) { const x = q % W - mx, y = ((q / W) | 0) - my; xx += x * x; yy += y * y; xy += x * y; }
      const t = 0.5 * Math.atan2(2 * xy, xx - yy);
      return [Math.cos(t), Math.sin(t), p % W - mx, ((p / W) | 0) - my];
    };
    const across = (x, y, nx, ny, limit) => {
      const go = (s) => { let t = 0; while (t < limit && on(Math.round(x + nx * s * (t + 1)), Math.round(y + ny * s * (t + 1)))) t++; return t + 0.4; };
      const u = go(-1), v = go(1);
      if (u + v > 1) { add(x - nx * u, y - ny * u, x + nx * v, y + ny * v, 1, row); length.satin += row; }
    };
    const thin = row * 1.5;
    const walk = (first) => {
      const stack = [first];
      let x0 = Infinity, y0 = Infinity, x1 = 0, y1 = 0, run = null, joined = false;
      let n = 0, sx = 0, sy = 0, xx = 0, yy = 0, xy = 0;
      while (stack.length) {
        const p = stack.pop();
        if (state[p]) continue;
        state[p] = 1;
        const x = p % W - 1, y = ((p / W) | 0) - 1, r = dt[y * w + x], wide = r * 2 - 1;
        x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); n++; sx += x; sy += y; xx += x * x; yy += y * y; xy += x * y;
        if (cores && toCore[y * w + x] < half + 4) joined = true;
        const around = near(p);
        if (wide <= thin) {
          // Hairline: a running stitch that follows the line itself.
          if (!run || Math.hypot(x - run[0], y - run[1]) > row * 2 || !around.some((o) => p + o === run[2])) {
            if (run && run[3]) { add(run[0], run[1], run[3], run[4], 2, Math.max(wide, row * 0.7)); length.running += Math.hypot(run[3] - run[0], run[4] - run[1]); }
            const follows = run && around.some((o) => p + o === run[2]);
            run = follows && run[3] ? [run[3], run[4], p, x, y] : [x, y, p, 0, 0];
          } else { run[2] = p; run[3] = x; run[4] = y; }
        } else {
          if (run && run[3]) { add(run[0], run[1], run[3], run[4], 2, row); length.running += Math.hypot(run[3] - run[0], run[4] - run[1]); }
          run = null;
          if (free(x, y)) {
            const [tx, ty] = heading(p, Math.max(3, Math.round(Math.min(r, row * 3)) + 2));
            take(x, y); across(x, y, -ty, tx, r * 1.5 + 2);
          }
          if (around.length < 2) {
            // Thinning stops short of the end of a line. Carry the satin on to the tip.
            let [tx, ty, dx, dy] = heading(p, Math.max(3, Math.round(r) + 2));
            if (tx * dx + ty * dy < 0) { tx = -tx; ty = -ty; }
            for (let s = row; s < r * 2 + row; s += row) {
              const ex = x + tx * s, ey = y + ty * s;
              if (!on(Math.round(ex), Math.round(ey))) break;
              if (free(ex, ey)) { take(ex, ey); across(ex, ey, -ty, tx, r * 1.5 + 2); }
            }
          }
        }
        for (const o of around) if (!state[p + o]) stack.push(p + o);
      }
      if (run && run[3]) { add(run[0], run[1], run[3], run[4], 2, row); length.running += Math.hypot(run[3] - run[0], run[4] - run[1]); }
      // Straight dashes and the corners of large shapes are not letters.
      const a = xx / n - (sx / n) ** 2, b = yy / n - (sy / n) ** 2, c2 = xy / n - sx * sy / n / n;
      const root = Math.sqrt((a - b) ** 2 / 4 + c2 * c2), straight = (a + b) / 2 - root < ((a + b) / 2 + root) * 0.012;
      pieces++;
      if (!straight && !joined) lettering.push([x1 - x0, y1 - y0]);
    };
    for (const p of ends) if (!state[p]) walk(p);
    for (const p of list) if (!state[p]) walk(p);

    // Corners and serifs the satin did not reach.
    rows(a0, (i) => line[i] && !covered[i], row * 0.8);
  });
  const p = { w, h, row, pad, flat, edge, under, image, palette, stitches, lettering, pieces, length, filled, coverage: filled / (w * h) };
  recolour(p, palette);
  return p;
}

/** The thread colours needed for a piece of artwork. */
export function colours(art, max = 6) {
  const k = Math.min(1, 700 / Math.max(art.width, art.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(art.width * k)); c.height = Math.max(1, Math.round(art.height * k));
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(art, 0, 0, c.width, c.height);
  return quantise(ctx.getImageData(0, 0, c.width, c.height).data, c.width * c.height, max);
}

/** Clear some of the colours from the artwork, so the fabric shows there. `drop` holds places in the palette. */
export function leaveOut(art, palette, drop) {
  const w = art.width, h = art.height, c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(art, 0, 0);
  const image = ctx.getImageData(0, 0, w, h), d = image.data, mixed = new Uint8Array(w * h);
  let rim = [];
  for (let i = 0; i < w * h; i++) {
    if (d[i * 4 + 3] < 8) continue;
    let m = Infinity, best = 0;
    palette.forEach((p, k) => {
      const q = (p[0] - d[i * 4]) ** 2 + (p[1] - d[i * 4 + 1]) ** 2 + (p[2] - d[i * 4 + 2]) ** 2;
      if (q < m) { m = q; best = k; }
    });
    if (drop.has(best)) { d[i * 4 + 3] = 0; rim.push(i); } else if (m > 900) mixed[i] = 1;
  }
  // Blended pixels along the edge of a cleared colour would stay behind as a thin outline.
  for (let pass = 0; pass < 4 && rim.length; pass++) {
    const next = [];
    for (const i of rim) {
      const x = i % w;
      for (const q of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (mixed[q]) { mixed[q] = 0; d[q * 4 + 3] = 0; next.push(q); }
    }
    rim = next;
  }
  ctx.putImageData(image, 0, 0);
  return crop(c, d);
}

/** Change the thread without working out the stitches again. */
export function recolour(p, palette) {
  p.palette = palette; p.tones = null;
  // The flat artwork, a little darker, lies under the stitches so no detail can drop out.
  const d = p.image.data;
  for (let i = 0; i < p.under.length; i++) if (d[i * 4 + 3]) for (let j = 0; j < 3; j++) d[i * 4 + j] = palette[p.under[i]][j] * 0.86;
  p.flat.getContext('2d').putImageData(p.image, p.pad, p.pad);
}

const shade = (c, f) => `rgb(${c.map((v) => Math.round(clamp(f > 0 ? v + (255 - v) * f : v * (1 + f), 0, 255))).join(',')})`;

/** Lay stitches [from, to) on the thread layer, untrimmed. */
function lay(ctx, p, from, to) {
  const tones = p.tones ??= p.palette.map((c) => {
    const bright = (c[0] + c[1] + c[2]) / 765;
    // Twelve steps from shadow to sheen: thread shines according to the way it lies.
    return Array.from({ length: 12 }, (_, i) => { const f = i / 11; return [shade(c, -0.2 + f * 0.16), shade(c, bright > 0.8 ? 0.2 + f * 0.8 : 0.04 + f * 0.36), shade(c, bright > 0.8 ? -0.34 : -0.42)]; });
  });
  ctx.lineCap = 'round';
  for (let i = from; i < to; i++) {
    const [x1, y1, x2, y2, k, kind, size] = p.stitches[i];
    const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
    const sheen = Math.abs(nx * 0.5 + ny * 0.866), f = clamp((sheen * 8 + ((i * 7 + (i >> 3)) & 3)) * (kind ? 1 : 0.55), 0, 11) | 0;
    const [base, light, dark] = tones[k][f], side = ny > 0 || (ny === 0 && nx > 0) ? 1 : -1;
    const line = (a, b, off, width, style) => {
      ctx.strokeStyle = style; ctx.lineWidth = width; ctx.beginPath();
      ctx.moveTo(x1 + (x2 - x1) * a + nx * side * off, y1 + (y2 - y1) * a + ny * side * off);
      ctx.lineTo(x1 + (x2 - x1) * b + nx * side * off, y1 + (y2 - y1) * b + ny * side * off);
      ctx.stroke();
    };
    if (kind === 2) { line(0, 1, 0, size * 1.5, base); line(0.16, 0.84, -size * 0.1, size * 0.6, light); continue; }
    line(0, 1, size * 0.16, size * 1.16, dark);
    line(0, 1, 0, size * 0.86, base);
    // Fill thread catches the light along most of its length, so the rows read as lines of thread and not a check.
    if (len > size) { if (kind) line(0.18, 0.7, -size * 0.12, size * 0.42, light); else { ctx.globalAlpha = 0.55; line(0.1, 0.9, -size * 0.1, size * 0.26, light); ctx.globalAlpha = 1; } }
  }
}

const layer = (p) => { const c = document.createElement('canvas'); c.width = p.edge.width; c.height = p.edge.height; return c; };

/** Trim the thread to the outline and set it on the cloth with a soft shadow. */
function set(ctx, p, thread, trim, ox, oy, finished) {
  const t = trim.getContext('2d');
  t.globalCompositeOperation = 'copy'; t.drawImage(thread, 0, 0);
  if (finished) { t.globalCompositeOperation = 'destination-over'; t.drawImage(p.flat, 0, 0); }
  t.globalCompositeOperation = 'destination-in'; t.drawImage(p.edge, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.save();
  ctx.shadowColor = 'rgba(12,3,6,.55)'; ctx.shadowBlur = p.row * 0.7; ctx.shadowOffsetX = p.row * 0.22; ctx.shadowOffsetY = p.row * 0.42;
  ctx.drawImage(trim, Math.round(ox) - p.pad, Math.round(oy) - p.pad);
  ctx.restore();
}

/** Draw the finished embroidery at an offset. */
export function draw(ctx, p, ox, oy) {
  const thread = layer(p), t = thread.getContext('2d');
  t.translate(p.pad, p.pad);
  lay(t, p, 0, p.stitches.length);
  set(ctx, p, thread, layer(p), ox, oy, true);
}

/** Step through the sewing in either direction. `to(n)` returns a canvas with the first n stitches in place. */
export function stepper(p) {
  const thread = layer(p), trim = layer(p), tc = thread.getContext('2d'), t = trim.getContext('2d'), saved = [], every = Math.ceil(p.stitches.length / 6);
  tc.translate(p.pad, p.pad);
  let done = 0;
  return { to(n) {
    if (n < done) {
      const k = Math.min(saved.length, Math.floor(n / every));
      tc.save(); tc.resetTransform(); tc.clearRect(0, 0, thread.width, thread.height); if (k) tc.drawImage(saved[k - 1], 0, 0); tc.restore(); done = k * every;
    }
    while (done < n) {
      const next = Math.min(n, (Math.floor(done / every) + 1) * every); lay(tc, p, done, next); done = next;
      if (done % every === 0 && saved.length < done / every) { const c = layer(p); c.getContext('2d').drawImage(thread, 0, 0); saved.push(c); }
    }
    t.globalCompositeOperation = 'copy'; t.drawImage(thread, 0, 0);
    if (n === p.stitches.length) { t.globalCompositeOperation = 'destination-over'; t.drawImage(p.flat, 0, 0); }
    t.globalCompositeOperation = 'destination-in'; t.drawImage(p.edge, 0, 0);
    return trim;
  } };
}

/** A plan made ahead of time (see tools/marks.py), ready to draw. */
export async function planned(url, palette) {
  const [p, flat, edge] = await Promise.all([fetch(url).then((r) => r.json()), loadImage(url.replace(/[^/]*$/, '').replace('/js/', '/img/') + 'crest-under.webp'), loadImage(url.replace(/[^/]*$/, '').replace('/js/', '/img/') + 'crest-edge.webp')]);
  return { ...p, flat, edge, palette, tones: null };
}

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Sew the plan over `ms`. Returns a cancel function. */
export function sew(ctx, p, ox, oy, ms = 2600) {
  if (calm() || ms === 0) { draw(ctx, p, ox, oy); return () => {}; }
  const thread = layer(p), trim = layer(p), tc = thread.getContext('2d');
  tc.translate(p.pad, p.pad);
  let done = 0, id, t0;
  const step = (t) => {
    t0 ??= t;
    const f = Math.min(1, (t - t0) / ms);
    const n = Math.round((1 - (1 - f) ** 1.6) * p.stitches.length);
    if (n > done || f === 1) { lay(tc, p, done, n); done = n; set(ctx, p, thread, trim, ox, oy, f === 1); }
    if (f < 1) id = requestAnimationFrame(step);
  };
  id = requestAnimationFrame(step);
  return () => cancelAnimationFrame(id);
}
