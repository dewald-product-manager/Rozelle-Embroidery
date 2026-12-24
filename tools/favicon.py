"""Draws the Rozelle favicon from the main logo's own mark (the spiral rose and the needle), and writes every icon file.

    python tools/favicon.py

The header logo, the seal in the footer and the browser tab all show the same rose and needle.
Favicons are read at 16 to 32 pixels, so each size gets the drawing it can hold:
- 32 and 48 px: the logo mark in ivory on a wine disc, its line thickened until every stroke is at least a pixel and a half;
- 16 px: only the heart of the rose, a bold two-turn spiral, because the full mark turns to mush at that size;
- home-screen icons: the mark at the logo's own fine weight on a full wine square (the phone rounds the corners).
A wine disc with an ivory mark shows on both light and dark tabs, so one drawing serves both.
Only the ICO is linked from the pages: browsers prefer an SVG favicon at every size, which would show the full mark at 16 px.
Writes src/assets/img/favicon.svg (for reference), favicon.ico (16, 32, 48), icon-180.png, icon-192.png, icon-512.png and icon-mask.png."""
import base64, io, math, re
from pathlib import Path
from PIL import Image

OUT = Path('src/assets/img')
WINE, IVORY = '#961732', '#fbf6f2'
MARK = re.search(r'<path d="([^"]*)"', (OUT / 'logo.svg').read_text(encoding='utf8')).group(1)  # the first path is the rose and needle
CX, CY, H = 202, 299, 598   # the mark's centre and height, in logo units


def mark(weight):
    return f'<path d="{MARK}" fill="{IVORY}" stroke="{IVORY}" stroke-width="{weight}" stroke-linejoin="round"/>'


def disc(weight=30):
    """The tab icon: the mark on a wine disc, with room round it so the disc reads as a seal."""
    r = H * .66
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{CX - r} {CY - r} {2 * r} {2 * r}">'
            f'<circle cx="{CX}" cy="{CY}" r="{r}" fill="{WINE}"/>{mark(weight)}</svg>')


def square(fill, weight=10):
    """Home-screen icons: a full wine square, the mark taking up `fill` of its height."""
    r = H / fill / 2
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{CX - r} {CY - r} {2 * r} {2 * r}">'
            f'<rect x="{CX - r}" y="{CY - r}" width="{2 * r}" height="{2 * r}" fill="{WINE}"/>{mark(weight)}</svg>')


def spiral():
    """The 16 px icon: the heart of the rose as one bold spiral, wide enough that each turn keeps a clear gap."""
    w, turns, r0 = 1.7, 1.75, .9
    b = w * 1.95 / (2 * math.pi)
    pts = []
    for i in range(85):
        t = i / 84 * turns * 2 * math.pi
        r, a = r0 + b * t, -math.pi / 2 + t
        pts.append(f'{8 + r * math.cos(a):.2f} {7.4 + r * math.sin(a):.2f}')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="{WINE}"/>'
            f'<path d="M{" L".join(pts)}" fill="none" stroke="{IVORY}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def render(page, s, size):
    u = 'data:image/svg+xml;base64,' + base64.b64encode(s.encode()).decode()
    page.set_content(f'<body style="margin:0;background:transparent"><img src="{u}" style="display:block;width:{size}px;height:{size}px">')
    page.wait_for_timeout(120)
    return Image.open(io.BytesIO(page.screenshot(clip={'x': 0, 'y': 0, 'width': size, 'height': size}, omit_background=True))).convert('RGBA')


if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    (OUT / 'favicon.svg').write_text(disc(), encoding='utf8')
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')
        g = b.new_page(viewport={'width': 600, 'height': 600})
        # Drawn large, then scaled down, so the edges are smoothed evenly.
        ico = [render(g, spiral(), 256).resize((16, 16), Image.LANCZOS),
               render(g, disc(30), 256).resize((32, 32), Image.LANCZOS),
               render(g, disc(24), 288).resize((48, 48), Image.LANCZOS)]
        ico[2].save(OUT / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)], append_images=ico[:2])  # saved from the largest, or Pillow drops the bigger sizes
        render(g, square(.62, 12), 360).resize((180, 180), Image.LANCZOS).convert('RGB').save(OUT / 'icon-180.png')
        render(g, square(.62, 12), 384).resize((192, 192), Image.LANCZOS).convert('RGB').save(OUT / 'icon-192.png')
        render(g, square(.64, 8), 512).convert('RGB').save(OUT / 'icon-512.png')
        # Maskable: the launcher may crop to a circle of 80 %, so the mark stays well inside it.
        render(g, square(.5, 9), 512).convert('RGB').save(OUT / 'icon-mask.png')
        b.close()
    print('favicon files written')
