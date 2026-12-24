"""Builds design-asset/: every Rozelle brand file in one folder, in the shared palette (tools/brand.py).

    python tools/design-assets.py

Runs, in order: tools/emblem.py and tools/favicon.py (both also feed the website), tools/print-seal.py,
tools/stationery.py and tools/office.py. Then it adds the logo in every colour, the emblem, the favicon set and a palette sheet,
and writes design-asset/README.md.

design-asset/
  logo/        the full logo and the mark alone, in wine, oxblood, ivory, white and black: SVG, PDF and 2400 px PNG
  emblem/      the stitched seal from the website footer: SVG and 1600 px PNG
  print/       the flat seal for bags, boxes, tags, stamps and foil (tools/print-seal.py)
  stationery/  business cards and print sheets, letterhead, quote (Word and Excel), invoice (Word and browser),
               email signatures (tools/stationery.py, tools/office.py)
  favicon/     favicon.ico and the home-screen icons, as the website serves them
  palette/     palette.pdf and palette.png, the brand colours with where each one goes"""
import re, runpy, shutil, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from brand import (WINE, WINE_DEEP, OXBLOOD, NIGHT, PAPER, LINEN, IVORY, GOLD, GOLD_SOFT, INK, SOFT,
                   ROOT, ASSETS, MARK_SOURCE, PALETTE)

TOOLS = Path(__file__).parent
IMG = ROOT / 'src/assets/img'
FONTS = ROOT / 'src/assets/fonts'

LOGO = MARK_SOURCE.read_text(encoding='utf8')
MARK_D = re.search(r'<path d="([^"]*)"', LOGO).group(1)   # the first path is the rose and needle
COLOURS = {'wine': WINE, 'oxblood': OXBLOOD, 'ivory': IVORY, 'white': '#ffffff', 'black': '#000000'}


def logo_svg(colour):
    return LOGO.replace(f'fill="{WINE}"', f'fill="{colour}"')


def mark_svg(colour):
    # The rose and needle alone, trimmed to its own box (the logo's first 405 x 599 units).
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="405" height="599" viewBox="0 0 405 599">'
            f'<title>Rozelle Embroidery</title><path d="{MARK_D}" fill="{colour}"/></svg>\n')


