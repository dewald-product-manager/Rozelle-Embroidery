import { CONTACT, text, pic, esc, waLink, WA_ICON } from '../lib.mjs';
import { ico } from '../icons.mjs';
import { ITEMS } from './clothing.mjs';
import { FABRICS } from './home.mjs';

const radio = (name, opts, cls = 'chips', mod = '') => `<div class="${cls}${mod ? ` ${mod}` : ''}">${opts.map(([v, t, d], i) => `<label class="${cls === 'cards' ? 'card' : 'chip-in'}"><input type="radio" name="${name}" value="${esc(v)}"${i === 0 && cls === 'cards' ? ' checked' : ''}><span>${cls === 'cards' ? `<b>${t}</b><small>${d}</small>` : t}</span></label>`).join('')}</div>`;
const boxes = (name, opts) => `<div class="chips">${opts.map((t) => `<label class="chip-in"><input type="checkbox" name="${name}" value="${esc(t)}"><span>${t}</span></label>`).join('')}</div>`;
// What the visitor needs: the short label on the switch, the name in the request, and a line about each.
const NEEDS = [
  ['embroidery', 'Embroidery', 'Embroidery', 'Your logo stitched on clothing, caps, towels or bags. Digitising your logo for the machine is part of every order.'],
  ['design', 'Logo design', 'Design', 'A new logo, or a refresh of the logo you have, drawn by our design partner Krafted.'],
  ['both', 'Both', 'Design and embroidery', 'A new or refreshed logo, digitised and stitched by us.'],
];
const ACCEPT = '.ai,.eps,.pdf,.svg,.cdr,.png,.jpg,.jpeg,.tif,.tiff,.bmp,.wmf,.psd,.dst,.emb,.pes,.exp,.jef';

const CREDITS = [
  ['Cap being embroidered', 'James Inigo', 'jamesducks9', 'beK1tm4ufpU'],
  ['Thread cones on a machine', 'PJ Wallace', 'pjdoesvideo', 'KAMaLRggG9g'],
  ['Lodge suite', 'Despina Galani', 'despinagalani', 'dmBzB_RF_nk'],
  ['Embroidery machine on a dark background', 'Declan Sun', '', 'cQr2x2ALizA'],
];
const REF = '?utm_source=rozelle_embroidery&amp;utm_medium=referral';

const STUDIO_CREDITS = [
  ['Google Fonts', 'https://fonts.google.com/', 'SIL Open Font License or Apache 2.0, per font'],
  ['Fontshare by Indian Type Foundry', 'https://www.fontshare.com/', 'ITF Free Font License'],
  ['Iconify API', 'https://iconify.design/', 'Delivers the icon sets below'],
  ['Phosphor, Iconoir, Fluent UI, Fluent Emoji, Fluent Emoji High Contrast, Fluent Color, Flat Color Icons', 'https://icon-sets.iconify.design/', 'MIT'],
  ['Ionicons, Framework7 Icons', 'https://icon-sets.iconify.design/', 'MIT'],
  ['Bootstrap Icons, BoxIcons, Majesticons', 'https://icon-sets.iconify.design/', 'MIT'],
  ['Lucide', 'https://lucide.dev/', 'ISC'],
  ['Tabler Icons', 'https://tabler.io/icons', 'MIT'],
  ['Material Symbols, Google Material Icons, Carbon, Mingcute, IconPark, Noto Emoji, FxEmoji', 'https://icon-sets.iconify.design/', 'Apache 2.0'],
  ['Material Design Icons', 'https://pictogrammers.com/', 'Apache 2.0'],
  ['Huge Icons', 'https://hugeicons.com/', 'MIT'],
  ['Health Icons', 'https://healthicons.org/', 'CC0'],
  ['Maki and Temaki', 'https://labs.mapbox.com/maki-icons/', 'CC0'],
  ['Badges, patches, shields, ribbons, ornaments, South African plants and the starter logos', '/design/', 'Drawn by Rozelle Embroidery, free to use in any design made with the studio'],
];

