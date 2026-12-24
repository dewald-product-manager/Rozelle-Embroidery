"""Turn the try-on garment photos into recolourable layers for the design studio and the quote page.

Reads   photos/try/<key>.png  (a light grey garment on flat chroma green, see docs/image-prompts-tryon.md)
Writes  src/assets/img/try/<key>.webp  1000 x 1000, grey shading in RGB, the garment's outline in alpha
        src/assets/img/try/<key>-hd.webp  the same at 2000 x 2000, for large screens, the close-up and downloads
        src/assets/img/try/try.json    for each garment: middle grey, board units per cm, logo places

Run:    python tools/tryon.py            every photo in photos/try
        python tools/tryon.py polo cap   only these

The site recolours the grey to each fabric in the browser, so one photo serves every colour.
Places are fractions of the garment's outline, so they hold for any photo framed as the prompts ask.
Check them on /design/ (Try it on) and adjust FRACTIONS below if a logo sits in the wrong spot.
"""
import json, sys, hashlib
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'photos' / 'try', ROOT / 'src' / 'assets' / 'img' / 'try'
BOARD, FILL = 1000, 0.86  # the garment fills 86% of the board on its longer side
HD_SCALE = 2              # <key>-hd.webp is the same board at 2000 x 2000

# Real width of the whole garment outline in cm (sleeve to sleeve, or strap to strap), then each place:
# name, x and y as fractions of the outline box, the usual logo width in cm, and the most height that fits there in cm
# (the clear space between seams, flaps, strings, buttons and folds). A tall logo starts smaller so it stays inside.
# Names match GARMENTS in src/assets/js/studio-parts.js, so quotes read the same with or without photos.
#
# Scale. The photos draw bodies a little narrow and details a little large: a polo placket is 4% of the outline,
# a scrub pocket 17%. So the real width is set between the two readings, measured on each photo (22 Dec 2026):
# the body at the chest against a size M (tee 52 cm, polo 53, hoodie 56, jacket 58, scrubs 54, chef 58, vest 62),
# and a detail of known size (placket 3.2 cm, drawstrings 9 cm apart, chest pocket 13 cm, kangaroo pocket 32 cm).
#
# Places follow the usual trade guides, checked against each photo's own seams, buttons and edges:
# - Left chest: 7.5 to 10 cm wide, centred about 10 cm from the centre front, level with the bottom of a placket
#   (18 to 23 cm below the shoulder at the neck), at least 3 cm clear of a placket, zip, string or button row.
# - Centre chest on a tee: top edge 7 to 10 cm below the collar. On a hoodie: below the string ends, above the pocket.
# - Sleeve: centred on the sleeve, about 3 cm above the hem, 5 to 8 cm wide.
# - Work shirt: on the pocket face below the flap, or above the flap with 2 cm clear; names go above the right pocket.
# - Scrubs: logo just above the left pocket, name and title on the right chest, both clear of the V-neck.
# - Chef jacket: between the button row and the armhole seam, between the first and second buttons.
# - Reflective vest: above the tape, never on it.
# - Cap front: up to 10 to 11 cm wide and 5.5 cm high, bottom about 2 cm above the brim. Side panels are left out:
#   in a front view they turn away, so a flat logo there cannot look real.
# - Beanie cuff: at most 5 cm high, centred in the folded cuff. Towel: 2.5 cm above the dobby border, or a slim mark on it.
# - Tote: 15 to 20 cm wide, at least 2.5 cm below the top; or small in the lower corner, clear of the strap tabs.
# - Apron bib: centred about 10 cm below the top edge. Backpack: on the front pocket below its zip, or the upper panel.
FRACTIONS = {
    'tee':      (88, [('Left chest', .615, .295, 9, 8), ('Centre chest', .5, .275, 20, 16), ('Right chest', .385, .295, 9, 8), ('Right sleeve', .105, .35, 7, 5)]),
    'polo':     (84, [('Left chest', .615, .30, 9, 8), ('Right chest', .385, .30, 9, 8), ('Right sleeve', .105, .365, 7, 5)]),
    'hoodie':   (83, [('Centre chest', .5, .53, 18, 13), ('Left chest', .65, .345, 8.5, 8)]),
    'jacket':   (93, [('Left chest', .61, .29, 9, 8), ('Right chest', .39, .29, 9, 8), ('Right sleeve', .095, .36, 7, 6)]),
    'work':     (81, [('Left pocket', .67, .42, 8, 8), ('Above left pocket', .67, .23, 8, 5), ('Right pocket', .33, .42, 8, 8), ('Above right pocket', .33, .23, 8, 5)]),
    'cap':      (26, [('Front', .5, .435, 10, 5.5)]),
    'beanie':   (23, [('Cuff', .5, .79, 8, 5)]),
    'tote':     (38, [('Centre', .5, .68, 18, 18), ('Lower corner', .8, .885, 7, 6)]),
    'apron':    (78, [('Bib', .5, .175, 10, 9), ('Pocket', .49, .53, 12, 9)]),
    'scrubs':   (89, [('Left chest', .67, .245, 7.5, 5), ('Right chest', .33, .25, 8, 4.5), ('Pocket', .67, .40, 7, 7), ('Right sleeve', .11, .355, 6, 4.5)]),
    'chef':     (96, [('Left chest', .73, .25, 8, 7), ('Right chest', .27, .25, 8, 7), ('Left sleeve', .9, .36, 7, 6)]),
    'vest':     (64, [('Left chest', .70, .30, 8, 8), ('Right chest', .30, .30, 8, 8)]),
    'towel':    (35, [('Above the border', .5, .545, 12, 6), ('On the border', .5, .768, 14, 3)]),
    'backpack': (32, [('Front pocket', .5, .76, 10, 9), ('Top', .5, .345, 9, 8)]),
}


