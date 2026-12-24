"""Draws the stitched strips that divide the pages. (The moving words are drawn by tools/kinetic.py.)
    seam-merrow.webp   overlocked edge, like the rim of a patch (repeats across)
    seam-vine.webp     rose vine in satin stitch (repeats across)
Run from the project folder. Needs Chrome and playwright."""
import base64, io
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

JS = '''(what) => {
  let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, { PI, sin, cos, hypot, atan2 } = Math;
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = (c) => `rgb(${c.map((v) => Math.max(0, Math.min(255, Math.round(v)))).join()})`;
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  // One thread: a dark under side, the body, and a shine along the top where it catches the light.
  const st = (x, x1, y1, x2, y2, size, c, lit = .5, even) => {
    const j = .94 + rnd() * .12, len = hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len, q = even ? 0 : ny > 0 ? 1 : -1;
    const line = (a, b, off, w, col) => { x.strokeStyle = css(col); x.lineWidth = w; x.beginPath(); x.moveTo(x1 + (x2 - x1) * a + nx * q * off, y1 + (y2 - y1) * a + ny * q * off); x.lineTo(x1 + (x2 - x1) * b + nx * q * off, y1 + (y2 - y1) * b + ny * q * off); x.stroke(); };
    x.lineCap = 'round'; const b = c.map((v) => v * j);
    line(0, 1, size * .18, size * 1.2, b.map((v) => v * .45)); line(0, 1, 0, size * .92, b.map((v) => v * .86)); line(.1, .9, -size * .08, size * .62, mix(b, [255, 255, 255], .1 + lit * .12)); line(.24, .66, -size * .16, size * .26, mix(b, [255, 255, 255], .25 + lit * .45));
  };
  const wrap = (w, h, draw, shadow) => {  // draw three periods and keep the middle one, so the strip repeats without a join
    const [a, x] = make(w * 3, h); for (let k = 0; k < 3; k++) { s = 11; x.save(); x.translate(w * k, 0); draw(x, k); x.restore(); }
    const [b, y] = make(w, h); if (shadow) { y.shadowColor = 'rgba(20,3,8,.5)'; y.shadowBlur = 9; y.shadowOffsetY = 6; y.shadowOffsetX = 2; } y.drawImage(a, -w, 0); return b;
  };
  let c;
  if (what === 'merrow') {
    const W = 480, n = 60, wine = [150, 23, 50];
    c = wrap(W, 92, (x) => { for (let i = 0; i < n; i++) { const u = (i + .5) * W / n, d = (rnd() - .5) * 2; st(x, u - 7, 60 + d, u + 7, 14 - d, 8.6, wine, .25 + .25 * sin(i * .42)); } for (let i = 0; i < n / 3; i++) { const u = (i + .5) * W / n * 3; st(x, u - 11, 60.5, u + 11, 60.5, 5, [122, 16, 39], .3); } }, true);
  } else if (what === 'vine') {
    const W = 1200, H = 200, g1 = [86, 112, 64], g2 = [46, 68, 40], gl = [150, 172, 108], wine = [150, 23, 50], rose = [196, 52, 78], blush = [240, 176, 180];
    const Y = (u) => 100 + 26 * sin(u / W * PI * 4), A = (u) => atan2(26 * 4 * PI / W * cos(u / W * PI * 4), 1);
    const leaf = (x, px, py, a, len, wide) => { const on = (t, q) => { const v = sin(t * PI) * len * .08 + q; return [px + cos(a) * t * len - sin(a) * v, py + sin(a) * t * len + cos(a) * v]; }, n = len / 4.4 | 0;
      for (const e of [1, -1]) for (let i = 1; i < n; i++) { const t = i / n, w = wide * sin(Math.min(1, t * 1.1) * PI) ** .8, [x1, y1] = on(Math.max(0, t - .1), 0), [x2, y2] = on(t + .04, e * w); if (w > 2) st(x, x1, y1, x2, y2, 5, mix(e > 0 ? g2 : g1, gl, t * .35 + (e > 0 ? 0 : .2)), e > 0 ? .1 : .6); }
      for (let i = 0; i < n / 3; i++) { const t = i / (n / 3) * .84; st(x, ...on(t, 0), ...on(t + .06, 0), 3.4, gl, .5); } };
    const flower = (x, px, py, R) => { for (const [k, r0, r1, off, col] of [[5, .3, 1, 0, wine], [5, .15, .68, .63, rose], [3, 0, .42, .2, blush]]) for (let p = 0; p < k; p++) { const a0 = off + p * 2 * PI / k, n = R * r1 * 1.5 | 0; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, a = a0 + t * PI / k * 1.12, e = R * r1 * (1 - .18 * t * t); st(x, px + cos(a) * R * r0, py + sin(a) * R * r0, px + cos(a) * e, py + sin(a) * e, 4.6, mix(col, blush, .14 + .16 * cos(a - 4)), .35 + .3 * cos(a - 4), true); } }
      for (let i = 0; i < 9; i++) { const a = i * 2.4, r = Math.sqrt(i) * 3; st(x, px + cos(a) * r - 1.5, py + sin(a) * r, px + cos(a) * r + 1.5, py + sin(a) * r, 5, [217, 164, 65], .7); } };
    c = wrap(W, H, (x) => {
      for (let i = 0; i < 12; i++) { const u = 50 + i * 100, e = i % 2 ? 1 : -1; if (i % 6 !== 2) leaf(x, u, Y(u), A(u) + e * .82, 66, 17); }
      const n = W / 5; for (let i = 0; i < n; i++) { const u = (i + .5) * 5, a = A(u) + 1; st(x, u - cos(a) * 5, Y(u) - sin(a) * 5, u + cos(a) * 5, Y(u) + sin(a) * 5, 4.8, mix(g2, g1, .5), .4); }
      for (const u of [250, 850]) flower(x, u, Y(u), 46);
    }, true);
  } else {
    const W = 240, row = 48; let x; [c, x] = make(W, row * 4);
    for (let r = -1; r < 5; r++) for (let i = -3; i < W / 4 + 3; i++) { s = 1 + ((i + 600) % 60) * 97 + ((r + 4) % 4) * 7919; rnd(); const k = ((r + 4) % 4) % 2 * 2, u = i * 4 + k; st(x, u - 4, (r + 1) * row + 2, u + 4, r * row - 2, 4.5, [92, 18, 38], .45 + .4 * sin(((i + 600) % 60) / 60 * 2 * PI + r)); }
  }
  return c.toDataURL('image/png');
}'''
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome'); g = b.new_page()
    for n, f in (('merrow', 'seam-merrow'), ('vine', 'seam-vine'):
        im = Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS, n).split(',')[1])))
        im.save(Path('src/assets/img') / f'{f}.webp', quality=86, method=6); print(f, im.size)
    b.close()
