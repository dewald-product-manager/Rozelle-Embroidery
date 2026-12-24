"""Draws the seal for the dark band at the foot of every page, from the main logo itself.

    python tools/emblem.py

As simple as the favicon: one wine disc with the logo's rose and needle in ivory. The detail is in the finish, the way
a good patch is: a fine overlocked edge, one ring of gold thread, a running stitch inside it, a satin sheen across the
ivory and a shallow shadow under it. At a glance it reads as the favicon; up close it reads as embroidery.
Writes src/assets/img/emblem.svg."""
import math, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from brand import WINE, WINE_DEEP, IVORY, GOLD

logo = Path('src/assets/img/logo.svg').read_text(encoding='utf8')
mark = re.search(r'<path d="([^"]*)"', logo).group(1)   # the first path is the rose and needle; the rest is the wordmark
S, W, H = 0.43, 405, 598
tx, ty = 200 - W * S / 2 + 4, 200 - H * S / 2 + 2

# The overlocked edge: fine slanted stitches round the rim, only a shade darker than the wine, so it reads as texture.
edge = ''.join(
    f'<path d="M{200 + math.cos(a) * 186.5:.1f} {200 + math.sin(a) * 186.5:.1f}L{200 + math.cos(a + .016) * 195:.1f} {200 + math.sin(a + .016) * 195:.1f}"/>'
    for a in (i / 260 * 2 * math.pi for i in range(260)))

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
<defs>
  <radialGradient id="disc" cx=".4" cy=".34" r=".78"><stop offset="0" stop-color="#a61c3b"/><stop offset=".62" stop-color="{WINE}"/><stop offset="1" stop-color="{WINE_DEEP}"/></radialGradient>
  <pattern id="twill" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.6" height="5" fill="#fff" fill-opacity=".045"/></pattern>
  <!-- Satin: fine parallel threads across the ivory, in the mark's own units. -->
  <pattern id="satin" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-58)"><rect width="6" height="6" fill="{IVORY}"/><rect width="1.5" height="6" fill="#e6d8cf"/></pattern>
  <filter id="raise" x="-10%" y="-10%" width="125%" height="125%"><feDropShadow dx=".7" dy="1.8" stdDeviation="1.3" flood-color="#2a0510" flood-opacity=".55"/></filter>
  <filter id="lift" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#000" flood-opacity=".45"/></filter>
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<g filter="url(#lift)">
  <circle cx="200" cy="200" r="195" fill="url(#disc)"/>
  <g stroke="{WINE_DEEP}" stroke-width="1.6" stroke-linecap="round" opacity=".85">{edge}</g>
  <circle cx="200" cy="200" r="195" fill="url(#twill)"/>
</g>
<circle cx="200" cy="200" r="185.2" fill="none" stroke="{GOLD}" stroke-width="1.4"/>
<circle cx="200" cy="200" r="167" fill="none" stroke="{IVORY}" stroke-opacity=".88" stroke-width="2.2" stroke-dasharray="7.5 6.2" stroke-linecap="round" filter="url(#raise)"/>
<g filter="url(#raise)" transform="translate({tx:.1f} {ty:.1f}) scale({S})">
  <path d="{mark}" fill="url(#satin)" stroke="url(#satin)" stroke-width="4" stroke-linejoin="round"/>
  <path d="{mark}" fill="url(#sheen)" stroke="url(#sheen)" stroke-width="4" stroke-linejoin="round"/>
</g>
</svg>
'''
(Path('src/assets/img') / 'emblem.svg').write_text(svg, encoding='utf8')
print('emblem.svg written')