def cut(path):
    """Grey garment on green -> (luminance, alpha) arrays, cropped to the garment."""
    rgb = np.asarray(Image.open(path).convert('RGB'), dtype=np.float32)
    h, w, _ = rgb.shape
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    green = g - np.maximum(r, b)                       # how much greener than grey each pixel is
    p = max(8, min(h, w) // 40)
    corners = np.concatenate([green[:p, :p].ravel(), green[:p, -p:].ravel(), green[-p:, :p].ravel(), green[-p:, -p:].ravel()])
    bg = float(np.median(corners))
    if bg < 40:
        raise SystemExit(f'{path.name}: the background is not green enough to cut out (corner greenness {bg:.0f}). Regenerate it on #00B140.')
    alpha = np.clip((bg * 0.8 - green) / (bg * 0.55), 0, 1)
    # Keep the garment and anything joined to it; drop specks of noise in the background.
    lab, n = ndimage.label(alpha > 0.5)
    if n == 0:
        raise SystemExit(f'{path.name}: no garment found.')
    sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= sizes.max() * 0.02])
    keep = ndimage.binary_dilation(keep, iterations=3)
    alpha = alpha * keep
    # Pull the edge in by a pixel so no green fringe is left, then soften it.
    a_img = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    alpha = np.asarray(a_img, dtype=np.float32) / 255
    # Remove green spill from the edges, then take the grey.
    g2 = np.where(green > 0, np.maximum(r, b), g)
    lum = 0.299 * r + 0.587 * g2 + 0.114 * b
    ys, xs = np.nonzero(alpha > 0.05)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    return lum[y0:y1, x0:x1], alpha[y0:y1, x0:x1]


