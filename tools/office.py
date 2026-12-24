"""The quote in Word and Excel, and the letterhead in Word, for Rozelle Embroidery. They follow the invoice and the
letterhead from tools/stationery.py: the same logo, seal, colours, fonts, names, numbers and bank details.

    python tools/office.py        (needs openpyxl: pip install openpyxl)

Writes design-asset/stationery/:
  quote.docx       the quote in Word. Click a grey hint and type over it; the item numbers count by themselves
  invoice.docx     the invoice in Word, the quote's layout with the invoice's number, quote number and reference
  quote.xlsx       the quote in Excel. Type the lines; the amounts, total, deposit and balance add up by themselves
  letterhead.docx  the letterhead in Word, with a letter laid out to type into. Page 2 onwards gets a smaller head
The Word files carry Bellefair and Jost inside them, so they look right in desktop Word without the fonts installed. Excel files can't carry
fonts: install the four .ttf files in fonts/ on every computer that edits quote.xlsx. Those are Google Fonts'
Bellefair and Jost (instanced at 400, 500 and 700 from the variable font), under the SIL Open Font License."""
import io, itertools, uuid, zipfile
from datetime import datetime, timezone
from pathlib import Path
from xml.sax.saxutils import escape

import sys; sys.path.insert(0, str(Path(__file__).parent))
from brand import WINE, OXBLOOD, INK, SOFT, GOLD_SOFT, ASSETS
from stationery import NAME, REG, AREA, WEB, INFO, PEOPLE, BANK, TERMS, DEPOSIT, OUT

