import { pic, seam, esc, waLink, CONTACT, WA_ICON, REVIEWS, stars } from '../lib.mjs';
import { posts } from './journal.mjs';
import { ico } from '../icons.mjs';
import { runA, runB } from './kinetic-words.mjs';

// The solid colours that come up most across the Barron and Altitude ranges. Screen values are our own approximations.
export const FABRICS = [['Black', '#17181a'], ['Charcoal', '#3b3d42'], ['Grey', '#85888c'], ['Silver', '#bfc2c5', 1], ['White', '#f6f6f4', 1], ['Natural', '#e9e0cc', 1], ['Stone', '#cbbfa8', 1], ['Khaki', '#a8946c'], ['Taupe', '#8a7a6b'], ['Brown', '#4a3427'], ['Dark navy', '#141b2e'], ['Navy', '#1d2a4d'], ['Denim', '#43597a'], ['Royal blue', '#1f45a5'], ['Cobalt', '#0f5fb8'], ['Atlantic', '#1c6a8c'], ['Sky blue', '#7fb4e0', 1], ['Light blue', '#b9d3ea', 1], ['Turquoise', '#0ba5b5'], ['Aqua', '#7fd0cf', 1], ['Bottle green', '#123a2b'], ['Emerald', '#0a7d55'], ['Green', '#1f8f3f'], ['Lime', '#9cc62b', 1], ['Olive', '#5d6034'], ['Military green', '#4a5040'], ['Maroon', '#5e1526'], ['Red', '#c8172b'], ['Pink', '#ec7fae', 1], ['Purple', '#54307d'], ['Orange', '#f26a1b'], ['Yellow', '#f9cf1c', 1], ['Safety orange', '#ff5a1f'], ['Safety yellow', '#e2f52b', 1]];

// The preview offers a short set of garment colours; the full list stays for the quote form and sessions.
const SHOWN = ['Black', 'Charcoal', 'Grey', 'White', 'Stone', 'Navy', 'Royal blue', 'Sky blue', 'Bottle green', 'Olive', 'Maroon', 'Red'];

export const tool = (h = 'h2') => `
<section class="pale band simple" id="preview" data-tool>
  <div class="wrap">
    <div class="split"><${h}>See your logo in thread</${h}>
    <p class="lead">Upload your logo and pick a garment colour. We match the thread colours for you. Your file stays on your device. No logo yet? <a href="/design/">Make one in the design studio</a>.</p></div>
    <div class="tool">
      <div class="cloth"><canvas role="img" aria-label="Logo preview"></canvas><div class="cloth-size"></div></div>
      <div class="controls">
        <div class="file"><input type="file" id="logo-file" accept="image/*"><label class="btn" for="logo-file">Upload your logo</label><span class="small soft" data-file>or drop a file on the fabric</span></div>
        <p class="msg" role="status"></p>
        <fieldset><legend>Garment colour <span class="picked" data-fabric></span></legend><div class="swatches">${FABRICS.filter(([n]) => SHOWN.includes(n)).map(([n, c, pale]) => `<label title="${n}"><input type="radio" name="fabric" value="${n}" data-hex="${c}"${pale ? ' data-pale' : ''}${n === 'Navy' ? ' checked' : ''}><span style="--c:${c}"></span><b class="visually-hidden">${n}</b></label>`).join('')}</div>
        <p class="small soft">Common garment colours. Ask us about others.</p></fieldset>
        <div><${h === 'h1' ? 'h2' : 'h3'} class="title">Thread colours</${h === 'h1' ? 'h2' : 'h3'}><p class="small soft auto-note">Matched to Marathon thread from your logo.</p><ul class="threads"></ul>
        <div class="thread-acts"><button class="text-btn" type="button" data-one hidden>Use one colour</button><button class="text-btn" type="button" data-all hidden>Bring back all colours</button></div>
        <p class="small soft" data-said role="status"></p>
        <div class="chart" id="chart" hidden>
          <div class="chart-top"><label class="title" for="thread-search">Find a Marathon thread</label><input type="search" id="thread-search" placeholder="Name or number" autocomplete="off">
          <fieldset class="range"><legend class="visually-hidden">Thread range</legend><label><input type="radio" name="range" value="polyester" checked> Polyester</label><label><input type="radio" name="range" value="rayon"> Rayon</label></fieldset></div>
          <div class="chart-grid" role="group" aria-label="Marathon thread colours"></div>
          <p class="small soft" data-found aria-live="polite"></p>
          <div class="actions"><button class="btn small" type="button" data-close>Done</button><button class="text-btn" type="button" data-match>Match the artwork</button></div>
        </div></div>
        <div><label class="title" for="logo-width">Width <output for="logo-width">10 cm</output></label><input type="range" id="logo-width" name="width" min="4" max="14" step="0.5" value="10">
        <p class="small soft">We recommend 10 cm for most designs.</p></div>
        <label class="check"><input type="checkbox" name="bg" checked> Leave out the background</label>
        <p class="msg" data-contrast role="status"></p>
        <dl class="readout"><dt>Finished size</dt><dd data-size></dd><dt>Stitches</dt><dd data-count></dd><dt>Smallest lettering</dt><dd data-letters></dd></dl>
        <p class="small soft">This is a guide. Screens cannot show thread or fabric exactly. We confirm the stitch count and colours when we digitise your logo.</p>
      </div>
    </div>
    <p class="tool-go"><a class="btn" href="/quote/">Get a quote for this</a></p>
  </div>
</section>`;