def build(key):
    src = next((SRC / f'{key}{e}' for e in ('.png', '.jpg', '.jpeg', '.webp') if (SRC / f'{key}{e}').exists()), None)
    if not src:
        return None
    lum, alpha = cut(src)
    h, w = lum.shape
    k = BOARD * FILL / max(w, h)
    W, H = max(1, round(w * k)), max(1, round(h * k))
    ox, oy = (BOARD - W) // 2, (BOARD - H) // 2
    L = Image.fromarray(np.clip(lum, 0, 255).astype(np.uint8)).resize((W, H), Image.LANCZOS)
    A = Image.fromarray((alpha * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS)
    out = Image.new('RGBA', (BOARD, BOARD), (0, 0, 0, 0))
    layer = Image.merge('RGBA', (L, L, L, A))
    out.paste(layer, (ox, oy))
    OUT.mkdir(parents=True, exist_ok=True)
    dest = OUT / f'{key}.webp'
    out.save(dest, 'WEBP', quality=88, method=6)
    # The same board at twice the size, for large screens, the close-up and downloads. It keeps all the detail the photo
    # has (the 1000 board throws away up to half of it) and lines up exactly with the small board.
    L2 = Image.fromarray(np.clip(lum, 0, 255).astype(np.uint8)).resize((W * HD_SCALE, H * HD_SCALE), Image.LANCZOS)
    if max(w, h) < max(W, H) * HD_SCALE:  # enlarged past the photo: a light sharpen brings back the knit
        L2 = L2.filter(ImageFilter.UnsharpMask(radius=1.4, percent=45, threshold=2))
    A2 = Image.fromarray((alpha * 255).astype(np.uint8)).resize((W * HD_SCALE, H * HD_SCALE), Image.LANCZOS)
    hd = Image.new('RGBA', (BOARD * HD_SCALE, BOARD * HD_SCALE), (0, 0, 0, 0))
    hd.paste(Image.merge('RGBA', (L2, L2, L2, A2)), (ox * HD_SCALE, oy * HD_SCALE))
    hd_dest = OUT / f'{key}-hd.webp'
    hd.save(hd_dest, 'WEBP', quality=86, method=6)
    # A small picture for the garment buttons in the studio, cropped to the garment.
    th = out.crop((ox - 8, oy - 8, ox + W + 8, oy + H + 8)) if W < BOARD - 16 and H < BOARD - 16 else out.copy()
    th.thumbnail((320, 320), Image.LANCZOS)  # sharp on a phone at 160 px; the quote page recolours it for its cards
    pad = Image.new('RGBA', (320, 320), (0, 0, 0, 0)); pad.paste(th, ((320 - th.width) // 2, (320 - th.height) // 2))
    pad.save(OUT / f'{key}-thumb.webp', 'WEBP', quality=80, method=6)
    a, l = np.asarray(A, dtype=np.float32) / 255, np.asarray(L, dtype=np.float32)
    mid = float(np.median(l[a > 0.9])) if (a > 0.9).any() else 180.0
    real, places = FRACTIONS[key]
    spec = {
        'mid': round(mid, 1),
        'perCm': round(W / real, 2),
        'places': [[n, round(ox + fx * W), round(oy + fy * H), cm, tall] for n, fx, fy, cm, tall in places],
        'v': hashlib.md5(dest.read_bytes()).hexdigest()[:8],
        'hd': hashlib.md5(hd_dest.read_bytes()).hexdigest()[:8],
    }
    print(f'{key:9} {src.name:16} -> {W}x{H} on the board, middle grey {mid:.0f}, {spec["perCm"]} units per cm')
    return spec


def main(keys):
    man_path = OUT / 'try.json'
    manifest = json.loads(man_path.read_text()) if man_path.exists() else {}
    keys = keys or [k for k in FRACTIONS if any((SRC / f'{k}{e}').exists() for e in ('.png', '.jpg', '.jpeg', '.webp'))]
    unknown = [k for k in keys if k not in FRACTIONS]
    if unknown:
        raise SystemExit(f'Unknown garment: {", ".join(unknown)}. Use one of: {", ".join(FRACTIONS)}')
    if not keys:
        print(f'No photos in {SRC}. Save them as photos/try/<garment>.png, for example photos/try/polo.png.')
    for key in keys:
        spec = build(key)
        if spec:
            manifest[key] = spec
        else:
            print(f'{key:9} no photo found in photos/try')
    OUT.mkdir(parents=True, exist_ok=True)
    man_path.write_text(json.dumps(manifest, indent=1))
    print(f'{len(manifest)} garment photo(s) in {man_path.relative_to(ROOT)}. Run node build.mjs to publish.')


if __name__ == '__main__':
    main(sys.argv[1:])
