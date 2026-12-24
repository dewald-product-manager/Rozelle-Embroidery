import { existsSync } from 'node:fs';
import { esc, faq, faqSchema, SITE, CONTACT, WA_ICON } from '../lib.mjs';
import { FABRICS } from './home.mjs';
import { SECTORS, STYLES, GROUP_NAMES, ICON_TOPICS, LIBRARY } from '../assets/js/studio-kit.js';
import { TEMPLATES } from '../assets/js/studio-parts.js';
const COUNT = LIBRARY.length + TEMPLATES.length;

// Every garment photographed for Try it on (tools/tryon.py), in the order people usually order them.
const GARMENTS = [['polo', 'Golf shirt'], ['tee', 'T-shirt'], ['hoodie', 'Hoodie'], ['jacket', 'Softshell'], ['work', 'Work shirt'], ['chef', 'Chef jacket'], ['scrubs', 'Scrub top'],
  ['vest', 'Safety vest'], ['apron', 'Apron'], ['cap', 'Cap'], ['beanie', 'Beanie'], ['tote', 'Tote bag'], ['backpack', 'Backpack'], ['towel', 'Towel']];
const thumbOf = (k) => existsSync(new URL(`../assets/img/try/${k}-thumb.webp`, import.meta.url));
const garmentPick = () => GARMENTS.map(([v, t]) => `<label><input type="radio" name="garment" value="${v}"${v === 'polo' ? ' checked' : ''}><span>${thumbOf(v) ? `<img src="/assets/img/try/${v}-thumb.webp" alt="" width="80" height="80" loading="lazy" decoding="async">` : ''}${t}</span></label>`).join('');
const RAIL = [
  ['templates', 'Templates', '<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="11" y="3" width="6" height="6" rx="1.5"/><rect x="3" y="11" width="6" height="6" rx="1.5"/><rect x="11" y="11" width="6" height="6" rx="1.5"/>'],
  ['text', 'Words', '<path d="M4 5h12M10 5v11M7 16h6"/>'],
  ['icons', 'Icon', '<path d="M10 3l2 4.5 5 .6-3.7 3.4 1 4.9L10 14l-4.3 2.4 1-4.9L3 8.1l5-.6z"/>'],
  ['colours', 'Colours', '<path d="M10 3a7 7 0 1 0 0 14c1.2 0 1.6-.8 1.3-1.7-.4-1 .2-2 1.3-2H15a2 2 0 0 0 2-2A7 7 0 0 0 10 3z"/><circle cx="6.5" cy="9" r="1"/><circle cx="9" cy="6" r="1"/><circle cx="12.6" cy="6.6" r="1"/>'],
  ['font', 'Font', '<path d="M2.5 16 6.5 5h1l4 11M4 12.5h5"/><circle cx="14.6" cy="13.3" r="2.6"/><path d="M17.2 10.4V16"/>'],
  ['art', 'Pictures', '<rect x="3" y="4" width="14" height="12" rx="1.5"/><path d="M3 13l4-4 4 4 2-2 4 4"/><circle cx="13" cy="8" r="1.3"/>'],
  ['shapes', 'Shapes', '<circle cx="7" cy="7" r="3.5"/><path d="M11 16l3-6 3 6z"/><rect x="3" y="12" width="5" height="5"/>'],
  ['upload', 'Upload', '<path d="M10 13V3M6 7l4-4 4 4M4 13v3h12v-3"/>'],
  ['bg', 'Backdrop', '<rect x="3" y="3" width="14" height="14" rx="2"/><path d="M3 12l14-9M7 17l10-7"/>'],
];
// A phone shows only the four tools most people need; the rest wait behind More.
const PHONE_TOOLS = ['text', 'icons', 'colours', 'font'];
const SVG = Object.fromEntries(RAIL.map(([k, , d]) => [k, d]));
const svg = (d, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 20 20" aria-hidden="true">${d}</svg>`;
const railBtn = ([k, t, d]) => `<button type="button"${PHONE_TOOLS.includes(k) ? '' : ' class="adv"'} data-open="${k}" aria-pressed="${k === 'templates'}">${svg(d)}<span>${t}</span></button>`;
const CHEV = svg('<path d="m8 5 5 5-5 5"/>', 'chev');
const LAYERS = '<path d="M10 3 3 6.5 10 10l7-3.5zM3 10l7 3.5 7-3.5M3 13.5 10 17l7-3.5"/>';
const TRASH = '<path d="M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10"/>';
const ARROW = '<path d="M4 10h11M11 5.5l4.5 4.5-4.5 4.5"/>';
const row = (attr, t, sub, d) => `<button type="button" class="mrow" ${attr}>${svg(d)}<span><b>${t}</b><small>${sub}</small></span>${CHEV}</button>`;
export const studioQs = [
  ['Are the fonts and icons free to use in my logo?', 'Yes. Every font comes from Google Fonts or Fontshare, and every icon, picture and ornament comes from an open-licence set or was drawn by us. All of them may be used in a commercial logo. Other people can use the same icons, so a logo built from them is not yours alone. For a mark you can register as a trade mark, ask Krafted, our design partner, to draw a unique one.'],
  ['What makes a logo stitch well?', 'Bold shapes, solid colours and letters at least 5 mm tall. Up to six thread colours keeps the price down. Thin script fonts and fine lines get lost on a small chest logo, and thread cannot blend colours, so gradients are sewn as one solid colour. The stitch check under the board tells you if anything needs a change.'],
  ['Is the mock-up exactly how it will look?', 'It is close, not exact. The stitches are planned in your browser in a simple way. When you order, we digitise your design properly for the fabric and the size, and we send you a proof before we sew.'],
  ['Can I use my own logo?', 'Yes. Upload a PNG, JPG or SVG and the studio turns it into editable shapes, one per thread colour, so you can recolour it, leave a colour out or split it into parts, then try it on any garment. For the order itself, send us the original file, ideally a vector such as AI, EPS, PDF or SVG.'],
  ['Do my designs leave my device?', 'No. The studio works in your browser and nothing is uploaded to us until you send a quote request. Fonts and icons are loaded from Google Fonts, Fontshare and Iconify while you work.'],
  ['Can you make the design better?', 'Yes. Our design partner Krafted can refine a studio concept into a finished logo, or draw something new. Choose "Design" on the quote form.'],
];

const X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
const HEART = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16.5s-6.5-3.9-6.5-8.6A3.6 3.6 0 0 1 10 5.6a3.6 3.6 0 0 1 6.5 2.3c0 4.7-6.5 8.6-6.5 8.6z"/></svg>';
// The WhatsApp message asks for what we need to price the job, so the chat starts with context.
const waStudio = (name) => `Hi ${name}, I designed a logo in your studio and would like a quote to embroider it.\n\nItems: \nHow many: \nNeeded by: `;
const waLinks = () => CONTACT.people.map(([name, local, intl]) => `<a class="wa" href="https://wa.me/${intl.slice(1)}?text=${encodeURIComponent(waStudio(name))}" target="_blank" rel="noopener">${WA_ICON}<span><b>${name}</b><small>${local}</small></span></a>`).join('');
// One-tap variations of the design on the board: each changes one part of it and goes through undo.
const VARY = [
  ['layout', 'Layout', '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="11" y="3" width="6" height="6" rx="1"/><rect x="3" y="11" width="14" height="6" rx="1"/>'],
  ['colours', 'Colours', '<circle cx="7.5" cy="8" r="4"/><circle cx="12.5" cy="8" r="4"/><circle cx="10" cy="12.5" r="4"/>'],
  ['fonts', 'Fonts', '<path d="M3 16 7.5 4h1L13 16M4.6 12h6.8M13.5 16c0-1.9 1.2-3 3.5-3"/>'],
  ['all', 'Surprise me', '<path d="M10 2.5v3M10 14.5v3M2.5 10h3M14.5 10h3M4.7 4.7l2.1 2.1M13.2 13.2l2.1 2.1M4.7 15.3l2.1-2.1M13.2 6.8l2.1-2.1"/>'],
];
const STARTS = [
  ['name', 'Start with my name', 'A dozen logos made for your name', 'A dozen ideas', '<path d="M4.5 15.5 13 7l2.5 2.5L7 18H4.5zM11.5 8.5l2.5 2.5M14 4l2 2"/>'],
  ['template', 'Browse templates', `${COUNT} designs, each one ready to stitch`, `${COUNT} designs`, '<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="11" y="3" width="6" height="6" rx="1.5"/><rect x="3" y="11" width="6" height="6" rx="1.5"/><rect x="11" y="11" width="6" height="6" rx="1.5"/>'],
  ['file', 'Use my logo file', 'PNG, JPG or SVG. Try it on, then get a quote', 'PNG, JPG or SVG', '<path d="M10 13V3M6 7l4-4 4 4M4 13v3h12v-3"/>'],
];
const seg = (name, items, checked) => items.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === checked ? ' checked' : ''}><span>${t}</span></label>`).join('');

export const studio = () => `<div class="studio" id="studio" data-fabrics="${esc(JSON.stringify(FABRICS))}">
  <h1 class="visually-hidden">Free logo maker</h1>
  <p class="visually-hidden">Make a free logo from your business name, one of ${COUNT} templates or your own file. Change the words, fonts, icons and thread colours, check that it will stitch, then try it on a golf shirt, cap, hoodie or bag at its real size and send it to Rozelle Embroidery in Centurion for a quote.</p>
  <noscript><div class="studio-noscript"><h2>The logo maker needs JavaScript</h2><p>The studio draws your logo in the browser, so it needs JavaScript switched on. You can still see what it does on the <a href="/design/">design page</a>, or send us your logo or idea on the <a href="/quote/">quote form</a> and we will design and embroider it for you.</p></div></noscript>
  <header class="app-bar">
    <a class="app-back" href="/design/" data-back><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5"/></svg><span>Back</span></a>
    <div class="tabs" role="tablist" aria-label="Studio">
      <button type="button" role="tab" id="t-design" data-tab="design" aria-selected="true" aria-controls="tab-design">Design</button>
      <button type="button" role="tab" id="t-try" data-tab="try" aria-selected="false" aria-controls="tab-try" tabindex="-1">Try it on</button>
    </div>
    <div class="bar-acts">
      <button type="button" class="ibtn" data-undo disabled aria-label="Undo" title="Undo (Ctrl+Z)"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5L3 9l4 4M3 9h9a5 5 0 0 1 0 10h-2"/></svg></button>
      <button type="button" class="ibtn" data-redo disabled aria-label="Redo" title="Redo (Ctrl+Y)"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 5l4 4-4 4M17 9H8a5 5 0 0 0 0 10h2"/></svg></button>
      <button type="button" class="ibtn" popovertarget="studio-more" aria-label="Share, save or download" title="Share, save or download"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="4.5" cy="10" r="1.4"/><circle cx="10" cy="10" r="1.4"/><circle cx="15.5" cy="10" r="1.4"/></svg></button>
      <div class="menu" id="studio-more" popover>
        <button type="button" data-share disabled><b>Share</b><small>Send the logo to WhatsApp, email or your photos</small></button>
        <button type="button" data-png disabled><b>Download PNG</b><small>Clear background, for screens and print</small></button>
        <button type="button" data-download disabled><b>Download JPEG</b><small>White background</small></button>
        <button type="button" class="sep" data-save disabled><b>Save to My logos</b><small>Kept on this device</small></button>
        <button type="button" data-mylogos-open><b>My logos</b><small data-mycount>Logos you saved on this device</small></button>
        <button type="button" class="danger" data-clear><b>Clear the board</b><small>Undo brings it back</small></button>
      </div>
    </div>
  </header>

  <section id="tab-design" role="tabpanel" aria-labelledby="t-design" class="studio-grid">
    <nav class="rail" aria-label="Tools">${RAIL.map(railBtn).join('')}<button type="button" class="rail-more" data-open="more" aria-pressed="false">${svg('<circle cx="4.5" cy="10" r="1.3"/><circle cx="10" cy="10" r="1.3"/><circle cx="15.5" cy="10" r="1.3"/>')}<span>More</span></button></nav>
    <div class="drawer-pane sheet" data-sheet="tools"><div class="sheet-grab" aria-hidden="true"><span></span></div><button type="button" class="ibtn sheet-x" data-sheet-close aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>
      <div data-drawer="templates"><h2>Templates</h2>
        <section class="pcard yourwords" aria-labelledby="yw-h"><div class="pcard-h"><h3 id="yw-h">Your words</h3><button type="button" class="pill-btn" data-go="home">${svg('<path d="M10 4v12M4 10h12"/>')}<span>New design</span></button></div>
          <label class="pfield"><span>Name</span><input data-tw="name" maxlength="40" autocomplete="organization" autocapitalize="words" enterkeyhint="next" placeholder="Your business name"></label>
          <label class="pfield"><span>Second line <small>Optional</small></span><input data-tw="tag" maxlength="40" autocapitalize="sentences" enterkeyhint="done" placeholder="For example, Est. 2026"></label>
          <p class="tiny soft">Changes the logo on the board and every template below.</p></section>
        <div class="chiprow" role="radiogroup" aria-label="Kind of template">${seg('tgroup', GROUP_NAMES.map((g) => [g, g === 'All' ? 'All' : g]), 'All')}</div>
        <div class="tgrid" data-templates></div>
        <button type="button" class="btn ghost small see-all" data-seeall>See all ${COUNT} designs</button></div>
      <div data-drawer="text" hidden><h2>Words</h2>
        <div class="words" data-words></div>
        <h3 class="sub-h">Add words</h3>
        <button type="button" class="add-text t1" data-add-text="heading">Add a name</button>
        <button type="button" class="add-text t2" data-add-text="sub">Add a second line</button>
        <button type="button" class="add-text t3" data-add-text="small">Add a small line</button>
        <button type="button" class="add-text t4" data-add-text="curved">Add curved lettering</button>
        <p class="tiny soft">To change how the words look, choose <b>Font</b>.</p></div>
      <div data-drawer="font" hidden><h2>Font</h2>
        <div class="tool-acts"><button type="button" class="btn ghost small" data-vary-k="fonts">${svg('<path d="M3 6h3.5c2.2 0 3.3 1.2 4.5 4s2.3 4 4.5 4H17M3 14h3.5c1.3 0 2.2-.4 3-1.2M12 7.2c.8-.8 1.7-1.2 3-1.2H17M14.5 3.5 17 6l-2.5 2.5M14.5 11.5 17 14l-2.5 2.5"/>')}<span>Shuffle fonts</span></button><button type="button" class="btn ghost small" data-allfonts>All 1,900 fonts</button></div>
        <h3 class="sub-h">Font pairs that stitch well</h3>
        <p class="tiny soft">Tap a pair to set your words in it.</p>
        <div class="pairs" data-pairs></div></div>
      <div data-drawer="icons" hidden><h2>Icons</h2>
        <form class="search" data-search="icons" role="search"><label class="visually-hidden" for="q-icons">Search icons</label><input id="q-icons" name="q" type="search" placeholder="Search, for example leaf" autocomplete="off"><button type="submit">Search</button></form>
        <div class="qchips topics" role="group" aria-label="Browse icons by topic">${ICON_TOPICS.map(([t], i) => `<button type="button" data-topic="${i}" aria-pressed="false">${t}</button>`).join('')}</div>
        <label class="check small"><input type="checkbox" data-solid checked> Solid icons only. They stitch best.</label>
        <label class="stack-field"><span>Icons for a kind of business</span><select data-sector-icons><option value="">Choose…</option>${SECTORS.map((x) => `<option value="${x.key}">${x.name}</option>`).join('')}</select></label>
        <p class="small soft" data-icons-note aria-live="polite"></p><div class="results" data-icon-results></div>
        <p class="tiny soft">Over 100,000 open-licence icons from Phosphor, Fluent, Material, Tabler, Heroicons, Clarity, Unicons, Glyphs, Mingcute and others, through Iconify. All may be used in a commercial logo.</p></div>
      <div data-drawer="art" hidden><h2>Pictures</h2>
        <form class="search" data-search="art" role="search"><label class="visually-hidden" for="q-art">Search pictures</label><input id="q-art" name="q" type="search" placeholder="Search, for example rose" autocomplete="off"><button type="submit">Search</button></form>
        <div class="qchips">${['flower', 'rose', 'bee', 'sun', 'cake', 'tree', 'bird', 'lion', 'grapes', 'sparkles', 'flags'].map((q) => `<button type="button" data-q="${q}">${q}</button>`).join('')}</div>
        <p class="small soft" data-art-note aria-live="polite"></p><div class="results art" data-art-results></div>
        <p class="tiny soft">Colour pictures from Fluent Emoji, Fluent Color, Flat Color Icons and Circle Flags (MIT) and Noto (Apache 2.0). Keep their colours, or recolour them.</p></div>
      <div data-drawer="shapes" hidden><h2>Badges and ornaments</h2><p class="small soft">Frames, patches, shields, ribbons, dividers and motifs, with South African plants. All drawn by us to stitch cleanly.</p><div class="shape-groups" data-shapes></div></div>
      <div data-drawer="colours" hidden><h2>Thread colours</h2><div class="tool-acts"><button type="button" class="btn ghost small" data-vary-k="colours">${svg('<path d="M3 6h3.5c2.2 0 3.3 1.2 4.5 4s2.3 4 4.5 4H17M3 14h3.5c1.3 0 2.2-.4 3-1.2M12 7.2c.8-.8 1.7-1.2 3-1.2H17M14.5 3.5 17 6l-2.5 2.5M14.5 11.5 17 14l-2.5 2.5"/>')}<span>Shuffle colours</span></button></div><p class="small soft">Or pick a set. Each has a dark, an accent and a light thread.</p><div class="palettes" data-palettes></div><button type="button" class="btn ghost small" data-onecolour>Make it one colour</button></div>
      <div data-drawer="upload" hidden><h2>Use your own logo</h2>
        <label class="drop"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 13V3M6 7l4-4 4 4M4 13v3h12v-3"/></svg><b>Choose a file</b><span class="small soft">or drop it on the board. PNG, JPG or SVG.</span><input id="up-file" type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp"></label>
        <p class="small" data-upname></p>
        <label class="check"><input type="checkbox" name="clean" checked> Remove a plain background</label>
        <label class="check"><input type="checkbox" name="trace" checked> Make it editable: turn it into shapes you can recolour</label>
        <p class="small soft">Works best on a flat logo with a few solid colours. A photo becomes a simple poster-style version. Your file stays on this device: send the original with your quote, and a vector file (AI, EPS, PDF or SVG) is best.</p></div>
      <div data-drawer="bg" hidden><h2>Backdrop</h2><div data-bg></div></div>
      <div data-drawer="more" hidden><h2>More</h2>
        <div class="mlist">${row('data-vary-k="layout"', 'New layout', 'The same words, arranged another way', VARY[0][2])}${row('data-vary-k="all"', 'Surprise me', 'A new layout, fonts and colours at once', VARY[3][2])}${row('data-go="templates"', 'Browse templates', `${COUNT} designs`, SVG.templates)}</div>
        <div class="mlist">${row('data-goto="art"', 'Pictures', 'Colour pictures, plants and flags', SVG.art)}${row('data-goto="shapes"', 'Badges and ornaments', 'Frames, shields, ribbons and dividers', SVG.shapes)}${row('data-goto="upload"', 'Use my logo file', 'PNG, JPG or SVG', SVG.upload)}${row('data-goto="bg"', 'Backdrop', 'A colour behind the logo', SVG.bg)}${row('data-goto-parts', 'Parts', 'Every part of the design, in order', LAYERS)}</div>
        <div class="mlist">${row('data-save disabled', 'Save to My logos', 'Kept on this device', '<path d="M10 16.5s-6.5-3.9-6.5-8.6A3.6 3.6 0 0 1 10 5.6a3.6 3.6 0 0 1 6.5 2.3c0 4.7-6.5 8.6-6.5 8.6z"/>')}${row('data-mylogos-open', 'My logos', 'Logos you saved on this device', '<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="11" y="3" width="6" height="6" rx="1.5"/><rect x="3" y="11" width="6" height="6" rx="1.5"/><path d="M14 17s-3-1.8-3-4a1.6 1.6 0 0 1 3-.9 1.6 1.6 0 0 1 3 .9c0 2.2-3 4-3 4z"/>')}</div></div>
    </div>
    <div class="board-col">
      <div class="board-stage"><canvas id="board" tabindex="0" role="img" aria-label="Empty design board"></canvas>
        <div class="empty" data-empty hidden><p class="empty-h">Start a logo</p><div class="empty-acts">${STARTS.map(([k, t, , sub, d]) => `<button type="button" data-from="${k}">${svg(d)}<b>${t}</b><small>${sub}</small></button>`).join('')}</div></div>
      </div>
      <div class="vary" data-vary role="group" aria-label="Try a variation" hidden>${VARY.map(([k, t, svg]) => `<button type="button" data-vary-k="${k}"><svg viewBox="0 0 20 20" aria-hidden="true">${svg}</svg><span>${t}</span></button>`).join('')}<button type="button" class="vary-fav" data-fav aria-pressed="false" aria-label="Save to My logos">${HEART}<span data-favword>Save</span></button></div>
      <div class="selrow" data-selrow hidden><button type="button" class="sel-edit" data-seledit><span class="sel-kind" data-selkind></span><b data-selname></b><span class="sel-go">Edit${CHEV}</span></button><button type="button" class="ibtn sel-del" data-seldel aria-label="Delete the selected part">${svg(TRASH)}</button></div>
      <p class="selhint" data-selhint hidden>Tap a part of the logo to change it</p>
      <p class="tiny soft board-help"><span class="for-mouse">Drag to move. Pull a corner to resize, the dot to turn. Arrow keys nudge, Delete removes, Ctrl+D copies.</span><span class="for-touch">Drag to move. Pinch to resize, twist two fingers to turn.</span></p>
      <div class="stitch-check" data-check aria-live="polite"></div>
      <div class="nextbar" data-nextbar hidden><button type="button" class="btn" data-try disabled><span>Next: Try it on</span>${svg(ARROW)}</button></div>
    </div>
    <aside class="props-pane sheet" data-sheet="parts" aria-label="Selected part"><div class="sheet-grab" aria-hidden="true"><span></span></div><button type="button" class="ibtn sheet-x" data-sheet-close aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>
      <div data-props></div>
      <div class="quick" data-noprops><h3>Your design</h3><p class="small soft">Click a part on the board to change it, or start here.</p>
        <div class="quick-acts">${[['text', 'Change the words'], ['colours', 'Change the colours'], ['font', 'Change the font'], ['icons', 'Add an icon']].map(([k, t]) => `<button type="button" data-goto="${k}">${svg(SVG[k])}<span>${t}</span></button>`).join('')}</div></div>
      <h3 class="layers-h">Parts</h3>
      <ol class="layers" data-layers></ol>
      <p class="soft small" data-nolayers hidden>Nothing yet. Add words, an icon or a shape.</p>
      <div class="pane-foot"><button type="button" class="btn" data-try disabled><span>Try it on</span>${svg(ARROW)}</button><p class="tiny soft">See it on a shirt or cap at real size, then get it stitched.</p></div>
    </aside>
  </section>

  <section id="tab-try" role="tabpanel" aria-labelledby="t-try" class="try-grid" hidden>
    <div class="mock-col">
      <div class="mock-stage" tabindex="0" aria-label="Your logo on the garment. Drag to move it, pinch or pull a corner to resize it. Arrow keys move it, plus and minus resize it.">
        <canvas id="mock" role="img" aria-label="Your design embroidered on a garment"></canvas>
        <p class="mock-pill" data-mpill aria-hidden="true"></p>
        <button type="button" class="fab" data-zoom aria-pressed="false" aria-label="Close-up of the stitches" title="Close-up of the stitches"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5"/><path d="M12.2 12.2 17 17M6.5 8.5h4M8.5 6.5v4"/></svg></button>
        <p class="mock-tip" data-tip aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1-6 6h-.7a6 6 0 0 1-4.6-2.2L4.2 15a1.6 1.6 0 0 1 2.4-2L9 15"/></svg>Drag to move. Pinch or pull a corner to resize.</p>
      </div>
      <p class="small soft mock-say" data-mocksay aria-live="polite"></p>
    </div>
    <div class="try-pane">
      <div class="try-tabs" role="tablist" aria-label="Try it on settings">
        <button type="button" role="tab" id="tt-garment" data-tool="garment" aria-controls="tp-garment" aria-selected="true">Garment</button>
        <button type="button" role="tab" id="tt-colour" data-tool="colour" aria-controls="tp-colour" aria-selected="false">Colour</button>
        <button type="button" role="tab" id="tt-place" data-tool="place" aria-controls="tp-place" aria-selected="false">Position</button>
        <button type="button" role="tab" id="tt-size" data-tool="size" aria-controls="tp-size" aria-selected="false">Width</button>
      </div>
      <div class="try-tool on" id="tp-garment" role="tabpanel" aria-labelledby="tt-garment" data-panel="garment"><fieldset class="garments"><legend>Garment <span class="soft small" data-gname>Golf shirt</span></legend><div class="gpick">${garmentPick()}</div></fieldset></div>
      <div class="try-tool" id="tp-colour" role="tabpanel" aria-labelledby="tt-colour" data-panel="colour"><fieldset class="fabric-pick"><legend>Colour <span data-mfabric>Navy</span></legend><div class="swatches">${FABRICS.map(([n, c]) => `<label title="${n}"><input type="radio" name="mfabric" value="${n}"${n === 'Navy' ? ' checked' : ''}><span style="--c:${c}"></span><b class="visually-hidden">${n}</b></label>`).join('')}</div></fieldset></div>
      <div class="try-tool" id="tp-place" role="tabpanel" aria-labelledby="tt-place" data-panel="place"><fieldset><legend>Position <span data-pname>Left chest</span></legend><div class="spots" data-spots></div><p class="tiny soft">Or drag the logo anywhere on the garment. Near a usual place, it settles there.</p></fieldset></div>
      <div class="try-tool" id="tp-size" role="tabpanel" aria-labelledby="tt-size" data-panel="size"><fieldset><legend>Width <output for="mock-cm">9 cm</output></legend>
        <div class="size-row"><button type="button" class="step" data-step="-0.5" aria-label="Half a centimetre narrower"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10"/></svg></button><input type="range" id="mock-cm" min="2" max="30" step="0.5" value="9" aria-label="Width of the logo in centimetres"><button type="button" class="step" data-step="0.5" aria-label="Half a centimetre wider"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10M10 5v10"/></svg></button></div>
        <button type="button" class="text-btn" data-usual>Usual size here</button></fieldset></div>
      <div class="try-acts"><button type="button" class="btn" data-quote>Get a quote for this logo</button><button type="button" class="btn ghost" data-mockdl><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v10M6 9l4 4 4-4M4 16h12"/></svg><span>Download mock-up</span></button><button type="button" class="btn ghost" data-askwa>${WA_ICON}<span>Ask on WhatsApp</span></button></div>
      <p class="tiny soft try-note">The stitches are a quick plan made in your browser. We digitise every order properly and send a proof before we sew.</p>
    </div>
  </section>

  <div class="fonts" hidden role="dialog" aria-modal="false" aria-labelledby="fonts-h">
    <div class="fonts-head"><h2 id="fonts-h">Fonts</h2><span class="soft small" data-fcount></span><button type="button" class="ibtn" data-fclose aria-label="Close fonts"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></div>
    <label class="visually-hidden" for="font-q">Search fonts</label><input id="font-q" type="search" placeholder="Search 1,900 fonts" autocomplete="off">
    <label class="check small"><input type="checkbox" data-fsample checked> Show my words in each font</label>
    <div class="fcats" role="radiogroup" aria-label="Kind of font">${seg('fcat', [['stitch', 'Stitches well'], ['all', 'All'], ['serif', 'Serif'], ['sans', 'Sans'], ['display', 'Display'], ['script', 'Script'], ['mono', 'Mono']], 'stitch')}</div>
    <div class="font-list"></div>
  </div>
  <dialog class="start" data-startsheet aria-labelledby="start-h">
    <div class="start-top">
      <button type="button" class="ibtn start-back" data-sback aria-label="Back" hidden><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5"/></svg></button>
      <p class="start-crumb" data-scrumb aria-hidden="true">Free logo maker</p>
      <button type="button" class="ibtn start-x" data-sskip aria-label="Close">${X}</button>
    </div>
    <div class="start-body">
      <section class="start-step" data-sstep="home" aria-labelledby="start-h">
        <p class="start-eyebrow">Free logo maker</p>
        <h2 class="start-title" id="start-h" tabindex="-1">How would you like to start?</h2>
        <p class="start-lede">Make a logo in a few minutes, see it on a shirt or cap, then let us embroider it.</p>
        <div class="paths">${STARTS.map(([k, t, sub, , d], i) => `<button type="button" class="path${i ? '' : ' main'}" data-from="${k}"><span class="path-ic">${svg(d)}</span><span class="path-t"><b>${t}</b><small>${sub}</small></span>${CHEV}</button>`).join('')}</div>
        <div class="resume" data-resume hidden><button type="button" data-from="board" hidden><span class="resume-pic"><img data-resume-pic alt="" width="44" height="44"></span><span><b>Back to my design</b><small>Carry on where you left off</small></span></button><button type="button" data-from="saved" hidden>${svg('<path d="M10 16.5s-6.5-3.9-6.5-8.6A3.6 3.6 0 0 1 10 5.6a3.6 3.6 0 0 1 6.5 2.3c0 4.7-6.5 8.6-6.5 8.6z"/>')}<span><b>My logos</b><small data-resume-n></small></span></button></div>
      </section>
      <form class="start-step" data-sstep="name" novalidate aria-labelledby="name-h">
        <h2 class="start-title" id="name-h" tabindex="-1">What is your business called?</h2>
        <p class="start-lede">The studio sketches a dozen logos around it. You can change everything after.</p>
        <label class="field-lg"><span>Business name</span><input name="name" maxlength="40" autocomplete="organization" autocapitalize="words" enterkeyhint="next" placeholder="For example, Marula Lodge"></label>
        <label class="field-lg"><span>Slogan or second line <small>Optional</small></span><input name="tag" maxlength="40" autocapitalize="sentences" enterkeyhint="done" placeholder="For example, Est. 2026"></label>
        <p class="start-err" data-serr role="alert" hidden>Type a name first. You can change it later.</p>
        <fieldset class="chipset"><legend class="start-sub">What is it for?</legend>${seg('ssector', [['', 'Any business'], ...SECTORS.map((x) => [x.key, x.name])], '')}</fieldset>
        <fieldset class="chipset"><legend class="start-sub">Style <small>Optional</small></legend>${seg('sstyle', STYLES, 'any')}</fieldset>
        <div class="start-foot"><button type="submit" class="btn">Show my logos</button></div>
      </form>
      <section class="start-step gallery" data-sstep="gallery" aria-labelledby="gal-h">
        <div class="gal-head">
          <div class="gal-row"><h2 class="gal-title" id="gal-h" data-sfor tabindex="-1">Templates</h2><p class="gal-count" data-gcount aria-live="polite"></p></div>
          <label class="gal-name">${svg('<path d="M4.5 15.5 13 7l2.5 2.5L7 18H4.5zM11.5 8.5l2.5 2.5"/>')}<span class="visually-hidden">Your business name</span><input data-galname maxlength="40" autocomplete="organization" autocapitalize="words" enterkeyhint="done" placeholder="Type your name to see it on every design"></label>
          <div class="gal-chips" role="radiogroup" aria-label="Kind of design"><label data-forme hidden><input type="radio" name="gal" value="ideas"><span>Made for you</span></label>${seg('gal', GROUP_NAMES.map((g) => [g, g === 'All' ? 'All designs' : g]), 'All')}</div>
        </div>
        <div class="concepts" data-concepts></div>
        <div class="start-foot gal-foot" data-smore-wrap hidden><button type="button" class="btn ghost" data-smore>More ideas</button></div>
      </section>
    </div>
  </dialog>

  <dialog class="dsheet mylogos" data-mylogos aria-labelledby="mylogos-h">
    <div class="dsheet-grab" aria-hidden="true"><span></span></div>
    <div class="dsheet-head"><h2 id="mylogos-h">My logos</h2><span class="soft small" data-mynote></span><button type="button" class="ibtn" data-dclose aria-label="Close">${X}</button></div>
    <div class="mygrid" data-mygrid></div>
    <div class="myempty" data-myempty hidden>${HEART}<p><b>No saved logos yet</b></p><p class="small soft">Tap the heart on an idea, or Save under the board, to keep a design here. They stay on this device.</p></div>
  </dialog>

  <dialog class="dsheet stitched" data-stitched aria-labelledby="stitched-h">
    <div class="dsheet-grab" aria-hidden="true"><span></span></div>
    <button type="button" class="ibtn dsheet-x" data-dclose aria-label="Close">${X}</button>
    <p class="stitched-done" data-stitched-done hidden></p>
    <h2 id="stitched-h">Get this stitched</h2>
    <p class="stitched-lede">We embroider it on golf shirts, caps, jackets, aprons and bags in Centurion, from one piece to a whole team.</p>
    <button type="button" class="btn" data-squote>Get a quote for this logo</button>
    <p class="tiny soft stitched-note">The quote form is the fastest way to get a price. It sends us your design, the garment and the size in one go.</p>
    <p class="wa-or"><span>Or ask on WhatsApp</span></p>
    <div class="wa-pair">${waLinks()}</div>
  </dialog>

  <div class="toast" data-toast role="status" aria-live="polite" hidden><span data-toast-text></span><button type="button" data-toast-act hidden></button></div>
  <p class="visually-hidden" data-live aria-live="polite"></p>
