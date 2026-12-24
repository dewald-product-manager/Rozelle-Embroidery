"""Draws the eight sample marks (docs/artwork) and sews them on fabric (src/assets/img/mark-*.webp, split-*.webp),
with the same marks before sewing (flat-*.webp), and the crest for the home page: its artwork (crest.webp) and its stitches,
planned here once so that the page only has to draw them (crest-plan.json, crest-under.webp, crest-edge.webp).
Needs Python with playwright and Pillow, Chrome, and the local server: node serve.mjs. Run from the project folder."""
import base64, io, json, math, re
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

FONT = base64.b64encode(Path('src/assets/fonts/jost.woff2').read_bytes()).decode()
SERIF = base64.b64encode(Path('src/assets/fonts/bellefair.woff2').read_bytes()).decode()
STYLE = f"<style>@font-face{{font-family:J;font-weight:400 600;src:url(data:font/woff2;base64,{FONT})}}@font-face{{font-family:B;src:url(data:font/woff2;base64,{SERIF})}}text{{font-family:J;font-weight:600;text-anchor:middle}}</style>"

def svg(w, h, body): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{STYLE}{body}</svg>'
def leaf(x, y, a, s=1, c='#000'): return f'<path transform="translate({x:.1f} {y:.1f}) rotate({a:.1f}) scale({s})" d="M0 0C9 -14 9 -34 0 -50C-9 -34 -9 -14 0 0Z" fill="{c}"/>'
def poly(n, r, cx, cy, rot=0): return ' '.join(f'{cx+r*math.sin(math.radians(rot+i*360/n)):.1f},{cy-r*math.cos(math.radians(rot+i*360/n)):.1f}' for i in range(n))

def business():
    a, b = '#ffffff', '#7fb4e0'
    q = lambda x, y, r, c: f'<path transform="translate({x} {y}) rotate({r})" d="M0 0H150A150 150 0 0 1 0 150Z" fill="{c}"/>'
    return svg(330, 330, q(8, 8, 0, a) + q(322, 8, 90, b) + q(322, 322, 180, a) + q(8, 322, 270, b))

def bakery():
    c = '#f3e7cf'
    ears = ''.join(leaf(200 + s * 9, 196 - i * 33, s * 34, .95, c) for i in range(4) for s in (-1, 1)) + leaf(200, 70, 0, 1.05, c)
    return svg(400, 400, ears + f'<path d="M200 70V268" stroke="{c}" stroke-width="9" stroke-linecap="round"/>'
               f'<text x="200" y="338" font-size="62" letter-spacing="5" fill="{c}">BAKERY</text><path d="M62 366H338" stroke="{c}" stroke-width="9" stroke-linecap="round"/>')

def school():
    g, w, r, n = '#d9a93a', '#f6f2e8', '#961732', '#17264d'
    sh = 'M50 30H350V190C350 290 270 345 200 378C130 345 50 290 50 190Z'
    book = f'<path d="M200 118C176 98 140 96 112 104V188C140 180 176 182 200 202Z" fill="{w}"/><path d="M200 118C224 98 260 96 288 104V188C260 180 224 182 200 202Z" fill="{w}"/><path d="M200 122V200" stroke="{g}" stroke-width="9"/>'
    chev = f'<path d="M92 262L200 214L308 262L294 290L200 250L106 290Z" fill="{g}"/>'
    star = f'<polygon points="200,278 208,300 232,300 213,314 220,337 200,323 180,337 187,314 168,300 192,300" fill="{w}"/>'
    scroll = f'<path d="M28 408L70 392V448L28 462L44 435Z" fill="#b98a25"/><path d="M372 408L330 392V448L372 462L356 435Z" fill="#b98a25"/><path d="M58 396Q200 432 342 396V452Q200 488 58 452Z" fill="{g}"/><path id="p" d="M64 446Q200 480 336 446" fill="none"/><text font-size="38" letter-spacing="5" fill="{n}"><textPath href="#p" startOffset="50%">HONOURS</textPath></text>'
    return svg(400, 490, f'<path d="{sh}" fill="{r}" stroke="{g}" stroke-width="18" stroke-linejoin="round"/>' + book + chev + star + scroll)

