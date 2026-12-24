"""The Rozelle palette, shared by every tool that draws a brand asset. The website's own copy is :root in src/assets/css/site.css.

Wine is the brand. Paper and linen are the light surfaces, night and oxblood the dark ones.
Gold is thread: stitching, fine rules and small marks only, never a fill or a headline."""
from pathlib import Path

WINE = '#961732'        # the brand colour: logo, buttons, headings
WINE_DEEP = '#7a1027'   # pressed and shaded wine
OXBLOOD = '#320a15'     # text, and the dark side of cards
NIGHT = '#1a080d'       # the darkest bands
PAPER = '#fcfaf7'       # the page
LINEN = '#f5efe9'       # quiet bands, card backs
IVORY = '#f6efea'       # the mark on wine
GOLD = '#b08a52'        # thread: stitches, rules, small marks
GOLD_SOFT = '#d6c3a2'   # stitches on light grounds
INK = '#3d2a30'         # body text in print
SOFT = '#8a6f70'        # small print

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / 'design-asset'
MARK_SOURCE = ROOT / 'src/assets/img/logo.svg'

PALETTE = [
    ('Wine', WINE, 'The brand. Logo, buttons, headings.'),
    ('Oxblood', OXBLOOD, 'Text, and the dark face of cards.'),
    ('Night', NIGHT, 'The deepest bands and backgrounds.'),
    ('Gold thread', GOLD, 'Stitching, fine rules, small marks. Never a fill.'),
    ('Linen', LINEN, 'Quiet bands and card backs.'),
    ('Paper', PAPER, 'The page.'),
]