FONTS = OUT / 'fonts'
LINE = '#ebe2d9'      # the light rule under each line of a table, as on the invoice
HINT = '#b8aaa2'      # grey hints, as in the HTML invoice
NAMES = [p['name'] for p in PEOPLE.values()]
STAMP = datetime(2026, 12, 24, tzinfo=timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')


def tw(mm):
    """Millimetres to twips, Word's unit (1/20 of a point)."""
    return round(mm * 1440 / 25.4)


def hx(colour):
    return colour.lstrip('#').upper()


# ---------- Pictures: the logo, the seal and the rule, as SVG for Word 2016 and later, with a PNG for older Word ----------
def _rule():
    """The letterhead's rule: gold running stitch over a wine hairline, both at 80 %, as in stationery.py."""
    w = 170
    dashes = ''.join(f'<rect x="{x}" width="{min(22, w * 10 - x)}" height="3.5"/>' for x in range(0, w * 10, 36))
    # preserveAspectRatio none: Word rounds the picture's height to whole points, and would otherwise shrink the
    # rule's width to match and centre it.
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}mm" height="1.1mm" viewBox="0 0 {w * 10} 11" preserveAspectRatio="none">'
           f'<g fill="#c0a175">{dashes}</g><rect y="9.5" width="{w * 10}" height="1.5" fill="#ab455b"/></svg>')
    from PIL import Image, ImageDraw
    k = 40   # pixels per millimetre, about 1000 dpi
    im = Image.new('RGBA', (w * k, round(1.1 * k)), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for x in range(0, w * 10, 36):
        d.rectangle([x * k / 10, 0, min(x + 22, w * 10) * k / 10 - 1, .35 * k - 1], fill='#c0a175')
    d.rectangle([0, .95 * k, w * k, 1.1 * k], fill='#ab455b')
    buf = io.BytesIO(); im.save(buf, 'PNG')
    return svg.encode(), buf.getvalue()


def _small_png(path, size):
    from PIL import Image
    im = Image.open(path); im.thumbnail((size, size))
    buf = io.BytesIO(); im.save(buf, 'PNG')
    return buf.getvalue()


def _mark():
    svg = b'<svg xmlns="http://www.w3.org/2000/svg" width="6mm" height=".25mm" viewBox="0 0 60 2.5" preserveAspectRatio="none"><rect width="60" height="2.5" fill="#d8c3a0"/></svg>'
    from PIL import Image
    buf = io.BytesIO(); Image.new('RGB', (240, 10), '#d8c3a0').save(buf, 'PNG')
    return svg, buf.getvalue()


RULE_SVG, RULE_PNG = _rule()
MARK_SVG, MARK_PNG = _mark()
MEDIA = {
    'logo.svg': (ASSETS / 'logo/rozelle-logo-wine.svg').read_bytes(),
    'logo.png': (ASSETS / 'logo/rozelle-logo-wine.png').read_bytes(),
    'seal.svg': (ASSETS / 'print/rozelle-seal-wine.svg').read_bytes(),
    'seal.png': _small_png(ASSETS / 'print/rozelle-seal-wine.png', 600),
    'rule.svg': RULE_SVG, 'rule.png': RULE_PNG,
    'mark.svg': MARK_SVG, 'mark.png': MARK_PNG,
}
LOGO_H = 599 / 2472   # the logo's height over its width, from its viewBox


# ---------- WordprocessingML, written by hand so every style and space is the one intended ----------
XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
NS = ('xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
      'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" '
      'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
      'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"')
REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/'
IDS = itertools.count(1)


class Part:
    """One XML part of a Word file, and the relationships going out of it."""
    def __init__(self, path):
        self.path, self.rels = path, []

    def rel(self, kind, target):
        rid = f'rId{len(self.rels) + 1}'
        self.rels.append((rid, REL + kind, target))
        return rid

    def rels_xml(self):
        return XML + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + ''.join(
            f'<Relationship Id="{i}" Type="{t}" Target="{g}"/>' for i, t, g in self.rels) + '</Relationships>'


def rpr(font=None, size=None, color=None, caps=False, track=None, style=None):
    x = f'<w:rStyle w:val="{style}"/>' if style else ''
    if font:
        x += f'<w:rFonts w:ascii="{font}" w:hAnsi="{font}" w:eastAsia="{font}" w:cs="{font}"/>'
    if caps:
        x += '<w:caps/>'
    if color:
        x += f'<w:color w:val="{hx(color)}"/>'
    if track:
        x += f'<w:spacing w:val="{track}"/>'
    if size:
        x += f'<w:sz w:val="{round(size * 2)}"/><w:szCs w:val="{round(size * 2)}"/>'
    return f'<w:rPr>{x}</w:rPr>' if x else ''


def run(text, **look):
    return f'<w:r>{rpr(**look)}<w:t xml:space="preserve">{escape(text)}</w:t></w:r>'


def tab(**look):
    return f'<w:r>{rpr(**look)}<w:tab/></w:r>'


def ppr(style=None, jc=None, before=None, after=None, line=None, exact=False, single=False, keep=False, tabs=(), num=False, size=None):
    x = f'<w:pStyle w:val="{style}"/>' if style else ''
    if keep:
        x += '<w:keepNext/>'
    if num:
        x += '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>'
    if tabs:
        x += '<w:tabs>' + ''.join(f'<w:tab w:val="{v}" w:pos="{tw(p)}"/>' for v, p in tabs) + '</w:tabs>'
    sp = ''
    if before is not None:
        sp += f' w:before="{tw(before)}"'
    if after is not None:
        sp += f' w:after="{tw(after)}"'
    if single:
        sp += ' w:line="240" w:lineRule="auto"'
    elif line:
        sp += f' w:line="{round(line * 20)}" w:lineRule="{"exact" if exact else "atLeast"}"'
    if sp:
        x += f'<w:spacing{sp}/>'
    if jc:
        x += f'<w:jc w:val="{jc}"/>'
    if size:
        x += f'<w:rPr><w:sz w:val="{round(size * 2)}"/><w:szCs w:val="{round(size * 2)}"/></w:rPr>'
    return f'<w:pPr>{x}</w:pPr>' if x else ''


def para(*runs, **k):
    return f'<w:p>{ppr(**k)}{"".join(runs)}</w:p>'


def space(mm):
    """An empty paragraph exactly mm tall: the vertical rhythm of the HTML pages, in Word."""
    return (f'<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="{tw(mm)}" w:lineRule="exact"/>'
            '<w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr></w:pPr></w:p>')


END = space(.4)   # Word needs a paragraph after a table that ends a cell or the document


def tbl(widths, rows, jc=None):
    grid = ''.join(f'<w:gridCol w:w="{tw(w)}"/>' for w in widths)
    pr = f'<w:tblW w:w="{tw(sum(widths))}" w:type="dxa"/>' + (f'<w:jc w:val="{jc}"/>' if jc else '')
    pr += ('<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/>'
           '<w:bottom w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar>'
           '<w:tblLook w:val="0000" w:firstRow="0" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="1" w:noVBand="1"/>')
    return f'<w:tbl><w:tblPr>{pr}</w:tblPr><w:tblGrid>{grid}</w:tblGrid>{"".join(rows)}</w:tbl>'


def tr(*cells, header=False):
    return f'<w:tr><w:trPr><w:cantSplit/>{"<w:tblHeader/>" if header else ""}</w:trPr>{"".join(cells)}</w:tr>'


def tc(width, *blocks, top=None, bottom=None, pad=None, valign=None):
    """A table cell. top and bottom are borders, (colour, size in eighths of a point, style); pad is
    (top, right, bottom, left) in millimetres."""
    pr = f'<w:tcW w:w="{tw(width)}" w:type="dxa"/>'
    lines = ''.join(f'<w:{side} w:val="{s[2]}" w:sz="{s[1]}" w:space="0" w:color="{hx(s[0])}"/>'
                    for side, s in (('top', top), ('bottom', bottom)) if s)
    if lines:
        pr += f'<w:tcBorders>{lines}</w:tcBorders>'
    if pad:
        t, r, b, l = pad
        pr += (f'<w:tcMar><w:top w:w="{tw(t)}" w:type="dxa"/><w:left w:w="{tw(l)}" w:type="dxa"/>'
               f'<w:bottom w:w="{tw(b)}" w:type="dxa"/><w:right w:w="{tw(r)}" w:type="dxa"/></w:tcMar>')
    if valign:
        pr += f'<w:vAlign w:val="{valign}"/>'
    body = ''.join(blocks) or '<w:p/>'
    if body.endswith('</w:tbl>'):
        body += END
    return f'<w:tc><w:tcPr>{pr}</w:tcPr>{body}</w:tc>'


def field(hint, alias, value=None, kind='text', items=(), fmt='yyyy/MM/dd', multiline=False, **look):
    """A content control: a grey hint that is replaced as soon as you type, a date picker, or a list of names."""
    pr = f'{rpr(**look)}<w:alias w:val="{escape(alias)}"/><w:tag w:val="{escape(alias)}"/><w:id w:val="{100000 + next(IDS)}"/>'
    if value is None:
        pr += '<w:showingPlcHdr/>'
    if kind == 'date':
        pr += (f'<w:date><w:dateFormat w:val="{fmt}"/><w:lid w:val="en-ZA"/><w:storeMappedDataAs w:val="dateTime"/>'
               '<w:calendar w:val="gregorian"/></w:date>')
    elif kind == 'combo':
        pr += '<w:comboBox>' + ''.join(f'<w:listItem w:displayText="{escape(i)}" w:value="{escape(i)}"/>' for i in items) + '</w:comboBox>'
    else:
        pr += '<w:text w:multiLine="1"/>' if multiline else '<w:text/>'
    shown = run(value, **look) if value is not None else run(hint, style='PlaceholderText', **{k: v for k, v in look.items() if k != 'color'})
    return f'<w:sdt><w:sdtPr>{pr}</w:sdtPr><w:sdtContent>{shown}</w:sdtContent></w:sdt>'


def block_field(hint, alias, **k):
    """A content control round whole paragraphs, for the body of a letter."""
    pr = f'<w:alias w:val="{alias}"/><w:tag w:val="{alias}"/><w:id w:val="{100000 + next(IDS)}"/><w:showingPlcHdr/>'
    return f'<w:sdt><w:sdtPr>{pr}</w:sdtPr><w:sdtContent>{para(run(hint, style="PlaceholderText"), **k)}</w:sdtContent></w:sdt>'


def picture(part, name, w, h, descr=''):
    """A picture in line with the text: the SVG for Word 2016 and later, the PNG for older Word and other apps."""
    pid, png = next(IDS), part.rel('image', f'media/{name}.png')
    svg = part.rel('image', f'media/{name}.svg')
    cx, cy = round(w * 36000), round(h * 36000)
    ext = ('<a:extLst><a:ext uri="{96DAC541-7B7A-43D3-8B79-37D633B846F1}">'
           f'<asvg:svgBlip xmlns:asvg="http://schemas.microsoft.com/office/drawing/2016/SVG/main" r:embed="{svg}"/></a:ext></a:extLst>')
    return ('<w:r><w:rPr><w:noProof/></w:rPr><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">'
            f'<wp:extent cx="{cx}" cy="{cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/>'
            f'<wp:docPr id="{pid}" name="{name}" descr="{escape(descr)}"/>'
            '<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>'
            '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            f'<pic:pic><pic:nvPicPr><pic:cNvPr id="{pid}" name="{name}"/><pic:cNvPicPr/></pic:nvPicPr>'
            f'<pic:blipFill><a:blip r:embed="{png}">{ext}</a:blip><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
            f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>'
            '</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>')


def anchored(part, name, w, h, x, y):
    """A picture fixed on the page at x, y mm from its top left corner, behind the text."""
    emu = lambda mm: round(mm * 36000)
    pic = picture(part, name, w, h)
    pic = pic.replace('<wp:inline distT="0" distB="0" distL="0" distR="0">',
                      '<wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="251659264" behindDoc="1" '
                      'locked="1" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/>'
                      f'<wp:positionH relativeFrom="page"><wp:posOffset>{emu(x)}</wp:posOffset></wp:positionH>'
                      f'<wp:positionV relativeFrom="page"><wp:posOffset>{emu(y)}</wp:posOffset></wp:positionV>')
    pic = pic.replace('<wp:effectExtent l="0" t="0" r="0" b="0"/>', '<wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/>')
    pic = pic.replace('<a:graphicFrameLocks noChangeAspect="1"/>', '<a:graphicFrameLocks/>')
    return pic.replace('</wp:inline>', '</wp:anchor>')


# Fold marks for a DL envelope (105 and 210 mm) and the punch mark (148.5 mm), in the left margin.
FOLDS = ((4, 105), (6, 148.5), (4, 210))


def label(text, **k):
    return para(run(text), style='Label', **k)


# ---------- The head and foot, as on the HTML letterhead and invoice ----------
def head_first(part, gap, marks=False):
    """Page 1: the logo, the contact list, the stitched rule, then the gap before the page's first line."""
    contacts = [para(run(p['name'], font='Jost Medium', color=WINE, size=8), run(' ', size=8, track=74), run(p['phone'], size=8),
                     jc='right', line=12.8, exact=True) for p in PEOPLE.values()]
    contacts += [para(run(t, size=8), jc='right', line=12.8, exact=True) for t in (INFO, PEOPLE['theuns']['email'], WEB)]
    logo = para(picture(part, 'logo', 66, 66 * LOGO_H, NAME), single=True)
    top = tbl([100, 70], [tr(tc(100, logo, valign='top'), tc(70, *contacts, pad=(.5, 0, 0, 0), valign='top'))])
    folds = ''.join(anchored(part, 'mark', w, .25, 5, y) for w, y in FOLDS) if marks else ''
    return top + para(picture(part, 'rule', 170, 1.1), folds, before=7, single=True) + space(gap)


def head_rest(part):
    """Page 2 onwards: a smaller logo and the page number, over the same rule."""
    look = dict(size=8, color=SOFT)
    page = para(run('Page ', **look), f'<w:fldSimple w:instr=" PAGE "><w:r>{rpr(**look)}<w:t>2</w:t></w:r></w:fldSimple>', jc='right', single=True)
    logo = para(picture(part, 'logo', 38, 38 * LOGO_H, NAME), single=True)
    return tbl([100, 70], [tr(tc(100, logo, valign='bottom'), tc(70, page, valign='bottom'))]) + para(picture(part, 'rule', 170, 1.1), before=3, single=True)


def foot(part):
    look = dict(size=7, color=SOFT, track=3)
    bar = run(' ', size=7, track=96) + run('|', size=7, color=GOLD_SOFT) + run(' ', size=7, track=96)
    return (para(picture(part, 'seal', 9, 9), jc='center', after=2.4, single=True) +
            para(run(NAME, **look), bar, run(f'Reg. no. {REG}', **look), bar, run(AREA, **look), jc='center', line=10, exact=True))


# ---------- The two documents ----------
# The quote and the invoice share one layout; only these words differ.
QUOTE = dict(title='Quote', to='Quote for', ref='Use the quote number',
             meta=(('Quote no.', 'Quote number', 'text'), ('Date', 'Choose a date', 'date'),
                   ('Valid until', 'Choose a date', 'date'), ('Your ref.', 'Their reference', 'text')))
INVOICE = dict(title='Invoice', to='Invoice to', ref='Use the invoice number',
               meta=(('Invoice no.', 'Invoice number', 'text'), ('Date', 'Choose a date', 'date'),
                     ('Quote no.', 'Quote number', 'text'), ('Your ref.', 'Their reference', 'text')))


def quote_body(part, doc=QUOTE):
    small = dict(line=14.4, exact=True)
    meta = []
    for name, hint, kind in doc['meta']:
        meta.append(tr(tc(30, para(run(name, size=9, color=SOFT), **small)),
                       tc(50, para(field(hint, name, kind=kind, font='Jost Medium', size=9, color=INK), jc='right', **small))))
    # Everything on the right (the details, From, the totals, the payment details) starts on the same line, 90 mm in.
    title = tbl([90, 80], [tr(tc(90, para(run(doc['title']), style='Title'), valign='bottom'), tc(80, tbl([30, 50], meta), valign='bottom'))])

    L = dict(line=14.7, exact=True)
    client = [label(doc['to']), para(field('Company or name', 'Company', font='Jost Medium', size=9.5, color=INK), **L)]
    for name, hint in (('Attention', 'Contact person'), ('Phone', 'Phone number'), ('Email', 'Email address'), ('VAT no.', 'If they have one')):
        client.append(para(run(name, size=9.5, color=SOFT), tab(size=9.5), field(hint, name, size=9.5, color=INK), tabs=[('left', 22)], **L))
    us = [label('From'), para(run(NAME, font='Jost Medium', size=9.5), **L)]
    us += [para(run(t, size=9.5), **L) for t in (f'Reg. no. {REG}', AREA, INFO)]
    parties = tbl([80, 10, 80], [tr(tc(80, *client), tc(10), tc(80, *us))])

    # The lines: the item numbers are a numbered list, so a row added with Tab, or one deleted, renumbers itself.
    W = (12, 86, 16, 28, 28)
    heads = (('Item', None), ('Description', None), ('Qty', 'right'), ('Unit price', 'right'), ('Amount', 'right'))
    pads = lambda i: (0 if i == 4 else (4 if i == 1 else 2))
    rows = [tr(*[tc(w, label(h, jc=j, after=0), bottom=(WINE, 6, 'single'), pad=(0, pads(i), 2, 0), valign='bottom')
                 for i, ((h, j), w) in enumerate(zip(heads, W))], header=True)]
    cell = dict(size=9.5, line=15.2)
    for _ in range(5):
        rows.append(tr(*[tc(w, para(num=i == 0, jc='right' if i > 1 else None, **cell), bottom=(LINE, 4, 'single'), pad=(1.8, pads(i), 1.8, 0))
                         for i, w in enumerate(W)]))
    items = tbl(W, rows)

    rule = (WINE, 6, 'single')
    money = lambda name, **look: field('R 0.00', name, **look)
    totals = tbl([50, 30], [
        tr(tc(50, para(run('Total', font='Bellefair', size=16, color=OXBLOOD), single=True), top=rule, pad=(2.6, 0, 1.4, 0), valign='bottom'),
           tc(30, para(money('Total', font='Bellefair', size=16, color=OXBLOOD), jc='right', single=True), top=rule, pad=(2.6, 0, 1.4, 0), valign='bottom')),
        tr(tc(50, para(run(f'Deposit to start, {DEPOSIT} %', size=9, color=SOFT), **small)),
           tc(30, para(money('Deposit', size=9, color=INK), jc='right', **small))),
        tr(tc(50, para(run('Balance before collection', size=9, color=SOFT), **small)),
           tc(30, para(money('Balance', size=9, color=INK), jc='right', **small))),
    ])
    sign = [para(run('Kind regards'), before=3), para(field('', 'Signed by', value=PEOPLE['theuns']['name'], kind='combo', items=NAMES,
                                                            font='Bellefair', size=14, color=OXBLOOD), before=1.2)]
    close = tbl([90, 80], [tr(tc(90, *sign, valign='top'), tc(80, totals, valign='top'))])

    dash = (GOLD_SOFT, 4, 'dashed')
    terms = [label('Terms')] + [para(run(f'{k}: ', font='Jost Medium', size=9), run(v, size=9), line=14.4, after=.8) for k, v in TERMS]
    pay = [label('Payment details')] + [para(run(k, size=9, color=SOFT), tab(size=9), run(v, size=9), tabs=[('left', 28)], **small)
                                        for k, v in [*BANK.items(), ('Reference', doc['ref'])]]
    bottom = tbl([80, 10, 80], [tr(tc(80, *terms, top=dash, pad=(5, 0, 0, 0)), tc(10, top=dash), tc(80, *pay, top=dash, pad=(5, 0, 0, 0)))])
    return title + space(6) + parties + space(7) + items + space(6) + close + space(6) + bottom + END


def letter_body(part):
    to = [label('To'), para(field('Name, company and address', 'To', multiline=True))]
    date = [label('Date'), para(field('Choose a date', 'Date', kind='date', fmt='d MMMM yyyy'))]
    return (tbl([90, 80], [tr(tc(90, *to, pad=(0, 10, 0, 0), valign='top'), tc(80, *date, valign='top'))]) +
            para(field('Subject', 'Subject', font='Bellefair', size=16, color=OXBLOOD), before=12, line=20.8) +
            para(field('Dear …', 'Greeting'), before=6) +
            block_field('Type your letter here.', 'Letter', style='Letter', before=4) +
            para(run('Kind regards'), before=4, keep=True) +
            para(field('Your name', 'Your name', kind='combo', items=NAMES, font='Bellefair', size=14, color=OXBLOOD), before=12, keep=True) +
            para(field('Your phone number', 'Your number', size=9, color=SOFT)))


# ---------- The rest of the package: styles, numbering, settings, fonts ----------
def font_attrs(f):
    return f'w:ascii="{f}" w:hAnsi="{f}" w:eastAsia="{f}" w:cs="{f}"'


STYLES = (XML + f'<w:styles {NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts {font_attrs("Jost")}/><w:color w:val="{hx(INK)}"/>'
          '<w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="en-ZA" w:eastAsia="en-ZA" w:bidi="ar-SA"/></w:rPr></w:rPrDefault>'
          '<w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="336" w:lineRule="atLeast"/></w:pPr></w:pPrDefault></w:docDefaults>'
          '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'
          '<w:style w:type="character" w:default="1" w:styleId="DefaultParagraphFont"><w:name w:val="Default Paragraph Font"/><w:uiPriority w:val="1"/><w:semiHidden/><w:unhideWhenUsed/></w:style>'
          '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:uiPriority w:val="99"/><w:semiHidden/><w:unhideWhenUsed/>'
          '<w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>'
          '<w:style w:type="numbering" w:default="1" w:styleId="NoList"><w:name w:val="No List"/><w:uiPriority w:val="99"/><w:semiHidden/><w:unhideWhenUsed/></w:style>'
          f'<w:style w:type="character" w:styleId="PlaceholderText"><w:name w:val="Placeholder Text"/><w:basedOn w:val="DefaultParagraphFont"/><w:uiPriority w:val="99"/><w:semiHidden/><w:rPr><w:color w:val="{hx(HINT)}"/></w:rPr></w:style>'
          '<w:style w:type="paragraph" w:styleId="Header"><w:name w:val="header"/><w:basedOn w:val="Normal"/><w:uiPriority w:val="99"/><w:unhideWhenUsed/></w:style>'
          '<w:style w:type="paragraph" w:styleId="Footer"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:uiPriority w:val="99"/><w:unhideWhenUsed/></w:style>'
          f'<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="10"/><w:qFormat/>'
          f'<w:pPr><w:spacing w:line="240" w:lineRule="auto"/></w:pPr><w:rPr><w:rFonts {font_attrs("Bellefair")}/><w:color w:val="{hx(OXBLOOD)}"/><w:sz w:val="64"/><w:szCs w:val="64"/></w:rPr></w:style>'
          f'<w:style w:type="paragraph" w:customStyle="1" w:styleId="Label"><w:name w:val="Label"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>'
          f'<w:pPr><w:keepNext/><w:spacing w:after="{tw(1.6)}" w:line="240" w:lineRule="auto"/></w:pPr>'
          f'<w:rPr><w:rFonts {font_attrs("Jost Medium")}/><w:caps/><w:color w:val="{hx(WINE)}"/><w:spacing w:val="20"/><w:sz w:val="15"/><w:szCs w:val="15"/></w:rPr></w:style>'
          '<w:style w:type="paragraph" w:customStyle="1" w:styleId="Letter"><w:name w:val="Letter"/><w:basedOn w:val="Normal"/><w:qFormat/>'
          '<w:pPr><w:spacing w:after="200"/></w:pPr></w:style>'
          '</w:styles>')

NUMBERING = (XML + f'<w:numbering {NS}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/>'
             '<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:suff w:val="nothing"/><w:lvlText w:val="%1"/><w:lvlJc w:val="left"/>'
             f'<w:pPr><w:ind w:left="0" w:firstLine="0"/></w:pPr><w:rPr><w:color w:val="{hx(SOFT)}"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr></w:lvl>'
             '</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>')

SETTINGS = (XML + f'<w:settings {NS}><w:zoom w:percent="100"/><w:embedTrueTypeFonts/><w:defaultTabStop w:val="720"/>'
            '<w:characterSpacingControl w:val="doNotCompress"/>'
            '<w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat>'
            '<w:themeFontLang w:val="en-ZA"/><w:doNotAutoCompressPictures/><w:decimalSymbol w:val="."/><w:listSeparator w:val=","/></w:settings>')

EMBED = [('Jost', 'swiss', {'Regular': 'Jost-Regular.ttf', 'Bold': 'Jost-Bold.ttf'}),
         ('Jost Medium', 'swiss', {'Regular': 'Jost-Medium.ttf'}),
         ('Bellefair', 'roman', {'Regular': 'Bellefair-Regular.ttf'})]


def obfuscated(path, key):
    """A font as Word embeds it (ECMA-376 Part 1, 17.8.1): the first 32 bytes XORed with the key's GUID, read
    from its last byte to its first."""
    data, k = bytearray(path.read_bytes()), bytes.fromhex(key.strip('{}').replace('-', ''))[::-1]
    for i in range(32):
        data[i] ^= k[i % 16]
    return bytes(data)


def write_docx(path, title, body, gap, marks=False):
    global IDS
    IDS = itertools.count(1)
    doc, table = Part('word/document.xml'), Part('word/fontTable.xml')
    h1, h2, f1, f2 = (Part(f'word/{n}.xml') for n in ('header1', 'header2', 'footer1', 'footer2'))
    for kind, target in (('styles', 'styles.xml'), ('settings', 'settings.xml'), ('fontTable', 'fontTable.xml'), ('numbering', 'numbering.xml')):
        doc.rel(kind, target)
    hf = {h1: ('w:hdr', head_first(h1, gap, marks)), h2: ('w:hdr', head_rest(h2)), f1: ('w:ftr', foot(f1)), f2: ('w:ftr', foot(f2))}
    rid = {p: doc.rel('header' if tag == 'w:hdr' else 'footer', p.path.split('/')[1]) for p, (tag, _) in hf.items()}
    sect = (f'<w:sectPr><w:headerReference w:type="default" r:id="{rid[h2]}"/><w:headerReference w:type="first" r:id="{rid[h1]}"/>'
            f'<w:footerReference w:type="default" r:id="{rid[f2]}"/><w:footerReference w:type="first" r:id="{rid[f1]}"/>'
            f'<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="{tw(36)}" w:right="{tw(20)}" w:bottom="{tw(30)}" w:left="{tw(20)}" '
            f'w:header="{tw(16)}" w:footer="{tw(11)}" w:gutter="0"/><w:cols w:space="708"/><w:titlePg/><w:docGrid w:linePitch="360"/></w:sectPr>')
    files = {'word/document.xml': XML + f'<w:document {NS}><w:body>{body(doc)}{sect}</w:body></w:document>'}
    for p, (tag, xml) in hf.items():
        files[p.path] = XML + f'<{tag} {NS}>{xml}</{tag}>'
    fonts, n = '', 0
    for name, family, styles in EMBED:
        embeds = ''
        for style, file in styles.items():
            n += 1
            key = '{' + str(uuid.uuid5(uuid.NAMESPACE_URL, f'rozelle/{file}')).upper() + '}'
            files[f'word/fonts/font{n}.odttf'] = obfuscated(FONTS / file, key)
            embeds += f'<w:embed{style} r:id="{table.rel("font", f"fonts/font{n}.odttf")}" w:fontKey="{key}"/>'
        fonts += f'<w:font w:name="{name}"><w:charset w:val="00"/><w:family w:val="{family}"/><w:pitch w:val="variable"/>{embeds}</w:font>'
    files['word/fontTable.xml'] = XML + f'<w:fonts {NS}>{fonts}</w:fonts>'
    files.update({'word/styles.xml': STYLES, 'word/numbering.xml': NUMBERING, 'word/settings.xml': SETTINGS})
    for p in (doc, table, *hf):
        files[p.path.replace('word/', 'word/_rels/') + '.rels'] = p.rels_xml()
    for name, data in MEDIA.items():
        files[f'word/media/{name}'] = data
    files['docProps/core.xml'] = (XML + '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
                                  'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" '
                                  'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
                                  f'<dc:title>{escape(title)}</dc:title><dc:creator>{NAME}</dc:creator><cp:lastModifiedBy>{NAME}</cp:lastModifiedBy>'
                                  f'<dcterms:created xsi:type="dcterms:W3CDTF">{STAMP}</dcterms:created>'
                                  f'<dcterms:modified xsi:type="dcterms:W3CDTF">{STAMP}</dcterms:modified></cp:coreProperties>')
    files['_rels/.rels'] = (XML + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
                            f'<Relationship Id="rId1" Type="{REL}officeDocument" Target="word/document.xml"/>'
                            '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
                            '</Relationships>')
    wml = 'application/vnd.openxmlformats-officedocument.wordprocessingml.'
    over = {'/word/document.xml': 'document.main', '/word/styles.xml': 'styles', '/word/settings.xml': 'settings',
            '/word/fontTable.xml': 'fontTable', '/word/numbering.xml': 'numbering', '/word/header1.xml': 'header',
            '/word/header2.xml': 'header', '/word/footer1.xml': 'footer', '/word/footer2.xml': 'footer'}
    types = (XML + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
             '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
             '<Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>'
             '<Default Extension="svg" ContentType="image/svg+xml"/>'
             '<Default Extension="odttf" ContentType="application/vnd.openxmlformats-officedocument.obfuscatedFont"/>'
             + ''.join(f'<Override PartName="{k}" ContentType="{wml}{v}+xml"/>' for k, v in over.items()) +
             '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>')
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('[Content_Types].xml', types)
        for name, data in files.items():
            z.writestr(name, data)


# ---------- The quote in Excel ----------
def write_xlsx(path):
    from openpyxl import Workbook
    from openpyxl.cell.rich_text import CellRichText, TextBlock
    from openpyxl.cell.text import InlineFont
    from openpyxl.drawing.image import Image
    from openpyxl.styles import Alignment, Border, Font, Side
    from openpyxl.workbook.defined_name import DefinedName
    from openpyxl.worksheet.datavalidation import DataValidation
    from openpyxl.worksheet.page import PageMargins

    wb = Workbook()
    ws = wb.active
    ws.title = 'Quote'
    wb.properties.title, wb.properties.creator = f'Quote, {NAME}', NAME
    MONEY, DATE = '"R "#,##0.00', 'yyyy/mm/dd'

    def font(size=9.5, color=INK, name='Jost'):
        return Font(name=name, size=size, color=hx(color))

    def inline(text, size=9.5, color=INK, name='Jost'):
        return TextBlock(InlineFont(rFont=name, sz=size, color=hx(color)), text)

    def put(ref, value, f=None, h=None, v='center', wrap=False, fmt=None, merge=None):
        if merge:
            ws.merge_cells(merge)
        cell = ws[ref]
        cell.value = value
        cell.font = f or font()
        cell.alignment = Alignment(horizontal=h, vertical=v, wrap_text=wrap)
        if fmt:
            cell.number_format = fmt
        return cell

    def line(row, style, colour, cols='ABCDE', side='bottom'):
        for c in cols:
            ws[f'{c}{row}'].border = Border(**{side: Side(style=style, color=hx(colour))})

    def tip(ref, title, text):
        dv = DataValidation(showInputMessage=True, promptTitle=title, prompt=text)
        ws.add_data_validation(dv)
        dv.add(ref)

    # Columns in millimetres, as the Word quote; Excel measures them in the width of a digit of Calibri 11.
    for col, mm in zip('ABCDEFGH', (14, 78, 22, 28, 28, 6, 70, 20)):
        ws.column_dimensions[col].width = round(mm * 96 / 25.4 / 7, 2)
    heights = {6: 17, 7: 3.5, 8: 26, 13: 18, 14: 16, 20: 20, 21: 18, 30: 14, 31: 14, 32: 28, 33: 15, 34: 15, 35: 18, 36: 24}
    heights |= {r: 12.8 for r in range(1, 6)} | {r: 14.4 for r in range(9, 13)} | {r: 14.7 for r in range(15, 20)}
    # An item row holds two lines of a description (Jost's line is 1.45 times its size).
    heights |= {r: 29 for r in range(22, 29)} | {29: 6} | {r: 15 for r in range(37, 43)}
    for r, h in heights.items():
        ws.row_dimensions[r].height = h

    # The head: the logo, the contact list on the right, the stitched rule.
    logo = Image(str(ASSETS / 'logo/rozelle-logo-wine.png'))
    logo.width, logo.height = round(66 * 96 / 25.4), round(66 * 96 / 25.4 * 582 / 2400)
    ws.add_image(logo, 'A1')
    for r, p in enumerate(PEOPLE.values(), 1):
        put(f'E{r}', CellRichText(inline(p['name'], 8, WINE, 'Jost Medium'), inline(f'   {p["phone"]}', 8)), h='right')
    for r, t in enumerate((INFO, PEOPLE['theuns']['email'], WEB), 3):
        put(f'E{r}', t, font(8), h='right')
    line(6, 'dashed', '#c0a175')
    line(7, 'thin', '#ab455b')

    # Title and the quote's details.
    put('A9', 'Quote', font(32, OXBLOOD, 'Bellefair'), v='bottom', merge='A9:C12')
    for r, (name, fmt) in enumerate((('Quote no.', None), ('Date', DATE), ('Valid until', DATE), ('Your ref.', None)), 9):
        put(f'D{r}', name, font(9, SOFT))
        put(f'E{r}', None, font(9, INK, 'Jost Medium'), h='right', fmt=fmt)
    tip('E9', 'Quote number', 'It also goes into the payment reference at the bottom.')
    tip('E10', 'Date', 'Type the date, or press Ctrl and ; for today.')
    tip('E11', 'Valid until', 'The last day this price holds.')
    tip('E12', 'Their reference', 'The order or reference number the client gave you, if any.')

    # Who it is for, and who it is from.
    put('A14', 'QUOTE FOR', font(7.5, WINE, 'Jost Medium'), v='bottom', merge='A14:B14')
    put('C14', 'FROM', font(7.5, WINE, 'Jost Medium'), v='bottom', merge='C14:E14')
    put('A15', None, font(9.5, INK, 'Jost Medium'), merge='A15:B15')
    tip('A15', 'Company or name', 'Who the quote is for.')
    for r, (name, hint) in enumerate((('Attn', 'The person to speak to.'), ('Tel', 'Their phone number.'), ('Email', 'Their email address.'), ('VAT no.', 'Only if they have one.')), 16):
        put(f'A{r}', name, font(8.5, SOFT))
        put(f'B{r}', None)
        tip(f'B{r}', {'Attn': 'Contact person', 'Tel': 'Phone', 'Email': 'Email', 'VAT no.': 'VAT number'}[name], hint)
    put('C15', NAME, font(9.5, INK, 'Jost Medium'), merge='C15:E15')
    for r, t in enumerate((f'Reg. no. {REG}', AREA, INFO), 16):
        put(f'C{r}', t, merge=f'C{r}:E{r}')

    # The lines. A, the item number, and E, the amount, fill in by themselves.
    for col, (t, h) in zip('ABCDE', (('ITEM', None), ('DESCRIPTION', None), ('QTY', 'right'), ('UNIT PRICE', 'right'), ('AMOUNT', 'right'))):
        put(f'{col}21', t, font(7.5, WINE, 'Jost Medium'), h=h, v='bottom')
    line(21, 'medium', WINE)
    first, last = 22, 28
    for r in range(first, last + 1):
        put(f'A{r}', f'=IF(B{r}="","",COUNTA($B${first}:B{r}))', font(9.5, SOFT), h='left')
        put(f'B{r}', None, wrap=True)
        put(f'C{r}', None, h='right', fmt='#,##0')
        put(f'D{r}', None, h='right', fmt=MONEY)
        put(f'E{r}', f'=IF(OR(C{r}="",D{r}=""),"",C{r}*D{r})', h='right', fmt=MONEY)
        line(r, 'thin', LINE)
    tip(f'B{first}:B{last}', 'Description', 'What you will make: the garment, the logo and where it goes. Two lines fit; for more, make the row taller.')
    tip(f'C{first}:C{last}', 'Quantity', 'How many.')
    tip(f'D{first}:D{last}', 'Unit price', 'The price for one, as a number: 45 or 45.50.')

    # Subtotal and VAT only if a rate is set (H3); the total, the deposit and the balance; the sign-off beside them.
    lines = f'E{first}:E{last}'
    put('C30', '=IF(VAT_RATE>0,"Subtotal","")', font(9, SOFT), merge='C30:D30')
    put('E30', f'=IF(VAT_RATE>0,SUM({lines}),"")', font(9), h='right', fmt=MONEY)
    # Not TEXT(x, "0 %"): its format string follows the PC's locale, and in en-ZA that space is the
    # thousands separator, which divides by 1 000.
    put('C31', '=IF(VAT_RATE>0,"VAT "&ROUND(VAT_RATE*100,2)&" %","")', font(9, SOFT), merge='C31:D31')
    put('E31', f'=IF(VAT_RATE>0,ROUND(SUM({lines})*VAT_RATE,2),"")', font(9), h='right', fmt=MONEY)
    put('C32', '=IF(VAT_RATE>0,"Total incl. VAT","Total")', font(16, OXBLOOD, 'Bellefair'), v='bottom', merge='C32:D32')
    put('E32', f'=SUM({lines})+N(E31)', font(16, OXBLOOD, 'Bellefair'), h='right', v='bottom', fmt=MONEY)
    line(32, 'medium', WINE, 'CDE', 'top')
    put('C33', '="Deposit to start, "&ROUND(DEPOSIT*100,2)&" %"', font(9, SOFT), merge='C33:D33')
    put('E33', '=IF(E32=0,"",ROUND(E32*DEPOSIT,2))', font(9), h='right', fmt=MONEY)
    put('C34', 'Balance before collection', font(9, SOFT), merge='C34:D34')
    put('E34', '=IF(E32=0,"",E32-E33)', font(9), h='right', fmt=MONEY)
    # The sign-off shares its first line with Total, as in the Word quote.
    put('A32', 'Kind regards', font(10), v='bottom', merge='A32:B32')
    put('A33', PEOPLE['theuns']['name'], font(14, OXBLOOD, 'Bellefair'), v='top', merge='A33:B34')
    names = DataValidation(type='list', formula1='"' + ','.join(NAMES) + '"', allow_blank=True, showInputMessage=True,
                           promptTitle='Signed by', prompt='Choose who sends the quote.')
    ws.add_data_validation(names)
    names.add('A33')

    # Terms on the left, payment details on the right, under a dashed line.
    line(35, 'dashed', GOLD_SOFT)
    put('A36', 'TERMS', font(7.5, WINE, 'Jost Medium'), v='bottom', merge='A36:B36')
    put('C36', 'PAYMENT DETAILS', font(7.5, WINE, 'Jost Medium'), v='bottom', merge='C36:E36')
    terms = []
    for k, (key, text) in enumerate(TERMS):
        terms += [inline('\n', 9), inline('\n', 4)] if k else []
        terms += [inline(f'{key}: ', 9, INK, 'Jost Medium'), inline(text, 9)]
    put('A37', CellRichText(*terms), v='top', wrap=True, merge='A37:B42')
    for r, (key, text) in enumerate([*BANK.items(), ('Reference', '=IF(E9="","Use the quote number",E9)')], 37):
        put(f'C{r}', key, font(9, SOFT))
        put(f'D{r}', text, font(9), merge=f'D{r}:E{r}')

    # Settings, beside the page and not printed.
    put('G2', 'Settings (not printed)', font(9, WINE, 'Jost Medium'))
    put('G3', 'VAT rate, only if you are registered for VAT', font(9))
    put('H3', None, font(9, INK, 'Jost Medium'), h='right', fmt='0 %')
    put('G4', 'Deposit to start an order', font(9))
    put('H4', DEPOSIT / 100, font(9, INK, 'Jost Medium'), h='right', fmt='0 %')
    put('G6', 'Item numbers, amounts, the total, the deposit and the balance', font(8.5, SOFT))
    put('G7', 'fill in by themselves. Type in the other cells.', font(8.5, SOFT))
    tip('H3', 'VAT rate', 'Leave it empty unless you are VAT registered. Then type 15%.')
    tip('H4', 'Deposit', 'The share of the total paid to start an order.')
    wb.defined_names['VAT_RATE'] = DefinedName('VAT_RATE', attr_text="Quote!$H$3")
    wb.defined_names['DEPOSIT'] = DefinedName('DEPOSIT', attr_text="Quote!$H$4")

    # The page: A4, the quote centred, never wider than the paper, with the company line at the foot.
    ws.print_area = 'A1:E42'
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.page_setup.orientation = 'portrait'
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, 1
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.print_options.horizontalCentered = True
    ws.page_margins = PageMargins(left=.79, right=.79, top=.55, bottom=.75, header=.3, footer=.35)
    ws.oddFooter.center.text = f'{NAME}   |   Reg. no. {REG}   |   {AREA}'
    ws.oddFooter.center.size, ws.oddFooter.center.font, ws.oddFooter.center.color = 7, 'Jost,Regular', hx(SOFT)
    ws.sheet_view.showGridLines = False
    ws.sheet_view.selection[0].activeCell = ws.sheet_view.selection[0].sqref = 'A15'

    # openpyxl marks a rich-text run xml:space="preserve" only if it has visible text. The line breaks
    # between the terms are runs of their own; unmarked, Excel empties them and refuses the whole file.
    import openpyxl.cell.rich_text as rich
    def keep_space(node):
        if node.text and node.text != node.text.strip():
            node.set('{http://www.w3.org/XML/1998/namespace}space', 'preserve')
    rich.whitespace = keep_space
    wb.save(path)


if __name__ == '__main__':
    missing = [f for _, _, s in EMBED for f in s.values() if not (FONTS / f).exists()]
    if missing:
        sys.exit(f'Missing fonts in {FONTS}: {", ".join(missing)}')
    write_docx(OUT / 'quote.docx', f'Quote, {NAME}', quote_body, 8)
    write_docx(OUT / 'invoice.docx', f'Invoice, {NAME}', lambda part: quote_body(part, INVOICE), 8)
    write_docx(OUT / 'letterhead.docx', f'Letter, {NAME}', letter_body, 12, marks=True)
    write_xlsx(OUT / 'quote.xlsx')
    print('quote.docx, invoice.docx, letterhead.docx and quote.xlsx written')