def club():
    o, g, c, d = '#e88a1c', '#2f5d46', '#f6efdd', '#17302a'
    return svg(420, 420, f'<defs><clipPath id="k"><polygon points="{poly(6,182,210,210)}"/></clipPath></defs><polygon points="{poly(6,196,210,210)}" fill="{c}" stroke="{d}" stroke-width="20" stroke-linejoin="round"/>'
               f'<g clip-path="url(#k)"><circle cx="210" cy="142" r="50" fill="{o}"/><path d="M20 262L128 142L188 212L262 122L400 262V300H20Z" fill="{g}"/><path d="M128 142L154 172L136 180L122 166L106 168Z" fill="{c}"/><path d="M262 122L296 158L276 170L262 156L240 160L234 156Z" fill="{c}"/>'
               f'<path d="M232 212C196 226 250 240 214 254C186 266 200 276 178 290" fill="none" stroke="{c}" stroke-width="11" stroke-linecap="round"/><rect x="20" y="288" width="380" height="64" fill="{d}"/></g>'
               f'<text x="210" y="333" font-size="38" letter-spacing="3" fill="{c}">TRAIL CLUB</text>')

def lodge():
    g, c, o = '#31492f', '#f5ecd8', '#c8792b'
    tree = f'<path d="M96 168C92 144 124 132 142 140C150 114 196 106 214 124C236 104 284 112 290 136C316 130 338 146 332 168C330 178 100 178 96 168Z" fill="{g}"/><path d="M214 262C218 226 208 206 168 172M214 226C220 200 236 190 262 172" fill="none" stroke="{g}" stroke-width="13" stroke-linecap="round"/>'
    return svg(430, 350, f'<ellipse cx="215" cy="175" rx="201" ry="161" fill="{c}" stroke="{g}" stroke-width="18"/><circle cx="302" cy="222" r="34" fill="{o}"/>' + tree +
               f'<path d="M70 264H360" stroke="{g}" stroke-width="11" stroke-linecap="round"/><path d="M122 288H308" stroke="{o}" stroke-width="10" stroke-linecap="round"/>')

def label():
    w = '#961732'
    return svg(460, 330, f'<path d="M22 60C90 64 150 84 196 128C214 92 262 40 356 18C322 58 300 96 290 142C332 134 372 140 404 162L438 168L406 184C372 226 318 232 262 222C216 252 160 278 60 296C108 262 136 238 152 206C112 168 70 108 22 60Z" fill="{w}"/>'
               f'<circle cx="388" cy="168" r="6" fill="#ead7c9"/><path d="M196 128C214 158 236 176 268 182" fill="none" stroke="#ead7c9" stroke-width="7" stroke-linecap="round"/>')

def site():
    n = '#16233f'
    return svg(440, 360, f'<path d="M70 196C70 104 136 44 220 44C304 44 370 104 370 196Z" fill="{n}"/><path d="M190 40H250V150H190Z" fill="{n}" stroke="#ff7a1a" stroke-width="9"/><path d="M132 92V150M308 92V150" stroke="#ff7a1a" stroke-width="10" stroke-linecap="round"/><rect x="36" y="204" width="368" height="34" rx="17" fill="{n}"/>'
               f'<text x="220" y="318" font-size="68" letter-spacing="5" fill="{n}">SITE TEAM</text>')

def family():
    w, l = '#961732', '#5f7350'
    ring = ''.join(leaf(200 + 150 * math.sin(math.radians(a)), 200 - 150 * math.cos(math.radians(a)), a + (62 if a < 180 else -62) + (0 if i % 2 else (56 if a < 180 else -56)), .92, l) for i, a in enumerate(list(range(22, 172, 13)) + list(range(338, 188, -13))))
    arcs = f'<path d="M252 60A150 150 0 0 1 222 348M148 60A150 150 0 0 0 178 348" fill="none" stroke="{l}" stroke-width="7" stroke-linecap="round"/>'
    heart = f'<path d="M200 300C176 282 168 272 168 260C168 246 188 240 200 256C212 240 232 246 232 260C232 272 224 282 200 300Z" fill="{w}"/>'
    return svg(400, 400, arcs + ring + f'<g fill="{w}" stroke="{w}" stroke-width="4"><text x="156" y="232" style="font-family:B;font-weight:400" font-size="132">A</text><text x="246" y="232" style="font-family:B;font-weight:400" font-size="132">J</text></g>' + heart)

def palette(s): return [[int(c[i:i+2], 16) for i in (1, 3, 5)] for c in dict.fromkeys(re.findall(r'#[0-9a-f]{6}(?=")', s)) if c != '#000000']

