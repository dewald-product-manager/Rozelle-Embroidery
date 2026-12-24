import { pic, faq, faqSchema, SITE, NAME, anchor } from '../lib.mjs';

const DATE = '2026-12-17', SHOWN = '17 December 2026';

const raw = [{
  slug: 'where-to-put-patches-on-a-jacket', h1: 'Where to put patches on a jacket', short: 'Back, chest and sleeves: sizes, spacing, and how to fix a patch so that it stays.',
  title: 'Where to Put Patches on a Denim or Leather Jacket: A Guide', desc: 'Where to place embroidered patches on a denim, leather or work jacket, what sizes to use, how to space them, and whether to sew or iron them on.',
  img: 'post-patches', alt: 'The front of a denim jacket with club and lodge patches pinned in place and chalk marks showing where they go, before sewing',
  lead: 'Lay every patch on the jacket before you fix a single one. Take a photo, walk away, and look again an hour later.',
  body: `<h2>Start with the biggest</h2><p>The back panel is the largest flat space on a jacket, so the main patch goes there. Centre it between the side seams, with the top edge a few centimetres below the yoke seam. Most back patches are 20 to 30 cm across. Measure your panel first, because a small jacket may only have room for 22 cm.</p>
<h2>The chest</h2><p>Patches of 7.5 to 10 cm sit well above the pockets. Keep them clear of buttons, zips and pocket flaps. If you have an odd number, put two on one side and one on the other. It looks more natural than a perfect match.</p>
<h2>The sleeves</h2><p>Put the first patch on the outside of the arm, about 5 to 7 cm below the shoulder seam. Try the jacket on and mark the spot while you wear it. A patch that is centred on a flat sleeve often ends up facing the front.</p>
<h2>Spacing</h2><ul><li>Leave 1 to 2 cm between patches, and more around the biggest one.</li><li>Repeat one colour in at least three patches and a mixed collection will look planned.</li><li>Leave a gap on purpose. You will want it for the next one.</li></ul>
<h2>Sew or iron?</h2><div class="scroll"><table><thead><tr><th scope="col">Jacket</th><th scope="col">Best method</th></tr></thead><tbody><tr><td>Denim, canvas, cotton twill</td><td>Iron on to hold it, then stitch around the edge</td></tr><tr><td>Leather</td><td>Sew only. Heat damages leather, and every needle hole is permanent</td></tr><tr><td>Nylon or a padded jacket</td><td>Sew only, through the outer layer. An iron can melt it</td></tr><tr><td>Wool or fleece</td><td>Sew only</td></tr><tr><td>Waterproof jacket</td><td>Think twice. Needle holes let water in</td></tr></tbody></table></div>
<p>Use a strong polyester thread in the colour of the border and small stitches just inside the edge. On a lined jacket, try not to catch the lining, or ask someone with a machine to open it.</p>
<h2>Washing</h2><p>Close the zip, turn the jacket inside out and use cool water. Let it dry on a hanger. If an ironed patch starts to lift at a corner, stitch it down before the next wash.</p>
<h2>Club patches</h2><p>Riding clubs often have their own rules about where a patch goes and who may wear it. Ask the club before you sew. The same goes for school crests and team badges.</p>
<p>Need one made? See <a href="/services/badges-and-patches/">sizes, borders and backings</a>, or let us <a href="/services/logo-and-patch-design/">design it with you</a>.</p>`,
}, {
  slug: 'embroidery-cost-south-africa', h1: 'What does embroidery cost in South Africa?', short: 'Published price ranges, what moves the number, and how to compare two quotes.',
  title: 'How Much Does Embroidery Cost in South Africa? (2026 Guide)', desc: 'What logo embroidery costs in South Africa, what changes the price per shirt, and how to compare quotes that are laid out differently.',
  img: 'post-cost', alt: 'A navy golf shirt with an embroidered logo beside a printed quote and a calculator',
  lead: 'The honest answer is that it depends on the stitch count and the quantity. Here are real ranges to work from, and the questions that make two quotes comparable.',
  body: `<h2>Published prices in Gauteng</h2>
<p>We looked at price lists that Gauteng embroiderers and branding companies had on their websites in December 2026. These are not Rozelle’s prices. They show what the market looks like.</p>
<div class="scroll"><table><thead><tr><th scope="col">Item</th><th scope="col">Published range</th></tr></thead><tbody>
<tr><td>Left-chest logo, embroidery only</td><td>From about R60</td></tr><tr><td>A5-size embroidery</td><td>About R150</td></tr><tr><td>A4-size embroidery</td><td>About R220</td></tr><tr><td>Digitising or set-up, once-off</td><td>About R300 to R400 per logo or position</td></tr><tr><td>Golf shirt with logo, entry level</td><td>About R150 to R250</td></tr><tr><td>Golf shirt with logo, mid range</td><td>About R250 to R400</td></tr><tr><td>Golf shirt with logo, premium</td><td>R400 and up</td></tr></tbody></table></div>
<h2>What moves the price</h2>
<h3>Stitch count</h3><p>A machine is busy for as long as it takes to sew your logo. A solid 9 cm shield can need four times the stitches of an open wordmark of the same width. Try your logo in our <a href="/logo-preview/">preview tool</a> for a rough count.</p>
<h3>Quantity</h3><p>Digitising is done once. Spread over five shirts it is a big part of the price. Spread over a hundred, you hardly see it.</p>
<h3>Positions</h3><p>A logo on the chest and another on the sleeve means hooping the garment twice. Expect each position to be priced separately.</p>
<h3>The garment</h3><p>On a mid-range golf shirt, the shirt often costs more than the stitching. If the budget is tight, a simpler garment saves more than a smaller logo.</p>
<h2>How to compare two quotes</h2>
<ol><li>Check whether VAT is included.</li><li>Look for digitising or set-up. If it is missing, ask.</li><li>Compare garment brand, fabric and weight, since “golf shirt” can mean many things.</li><li>Check that the logo size is written down in centimetres.</li><li>Ask what delivery costs.</li></ol>
<p>When you <a href="/quote/">ask us for a quote</a>, send the item, the quantity, the width of the logo and your date. That is enough for a real number.</p>`,
}, {
  slug: 'embroidery-vs-printing', h1: 'Embroidery or printing: which one suits your order?', short: 'Compare embroidery with screen printing and DTF by fabric, artwork, quantity and wear.',
  title: 'Embroidery vs Printing: Screen Print, DTF or Stitching?', desc: 'Compare embroidery with DTF and screen printing for golf shirts, T-shirts, caps and workwear, and choose the right method for your logo.',
  img: 'post-vs-print', alt: 'One white T-shirt with the same logo printed on the left and embroidered on the right',
  lead: 'We are embroiderers, so you can guess what we like. But some jobs should be printed, and it is cheaper to know that before you order.',
  body: `<h2>The short version</h2>
<div class="scroll"><table><thead><tr><th scope="col">Question</th><th scope="col">Embroidery</th><th scope="col">DTF print</th><th scope="col">Screen print</th></tr></thead><tbody>
<tr><td>Best on</td><td>Golf shirts, caps, jackets, towels, workwear</td><td>T-shirts, hoodies, small runs</td><td>T-shirts in large runs</td></tr><tr><td>Artwork</td><td>Solid shapes, up to a handful of colours</td><td>Photographs, fades, many colours</td><td>Flat designs with few colours</td></tr><tr><td>Feel</td><td>Raised, textured</td><td>Smooth film on the fabric</td><td>Thin ink layer</td></tr><tr><td>Very large designs</td><td>Heavy and slow</td><td>Good</td><td>Good</td></tr><tr><td>Wear</td><td>Lasts about as long as the garment</td><td>Can crack or lift with hot washing</td><td>Fades slowly</td></tr></tbody></table></div>
<h2>Choose embroidery when</h2><ul><li>The garment has a collar, a peak or a zip</li><li>The logo is small and sits on the chest, sleeve or cap</li><li>The item will be washed often, like a uniform or a towel</li><li>It should still look smart in two years</li></ul>
<h2>Choose printing when</h2><ul><li>The design covers the whole front or back of a T-shirt</li><li>It includes a photograph or a colour fade</li><li>The fabric is too thin to carry stitches</li><li>The shirt is for one day, such as a fun run</li></ul>
<h2>Using both</h2><p>A matric hoodie can have an embroidered crest on the chest and a printed list of names on the back. An events team can wear embroidered golf shirts and hand out printed T-shirts. Keep the logo colours the same and nobody will notice two methods.</p>
<p>Not sure? <a href="/quote/">Send us the artwork and the garment</a> and we will tell you plainly if we think it should be printed.</p>`,
}, {
  slug: 'matric-jackets-2027', h1: 'Matric jackets for 2027: ideas, layouts and a plan', short: 'What goes where, what to agree on first, and when to start for the class of 2027.',
  title: 'Matric Jackets 2027: Design Ideas and Planning Guide', desc: 'Plan matric jackets for the class of 2027. Design ideas, where to place the crest and names, a month-by-month timeline and an order checklist.',
  img: 'matric-jacket', alt: 'The back of a wine and cream matric jacket with Matric 2027 in raised cream letters',
  lead: 'A matric jacket gets worn for a year and kept for twenty. Most of the trouble comes from late decisions, so this guide starts with those.',
  body: `<h2>Decide these three things first</h2><ol><li><strong>What the school allows.</strong> Ask about colours, nicknames, the crest and whether the jacket may be worn with uniform.</li><li><strong>Jacket or hoodie.</strong> A varsity jacket feels special. A hoodie costs less and gets worn more in class.</li><li><strong>Who signs off.</strong> Choose two learners and one teacher.</li></ol>
<h2>Layouts that work</h2>
<h3>The classic</h3><p>Crest on the left chest, name on the right, MATRIC 2027 across the back.</p>
<h3>The quiet one</h3><p>A tone-on-tone crest on the chest and a small 27 on the sleeve. Dark green on bottle green or navy on navy looks expensive and dates slowly.</p>
<h3>The letterman</h3><p>One big initial on the chest, with sports, culture and leadership badges added to the sleeve.</p>
<h3>The whole class</h3><p>Every name on the back, arranged in the shape of a 27. This needs very small letters, so it is usually better printed than stitched.</p>
<h2>A plan for the year</h2>
<div class="scroll"><table><thead><tr><th scope="col">When</th><th scope="col">What to do</th></tr></thead><tbody><tr><td>December to mid-January</td><td>Collect ideas, choose the committee, ask for quotes</td></tr><tr><td>First two weeks of term</td><td>Get the design approved and try on sample sizes</td></tr><tr><td>End of January</td><td>Close the name and size list, collect payments</td></tr><tr><td>February</td><td>Digitise the crest, check it, start stitching</td></tr><tr><td>Before the weather turns</td><td>Hand out jackets and wear them all winter</td></tr></tbody></table></div>
<h2>The name list</h2><p>Use one spreadsheet with four columns: full name, name on the jacket, size, paid. Write the jacket name exactly as it must be stitched, with capitals and accents. Let each learner check and initial their own line.</p>
<h2>Keep the crest clear</h2><p>A motto under a 7 cm crest will be about 2 mm high, which is too small to stitch well. Make the crest larger, move the motto to the sleeve, or leave it off.</p>
<p>See our <a href="/schools/">school embroidery</a> page, or <a href="/quote/">send us your design</a> with the number of learners.</p>`,
}, {
  slug: 'prepare-logo-for-embroidery', h1: 'How to prepare your logo for embroidery', short: 'File types, smallest letter sizes and the details that thread cannot hold.',
  title: 'How to Prepare a Logo for Embroidery: Files, Size and Detail', desc: 'Which file to send, how small letters can go and what to simplify before your logo is digitised for embroidery.',
  img: 'post-artwork', alt: 'A trail club logo printed on paper with thin lines circled in red, beside the stitched badge',
  lead: 'You do not need a special file from a designer. You need a clear picture, a size in centimetres and a logo that can be drawn with thread.',
  body: `<h2>The file</h2><p>Send a good quality .jpg, .wmf or .bmp at about 300 dpi. If your designer gave you a vector file, attach it too. A logo copied from a website or a WhatsApp message is usually too small. If it looks blurred when you zoom in, look for a better one.</p>
<h2>The size</h2><p>Give the width in centimetres. For a pocket logo, 8 to 10 cm wide is normal, and we recommend 10 cm for most designs. Round and square logos look larger than long ones at the same width, so 7 to 8 cm is often enough for those.</p>
<h2>Letters</h2><p>As a rule of thumb, capital letters should be at least 5 mm high. Below that, the holes in letters such as A, R and e start to close. Plain, even letters go smaller than thin or curly ones.</p>
<h2>Lines, gaps and fades</h2><ul><li>Lines should be about 1 mm or thicker.</li><li>Leave at least 1 mm between shapes that must not touch.</li><li>Shadows, glows and gradients become solid colour or fall away.</li></ul>
<h2>Colour</h2><p>We match to thread, not ink, so a colour will be close to your brand reference rather than identical. Thread also has a shine that changes with the direction of the stitches. Send Pantone references if you have them, and tell us the fabric colour.</p>
<h2>A quick test</h2><p>Put your logo in the <a href="/logo-preview/">preview tool</a> at its real width. If you can read it on your phone at arm’s length, it has a good chance in thread.</p>`,
}, {
  slug: 'logo-placement-size-guide', h1: 'Where to put a logo on a golf shirt, jacket or cap', short: 'Positions and widths for chests, sleeves, backs and caps, with common mistakes.',
  title: 'Logo Placement and Size Guide: Golf Shirts, Jackets and Caps', desc: 'Where to place an embroidered logo and how big to make it on golf shirts, jackets, caps, bags and towels, with measurements in centimetres.',
  img: 'post-placement', alt: 'A navy golf shirt with a square logo on the left chest and a ruler below it at 9 cm',
  lead: 'Placement is measured from seams, not from the middle of the fabric. A couple of centimetres is the difference between a neat shirt and an odd one.',
  body: `<h2>Golf shirts</h2><p><strong>Left chest.</strong> Centre the logo about 18 to 20 cm down from the shoulder seam at the neck, in line with the bottom of the placket. Go a little higher on small ladies’ sizes.</p><p><strong>Sleeve.</strong> Centre it on the fold, 2 to 3 cm above the hem. Keep it under 8 cm wide.</p><p><strong>Back of the neck.</strong> About 3 cm below the collar seam. Good for a web address. Very small logos go on the collar itself.</p>
<h2>Jackets and hoodies</h2><p>Use the same chest position as a golf shirt, but check the pocket and zip. On a full back, start about 10 cm below the collar and stay under 28 cm wide so it fits the smaller sizes.</p>
<h2>Caps</h2><p>Keep the front about 11 cm wide. A firm, structured front can take a logo up to 5.5 cm high, and a soft cap or trucker about 4.5 to 5 cm. The side takes a mark of 5 to 6 cm. On the back, work above or around the opening.</p>
<h2>Bags and towels</h2><p>On a tote, centre the logo slightly above the middle, because the bottom curves when the bag is full. On a towel, stitch near the hem and check how it will be folded.</p>
<h2>Common mistakes</h2><ul><li>Scaling one logo size from XS to 4XL. Choose a width that suits the middle and it will look right on most sizes.</li><li>Putting a logo so far to the side that it disappears under the arm.</li><li>Adding a slogan, phone number and web address under the chest logo. Pick one, or move it to the back.</li></ul>
<p>Small and calm usually wins. People wear a shirt with a quiet logo on days when they do not have to.</p>`,
}, {
  slug: 'embroidered-towels-guest-houses', h1: 'Embroidered towels and gowns for guest houses and lodges', short: 'Choosing towels, placing the logo and ordering enough to survive the laundry.',
  title: 'Embroidered Towels for Guest Houses and Lodges: Buying Guide', desc: 'How to choose towels and gowns for a guest house or lodge, where to place an embroidered logo, and how many sets to order per room.',
  img: 'lodge-towel', alt: 'A folded white towel with a thorn tree and setting sun badge embroidered above the border',
  lead: 'A stitched name makes a good towel feel like it belongs to the house. It will not rescue a thin one. Start with the towel.',
  body: `<h2>Choose the towel first</h2><p>Ask for the weight in grams per square metre. Around 450 to 500 gsm dries quickly and is easier on the laundry. From 550 to 600 gsm feels more generous but takes longer to dry. Wash one before you buy fifty.</p>
<h2>Design for loops</h2><p>Towelling has loops that stand up through fine stitching. Use bold shapes and letters, and leave thin lines out. If your full logo is delicate, use just the symbol or the initials.</p>
<h2>Place it for the fold</h2><p>Fold the towel the way housekeeping folds it, then mark the spot. On most bath towels that is centred, a few centimetres above the woven border at one end.</p>
<h2>Pick a thread colour</h2><ul><li><strong>White on white</strong> is calm and hides small colour changes over time.</li><li><strong>One brand colour</strong> makes sorting easier if you share a laundry.</li><li><strong>Several colours</strong> work for a gift shop, less so for a bathroom.</li></ul>
<h2>How many to order</h2><p>A common starting point is three sets per bed: one in use, one in the wash and one on the shelf. Add a few spares for the first year.</p>
<h2>Gowns and gifts</h2><p>Put the logo on the left chest of a gown at 8 to 9 cm wide. Guests do ask to buy them, so order a few extra and put a price on them.</p>
<p>Tell us how many rooms you have on the <a href="/quote/">quote form</a>, or read more about <a href="/hospitality/">hospitality embroidery</a>.</p>`,
}, {
  slug: 'how-long-does-embroidery-take', h1: 'How long does embroidery take?', short: 'What happens between your first message and collection, and how to make a deadline.',
  title: 'How Long Does Embroidery Take? Turnaround Times Explained', desc: 'How long logo embroidery takes from quote to collection, what slows an order down, and how to plan for a school, staff or event deadline.',
  img: 'post-time', alt: 'Folded white golf shirts with a blue logo stacked beside an embroidery machine, one still in the hoop',
  lead: 'The stitching is the quick part. Most of the time goes into choosing garments, checking stock, approving the design and getting sizes right.',
  body: `<h2>The steps, in order</h2><ol><li><strong>Quote.</strong> Send the garment, the quantity, the logo and your date.</li><li><strong>Garments.</strong> We check stock in your colours and sizes. Popular colours sell out before winter and before the school year.</li><li><strong>Digitising.</strong> Your logo is turned into a stitch file and sewn as a sample.</li><li><strong>Approval.</strong> You see the sample or a photo of it and say yes.</li><li><strong>Production.</strong> The machines sew the order, and every piece is trimmed, checked and folded.</li></ol>
<h2>What slows an order down</h2><ul><li>A logo that is only available as a small picture from a website.</li><li>Sizes that arrive one at a time, after the order has started.</li><li>Garments that are out of stock and need a second choice.</li><li>Changes to the design after the sample has been approved.</li></ul>
<h2>How to make a deadline</h2><p>Count back from the day you need the clothing, not the day of the event. Allow time for people to try things on. If the date is fixed, tell us at the start, and we will tell you honestly whether it can be done.</p>
<p>Busy times in South Africa are January and February for schools, the months before winter for jackets, and October to December for year-end gifts and matric jackets.</p>
<p>Ready to start? <a href="/quote/">Ask for a quote</a> and put your date in the first line.</p>`,
  faqs: [
    ['Can you do a rush order?', 'Sometimes. It depends on garment stock, the size of the order and what is already on the machines. Tell us your date before you order and we will say yes or no straight away.'],
    ['Does a repeat order take as long as the first one?', 'Usually not. Your logo is already digitised and approved, so a repeat order only needs garments and machine time.'],
    ['When does the time start?', 'From the day you approve the design and the garments are in, not from the day you first ask for a quote.'],
  ],
}, {
  slug: 'embroidery-minimum-order', h1: 'Is there a minimum order for embroidery?', short: 'Why one shirt costs more than ten, and how small orders can still make sense.',
  title: 'Minimum Order for Embroidery: Can I Order Just One?', desc: 'Whether you can order a single embroidered shirt or cap, why small orders cost more per piece, and how to keep a small order affordable.',
  img: 'post-one', alt: 'A single charcoal golf shirt with a cream wheat ear and the word Bakery on the chest, folded on stone',
  lead: 'You can order a small number. What changes is the price per piece, because some of the work is done once, however many you order.',
  body: `<h2>Why the first piece costs the most</h2><p>Before a machine can sew your logo, someone has to turn it into a stitch file. That is called <a href="/journal/what-is-embroidery-digitising/">digitising</a>. It takes the same time for one cap as for two hundred. The machine also has to be set up with your thread colours. Spread over a large order, these costs almost disappear. On one shirt, they are most of the price.</p>
<h2>Ways to make a small order work</h2><ul><li>Order a few spares now, rather than one more shirt next month.</li><li>Use the same logo and position on everything, so there is only one file to make.</li><li>Choose one thread colour if the logo still looks right in one.</li><li>Ask about a name or initials in a standard font. These need no digitising.</li></ul>
<h2>Gifts and one-offs</h2><p>A single gown, towel or cap with a name is a common order. It costs more than a branded shirt in a staff order, but it is still a small, personal gift. See <a href="/services/personalised-towels-and-gifts/">towels and gifts</a>.</p>`,
  faqs: [
    ['Can I order one embroidered shirt?', 'Yes. Ask for a quote with the garment and your logo. The price per piece is higher than in a bigger order because the set-up is the same.'],
    ['Do I pay for digitising again on my next order?', 'Not for the same logo at the same size. The file is kept and used again.'],
    ['Can I mix sizes and colours in one order?', 'Yes. Mixed sizes are normal. Different garment colours may need different thread colours, so mention them when you ask for a quote.'],
  ],
}, {
  slug: 'what-is-embroidery-digitising', h1: 'What is digitising, and why do I pay for it?', short: 'How a logo becomes a stitch file, and why a good file matters more than the machine.',
  title: 'What Is Embroidery Digitising? A Plain Guide to the Set-Up Fee', desc: 'What embroidery digitising is, why it is charged once per logo, why an auto-converted file looks poor, and what to send so it is done well.',
  img: 'digitising-screen', alt: 'A trail club badge turned into a stitch file on a computer screen, the finished patch beside it',
  lead: 'An embroidery machine cannot read a picture. Someone has to tell it where every stitch goes, in what direction and in what order.',
  body: `<h2>Digitising is not design</h2><p>Digitising does not change what your logo looks like. It takes finished artwork and plans the stitches. Design is the step before: drawing a new logo, or updating or refreshing the one you have. If your logo needs that, our design partner <a href="/design/">Krafted</a> draws it first, and then we digitise it.</p>
<h2>What the digitiser decides</h2><ul><li>Which stitch type to use for each part: satin for letters and borders, fill for larger areas, running stitch for fine lines.</li><li>The angle of the stitches, which changes how the thread catches the light.</li><li>The underlay, a hidden layer that holds the fabric still so the top stitches stay crisp.</li><li>Pull compensation. Thread pulls fabric in as it sews, so shapes are drawn slightly wider to come out the right size.</li><li>The order of sewing, so the machine does not jump about and leave loose threads.</li></ul>
<h2>Why software alone falls short</h2><p>Programs that turn a picture into stitches in one click ignore fabric and stretch. The result is often stiff, has gaps along the edges, or has letters that close up. A person who knows the garment does better work.</p>
<h2>One logo, more than one file</h2><p>A logo at 9 cm on a golf shirt and the same logo at 25 cm on a jacket back need different files. A cap needs its own file too, because it is sewn on a curve from the centre outwards.</p>
<p>Read more about <a href="/services/logo-digitising/">logo digitising</a>, or see how to <a href="/journal/prepare-logo-for-embroidery/">prepare your logo</a>.</p>`,
  faqs: [
    ['Is digitising a once-off cost?', 'For the same logo at the same size and on the same kind of garment, yes. A new size or a cap usually needs a new file.'],
    ['Can I use the stitch file somewhere else?', 'Ask before you order. Formats such as DST work on most commercial machines, but a file made for one fabric may need changes for another.'],
    ['What should I send for digitising?', 'The best file you have: a vector file such as AI, EPS, PDF or SVG, or a large, sharp PNG or JPG. A screenshot from a website is the last resort.'],
  ],
}, {
  slug: 'how-to-wash-embroidered-clothing', h1: 'How to wash and iron embroidered clothing', short: 'Simple care that keeps thread bright and stops puckering.',
  title: 'How to Wash and Iron Embroidered Clothing So It Lasts', desc: 'How to wash, dry and iron embroidered shirts, caps, towels and jackets, and what to avoid so the stitching stays flat and bright.',
  img: 'post-care', alt: 'A navy golf shirt turned inside out on a towel to show the backing behind the logo, beside the same shirt folded, with a steam iron',
  lead: 'Embroidery is tougher than most prints. A few habits keep it looking new for as long as the garment lasts.',
  body: `<h2>Washing</h2><ul><li>Turn the garment inside out.</li><li>Use a gentle cycle and water at 30 to 40 °C. Towels can take more.</li><li>Use a mild detergent without bleach. Bleach weakens and fades thread.</li><li>Close zips and Velcro so they do not catch the stitches.</li></ul>
<h2>Drying</h2><p>Hang the garment to dry, or tumble on low. High heat shrinks some fabrics more than the thread, and that causes puckering around the logo.</p>
<h2>Ironing</h2><p>Never iron straight on the stitching. Turn the garment inside out, or put a towel over the logo and press gently. This keeps the stitches raised instead of flat and shiny.</p>
<h2>Caps</h2><p>Wipe a cap with a damp cloth and a little soap. A washing machine can bend the peak and crush the front panel.</p>
<h2>A loose thread</h2><p>Do not pull it. Trim it close with small scissors. Pulling can open a whole row of stitches.</p>`,
  faqs: [
    ['Can embroidered clothes go in the dryer?', 'Yes, on a low setting. Hanging them to dry is better for the fabric and the stitching.'],
    ['Why is my embroidery puckering after washing?', 'Usually because the fabric shrank in hot water or a hot dryer. Wash cooler and dry on low.'],
    ['Will the colours run?', 'The polyester thread we use holds its colour well, even at high temperatures. The garment fabric is more likely to fade first.'],
  ],
}, {
  slug: 'puff-embroidery-3d', h1: 'Puff embroidery: when raised letters work', short: 'What 3D puff is, which logos suit it, and where to use it.',
  title: '3D Puff Embroidery on Caps: What It Is and When It Works', desc: 'What 3D puff embroidery is, which logos and letters suit it, why it works best on caps, and what to ask for when you order.',
  img: 'cap-puff-studio', alt: 'A black cap with the letters ROZ raised in cream puff embroidery',
  lead: 'Puff embroidery is sewn over a layer of foam. The thread cuts the foam into shape and leaves the letters standing off the cap.',
  body: `<h2>What suits it</h2><ul><li>Bold block letters and simple shapes.</li><li>Letters that are at least 1 cm tall and thick enough to hold foam.</li><li>Short words: a name, a brand or a number.</li></ul>
<h2>What does not</h2><ul><li>Thin script and serif letters. The foam shows through the stitches.</li><li>Small details, outlines and fine text.</li><li>Large areas, which become stiff and heavy.</li></ul>
<h2>Where to use it</h2><p>The front of a structured cap is the classic place. It also works on beanies, jackets and hoodie chests when the letters are big enough. Combine flat and raised stitching in one logo for depth: a raised name with a flat outline, for example.</p>
<h2>Ordering</h2><p>Say that you want puff when you ask for a quote. It is digitised differently from flat embroidery, so a normal stitch file cannot simply be sewn over foam.</p>
<p>See <a href="/services/cap-embroidery/">cap embroidery</a> for cap styles and positions.</p>`,
  faqs: [
    ['Does puff embroidery cost more?', 'Usually a little, because it needs its own stitch file, foam and slower sewing.'],
    ['Will the foam wash out?', 'No. The foam is sealed under the thread. Wipe caps clean rather than putting them in a washing machine.'],
    ['Can any logo be done in puff?', 'No. It needs bold, simple shapes. We will tell you if your logo should be sewn flat, or flat with only the main word raised.'],
  ],
}, {
  slug: 'school-badges-and-name-embroidery', h1: 'School badges, crests and names in thread', short: 'Blazer badges, sports tops, staff wear and matric gear for schools.',
  title: 'School Embroidery: Blazer Badges, Crests and Name Tags', desc: 'Embroidered school badges, blazer crests, sports kit and names for schools in Pretoria, Centurion and Johannesburg. What to order and when.',
  img: 'post-school', alt: 'A school crest badge, a white sports shirt with the same crest, and a name tape reading N. Dlamini',
  lead: 'A school crest is sewn thousands of times over the years. It pays to get the file right once.',
  body: `<h2>What schools order</h2><ul><li>Blazer badges, sewn straight on or made as patches.</li><li>Sports shirts, tracksuits and caps with the crest and team name.</li><li>Honours and colours, with the year and the sport added.</li><li>Staff golf shirts and jackets.</li><li>Matric jackets and hoodies. See our <a href="/journal/matric-jackets-2027/">matric jacket guide</a>.</li></ul>
<h2>Badge or direct embroidery?</h2><p>A sewn-on badge can move to the next blazer and is easy to replace. Direct embroidery looks neater and cannot peel. Many schools use badges on blazers and direct embroidery on sportswear.</p>
<h2>Names</h2><p>Names stop lost property. Keep them in one font and one size, and send a list in a spreadsheet, spelt exactly as they should be sewn.</p>
<h2>Plan for January</h2><p>Order before the end of the third term if you can. The weeks before schools open are the busiest of the year for every uniform supplier.</p>
<p>More on our <a href="/schools/">school embroidery</a> page.</p>`,
  faqs: [
    ['Can you copy our existing school badge?', 'Yes, if the school owns the crest or gives permission. Send a clear photo of the current badge and the original artwork if you have it.'],
    ['Can parents order directly?', 'That depends on the school. Many schools prefer one order through the office so that every badge matches.'],
    ['Do you embroider names on clothing that is already bought?', 'Yes. Bring clean garments and a list of names. Some fabrics, such as thin knits, need a test first.'],
  ],
}, {
  slug: 'embroidered-scrubs-names', h1: 'Embroidered scrubs and lab coats for practices', short: 'Names, titles and practice logos that patients can read.',
  title: 'Embroidered Medical Scrubs and Lab Coats with Names and Logos', desc: 'Embroidered scrubs, lab coats and tunics for doctors, dentists, vets, pharmacies and spas. Where to put names and logos, and how they wash.',
  img: 'cc-scrubs', alt: 'A teal scrub top with a practice wreath and the name Dr N. Mokoena embroidered on the chest',
  lead: 'A name on the chest tells a patient who is looking after them. A small logo makes a team look like a team.',
  body: `<h2>Where it goes</h2><ul><li><strong>Left chest:</strong> the practice logo, 7 to 9 cm wide.</li><li><strong>Right chest:</strong> the name and title, in two lines, with letters at least 6 mm tall.</li><li><strong>Sleeve:</strong> a second logo or a department.</li></ul>
<h2>What to sew on</h2><p>Poly-cotton and stretch scrubs both take embroidery well. We use a soft backing on the inside so it does not scratch, and polyester thread that keeps its colour at hot washes.</p>
<h2>Names that read well</h2><p>Use a clean font without thin lines. Write the name the way patients use it, such as "Dr N. Mokoena" or "Sister Anna". Send names in a spreadsheet so that spelling is exact.</p>
<h2>Theatre and sterile areas</h2><p>Some hospitals have rules about what may be worn in theatre. Check with the hospital before you embroider garments for those areas.</p>
<p>See the full list of <a href="/corporate-clothing/#medical">scrubs, lab coats and tunics</a>.</p>`,
  faqs: [
    ['Can you embroider scrubs I already own?', 'Yes, if they are clean and new or nearly new. Worn fabric can pucker, so a test piece is a good idea.'],
    ['Will the embroidery survive hot washes?', 'Yes. Polyester embroidery thread holds its colour and strength at the temperatures used for scrubs.'],
    ['How small can a name be?', 'Letters around 6 mm tall stay clear. Smaller letters start to close up.'],
  ],
}, {
  slug: 'choosing-corporate-golf-shirts', h1: 'How to choose golf shirts for your staff', short: 'Fabric, colour, fit and logo size for shirts people will actually wear.',
  title: 'Corporate Golf Shirts: How to Choose Fabric, Colour and Fit', desc: 'How to choose branded golf shirts for staff in South Africa: cotton or polyester, which colours work with a logo, ladies’ fits and logo sizes.',
  img: 'post-golf', alt: 'A folded navy golf shirt with a blue and white logo beside fabric swatches in navy, white and stone',
  lead: 'The golf shirt is the most ordered branded garment in South Africa. Choose the fabric first. The colour and the logo follow from it.',
  body: `<h2>Fabric</h2><div class="scroll"><table><thead><tr><th scope="col">Fabric</th><th scope="col">Good for</th><th scope="col">Keep in mind</th></tr></thead><tbody><tr><td>Cotton or cotton blend</td><td>Offices, shops, hospitality</td><td>Soft and steady under a needle. Can fade over time.</td></tr><tr><td>Polyester, moisture-wicking</td><td>Outdoor teams, golf days, events</td><td>Light and quick-drying. Needs a lighter logo with fewer stitches.</td></tr><tr><td>Cotton-polyester mix</td><td>Most teams</td><td>A middle way that holds colour and shape.</td></tr></tbody></table></div>
<h2>Colour</h2><p>Navy, charcoal, black, white and stone suit almost every logo. If your brand colour is bright, put it in the thread instead of the shirt. Check that the logo still works in one colour on every shirt colour you pick.</p>
<h2>Fit</h2><p>Order ladies’ cuts alongside the men’s range in the same colour. Collect a size list before you order, and allow a few spares in the middle sizes.</p>
<h2>Logo size</h2><p>8 to 10 cm wide on the left chest is right for most logos. A wide wordmark can go to 11 cm. See the <a href="/journal/logo-placement-size-guide/">placement guide</a>.</p>
<p>Browse <a href="/corporate-clothing/#golf-shirts">golf shirts</a> and build a list for one quote.</p>`,
  faqs: [
    ['Which golf shirt brands can you supply?', 'We can source from South African ranges such as Barron and others. Send us a style code you like and we will check stock.'],
    ['Should the logo be on the left or the right?', 'The left chest, over the heart, is standard. Names usually go on the right.'],
    ['How many shirts should each staff member get?', 'Three is a common starting point: one to wear, one in the wash and one spare.'],
  ],
}, {
  slug: 'embroidered-vs-woven-vs-pvc-patches', h1: 'Embroidered, woven or PVC patches?', short: 'Compare the three kinds of patch by detail, feel, cost and use.',
  title: 'Embroidered vs Woven vs PVC Patches: Which Should You Choose?', desc: 'The difference between embroidered, woven and PVC patches: detail, texture, durability and where each one works best.',
  img: 'post-patch-types', alt: 'The same Trail Club badge made three ways, side by side: embroidered with a raised stitched edge, woven flat with fine detail, and moulded soft PVC',
  lead: 'All three are badges you sew or stick onto clothing. They are made in very different ways, and each one suits a different design.',
  body: `<h2>Side by side</h2><div class="scroll"><table><thead><tr><th scope="col">Type</th><th scope="col">How it is made</th><th scope="col">Best for</th></tr></thead><tbody><tr><td>Embroidered</td><td>Thread sewn onto twill, with a raised feel</td><td>Bold logos, club and school badges, a classic look</td></tr><tr><td>Woven</td><td>Thin thread woven like a label, flat and smooth</td><td>Fine detail and small text</td></tr><tr><td>PVC</td><td>Soft rubber moulded in layers</td><td>Outdoor gear, bags and things that get wet</td></tr></tbody></table></div>
<h2>Choosing</h2><p>If your design has small text or fine lines, embroidery may lose them and a woven patch will keep them. If you want texture and a traditional feel, embroidered is the one. PVC lasts outdoors and wipes clean.</p>
<p>We make embroidered patches. If your design would suit woven or PVC better, we will tell you. Read about <a href="/services/badges-and-patches/">patch sizes, borders and backings</a>.</p>`,
  faqs: [
    ['Which patch lasts the longest?', 'PVC is the toughest outdoors. Embroidered patches with a merrowed edge last for years on clothing.'],
    ['Can embroidered patches be ironed on?', 'Yes, with a heat-seal backing. For anything that is washed often, stitch them on as well.'],
    ['What is a merrowed edge?', 'A thick, rolled border sewn around round, square or oval patches. Other shapes get a satin border instead.'],
  ],
}, {
  slug: 'fabrics-you-can-embroider', h1: 'Which fabrics can be embroidered?', short: 'From golf shirts to leather: what sews well, what needs care, and what to avoid.',
  title: 'Which Fabrics Can You Embroider On? Cotton, Fleece, Leather and More', desc: 'Which fabrics take embroidery well, which need special backing or a test, and which are better printed: cotton, polyester, fleece, knits, leather and nylon.',
  img: 'post-fabrics', alt: 'The same wreath and initials embroidered on denim, piqué, fleece, towelling, leather and nylon',
  lead: 'Most fabrics can be embroidered. The question is how much they stretch, how thick they are, and whether a needle hole will show.',
  body: `<div class="scroll"><table><thead><tr><th scope="col">Fabric</th><th scope="col">How it sews</th></tr></thead><tbody>
<tr><td>Cotton twill, canvas, denim</td><td>The easiest. Crisp, flat stitching.</td></tr><tr><td>Golf shirt piqué</td><td>Very good, with the right backing so the knit does not pucker.</td></tr><tr><td>Fleece and hoodies</td><td>Good. A topping keeps the stitches from sinking into the pile.</td></tr><tr><td>Towelling</td><td>Good, with a water-soluble topping on the loops.</td></tr><tr><td>Thin T-shirts and stretch knits</td><td>Possible with small, light designs. Large solid logos pull the fabric.</td></tr><tr><td>Leather</td><td>Possible, but every needle hole is permanent. Test first.</td></tr><tr><td>Nylon, rain jackets</td><td>Possible on the outer layer. Needle holes can let water in.</td></tr><tr><td>Hi-vis and protective wear</td><td>Check the maker’s rules before stitching.</td></tr></tbody></table></div>
<h2>When printing is better</h2><p>Very thin fabric, a design with photographic detail, or a big full-colour picture are usually better printed. Read <a href="/journal/embroidery-vs-printing/">embroidery or printing</a>.</p>
<p>Not sure about your garment? Send a photo of the label with your <a href="/quote/">quote request</a>.</p>`,
  faqs: [
    ['Can you embroider on stretchy fabric?', 'Yes, with a stable backing and a lighter design. Very stretchy sportswear is better with a small logo.'],
    ['Can you embroider on leather?', 'Yes, but it cannot be undone. We test on an offcut or a hidden spot first.'],
    ['Can you embroider on a garment I bring in?', 'Yes. Bring it clean, and tell us what it is made of if the label is gone.'],
  ],
}];
export const posts = raw.map((p) => ({ ...p, path: `/journal/${p.slug}/` }));

