"""Gives every photograph the same studio look, and saves it at the two sizes the site uses.

Put the original in photos/<name>.<jpg|webp|png>, add a crop below if it needs one, then run from the project folder:
    python tools/photos.py            all photographs
    python tools/photos.py name ...   only these
The look: neutral whites, deep soft blacks, slightly muted colour, and light that falls off towards the edges.
Only two shapes are used, 3:2 and 4:5, plus squares. Skin and fabric are not retouched."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps

SRC, OUT = Path('photos'), Path('src/assets/img')
# name: (shape, centre x, centre y, share of the picture kept, exposure)
CROP = {
    'machine-dark': (3 / 2, .5, .5, 1, 1), 'cap-sewing': (4 / 5, .5, .5, 1, 1), 'needles': (3 / 2, .5, .5, 1, 1),
    'raised-bird': (3 / 2, .5, .5, 1, 1), 'knit-letter': (4 / 5, .5, .5, 1, 1),
    'scrubs': (4 / 5, .5, .42, 1, 1),
}

# Close-ups of thread on cloth, shown across the whole screen: kept at 2400 px, with the weave and the twist of the thread brought forward.
TEXTURE = {'raised-bird'}

def texture(im):
    import cv2
    from PIL import ImageFilter
    # First take out the grain of the photograph, keeping edges, so sharpening brings out thread and weave, not noise.
    a = cv2.fastNlMeansDenoisingColored(np.asarray(im)[:, :, ::-1].copy(), None, 3, 3, 5, 15)
    im = Image.fromarray(a[:, :, ::-1])
    # Small radius: the twist in each thread and the weave of the cloth. Middle radius: the raised stitches stand off the cloth.
    im = im.filter(ImageFilter.UnsharpMask(radius=0.9, percent=45, threshold=3))
    im = im.filter(ImageFilter.UnsharpMask(radius=2.4, percent=30, threshold=2))
    return im.filter(ImageFilter.UnsharpMask(radius=24, percent=16, threshold=0))

def crop(im, shape, cx, cy, keep):
    w, h = im.size
    cw, ch = (w, w / shape) if w / h < shape else (h * shape, h)
    cw, ch = cw * keep, ch * keep
    x, y = min(max(cx * w - cw / 2, 0), w - cw), min(max(cy * h - ch / 2, 0), h - ch)
    return im.crop((round(x), round(y), round(x + cw), round(y + ch)))

def grade(im, exposure=1):
    a = (np.asarray(im, np.float32) / 255) ** 2.2
    # Pull any colour cast half of the way back to neutral, judged by the brighter, greyer parts.
    lum = a @ np.array([.2126, .7152, .0722], np.float32); sat = a.max(2) - a.min(2)
    m = (lum > np.percentile(lum, 55)) & (sat < np.percentile(sat, 45))
    if m.sum() > 500:
        g = a[m].mean(0); a *= np.clip((g.mean() / np.maximum(g, 1e-4)) ** .5, .86, 1.16)
    # Same brightness range for all of them, without flattening pictures that are meant to be dark.
    lo, hi = np.percentile(lum, .6), np.percentile(lum, 99.3)
    a = (a - lo * .85) / max(hi * 1.04 - lo * .85, .25) * exposure
    a = np.clip(a, 0, None); a = a / (1 + np.maximum(a - .8, 0) * .6)
    y = (a @ np.array([.2126, .7152, .0722], np.float32))[..., None]
    a = np.clip(y + (a - y) * .84, 0, 1) ** (1 / 2.2)
    a = a * .72 + (a * a * (3 - 2 * a)) * .28
    h, w = a.shape[:2]; v, u = np.mgrid[0:h, 0:w]
    r = np.hypot((u / w - .48) * 1.05, (v / h - .44))
    a *= (1 - .3 * np.clip((r - .28) / .5, 0, 1) ** 1.6)[..., None]
    return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))

if __name__ == '__main__':
    only = set(sys.argv[1:])
    # Folders hold other things: try/ (garments for tools/tryon.py) and retired/ (photos the site no longer shows).
    for f in sorted(p for p in SRC.iterdir() if p.is_file()):
        n = f.stem
        if only and n not in only: continue
        im = ImageOps.exif_transpose(Image.open(f)).convert('RGB'); c = CROP.get(n)
        if c: im = crop(im, *c[:4])
        fine = n in TEXTURE; top = 3200 if fine else 1600
        if im.width > top: im = im.resize((top, round(top * im.height / im.width)), Image.LANCZOS)
        im = grade(im, c[4] if c else 1)
        # Texture is added at each size after scaling, so it matches the pixels people see, and saved with less compression.
        # Wide close-ups get a 3200 px size too, scaled up here with care rather than stretched by the browser.
        for w in ((800, 1600, 2400, 3200) if fine else (800, 1600)):
            out = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
            if fine: out = texture(out)
            out.save(OUT / f'{n}-{w}.webp', quality=87 if fine else 80, method=6)
        print(n, im.size)
    # The 1200 px size and the smaller AVIF copies that pages offer first (see tools/avif.py).
    import runpy; runpy.run_path(str(Path(__file__).with_name('avif.py')), run_name='__main__')