export default [{
  path: '/quote/', title: 'Embroidery Quote & Contact | Rozelle Embroidery Centurion', desc: 'Ask for an embroidery or design quote. Add your items, upload your logo and tell us the size and date. Rozelle Embroidery, Centurion. Phone 082 376 0258.',
  scripts: ['quote'], noclose: true, trail: [['Get a quote', '/quote/']],
  body: `<div class="wrap top plain qtop"><div><h1>Get a quote</h1><p class="lead">Add your items and your logo, and we reply with a written quote, normally within one working day.</p>
<ul class="assure"><li>${ico('clock')}Reply within one working day</li><li>${ico('circle-check')}No account or payment</li><li>${ico('shield')}Details used only to answer you</li></ul></div></div>
<div class="wrap quote" data-need="embroidery"><div class="qmain">
<form class="qform" id="quote-form" action="/send-quote.php" method="post" enctype="multipart/form-data" data-to="${CONTACT.email}">
<fieldset class="need"><legend>What do you need?</legend><div class="seg">${NEEDS.map(([v, t, long, say], i) => `<label><input type="radio" name="need" value="${v}" data-long="${long}" data-say="${esc(say)}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div><p class="need-say" id="need-say">${NEEDS[0][3]}</p></fieldset>
<fieldset class="qstep" id="step-items"><legend id="l-items">Your items</legend>
  <div data-sew>
  <ul class="cart" id="pills" aria-labelledby="l-items" hidden></ul>
  <div class="cart-empty" id="cart-empty">${ico('shopping-bag')}<p><b>Your list is empty</b>Search for an item below, or choose from the clothing catalogue.</p><a class="btn small" href="/corporate-clothing/">Browse clothing</a></div>
  <div class="adder">${ico('search')}<label class="visually-hidden" for="add-item">Add an item</label><input id="add-item" list="catalogue" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="suggest" autocomplete="off" enterkeyhint="done" placeholder="Add an item, such as golf shirts" aria-describedby="e-items"><ul class="suggest" id="suggest" role="listbox" aria-label="Items we embroider" hidden></ul><datalist id="catalogue">${ITEMS.map((i) => `<option value="${esc(i)}">`).join('')}</datalist><button class="adder-btn" type="button" id="add-btn">Add</button></div>
  <p class="error" id="e-items" tabindex="-1">Add at least one item, with how many you need.</p>
  <p class="cart-more" id="cart-more" hidden><a href="/corporate-clothing/">Add more from the catalogue</a><button type="button" class="text-btn" data-share-list>${ico('share')}Share this list</button></p>
  <div class="field"><label for="detail">Colours and sizes <i>optional</i></label><span class="hint" id="h-detail">For example: navy, 8 × M, 10 × L, 2 × XL</span><textarea id="detail" name="detail" rows="2" aria-describedby="h-detail"></textarea></div>
  <div class="field"><span class="label" id="l-src">Who supplies the garments?</span><div role="radiogroup" aria-labelledby="l-src">${radio('source', [['Rozelle supplies them', 'You supply them', 'We source the garments in the colours and sizes you need.'], ['I will bring my own', 'I bring my own', 'Drop them off in Centurion. Tell us the fabric.'], ['Not sure yet', 'Not sure yet', 'We can price both.']], 'cards', 'list')}</div></div>
  <div class="field"><label for="brand">Preferred brand or garment code <i>optional</i></label><input id="brand" name="brand" placeholder="For example: Barron, Gelmar or Sterling"></div>
  </div>
  <div class="field" data-design hidden><label for="brief">What should we design?</label><span class="hint" id="h-brief">For example: a new logo for a coffee shop, or a cleaner version of our old school badge</span><textarea id="brief" name="brief" aria-describedby="h-brief" data-error="e-brief"></textarea><p class="error" id="e-brief">Tell us what you would like designed.</p></div>
</fieldset>
<fieldset class="qstep"><legend>Your logo</legend>
  <div class="field"><span class="label" id="l-art">What do you have?</span><div role="radiogroup" aria-labelledby="l-art">${radio('art', [['Print-ready file', 'A print-ready file', 'Vector AI, EPS, PDF or SVG, or a large PNG or JPG.'], ['Small image or photo', 'A small image or a photo', 'From a website, a scan or a picture of a badge.'], ['Embroidery file', 'An embroidery file', 'Already digitised: DST, EMB or PES. Say what size it was made for.'], ['Logo to refresh', 'A logo that needs a refresh', 'We update it first, as a design job, then digitise it.'], ['Nothing yet', 'Nothing yet', 'We design one for you.']], 'cards', 'list')}</div></div>
  <div class="field"><span class="label" id="l-files">Upload your files <i>optional, up to 5 files of 10 MB each</i></span>
  <div class="drop" id="drop"><input type="file" id="files" name="files[]" multiple accept="${ACCEPT}" aria-labelledby="l-files" aria-describedby="h-files e-files">${ico('upload')}<p class="web-only"><b>Drop your files here</b> or <u>choose files</u></p><p class="tel-only"><b>Tap to add your files</b></p><p class="hint" id="h-files">Vector AI, EPS, PDF or SVG is best. PNG, JPG, TIFF, CorelDRAW and embroidery files (DST, EMB or PES) work too.</p></div>
  <ul class="pills files" id="file-pills" aria-label="Files to send"></ul><p class="error" id="e-files" aria-live="polite"></p>
  <details class="formats"><summary>${ico('info')}Which file is best?</summary><dl><dt>Best</dt><dd>Vector artwork: AI, EPS, PDF or SVG</dd><dt>Good</dt><dd>PNG, JPG or TIFF at 300 dpi, at least 1500 pixels wide</dd><dt>Already digitised</dt><dd>DST, EMB or PES, with the size it was made for</dd><dt>Only a photo?</dt><dd>Send it. We redraw it first, and quote that as design work</dd></dl></details>
  <p class="small soft later">No file to hand? Send the request now and email your logo to ${CONTACT.email} later.</p></div>
</fieldset>
<fieldset class="qstep" data-sew><legend>Where the logo goes</legend>
  <section class="placer" id="placer" aria-labelledby="placer-h" data-fabrics="${esc(JSON.stringify(FABRICS))}"><h2 id="placer-h">Place your logo <i>optional</i></h2><p class="hint">Tap an item, then drag your logo where it should go and size it. We receive a picture of each placement with your request.</p>
  <ul class="garb"></ul><ul class="placed" aria-label="Your placements" hidden></ul></section>
  <div class="field"><span class="label" id="l-pos">Where on the item? <i>Choose all that apply</i></span><div role="group" aria-labelledby="l-pos">${boxes('position', ['Left chest', 'Right chest', 'Full back', 'Back of the neck', 'Sleeve', 'Cap front', 'Cap side or back', 'Collar', 'Towel border', 'Bag front', 'Somewhere else'])}</div></div>
  <div class="field"><span class="label" id="l-width">How wide? <i>A pocket logo is 8 to 10 cm</i></span><div role="radiogroup" aria-labelledby="l-width">${radio('width', [['About 5 cm', 'About 5 cm'], ['8 cm', '8 cm'], ['10 cm', '10 cm'], ['20 to 28 cm (back)', '20 to 28 cm'], ['Not sure', 'Not sure']])}</div></div>
  <div class="field"><span class="label" id="l-col">How many thread colours?</span><div role="radiogroup" aria-labelledby="l-col">${radio('colours', [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5 or more', '5 or more'], ['Match the artwork', 'Match the artwork']])}</div></div>
  <div class="field"><span class="label" id="l-extra">Extras</span><div role="group" aria-labelledby="l-extra">${boxes('extra', ['Names on each item', 'Numbers on each item', 'Puff (3D) embroidery', 'Sewn-on patches'])}</div></div>
</fieldset>
<fieldset class="qstep"><legend>When and where</legend>
  <div class="row2"><div class="field"><label for="date">Date you need it <i>optional</i></label><input id="date" name="date" type="date"></div>
  <div class="field"><span class="label" id="l-get">Collection or delivery</span><div role="radiogroup" aria-labelledby="l-get">${radio('get', [['Collect in Centurion', 'Collect in Centurion'], ['Deliver', 'Deliver']])}</div></div></div>
  <div class="field" id="where" hidden><label for="area">Delivery suburb and city</label><input id="area" name="area" autocomplete="address-level2" placeholder="For example: Menlyn, Pretoria"></div>
</fieldset>
<fieldset class="qstep"><legend>Your details</legend>
  <div class="row2"><div class="field"><label for="name">Your name</label><input id="name" name="name" autocomplete="name" enterkeyhint="next" required data-error="e-name"><p class="error" id="e-name">Enter your name.</p></div>
  <div class="field"><label for="org">Company, school or club <i>optional</i></label><input id="org" name="org" autocomplete="organization" enterkeyhint="next"></div>
  <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" enterkeyhint="next" required data-error="e-email"><p class="error" id="e-email">Enter an email address in the format you@example.com.</p></div>
  <div class="field"><label for="phone">Phone <i data-phone-opt>optional</i></label><input id="phone" name="phone" type="tel" autocomplete="tel" enterkeyhint="next" data-error="e-phone"><p class="error" id="e-phone">Enter a phone number we can reach you on.</p></div></div>
  <div class="field"><span class="label" id="l-reply">How should we reply?</span><div role="radiogroup" aria-labelledby="l-reply">${radio('reply', [['Email', 'Email'], ['Phone call', 'Phone call'], ['WhatsApp', 'WhatsApp']])}</div></div>
  <div class="field"><label for="notes">Anything else <i>optional</i></label><textarea id="notes" name="notes" rows="3"></textarea></div>
  <div class="hp" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
</fieldset>
<div class="qsend" id="qsend"><p class="qsend-sum" data-sum-line></p><button class="btn" type="submit">${ico('send')}<span>Send my quote request</span></button><p class="small soft">Your details are used only to answer you. See our <a href="/privacy/">privacy page</a>.</p></div>
</form>
<dialog class="place-dialog" id="place-dialog" aria-labelledby="place-h"><div class="place-in">
  <div class="place-head"><h2 id="place-h">Place your logo</h2><button type="button" class="ibtn" data-close aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></div>
  <div class="place-stage"><div class="place-pic mock-stage" tabindex="0" aria-label="The item with your logo. Drag to move the logo, pinch or pull a corner to resize it. Arrow keys move it, plus and minus resize it."><canvas></canvas><p class="mock-pill" data-ppill aria-hidden="true"></p></div></div>
  <div class="place-side">
    <div class="place-logo" hidden><p><b>Add your logo to see it here.</b> A PNG, JPG or SVG works best for the preview. It is also attached to your request.</p><label class="btn small">Choose your logo<input type="file" id="place-file" accept=".png,.jpg,.jpeg,.webp,.svg" class="visually-hidden"></label></div>
    <div class="field"><span class="label">Where <i data-pwhere></i></span><div class="place-spots spots"></div><p class="tiny soft">Or drag the logo anywhere on the item. Pinch or pull a corner to resize it.</p></div>
    <div class="field"><span class="label">Width <output for="place-cm">9 cm</output></span><div class="size-row"><button type="button" class="step" data-pstep="-0.5" aria-label="Half a centimetre narrower"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10"/></svg></button><input type="range" id="place-cm" min="2" max="30" step="0.5" value="9" aria-label="Width of the logo in centimetres"><button type="button" class="step" data-pstep="0.5" aria-label="Half a centimetre wider"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10M10 5v10"/></svg></button></div></div>
    <div class="field"><span class="label">Colour <i data-colour></i></span><div class="place-colours" role="radiogroup" aria-label="Colour of the item"></div></div>
    <p class="small soft" data-say aria-live="polite"></p>
    <div class="actions"><button type="button" class="btn" data-add>Add to my quote</button><button type="button" class="more" data-close>Cancel</button></div>
  </div></div></dialog>
<div class="result" id="quote-sent" tabindex="-1" hidden>${ico('circle-check')}<h2>Thank you, your request is with us</h2><p>We will reply with a written quote, normally within one working day. If it is urgent, phone ${CONTACT.phones[0][0]}.</p><div class="actions"><a class="btn small" href="/">Back to the home page</a></div></div>
<div class="result" id="quote-result" tabindex="-1" hidden><h2>Your email is ready</h2><p>It should open in your mail app. <strong data-attach></strong></p><pre></pre><div class="actions"><a class="btn small" data-mail href="mailto:${CONTACT.email}">Open the email again</a><button class="btn small light" type="button" data-copy>Copy details</button></div><p class="small soft" style="margin-top:1rem">If nothing opened, copy the details and send them to ${CONTACT.email}.</p></div>
</div>
<aside class="qsum" aria-labelledby="sum-h">
<div class="qsum-card"><h2 id="sum-h">Your request</h2><p class="qsum-need" data-sum-need>Embroidery</p>
<ul class="qsum-items" data-sum-items hidden></ul><p class="qsum-none" data-sum-none>Nothing on your list yet.</p>
<dl class="qsum-meta"><div><dt>${ico('image')}Logo files</dt><dd data-sum-files>None yet</dd></div><div class="sew-only"><dt>${ico('map-pin')}Placements</dt><dd data-sum-places>None yet</dd></div><div><dt>${ico('calendar')}Needed by</dt><dd data-sum-date>No date yet</dd></div></dl>
<button class="btn" type="submit" form="quote-form">${ico('send')}<span>Send quote request</span></button>
<p class="qsum-note">No account or payment. We normally reply within one working day.</p></div>
<div class="qsum-talk"><h2>Prefer to talk?</h2><dl><div><dt>Rozelle</dt><dd>${CONTACT.people[0][1]}</dd></div><div><dt>Theuns</dt><dd>${CONTACT.people[1][1]}</dd></div></dl>
<div class="talk"><a class="btn small ghost talk-btn" href="${esc(waLink(CONTACT.people[0]))}" rel="noopener" data-chat>${WA_ICON}<span>WhatsApp</span></a><a class="btn small ghost talk-btn tel-only" href="tel:${CONTACT.phones[0][1]}">${ico('phone')}<span>Call</span></a><a class="btn small ghost talk-btn" href="mailto:${CONTACT.email}">${ico('mail')}<span>Email</span></a></div>
<p class="small soft">${CONTACT.email}<br>Centurion, Gauteng</p></div>
</aside></div>
<div class="qbar off" id="qbar"><button type="button" class="qbar-sum" data-jump><b data-bar-count>No items yet</b><span data-bar-sub>Tap to add your items</span></button><button class="btn" type="submit" form="quote-form">${ico('send')}<span>Send request</span></button></div>`,
}, {
  path: '/privacy/', title: 'Privacy | Rozelle Embroidery', desc: 'What this website stores, what it does not, and how Rozelle Embroidery uses the details you send with a quote request.',
  trail: [['Privacy', '/privacy/']],
  body: `<div class="wrap top"><div><h1>Privacy</h1><p class="lead">This website has no advertising, no accounts and no tracking of our own. One panel, the Google reviews, comes from another company, and this page says what it sees.</p></div><div class="pic"><div class="swatch">${pic('thread', 'Rows of embroidery thread cones, from wine red and gold through greens and blues to black and white', { lcp: true })}</div></div></div>`
    + text('The logo preview', '<p>Your image is opened and drawn in your own browser. It is not uploaded to us or to anyone else. Your settings are forgotten when you close the tab.</p>')
    + text('The design studio', '<p>Your designs and any logo you upload stay in your browser. Nothing reaches us until you send a quote request. To show fonts and icons, the studio loads them from Google Fonts, Fontshare and Iconify, so those services see your IP address and the font or icon asked for, as with any website that uses them. When you choose “Get a quote for this”, your concept and mock-up are kept in this tab only, so the quote form can attach them.</p>')
    + text('Google reviews', '<p>On larger screens, a small panel with our Google reviews appears in the lower corner once you scroll down. It is provided by Elfsight, which fetches the reviews from Google. The panel only loads when it is about to show. When it does, your browser contacts Elfsight’s servers (elfsight.com and elfsightcdn.com), which see your IP address and browser details, as with any embedded content. Elfsight sets two cookies on its own domains: one that counts views and lasts about 20 minutes, and a Cloudflare security cookie for the visit. Nothing is stored on this website. Reviewer photos load only if you open the full list. Elfsight’s own <a href="https://elfsight.com/privacy-policy/" rel="noopener">privacy policy</a> covers what it keeps. On phones, the menu links to our reviews on Google instead.</p>')
    + text('WhatsApp', '<p>The WhatsApp buttons open WhatsApp with a message ready for you to fill in. Nothing is sent until you press send in WhatsApp. WhatsApp’s own privacy terms apply to the chat.</p>')
    + text('Your quote list', '<p>Items you add to your list are saved in this browser so that they are there when you come back. Remove them on the clothing page, or clear this site’s data in your browser.</p>')
    + text('When you contact us', `<p>The quote form sends your details and any files to our email inbox. If that fails, it writes an email for you to send yourself. We use what you send to answer you and to do the work you order. To ask what we hold about you, or to have it corrected or deleted under the Protection of Personal Information Act, email <a href="mailto:${CONTACT.email}">${CONTACT.email}</a>.</p>`) + '<div style="height:3rem"></div>',
}, {
  path: '/image-credits/', title: 'Image Credits | Rozelle Embroidery', desc: 'Photographers whose work appears on the Rozelle Embroidery website, and the free fonts and icon sets used in the design studio, with their licences.',
  trail: [['Image credits', '/image-credits/']],
  body: `<div class="wrap top"><div><h1>Image credits</h1><p class="lead">Most pictures on this site were made for it, using our own sample badges and crests. They show ideas and garments, not photographs of our own orders. The four below come from photographers who share their work on Unsplash. Thank you to them. We cropped them and adjusted their colour so that they sit well with the rest.</p></div><div class="pic"><div class="swatch">${pic('gift-towels', 'Three white towels stacked on a wooden stool, the hand towel stitched with the name Naledi, beside a cream gift box', { lcp: true })}</div></div></div>
<div class="wrap" style="padding-bottom:var(--section)"><div class="scroll"><table><thead><tr><th scope="col">Picture</th><th scope="col">Photographer</th></tr></thead><tbody>${CREDITS.map(([t, n, u, id]) => `<tr><td><a href="https://unsplash.com/photos/${id}${REF}">${t}</a></td><td><a href="https://unsplash.com/${u ? `@${u}` : `photos/${id}`}${REF}">${n}</a></td></tr>`).join('')}</tbody></table></div>
<h2 style="margin-top:var(--section)">Fonts and icons in the design studio</h2><p class="lead" style="margin-block:1rem 2rem">The <a href="/design/">logo studio</a> uses fonts and icons that are free to use, including in a commercial logo.</p>
<div class="scroll"><table><thead><tr><th scope="col">Source</th><th scope="col">Licence</th></tr></thead><tbody>${STUDIO_CREDITS.map(([t, u, l]) => `<tr><td><a href="${u}" rel="noopener">${t}</a></td><td>${l}</td></tr>`).join('')}</tbody></table></div></div>`,
}, {
  path: '/404.html', title: 'Page not found | Rozelle Embroidery', desc: 'This page does not exist. Find embroidery services, clothing and contact details from here.', noindex: true,
  body: `<div class="wrap top"><div><h1>This page has come unpicked</h1><p class="lead">The address may be old or mistyped. Try one of these instead.</p><div class="actions"><a class="btn" href="/">Go to the home page</a><a class="more" href="/services/">See our services</a></div></div><div class="pic"><div class="swatch">${pic('thread-wall', 'Spools of thread in every colour on a shop wall', { lcp: true })}</div></div></div>`,
}];
