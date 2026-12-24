import { pic, text, duo, faq, faqSchema, SITE, business } from '../lib.mjs';
import { picks, usedFor } from './clothing.mjs';

// Clothing for one sector, ready to add to the quote list, with a way into the whole catalogue narrowed to that sector.
const clothes = (use, title, names) => `<section class="wrap picks" aria-labelledby="picks-h"><div class="picks-head"><h2 id="picks-h">${title}</h2><p>Add what you need to your quote list. We supply the garments and embroider them, and you get one quote for everything.</p></div><ul class="items picks-list">${picks(names)}</ul><a class="more picks-all" href="/corporate-clothing/?use=${use}">See all ${usedFor(use)} in the catalogue</a></section>`;

const head = (h1, lead, img, alt, extra = '<a class="more" href="/logo-preview/">See your logo in thread</a>') => `<div class="wrap top"><div><h1>${h1}</h1><p class="lead">${lead}</p><div class="actions"><a class="btn" href="/quote/">Get a quote</a>${extra}</div></div><div class="pic"><div class="swatch">${pic(img, alt, { lcp: true })}</div></div></div>`;
const end = '<div style="height:3rem"></div>';
const area = (name, path, cities) => ({ '@type': 'Service', name, serviceType: 'Embroidery', url: SITE + path, provider: { '@id': business['@id'] }, areaServed: cities.map((c) => ({ '@type': 'Place', name: c })) });

const schoolQs = [
  ['When should we order matric jackets?', 'As early as you can. Final names, sizes and a design that the school has approved usually take longer than the sewing. Starting in the last term of Grade 11 leaves room for changes.'],
  ['Can each jacket have a different name?', 'Yes. Send one typed list with the name exactly as it must appear, the size and the position. Ask every learner to check their own line.'],
  ['Can you embroider badges onto blazers?', 'Send us a photo of the blazer pocket and the crest. Depending on the garment, we will suggest stitching it directly or making a badge that is sewn on.'],
];
const clubQs = [
  ['What is the smallest order?', 'We take small quantities. The first order of a badge carries the cost of planning the stitches, so ten cost less each than two.'],
  ['Can you add a name under the badge?', 'Yes. Send one typed list with each name, the garment size and the position. We stitch exactly what is on the list.'],
  ['Sewn on or stitched straight onto the shirt?', 'Straight onto a shirt or cap looks neatest. A patch is better for jackets, for leather and for anything that changes owner.'],
];
const hospQs = [
  ['Will an embroidered logo survive a lodge laundry?', 'Embroidery handles frequent washing well because the colour is in the thread. Ask us about thread and placement if you use bleach or very hot cycles.'],
  ['Where should the logo go on a bath towel?', 'Near the hem and centred, so it shows when the towel is folded in thirds on the bed or rail. Keep it above the woven border, where the fabric is flatter.'],
  ['Can we top up later?', 'Yes. Tell us when you re-order that we have stitched your logo before, and give the same size and thread colours so that new pieces match the old.'],
];
const ptaQs = [
  ['Where in Pretoria do you deliver?', 'Delivery in Pretoria and the surrounding areas can be arranged in advance, at additional cost. Give us the suburb when you ask for a quote.'],
  ['Can I bring garments to you?', 'Phone or email us first so that we can check the fabric and agree on a time. We are in Centurion and will give you directions.'],
  ['Do you do same-day embroidery?', 'Not as a standard promise. A new logo has to be digitised and planned before it can be stitched. If you are in a hurry, phone us with your deadline and we will tell you what is possible.'],
];
const jhbQs = [
  ['Do you deliver to Johannesburg?', 'Yes. Delivery in Johannesburg and the surrounding areas can be arranged in advance, at additional cost. We include it in the quote if you give us the address.'],
  ['Can we do everything without visiting you?', 'Yes. Email the logo, the item, the size, the quantity and your date. The quote and the artwork questions can all be settled by email or phone.'],
  ['Can you deliver to more than one branch?', 'Tell us how many addresses you have and how the order splits between them. We will quote for delivery and pack by branch if we agree on it beforehand.'],
];