/* The guides grouped by what the reader is trying to do. Every guide is in exactly one group. */
const TOPICS = [
  ['Prices and timing', ['embroidery-cost-south-africa', 'how-long-does-embroidery-take', 'embroidery-minimum-order', 'embroidery-vs-printing']],
  ['Your logo', ['prepare-logo-for-embroidery', 'what-is-embroidery-digitising', 'logo-placement-size-guide', 'puff-embroidery-3d']],
  ['Garments and care', ['choosing-corporate-golf-shirts', 'fabrics-you-can-embroider', 'how-to-wash-embroidered-clothing']],
  ['Patches', ['where-to-put-patches-on-a-jacket', 'embroidered-vs-woven-vs-pvc-patches']],
  ['Schools, lodges and practices', ['matric-jackets-2027', 'school-badges-and-name-embroidery', 'embroidered-towels-guest-houses', 'embroidered-scrubs-names']],
];
const bySlug = new Map(posts.map((p) => [p.slug, p]));
const grouped = TOPICS.flatMap(([, s]) => s);
if (grouped.length !== posts.length || grouped.some((s) => !bySlug.has(s))) throw new Error('Every journal post needs exactly one topic');
const topicOf = new Map(TOPICS.flatMap(([, s]) => s.map((x) => [x, s])));
// A guide as a row: a small picture (the title says what it is), the title and one line.
const card = (p) => `<li><a href="${p.path}"><div class="post-pic">${pic(p.img, '', { sizes: '(max-width: 40rem) 6rem, 9rem' })}</div><div class="post-t"><h3>${p.h1}</h3><p>${p.short}</p></div></a></li>`;
// Read next: the other guides on the same topic first, then the next ones in the list.
const next = (p, i) => [...topicOf.get(p.slug).filter((x) => x !== p.slug).map((x) => bySlug.get(x)), ...[1, 2, 3].map((k) => posts[(i + k) % posts.length])].filter((q, k, all) => q !== p && all.indexOf(q) === k).slice(0, 2);

