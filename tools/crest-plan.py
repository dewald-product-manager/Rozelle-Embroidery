"""Digitises the home page crest by hand, the way a digitiser would, from the same shapes as school() in marks.py.
Tatami fill with a brick pattern for the field, contour fills that follow the book pages and the scroll,
satin columns for the border, spine, chevron and star. The lettering is kept from the traced plan.
Writes src/assets/js/crest-plan.json. Run from the project folder: python tools/crest-plan.py"""
import json, math
from pathlib import Path
import numpy as np
import cv2

OUT = Path('src/assets/js/crest-plan.json')
old = json.loads(OUT.read_text())
W, H, ROW, PAD = old['w'], old['h'], old['row'], old['pad']
S, OX, OY = W / 344, 28, 21           # svg units to plan pixels (the artwork is cropped to x 28..372, y 21..470)
RED, GOLD, WHITE, DARK, NAVY = range(5)
# Real scale: the crest is 10 cm tall, as on a blazer pocket. Values follow common digitising practice:
# fill and satin rows about 0.4 mm apart, tatami stitches about 4 mm long, satin split above 7 mm,
# and underlay sewn first so the top stitching lies flat.
MM = H / 100
FILL, SATIN = 0, 1
out = []

P = lambda x, y: np.array([(x - OX) * S, (y - OY) * S])
def cubic(a, b, c, d, n=80):
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d
def quad(a, b, c, n=80):
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c
def line(a, b, n=40):
    t = np.linspace(0, 1, n)[:, None]
    return a + (b - a) * t
def join(*parts): return np.vstack([parts[0]] + [p[1:] for p in parts[1:]])
def resample(poly, n):
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(poly, axis=0).T))]
    s = np.linspace(0, d[-1], n)
    return np.c_[np.interp(s, d, poly[:, 0]), np.interp(s, d, poly[:, 1])]
def length(poly): return float(np.hypot(*np.diff(poly, axis=0).T).sum())
def add(a, b, k, kind): out.append([round(float(v), 1) for v in (*a, *b)] + [k, kind, ROW])

def stitch_row(row, k, L, off, flip):
    """Needle points along a row: both ends, and a grid every L shifted by `off`, so neighbouring rows make bricks."""
    if flip: row = row[::-1]
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(row, axis=0).T))]
    total = d[-1]
    if total < 2: return
    marks = [0.0] + [s for s in np.arange(off % L, total, L) if 2.5 < s < total - 2.5] + [total]
    pts = np.c_[np.interp(marks, d, row[:, 0]), np.interp(marks, d, row[:, 1])]
    for a, b in zip(pts[:-1], pts[1:]): add(a, b, k, FILL)

BRICK = [0, .4, .8, .2, .6]   # staggered so no diagonal lines form across the fill

def tatami(mask, k, angle, L=4.0 * MM, gap=0.4 * MM):
    """Rows of fill across a shape at one angle, shape by shape, row after row as the machine sews it."""
    n, lab = cv2.connectedComponents(mask.astype(np.uint8))
    parts = sorted(range(1, n), key=lambda i: np.argwhere(lab == i)[:, 0].mean())
    a = math.radians(angle); u = np.array([math.cos(a), math.sin(a)]); v = np.array([-u[1], u[0]])
    R = math.hypot(W, H)
    for i in parts:
        m = lab == i
        flip = False
        for r, t in enumerate(np.arange(-R / 2, R / 2, gap)):
            s = np.arange(-R / 2, R / 2, 0.5)
            pts = np.array([W / 2, H / 2]) + v * t + u[None] * s[:, None]
            xi, yi = np.round(pts[:, 0]).astype(int), np.round(pts[:, 1]).astype(int)
            ok = (xi >= 0) & (yi >= 0) & (xi < W) & (yi < H)
            hit = np.zeros(len(s), bool); hit[ok] = m[yi[ok], xi[ok]]
            if not hit.any(): continue
            edges = np.flatnonzero(np.diff(np.r_[0, hit.astype(int), 0]))
            runs = [(s[e0], s[e1 - 1]) for e0, e1 in zip(edges[::2], edges[1::2]) if e1 - e0 > 3]
            if flip: runs = runs[::-1]
            for s0, s1 in runs:
                row = np.array([np.array([W / 2, H / 2]) + v * t + u * s0, np.array([W / 2, H / 2]) + v * t + u * s1])
                # Grid measured from a fixed origin, so the bricks line up across the whole shape.
                off = (BRICK[r % 5] * L - s0) % L if not flip else (BRICK[r % 5] * L + s1) % L
                stitch_row(row, k, L, off, flip)
            flip = not flip

