import { pic, esc, faq, faqSchema, SITE, business, text, table } from '../lib.mjs';
import { ico } from '../icons.mjs';
import { studioQs } from './studio.mjs';
import { DESIGN, priceList, rand } from '../prices.mjs';

const qs = [
  ['Who does the design work?', 'Our design partner, Krafted, draws every design. We check each one for thread before you see it, so a logo that has to go on a cap or a pocket works there too. You deal with us from start to finish.'],
  ['Do I have to order embroidery as well?', 'No. You can order a logo, a flyer or a menu on its own. If you want it stitched later, tell us at the start so that we draw it with thread in mind.'],
  ['What files will I get?', 'For a logo: a vector file for printers and sign writers, and PNG files for your website and WhatsApp. We list the files in your quote.'],
  ['What if I do not like the first idea?', 'Tell us what feels wrong. The logo price includes two ideas and two rounds of changes. Anything beyond that is quoted before we do it.'],
  ['Is design the same as digitising?', 'No. Design creates something new: a new logo, or an update or refresh of the logo you have. Digitising comes after that. It turns finished artwork into a stitch file for the embroidery machine, without changing how it looks. Every embroidered logo is digitised, and that is part of the embroidery quote.'],
  ['Can you refresh my current logo?', `Yes. A logo refresh modernises or tidies the logo you have, or redraws a blurry or scanned one as a clean file, from ${rand(DESIGN.redraw[1])}. You need to own it, or have permission to use it.`],
  ['Do you print as well?', 'Our work is embroidery and design. We give you artwork that is ready for a printer or sign writer of your choice.'],
  ['Can you work in Afrikaans?', 'Yes. Send the wording in English or Afrikaans, and check the spelling before you approve the final design.'],
];
const WHO = [
  ['New businesses', 'A logo, a card and an email signature, so that you look ready on your first day.', 'business', 'A four-part geometric mark sewn in white and blue on navy'],
  ['Restaurants and lodges', 'A mark that works on the menu, the sign, the apron and the towel.', 'bakery', 'An ear of wheat above the word Bakery in cream thread on charcoal'],
  ['Schools and clubs', 'Crests, tour patches and posters, with room for every name.', 'club', 'A six-sided trail club patch with mountains and an orange sun'],
  ['Families and makers', 'Initials, dates and small drawings for gifts, weddings and market stalls.', 'family', 'The letters A and J inside a green wreath with a small heart'],
];

/* Starting points from the studio, sewn on the garments they suit. Each button puts that template on the board. */
const SAMPLES = [
  ['Club badge', 'club-jacket', 'A brown waxed jacket with a six-sided Trail Club patch sewn on the chest', 'A club patch', 'Sewn on a waxed jacket, with room left for the next one.'],
  ['School crest', 'school-blazer', 'A navy blazer pocket with an embroidered crest: a book, a chevron, a star and a scroll that reads Honours', 'A school crest', 'On a blazer pocket, 7 cm wide, inside a raised gold border.'],
  ['Site team', 'workwear-back', 'The back of an orange work jacket with a navy hard hat and the words Site Team above a reflective band', 'A site team logo', 'Across the back of a work jacket, clear of the reflective tape.'],
  ['Monogram', 'idea-sweat', 'A dusty rose sweatshirt with the letters A and J inside a small green wreath on the chest', 'A monogram', 'Two initials in a wreath, small on the chest of a sweatshirt.'],
  ['Script name', 'cap-script', 'A dark green cap with the word Irene in thick white script', 'A name in script', 'One word in thick script across the front of a cap.'],
  ['Coffee shop', 'apron-bakery', 'A charcoal apron on a brass hook with a wheat ear and the word Bakery in cream thread', 'A café or bakery mark', 'Centred on the bib of an apron, sized to show above the counter.'],
];
const seen = `<section class="wrap band seen" aria-labelledby="seen-h"><div class="seen-head"><h2 id="seen-h">Seen in thread</h2><p class="lead">Six starting points from the studio, sewn on the garments they suit. The brands are samples, pictured to show the idea. Open one and make it yours.</p></div>
<ul class="seen-list">${SAMPLES.map(([t, img, alt, h, d]) => `<li>${pic(img, alt, { sizes: '(max-width: 40rem) 46vw, (max-width: 64rem) 31vw, 20rem' })}<h3>${h}</h3><p>${d}</p><a class="text-btn" href="/design/studio/?start=${encodeURIComponent(t)}">Open in the logo maker</a></li>`).join('')}</ul></section>`;

