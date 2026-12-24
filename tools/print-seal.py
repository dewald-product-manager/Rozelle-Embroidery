"""Draws the Rozelle seal for print: bags, boxes, swing tags, stickers and stamps.

    python tools/print-seal.py

The seal on the website is lit like real thread (filters, gradients, a weave), which a printer cannot use.
This version keeps the same drawing in flat, solid shapes:
- an outer ring for the merrowed edge, a narrow gap, then the patch;
- the running stitch as a ring of dashes, and the logo's own rose and needle, both cut out of the patch,
  so the bag or box shows through them;
- one compound path with even-odd filling, no masks, strokes or effects, so it survives any print software.
The geometry is built in the logo's own units, so the mark is exactly the one in logo.svg.

Writes design-asset/print/:
  rozelle-seal-wine.svg / .pdf / .png     one colour, wine: white, cream and kraft bags and boxes
  rozelle-seal-white.svg / .pdf / .png    one colour, white: black, navy and wine bags and boxes
  rozelle-seal-black.svg / .pdf / .png    one colour, black: rubber stamps, foil, blind embossing, newspaper
  rozelle-seal-2colour.svg / .pdf / .png  wine with an ivory mark and stitch: any bag colour, two inks
  rozelle-seal-gold.svg / .pdf / .png     one colour, the brand's thread gold: gold foil or metallic ink on wine, black and kraft
PDFs are vector at 60 mm across (they scale without loss); PNGs are 2400 px with a clear background."""
import math, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from brand import WINE, IVORY, GOLD, ASSETS, MARK_SOURCE

OUT = ASSETS / 'print'
WHITE, BLACK = '#ffffff', '#000000'

logo = MARK_SOURCE.read_text(encoding='utf8')
MARK = re.search(r'<path d="([^"]*)"', logo).group(1)   # the rose and needle; the rest of logo.svg is the wordmark
# Same placement as the website seal (tools/emblem.py), in its 400-unit square.
S, W, H = 0.43, 405, 598
tx, ty = 200 - W * S / 2 + 4, 200 - H * S / 2 + 2
k = 1 / S
CX, CY = (200 - tx) * k, (200 - ty) * k          # the seal's centre in logo units


def pt(r, a):
    return f'{CX + math.cos(a) * r * k:.2f} {CY + math.sin(a) * r * k:.2f}'


def circle(r):
    return f'M{pt(r, 0)}A{r * k:.2f} {r * k:.2f} 0 1 0 {pt(r, math.pi)}A{r * k:.2f} {r * k:.2f} 0 1 0 {pt(r, 0)}Z'


def dash(r1, r2, a0, a1):
    return (f'M{pt(r2, a0)}A{r2 * k:.2f} {r2 * k:.2f} 0 0 1 {pt(r2, a1)}'
            f'L{pt(r1, a1)}A{r1 * k:.2f} {r1 * k:.2f} 0 0 0 {pt(r1, a0)}Z')


# Ring 185-195 (merrow edge), gap, patch to 179; dashes 161.2-164.8 (3.6 units, 0.25 mm at 28 mm across).
N, DUTY = 60, .58
dashes = ''.join(dash(161.2, 164.8, (i + (1 - DUTY) / 2) / N * 2 * math.pi - math.pi / 2, (i + (1 + DUTY) / 2) / N * 2 * math.pi - math.pi / 2) for i in range(N))
SEAL = circle(195) + circle(185) + circle(179) + dashes + MARK
VB = f'{CX - 200 * k:.2f} {CY - 200 * k:.2f} {400 * k:.2f} {400 * k:.2f}'


def svg(ink, under=None, size='60mm'):
    base = f'<path d="{circle(179)}" fill="{under}"/>' if under else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="{VB}">'
            f'<title>Rozelle Embroidery seal</title>{base}<path d="{SEAL}" fill="{ink}" fill-rule="evenodd"/></svg>\n')


VERSIONS = {'wine': (WINE, None), 'white': (WHITE, None), 'black': (BLACK, None), '2colour': (WINE, IVORY), 'gold': (GOLD, None)}

if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')
        g = b.new_page(viewport={'width': 2400, 'height': 2400})
        for name, (ink, under) in VERSIONS.items():
            s = svg(ink, under)
            (OUT / f'rozelle-seal-{name}.svg').write_text(s, encoding='utf8')
            g.set_content(f'<style>@page{{size:60mm 60mm;margin:0}}html,body{{margin:0}}svg{{display:block}}</style>{s}')
            g.pdf(path=str(OUT / f'rozelle-seal-{name}.pdf'), width='60mm', height='60mm', print_background=True)
            g.set_content(f'<body style="margin:0;background:transparent">{svg(ink, under, "2400px")}')
            g.screenshot(path=str(OUT / f'rozelle-seal-{name}.png'), clip={'x': 0, 'y': 0, 'width': 2400, 'height': 2400}, omit_background=True)
            print(name)
        b.close()