def contour(A, B, k, L=3.6 * MM, gap=0.4 * MM):
    """Fill between two edges with rows that bend from one edge to the other, like a page or a ribbon."""
    A, B = resample(A, 300), resample(B, 300)
    n = max(2, round(np.hypot(*(A - B).T).max() / gap))
    for j in range(n):
        f = (j + 0.5) / n
        row = A * (1 - f) + B * f
        stitch_row(row, k, L, BRICK[j % 5] * L, j % 2 == 1)

def satin(A, B, k, gap=0.4 * MM, split=7 * MM):
    """Satin across two rails, zigzagging from one to the other. Long stitches are split so they lie flat."""
    n = max(2, round(max(length(A), length(B), length((A[[0, -1]] + B[[0, -1]]) / 2)) / gap))
    A, B = resample(A, n * 2 + 1), resample(B, n * 2 + 1)
    for i in range(n):
        a, b = (A[2 * i], B[2 * i + 1]) if i % 2 == 0 else (B[2 * i], A[2 * i + 1])
        L = float(np.hypot(*(b - a)))
        if L > split:
            m = a + (b - a) * (0.5 + (0.13 if i % 2 else -0.13))
            add(a, m, k, SATIN); add(m, b, k, SATIN)
        else: add(a, b, k, SATIN)

def column(centre, half, k, gap=0.4 * MM, closed=False):
    """Satin along a centre line, stitches square to the line, with the corners already rounded in `centre`."""
    c = resample(centre, max(8, round(length(centre) / gap)))
    t = np.gradient(c, axis=0)
    if closed: t[0] = t[-1] = c[1] - c[-2]
    t /= np.hypot(*t.T)[:, None]
    nrm = np.c_[-t[:, 1], t[:, 0]]
    satin(c + nrm * half, c - nrm * half, k, gap)

def run(poly, k, L=2.5 * MM):
    """Running stitch along a line: used for underlay, which the top stitching then covers."""
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(poly, axis=0).T))]
    marks = np.linspace(0, d[-1], max(2, round(d[-1] / L) + 1))
    pts = np.c_[np.interp(marks, d, poly[:, 0]), np.interp(marks, d, poly[:, 1])]
    for a, b in zip(pts[:-1], pts[1:]): add(a, b, k, FILL)

def inset(poly, by):
    """The outline moved inwards, for an edge walk that stays under the fill."""
    m = mask_of(poly).astype(np.uint8)
    m = cv2.erode(m, np.ones((int(2 * by) | 1, int(2 * by) | 1), np.uint8))
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea)[:, 0, :].astype(float)
    return np.vstack([c, c[:1]])

def rounded(poly, corners, r):
    """Round the given corner points of a polyline with a curve of radius about r, so satin can turn without crossing."""
    for cx, cy in corners:
        i = int(np.argmin(np.hypot(poly[:, 0] - cx, poly[:, 1] - cy)))
        d = np.hypot(*(poly - poly[i]).T)
        j0 = i
        while j0 > 0 and d[j0] < r: j0 -= 1
        j1 = i
        while j1 < len(poly) - 1 and d[j1] < r: j1 += 1
        poly = np.vstack([poly[:j0 + 1], quad(poly[j0], poly[i], poly[j1], 24)[1:-1], poly[j1:]])
    return poly

def mask_of(*polys):
    m = np.zeros((H, W), np.uint8)
    for p in polys: cv2.fillPoly(m, [np.round(p * 8).astype(np.int32)], 1, lineType=cv2.LINE_8, shift=3)
    return m.astype(bool)

