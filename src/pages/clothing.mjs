import { pic, text, faq, faqSchema, esc, CONTACT, waLink } from '../lib.mjs';
import { ico } from '../icons.mjs';

// [name, description, uses]
const FAMILIES = [
  ['golf-shirts', 'Golf shirts', 'The most requested branded garment in South Africa. Choose by fabric first, then colour.', pic('cc-golf', 'A navy golf shirt on a hanger with a blue and white logo on the left chest'), [
    ['Classic cotton-blend golf shirt', 'Soft, easy to wash and steady under a needle. Suits most teams.', 'office school hospitality'],
    ['Moisture-wicking golf shirt', 'Light polyester for outdoor events, golf days and field staff.', 'office sport'],
    ['Contrast or tipped golf shirt', 'Striped collar or side panels that pick up a brand colour.', 'office sport hospitality'],
    ['Ladies’ cut golf shirt', 'Shaped fit to order with the men’s range in the same colour.', 'office hospitality'],
    ['Long-sleeve golf shirt', 'Sun cover for farms, sites and early mornings.', 'site office'],
  ]],
  ['shirts-and-t-shirts', 'Shirts and T-shirts', 'From front desk to fun run.', pic('cc-shirts', 'A light blue oxford shirt with a small navy logo above the pocket'), [
    ['Formal long-sleeve shirt', 'Easy-care office shirt with a small logo on the chest or cuff.', 'office hospitality'],
    ['Ladies’ blouse or fitted shirt', 'Made to match the formal shirt in the same fabric.', 'office hospitality'],
    ['Bush shirt', 'Vented cotton with two pockets. A lodge and farm staple.', 'hospitality site'],
    ['Cotton T-shirt', 'Heavier cotton holds a stitched logo better than thin fabric.', 'office school sport'],
  ]],
  ['hoodies-and-jackets', 'Hoodies and jackets', 'The pieces people keep wearing at the weekend.', pic('cc-jackets', 'A charcoal softshell jacket on a hanger with a white logo stitched on the chest'), [
    ['Quarter-zip sweatshirt', 'Neater than a hoodie and softer than a jacket. Good for office teams, with a small logo on the chest.', 'office hospitality sport'],
    ['Pullover hoodie', 'Brushed fleece with room for a chest or full-back design.', 'office school sport'],
    ['Zip-up hoodie', 'Chest logo on the left, name on the right.', 'office school sport'],
    ['Softshell jacket', 'Wind-resistant and neat enough for client visits.', 'office site hospitality'],
    ['Fleece jacket or body warmer', 'Light layer for Highveld mornings.', 'office site hospitality school'],
    ['Padded jacket', 'Quilted warmth for winter site and game drives.', 'site hospitality'],
    ['Cotton work jacket', 'Heavy cotton with patch pockets. Logo on one side, name on the other.', 'office hospitality site'],
    ['Varsity or matric jacket', 'Contrast sleeves, crest on the chest, names on the back.', 'school'],
  ]],
  ['headwear', 'Headwear', 'See <a href="/services/cap-embroidery/">cap embroidery</a> for what works on a curve.', pic('cc-headwear', 'A rope cap, a black cap, a white trucker cap and a charcoal beanie, each with the Trail Club badge'), [
    ['Rope cap', 'A cord across the peak, borrowed from golf. Suits a short name or a symbol.', 'sport hospitality gifts office'],
    ['Baseball cap', 'Five or six panels, soft or structured front.', 'office school sport site'],
    ['Trucker cap', 'Mesh back with a tall front panel.', 'office sport'],
    ['Snapback cap', 'Flat peak and a high crown for larger logos.', 'sport school'],
    ['Beanie', 'Knitted, with the logo on the fold.', 'school sport site'],
    ['Bucket or wide-brim hat', 'Full sun cover for golf days, school and farm.', 'school site hospitality sport'],
  ]],
  ['workwear', 'Workwear and protective wear', 'Hard-wearing garments with logos that can take the same washing.', pic('cc-workwear', 'A navy work jacket with reflective tape and a Site Team logo on the chest'), [
    ['Two-piece conti suit', 'Jacket and trousers with a chest logo and a full-back name.', 'site'],
    ['Boiler suit', 'One-piece cover for workshops and maintenance.', 'site'],
    ['Dust coat', 'Knee-length coat for stores, workshops and classrooms.', 'site school'],
    ['High-visibility vest or jacket', 'The logo stays clear of the reflective tape and within the size the maker allows.', 'site'],
    ['Security and combat wear', 'Shirts, trousers and bomber jackets with <a href="/services/badges-and-patches/">badges</a>.', 'site'],
  ]],
  ['medical', 'Medical scrubs and healthcare', 'For practices, clinics, pharmacies, vets and spas. A name and a practice logo help patients know who is who.', pic('cc-scrubs', 'A teal scrub top with a practice wreath on the left chest and a name and title stitched on the right'), [
    ['Scrub top', 'V-neck top in poly-cotton or stretch fabric. Logo on the left chest, name and title on the right.', 'medical'],
    ['Scrub trousers', 'Matching trousers in the same colour, with a small logo on the thigh if you want one.', 'medical'],
    ['Lab coat', 'White or coloured coat with the practice name above the pocket and the wearer’s name opposite.', 'medical school'],
    ['Tunic', 'Side-button tunic for dental rooms, beauty salons and spas.', 'medical hospitality'],
    ['Scrub cap', 'Tie-back theatre cap with a small name, so a team can tell each other apart in masks.', 'medical'],
    ['Fleece or soft-shell jacket', 'A warm layer over scrubs for cold wards and early shifts.', 'medical office'],
  ]],
  ['hospitality-and-kitchen', 'Hospitality and kitchen', 'For lodges, restaurants, guest houses and spas.', pic('cc-kitchen', 'A white chef jacket with a wheat-ear bakery logo on one side of the chest and the name Lerato in wine-red script on the other'), [
    ['Chef jacket', 'Name on the right, restaurant on the left.', 'hospitality'],
    ['Bib apron', 'Cotton, denim or canvas with a centred logo.', 'hospitality'],
    ['Waist apron', 'Short or bistro length with a corner logo.', 'hospitality'],
    ['Bath, hand and gym towels', 'Logo or name near the hem.', 'hospitality sport gifts'],
    ['Gowns', 'Chest logo for guest rooms and spas, or a name for a gift.', 'hospitality gifts'],
    ['Napkins and table linen', 'A small mark in one corner.', 'hospitality gifts'],
  ]],
  ['bags-and-accessories', 'Bags and accessories', 'Useful things carry a logo for longer.', pic('cc-bags', 'A canvas tote with a round lodge badge and a navy cooler bag with a company logo, both embroidered'), [
    ['Canvas tote bag', 'Plain cotton canvas with a centred design.', 'office gifts school'],
    ['Laptop bag or backpack', 'Logo on the front pocket or panel.', 'office school'],
    ['Cooler bag', 'For golf days and year-end gifts.', 'office sport gifts'],
    ['Sports or overnight bag', 'Team name on the side panel.', 'sport school'],
    ['Golf towel', 'Clip-on towel with a bold logo.', 'sport gifts'],
  ]],
];
// The name of each kind in the bar at the top of the list, where space is short.
const SHORT = { 'golf-shirts': 'Golf shirts', 'shirts-and-t-shirts': 'Shirts and T-shirts', 'hoodies-and-jackets': 'Hoodies and jackets', headwear: 'Caps and hats', workwear: 'Workwear', medical: 'Medical', 'hospitality-and-kitchen': 'Hospitality', 'bags-and-accessories': 'Bags and towels' };
// One item as a row with its add button, in the catalogue and on the sector pages.
const itemRow = ([n, p, u]) => `<li data-use="${u}"><div><h3>${n}</h3><p>${p}</p></div><button class="add" type="button" data-item="${esc(n)}" aria-pressed="false">${ico('plus', 'add-plus')}${ico('check', 'add-tick')}<span class="add-t">Add to quote</span><span class="visually-hidden">: ${n}</span></button></li>`;
const ROWS = new Map(FAMILIES.flatMap((f) => f[4].map((i) => [i[0], i])));
export const picks = (names) => names.map((n) => { if (!ROWS.has(n)) throw new Error(`No catalogue item ${n}`); return itemRow(ROWS.get(n)); }).join('');
export const usedFor = (use) => [...ROWS.values()].filter((i) => i[2].split(' ').includes(use)).length;
export const ITEMS = [...new Set(FAMILIES.flatMap((f) => f[4].map((i) => i[0])))];
const USES = [['all', 'Everything'], ['office', 'Office and events'], ['hospitality', 'Hospitality'], ['site', 'Site and security'], ['medical', 'Medical'], ['school', 'School'], ['sport', 'Sport and golf'], ['gifts', 'Gifts']];
const qs = [
  ['Do you have a catalogue with prices?', 'Garment prices and stock change through the year, so we quote on what is available now. Add what you like to your list, tell us the quantities, and we will price garments and embroidery together.'],
  ['I found a garment on a supplier’s website. Can you get it?', 'Very often, yes. Send us the link or the style code, the colour and the sizes. We will check stock and quote for it with the embroidery.'],
  ['Which sizes should I order?', 'Collect a size list before you order, and allow a few spares in the middle sizes for new staff. Men’s and ladies’ cuts differ, so ask people which one they want.'],
  ['Can you embroider on medical scrubs?', 'Yes. Most scrub fabrics take a logo and a name well. We use a soft backing on the inside so it does not scratch, and thread that holds its colour at hot washes. Ask us before you sew on garments made for theatre or sterile areas, because some hospitals have rules about it.'],
];