/* Ways into the studio: three doors, each opening the tool it needs. */
const LAUNCH = [
  ['text', 'pen-tool', 'Start from your name', 'Type the name, pick a font that stitches, add an icon.'],
  ['templates', 'layout-grid', 'Start from a template', 'Crests, badges, monograms and shop marks, ready to change.'],
  ['upload', 'scan-line', 'Start from your logo', 'Upload a PNG or JPEG. We turn it into parts you can edit.'],
];
const launch = `<section class="launch" aria-labelledby="launch-h"><h2 id="launch-h" class="visually-hidden">Choose how to start</h2>
<ul class="launch-list">${LAUNCH.map(([k, i, t, d]) => `<li><a href="/design/studio/?open=${k}"><span class="l-ic">${ico(i)}</span><span class="l-t"><b>${t}</b><span>${d}</span></span>${ico('chevron-right', 'l-go')}</a></li>`).join('')}</ul>
<p class="launch-note" data-resume hidden><a class="btn small dark" href="/design/studio/">${ico('pen-tool')}<span>Continue the logo you were working on</span></a></p></section>`;

/* The hero: one logo at a time inside a hoop, flat artwork on the left and the same logo in thread on the right, with a seam you can drag. */
const PAIRS = [
  ['club', 'Trail club', 'A trail club badge'],
  ['lodge', 'Lodge', 'A lodge mark with an acacia tree'],
  ['school', 'School', 'A school crest with an open book, a star and an Honours ribbon'],
  ['site', 'Site team', 'A site team logo with a hard hat'],
];
const hero = `<div class="wrap top studio-hero">
  <div class="sh-words">
    <h1>Free logo maker that shows it in thread</h1>
    <p class="lead">Start from your name, a template or the logo you already have. Try it on a shirt, a cap or a bag at its real size, then send it to us to embroider.</p>
    <div class="actions"><a class="btn" href="/design/studio/">Open the logo maker</a><a class="btn ghost" href="/design/studio/?open=upload">Use my own logo</a></div>
    <p class="sh-note">Free, with no account and nothing to install. Want a designer instead? <a href="/design/logo-design/">Logo design prices</a></p>
  </div>
  <figure class="compare" data-compare>
    <div class="cmp-hoop"><div class="cmp-cloth">
      ${PAIRS.map(([k, , alt], i) => `<div class="cmp-pair" data-pair="${k}"${i ? ' hidden' : ''}>${pic(`mark-${k}`, `${alt}: the flat artwork on the left, the same logo embroidered on the right`, { lcp: !i, sizes: '(max-width: 52rem) 80vw, 32rem' })}${pic(`flat-${k}`, '', { lcp: !i, sizes: '(max-width: 52rem) 80vw, 32rem', cls: 'cmp-flat' })}</div>`).join('')}
      <span class="cmp-seam" aria-hidden="true"><i><svg viewBox="0 0 24 24"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg></i></span></div>
      <input class="cmp-range" type="range" min="0" max="100" value="50" aria-label="Move the seam between the flat artwork and the stitched logo">
    </div>
    <figcaption><span>On screen</span><span>In thread</span></figcaption>
    <div class="cmp-picks" role="group" aria-label="Example logos">${PAIRS.map(([k, name], i) => `<button type="button" data-show="${k}" aria-pressed="${!i}"><img src="/assets/img/flat-${k}-400.webp" alt="" width="40" height="40" loading="lazy"><span>${esc(name)}</span></button>`).join('')}</div>
  </figure>
  ${launch}
</div>
`;

const studioSteps = `<section class="wrap" style="padding-block:clamp(2rem,4vw,3.5rem)"><h2>How the logo maker works</h2><ol class="steps three">
<li><h3>Design it</h3><p>Start from your name, a template or your own file. Change the words, fonts, icons and thread colours.</p></li>
<li><h3>Try it on</h3><p>See it stitched on a golf shirt, cap, bag or towel at its real size, and move it where it should go.</p></li>
<li><h3>Get it stitched</h3><p>Send it with a quote. We digitise it for the machine and embroider it in Centurion.</p></li></ol></section>`;

