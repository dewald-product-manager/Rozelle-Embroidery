import { pic, text, duo, table, faq, faqSchema, SITE, business } from '../lib.mjs';
import { ico } from '../icons.mjs';

const svc = (name, path, desc) => ({ '@type': 'Service', name, url: SITE + path, description: desc, provider: { '@id': business['@id'] }, areaServed: ['Centurion', 'Pretoria', 'Johannesburg'] });

/* Every service, in the order of the services page: name, address, one line, its place in the picture grid, picture. */
const all = [
  ['Logo embroidery', '/services/logo-embroidery/', 'Company logos on shirts, jackets, workwear, aprons and bags.', 'a', ['svc-logo', 'An embroidery machine stitching a logo on a navy golf shirt']],
  ['Cap embroidery', '/services/cap-embroidery/', 'Baseball caps, truckers, snapbacks, beanies and hats.', 'b', ['svc-caps', 'A cap on a cap frame with a badge half sewn']],
  ['Badges and patches', '/services/badges-and-patches/', 'Shields, circles and shapes for clubs, schools and teams.', 'c', ['svc-patches', 'Five embroidered patches for a school, a lodge and a club']],
  ['Fashion embroidery', '/fashion-embroidery/', 'Sweatshirts, jackets and short runs for clothing brands.', 'd', ['svc-fashion', 'A cream sweatshirt with a wine-red swallow on the chest']],
  ['Graphic design', '/design/', 'New logos and logo refreshes, plus cards, menus and signs.', 'a', ['split-club', 'A club badge as flat artwork and as a stitched patch']],
  ['Logo digitising', '/services/logo-digitising/', 'Your finished logo turned into stitches. Part of every order.', 'b', ['needle', 'A machine needle stitching a pale blue and white logo on navy piqué']],
  ['Towels and gifts', '/services/personalised-towels-and-gifts/', 'Names and motifs on towels, gowns and cushions.', 'c', ['svc-towels', 'A white towel with initials inside a stitched wreath']],
  ['Corporate clothing', '/corporate-clothing/', 'Garments supplied, branded and ready for your team.', 'd', ['svc-corporate', 'Three golf shirts stacked, each with the same logo']],
];
// One service as a row: picture, name, one line and a chevron. A grid of pictures on a large screen (see .pics), a list on a phone.
const row = ([t, u, d, c, [img, alt]], cls = '', sizes = '4.5rem') => `<a class="${cls ? cls + ' ' : ''}svc" href="${u}">${pic(img, alt, { sizes })}<div class="svc-t"><h3>${t}</h3><p>${d}</p></div>${ico('chevron-right', 'chev')}</a>`;

/* The top of a service page answers "can they do this?" with three or four facts taken from the page itself,
   then lists what the page covers so a visitor can jump to the part they came for. */