export default [{
  path: '/corporate-clothing/', title: 'Corporate Clothing & Branded Golf Shirts | Pretoria, JHB',
  desc: 'Golf shirts, formal shirts, jackets, caps, workwear, medical scrubs and chef wear supplied and embroidered with your logo. Build a list and ask for one quote.',
  trail: [['Corporate clothing', '/corporate-clothing/']], schema: [faqSchema(qs)],
  body: `<div class="wrap top"><div><h1>Corporate clothing with your logo</h1><p class="lead">Add what you need to your list and ask for one quote. We supply the garments and embroider them.</p></div><div class="pic"><div class="swatch">${pic('polos', 'Folded golf shirts in pink, grey, white and stone beside a black golf shirt with a blue and white logo', { lcp: true })}</div></div></div>
<section class="wrap find" aria-labelledby="find-h"><h2 id="find-h" class="visually-hidden">Find clothing</h2>
<div class="find-box">${ico('search')}<label class="visually-hidden" for="find">Find an item</label><input id="find" type="search" placeholder="Find an item, such as chef jacket" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"><button class="find-x" type="button" hidden>${ico('x')}<span class="visually-hidden">Clear the search</span></button></div>
<div class="uses"><p id="uses-h">Show clothing for</p><div class="uses-row" role="group" aria-labelledby="uses-h">${USES.map(([k, t], i) => `<button class="chip" type="button" data-use="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div></div>
<p id="shown" class="find-count" role="status"></p></section>
<nav class="filters cats" aria-label="Kinds of clothing"><div class="wrap"><button class="cat-find" type="button">${ico('search')}<span class="visually-hidden">Find an item</span></button>${FAMILIES.map(([id]) => `<a class="cat" href="#${id}">${SHORT[id]}</a>`).join('')}</div></nav>
<div class="families wrap" id="families">${FAMILIES.map(([id, t, d, img, items]) => `<section class="family" id="${id}"><header><h2>${t}</h2><p>${d}</p>${img || ''}</header><ul class="items">${items.map(itemRow).join('')}</ul></section>`).join('')}</div>
<div class="wrap find-none" id="find-none" hidden><div class="find-none-in">${ico('search')}<h2>Not in this list yet</h2><p>We can source most garments. Add <b data-q></b> to your quote list and we will check stock and price it with the embroidery.</p><div class="find-acts"><button class="btn small" type="button" data-add-q>Add it to my list</button><button class="text-btn" type="button" data-show-all hidden>Search all clothing</button><a class="more" href="${waLink(CONTACT.people[0])}" data-chat>Ask us on WhatsApp</a></div></div></div>
${text('Ranges we can work from', `<p>You are welcome to choose from the South African ranges you already know, such as Barron, Altitude, King Caps, CapsDirect and Babelegi Workwear, and send us the style you like. Stock and colours are confirmed when we quote.</p>`)}
${text('If the garment protects someone', `<p>Every stitch makes a hole, so protective clothing needs a check before we sew on it.</p><ul><li><strong>High visibility.</strong> A logo covers fluorescent fabric. Ask the maker how large it may be, and keep it off the tape.</li><li><strong>Flame resistant.</strong> Ordinary thread can melt or burn. Ask us about flame-resistant thread and tell us the standard on the label.</li><li><strong>Waterproof.</strong> Needle holes let water in. A light softshell is usually fine, but a rain jacket is not the best place for a chest logo.</li></ul><p>If you are not sure, send us a photo of the label inside the garment. We also have pages for <a href="/security-and-uniformed-services/">security teams</a> and for <a href="/other-sectors/">mines, farms and other sectors</a>.</p>`)}
${text('Choosing a uniform people will wear', `<ul><li>Buy fewer, better pieces. A shirt someone likes is worn more often than three they do not.</li><li>Start with a neutral base such as navy, charcoal or stone, and let the logo carry the colour.</li><li>Keep the chest logo small. A quiet 8 to 10 cm mark gets worn on more days than a loud one. Tone on tone is quieter still.</li><li>Put the logo on the left and the person’s name on the right. The same layout works on shirts, quarter-zips and jackets.</li><li>Order enough to last the week. Hospitality teams often need three to five sets each, client-facing teams two or three, and office teams about two.</li><li>Ask for both cuts and a full size range.</li></ul>`)}
${faq(qs)}<div style="height:3rem"></div>`,
  close: { title: 'Ask for one quote', text: 'Send us your list with quantities and sizes. We will price the garments and the embroidery together.' },
}];