const secQs = [
  ['Can you match the badge we already have?', 'Yes. Send a sharp photo of the badge beside a ruler, or post us one. We redraw it as a stitch file at the same size and in the closest thread colours.'],
  ['Which backing should our badges have?', 'Sew-on lasts longest on jackets that are washed often. Hook-and-loop lets officers move a badge between a shirt, a jacket and a vest. Iron-on suits light use only.'],
  ['Can each jacket carry an officer’s name or number?', 'Yes. Send a list with the names or numbers and the sizes. We stitch them straight onto the garment or on separate name tapes.'],
  ['Can you stitch an official police or air force crest?', 'Only with written permission from the office that owns it. Bring the approved artwork and the letter, and we will quote. Official rank insignia are issued through the service itself.'],
  ['How few can we order?', 'We take small quantities. A first run of ten badges is fine, and we keep your file so that re-orders match.'],
];
const otherQs = [
  ['We are not on this list. Can you still help?', 'Almost certainly. If people wear it, carry it or hand it over, we can usually put a name or a logo on it. Send a photo of the item and your logo.'],
  ['Can you embroider garments we already have?', 'Often, yes. Send a photo of the garment and its fabric label first, so we can check that it can be hooped and stitched cleanly.'],
  ['Can you deliver to a site or a branch?', 'Collection is in Centurion. Delivery in Pretoria and Johannesburg can be arranged, and orders for other provinces are sent by courier.'],
];
const OTHER = [
  ['Mining, construction and engineering', 'Logos and names on conti suits, overalls, reflective vests and beanies, so site access and safety checks are quick.'],
  ['Fire, rescue and ambulance', 'Station and crew badges, name tapes, caps and fleeces for fire, rescue and medical response teams.'],
  ['Farms, wineries and agriculture', 'Farm and estate marks on work shirts, fleeces and caps, and gifts for the cellar door or the farm stall.'],
  ['Churches and faith groups', 'Ministry shirts, youth camp hoodies, choir wear and embroidered altar linen.'],
  ['Motor trade and transport', 'Dealership golf shirts, workshop overalls, driver jackets and caps for the whole fleet.'],
  ['Salons, spas and beauty', 'Tunics, aprons, robes and towels with your logo, chosen to survive daily washing.'],
  ['Events, conferences and fun runs', 'Caps, bags and shirts for speakers, staff and volunteers, ready by the date on the invitation.'],
  ['Government, municipalities and NGOs', 'Staff shirts and jackets for departments, clinics and non-profit teams, with the logo signed off by the right office.'],
  ['Golf days and corporate gifts', 'Golf shirts, caps, towels and fleeces for golf days, long-service awards and year-end gifts.'],
  ['Retail and franchise groups', 'Matching staff kit across every branch, so that the newest store looks like the first one.'],
];