const glance = (facts) => facts.length ? `<section class="wrap glance" aria-labelledby="glance-h"><h2 id="glance-h" class="visually-hidden">At a glance</h2><dl>${facts.map(([i, k, v]) => `<div><dt>${ico(i)}${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section>` : '';
const contents = (html) => [...html.matchAll(/<section[^>]*\sid="([^"]+)"[^>]*>\s*<h2>(.*?)<\/h2>/g)].map(([, id, h]) => [id, h.replace(/<[^>]+>/g, '')]);
const jump = (list) => list.length > 2 ? `<nav class="wrap jump" aria-labelledby="jump-h"><p id="jump-h">On this page</p><ul>${list.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ul></nav>` : '';
const related = (paths) => paths.length ? `<section class="wrap related" aria-labelledby="rel-h"><h2 id="rel-h">Related services</h2><div class="svc-list">${paths.map((u) => row(all.find((s) => s[1] === u))).join('')}</div></section>` : '';

export function page({ slug, title, desc, name, h1, lead, img, alt, body, qs, root, close, facts = [], near = [], more = ['/logo-preview/', 'See your logo in thread'] }) {
  const path = root || `/services/${slug}/`;
  const main = body + faq(qs);
  return {
    path, title, desc, close, trail: root ? [[name, path]] : [['Services', '/services/'], [name, path]], schema: [svc(name, path, desc), faqSchema(qs)],
    body: `<div class="wrap top"><div><h1>${h1}</h1><p class="lead">${lead}</p><div class="actions"><a class="btn" href="/quote/">Get a quote</a><a class="more" href="${more[0]}">${more[1]}</a></div></div>
    <div class="pic"><div class="swatch">${pic(img, alt, { lcp: true })}</div></div></div>${glance(facts)}${jump(contents(main))}${main}${related(near)}`,
  };
}

const logo = page({
  slug: 'logo-embroidery', name: 'Logo embroidery',
  facts: [['shirt', 'Stitched on', 'Shirts, jackets, workwear, caps, towels and bags'], ['ruler', 'Chest logo', 'Usually 8 to 10 cm wide'], ['package', 'Quantities', 'Small and large orders'], ['scan-line', 'Digitising', 'Once for each logo and size']],
  near: ['/corporate-clothing/', '/services/cap-embroidery/', '/services/logo-digitising/'],
  title: 'Logo Embroidery on Shirts & Workwear | Centurion, Pretoria',
  desc: 'Company logos embroidered on golf shirts, jackets, hoodies, aprons, bags and workwear. Small and large quantities, digitised in-house in Centurion.',
  h1: 'Logo embroidery on clothing and bags', img: 'golf-shirt', alt: 'A folded navy piqué golf shirt with a white and pale blue logo embroidered on the left chest',
  lead: 'A stitched logo has weight and texture, and it is sewn into the garment itself. We embroider small and large quantities on almost any kind of garment.',
  body: text('What we stitch onto', `<p>Golf shirts and formal shirts, T-shirts, hoodies and fleece, jackets and softshells, work trousers and overalls, aprons and chef jackets, caps, towels and bags.</p><p>You can choose garments from our <a href="/corporate-clothing/">clothing range</a>. If you already have an item in mind, send us a photo and we will tell you whether it will stitch well.</p>`)
    + text('Where the logo goes', `<div class="scroll"><table><caption>Common positions and the widths people usually ask for</caption><thead><tr><th scope="col">Position</th><th scope="col">Usual width</th><th scope="col">Good for</th></tr></thead><tbody>
<tr><td>Left chest</td><td>8 to 10 cm</td><td>Golf shirts, jackets, formal shirts</td></tr><tr><td>Sleeve</td><td>5 to 8 cm</td><td>A second logo, a sponsor, a flag</td></tr><tr><td>Back, below the collar</td><td>6 to 10 cm</td><td>A web address or a short name</td></tr><tr><td>Full back</td><td>20 to 28 cm</td><td>Jackets and workwear seen from a distance</td></tr><tr><td>Bag panel</td><td>8 to 20 cm</td><td>Totes, cooler bags, laptop bags</td></tr></tbody></table></div><p>Our <a href="/journal/logo-placement-size-guide/">placement guide</a> covers each one in more detail.</p>`)
    + text('What sets the price', `<p>Embroidery is priced by the job. These are the things that move it:</p><ul><li>The stitch count, which grows with the size of the logo and how solid it is</li><li>The number of garments and the number of positions on each one</li><li>Digitising: turning your finished logo into a stitch file, done once for each logo and size</li><li>The garment you choose</li></ul><p>Send us those details and you will get a quote for your job. <a href="/journal/embroidery-cost-south-africa/">What embroidery costs in South Africa</a> explains how to read one.</p>`),
  qs: [['Do you take small orders?', 'Yes. We embroider small and large quantities. Digitising is done once per logo, so the cost per item usually drops as the quantity goes up.'],
    ['Can you embroider clothes I already have?', 'Send us a photo of the item and its fabric label. We will tell you whether it can be hooped and stitched cleanly before you commit.'],
    ['How long does an order take?', 'It depends on the quantity, the stitch count and garment stock. Give us your date when you ask for a quote and we will tell you whether we can meet it.'],
    ['Which fabrics are difficult?', 'Very thin, very stretchy and some waterproof fabrics need more care, because every stitch makes a hole. Tell us the fabric and we will advise on size and density.']],
});

const cap = page({
  slug: 'cap-embroidery', name: 'Cap embroidery',
  facts: [['layers', 'Styles', 'Baseball, trucker, rope, snapback, beanie and bucket'], ['ruler', 'Front logo', 'Up to 12.5 cm wide and 5.5 cm high'], ['sparkles', 'Finish', 'Flat, raised or a patch'], ['package', 'Caps', 'Supplied from South African ranges']],
  near: ['/services/badges-and-patches/', '/services/logo-embroidery/', '/corporate-clothing/'],
  title: 'Embroidered Caps with Your Logo | Pretoria & Joburg', more: ['/design/cap-logo-maker/', 'Design a cap logo free'],
  desc: 'Custom caps with your logo embroidered on the front, side or back. Baseball caps, truckers, beanies and bucket hats for teams, events and brands.',
  h1: 'Custom caps with your logo', img: 'cap-crest', alt: 'A navy cap with a Trail Club hexagon badge embroidered on the front: green mountains, an orange sun and cream lettering',
  lead: 'A cap puts your logo at eye level. We embroider caps, beanies and hats for staff, clubs, golf days and brands.',
  body: text('Choose a shape', `<ul><li><strong>Baseball cap.</strong> Five or six panels, with a structured or soft front. A safe choice for most logos.</li><li><strong>Trucker cap.</strong> Foam or twill front with a mesh back. Cool in summer and good for a bold mark.</li><li><strong>Rope cap.</strong> A cord across the peak, borrowed from golf. Suits golf days, guest houses and gift shops.</li><li><strong>Snapback.</strong> A flat peak and a high front panel, with room for a taller logo.</li><li><strong>Beanie.</strong> Stitched on the fold or on the body. Best with a simple logo.</li><li><strong>Bucket and wide-brim hats.</strong> More sun cover for golf days, farms and site work.</li></ul>`)
    + duo(['cap-trucker', 'A stone trucker cap with a navy mesh back and a Site Team hard-hat logo stitched in navy and orange', 'Trucker. A smooth front panel with no seam down the middle, so text can run right across.'], ['cap-flat', 'A white flat-peak snapback with a square mark of four navy and pale blue quarters stitched either side of the centre seam', 'Snapback. A high front with a seam in the middle, so keep small letters off the centre line.'])
    + text('Make one people will wear', `<p>In a 2026 survey of 1,000 American hat wearers, the reasons branded caps stay in a drawer were a poor fit, a cheap look, too much text and a logo that is too big. Most people preferred a small or medium logo.</p><p>So put one thing on the front. Use the symbol alone, or a short word. The website and the phone number can stay off.</p>`)
    + duo(['cap-script', 'A dark green cap with the word Irene in thick white script', 'One short word in thick script, in a thread that stands clear of the cap.'], ['cap-puff-studio', 'A black cap with the letters ROZ raised in cream puff embroidery', 'Raised block capitals. The letters are wide enough to hold their shape over foam.'])
    + text('Flat, raised or a patch', `<ul><li><strong>Flat stitching</strong> holds the most shapes and colours and suits almost every cap.</li><li><strong>Raised stitching</strong> is sewn over foam, so it needs bold shapes. Strokes should be at least 3 mm wide, and 5 to 10 mm is better. Thin script and small serifs do not work. Ask us whether your logo is a candidate.</li><li><strong>A patch</strong> is stitched flat first and then attached, so it can carry smaller detail than a curved cap front. See <a href="/services/badges-and-patches/">badges and patches</a>.</li><li><strong>Tone on tone</strong>, such as navy on navy, is the quiet option for staff who wear the cap away from work.</li></ul>`)
    + text('What fits on each cap', table('Largest practical logo by position', ['Position', 'Width', 'Height'], [['Structured front panel', '10 to 12.5 cm', 'Up to 5.5 cm'], ['Trucker front', 'Up to 12.5 cm', 'Up to 5 cm'], ['Soft, unstructured front', '9 to 10 cm', '4.5 to 5 cm'], ['Side', '5 to 6 cm', '2.5 to 3 cm'], ['Back, above the opening', '5.5 to 7.5 cm', '2 to 2.5 cm']]) + `<p>Many caps have a seam down the middle of the front. Avoid small text that crosses it. If your logo is tall, use only the symbol on the front and put the name on the back or the side.</p>`)
    + `<section class="wrap wide-pic" style="padding-block:2rem">${pic('cap-machine', 'A blue cap being embroidered on a multi-needle machine', { sizes: '92vw' })}</section>`,
  qs: [['Can you embroider the side or back of a cap?', 'Yes, in most cases. The side suits a small symbol or a flag and the back suits a short name. Each extra position adds to the price.'],
    ['Do you supply the caps?', 'Yes, we supply caps from South African headwear ranges. Tell us the style and colour you like and we will check what is available.'],
    ['Is there a minimum for caps?', 'We take small and large quantities. Tell us how many you need and we will quote for that number.']],
});

const digit = page({
  slug: 'logo-digitising', name: 'Logo digitising',
  facts: [['file-text', 'Send us', 'A JPG, WMF or BMP at about 300 dpi'], ['ruler', 'Usual width', '10 cm, or 8 to 10 cm on a pocket'], ['scan-line', 'Cost', 'Once-off for a logo at one size'], ['map-pin', 'Where', 'Done in-house in Centurion']],
  near: ['/services/logo-embroidery/', '/design/', '/services/badges-and-patches/'],
  title: 'Embroidery Digitising Service South Africa | Rozelle',
  desc: 'In-house logo digitising for embroidery. We convert your JPG, BMP or WMF artwork into a stitch file planned for your fabric and size.',
  h1: 'Logo digitising, done in-house', img: 'digitising-screen', alt: 'A trail club badge shown as stitch paths on a computer screen, with the stitched patch lying on the desk beside it',
  lead: 'An embroidery machine cannot read a picture. Someone has to decide where every stitch goes, and at Rozelle we do that ourselves.',
  body: text('What digitising means', `<p>We redraw your logo as stitches with embroidery software. For each shape we choose the type of stitch, its direction, how dense it is and what order it sews in. It is an art form that takes training and practice.</p><p>It matters because fabric moves. A good stitch file allows for the pull of the thread, so circles stay round and letters stay open.</p>`)
    + text('Digitising is not design', `<p>Digitising does not change how your logo looks. It takes finished artwork and works out the stitches, so that the machine can sew it. Every embroidered logo goes through it, whether you drew it, a designer drew it or we did.</p><p>Design is a different job: a new logo, or an update or refresh of the logo you have. If your logo needs that first, see our <a href="/design/">design services</a>. Our design partner Krafted draws it, and then we digitise it.</p>`)
    + text('What to send us', `<ul><li>A good quality .jpg, .wmf or .bmp, at about 300 dpi</li><li>The width you want. We recommend 10 cm for most designs, and a pocket logo is normally 8 to 10 cm</li><li>What it will be stitched on, such as a golf shirt, cap or towel</li><li>Your brand colours, if you have them</li></ul><p>If you have an original drawing from a designer, send that as well. The cleaner the artwork, the better the stitches.</p>`)
    + text('One logo, more than one file', `<p>A logo planned for a golf shirt will not always work on a cap or a towel. A towel has loops that swallow thin lines, and a cap has a curve and a seam. Tell us everywhere you plan to use the logo so we can plan for it from the start.</p><p>No logo yet, or only an old badge? Look at our <a href="/services/logo-and-patch-design/">logo and patch design</a> service.</p>`),
  qs: [['Do I pay for digitising each time?', 'Digitising is normally a once-off cost for a logo at a given size. A new size, a different fabric or a change to the artwork can need new work. We will show it in your quote.'],
    ['My logo is only on a business card. Can you use that?', 'Often, yes. Scan or photograph it as large and as sharp as you can and email it to us. We will tell you if we need something better.'],
    ['Can you stitch a photograph or a gradient?', 'Thread is solid colour, so photographs and fades need to be simplified into flat shapes. We can advise on what will still be recognisable.']],
});

const badges = page({
  slug: 'badges-and-patches', name: 'Badges and patches',
  facts: [['ruler', 'Usual size', '7.5 to 10 cm on a chest or sleeve'], ['layers', 'Backings', 'Sew-on, iron-on, hook and loop, or peel and stick'], ['shield', 'Shapes', 'Circles, shields, rectangles or your outline'], ['package', 'Quantities', 'Small and large orders']],
  near: ['/services/cap-embroidery/', '/design/', '/fashion-embroidery/'],
  title: 'Custom Patches & Embroidered Badges South Africa | Rozelle',
  desc: 'Custom patches and badges for jackets, caps, uniforms, clubs and brands. Choose the shape, size, border and backing. Small and large quantities.',
  h1: 'Custom patches and badges', img: 'patch-studio', alt: 'A school crest patch with a raised gold satin border, a book, a star and a scroll that reads Honours',
  lead: 'A patch is stitched once and can go on almost anything: a jacket, a cap, a school bag, a work shirt. We make them for clubs, schools, teams and brands, in small and large quantities.',
  more: ['/design/patch-maker/', 'Design a patch free'],
  body: text('What people put them on', `<ul><li><strong>Jackets.</strong> Riding club backs, tour jackets and denim that tells you where its owner has been</li><li><strong>Caps.</strong> One patch on the front looks considered and holds small detail well</li><li><strong>Work shirts.</strong> A name on one side and the company on the other, easy to replace when staff change</li><li><strong>Uniforms.</strong> Shields, rank and department badges for <a href="/security-and-uniformed-services/">security and response teams</a></li><li><strong>Blazers and kit bags.</strong> School crests, colours and team badges</li><li><strong>Merchandise.</strong> A small thing a brand, a band or a market stall can sell on its own</li></ul>`)
    + duo(['club-patch', 'A hexagonal Trail Club patch with a thick overlocked edge, half sewn onto brown waxed cotton, with a threaded needle beside it', 'A thick border wrapped right round the edge frames the badge and stops it fraying.'], ['patch-shield', 'A Koppie Guard shoulder flash with a raised gold edge on a navy sleeve, and a matching K. Nkosi name tape', 'A shoulder flash and a name tape for a uniform. One strong shape reads from across a room.'])
    + text('Pick a size', table('Common sizes, measured across the widest side', ['Where it goes', 'Usual size', 'Notes'], [['Cap front', '5 to 7.5 cm wide', 'Keep it under 5.5 cm high'], ['Chest or sleeve', '7.5 to 10 cm', 'The classic badge size'], ['Name strip', '10 to 12.5 cm by 2.5 cm', 'One line of capitals'], ['Back of a jacket', '20 to 30 cm', 'Measure the flat panel between the seams first']]) + `<p>Capital letters need to be about 5 mm high, and lines and gaps about 1 mm. If a long club name has to fit, make the patch larger before you make the letters smaller.</p>`)
    + text('Shape and edge', `<p>Circles, shields and rectangles are the simplest. We can also follow the outline of your logo. Avoid thin points and deep notches, because they are the first places to fray or lift.</p><p>A thick stitched border frames the design and protects the edge. Tell us the garment colour so the border either matches it or stands out on purpose.</p>`)
    + text('Choose how it goes on', table('Backings to ask for', ['Backing', 'Good for', 'Keep in mind'], [['Sew-on', 'Everything, above all workwear and leather', 'The safest choice and the one that lasts'], ['Iron-on', 'Cotton, denim and twill', 'Needs an iron or press at about 160 °C. Not for leather, nylon, silk, wool, fleece or waterproof jackets'], ['Hook and loop', 'Uniforms and bags where badges change', 'The garment needs the matching panel sewn on'], ['Peel and stick', 'An event or a photo shoot', 'For short use only. It will not survive washing']]) + `<p>For anything that is washed every week, stitch around the edge even if the patch has been ironed on. Wash it inside out. Tell us which backing you want and we will confirm it in your quote.</p>`)
    + text('Other kinds of patch', `<p>We embroider. Fluffy chenille letters, woven labels and moulded PVC badges are made on different machines. If your design would suit one of those better, we will say so, and you can ask us whether we can source it.</p><p>New to this? Read <a href="/journal/where-to-put-patches-on-a-jacket/">where to put patches on a jacket</a>.</p>`)
    + text('Before you order', `<p>If the badge carries a school crest, a club emblem, a team or a brand that belongs to someone else, we need to see written permission to use it.</p><p>Then tell us what the patch goes onto, the size, the quantity and the date you need it.</p>`),
  qs: [['How many patches do I need to order?', 'We take small and large quantities. Planning the stitches is done once, so the price of each patch drops as the number goes up. Tell us how many you need and we will quote for that.'],
    ['Is a patch better than stitching onto the garment?', 'A patch can be moved, replaced or added to clothing that is hard to hoop, and it does not mark the garment if you change your mind. Direct embroidery sits flatter and costs less handling when all the garments are new.'],
    ['Can you copy an old badge?', 'If it is yours to copy, usually. Send a clear, straight photo with a ruler in the picture, and we will redraw it for stitching.'],
    ['Can you sew the patches on for me?', 'Ask when you request the quote, and tell us how many garments there are and what they are made of. Lined jackets and leather need more time.'],
    ['Can every patch have a different name?', 'Yes. Send one typed list with each name exactly as it must appear. Names are priced separately from the design they all share.']],
});

const design = page({
  slug: 'logo-and-patch-design', name: 'Logo and patch design',
  facts: [['pen-tool', 'We draw', 'Logos, crests, cap designs and patches'], ['eye', 'You see', 'A drawing at real size before anything is sewn'], ['file-text', 'Price', 'Agreed before any work starts'], ['message-circle', 'Start with', 'A sketch, a photo or two sentences']],
  near: ['/services/badges-and-patches/', '/services/logo-digitising/', '/services/cap-embroidery/'],
  title: 'Logo and Patch Design for Embroidery | Rozelle',
  desc: 'Have a logo, crest, cap design or patch drawn for embroidery. From sketch to stitched sample, with the size, colours and files agreed in writing.',
  h1: 'Logo and patch design, drawn for thread', img: 'split-site', alt: 'A hard hat above the words Site Team, shown as flat artwork and as stitching on orange fabric',
  lead: 'Many logos are drawn for a screen and fall apart at 8 cm in thread. We design the other way round, starting with the jacket, the cap or the patch it has to live on.',
  more: ['/services/badges-and-patches/', 'See patch sizes and backings'],
  body: text('What we can design', `<ul><li>A first logo for a small business, a guest house or a market stall</li><li>Club, team and tour patches, including large back patches</li><li>Cap designs that fit the height of the front panel</li><li>Matric and house crests, once the school agrees</li><li>A refresh of a logo you already have, or a simpler version for small or curved places</li><li>Hand drawings, initials and dates turned into stitching</li></ul>`)
    + `<section class="wrap" id="from-idea-to-finished-patch" style="padding-block:clamp(2rem,4vw,3.5rem)"><h2>From idea to finished patch</h2><ol class="steps">
<li><h3>Tell us about it</h3><p>What it is for, where it goes, how big, how many, and when you need it. Add pictures of things you like.</p></li>
<li><h3>See a drawing</h3><p>Solid colours and strong lines, shown at real size. You tell us what to change.</p></li>
<li><h3>Approve the stitches</h3><p>We digitise the approved drawing, which turns it into stitches. You check the size, thread colours and border before the full order is sewn.</p></li>
<li><h3>Get it made</h3><p>We stitch your caps, clothing or patches, and agree on the artwork files you will keep.</p></li></ol></section>`
    + duo(['design-proof', 'A printed proof of a thorn tree badge with four thread colour chips and an 80 mm size line, beside the same badge stitched as a test on calico', 'You approve the drawing at real size, with its thread colours, before anything is sewn.'], ['chore-jacket', 'Person in a dark green work jacket with the words Surf and Coffee stitched on the chest', 'Two short words in the same thread, one on each side of the chest.'])
    + text('What makes a design stitch well', `<ul><li><strong>Few colours.</strong> Three or four solid colours look stronger than ten</li><li><strong>One main shape.</strong> If you can recognise it from across the room, it will work on a cap</li><li><strong>Lines of 1 mm or more</strong>, with the same space between them</li><li><strong>Capitals of 5 mm or more.</strong> Leave out the slogan if it cannot fit at that size</li><li><strong>A border that belongs.</strong> On a patch, the edge is part of the drawing</li></ul>`)
    + text('What the quote should say', `<p>Ask for design and embroidery as separate lines, so you can see what each one costs. Digitising belongs with the embroidery: it is a production step, not part of the design. The quote should also say how many rounds of changes are included, whether a stitched sample is made first, and which files you get at the end.</p>`)
    + text('Who owns the design', `<p>In South Africa, paying for a logo does not always mean that you own the copyright. If you want to own it, ask for that in writing and have it signed. We would rather settle it before we start drawing.</p><p>We cannot copy or rework a brand, a team badge, a cartoon or a crest that belongs to someone else unless they have agreed in writing.</p>`),
  qs: [['What does a design cost?', 'It depends on how much drawing there is. A name in a good typeface is quick and a detailed crest is not. Send us the idea and we will price the design before any work starts.'],
    ['Can I use the logo on my website and signs too?', 'Tell us at the start if you want that. We can then agree on the files you need, such as a vector file for a sign writer and a PNG for your website.'],
    ['Will I get the stitch file?', 'A stitch file is planned for one size and one kind of fabric, and it is separate from the artwork. If you want a copy, ask for it in the quote.'],
    ['I only have a rough sketch. Is that enough?', 'Yes. A phone photo of a pencil drawing is a good place to start. Write the words out clearly so that we spell them correctly.']],
  close: { title: 'Tell us your idea', text: 'Send a sketch, a photo or two sentences. Add the size and the quantity, and we will tell you what is possible in thread.' },
});

const fashion = page({
  root: '/fashion-embroidery/', name: 'Fashion embroidery',
  facts: [['package', 'Quantities', 'Small runs welcome'], ['ruler', 'Chest mark', '5 to 7 cm on a sweatshirt'], ['layers', 'Full back', '20 to 28 cm on heavier garments'], ['shirt', 'Your garments', 'Welcome, once we have seen the label']],
  near: ['/services/badges-and-patches/', '/services/personalised-towels-and-gifts/', '/design/'],
  title: 'Fashion Embroidery for Clothing Brands | Pretoria',
  desc: 'Embroidery for clothing brands, couples and small runs: sweatshirts, hoodies, quarter-zips, caps and jackets, stitched in Centurion.',
  h1: 'Embroidery for clothes people choose to wear', img: 'fashion-label', alt: 'A folded black T-shirt with a small wine-red swallow embroidered on the chest',
  lead: 'A small line of thread makes a plain sweatshirt feel like yours. We stitch for clothing brands, artists, families and anyone with one good idea.',
  more: ['/services/logo-and-patch-design/', 'Have something designed'],
  body: text('For clothing brands', `<p>If you are starting a label or adding to one, embroidery is a way to make a blank garment yours without a thousand-piece order. Small quantities are welcome.</p><ul><li>Ask for one stitched piece first, so you can photograph it, wash it and change your mind</li><li>Planning the stitches is a once-off cost for each design and size, so a repeat run costs less to set up</li><li>You can bring your own garments. Send us a photo and the fabric label first</li><li>Give us your launch date before anything else</li></ul>`)
    + `<section class="wrap" id="ideas-that-work-well-in-thread" style="padding-block:clamp(2rem,4vw,3.5rem)"><h2>Ideas that work well in thread</h2><div class="pics">
<figure class="a">${pic('label-sweatshirt', 'A pale pink sweatshirt with a small wine-red swallow embroidered on the chest', { sizes: '(max-width: 40rem) 100vw, 58vw' })}<h3>The sweatshirt</h3><p>Heavy fleece holds a small mark well. Try 5 to 7 cm on the chest, in one colour that stands clear of the fabric.</p></figure>
<figure class="b">${pic('chore-jacket', 'A dark green chore jacket with Coffee and Surf chain-stitched in cream on each side of the chest', { sizes: '(max-width: 40rem) 100vw, 42vw' })}<h3>The work jacket</h3><p>Heavy cotton holds stitches well. Put a short word on one side and a name on the other.</p></figure>
<figure class="c">${pic('patched-jacket', 'A brown waxed jacket with a trail club badge, a lodge badge, a pine tree patch and a name tab', { sizes: '(max-width: 40rem) 100vw, 42vw' })}<h3>The patched jacket</h3><p>Start with three patches and leave room for the next one. <a href="/journal/where-to-put-patches-on-a-jacket/">Where to put them</a>.</p></figure>
<figure class="d">${pic('raised-bird', 'A small bird in flight embroidered in white thread on black fabric', { sizes: '(max-width: 40rem) 100vw, 58vw' })}<h3>The quiet chest mark</h3><p>One small shape, one colour, raised off a dark fabric. It is the easiest way to make a plain garment look like a label.</p></figure></div></section>`
    + text('Sets for two, or for the family', `<p>Matching sweatshirts do not have to say the same thing. Put initials on the chest and a date at the cuff, or use one drawing in a different thread colour for each person.</p><p>Children’s drawings, a line of handwriting and pet names also work, once we have thickened the lines. Detailed portraits of people and pets do not. Thread loses the small shading that makes a face look right, so we suggest a simple outline.</p>`)
    + `<section class="wrap wide-pic" style="padding-block:2rem">${pic('label-tonal', 'A wine-red sweatshirt with a swallow stitched in thread one shade lighter than the cloth', { sizes: '92vw' })}</section>`
    + text('Quiet details', `<ul><li>Thread one or two shades away from the fabric</li><li>A small mark on the chest, 4 to 6 cm wide</li><li>A second mark at the back of the neck or on the cuff</li><li>One bright colour on a plain garment, used once</li></ul>`)
    + text('How it feels inside', `<p>The back of embroidery is firmer than the fabric. On a thin T-shirt a large, solid design can feel stiff and pull the fabric. Choose an open design, a smaller size or a heavier garment, and ask for a soft cover on the inside if the wearer has sensitive skin.</p><p>Turn the garment inside out to wash it, keep the water cool and do not iron straight onto the thread.</p>`),
  qs: [['How few can I order?', 'We take small quantities. A single piece carries the whole cost of planning the stitches, so ask for a price on one and on ten and compare them.'],
    ['Can I bring my own hoodie or jacket?', 'Often, yes. Send a photo of the garment and its fabric label first, so we can check that it can be hooped and stitched cleanly.'],
    ['Can you match my brand colours?', 'We match to the closest thread. Send a Pantone reference or a fabric sample. Thread has a shine, so expect close rather than identical.'],
    ['Will you put another brand’s logo on my clothes?', 'No, not without written permission from the owner. We are happy to design something of your own.'],
    ['How big can the design be?', 'A full back of 20 to 28 cm is possible on heavier garments, but a solid design that size is slow to sew and stiff to wear. Open line work is lighter and costs less.']],
  close: { title: 'Planning a range or a gift?', text: 'Send the idea, the garment, the number of pieces and your date. We will tell you what will work and what it costs.' },
});

const gifts = page({
  slug: 'personalised-towels-and-gifts', name: 'Towels and gifts',
  facts: [['gift', 'We stitch', 'Towels, gowns, baby gifts, cushions and linen'], ['pen-tool', 'Lettering', 'Names, motifs or a logo'], ['message-circle', 'Languages', 'English, Afrikaans or any you write down'], ['package', 'Quantities', 'Small orders and long name lists']],
  near: ['/fashion-embroidery/', '/services/logo-embroidery/', '/corporate-clothing/'],
  title: 'Personalised Towels, Gowns & Baby Gifts | Centurion',
  desc: 'Towels, gowns, cushions and baby gifts embroidered with names, motifs or a logo. Made in Centurion for homes, gift shops and guest houses.',
  h1: 'Personalised towels, gowns and gifts', img: 'gift-gown', alt: 'A white waffle gown with the initials M.K. stitched in wine red, beside a cream gift box',
  lead: 'A name in thread turns a plain towel into a present. We stitch names, motifs and logos in English, Afrikaans or any language you can write down for us.',
  body: text('Made for small people', '<p>Burp cloths and baby towels are some of our favourite pieces. They can carry a name, or a line like “My spoeg doek” or “It’s a girl”.</p>')
    + text('What you can personalise', `<ul><li>Hand towels, bath towels and gym towels</li><li>Gowns for weddings, spas and guest rooms</li><li>Baby towels, burp cloths and blankets</li><li>Cushions, napkins and table linen</li><li>Aprons, bags and golf towels</li></ul>`)
    + duo(['baby-blanket', 'A cream baby blanket folded square, with the name Mia in rose script and a small green leaf in one corner', 'A name in soft script near a corner, kept small so it never scratches.'], ['gift-towels', 'Three white towels stacked on a wooden stool, the hand towel stitched with the name Naledi in wine-red script, beside a cream gift box', 'Choose a thread to match the room, the ribbon or the team.'])
    + `<section class="wrap wide-pic" style="padding-block:2rem">${pic('wedding-gown-set', 'Two folded white gowns, the front one stitched with the letters A and J inside a green wreath with a small heart', { sizes: '92vw' })}</section>`
    + text('Ordering for a shop or an event', `<p>We work with gift shops, conference co-ordinators and event managers. For a list of names, send it typed in a spreadsheet or an email and check the spelling before you send it. We stitch exactly what is on the list.</p>`),
  qs: [['Can I order one towel?', 'We take small quantities. Email us the name, the colour and the item, and we will quote for it.'],
    ['Will the stitching scratch?', 'The back of embroidery is firmer than the towel. For babies, keep the design small and near an edge, and wash it once before use.'],
    ['What lettering looks best on a towel?', 'Bold letters with some width. Towel loops hide thin lines, so light script fonts need to be larger to stay readable.']],
});

export default [{
  path: '/services/', title: 'Embroidery Services & Prices | Centurion, Pretoria, JHB',
  desc: 'Logo embroidery, cap embroidery, badges and patches, design, digitising, towels and branded clothing from one studio in Centurion.',
  trail: [['Services', '/services/']],
  body: `<div class="wrap top"><div><h1>Embroidery services</h1><p class="lead">From the first version of your stitch file to the last garment in the box, we keep the work in one place.</p></div><div class="pic"><div class="swatch">${pic('machine-dark', 'A multi-needle embroidery machine with cones of thread, lit in a dark room', { lcp: true })}</div></div></div>
<section class="wrap svc-index" aria-labelledby="all-h"><h2 id="all-h" class="visually-hidden">All services</h2><div class="pics svc-list">${all.map((s) => row(s, s[3], '(max-width: 40rem) 4.75rem, (max-width: 52rem) 100vw, 50vw')).join('')}</div></section>`
    + text('Who we stitch for', `<ul class="sector-links">${[['Companies', '/corporate-clothing/', 'building-2'], ['Schools', '/schools/', 'graduation-cap'], ['Lodges and guest houses', '/hospitality/', 'bed-double'], ['Security and uniformed services', '/security-and-uniformed-services/', 'shield'], ['Clubs and teams', '/clubs-and-teams/', 'trophy'], ['Other sectors', '/other-sectors/', 'layers']].map(([t, u, i]) => `<li><a href="${u}">${ico(i)}<span>${t}</span>${ico('chevron-right', 'chev')}</a></li>`).join('')}</ul><p>Collect your order in Centurion, or ask about delivery for <a href="/embroidery-pretoria/">embroidery in Pretoria</a> and <a href="/embroidery-johannesburg/">embroidery in Johannesburg</a>.</p>`),
}, logo, cap, digit, badges, design, fashion, gifts];
