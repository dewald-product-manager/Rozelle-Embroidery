"""Smaller copies of every picture for faster pages.

For each picture in src/assets/img that comes in sizes (name-800.webp, name-1600.webp and so on), this writes:
- name-1200.webp, from the 1600 copy, so phones and half-width layouts on sharp screens need not fetch 1600;
- name-400.webp, from the 800 copy, for thumbnails in lists;
- an AVIF copy of every size (name-800.avif ...). AVIF is about half the size of WebP for the same look.
pic() in src/lib.mjs offers the AVIF copies first when they exist, and WebP to browsers without AVIF.

Run after tools/photos.py, tools/marks.py or any tool that makes pictures: python tools/avif.py
Only missing or out-of-date copies are made, so it is quick to run again. python tools/avif.py --all remakes every copy.
"""
import re, sys
from pathlib import Path
from PIL import Image

IMG = Path(__file__).resolve().parent.parent / 'src' / 'assets' / 'img'
SIZED = re.compile(r'^(?P<name>.+)-(?P<w>\d{3,4})\.webp$')
AVIF_Q, WEBP_Q = 55, 82
force = '--all' in sys.argv

def stale(out, src):
    return force or not out.exists() or out.stat().st_mtime < src.stat().st_mtime

made = 0
names = {}
for f in IMG.glob('*.webp'):
    m = SIZED.match(f.name)
    if m: names.setdefault(m['name'], set()).add(int(m['w']))

for name, widths in sorted(names.items()):
    # The in-between size, for pictures that come at 800 and 1600.
    if {800, 1600} <= widths:
        src, out = IMG / f'{name}-1600.webp', IMG / f'{name}-1200.webp'
        if stale(out, src):
            im = Image.open(src); im.load()
            im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS).save(out, 'WEBP', quality=WEBP_Q, method=6)
            made += 1
        widths.add(1200)
    # The thumbnail size, for pictures shown small in a list (journal, services, related services).
    if 800 in widths:
        src, out = IMG / f'{name}-800.webp', IMG / f'{name}-400.webp'
        if stale(out, src):
            im = Image.open(src); im.load()
            im.resize((400, round(im.height * 400 / im.width)), Image.LANCZOS).save(out, 'WEBP', quality=WEBP_Q, method=6)
            made += 1
        widths.add(400)
    for w in sorted(widths):
        src, out = IMG / f'{name}-{w}.webp', IMG / f'{name}-{w}.avif'
        if stale(out, src):
            im = Image.open(src); im.load()
            im.save(out, 'AVIF', quality=AVIF_Q, speed=6)
            made += 1

webp = sum(f.stat().st_size for f in IMG.glob('*.webp'))
avif = sum(f.stat().st_size for f in IMG.glob('*.avif'))
print(f'{made} copies made. WebP {webp / 1e6:.1f} MB, AVIF {avif / 1e6:.1f} MB in {IMG.name}/')
