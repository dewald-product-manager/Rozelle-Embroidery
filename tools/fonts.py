"""Builds the font list for the logo studio (src/assets/js/fonts.json) from Google Fonts and Fontshare.
Both are free to use commercially: Google Fonts under the SIL Open Font Licence or Apache, Fontshare under the
ITF Free Font Licence. Each entry: [name, category, weights, source] where source g is Google and s is Fontshare.
Run from the project folder: python tools/fonts.py"""
import json, urllib.request
from pathlib import Path

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    return json.loads(urllib.request.urlopen(req, timeout=60).read().decode('utf8').lstrip(")]}'\n"))

CAT = {'Serif': 'serif', 'Sans Serif': 'sans', 'Display': 'display', 'Handwriting': 'script', 'Monospace': 'mono',
       'Sans': 'sans', 'Script': 'script', 'Slab': 'serif', 'Handwritten': 'script'}
out = []
g = get('https://fonts.google.com/metadata/fonts')['familyMetadataList']
for f in sorted(g, key=lambda f: f.get('popularity') or 99999):
    if 'latin' not in f.get('subsets', []) or f['family'].startswith('Google Sans'): continue
    w = sorted({int(k.rstrip('i')) for k in f['fonts'] if k.rstrip('i').isdigit()})
    if not w: continue
    out.append([f['family'], CAT.get(f['category'], 'display'), ','.join(map(str, w)), 'g'])
s = get('https://api.fontshare.com/v2/fonts?limit=200')['fonts']
for f in s:
    w = sorted({st['weight']['weight'] for st in f['styles'] if not st.get('is_italic')} - {0})
    if not w or f['name'] in {o[0] for o in out}: continue
    out.append([f['name'], CAT.get(f.get('category'), 'display'), ','.join(map(str, w)), 's:' + f['slug']])
Path('src/assets/js/fonts.json').write_text(json.dumps(out, separators=(',', ':'), ensure_ascii=False), encoding='utf8')
print(len(out), 'fonts')
