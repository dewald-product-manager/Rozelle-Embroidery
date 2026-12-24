"""Digitises the ROZELLE lettering for the home page hero as satin columns, the way a digitiser would,
and saves the stitches to src/assets/js/hero-letters.json (x1, y1, x2, y2 for each stitch, in logo.svg units).

Each letter is split into columns along its centre line. Where strokes meet, the straightest pair runs on as one
column and the others stop cleanly at its edge, so no stitches cross. Sharp corners meet in a mitre. Stitches lie
square to each column, close enough to cover, with a little extra at each edge for pull.
The O is only used on tall screens: on wide ones the hero sews a rose in its place.
Needs Python with NumPy, SciPy, scikit-image and Playwright, plus Chrome. Run from the project folder."""
import io, json, math, re
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage.morphology import skeletonize
from playwright.sync_api import sync_playwright

K = 5                 # pixels for each logo unit while working
GAP = 1.9             # distance between satin stitches, in logo units (the thread is 3.6 wide): dense enough to read as one smooth sheen
PULL = 0.7            # extra length at each edge, so the satin does not pull in short of the outline
d = re.findall(r' d="([^"]*)"', Path('src/assets/img/logo.svg').read_text())
LETTERS = {'R': [1], 'O': [2], 'Z': [3, 4, 6], 'E': [5], 'L': [7], 'L2': [8], 'E2': [9]}
N8 = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]

def render(ids):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{2472 * K}" height="{599 * K}" viewBox="0 0 2472 599"><rect width="2472" height="599" fill="#fff"/>' + ''.join(f'<path d="{d[i]}" fill="#000"/>' for i in ids) + '</svg>'
    page.set_viewport_size({'width': 2472 * K, 'height': 599 * K})
    page.set_content(f'<body style="margin:0">{svg}</body>')
    im = np.asarray(Image.open(io.BytesIO(page.screenshot(full_page=False))).convert('L'))
    return im < 128

def neighbours(sk, y, x):
    return [(y + a, x + b) for a, b in N8 if 0 <= y + a < sk.shape[0] and 0 <= x + b < sk.shape[1] and sk[y + a, x + b]]

def branches(sk):
    """Split a skeleton into branches at its junctions. Returns ordered pixel lists, and for each end the junction it meets."""
    deg = ndi.convolve(sk.astype(int), np.ones((3, 3), int), mode='constant') - 1
    junc = sk & (deg >= 3)
    jl, nj = ndi.label(junc, np.ones((3, 3)))
    rest = sk & ~junc
    bl, nb = ndi.label(rest, np.ones((3, 3)))
    out = []
    for i in range(1, nb + 1):
        pts = set(map(tuple, np.argwhere(bl == i)))
        ends = [p for p in pts if sum((q in pts) for q in neighbours(sk, *p)) <= 1] or [next(iter(pts))]
        path, seen, cur = [], set(), ends[0]
        while cur is not None:
            path.append(cur); seen.add(cur)
            nxt = [q for q in neighbours(sk, *cur) if q in pts and q not in seen]
            cur = nxt[0] if nxt else None
        if len(path) < len(pts) * 0.8: continue
        meet = []
        for p in (path[0], path[-1]):
            js = {jl[q] for q in neighbours(sk, *p) if jl[q]}
            meet.append(js.pop() if js else 0)
        out.append([np.array(path, float), meet])
    centres = {j: np.argwhere(jl == j).mean(axis=0) for j in range(1, nj + 1)}
    return out, centres

def heading(path, end, n=10):
    """Direction pointing out of the branch at one end."""
    p = path if end == 0 else path[::-1]
    v = p[0] - p[min(n, len(p) - 1)]
    return v / (np.hypot(*v) or 1)