export default [{
  path: '/schools/', title: 'Matric Jackets 2027 & School Badges | Pretoria, Centurion',
  desc: 'School badges, sports kit, staff wear and matric jackets embroidered in Centurion. Names, crests and class designs for the matrics of 2027.',
  trail: [['Schools', '/schools/']], schema: [faqSchema(schoolQs)],
  body: head('Embroidery for schools and matric groups', 'Crests that stay crisp, sports kit with names, and a matric jacket worth keeping.', 'school-blazer', 'A navy school blazer with gold piping and an embroidered crest on the pocket: a book, a chevron, a star and a scroll that reads Honours', '<a class="more" href="/design/school-crest-maker/">Design your crest free</a>')
    + text('What we do for schools', `<ul><li>Blazer, jersey and tracksuit badges</li><li>Matric jackets and hoodies with a crest, class name and learner names</li><li>First-team and tour kit, caps and kit bags</li><li>Staff golf shirts, jackets and name embroidery</li><li>Gifts for guests, coaches and prize-giving</li></ul>`)
    + clothes('school', 'Clothing for schools', ['Varsity or matric jacket', 'Classic cotton-blend golf shirt', 'Pullover hoodie', 'Zip-up hoodie', 'Fleece jacket or body warmer', 'Sports or overnight bag'])
    + text('Planning a matric jacket', `<ol><li>Get the school’s rules on colours, wording and use of the crest.</li><li>Agree on one design. Two small committees are slower than one.</li><li>Collect names and sizes on one typed list.</li><li>Send us the artwork, the list and your date for a quote.</li><li>Check the spelling one last time before we stitch.</li></ol><p>Our <a href="/journal/matric-jackets-2027/">matric jacket guide for 2027</a> has ideas for layouts and a month-by-month plan.</p>`)
    + duo(['matric-jacket', 'The back of a wine and cream matric jacket with Matric 2027 in raised cream letters and the school crest on the sleeve', 'One design on every jacket: the year on the back, the crest on the sleeve.'], ['patch-studio', 'A school crest patch with a raised gold border and a scroll that reads Honours', 'The crest, sewn as a patch with a raised satin border.'])
    + `<section class="wrap wide-pic" style="padding-block:2rem">${pic('school-blazer-macro', 'A close view of an embroidered school crest on navy cloth, with the scroll that reads Honours in sharp focus', { sizes: '92vw' })}</section>`
    + text('Crests with fine detail', `<p>School crests are full of small things: mottos, books, animals, ribbons. At 7 cm wide, some of that detail has to be simplified to stay clear. We will show you which parts we would thicken or leave out, so the school can approve it.</p>`) + faq(schoolQs) + end,
  close: { title: 'Planning for 2027?', text: 'Send us your crest or design, the number of learners and the date you have in mind.' },
}, {
  path: '/hospitality/', title: 'Embroidered Towels & Gowns for Lodges | Gauteng',
  desc: 'Towels, gowns, linen, aprons and staff uniforms embroidered for game lodges, hotels, guest houses and restaurants across Gauteng.',
  trail: [['Hospitality', '/hospitality/']], schema: [faqSchema(hospQs)],
  body: head('Embroidery for lodges, hotels and guest houses', 'Your guests touch your towels, gowns and napkins before they read your website again. We make sure your name on them looks right.', 'suite', 'A lodge suite with a thatched roof, a canopy bed and a deep sofa', '<a class="more" href="/design/studio/?start=Monogram">Design a towel monogram free</a>')
    + text('In the room', `<ul><li>Bath, hand and pool towels with a logo near the hem</li><li>Waffle and towelling gowns</li><li>Cushion covers, throws and laundry bags</li></ul><p>White thread on a white towel is the quiet option. A single brand colour makes it easier to tell your towels apart at the laundry.</p>`)
    + clothes('hospitality', 'For your rooms and your team', ['Bath, hand and gym towels', 'Gowns', 'Napkins and table linen', 'Chef jacket', 'Bib apron', 'Bush shirt'])
    + text('Where the name goes', `<p>Roll or fold the towel the way your team does, then choose the spot. A name that shows when the towel is rolled on the edge of a bath does more than one hidden in the fold.</p>`)
    + `<section class="wrap wide-pic" style="padding-block:2rem">${pic('lodge-towel', 'A folded white towel with a thorn tree and setting sun badge embroidered above the border', { sizes: '92vw' })}</section>`
    + text('On your team', `<p>Bush shirts and fleeces for guides, golf shirts for reception, chef jackets and aprons for the kitchen. One logo size across all of them makes a mixed uniform look like one set.</p><p>Hospitality staff usually need three to five sets each to keep up with shifts and washing. Browse <a href="/corporate-clothing/#hospitality-and-kitchen">hospitality and kitchen wear</a>.</p>`)
    + duo(['lodge-gown', 'A white waffle gown on a wooden hanger with a thorn tree and setting sun embroidered on the chest', 'A small mark in two colours reads well on waffle and stays put through a lodge laundry.'], ['apron-bakery', 'A charcoal canvas apron on a brass hook with a wheat ear and the word Bakery in cream thread', 'Kitchen aprons take a centred logo, sized so it shows above the counter.'])
    + text('In the gift shop', `<p>Caps, bags, cushions and towels with your logo or a local animal sell for longer than a printed souvenir lasts. We already work with gift shops and can quote for small and large quantities.</p>`) + faq(hospQs) + end,
}, {
  path: '/security-and-uniformed-services/', title: 'Security Company Badges & Uniform Embroidery | Pretoria',
  desc: 'Embroidered badges, name tapes, caps and jackets for security companies, police stations and air force squadrons in Pretoria and Johannesburg.',
  trail: [['Security', '/security-and-uniformed-services/']], schema: [faqSchema(secQs)],
  body: head('Embroidery for security and uniformed services', 'Badges, name tapes, caps and jackets that make your people easy to recognise, for security companies, police stations and air force squadrons.', 'sec-hero', 'A navy security shirt on a hanger with a Koppie Guard shield on the chest and shoulder, and a K. Nkosi name tape above the right pocket', '<a class="more" href="/design/patch-maker/">Design a badge free</a>')
    + text('Security companies', `<ul><li>Shoulder flashes and chest badges in your company colours</li><li>Name tapes and officer numbers</li><li>Caps and beanies for day and night shifts</li><li>Jackets, parkas and fleeces with reflective trim</li><li>Shirts for armed response, control room and office staff</li></ul><p>A badge that is sewn well is hard to copy cheaply, which helps the public tell your officers from anyone else in a dark jacket.</p>`)
    + clothes('site', 'Clothing for security teams', ['Security and combat wear', 'High-visibility vest or jacket', 'Padded jacket', 'Fleece jacket or body warmer', 'Baseball cap', 'Beanie'])
    + text('Police and air force', `<p>We stitch for police stations, air force squadrons and units: unit and squadron patches, reunion and remembrance badges, caps and jackets, and kit for sports days, golf days and fun runs.</p><p>For anything that carries an official crest, bring the approved artwork and a letter of permission from the office that owns it.</p>`)
    + duo(['patch-shield', 'A Koppie Guard shoulder flash with a raised gold edge on a navy sleeve, and a K. Nkosi name tape below it', 'A merrowed edge and a firm backing keep a badge flat and sharp through years of outdoor wear.'], ['cap-crest', 'A navy cap with a hexagon badge in green, orange and cream embroidered on the front', 'Caps take a smaller version of the badge, sized so that it reads from across a street.'])
    + text('Badges that last outdoors', `<p>Uniforms work in sun, rain and wind. We use colourfast polyester thread, a twill backing and a merrowed or satin edge, so badges keep their colour and do not fray. Choose sew-on for daily wear, or hook-and-loop to move a badge between garments.</p><p>Tell us who may order on your behalf. We keep your file and stitch your badge only for orders that come from those people.</p>`)
    + faq(secQs) + end,
}, {
  path: '/other-sectors/', title: 'Embroidery for Mines, Farms, Churches & Events | Rozelle',
  desc: 'Logo embroidery for mining and construction, fire and rescue, farms and wineries, churches, the motor trade, salons, events, government and NGOs in Gauteng.',
  trail: [['Other sectors', '/other-sectors/']], schema: [faqSchema(otherQs)],
  body: head('Embroidery for every kind of team', 'If people wear it, carry it or hand it over, we can put your name on it. These are some of the other groups we sew for.', 'patch-wall', 'A wall of embroidered patches in many colours', '<a class="more" href="/design/">Design a logo free</a>')
    + `<section class="wrap band"><h2 class="visually-hidden">Who we sew for</h2><ul class="sector-list">${OTHER.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ul></section>`
    + text('One logo, many garments', `<p>Most teams wear a mix: golf shirts in the office, overalls on site, a fleece in winter and a cap all year. We set one logo size for each garment, so that the whole set looks planned.</p><p>See the <a href="/corporate-clothing/">clothing we supply</a>, or <a href="/quote/">ask for a quote</a> with your logo and a rough list.</p>`)
    + faq(otherQs) + end,
}, {
  path: '/clubs-and-teams/', title: 'Club Badges, Team Kit & Caps Embroidered | Rozelle',
  desc: 'Embroidered badges, patches, caps and kit for sports, riding, cycling, biker and social clubs in Pretoria and Johannesburg. Small quantities welcome.',
  trail: [['Clubs and teams', '/clubs-and-teams/']], schema: [faqSchema(clubQs)],
  body: head('Embroidery for clubs and teams', 'Badges people earn, caps they keep and kit that makes ten strangers look like a team.', 'club-tour', 'The back of a charcoal hoodie with a trail club badge and the words Tour 2027 embroidered in cream', '<a class="more" href="/design/patch-maker/">Design your club badge free</a>')
    + text('What clubs order', `<ul><li><a href="/services/badges-and-patches/">Sew-on badges and patches</a> for jackets, bags and blazers</li><li><a href="/services/cap-embroidery/">Caps and beanies</a> with the club mark on the front and a name at the back</li><li>Golf shirts, tracksuits and quarter-zips for players, coaches and committees</li><li>Large back patches for riding and biker clubs</li><li>Towels, bags and gifts for golf days, tours and prize-giving</li></ul>`)
    + clothes('sport', 'Clothing for clubs and teams', ['Moisture-wicking golf shirt', 'Baseball cap', 'Pullover hoodie', 'Softshell jacket', 'Sports or overnight bag', 'Golf towel'])
    + duo(['club-jacket', 'A brown waxed jacket with the Trail Club hexagon patch sewn on the chest', 'A patch has its own border, so it can move from an old jacket to a new one.'], ['cap-crest', 'Navy cap with the Trail Club hexagon badge stitched on the front', 'The club badge stitched straight onto the cap, every colour kept, at about 6 cm across.'])
    + text('New members, same badge', `<p>Clubs grow by one or two people at a time. Tell us when you re-order that we have stitched your badge before, and give the same size and thread colours. We take small quantities, so you do not need to wait for twenty new members.</p>`)
    + text('No badge yet?', `<p>We can <a href="/design/">draw one for you</a>. Tell us the name, the year you started and the thing that makes your club different. Three or four colours are enough.</p><p>If your badge belongs to a national body or a sponsor, ask them for permission and for the correct artwork first.</p>`) + faq(clubQs) + end,
  close: { title: 'Kit your club out', text: 'Send the badge, the items and how many people you have. We will quote for exactly that.' },
}, {
  path: '/embroidery-pretoria/', title: 'Embroidery in Pretoria: Shirts, Caps & Badges | Rozelle',
  desc: 'Looking for embroidery in Pretoria? Rozelle stitches logos, caps, badges and towels in Centurion, with delivery by arrangement across Pretoria.',
  trail: [['Embroidery in Pretoria', '/embroidery-pretoria/']], schema: [area('Embroidery in Pretoria', '/embroidery-pretoria/', ['Pretoria', 'Pretoria East', 'Centurion', 'Montana', 'Pretoria North']), faqSchema(ptaQs)],
  body: head('Embroidery in Pretoria', 'We are in Centurion, at the southern edge of the city. That keeps us within reach of the east, the CBD, the north and the estates in between.', 'needles', 'The needle bar of a 15-needle embroidery machine, threaded in wine red, cream, green, navy, gold, pale blue and orange', '<a class="more" href="/design/">Design a logo free</a>')
    + text('Who we stitch for in the capital', `<p>Schools, clubs, guest houses, practices and family businesses often need ten or twenty of something, not a thousand. Small quantities are welcome here.</p><ul><li><a href="/schools/">Schools and matric groups</a> that need crests, names and jackets</li><li>Riding clubs and sports clubs that need <a href="/services/badges-and-patches/">badges and patches</a></li><li>Practices, agencies and offices that need <a href="/corporate-clothing/#golf-shirts">golf shirts</a> for staff</li><li><a href="/hospitality/">Guest houses</a> that want their name on towels and gowns</li></ul>`)
    + text('Areas we deliver to', `<p>We can arrange delivery in advance to Centurion, Pretoria East, Hatfield, Brooklyn, the CBD, Pretoria North, Montana and the surrounding areas, at additional cost.</p>`)
    + text('What to have ready', `<p>The item, the quantity, the logo width and the date. Email the artwork to <a href="mailto:info@rozelleembroidery.co.za">info@rozelleembroidery.co.za</a> or use the <a href="/quote/">quote form</a>. If you are not sure about the size, 8 to 10 cm wide is normal for a pocket logo.</p>`) + faq(ptaQs) + end,
}, {
  path: '/embroidery-johannesburg/', title: 'Embroidery Johannesburg & Midrand: Corporate Wear | Rozelle',
  desc: 'Corporate logo embroidery for Johannesburg, Sandton and Midrand. Golf shirts, caps and workwear, quoted by email and delivered by arrangement.',
  trail: [['Embroidery in Johannesburg', '/embroidery-johannesburg/']], schema: [area('Embroidery in Johannesburg', '/embroidery-johannesburg/', ['Johannesburg', 'Sandton', 'Midrand', 'Randburg', 'Johannesburg South']), faqSchema(jhbQs)],
  body: head('Embroidery for Johannesburg companies', 'Brief us by email, approve the quote from your desk and have the order delivered. Our machines are up the N1 in Centurion.', 'team-stack', 'Folded golf shirts stacked in navy, stone, white and charcoal, the top one with a blue and white logo on the chest', '<a class="more" href="/design/">Design a logo free</a>')
    + text('Made for corporate orders', `<p>A corporate order has three jobs: match the brand guide, arrive before the event, and come with a quote that finance can read.</p><ul><li>Send your brand guide or Pantone references and we will match to the closest thread.</li><li>Give us the event date first. We will tell you early if it is too tight.</li><li>Ask for garments, digitising, embroidery and delivery as separate lines.</li></ul>`)
    + text('What companies order', `<ul><li><a href="/corporate-clothing/#golf-shirts">Golf shirts</a>, quarter-zips and softshell jackets for sales teams and conferences</li><li><a href="/services/cap-embroidery/">Caps</a> for golf days and launches</li><li><a href="/corporate-clothing/#workwear">Workwear</a> for sites and warehouses in the south and east</li><li>Laptop bags, cooler bags and towels for year-end gifts</li></ul>`)
    + clothes('office', 'Clothing for companies', ['Classic cotton-blend golf shirt', 'Formal long-sleeve shirt', 'Quarter-zip sweatshirt', 'Softshell jacket', 'Baseball cap', 'Laptop bag or backpack'])
    + duo(['cap-raised', 'A navy cap with a four-part logo in white and pale blue stitched on the front', 'A golf-day cap with the same logo as the shirts, sized to the front panel.'], ['workwear-back', 'The back of an orange work jacket with a navy hard-hat logo and the words Site Team above a reflective band', 'Site jackets take a large logo across the back, clear of the reflective tape.'])
    + text('Delivery', `<p>We arrange delivery in advance to Midrand, Sandton, Randburg, Johannesburg South and the surrounding areas, at additional cost. If your order goes to several branches, tell us before we quote.</p>`) + faq(jhbQs) + end,
}];