</div>
`;

export default [{
  // The studio itself: a page of its own, like an app screen, with a back button to the design page. It is listed by search engines
  // as a free logo maker, with a plain summary for crawlers and for browsers without JavaScript.
  path: '/design/studio/', app: true, scripts: ['studio'],
  title: 'Free Logo Maker: Design a Logo and Try It On | Rozelle',
  desc: 'Make a free logo from your name, a template or your own file, try it on a shirt or cap at real size, then get it embroidered in Centurion.',
  schema: [{
    '@type': 'WebApplication', name: 'Rozelle Logo Studio', url: `${SITE}/design/studio/`, applicationCategory: 'DesignApplication', operatingSystem: 'Any (web browser)', isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'ZAR' },
    featureList: ['Logo ideas from your business name', `${COUNT} logo templates`, 'Over 1,900 free fonts', 'Over 100,000 open-licence icons', 'Upload your own logo and turn it into editable shapes', 'Thread colour count and stitch estimate', 'Try it on a golf shirt, cap, hoodie or bag at real size', 'PNG and JPEG download', 'Send the design with a quote request'],
    provider: { '@id': `${SITE}/#business` },
  }],
  css: ['studio'], // after site.css, so the studio's own rules win where both style the same thing
  head: '<link rel="modulepreload" href="/assets/js/studio-parts.js"><link rel="modulepreload" href="/assets/js/studio-kit.js"><link rel="modulepreload" href="/assets/js/garments.js"><link rel="modulepreload" href="/assets/js/stitch.js"><link rel="modulepreload" href="/assets/js/grip.js"><link rel="preconnect" href="https://api.iconify.design" crossorigin><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
  body: studio(),
}, {
  path: '/logo-studio/', title: 'Design Studio | Rozelle Embroidery', desc: 'The logo studio is now part of the design studio.', noindex: true,
  head: '<meta http-equiv="refresh" content="0; url=/design/">',
  body: '<div class="wrap top plain"><div><h1>The logo studio has moved</h1><p class="lead">It is now part of the <a href="/design/">design studio</a>.</p></div></div>',
}];
