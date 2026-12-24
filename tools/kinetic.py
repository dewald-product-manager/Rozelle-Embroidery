"""Draws the moving words on the home page as stitched letters, from the shapes of Bellefair itself.
    src/assets/img/tatami.webp   fill stitch in wine: rows of short stitches, each row stepped so the
                                 needle holes run on a slant (repeats both ways)
    src/pages/kinetic-words.mjs  the two rows as SVG: the first filled with that stitch and edged in satin,
                                 the second outlined in running stitch over a faint transfer line
Run from the project folder. Needs Chrome, playwright and fontTools (with brotli, for the woff2)."""
import base64, io, json
from pathlib import Path
from PIL import Image
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from playwright.sync_api import sync_playwright

ROW_A = ['Golf shirts', 'Caps', 'Blazers', 'Patches']
ROW_B = ['Towels', 'Jackets', 'Aprons', 'Gowns']
TILE_W, TILE_H = 432, 360          # 12 stitches of 36 px across, 36 rows of 10 px down
PATTERN = (540, 450)               # the tile's size in font units (1000 to the em)

# Fill stitch, drawn on a canvas so the threads have round ends and soft light.
JS = '''([W, H]) => {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const css = (v) => `rgb(${v.map((n) => Math.max(0, Math.min(255, Math.round(n)))).join()})`;
  const hash = (i, j) => { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  x.fillStyle = 'rgb(58,9,24)'; x.fillRect(0, 0, W, H);   // the gaps between threads
  const LEN = 36, ROW = 10, COLS = W / LEN, ROWS = H / ROW, wine = [134, 26, 52];
  x.lineCap = 'round';
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
    const r = hash(i, j), r2 = hash(j + 91, i + 17), o = (j * 15) % LEN, y = j * ROW + ROW / 2 + (r2 - .5) * 1.2;
    const x1 = i * LEN + o + 2, x2 = x1 + LEN - 4, tilt = (r - .5) * 1.6, k = .9 + r * .18, lit = .35 + r2 * .4;
    const body = wine.map((v) => v * k);
    for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) {
      const line = (a, b, off, w, col) => { x.strokeStyle = css(col); x.lineWidth = w; x.beginPath(); x.moveTo(x1 + (x2 - x1) * a + dx, y - tilt + off + dy); x.lineTo(x1 + (x2 - x1) * b + dx, y + tilt + off + dy); x.stroke(); };
      line(0, 1, 1.4, 9, body.map((v) => v * .5));                                   // the shadow under the thread
      line(0, 1, 0, 7.6, body);                                                     // the thread
      line(.12, .88, -1, 4.2, body.map((v) => v + (255 - v) * (.1 + lit * .12)));  // its rounded top
      line(.3, .62, -1.8, 1.6, body.map((v) => v + (255 - v) * (.3 + lit * .4)));   // where it catches the light
    }
  }
  return c.toDataURL('image/png');
}'''

font = TTFont('src/assets/fonts/bellefair.woff2')
glyphs, cmap, hmtx = font.getGlyphSet(), font.getBestCmap(), font['hmtx']
ASC, DESC = 930, 330               # room above the capitals and below the descenders, in font units


def row(words, key):
    """Lays out the words twice over, with a cross stitch between each, and returns the SVG pieces."""
    used, uses, x = {}, [], 0
    space = hmtx['space'][0]
    marks = []
    for w in words * 2:
        for ch in w:
            name = cmap[ord(ch)]
            if ch != ' ':
                if name not in used:
                    pen = SVGPathPen(glyphs, lambda v: str(round(v)))
                    glyphs[name].draw(TransformPen(pen, (1, 0, 0, -1, 0, 0)))
                    used[name] = f'{key}{len(used)}'
                    used[name + '#d'] = pen.getCommands()
                uses.append(f'<use href="#{used[name]}" x="{x}"/>')
            x += hmtx[name][0]
        x += space * 1.3
        marks.append(x)                # a cross stitch in the gap, at the height of the lower-case letters
        x += space * 1.3
    paths = ''.join(f'<path id="{v}" d="{used[k + "#d"]}"/>' for k, v in used.items() if not k.endswith('#d'))
    return paths, ''.join(uses), marks, x


def cross(cx, size=110, cy=-260):
    h = size / 2
    return f'M{cx - h:.0f} {cy - h}L{cx + h:.0f} {cy + h}M{cx + h:.0f} {cy - h}L{cx - h:.0f} {cy + h}'


def svg_a():
    paths, uses, marks, w = row(ROW_A, 'ka')
    pw, ph = PATTERN
    x_marks = ''.join(cross(m) for m in marks)
    return (f'<svg class="words" viewBox="0 {-ASC} {w:.0f} {ASC + DESC}" style="width:{w / 1000:.3f}em">'
            f'<defs><pattern id="k-fill" patternUnits="userSpaceOnUse" width="{pw}" height="{ph}" patternTransform="rotate(-34)">'
            f'<image href="/assets/img/tatami.webp" width="{pw}" height="{ph}" preserveAspectRatio="none"/></pattern>'
            f'<linearGradient id="k-lustre" gradientUnits="userSpaceOnUse" x1="0" y1="-720" x2="160" y2="40">'
            f'<stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>'
            f'<stop offset="1" stop-color="#1a0208" stop-opacity=".28"/></linearGradient>'
            f'{paths}<g id="k-ra">{uses}</g></defs>'
            # The satin edge: a solid column, then short stitches across it, so it ripples round each letter.
            f'<use href="#k-ra" class="edge"/><use href="#k-ra" class="edge-st"/>'
            f'<use href="#k-ra" fill="url(#k-fill)"/><use href="#k-ra" fill="url(#k-lustre)"/>'
            f'<path class="x" d="{x_marks}"/><path class="x-st" d="{x_marks}"/></svg>')


def svg_b():
    paths, uses, marks, w = row(ROW_B, 'kb')
    x_marks = ''.join(cross(m) for m in marks)
    return (f'<svg class="words" viewBox="0 {-ASC} {w:.0f} {ASC + DESC}" style="width:{w / 1000:.3f}em">'
            f'<defs>{paths}<g id="k-rb">{uses}</g></defs>'
            f'<use href="#k-rb" class="trace"/><use href="#k-rb" class="run"/>'
            f'<path class="trace" d="{x_marks}"/><path class="run" d="{x_marks}"/></svg>')


with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome'); g = b.new_page()
    im = Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS, [TILE_W, TILE_H]).split(',')[1]))).convert('RGB')
    b.close()
im.save('src/assets/img/tatami.webp', quality=84, method=6); print('tatami.webp', im.size, Path('src/assets/img/tatami.webp').stat().st_size // 1024, 'KB')

out = Path('src/pages/kinetic-words.mjs')
out.write_text('// Made by tools/kinetic.py from the shapes of Bellefair. Run that again to change the words.\n'
               f'export const runA = {json.dumps(svg_a())};\nexport const runB = {json.dumps(svg_b())};\n', encoding='utf-8')
print(out, out.stat().st_size // 1024, 'KB')