const SERVICES = [
  ['Logo embroidery', '/services/logo-embroidery/', 'Shirts, jackets, workwear, aprons and bags', pic('svc-logo', 'An embroidery machine stitching a blue and white logo on a navy golf shirt held in a hoop', { cls: 'on' })],
  ['Caps', '/services/cap-embroidery/', 'Caps, beanies and hats, front, side or back', pic('svc-caps', 'A black cap on a cap frame, its Trail Club badge half sewn under the needles')],
  ['Badges and patches', '/services/badges-and-patches/', 'For jackets, clubs, schools, caps and uniforms', pic('svc-patches', 'Five embroidered patches: a school crest with an Honours scroll, two thorn tree badges, a Trail Club hexagon and a name tab')],
  ['Fashion', '/fashion-embroidery/', 'Sweatshirts, jackets and short runs for brands', pic('svc-fashion', 'A cream sweatshirt with a wine-red swallow stitched on the chest')],
  ['Graphic design', '/design/', 'New logos and logo refreshes, plus cards, menus and signs', pic('split-club', 'A club badge as flat artwork and as a stitched patch')],
  ['Towels and gifts', '/services/personalised-towels-and-gifts/', 'Names and motifs on towels, gowns and cushions', pic('svc-towels', 'A folded white towel with the letters A and J inside a green stitched wreath')],
  ['Corporate clothing', '/corporate-clothing/', 'Garments supplied and branded for your team', pic('svc-corporate', 'Navy, stone and white golf shirts stacked, each with the same four-part logo on the chest')],
];
// Who the site is for. Each tile shows the artwork, then the same artwork sewn.
const FOR = [
  ['business', 'Businesses', '/corporate-clothing/', 'Shirts, caps and jackets for the whole team', 'A four-part mark in white and blue on navy fabric'],
  ['bakery', 'New businesses', '/design/', 'A logo to start with, then your first aprons', 'An ear of wheat above the word Bakery on charcoal fabric'],
  ['school', 'Schools', '/schools/', 'Crests, sports kit and matric jackets', 'A school crest in red, gold and white on navy fabric'],
  ['club', 'Clubs and teams', '/clubs-and-teams/', 'Badges, caps and tour patches', 'A six-sided trail club patch on brown fabric'],
  ['lodge', 'Lodges and restaurants', '/hospitality/', 'Towels, gowns and staff uniforms', 'An oval patch with a thorn tree on olive fabric'],
  ['label', 'Clothing labels', '/fashion-embroidery/', 'Short runs on sweatshirts and jackets', 'A wine-red swallow on pale pink fabric'],
  ['site', 'Site teams', '/corporate-clothing/#workwear', 'Workwear that people can read from a distance', 'A hard hat above the words Site Team on orange fabric'],
  ['family', 'Families and gifts', '/services/personalised-towels-and-gifts/', 'Names, initials and dates on towels and gowns', 'The letters A and J inside a green wreath on cream fabric'],
];
const third = '(max-width: 40rem) 100vw, 58vw', quarter = '(max-width: 60rem) 46vw, 23vw';
const lit = (t) => t.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ');