# Shapes, from school() in tools/marks.py.
shield = join(line(P(200, 30), P(350, 30)), line(P(350, 30), P(350, 190)), cubic(P(350, 190), P(350, 290), P(270, 345), P(200, 378)),
              cubic(P(200, 378), P(130, 345), P(50, 290), P(50, 190)), line(P(50, 190), P(50, 30)), line(P(50, 30), P(200, 30)))
pageA = cubic(P(200, 118), P(176, 98), P(140, 96), P(112, 104))[::-1]    # top edge of the left page, from the outside in
pageB = cubic(P(112, 188), P(140, 180), P(176, 182), P(200, 202))         # bottom edge
mirror = lambda p: np.c_[P(400, 0)[0] - p[:, 0] + P(0, 0)[0], p[:, 1]]
book = [np.vstack([pageA, pageB[::-1]]), mirror(np.vstack([pageA, pageB[::-1]]))]
chevO, chevI = join(line(P(92, 262), P(200, 214)), line(P(200, 214), P(308, 262))), join(line(P(106, 290), P(200, 250)), line(P(200, 250), P(294, 290)))
chev = np.vstack([chevO, chevI[::-1]])
star = np.array([P(*q) for q in [(200, 278), (208, 300), (232, 300), (213, 314), (220, 337), (200, 323), (180, 337), (187, 314), (168, 300), (192, 300)]])
scrollT, scrollB = quad(P(58, 396), P(200, 432), P(342, 396)), quad(P(58, 452), P(200, 488), P(342, 452))
endL = np.array([P(28, 408), P(70, 392), P(70, 448), P(28, 462), P(44, 435)])
endR = np.c_[P(400, 0)[0] - endL[:, 0] + P(0, 0)[0], endL[:, 1]]

# 1. The red field, with the book, chevron and star cut out (less bulk), overlapping them slightly so no cloth shows.
field = mask_of(shield)
cut = cv2.erode(mask_of(*book, chev, star).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
run(inset(shield, 1.2 * MM), RED)                                   # edge walk
tatami(field & ~cut, RED, 52, L=4.5 * MM, gap=2.2 * MM)              # open underlay across the grain of the top fill
tatami(field & ~cut, RED, -38)
# 2. The open book: rows that follow the curve of each page, then a satin spine.
contour(pageA, pageB, WHITE)
contour(mirror(pageA), mirror(pageB), WHITE)
run(line(P(200, 122), P(200, 200)), GOLD)                           # centre run under the spine
column(line(P(200, 120), P(200, 202)), 4.5 * S, GOLD)
# 3. The chevron in one satin column, turning at the point.
run((chevO + chevI[:len(chevO)] if len(chevI) == len(chevO) else chevO) / (2 if len(chevI) == len(chevO) else 1), GOLD)
satin(chevO, chevI, GOLD)
# 4. The star: five satin points, each running from its tip into the centre.
centre = star.mean(axis=0)
for i in range(0, 10, 2):
    tip, l, r = star[i], star[(i - 1) % 10], star[(i + 1) % 10]
    satin(join(line(tip, l, 20), line(l, centre, 12)), join(line(tip, r, 20), line(r, centre, 12)), WHITE, gap=0.35 * MM)
# 5. The border last, so it covers the edge of the field: one satin column all the way round.
border = rounded(shield, [(P(50, 30)[0], P(50, 30)[1]), (P(350, 30)[0], P(350, 30)[1]), (P(200, 378)[0], P(200, 378)[1])], 11 * S)
run(border, GOLD)                                                    # centre run under the border
column(border, 9 * S - 0.6, GOLD, closed=True)
# 6. The scroll: its folded ends behind, then the ribbon with rows that follow its curve.
tatami(mask_of(endL), DARK, -21)
tatami(mask_of(endR), DARK, 21)
contour(scrollT, scrollB, GOLD)
# 7. The lettering, as it was traced.
lettering = [s for s in old['stitches'] if s[4] == NAVY]
out += lettering

OUT.write_text(json.dumps({'w': W, 'h': H, 'row': ROW, 'pad': PAD, 'stitches': out}, separators=(',', ':')))
print(len(out), 'stitches;', len(lettering), 'in the lettering')