const MAKERS = [
  { slug: 'school-crest-maker', start: 'School crest', name: 'School crest maker', img: 'school-blazer', alt: 'A navy blazer pocket with an embroidered school crest: a book, a chevron, a star and an Honours scroll',
    title: 'Free School Crest Maker: Design a Blazer Badge | Rozelle', desc: 'Design a school crest or blazer badge free online, see it stitched at pocket size, then order the badges, blazers and matric jackets from Centurion.',
    h1: 'Free school crest maker', lead: 'Draw a crest with a shield, a motto scroll and your school’s colours, then see how it looks sewn on a blazer pocket before anyone orders a badge.',
    sizes: [['Blazer pocket', '7 to 8 cm wide'], ['Tracksuit or golf shirt chest', '6 to 7 cm wide'], ['Cap front', '5 to 6 cm tall'], ['Matric jacket back', '20 to 25 cm wide']],
    tips: ['Keep the motto at least 5 mm tall at pocket size, or leave it for the larger jacket back.', 'Use a solid shield with a bold outline. Fine hatching and fades do not sew.', 'Four to six thread colours is plenty. Gold thread for the border reads as a proper school badge.', 'Leave space around small symbols, such as a book or a star, so that they stay clear.'],
    related: [['Schools and matric jackets', '/schools/'], ['Badges and patches', '/services/badges-and-patches/'], ['Matric jackets guide', '/journal/matric-jackets-2027/']],
    qs: [['Can we use our existing school crest?', 'Yes. Upload it in the studio to see it in thread, or send it with a quote. If it was drawn for print, we tidy it so that it stitches cleanly.'], ['Do you make the badges and the blazers?', 'We embroider the badges and supply and embroider the garments. Ask for both in one quote.']] },
  { slug: 'patch-maker', start: 'Club badge', name: 'Patch maker', img: 'patched-jacket', alt: 'A jacket with several embroidered club patches sewn on the chest and sleeve',
    title: 'Free Patch Maker: Design an Embroidered Patch | Rozelle', desc: 'Design an embroidered patch or club badge free online. Choose a shape, words and colours, see it at real size, then order sew-on or hook-and-loop patches.',
    h1: 'Free patch maker', lead: 'Design a round, shield or six-sided patch for a club, a team or a tour, and see it at the size it will be sewn before you order a batch.',
    sizes: [['Sleeve or cap', '5 to 6 cm across'], ['Chest', '7 to 9 cm across'], ['Back of a jacket', '20 cm or more'], ['Smallest that reads well', 'about 4 cm with no small words']],
    tips: ['Simple outlines, such as a circle, a square or a shield, give the neatest edge.', 'Keep a few millimetres between the design and the border, so the edge does not crowd the words.', 'Words need about 5 mm of height to stitch cleanly. Put long names on the larger patches.', 'Choose the backing when you order: sew-on, or hook-and-loop for uniforms that change.'],
    related: [['Badges and patches', '/services/badges-and-patches/'], ['Clubs and teams', '/clubs-and-teams/'], ['Embroidered, woven or PVC patches', '/journal/embroidered-vs-woven-vs-pvc-patches/']],
    qs: [['What is the smallest number of patches I can order?', 'Small batches are welcome. Tell us how many you need and we will price it, with the cost per patch at larger quantities.'], ['Can the patch go on a cap?', 'Yes. Keep it under about 6 cm across for the front of a cap, or ask us to sew the design straight onto the cap instead.']] },
  { slug: 'cap-logo-maker', start: 'Script name', name: 'Cap logo maker', img: 'cap-script', alt: 'A dark green cap with the word Irene embroidered in thick white script',
    title: 'Free Cap Logo Maker: Design a Logo for Caps | Rozelle', desc: 'Design a logo for caps and beanies free online, try it on a cap at its real size, then order embroidered caps in Pretoria, Centurion or Johannesburg.',
    h1: 'Free cap logo maker', lead: 'A cap front is small and curved. Design a logo that fits it, see it on a cap at its real size, and send it to us to stitch.',
    sizes: [['Cap front', 'up to about 5.5 cm tall and 11 cm wide'], ['Cap side', '3 to 4 cm wide'], ['Back, above the strap', 'about 6 cm wide'], ['Beanie cuff', 'up to about 4.5 cm tall']],
    tips: ['Short words and bold letters read best across the front seam.', 'Wide logos suit the front panel; tall crests need to stay under about 5.5 cm.', 'Raised (3D puff) letters work for bold block capitals, not thin scripts.', 'Use the same logo smaller on the side for a finished look.'],
    related: [['Cap embroidery', '/services/cap-embroidery/'], ['Corporate clothing', '/corporate-clothing/'], ['3D puff embroidery', '/journal/puff-embroidery-3d/']],
    qs: [['Can you embroider caps I already have?', 'Often, yes, if they are structured caps without seams in the way. Send a photo and the number of caps with your quote.'], ['Do you supply the caps too?', 'Yes. We supply caps and beanies in a range of colours, embroidered with your logo.']] },
];
const makerHead = (m) => `<div class="wrap top"><div><h1>${m.h1}</h1><p class="lead">${m.lead}</p><div class="actions"><a class="btn" href="/design/studio/?start=${encodeURIComponent(m.start)}">Open the ${m.name.toLowerCase()}</a><a class="more" href="/quote/">Get a quote</a></div><p class="small soft">Free, with no account and nothing to install.</p></div><div class="pic"><div class="swatch">${pic(m.img, m.alt, { lcp: true })}</div></div></div>`;
const makerPage = (m) => ({
  path: `/design/${m.slug}/`, title: m.title, desc: m.desc, trail: [['Free logo maker', '/design/'], [m.name, `/design/${m.slug}/`]],
  head: '<script type="speculationrules">{"prerender":[{"where":{"href_matches":"/design/studio/*"},"eagerness":"moderate"}]}</script>',
  schema: [faqSchema([...m.qs, ...studioQs.slice(0, 1)])],
  body: makerHead(m)
    + `<section class="wrap" style="padding-block:clamp(2rem,4vw,3.5rem)"><h2>How to make one</h2><ol class="steps three">
<li><h3>Open the template</h3><p>The ${m.name.toLowerCase()} opens with a ${m.start.toLowerCase()} ready to change.</p></li>
<li><h3>Make it yours</h3><p>Change the words, the icon and the thread colours. The stitch check warns you when something is too small to sew.</p></li>
<li><h3>Try it on and send it</h3><p>See it stitched at its real size, then send it with a quote for the garments or patches.</p></li></ol></section>`
    + text('Sizes that stitch well', table(`Usual sizes for a ${m.name.replace(' maker', '').toLowerCase()}`, ['Where it goes', 'Usual size'], m.sizes) + '<p class="small soft">Your quote confirms the size for your garment.</p>')
    + text('What makes it stitch well', `<ul>${m.tips.map((t) => `<li>${t}</li>`).join('')}</ul>`)
    + text('Related', `<ul class="link-list">${m.related.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}<li><a href="/design/">All ways to start in the free logo maker</a></li></ul>`)
    + faq([...m.qs, ...studioQs.slice(0, 1)]),
  close: { title: 'Get it stitched', text: 'Send your design with the items and quantities. We reply with a price, then digitise and embroider it in Centurion.', href: '/quote/', button: 'Get a quote' },
});