export default [{
  path: '/', title: 'Embroidery in Centurion, Pretoria & Joburg | Rozelle',
  desc: 'Logo embroidery on shirts, caps, jackets, towels and workwear, with custom patches, graphic design and in-house digitising in Centurion. Small and large orders.',
  scripts: ['hero', 'preview'], head: '<link rel="preload" href="/assets/js/hero-letters.json" as="fetch" crossorigin>\n',
  body: `
<section class="hero">
  <div class="wrap"><h1><span class="h1-a">Logo embroidery</span> <span class="h1-b">in Centurion, for Pretoria and Johannesburg</span></h1>
  <p class="lead">Caps, clothing, patches and towels, designed and stitched in our Centurion studio, in small and large quantities.</p>
  <div class="actions"><a class="btn light" href="/quote/">Get a quote</a><a class="btn wa-line" href="${esc(waLink(CONTACT.people[0]))}" rel="noopener" data-chat>${WA_ICON}WhatsApp</a></div>
  <a class="hero-rating" href="${REVIEWS.url}" rel="noopener" target="_blank">${stars()}<span>Rated <b data-rating>${REVIEWS.rating.toFixed(1)}</b> from <span data-count>${REVIEWS.count}</span> Google reviews</span></a>
  <p class="hero-note">Send your logo, items and sizes in one go. We reply with a written quote, normally within one working day.</p></div>
  <div class="hero-art" aria-hidden="true"><noscript><picture><source media="(max-width: 48rem) and (max-aspect-ratio: 105 / 100)" srcset="/assets/img/hero-still-wide.webp" width="1200" height="420"><img src="/assets/img/hero-still-lockup.webp" width="1400" height="1120" alt=""></picture></noscript></div>
  <div class="stage"><canvas role="img" aria-label="A red rose sewn above the name Rozelle in white thread, on dark fabric"></canvas><button type="button" class="replay" hidden>${ico('pause', 'i-pause')}${ico('play', 'i-play')}${ico('rotate-ccw', 'i-again')}<span></span></button></div>
</section>
<section class="kinetic" aria-hidden="true"><div class="run-a">${runA}</div><div class="run-b">${runB}</div></section>

<section class="band sampler" style="padding-top:0"><div class="wrap">
  <div class="split"><h2>Who do you want to dress?</h2><p class="lead">Every order starts as a drawing and ends as thread. Find yours.</p></div>
  <ul class="tiles">${FOR.map(([m, t, u, d, alt], i) => `<li><a class="tile" href="${u}" style="--n:${i % 4}"><div class="tile-cloth">${pic(`flat-${m}`, '', { sizes: quarter, cls: 'flat' })}${pic(`mark-${m}`, alt, { sizes: quarter, cls: 'thread' })}<i></i><b class="tile-state" aria-hidden="true"><span>Artwork</span><span>Stitched</span></b></div><h3>${t}</h3><p>${d}</p></a></li>`).join('')}</ul>
  <p class="soft small">These are sample designs we drew for this page, not customers’ logos.</p>
</div></section>

<section class="scene" aria-labelledby="scene-title"><div class="scene-pin"><div class="wrap">
  <div class="scene-words"><h2 id="scene-title" class="visually-hidden">From artwork to thread</h2>
    <div class="scene-step"><h3>${lit('It arrives as a flat picture')}</h3><p>A logo from your website, a scan of an old badge or a drawing on paper.</p></div>
    <div class="scene-step"><h3>${lit('We plan where every stitch goes')}</h3><p>A machine cannot read a picture. We choose the direction of the thread, its density and the order it sews in.</p></div>
    <div class="scene-step"><h3>${lit('Then the needle takes over')}</h3><p>Thread by thread, colour by colour, until it catches the light.</p><p class="actions"><a class="more" href="/services/logo-digitising/">How digitising works</a></p></div>
    <p class="scene-count" aria-hidden="true"></p></div>
  <div class="scene-art"><canvas role="img" aria-label="A sample school crest changing from a drawing, to a stitch plan, to finished embroidery"></canvas><noscript><img src="/assets/img/crest.webp" width="1000" height="1306" alt=""></noscript></div>
</div></div></section>

<section class="band"><div class="wrap index">
  <div class="index-pic" aria-hidden="true">${SERVICES.map((s) => s[3]).join('')}</div>
  <div><h2>What we embroider</h2>
  <ul class="index-list">${SERVICES.map(([t, u, d], i) => `<li><a href="${u}"${i ? '' : ' class="on"'}><h3>${t}</h3><p>${d}</p></a></li>`).join('')}</ul></div>
</div></section>

${tool()}

<section class="hoop"><div class="hoop-pin">
  <div class="hoop-pic">${pic('raised-bird', 'A small bird in flight embroidered in white satin stitch on black twill, lit from the side', { sizes: '(max-aspect-ratio: 13/10) 90svh, 150vw' })}</div>
  <div class="hoop-lens" aria-hidden="true"><picture><source type="image/avif" srcset="/assets/img/hoop-ring-1000.avif 1000w, /assets/img/hoop-ring-2000.avif 2000w" sizes="68vmin"><img src="/assets/img/hoop-ring-1000.webp" srcset="/assets/img/hoop-ring-1000.webp 1000w, /assets/img/hoop-ring-2000.webp 2000w" sizes="68vmin" width="2000" height="2000" alt="" loading="lazy" decoding="async"></picture></div>
  <h2><span>Thread you</span> <span>can feel</span></h2>
  <p class="lead">Satin stitch stands up off the cloth. It shifts with the light, and it will not crack or peel like a print.</p>
</div></section>

<section class="band"><div class="wrap">
  <div class="split"><h2>Ideas worth stitching</h2><p class="lead">A logo on a golf shirt still works. Here are four other places to put one.</p></div>
  <div class="pics">
    <a class="a" href="/services/badges-and-patches/">${pic('idea-patches', 'A tan canvas jacket with a Trail Club badge, a pine tree patch and a name tab on the sleeve', { sizes: third })}<h3>Patches on a jacket</h3><p>Clubs, tours, teams and brands. Sewn on, and easy to add to.</p></a>
    <a class="b" href="/services/cap-embroidery/">${pic('idea-cap', 'A navy cap with two raised light blue chevrons stitched on the front', { sizes: third })}<h3>One mark on a cap</h3><p>A simple shape in raised thread, and nothing else.</p></a>
    <a class="c" href="/fashion-embroidery/">${pic('idea-workjacket', 'A green work jacket with the name Thabo on one side of the chest and a Site Team logo on the other', { sizes: third })}<h3>A work jacket with a name</h3><p>Two small words that look as good after hours.</p></a>
    <a class="d" href="/fashion-embroidery/">${pic('idea-sweat', 'A dusty rose sweatshirt with the letters A and J inside a small green wreath on the chest', { sizes: third })}<h3>Initials on a sweatshirt</h3><p>For a clothing label, a couple or a family.</p></a>
  </div>
</div></section>

${seam('thread')}
<section class="band" style="padding-top:clamp(1rem,2vw,2rem)"><div class="wrap studio-cta">
  <div><h2>No logo yet? Make one</h2><p class="lead">Try names, fonts, badges and colours in the design studio, and see your logo stitched on a shirt or a cap. When you want it finished, our design partner Krafted draws it.</p></div>
  <div class="actions"><a class="btn" href="/design/">Open the design studio</a><a class="more" href="/design/logo-design/#prices">Design prices</a></div>
</div></section>
${seam('rose')}

<section class="band"><div class="wrap team">
  <div class="index-pic team-pic swap-pic" aria-hidden="true">${pic('cc-golf', 'A navy golf shirt with a small logo on the chest')}${pic('cc-jackets', 'A charcoal softshell jacket on a hanger with a white logo on the chest', { cls: 'on' })}${pic('cc-headwear', 'Four embroidered caps and a beanie in a row')}${pic('cc-workwear', 'A navy work jacket with a chest logo and reflective tape')}${pic('cc-scrubs', 'A teal scrub top with an embroidered logo and name')}${pic('cc-kitchen', 'A white chef jacket with an embroidered restaurant mark')}</div>
  <div><h2>Clothing your team will want to wear</h2>
  <p class="lead">Fewer, better pieces with a quiet logo get worn more often. Pick the garments, build a list and ask for one quote.</p>
  <ul class="links swap-list"><li><a href="/corporate-clothing/#golf-shirts">Golf shirts</a></li><li><a href="/corporate-clothing/#hoodies-and-jackets" class="on">Quarter-zips, hoodies and jackets</a></li><li><a href="/corporate-clothing/#headwear">Caps and beanies</a></li><li><a href="/corporate-clothing/#workwear">Workwear and protective wear</a></li><li><a href="/corporate-clothing/#medical">Medical scrubs and lab coats</a></li><li><a href="/corporate-clothing/#hospitality-and-kitchen">Hospitality and kitchen</a></li></ul>
  <a class="btn" href="/corporate-clothing/">Browse all clothing</a></div>
</div></section>

<section class="wrap band" style="padding-top:0">
  <h2>How an order works</h2>
  <ol class="steps">
    <li><h3>Send your logo</h3><p>Email the artwork with the item, the quantity and the size you want.</p></li>
    <li><h3>Get your quote</h3><p>We price the garments, the digitising and the embroidery for your job.</p></li>
    <li><h3>We digitise it</h3><p>Your finished logo becomes a stitch file for the machine, planned for the fabric and size. It is part of every order and does not change your design.</p></li>
    <li><h3>We embroider</h3><p>Collect in Centurion, or arrange delivery in <a href="/embroidery-pretoria/">Pretoria</a> and <a href="/embroidery-johannesburg/">Johannesburg</a>.</p></li>
  </ol>
</section>

<section class="band" style="padding-top:0"><div class="wrap">
  <div class="split"><h2>Before you order</h2><a class="more" href="/journal/">Read the journal</a></div>
  <ul class="posts">${posts.slice(0, 3).map((p) => `<li><a href="${p.path}"><h3>${p.h1}</h3><p>${p.short}</p></a></li>`).join('')}</ul>
</div></section>`,
}, {
  path: '/logo-preview/', title: 'Logo Embroidery Preview: See Your Logo in Thread | Rozelle',
  desc: 'Choose your logo, a fabric colour and a width to see how it could look embroidered, with a rough stitch count. Free, and your file stays on your device.',
  scripts: ['preview'], trail: [['Logo preview', '/logo-preview/']],
  body: `<div style="height:1.5rem"></div>${tool('h1')}
<section class="wrap text"><h2>What to look for</h2><div>
<ul><li>How high is the smallest lettering? Around 5 mm is a practical minimum for capitals. If yours is smaller, make the logo wider or leave that line out.</li><li>Do thin lines hold together? Very fine lines need to be thickened when we digitise.</li><li>Does the logo stand out from the fabric? A dark logo on navy often needs a lighter thread.</li><li>Are there fades or shadows? Thread is solid colour, so these are simplified.</li></ul>
<p>Read <a href="/journal/prepare-logo-for-embroidery/">how to prepare a logo for embroidery</a> for the details.</p></div></section>`,
}];