# name: (drawing, fabric, flat background, width as a share of the tile, sewn-on patch)
MARKS = {
    'business': (business, '#1c2a4a', '#1c2a4a', .46, 0), 'bakery': (bakery, '#3a3b3f', '#3a3b3f', .56, 0),
    'school': (school, '#182342', '#eef0f4', .50, 0), 'club': (club, '#8a5a34', '#ead9bf', .62, 1),
    'lodge': (lodge, '#73785a', '#dcdccb', .68, 1), 'label': (label, '#ead7c9', '#ead7c9', .62, 0),
    'site': (site, '#ff7a1a', '#ff7a1a', .64, 0), 'family': (family, '#ded6c8', '#ded6c8', .62, 0),
}
PAGE = '''async ([src, palette, fabric, flat, share, patch, W, H, mode, twill]) => {
  const split = mode === 'split';
  const { loadImage, prepare, plan, draw } = await import('/assets/js/stitch.js');
  const art = prepare(await loadImage(src), { removeBackground: false, vector: true });
  if (mode === 'art') { const c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * art.height / art.width); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(art, 0, 0, c.width, c.height); return c.toDataURL('image/png'); }
  // Blended pixels between two colours can land on a third thread, so give each one the colour of its nearest solid neighbour.
  const crisp = document.createElement('canvas'); crisp.width = art.width; crisp.height = art.height; {
    const k = crisp.getContext('2d'); k.drawImage(art, 0, 0); const im = k.getImageData(0, 0, art.width, art.height), d = im.data, w = art.width, n = w * art.height, lab = new Int8Array(n).fill(-1); let open = [];
    for (let i = 0; i < n; i++) { if (d[i * 4 + 3] < 128) { d[i * 4 + 3] = 0; lab[i] = -2; continue; } d[i * 4 + 3] = 255; lab[i] = palette.findIndex((p) => Math.abs(p[0] - d[i * 4]) + Math.abs(p[1] - d[i * 4 + 1]) + Math.abs(p[2] - d[i * 4 + 2]) < 14); if (lab[i] < 0) open.push(i); }
    for (let pass = 0; open.length && pass < 12; pass++) { const set = [], rest = []; for (const i of open) { const m = [i - 1, i + 1, i - w, i + w].map((j) => lab[j]).find((v) => v >= 0); if (m >= 0) set.push([i, m]); else rest.push(i); } for (const [i, m] of set) lab[i] = m; open = rest; }
    for (let i = 0; i < n; i++) if (lab[i] >= 0) for (let j = 0; j < 3; j++) d[i * 4 + j] = palette[lab[i]][j]; k.putImageData(im, 0, 0);
  }  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const X0 = split ? W / 2 : 0, PW = W - X0;
  const fit = Math.min(share * PW, share * 1.28 * H * art.width / art.height);
  const tex = await loadImage(twill);
  x.fillStyle = fabric; x.fillRect(X0, 0, PW, H);
  const t = document.createElement('canvas'); t.width = t.height = 150; t.getContext('2d').drawImage(tex, 0, 0, 150, 150);
  if (mode === 'flat') { const h = fit * art.height / art.width; x.imageSmoothingQuality = 'high'; x.drawImage(art, (W - fit) / 2, (H - h) / 2, fit, h); return c.toDataURL('image/png'); }
  x.fillStyle = x.createPattern(t, 'repeat'); x.fillRect(X0, 0, PW, H);
  // Cloth is never evenly lit: broad, soft folds under the stitching.
  const fold = (cx, cy, r, col) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(X0, 0, PW, H); };
  const p = plan(crisp, { palette, width: fit, row: Math.max(3.4, fit / 190), satin: fit * .12, maxLength: fit * .05 });
  const l = document.createElement('canvas'); l.width = p.w + 120; l.height = p.h + 120; draw(l.getContext('2d'), p, 60, 60);
  const ox = X0 + (PW - p.w) / 2 - 60, oy = (H - p.h) / 2 - 60;
  // Relief: thread stands up off the cloth, so light catches its upper-left edges and its lower-right edges fall into shade.
  const rim = (col, dx, dy, blur, alpha) => {
    const r = document.createElement('canvas'); r.width = l.width; r.height = l.height; const q = r.getContext('2d');
    q.drawImage(l, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, r.width, r.height);
    q.globalCompositeOperation = 'destination-out'; q.filter = `blur(${blur}px)`; q.drawImage(l, dx, dy);
    const lc = l.getContext('2d'); lc.save(); lc.globalCompositeOperation = 'source-atop'; lc.globalAlpha = alpha; lc.drawImage(r, 0, 0); lc.restore();
  };
  const e = Math.max(2.5, fit / 170);
  rim('#fff', e, e, e * 1.1, .42); rim('#000', -e, -e, e * 1.2, .5);
  { const lc = l.getContext('2d'), g = lc.createLinearGradient(0, 0, l.width, l.height); g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.2)');
    lc.save(); lc.globalCompositeOperation = 'source-atop'; lc.fillStyle = g; lc.fillRect(0, 0, l.width, l.height); lc.restore(); }
  // Stitching pulls the cloth in a little and stands above it: a tight contact shadow and a soft, wider one.
  x.save(); x.shadowColor = patch ? 'rgba(10,4,6,.62)' : 'rgba(10,4,6,.42)'; x.shadowBlur = patch ? 26 : 26; x.shadowOffsetX = patch ? 7 : 5; x.shadowOffsetY = patch ? 12 : 11; x.drawImage(l, ox, oy); x.restore();
  x.save(); x.shadowColor = 'rgba(10,4,6,.6)'; x.shadowBlur = e * 1.6; x.shadowOffsetX = e * .5; x.shadowOffsetY = e * 1.1; x.drawImage(l, ox, oy); x.restore();
  x.drawImage(l, ox, oy);
  fold(X0 + PW * .12, H * .05, H * .95, 'rgba(255,255,255,.17)'); fold(X0 + PW, H, H * .95, 'rgba(8,2,6,.36)');
  if (split) { x.fillStyle = flat; x.fillRect(0, 0, X0, H); const h = fit * art.height / art.width; x.drawImage(art, (X0 - fit) / 2, (H - h) / 2, fit, h); }
  return c.toDataURL('image/png');
}'''
# The crest for the artwork-to-thread scene on the home page, planned at one size and scaled on screen.
PLAN = """async () => {
  const { loadImage, prepare, plan } = await import('/assets/js/stitch.js');
  const art = prepare(await loadImage('/assets/img/crest.webp'), { removeBackground: false });
  const p = plan(art, { width: 760, row: 3.4, satin: 92, maxLength: 30, palette: [[150, 23, 50], [217, 169, 58], [246, 242, 232], [185, 138, 37], [23, 38, 77]] });
  return { w: p.w, h: p.h, row: p.row, pad: p.pad, stitches: p.stitches.map((s) => s.map((v) => Math.round(v * 10) / 10)), flat: p.flat.toDataURL(), edge: p.edge.toDataURL() };
}"""