def plan(mask):
    dt = ndi.distance_transform_edt(mask)
    sk = skeletonize(mask)
    # Remove short spurs (corners of serifs and bowls), a few times over.
    for _ in range(4):
        bs, cen = branches(sk)
        cut = False
        for path, meet in bs:
            free = [m == 0 for m in meet]
            if any(free) and not all(free):
                j = meet[1] if free[0] else meet[0]
                r = dt[tuple(np.round(cen[j]).astype(int))]
                if len(path) < r * 1.9:
                    for y, x in path.astype(int): sk[y, x] = False
                    cut = True
        if not cut: break
        sk = skeletonize(sk)
    bs, cen = branches(sk)
    # At each junction, the straightest pair of branches carries on as one column.
    at = {}
    for i, (path, meet) in enumerate(bs):
        for e in (0, 1):
            if meet[e]: at.setdefault(meet[e], []).append((i, e))
    joined, trim = {}, {}
    for j, ends in at.items():
        best = None
        for a in range(len(ends)):
            for b in range(a + 1, len(ends)):
                (i1, e1), (i2, e2) = ends[a], ends[b]
                if i1 == i2: continue
                dot = float(heading(bs[i1][0], e1) @ heading(bs[i2][0], e2))
                if dot < -0.55 and (best is None or dot < best[0]): best = (dot, ends[a], ends[b])
        r = dt[tuple(np.round(cen[j]).astype(int))]
        for end in ends:
            if best and end in (best[1], best[2]): continue
            trim[end] = r * 0.98
        if best: joined[j] = (best[1], best[2])
    # Chain joined branches into continuous columns.
    used, cols = set(), []
    def follow(i, e):
        """Walk from branch i entering at end e, through joins, returning the ordered points."""
        pts = []
        while True:
            used.add(i)
            path = bs[i][0] if e == 0 else bs[i][0][::-1]
            out_end = 1 - e
            path = path.copy()
            if (i, e) in trim: path = path[np.hypot(*(path - path[0]).T) > trim[(i, e)]]
            if (i, out_end) in trim:
                last = bs[i][0][-1] if e == 0 else bs[i][0][0]
                path = path[np.hypot(*(path - last).T) > trim[(i, out_end)]]
            pts.append(path)
            j = bs[i][1][out_end]
            nxt = None
            if j in joined:
                a, b = joined[j]
                other = b if a == (i, out_end) else a if b == (i, out_end) else None
                if other and other[0] not in used: nxt = other
            if not nxt: break
            pts.append(cen[j][None])
            i, e = nxt
        return np.vstack([p for p in pts if len(p)]) if any(len(p) for p in pts) else None
    for i, (path, meet) in enumerate(bs):
        if i in used: continue
        # Start from an end that is not joined, so the whole chain is walked in one go.
        start = None
        for e in (0, 1):
            j = meet[e]
            if not (j in joined and (i, e) in joined[j]): start = e; break
        if start is None: start = 0
        c = follow(i, start)
        if c is not None and len(c) > 2: cols.append(c)
    # Each pixel of the letter belongs to the nearest column.
    lab = np.zeros(mask.shape, int)
    for k, c in enumerate(cols, 1):
        for y, x in np.round(c).astype(int): lab[y, x] = k
    _, (iy, ix) = ndi.distance_transform_edt(lab == 0, return_indices=True)
    region = np.where(mask, lab[iy, ix], 0)
    return cols, region, dt

