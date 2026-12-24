"""Draws the embroidery hoop that sits in the top of inner pages without a picture.

    python tools/hoop.py

The cloth in the hoop carries the Rozelle rose and R from the favicon, filled with satin stitch:
fine slanted threads in three wine tones for the rose, and in cream for the R.
Writes src/assets/img/hoop.svg."""
import importlib.util
from pathlib import Path

spec = importlib.util.spec_from_file_location('favicon', Path(__file__).parent / 'favicon.py')
fav = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fav)

CLOTH = '#fbf6f7'

# The favicon rose, 64 units wide, with its white parts turned into cloth and cream thread.
rose = fav.rose().replace('class="w"', 'fill="url(#satin)"').replace('fill="#fff"/>', f'fill="{CLOTH}"/>', 1).replace('fill="#fff">', 'fill="url(#cream)">')

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 0 440 470">
<defs>
  <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2c29c"/><stop offset=".5" stop-color="#c99f72"/><stop offset="1" stop-color="#a87c52"/></linearGradient>
  <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1e2b5"/><stop offset=".5" stop-color="#c9a95e"/><stop offset="1" stop-color="#8f7236"/></linearGradient>
  <pattern id="twill" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="{CLOTH}"/><rect width="2" height="6" fill="#efe3e6"/></pattern>
  <pattern id="satin" width="1.3" height="1.3" patternUnits="userSpaceOnUse" patternTransform="rotate(-62)"><rect width="1.3" height="1.3" fill="#961732"/><rect width=".34" height="1.3" fill="#7a1027"/><rect x=".98" width=".32" height="1.3" fill="#b8344f"/></pattern>
  <pattern id="cream" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(58)"><rect width="9" height="9" fill="#fbf1ea"/><rect width="2.4" height="9" fill="#e6d3c8"/><rect x="7.4" width="1.6" height="9" fill="#fff"/></pattern>
  <filter id="raised" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.1" flood-color="#320a15" flood-opacity=".35"/></filter>
  <filter id="lift" x="-15%" y="-15%" width="130%" height="135%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#320a15" flood-opacity=".28"/></filter>
</defs>
<g filter="url(#lift)">
  <!-- The clamp at the top of the hoop. -->
  <rect x="181" y="8" width="38" height="34" rx="4" fill="url(#brass)"/>
  <rect x="193" y="0" width="14" height="14" rx="3" fill="url(#brass)"/>
  <!-- Outer ring, cloth, inner ring. -->
  <circle cx="200" cy="226" r="186" fill="url(#wood)"/>
  <circle cx="200" cy="226" r="172" fill="url(#twill)"/>
  <circle cx="200" cy="226" r="172" fill="none" stroke="#8a6040" stroke-opacity=".35" stroke-width="3"/>
  <circle cx="200" cy="226" r="179" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>
  <!-- A running stitch around the design. -->
  <circle cx="200" cy="226" r="146" fill="none" stroke="#961732" stroke-opacity=".55" stroke-width="2" stroke-dasharray="9 7" stroke-linecap="round"/>
  <g filter="url(#raised)" transform="translate(200 226) scale(3.55) translate(-32 -32)">{rose}</g>
</g>
</svg>
'''
(Path('src/assets/img') / 'hoop.svg').write_text(svg, encoding='utf8')
print('hoop.svg written')