def palette_html():
    font = f"""@font-face {{ font-family: Bellefair; src: url('{(FONTS / 'bellefair.woff2').as_uri()}'); }}
@font-face {{ font-family: Jost; font-weight: 300 700; src: url('{(FONTS / 'jost.woff2').as_uri()}'); }}"""
    light = {PAPER, LINEN, IVORY, GOLD_SOFT}
    chips = ''.join(
        f'<li><b style="background:{hex_}{";box-shadow:inset 0 0 0 1px #e4dad0" if hex_ in light else ""}"></b>'
        f'<h3>{name}</h3><code>{hex_.upper()}</code><code>{rgb(hex_)}</code><p>{use}</p></li>'
        for name, hex_, use in PALETTE)
    support = ''.join(f'<li><i style="background:{h}"></i>{n} <code>{h.upper()}</code></li>' for n, h in
                      [('Wine deep', WINE_DEEP), ('Ivory', IVORY), ('Soft gold', GOLD_SOFT), ('Ink', INK), ('Small print', SOFT)])
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>{font}
@page {{ size: A4 landscape; margin: 0; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
body {{ width: 297mm; height: 210mm; padding: 16mm 18mm; background: {PAPER}; font: 9pt/1.5 Jost, Arial, sans-serif; color: {INK}; position: relative; }}
header {{ display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 6mm; margin-bottom: 9mm;
  background: repeating-linear-gradient(90deg, {GOLD} 0 2.2mm, transparent 2.2mm 3.6mm) 0 100% / 100% .35mm no-repeat; }}
header svg {{ width: 62mm; height: auto; }}
h1 {{ font: 22pt Bellefair, Georgia, serif; color: {OXBLOOD}; }}
ul {{ list-style: none; }}
.main {{ display: grid; grid-template-columns: repeat(6, 1fr); gap: 5mm; }}
.main b {{ display: block; height: 52mm; border-radius: 1.5mm; margin-bottom: 4mm; }}
h3 {{ font: 14pt Bellefair, Georgia, serif; color: {OXBLOOD}; margin-bottom: 1mm; }}
code {{ display: block; font: 500 8pt Jost, Arial, sans-serif; letter-spacing: .04em; color: {SOFT}; }}
.main p {{ margin-top: 2mm; font-size: 8.5pt; }}
.support {{ display: flex; gap: 8mm; margin-top: 10mm; font-size: 8.5pt; }}
.support i {{ display: inline-block; width: 5mm; height: 5mm; border-radius: 50%; vertical-align: -1.2mm; margin-right: 2mm; box-shadow: inset 0 0 0 1px rgb(0 0 0 / .08); }}
.support code {{ display: inline; margin-left: 1mm; }}
.rules {{ position: absolute; left: 18mm; right: 18mm; bottom: 14mm; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8mm; font-size: 8.5pt; }}
.rules h4 {{ font: 500 8pt Jost, Arial, sans-serif; color: {WINE}; margin-bottom: 1mm; }}
</style></head><body>
<header>{logo_svg(WINE).replace('<svg width="2472" height="599"', '<svg')}<h1>Colour</h1></header>
<ul class="main">{chips}</ul>
<ul class="support"><li style="color:{SOFT}">Supporting tones</li>{support}</ul>
<div class="rules">
  <div><h4>Mostly light</h4><p>Paper and linen carry most of every page. Wine is the one strong colour, used for the logo, headings and the main button.</p></div>
  <div><h4>Gold is thread</h4><p>Use gold only for stitch lines, fine rules and small marks. Never use it for a large fill or a headline.</p></div>
  <div><h4>Dark grounds</h4><p>On night and oxblood, set the logo in ivory and the stitch lines in gold. Never put wine on night.</p></div>
</div></body></html>"""


def rgb(h):
    return 'RGB ' + ' '.join(str(int(h[i:i + 2], 16)) for i in (1, 3, 5))


README = """# Rozelle Embroidery design assets

All the brand files in one place. They are built from `tools/` with one command:

```
python tools/design-assets.py
```

Everything is drawn from the website's own logo, fonts and colours (`tools/brand.py`), so a change there reaches every file.

| Folder | What is in it | Use it for |
|---|---|---|
| `logo/` | The full logo (`rozelle-logo-*`) and the rose and needle alone (`rozelle-mark-*`), in wine, oxblood, ivory, white and black. SVG, PDF and 2400 px PNG. | Wine on light grounds. Ivory or white on wine, oxblood and photos. Black for one-colour print. |
| `emblem/` | The stitched seal from the website footer. SVG and a 1600 px PNG. | Screens and social media. It uses light and shading, so do not send it to a printer. |
| `print/` | The flat seal in wine, white, black, gold and two colours. SVG, PDF and PNG. See `print/README.md`. | Bags, boxes, swing tags, stickers, rubber stamps and gold foil. |
| `stationery/` | Business cards (Rosa, Theuns and a shared card) with print-ready sheets, the letterhead (PDF, Word and browser), the quote (Word and Excel), the invoice (Word and browser) and email signatures. See `stationery/README.md`. | Printing, quotes and everyday mail. |
| `favicon/` | `favicon.ico` (16, 32 and 48 px) and the 180, 192 and 512 px home-screen icons. | The website already serves these. They are here for other platforms. |
| `palette/` | `palette.pdf` and `palette.png`: the brand colours and where each one goes. | Briefing printers, signwriters and other designers. |

## Colour

| Name | Hex | Use |
|---|---|---|
""" + ''.join(f'| {n} | `{h}` | {u} |\n' for n, h, u in PALETTE) + """
Most of every page is paper and linen, and wine is the one strong colour. Gold is thread: stitch lines, fine rules and small marks, never a fill.

## Type

The display face is **Bellefair** (headings, names, totals) and the body face is **Jost** (everything else). Both are free on Google Fonts, under the SIL Open Font License, and are included in `stationery/fonts/`. Install the `.ttf` files there on any computer that uses the Excel quote.

Design work by Krafted.
"""


def main():
    from playwright.sync_api import sync_playwright
    from PIL import Image
    import os
    os.chdir(ROOT)
    for tool in ('emblem.py', 'favicon.py', 'print-seal.py', 'stationery.py', 'office.py'):
        print('--', tool)
        runpy.run_path(str(TOOLS / tool), run_name='__main__')

    for d in ('logo', 'emblem', 'favicon', 'palette'):
        (ASSETS / d).mkdir(parents=True, exist_ok=True)
    for f in ('favicon.ico', 'favicon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-mask.png'):
        shutil.copy(IMG / f, ASSETS / 'favicon' / f)
    shutil.copy(IMG / 'emblem.svg', ASSETS / 'emblem/rozelle-emblem.svg')

    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')
        g = b.new_page(viewport={'width': 2400, 'height': 2400})
        shot = '<body style="margin:0;background:transparent">{}</body>'
        for name, colour in COLOURS.items():
            for kind, svg, w, h, mm in (('logo', logo_svg(colour), 2472, 599, (120, 29.07)),
                                        ('mark', mark_svg(colour), 405, 599, (27.05, 40))):
                stem = ASSETS / 'logo' / f'rozelle-{kind}-{name}'
                stem.with_suffix('.svg').write_text(svg, encoding='utf8')
                g.set_content(f'<style>@page{{size:{mm[0]}mm {mm[1]}mm;margin:0}}html,body{{margin:0}}svg{{display:block;width:100%;height:auto}}</style>{svg}')
                g.pdf(path=str(stem.with_suffix('.pdf')), width=f'{mm[0]}mm', height=f'{mm[1]}mm', print_background=True)
                pw, ph = (2400, round(2400 * h / w)) if w > h else (round(2400 * w / h), 2400)
                g.set_viewport_size({'width': pw, 'height': ph})
                g.set_content(shot.format(svg.replace(f'width="{w}" height="{h}"', f'width="{pw}" height="{ph}"')))
                g.screenshot(path=str(stem.with_suffix('.png')), clip={'x': 0, 'y': 0, 'width': pw, 'height': ph}, omit_background=True)
                g.set_viewport_size({'width': 2400, 'height': 2400})
        emblem = (IMG / 'emblem.svg').read_text(encoding='utf8')
        big = b.new_page(viewport={'width': 800, 'height': 800}, device_scale_factor=2)
        big.set_content(f'<body style="margin:0;background:transparent"><div style="width:800px;height:800px">{emblem}</div></body>')
        big.evaluate("document.querySelector('svg').setAttribute('width', 800), document.querySelector('svg').setAttribute('height', 800)")
        big.screenshot(path=str(ASSETS / 'emblem/rozelle-emblem.png'), clip={'x': 0, 'y': 0, 'width': 800, 'height': 800}, omit_background=True)

        sheet = b.new_page(viewport={'width': 1123, 'height': 794}, device_scale_factor=2)
        html = ASSETS / 'palette/_palette.html'
        html.write_text(palette_html(), encoding='utf8')
        sheet.goto(html.as_uri()); sheet.evaluate('document.fonts.ready'); sheet.wait_for_timeout(300)
        sheet.screenshot(path=str(ASSETS / 'palette/palette.png'))
        sheet.emulate_media(media='print')
        sheet.pdf(path=str(ASSETS / 'palette/palette.pdf'), print_background=True, prefer_css_page_size=True)
        html.unlink()
        b.close()
    (ASSETS / 'README.md').write_text(README, encoding='utf8')
    print('design-asset/ written')


if __name__ == '__main__':
    main()