def smooth(c, w):
    if len(c) < 3: return c
    w = max(1, min(w, len(c) // 3))
    pad = np.vstack([np.repeat(c[:1], w, 0), c, np.repeat(c[-1:], w, 0)])
    ker = np.ones(2 * w + 1) / (2 * w + 1)
    return np.c_[np.convolve(pad[:, 0], ker, 'valid'), np.convolve(pad[:, 1], ker, 'valid')]

def resample(c, step):
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
    t = np.arange(0, s[-1] + 1e-6, step)
    return np.c_[np.interp(t, s, c[:, 0]), np.interp(t, s, c[:, 1])]

def satin(cols, region, mask, dt):
    H, W = mask.shape
    inside = lambda y, x, k: 0 <= y < H and 0 <= x < W and region[int(y), int(x)] == k
    out = []
    for k, c in enumerate(cols, 1):
        r = float(np.median([dt[int(y), int(x)] for y, x in c]))
        c = smooth(c, int(r * 0.6) + 2)
        # Carry the column on past the ends of its centre line, as far as its own part of the letter goes.
        for end in (0, -1):
            t = c[end] - c[end + 3 if end == 0 else end - 3]; t /= np.hypot(*t) or 1
            ext = [c[end] + t * s for s in np.arange(1, r * 2.5, 1)]
            ext = [p for p in ext if inside(*p, k)]
            if ext: c = np.vstack([c, ext]) if end == -1 else np.vstack([ext[::-1], c])
        pts = resample(c, GAP * K)
        # Stitch angles turn gradually along the column, over about the width of the stroke, so the satin has no ripples.
        tang = np.gradient(smooth(pts, max(3, int(1.3 * r / (GAP * K)))), axis=0); tang /= np.hypot(*tang.T)[:, None] + 1e-9
        row = []
        for p, t in zip(pts, tang):
            n = np.array([-t[1], t[0]])
            if not inside(*p, k): continue
            reach = []
            for s in (1, -1):
                u = 0.0
                while inside(*(p + n * s * (u + 0.25)), k) and u < r * 4: u += 0.25
                reach.append(u)
            row.append((p, t, n, reach))
        if not row: continue
        # The edges of a satin column should run as clean lines: smooth the stitch ends along the column,
        # keeping real tapers (a median first ignores single jagged pixels, a short average then evens the rest).
        R = np.array([q[3] for q in row])
        if len(R) >= 5:
            med = np.vstack([ndi.median_filter(R[:, j], size=5, mode='nearest') for j in (0, 1)]).T
            avg = np.vstack([ndi.uniform_filter1d(med[:, j], size=3, mode='nearest') for j in (0, 1)]).T
            R = np.minimum(avg, R + 0.6 * K)
        for i, ((p, t, n, _), reach) in enumerate(zip(row, R)):
            reach = reach + PULL * K
            if reach[0] + reach[1] < 2.2 * K: continue
            # A stitch much longer than the stroke is wide would lie along it, not across: leave it out.
            if max(reach) > dt[int(p[0]), int(p[1])] * 1.7 + 3 * K: continue
            a, b = p + n * reach[0], p - n * reach[1]
            # Satin zigzags a little: each stitch lands a quarter step further on at one side.
            if i % 2: a = a + t * GAP * K * 0.25
            else: b = b + t * GAP * K * 0.25
            out.append([a[1] / K, a[0] / K, b[1] / K, b[0] / K])
    return out

def patch(st, mask):
    """Find any part of the letter the satin missed, and cover it at the angle of the nearest stitches."""
    import cv2
    H, W = mask.shape
    cov = np.zeros((H, W), np.uint8)
    for x1, y1, x2, y2 in st: cv2.line(cov, (round(x1 * K), round(y1 * K)), (round(x2 * K), round(y2 * K)), 1, max(1, int(3.6 * K * 0.8)))
    hole = mask & ~cov.astype(bool)
    # Slivers narrower than about a third of the thread are covered by the thread anyway.
    hole = ndi.binary_opening(hole, np.ones((7, 7)))
    lab, n = ndi.label(hole)
    if not n: return []
    mids = np.array([[(y1 + y2) / 2 * K, (x1 + x2) / 2 * K] for x1, y1, x2, y2 in st])
    angs = np.array([math.atan2((y2 - y1), (x2 - x1)) for x1, y1, x2, y2 in st])
    extra = []
    for i in range(1, n + 1):
        pix = np.argwhere(lab == i)
        if len(pix) < (3 * K) ** 2: continue
        c = pix.mean(axis=0)
        a = angs[np.argmin(np.hypot(*(mids - c).T))]
        u = np.array([math.sin(a), math.cos(a)]); v = np.array([u[1], -u[0]])
        proj = pix @ v
        for t in np.arange(proj.min(), proj.max() + 1, GAP * K):
            row = pix[np.abs(proj - t) < 0.5 * K]
            if len(row) < 2: continue
            along = row @ u
            # Fill the gap only: stitches that run on over the satin beside it show as tangles at the joins.
            p0 = row[np.argmin(along)] - u * PULL * K * 0.5; p1 = row[np.argmax(along)] + u * PULL * K * 0.5
            extra.append([p0[1] / K, p0[0] / K, p1[1] / K, p1[0] / K])
    return extra

if __name__ == '__main__':
    out = {}
    with sync_playwright() as p:
        br = p.chromium.launch(channel='chrome'); page = br.new_page()
        for n, ids in LETTERS.items():
            mask = render(ids)
            cols, region, dt = plan(mask)
            st = satin(cols, region, mask, dt)
            st += patch(st, mask)
            out[n] = [round(v, 1) for s in st for v in s]
            print(n, len(cols), 'columns', len(st), 'stitches')
        br.close()
    Path('src/assets/js/hero-letters.json').write_text(json.dumps(out, separators=(',', ':')))
