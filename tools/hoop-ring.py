"""A beech embroidery hoop seen from above, for the "Thread you can feel" section of the home page.

Writes src/assets/img/hoop-ring-1000.webp and hoop-ring-2000.webp: a transparent picture of the two rings,
lit from the top left, with the grain running round the bend, a brass screw at the top, and the shadow the hoop
casts on the cloth both inside and outside. The hole is clear, so the stitching shows through.

The hole's radius is R0 / S of the picture's width. site.css sizes the picture from that (see .hoop-ring).
Run: python tools/hoop-ring.py
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, shift as nd_shift

S = 2000                     # picture size
C = S / 2                    # centre
R0 = 740                     # inner edge of the inner ring: the edge of the cloth that shows
WI, GAP, WO = 46, 5, 58      # inner ring, the gap between the rings, outer ring (px)
R1, R2 = R0 + WI, R0 + WI + GAP
R3 = R2 + WO
OUT = Path(__file__).resolve().parent.parent / 'src' / 'assets' / 'img'
rng = np.random.default_rng(7)

y, x = np.mgrid[0:S, 0:S].astype(np.float32) + 0.5
dx, dy = x - C, y - C
r = np.hypot(dx, dy)
th = np.arctan2(dy, dx)                  # 0 at the right, -pi/2 at the top
ux, uy = dx / np.maximum(r, 1), dy / np.maximum(r, 1)

def cover(a, b):
    """How much of each pixel lies between radius a and b (anti-aliased edges)."""
    return np.clip(r - a + 0.5, 0, 1) * np.clip(b - r + 0.5, 0, 1)

# ---- Wood: the grain follows the bend, so it is laid out in (distance across the ring, distance round the ring).
def grain_tex(width, seed):
    g = np.random.default_rng(seed)
    n_a = 6400                                  # samples round the ring
    t = g.standard_normal((width + 8, n_a)).astype(np.float32)
    fibre = gaussian_filter(t, (0.6, 38), mode='wrap')          # long thin fibres
    band = gaussian_filter(g.standard_normal((width + 8, n_a)).astype(np.float32), (2.2, 260), mode='wrap')  # wider growth bands
    fleck = gaussian_filter(g.standard_normal((width + 8, n_a)).astype(np.float32), (0.5, 3.5), mode='wrap')  # pores
    fibre /= fibre.std(); band /= band.std(); fleck /= fleck.std()
    return 0.55 * fibre + 0.9 * band + 0.25 * np.clip(-fleck - 1.4, 0, None) * -3

def sample(tex, inner, width):
    across = np.clip(r - inner, 0, width - 1) + 4
    round_ = ((th + np.pi) / (2 * np.pi)) * tex.shape[1]
    return map_coordinates(tex, [across.ravel(), round_.ravel()], order=1, mode='grid-wrap').reshape(S, S)

# ---- Shape: each ring is a flat strip with rounded edges. Height across the strip gives the light.
def profile(a, b, height):
    w = b - a; u = np.clip((r - a) / w, 0, 1) * 2 - 1        # -1 inner edge .. 1 outer edge
    h = height * np.power(np.clip(1 - np.abs(u) ** 6, 0, 1), 0.5)
    dh = np.gradient(h, axis=None)
    return h

h_in = profile(R0, R1, 26) * (r >= R0) * (r <= R1)
h_out = profile(R2, R3, 34) * (r >= R2) * (r <= R3)
height = np.maximum(h_in, h_out)
gy, gx = np.gradient(gaussian_filter(height, 0.7))
nz = np.ones_like(gx)
n = np.stack([-gx, -gy, nz]); n /= np.linalg.norm(n, axis=0)
L = np.array([-0.55, -0.7, 0.85]); L /= np.linalg.norm(L)
V = np.array([0, 0, 1.0]); H = (L + V) / np.linalg.norm(L + V)
diff = np.clip(np.tensordot(L, n, 1), 0, 1)
spec = np.clip(np.tensordot(H, n, 1), 0, 1) ** 60

# ---- Colour: pale beech, slightly warmer and darker on the outer ring where the steam bend darkens it.
tex_in, tex_out = grain_tex(WI, 11), grain_tex(WO, 12)
g_in, g_out = sample(tex_in, R0, WI), sample(tex_out, R2, WO)
grain = np.where(r < R1 + GAP / 2, g_in, g_out)
base = np.array([214, 172, 118], np.float32)
dark = np.array([150, 102, 58], np.float32)
mixw = np.clip(0.42 + 0.16 * grain, 0, 1)[..., None]
wood = base * (1 - mixw) + dark * mixw
wood *= np.where(r > R2, 0.95, 1.0)[..., None]
lit = wood * (0.42 + 0.78 * diff)[..., None] + (255 * 0.34 * spec)[..., None]
# The gap between the rings is a dark line, and the inner ring sits a little lower, so its outer edge is shaded.
in_ring, out_ring = cover(R0, R1), cover(R2, R3)
lit *= (1 - 0.35 * np.clip(1 - np.abs(r - R1) / 6, 0, 1) * (r < R1))[..., None]

alpha = np.clip(in_ring + out_ring + cover(R1, R2) * 1.0, 0, 1)
gap = cover(R1, R2)
rgb = lit * (1 - gap)[..., None] + np.array([40, 24, 14], np.float32) * gap[..., None]

# ---- The screw at the top: the outer ring is cut, two brass tabs hold a screw across the cut.
top = np.abs(th + np.pi / 2)                      # angle from the top
cut_half = 11 / R3                                # half the cut, as an angle
cut = (top < cut_half) & (r > R2 - 1) & (r < R3 + 1)
alpha[cut] = np.maximum(alpha[cut] * 0, cover(R0, R2 + 0.5)[cut])
rgb[cut] = np.where((r[cut] < R1)[..., None], rgb[cut], np.array([30, 18, 10]))

def brass(mask_alpha, shade):
    tone = np.array([196, 160, 92], np.float32)
    return tone * (0.45 + 0.75 * shade)[..., None] + (255 * 0.5 * shade ** 14)[..., None]

# Tabs: small blocks standing out from the ring on each side of the cut.
for side in (-1, 1):
    cx0 = C + side * 34; w2, h0, h1 = 20, C - R3 - 66, C - R2 + 6
    inside = (np.abs(x - cx0) < w2) & (y > h0) & (y < h1)
    soft = np.clip(w2 - np.abs(x - cx0), 0, 1) * np.clip(y - h0, 0, 1) * np.clip(h1 - y, 0, 1)
    across = (x - cx0) / w2                           # -1..1 across the tab
    shade = np.clip(0.75 - 0.5 * across - 0.25 * (y - h0) / (h1 - h0), 0, 1)
    col = brass(soft, shade)
    m = soft > 0
    rgb[m] = rgb[m] * (1 - soft[m, None]) + col[m] * soft[m, None]
    alpha[m] = np.maximum(alpha[m], soft[m])

# The screw: a rod across the two tabs, with a thread, and a round head on the right.
sy = C - R3 - 40; rad = 9
rod = (x > C - 66) & (x < C + 70) & (np.abs(y - sy) < rad + 1)
soft = np.clip(rad + 0.5 - np.abs(y - sy), 0, 1) * np.clip(x - (C - 66), 0, 1) * np.clip(C + 70 - x, 0, 1)
v = (y - sy) / rad
shade = np.clip(np.sqrt(np.clip(1 - v ** 2, 0, 1)) * (0.8 - 0.35 * v), 0, 1)
thread = 0.82 + 0.18 * np.sin((x - C) * 1.05)
col = brass(soft, shade) * thread[..., None]
m = soft > 0
rgb[m] = rgb[m] * (1 - soft[m, None]) + col[m] * soft[m, None]; alpha[m] = np.maximum(alpha[m], soft[m])
hx, hr = C + 84, 22
d = np.hypot(x - hx, y - sy)
soft = np.clip(hr + 0.5 - d, 0, 1)
nzh = np.sqrt(np.clip(1 - (d / hr) ** 2, 0, 1))
shade = np.clip(0.35 + 0.65 * (nzh * 0.7 - (x - hx) / hr * 0.3 - (y - sy) / hr * 0.45), 0, 1)
knurl = 0.86 + 0.14 * np.sign(np.sin(np.arctan2(y - sy, x - hx) * 18)) * (d > hr * 0.72)
col = brass(soft, shade) * knurl[..., None]
m = soft > 0
rgb[m] = rgb[m] * (1 - soft[m, None]) + col[m] * soft[m, None]; alpha[m] = np.maximum(alpha[m], soft[m])

# ---- Shadow: the hoop stands off the cloth, so its shadow falls down and to the right, inside the hole and outside.
sh = gaussian_filter(nd_shift(alpha, (22, 14), order=1), 14) * 0.62
sh += gaussian_filter(nd_shift(alpha, (6, 4), order=1), 3) * 0.3        # a tight contact shadow
# The cloth is pulled tight into the hoop: a soft dark rim just inside the inner edge.
rim = np.clip(1 - (R0 - r) / 34, 0, 1) ** 2 * (r < R0) * 0.35
sh = np.clip(sh + rim, 0, 0.85)

a = alpha + sh * (1 - alpha)
out_rgb = (rgb * alpha[..., None]) / np.maximum(a, 1e-4)[..., None]
img = np.dstack([np.clip(out_rgb, 0, 255), np.clip(a * 255, 0, 255)]).astype(np.uint8)
im = Image.fromarray(img, 'RGBA')
for size in (2000, 1000):
    im.resize((size, size), Image.LANCZOS).save(OUT / f'hoop-ring-{size}.webp', 'WEBP', quality=86, method=6, alpha_quality=90)
print('hole radius / width =', R0 / S)