const logoFrom = rand(DESIGN.logo[1]);
export default [{
  path: '/design/', title: 'Free Logo Maker: See Your Logo Stitched | Rozelle', scripts: ['compare'], over: true,
  // The studio opens on a page of its own. A visitor who reaches for a studio link finds it already loaded.
  head: '<script type="speculationrules">{"prerender":[{"where":{"href_matches":"/design/studio/*"},"eagerness":"moderate"}]}</script>',
  desc: 'Make a free logo from your name, a template or your own file. Try it on a golf shirt, cap or bag at real size, then get it embroidered in Centurion.',
  trail: [['Free logo maker', '/design/']],
  schema: [faqSchema(studioQs)],
  body: hero + seen + studioSteps
    + `<section class="band weave"><div class="wrap teaser"><div><h2>Want a designer to draw it?</h2><p class="lead">Our design partner Krafted draws logos from ${logoFrom}, with two ideas and two rounds of changes, checked to stitch on shirts and caps.</p></div><div class="actions"><a class="btn" href="/design/logo-design/">See logo design prices</a><a class="more" href="/quote/?need=design">Ask for a design</a></div></div></section>`
    + `<section class="wrap band makers"><h2>Made for embroidery</h2><ul class="maker-list">${MAKERS.map((m) => `<li><a href="/design/${m.slug}/">${pic(m.img, '', { sizes: '(max-width: 40rem) 92vw, 30vw' })}<b>${m.name}</b><span>${m.desc.split('.')[0]}.</span></a></li>`).join('')}</ul></section>`
    + faq(studioQs) + '<div style="height:3rem"></div>',
  close: { title: 'Get your logo stitched', text: 'Design it here, then send it with your items and quantities. We reply with a price.', href: '/quote/', button: 'Get a quote' },
}, {
  path: '/design/logo-design/', title: `Logo Design Pretoria & Centurion from ${logoFrom.replace('\u00a0', ' ')} | Rozelle`,
  desc: `Logo design for Pretoria and Centurion businesses from ${logoFrom.replace('\u00a0', ' ')}: two ideas, two rounds of changes and files checked to stitch on shirts and caps.`,
  trail: [['Free logo maker', '/design/'], ['Logo design', '/design/logo-design/']],
  schema: [{ '@type': 'Service', name: 'Logo design', serviceType: 'Logo design', url: `${SITE}/design/logo-design/`, provider: { '@id': business['@id'] }, areaServed: ['Centurion', 'Pretoria', 'Johannesburg'],
    offers: { '@type': 'Offer', price: String(DESIGN.logo[1]), priceCurrency: 'ZAR', description: DESIGN.logo[2] } }, faqSchema(qs)],
  body: `<div class="wrap top"><div><h1>Logo design for Pretoria and Centurion businesses</h1><p class="lead">A logo drawn by a designer from ${logoFrom}, with two ideas and two rounds of changes, and checked at pocket size so that it works on a sign, a screen and a shirt.</p><div class="actions"><a class="btn" href="/quote/?need=design">Ask for a design</a><a class="more" href="/design/">Or try the free logo maker</a></div></div><div class="pic"><div class="swatch">${pic('post-artwork', 'A trail club logo printed on paper with its thin lines circled in red, beside the same badge stitched with bolder lines', { lcp: true })}</div></div></div>
<section class="band weave" id="prices"><div class="wrap price-wrap"><div class="price-head"><h2>Design prices</h2><p class="lead">Our design partner Krafted does the work. Clear starting prices, below what most South African studios charge, and a fixed quote before any work begins.</p><div class="actions"><a class="btn" href="/quote/?need=design">Ask for a design</a></div><p class="soft small">Printing and embroidery are quoted separately. Digitising, which turns a finished design into stitches, is part of the embroidery quote. Larger or more detailed work costs more.</p></div>${priceList()}</div></section>
<section class="wrap band"><h2>Who we design for</h2><div class="who">${WHO.map(([t, d, m, alt]) => `<div><div class="who-pic">${pic(`mark-${m}`, alt, { sizes: '(max-width: 52rem) 46vw, 22vw' })}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></section>
<section class="wrap" style="padding-block:clamp(2rem,4vw,3.5rem)"><h2>How it works</h2><ol class="steps">
<li><h3>Tell us what you need</h3><p>Two sentences are enough. Add pictures of things you like, and the date you need it.</p></li>
<li><h3>Agree on a price</h3><p>You get a quote that lists the work, the rounds of changes and the files.</p></li>
<li><h3>See the ideas</h3><p>We show you the design in use, on a card, a shirt or a sign, so you can judge it properly.</p></li>
<li><h3>Get your files</h3><p>Once you approve it, we send the final files. If it goes on clothing, we plan the stitches next.</p></li></ol></section>`
    + `<section class="wrap design-feature">${pic('mark-business', 'A four-part geometric mark sewn in white and blue on navy', { sizes: '(max-width: 52rem) 92vw, 50vw' })}<div><h2>Drawn once, used everywhere</h2><p>Many logos look good on a screen and fall apart on a cap. Thin lines vanish, small words close up and fades cannot be sewn. We check every logo at the size of a pocket and in one colour before you approve it, so it works on a sign, a screen and a shirt.</p><p>Want something made mainly for clothing? Read about <a href="/services/logo-and-patch-design/">logo and patch design</a>, or sketch it first in the <a href="/design/">free logo maker</a>.</p></div></section>
<section class="wrap notes"><div><h2>From concept to stitches</h2><p>Use the free logo maker to try names, fonts and colours, and see what reads well at pocket size. Send it with your request and the designer starts from there. Turning the final logo into a stitch file, which we call digitising, is part of the embroidery price.</p></div>
<div><h2>Who owns the design</h2><p>In South Africa, paying for a logo does not always mean that you own the copyright. If you want to own it, ask for that in writing and have it signed. We settle it before we start drawing.</p><p>We cannot copy or rework a brand, a team badge or a cartoon that belongs to someone else.</p></div>
<div><h2>A website to match</h2><p>Need a website for your new brand? Krafted also designs and builds websites. Ask us and we will put you in touch.</p></div></section>`
    + faq(qs) + '<div style="height:3rem"></div>',
  close: { title: 'Tell us your idea', text: 'Send a sketch, a photo or two sentences. We will tell you what it costs before we start.', href: '/quote/?need=design', button: 'Ask for a design' },
}, ...MAKERS.map(makerPage)];