if __name__ == '__main__':
    out, img = Path('docs/artwork'), Path('src/assets/img')
    uri = lambda s: 'data:image/svg+xml;base64,' + base64.b64encode(s.encode()).decode()
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome'); g = b.new_page(); g.goto('http://localhost:4321/404.html')
        def shot(name, src, pal, *a):
            im = Image.open(io.BytesIO(base64.b64decode(g.evaluate(PAGE, [src, pal] + list(a) + ['/assets/img/twill.png']).split(',')[1])))
            if a[-1] == 'art': im.save(img / f'{name}.webp', quality=90, method=6); return
            im = im.convert('RGB')
            for w in (800, 1600): im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).save(img / f'{name}-{w}.webp', quality=82, method=6)
        for n, (draw, fabric, flat, share, patch) in MARKS.items():
            s = draw(); (out / f'{n}.svg').write_text(s); pal = palette(s)
            g.set_viewport_size({'width': 1600, 'height': 1600})
            h = b.new_page(viewport={'width': 1600, 'height': 1600}); h.set_content(f'<body style="margin:0;height:1600px;background:{flat};display:grid;place-items:center"><img src="{uri(s)}" style="width:{1100 if n not in ("school",) else 960}px">'); h.wait_for_timeout(300); h.screenshot(path=str(out / f'{n}.png')); h.close()
            shot(f'mark-{n}', uri(s), pal, fabric, flat, share, patch, 1600, 1600, 'sewn'); shot(f'flat-{n}', uri(s), pal, flat, flat, share, patch, 1600, 1600, 'flat')
            if n in ('school', 'club', 'lodge', 'site', 'bakery'): shot(f'split-{n}', uri(s), pal, fabric, flat, share * 1.02, patch, 2000, 1333, 'split')
        shot('crest-wide', uri(school()), palette(school()), '#182342', '#fff', .34, 0, 2000, 1333, 'sewn')
        shot('crest', uri(school()), [], '', '', 0, 0, 1000, 0, 'art')
        g.goto('http://localhost:4321/404.html')
        plan = g.evaluate(PLAN)
        for k in ('flat', 'edge'): Image.open(io.BytesIO(base64.b64decode(plan.pop(k).split(',')[1]))).save(img / f'crest-{"under" if k == "flat" else k}.webp', lossless=True, method=6)
        Path('src/assets/js/crest-plan.json').write_text(json.dumps(plan, separators=(',', ':')))
        b.close()