export default [{
  path: '/journal/', title: 'Embroidery Journal: Prices, Artwork and Uniform Guides | Rozelle', desc: 'Plain guides to embroidery prices, logo artwork, placement, patches, matric jackets and lodge towels, written for South African buyers.',
  trail: [['Journal', '/journal/']],
  body: `<div class="wrap top"><div><h1>Journal</h1><p class="lead">Short, practical guides for people who are about to order.</p></div><div class="pic"><div class="swatch">${pic('journal-desk', 'A wooden hoop with the letters A and J stitched in a green wreath, beside thread cones, a colour card, scissors and a white towel', { lcp: true })}</div></div></div><nav class="wrap jump" aria-labelledby="jump-h"><p id="jump-h">Topics</p><ul>${TOPICS.map(([t]) => `<li><a href="#${anchor(t)}">${t}</a></li>`).join('')}</ul></nav><div class="topics">${TOPICS.map(([t, s]) => `<section class="wrap text" id="${anchor(t)}"><h2>${t}</h2><div><ul class="posts post-rows">${s.map((x) => card(bySlug.get(x))).join('')}</ul></div></section>`).join('')}</div>`,
}, ...posts.map((p, i) => ({
  path: p.path, title: p.title, desc: p.desc, article: true, trail: [['Journal', '/journal/'], [p.h1, p.path]],
  schema: [...(p.faqs ? [faqSchema(p.faqs)] : []), { '@type': 'Article', headline: p.h1, description: p.desc, datePublished: DATE, dateModified: DATE, inLanguage: 'en-ZA', mainEntityOfPage: SITE + p.path, image: `${SITE}/assets/img/${p.img}-1600.webp`, author: { '@type': 'Organization', name: NAME, url: `${SITE}/` }, publisher: { '@id': `${SITE}/#business` } }],
  body: `<article><header class="wrap"><div class="article-head"><h1>${p.h1}</h1><p class="lead">${p.lead}</p><time datetime="${DATE}">${SHOWN}</time></div><div class="pic">${pic(p.img, p.alt, { lcp: true })}</div></header>
<div class="wrap"><div class="prose">${p.body}</div></div>${p.faqs ? faq(p.faqs) : ''}</article>
<aside class="wrap" style="padding-bottom:var(--section)" aria-label="More guides"><h2>Read next</h2><ul class="posts post-rows">${next(p, i).map(card).join('')}</ul></aside>`,
}))];
