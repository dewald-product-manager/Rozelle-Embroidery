/* The design studio's kit: more ornaments, thread palettes, font pairs that stitch well,
   and a layout engine that turns a name, a second line and a kind of business into logo ideas.
   Every ornament here is our own drawing, free to use in any design made with the studio. */
import { ORNAMENTS as BASE } from './studio-parts.js';
import { SHAPES } from './studio-shapes.js';

const { PI, sin, cos } = Math;
const f = (n) => Math.round(n * 10) / 10;
const svg = (body, vb = '0 0 200 200') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`;
const ring = (r1, r2, cx = 100, cy = 100) => `M${cx - r1} ${cy}a${r1} ${r1} 0 1 0 ${r1 * 2} 0a${r1} ${r1} 0 1 0 ${-r1 * 2} 0ZM${cx - r2} ${cy}a${r2} ${r2} 0 1 1 ${r2 * 2} 0a${r2} ${r2} 0 1 1 ${-r2 * 2} 0Z`;
const disc = (r, cx = 100, cy = 100) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const poly = (pts) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
const star = (n, r1, r2, cx = 100, cy = 100, rot = -PI / 2) => poly(Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, a = rot + i * PI / n; return [cx + cos(a) * r, cy + sin(a) * r]; }));
const wavy = (r, amp, n, cx = 100, cy = 100) => poly(Array.from({ length: 360 }, (_, i) => { const a = i * PI / 180, rr = r + amp * cos(n * a); return [cx + cos(a) * rr, cy + sin(a) * rr]; }));
const rrect = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
const solid = (d, vb) => svg(`<path fill="#000" fill-rule="evenodd" d="${d}"/>`, vb);
const strokes = (d, w = 6, vb) => svg(`<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, vb);
const rope = () => Array.from({ length: 44 }, (_, i) => { const a = i * 2 * PI / 44, x = f(100 + cos(a) * 89), y = f(100 + sin(a) * 89); return `<ellipse cx="${x}" cy="${y}" rx="7.4" ry="3.2" transform="rotate(${f(a * 180 / PI + 62)} ${x} ${y})"/>`; }).join('');
const rays = (n, r0, r1, a0, a1, cx, cy, w) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (n - 1); return poly([[cx + cos(a - w) * r0, cy + sin(a - w) * r0], [cx + cos(a) * r1, cy + sin(a) * r1], [cx + cos(a + w) * r0, cy + sin(a + w) * r0]]); }).join('');

const MORE = {
  /* Frames */
  'Badge ring': solid(ring(96, 90) + ring(62, 58)),
  'Rope ring': svg(`${rope()}<path fill-rule="evenodd" d="${ring(64, 60)}"/>`),
  'Wavy frame': solid(wavy(91, 5, 18) + disc(78)),
  'Scalloped seal': solid(wavy(91, 5, 20)),
  'Starburst seal': solid(star(24, 97, 86)),
  'Stamp': solid(wavy(94, 2.6, 44) + ring(84, 81).replace(/^/, '')),
  'Rounded square': solid(rrect(6, 6, 188, 188, 30) + rrect(18, 18, 164, 164, 20)),
  'Solid rounded square': solid(rrect(6, 6, 188, 188, 30)),
  'Double square': solid(rrect(4, 4, 192, 192, 4) + rrect(12, 12, 176, 176, 2) + rrect(18, 18, 164, 164, 2) + rrect(22, 22, 156, 156, 1)),
  'Diamond frame': solid(poly([[100, 2], [198, 100], [100, 198], [2, 100]]) + poly([[100, 18], [182, 100], [100, 182], [18, 100]])),
  'Octagon frame': solid(poly(Array.from({ length: 8 }, (_, i) => [100 + cos(PI / 8 + i * PI / 4) * 98, 100 + sin(PI / 8 + i * PI / 4) * 98])) + poly(Array.from({ length: 8 }, (_, i) => [100 + cos(PI / 8 + i * PI / 4) * 86, 100 + sin(PI / 8 + i * PI / 4) * 86]))),
  'Corner brackets': solid('M4 4H60V16H16V60H4ZM196 4V60H184V16H140V4ZM196 196H140V184H184V140H196ZM4 196V140H16V184H60V196Z'),
  'Double oval': solid('M100 34C154 34 196 63 196 100S154 166 100 166 4 137 4 100 46 34 100 34ZM100 42C50 42 12 68 12 100S50 158 100 158 188 132 188 100 150 42 100 42ZM100 50C56 50 20 72 20 100S56 150 100 150 180 128 180 100 144 50 100 50ZM100 54C58 54 24 75 24 100S58 146 100 146 176 125 176 100 142 54 100 54Z', '0 30 200 140'),
  'Solid oval': solid('M100 34C154 34 196 63 196 100S154 166 100 166 4 137 4 100 46 34 100 34Z', '0 30 200 140'),
  'Solid arch': solid('M16 196V100A84 84 0 0 1 184 100V196Z'),
  'Name tape': solid(rrect(4, 66, 192, 68, 14), '0 60 200 80'),
  'Pill outline': solid(rrect(4, 66, 192, 68, 34) + rrect(12, 74, 176, 52, 26), '0 60 200 80'),
  /* Shields */
  'Pointed shield': solid('M24 12H176V72Q176 150 100 196Q24 150 24 72Z'),
  'Notched shield': solid('M20 22L60 12L100 26L140 12L180 22V96C180 146 146 176 100 194C54 176 20 146 20 96Z'),
  'French shield': solid('M22 14H178V140C178 162 158 172 132 172C114 172 104 180 100 194C96 180 86 172 68 172C42 172 22 162 22 140Z'),
  'Double shield': solid('M20 14H180V96C180 146 146 176 100 194C54 176 20 146 20 96ZM30 24V96C30 140 60 166 100 183C140 166 170 140 170 96V24ZM36 30V96C36 136 64 160 100 176C136 160 164 136 164 96V30ZM42 36V96C42 132 68 154 100 169C132 154 158 132 158 96V36Z'),
  /* Ribbons and banners */
  'Arched ribbon': svg('<path d="M4 108L36 120V74L4 62L18 92ZM196 108L164 120V74L196 62L182 92Z" opacity=".75"/><path d="M28 124Q100 96 172 124V80Q100 52 28 80Z"/>', '0 50 200 90'),
  'Straight ribbon': svg('<path d="M2 84H34V124H2L14 104ZM198 84H166V124H198L186 104Z" opacity=".75"/><path d="M26 76H174V116H26Z"/><path d="M26 116L34 124V116ZM174 116L166 124V116Z" opacity=".5"/>', '0 70 200 60'),
  'Swallowtail': solid('M6 76H194L176 100L194 124H6L24 100Z', '0 70 200 60'),
  'Pennant': solid('M10 40L192 100L10 160Z', '0 36 200 128'),
  'Label tag': solid('M22 68H178L196 100L178 132H22L4 100Z', '0 64 200 72'),
  /* Dividers */
  'Star divider': solid(`M8 98H78V102H8ZM122 98H192V102H122Z${star(5, 15, 6.5)}`, '0 80 200 40'),
  'Dot divider': solid(`M8 99H70V101H8ZM130 99H192V101H130Z${disc(5, 100, 100)}${disc(3.4, 84, 100)}${disc(3.4, 116, 100)}`, '0 88 200 24'),
  'Flourish': strokes('M100 100C86 80 58 78 46 94C38 106 52 116 60 106M100 100C114 80 142 78 154 94C162 106 148 116 140 106M8 100H38M162 100H192M100 92V108', 5, '0 74 200 52'),
  'Double rule': solid('M0 94H200V98H0ZM0 103H200V106H0Z', '0 86 200 28'),
  'Three stars': solid(star(5, 22, 9, 100, 100) + star(5, 15, 6.2, 54, 104) + star(5, 15, 6.2, 146, 104), '0 70 200 60'),
  'Arc of stars': solid([-2, -1, 0, 1, 2].map((i) => { const a = -PI / 2 + i * 0.3; return star(5, i ? 11 : 15, i ? 4.6 : 6.2, 100 + cos(a) * 150, 182 + sin(a) * 150); }).join(''), '0 20 200 60'),
  /* Motifs */
  'Compass star': solid(star(4, 98, 20) + star(4, 62, 14, 100, 100, -PI / 4)),
  'Mountains': solid('M2 172L70 58L100 108L126 74L198 172ZM70 58L84 82L76 78L70 86L62 80L56 82ZM126 74L140 94L132 92L126 98L120 92L114 94Z'),
  'Sunrise': solid(`M6 150H194V158H6Z${'M52 146A48 48 0 0 1 148 146Z'}${rays(9, 58, 88, PI, 2 * PI, 100, 146, 0.05)}`, '0 50 200 116'),
  'Waves': strokes('M8 70Q30 52 52 70T96 70T140 70T184 70M8 104Q30 86 52 104T96 104T140 104T184 104M8 138Q30 120 52 138T96 138T140 138T184 138', 9),
  'Acacia': svg('<path d="M24 74C34 54 72 46 100 48C130 46 168 54 178 74C162 84 132 86 100 85C68 86 40 84 24 74Z"/><path d="M98 182V124L68 84M98 124L130 86M98 146L116 104" fill="none" stroke="#000" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 182H160" stroke="#000" stroke-width="7" stroke-linecap="round"/>'),
  'Leaf': solid('M100 8C150 40 176 96 150 150C134 182 112 192 100 196C88 192 66 182 50 150C24 96 50 40 100 8ZM98 40V184H102V40Z'),
  'Chevrons': solid('M100 30L188 92V128L100 66L12 128V92ZM100 92L188 154V190L100 128L12 190V154Z'),
  'Lightning': solid('M120 4L36 116H92L78 196L164 80H106Z'),
  'Flame': solid('M100 196C56 196 30 166 30 128C30 92 56 70 64 40C80 60 82 78 82 92C96 72 104 40 100 4C140 30 170 76 170 124C170 166 144 196 100 196ZM100 178C122 178 136 162 136 140C136 118 120 102 112 84C106 104 98 116 86 122C76 128 66 136 66 148C66 166 80 178 100 178Z'),
};

export const ORNAMENTS = { ...BASE, ...MORE, ...SHAPES };
const GROUPS = {
  Frames: ['Circle badge', 'Badge ring', 'Single ring', 'Rope ring', 'Stitch ring', 'Dotted ring', 'Star ring', 'Wreath ring', 'Cog ring', 'Wavy frame', 'Stamp', 'Oval frame', 'Double oval', 'Hexagon', 'Octagon frame', 'Rounded square', 'Double square', 'Stitch frame', 'Postage stamp', 'Ticket frame', 'Diamond frame', 'Arch', 'Corner brackets', 'Pill outline'],
  'Solid patches': ['Solid circle', 'Scalloped seal', 'Starburst seal', 'Solid oval', 'Solid hexagon', 'Solid octagon', 'Solid diamond', 'Solid arch', 'Solid rounded square', 'Name tape', 'Ticket', 'Swing tag', 'Rosette'],
  Shields: ['Shield outline', 'Solid shield', 'Pointed shield', 'Notched shield', 'French shield', 'Double shield', 'Chevron shield', 'Sheriff star'],
  'Ribbons and banners': ['Banner', 'Arched ribbon', 'Smile ribbon', 'Straight ribbon', 'Wavy ribbon', 'Swallowtail', 'Pennant', 'Label tag', 'Bunting'],
  Dividers: ['Divider', 'Rule', 'Double rule', 'Star divider', 'Dot divider', 'Flourish', 'Swash', 'Three stars', 'Arc of stars', 'Checkered strip'],
  Motifs: ['Laurel wreath', 'Open laurel', 'Olive sprig', 'Wheat', 'Rose line', 'Leaf', 'Pine tree', 'Mountains', 'Sunrise', 'Waves', 'Star', 'Star outline', 'Sparkle', 'Compass star', 'Sunburst', 'Crown', 'Fleur-de-lis', 'Wings', 'Heart', 'Heart outline', 'Horseshoe', 'Crossed arrows', 'Chevrons', 'Lightning', 'Flame'],
  'South African': ['Protea', 'Aloe', 'Baobab', 'Acacia'],
};
export const SHAPE_GROUPS = Object.entries(GROUPS).map(([g, names]) => [g, names.filter((n) => ORNAMENTS[n])]);

/* Thread palettes: dark, accent, light. The light colour only ever goes on a solid shape. */
export const PALETTES = [
  ['Navy and gold', ['#17264d', '#d9a93a', '#f6f2e8']],
  ['Wine and cream', ['#7a1630', '#c9a24a', '#f6efe2']],
  ['Forest and sand', ['#25472f', '#c8792b', '#efe4cc']],
  ['Charcoal and silver', ['#2b2b2e', '#8e9399', '#ffffff']],
  ['Black and red', ['#141414', '#c8172b', '#ffffff']],
  ['Royal and sky', ['#1c3f94', '#7fb4e0', '#ffffff']],
  ['Teal and coral', ['#0f5e63', '#ef7b5c', '#f6f2e8']],
  ['Olive and rust', ['#4c5f3f', '#b5542e', '#efe6d2']],
  ['Plum and blush', ['#54307d', '#e48fb3', '#fbf1f5']],
  ['Coffee and caramel', ['#4a2f22', '#c8792b', '#efe1c6']],
  ['Navy and safety orange', ['#16233f', '#ff7a1a', '#ffffff']],
  ['Bottle green and gold', ['#0f3b2e', '#d9a93a', '#f6f2e8']],
  ['Black and gold', ['#141414', '#c9a24a', '#f6efe2']],
  ['Maroon and gold', ['#6b1020', '#d9a93a', '#fff6e5']],
  ['Green and gold', ['#0b5d3b', '#f2b705', '#ffffff']],
  ['Purple and gold', ['#3d1f6b', '#e2b13c', '#ffffff']],
  ['Navy and red', ['#16233f', '#c8172b', '#ffffff']],
  ['Denim and white', ['#24476b', '#6f9cc4', '#ffffff']],
  ['Sage and cream', ['#3f5a46', '#8fa685', '#f4efe3']],
  ['Burgundy and blush', ['#5e1526', '#d98c98', '#fbf1f2']],
  ['Brown and mustard', ['#4a3423', '#d9a01e', '#f6ecd4']],
  ['Teal and terracotta', ['#1f4e57', '#c96a3f', '#f3e7d8']],
  ['Slate and lime', ['#2f3a45', '#9cc63b', '#ffffff']],
  ['Black and orange', ['#1a1a1a', '#f26a1b', '#ffffff']],
  ['Black and pink', ['#1a1a1a', '#ec7fae', '#ffffff']],
  ['Blue and sunshine', ['#0f5fb8', '#f9cf1c', '#ffffff']],
  ['Grey and lavender', ['#4b4f63', '#9b8ec4', '#f4f2f8']],
  ['Ink and silver', ['#1b2233', '#a7adb7', '#ffffff']],
];

/* Font pairs that hold up in thread: a name face and a second-line face. up: set in capitals. */
const P = (font, weight, spacing, up) => ({ font, weight, spacing, up });
export const PAIRS = {
  workwear: { name: 'Workwear', h: P('Alfa Slab One', 400, 0.02, true), s: P('Oswald', 500, 0.28, true) },
  corporate: { name: 'Corporate', h: P('Bebas Neue', 400, 0.06, true), s: P('Montserrat', 600, 0.3, true) },
  cafe: { name: 'Café', h: P('Pacifico', 400, 0, false), s: P('Archivo Black', 400, 0.22, true), script: true },
  retro: { name: 'Retro', h: P('Yellowtail', 400, 0, false), s: P('Barlow Condensed', 700, 0.28, true), script: true },
  varsity: { name: 'Varsity', h: P('Graduate', 400, 0.04, true), s: P('Roboto Slab', 600, 0.22, true) },
  farm: { name: 'Farmstead', h: P('Rye', 400, 0.02, true), s: P('Fjalla One', 400, 0.26, true) },
  club: { name: 'Club', h: P('Kaushan Script', 400, 0, false), s: P('Anton', 400, 0.18, true), script: true },
  estate: { name: 'Estate', h: P('Cinzel', 700, 0.1, true), s: P('Lato', 700, 0.32, true) },
  studio: { name: 'Studio', h: P('Clash Display', 600, 0, false), s: P('Satoshi', 500, 0.28, true) },
  boutique: { name: 'Boutique', h: P('Lobster', 400, 0, false), s: P('League Spartan', 600, 0.3, true), script: true },
  heritage: { name: 'Heritage', h: P('Playfair Display', 700, 0, false), s: P('Jost', 500, 0.3, true) },
  clean: { name: 'Clean', h: P('League Spartan', 800, 0.01, false), s: P('Jost', 500, 0.3, true) },
  athletic: { name: 'Athletic', h: P('Big Shoulders', 800, 0.04, true), s: P('Barlow Condensed', 600, 0.3, true) },
  sportscript: { name: 'Team script', h: P('Damion', 400, 0, false), s: P('Graduate', 400, 0.2, true), script: true },
  stencil: { name: 'Stencil', h: P('Black Ops One', 400, 0.04, true), s: P('Barlow Condensed', 600, 0.3, true) },
  condensed: { name: 'Condensed', h: P('Anton', 400, 0.03, true), s: P('Roboto Condensed', 600, 0.3, true) },
  grotesk: { name: 'Bold sans', h: P('Archivo Black', 400, 0.01, false), s: P('Archivo', 600, 0.3, true) },
  tech: { name: 'Tech', h: P('Russo One', 400, 0.04, true), s: P('Exo 2', 600, 0.3, true) },
  elegant: { name: 'Elegant', h: P('DM Serif Display', 400, 0.01, false), s: P('Montserrat', 500, 0.34, true) },
  modernserif: { name: 'Modern serif', h: P('Fraunces', 700, 0, false), s: P('Jost', 500, 0.3, true) },
  signature: { name: 'Signature', h: P('Satisfy', 400, 0, false), s: P('Montserrat', 600, 0.32, true), script: true },
  deco: { name: 'Art deco', h: P('Limelight', 400, 0.06, true), s: P('Josefin Sans', 600, 0.32, true) },
  western: { name: 'Western', h: P('Sancreek', 400, 0.02, true), s: P('Oswald', 500, 0.3, true) },
  vintage: { name: 'Vintage', h: P('Ultra', 400, 0.02, true), s: P('Oswald', 500, 0.3, true) },
  marine: { name: 'Nautical', h: P('Bevan', 400, 0.02, true), s: P('Lato', 700, 0.3, true) },
  slab: { name: 'Slab', h: P('Zilla Slab', 700, 0, false), s: P('Work Sans', 600, 0.3, true) },
  groovy: { name: 'Groovy', h: P('Shrikhand', 400, 0, false), s: P('Poppins', 600, 0.28, true) },
  rounded: { name: 'Rounded', h: P('Fredoka', 600, 0, false), s: P('Nunito', 800, 0.26, true) },
  bubbly: { name: 'Bubbly', h: P('Lilita One', 400, 0.01, false), s: P('Nunito', 800, 0.26, true) },
  brush: { name: 'Brush', h: P('Leckerli One', 400, 0, false), s: P('Fredoka', 600, 0.28, true), script: true },
};
export const STYLES = [['any', 'Any'], ['classic', 'Classic'], ['modern', 'Modern'], ['sporty', 'Sporty'], ['vintage', 'Vintage'], ['rustic', 'Rustic'], ['elegant', 'Elegant'], ['bold', 'Bold'], ['friendly', 'Friendly']];
const STYLE_PAIRS = {
  classic: ['estate', 'heritage', 'varsity', 'elegant', 'marine'], modern: ['corporate', 'studio', 'clean', 'grotesk', 'tech'],
  sporty: ['club', 'varsity', 'workwear', 'athletic', 'sportscript', 'stencil'], vintage: ['retro', 'western', 'vintage', 'deco', 'groovy'],
  rustic: ['farm', 'workwear', 'heritage', 'western', 'vintage'], elegant: ['estate', 'elegant', 'signature', 'modernserif', 'deco'],
  bold: ['condensed', 'athletic', 'grotesk', 'stencil', 'slab'], friendly: ['cafe', 'boutique', 'retro', 'rounded', 'bubbly', 'brush'],
};

/* Fonts with hairline strokes: fine when large, lost on a 9 cm chest logo. */
export const THIN = new Set(['Great Vibes', 'Allura', 'Alex Brush', 'Sacramento', 'Parisienne', 'Pinyon Script', 'Italianno', 'Bodoni Moda', 'Abril Fatface', 'Cormorant', 'Cormorant Garamond', 'Cormorant Infant', 'Monoton', 'Italiana', 'Hairline', 'Tangerine', 'Mrs Saint Delafield', 'Herr Von Muellerhoff', 'Monsieur La Doulaise']);
/* Fonts that stitch well, shown first in the font picker. */
export const STITCH_GROUPS = [
  ['Block capitals', ['Anton', 'Bebas Neue', 'Oswald', 'Archivo Black', 'League Spartan', 'Barlow Condensed', 'Fjalla One', 'Staatliches', 'Teko', 'Big Shoulders', 'Russo One', 'Black Ops One', 'Antonio', 'Passion One', 'Squada One', 'Saira Condensed', 'League Gothic', 'Tanker', 'Dela Gothic One']],
  ['Sport and team kit', ['Jersey 10', 'Jersey 15', 'Bowlby One SC', 'Bagel Fat One', 'Agbalumo']],
  ['Clean sans', ['Montserrat', 'Poppins', 'Jost', 'Lato', 'Kanit', 'Work Sans', 'Archivo', 'Josefin Sans', 'Exo 2', 'Alata', 'Outfit', 'Manrope', 'Red Hat Display', 'Lexend', 'Satoshi', 'General Sans', 'Cabinet Grotesk', 'Clash Display', 'Chillax', 'Switzer']],
  ['Varsity and slab', ['Graduate', 'Alfa Slab One', 'Roboto Slab', 'Zilla Slab', 'Arvo', 'Patua One', 'Bitter', 'Ultra', 'Bevan', 'Holtwood One SC', 'Coustard', 'Aleo', 'Bree Serif', 'Rokkitt', 'Crete Round', 'Hoover', 'Trench Slab', 'Bespoke Slab']],
  ['Serif', ['Cinzel', 'Cinzel Decorative', 'Playfair Display', 'DM Serif Display', 'Libre Baskerville', 'Fraunces', 'Merriweather', 'Lora', 'Prata', 'Marcellus', 'Yeseva One', 'Young Serif', 'Gambetta', 'Zodiak', 'Erode', 'Sentient']],
  ['Script', ['Pacifico', 'Yellowtail', 'Kaushan Script', 'Satisfy', 'Dancing Script', 'Courgette', 'Damion', 'Grand Hotel', 'Oleo Script', 'Cookie', 'Norican', 'Lobster', 'Lobster Two', 'Leckerli One', 'Sansita Swashed', 'Merienda', 'Caveat Brush', 'Marck Script', 'Yesteryear', 'Playball', 'Berkshire Swash', 'Niconne']],
  ['Rounded and friendly', ['Fredoka', 'Nunito', 'Varela Round', 'Quicksand', 'Baloo 2', 'Comfortaa', 'M PLUS Rounded 1c', 'Lilita One', 'Titan One', 'Bowlby One', 'Chewy', 'Luckiest Guy', 'Bungee', 'Righteous', 'Paytone One', 'Grandstander']],
  ['Retro and display', ['Rye', 'Sancreek', 'Shrikhand', 'Limelight', 'Racing Sans One', 'Audiowide', 'Orbitron', 'Changa One', 'Carter One', 'Knewave', 'Bangers', 'Ranchers', 'Smokum', 'Fascinate', 'Sonsie One', 'Coiny', 'Rubik Mono One']],
];
export const STITCH = STITCH_GROUPS.flatMap(([, names]) => names);

/* Kinds of business: icons to offer, palettes and font pairs that suit them, and three sample logos. */
export const SECTORS = [
  { key: 'business', name: 'Business', icons: ['ph:star-four-fill', 'ph:compass-fill', 'ph:hexagon-fill', 'ph:lightning-fill', 'ph:buildings-fill', 'ph:handshake-fill', 'ph:chart-line-up-fill', 'ph:diamond-fill', 'ph:globe-hemisphere-east-fill', 'ph:target-fill'], pal: [0, 5, 3], pairs: ['corporate', 'clean', 'studio'],
    samples: [['Northgate', 'Advisory', 'stacked'], ['Meridian & Co', 'Est. 2026', 'wordmark'], ['Brightline', 'Consulting', 'horizontal'], ['Apex Group', 'Est. 2026', 'ruled'], ['Kgosi Holdings', 'Investments', 'initial'], ['Clearwater', 'Partners', 'pill']] },
  { key: 'food', name: 'Café and food', icons: ['ph:coffee-fill', 'ph:coffee-bean-fill', 'ph:fork-knife-fill', 'ph:chef-hat-fill', 'ph:cooking-pot-fill', 'ph:bread-fill', 'ph:cake-fill', 'ph:pizza-fill', 'ph:wine-fill', 'ph:hamburger-fill'], pal: [9, 1, 6], pairs: ['cafe', 'retro', 'heritage'],
    samples: [['Bean & Thread', 'Coffee roasters', 'badge'], ['Braai Brothers', 'Since 2012', 'crest'], ['Thandi’s Kitchen', 'Home cooking', 'script'], ['Mama Afrika', 'Kitchen', 'label'], ['Rolling Pin', 'Bakery', 'rosette'], ['Smokehouse', 'BBQ & grill', 'ticket']] },
  { key: 'school', name: 'School', icons: ['ph:book-open-fill', 'ph:graduation-cap-fill', 'ph:student-fill', 'ph:pencil-fill', 'ph:atom-fill', 'ph:lightbulb-fill', 'ph:trophy-fill', 'ph:globe-hemisphere-east-fill', 'ph:tree-fill', 'ph:star-fill'], pal: [1, 0, 11], pairs: ['varsity', 'estate', 'heritage'],
    samples: [['Highveld Academy', 'Honours', 'crest'], ['Class of 2027', 'Matric', 'badge'], ['Little Acorns', 'Pre-school', 'arch'], ['Waterkloof Prep', 'Excelsior', 'laurel'], ['First XV', '2027', 'varsity'], ['Science Olympiad', 'Team', 'rosette']] },
  { key: 'sport', name: 'Sports club', icons: ['ph:soccer-ball-fill', 'mdi:rugby', 'ph:basketball-fill', 'ph:tennis-ball-fill', 'ph:golf-fill', 'ph:person-simple-run-fill', 'ph:bicycle-fill', 'ph:mountains-fill', 'ph:medal-fill', 'ph:trophy-fill'], pal: [2, 4, 5], pairs: ['club', 'varsity', 'workwear'],
    samples: [['Trail Club', 'Est. 2026', 'badge'], ['Centurion Rugby', 'First XV', 'crest'], ['Jacaranda Golf Day', '2027', 'emblem'], ['Pretoria Harriers', 'Athletics', 'varsity'], ['Netball Club', 'Centurion', 'ribbonbadge'], ['Fairway Golf Day', 'Charity 2027', 'tape']] },
  { key: 'lodge', name: 'Lodge and hospitality', icons: ['ph:tree-fill', 'ph:sun-horizon-fill', 'ph:paw-print-fill', 'ph:binoculars-fill', 'ph:campfire-fill', 'mdi:elephant', 'ph:bed-fill', 'ph:wine-fill', 'ph:leaf-fill', 'ph:bird-fill'], pal: [7, 2, 11], pairs: ['heritage', 'farm', 'estate'],
    samples: [['Marula Lodge', 'Waterberg', 'patch'], ['Thorn Tree Camp', 'Est. 1998', 'seal'], ['The Guest House', 'Irene', 'monogram'], ['Baobab Bush Camp', 'Limpopo', 'sunrise'], ['Protea House', 'Boutique hotel', 'fleur'], ['Kudu Ridge', 'Game reserve', 'vintage']] },
  { key: 'security', name: 'Security', icons: ['ph:shield-star-fill', 'ph:shield-check-fill', 'ph:lock-key-fill', 'ph:eye-fill', 'ph:star-fill', 'ph:siren-fill', 'ph:key-fill', 'ph:binoculars-fill', 'ph:police-car-fill', 'ph:mountains-fill'], pal: [0, 3, 4], pairs: ['corporate', 'varsity', 'workwear'],
    samples: [['Koppie Guard', 'Security', 'crest'], ['Ridge Patrol', 'Armed response', 'badge'], ['Sentry Watch', '24 hours', 'emblem'], ['Guardian Patrol', 'Armed response', 'sheriff'], ['Iron Gate', 'Access control', 'octagon'], ['Eagle Eye', 'Monitoring', 'wings']] },
  { key: 'trades', name: 'Trades and building', icons: ['ph:hard-hat-fill', 'ph:wrench-fill', 'ph:hammer-fill', 'ph:paint-roller-fill', 'ph:lightning-fill', 'ph:drop-fill', 'ph:truck-fill', 'ph:gear-six-fill', 'ph:house-line-fill', 'ph:ruler-fill'], pal: [10, 3, 4], pairs: ['workwear', 'corporate', 'clean'],
    samples: [['Site Team', 'Building & civils', 'stacked'], ['Volt Electrical', 'Registered', 'horizontal'], ['Steel & Stone', 'Builders', 'emblem'], ['Cog & Bolt', 'Engineering', 'cog'], ['Pro Plumbing', 'Since 2001', 'tape'], ['Brick & Beam', 'Construction', 'shieldchev']] },
  { key: 'health', name: 'Health and beauty', icons: ['ph:tooth-fill', 'ph:heartbeat-fill', 'ph:first-aid-kit-fill', 'ph:stethoscope-fill', 'ph:flower-lotus-fill', 'ph:scissors-fill', 'ph:sparkle-fill', 'ph:hand-heart-fill', 'ph:drop-fill', 'ph:leaf-fill'], pal: [6, 5, 8], pairs: ['clean', 'studio', 'boutique'],
    samples: [['Smile Dental', 'Dr N. Mokoena', 'stacked'], ['Lotus Spa', 'Day spa', 'arch'], ['Care Clinic', 'Family practice', 'horizontal'], ['Glow Beauty', 'Salon', 'retro'], ['Physio Plus', 'Rehab', 'pill'], ['Pure Pharmacy', 'Community', 'initial']] },
  { key: 'farm', name: 'Farm and outdoors', icons: ['ph:plant-fill', 'ph:grains-fill', 'ph:cow-fill', 'ph:horse-fill', 'mdi:tractor', 'ph:egg-fill', 'ph:barn-fill', 'ph:sun-fill', 'ph:tree-evergreen-fill', 'ph:fish-fill'], pal: [2, 7, 9], pairs: ['farm', 'workwear', 'heritage'],
    samples: [['Kameeldoring', 'Farm', 'seal'], ['Highveld Honey', 'Raw honey', 'badge'], ['Two Oaks', 'Equestrian', 'horseshoe'], ['Rooiberg Beef', 'Free range', 'stamp'], ['Valley Eggs', 'Farm fresh', 'label'], ['Sunflower Fields', 'Est. 1962', 'sunrise']] },
  { key: 'family', name: 'Family and gifts', icons: ['ph:heart-fill', 'ph:baby-fill', 'ph:gift-fill', 'ph:flower-fill', 'ph:butterfly-fill', 'ph:bird-fill', 'ph:house-fill', 'ph:paw-print-fill', 'ph:star-fill', 'ph:moon-stars-fill'], pal: [8, 1, 6], pairs: ['heritage', 'boutique', 'cafe'],
    samples: [['AJ', 'Est. 2026', 'monogram'], ['The Naidoos', 'Family reunion', 'script'], ['Baby Lerato', '2026', 'arch'], ['Grandpa’s 80th', '1946–2026', 'rosette'], ['Little Explorer', 'Name tag', 'tape'], ['The Smiths', 'Home sweet home', 'bunting']] },
  { key: 'church', name: 'Church and community', icons: ['ph:church-fill', 'ph:hands-praying-fill', 'ph:cross-fill', 'ph:users-three-fill', 'ph:hand-heart-fill', 'ph:dove-fill', 'ph:sun-fill', 'ph:heart-fill', 'ph:book-open-fill', 'ph:tree-fill'], pal: [1, 0, 5], pairs: ['estate', 'heritage', 'clean'],
    samples: [['Grace Fellowship', 'Pretoria East', 'arch'], ['Hope Outreach', 'Community', 'stacked'], ['St Mark’s', 'Choir', 'crest'], ['Youth Camp', '2027', 'vintage'], ['Mothers’ Union', 'Branch 12', 'laurel'], ['Faith Choir', 'Pretoria', 'fleur']] },
  { key: 'motor', name: 'Motor and transport', icons: ['ph:car-fill', 'ph:truck-fill', 'ph:motorcycle-fill', 'ph:steering-wheel-fill', 'ph:gas-pump-fill', 'ph:tire-fill', 'ph:wrench-fill', 'ph:flag-checkered-fill', 'ph:van-fill', 'ph:engine-fill'], pal: [4, 10, 27], pairs: ['athletic', 'stencil', 'workwear'],
    samples: [['Ridge Motors', 'Service centre', 'cog'], ['Highveld 4x4', 'Club', 'wings'], ['Shine Car Wash', 'Pretoria', 'ticket'], ['Fleet Logistics', 'Since 2009', 'horizontal'], ['Torque Garage', 'Panel & paint', 'shieldchev'], ['Rand Riders', 'Chapter 7', 'vintage']] },
  { key: 'fitness', name: 'Gym and fitness', icons: ['ph:barbell-fill', 'ph:person-simple-run-fill', 'ph:heartbeat-fill', 'ph:lightning-fill', 'ph:fire-fill', 'ph:bicycle-fill', 'ph:boxing-glove-fill', 'ph:timer-fill', 'ph:trophy-fill', 'ph:sneaker-move-fill'], pal: [22, 23, 4], pairs: ['athletic', 'condensed', 'grotesk'],
    samples: [['Iron Works Gym', 'Strength club', 'octagon'], ['Run Crew', 'Sunday 6 am', 'retro'], ['Core Studio', 'Pilates', 'pill'], ['Summit Fitness', 'Est. 2020', 'emblem'], ['Fight Club', 'Boxing', 'badge'], ['Peak Cycling', 'Team kit', 'wings']] },
  { key: 'events', name: 'Weddings and events', icons: ['ph:heart-fill', 'ph:champagne-fill', 'ph:gift-fill', 'ph:flower-fill', 'ph:confetti-fill', 'ph:camera-fill', 'ph:cake-fill', 'ph:balloon-fill', 'ph:star-fill', 'ph:music-notes-fill'], pal: [19, 12, 1], pairs: ['signature', 'elegant', 'boutique'],
    samples: [['Thabo & Lindi', '12.04.2027', 'wreathmono'], ['Bride Squad', 'Cape Town 2027', 'bunting'], ['The Mokoenas', 'Wedding', 'fleur'], ['Lerato turns 40', 'Party crew', 'retro'], ['Year-end Function', '2026', 'ticket'], ['Jacaranda Wedding', 'Irene', 'laurel']] },
  { key: 'pets', name: 'Pets and vets', icons: ['ph:paw-print-fill', 'ph:dog-fill', 'ph:cat-fill', 'ph:bone-fill', 'ph:heart-fill', 'ph:first-aid-fill', 'ph:bird-fill', 'ph:fish-simple-fill', 'ph:horse-fill', 'ph:house-fill'], pal: [6, 25, 18], pairs: ['rounded', 'bubbly', 'clean'],
    samples: [['Happy Paws', 'Grooming', 'badge'], ['Faerie Glen Vet', 'Animal hospital', 'stacked'], ['Doggy Day Care', 'Centurion', 'tape'], ['Purrfect Cattery', 'Boarding', 'arch'], ['K9 Academy', 'Dog training', 'crest'], ['Wag Walkers', 'Est. 2025', 'rosette']] },
  { key: 'tech', name: 'Tech and studios', icons: ['ph:cpu-fill', 'ph:code-fill', 'ph:rocket-launch-fill', 'ph:lightning-fill', 'ph:cube-fill', 'ph:wifi-high-fill', 'ph:globe-fill', 'ph:hexagon-fill', 'ph:infinity-fill', 'ph:circuitry-fill'], pal: [22, 27, 5], pairs: ['tech', 'grotesk', 'studio'],
    samples: [['Byte Lab', 'Software', 'initial'], ['Nexa Cloud', 'Team 2026', 'pill'], ['Orbit Digital', 'Studio', 'horizontal'], ['Hack Day', 'Pretoria 2027', 'ticket'], ['Code Club', 'Juniors', 'diamond'], ['Signal Studio', 'Design', 'ruled']] },
  { key: 'drinks', name: 'Wine, beer and spirits', icons: ['ph:wine-fill', 'ph:beer-bottle-fill', 'ph:beer-stein-fill', 'ph:martini-fill', 'ph:champagne-fill', 'ph:grains-fill', 'ph:plant-fill', 'ph:leaf-fill', 'ph:sun-fill', 'ph:drop-fill'], pal: [13, 12, 20], pairs: ['vintage', 'western', 'elegant'],
    samples: [['Klipdrift Brewing', 'Craft beer', 'vintage'], ['Stellen Hill', 'Wine estate', 'fleur'], ['Hop Valley', 'Taproom', 'stamp'], ['Jacaranda Gin', 'Small batch', 'label'], ['Highveld Distillers', 'Est. 2018', 'laurel'], ['Vine & Barrel', 'Tasting room', 'ticket']] },
  { key: 'adventure', name: 'Outdoor and adventure', icons: ['ph:mountains-fill', 'ph:tent-fill', 'ph:campfire-fill', 'ph:compass-fill', 'ph:fish-fill', 'ph:binoculars-fill', 'ph:tree-evergreen-fill', 'ph:boot-fill', 'ph:jeep-fill', 'ph:sun-horizon-fill'], pal: [2, 18, 7], pairs: ['vintage', 'workwear', 'western'],
    samples: [['Magalies Hikers', 'Since 2004', 'vintage'], ['Vaal Anglers', 'Fishing club', 'ribbonbadge'], ['Overland 4x4', 'Expeditions', 'cog'], ['Bushveld Scouts', 'Troop 12', 'shieldchev'], ['Camp Kloof', 'Est. 1999', 'sunrise'], ['Pine Ridge Trails', 'MTB', 'peak']] },
  { key: 'music', name: 'Music and arts', icons: ['ph:music-notes-fill', 'ph:guitar-fill', 'ph:microphone-stage-fill', 'ph:headphones-fill', 'ph:piano-keys-fill', 'ph:palette-fill', 'ph:paint-brush-fill', 'ph:film-slate-fill', 'ph:mask-happy-fill', 'ph:vinyl-record-fill'], pal: [24, 15, 21], pairs: ['groovy', 'deco', 'retro'],
    samples: [['Soweto Sound', 'Records', 'badge'], ['Jazz on the Lawn', '2027', 'postage'], ['Studio Nkosi', 'Art school', 'initial'], ['Youth Choir', 'Est. 1985', 'laurel'], ['The Groove', 'Live music', 'retro'], ['Dance Academy', 'Ballet & modern', 'script']] },
  { key: 'retail', name: 'Shop and fashion', icons: ['ph:shopping-bag-fill', 'ph:t-shirt-fill', 'ph:diamond-fill', 'ph:crown-simple-fill', 'ph:storefront-fill', 'ph:tag-fill', 'ph:sparkle-fill', 'ph:scissors-fill', 'ph:sneaker-fill', 'ph:flower-fill'], pal: [4, 8, 3], pairs: ['boutique', 'studio', 'corporate'],
    samples: [['Atelier Rose', 'Boutique', 'script'], ['Fynbos & Co', 'Goods', 'wordmark'], ['Kasi Kicks', 'Streetwear', 'badge'], ['Lux Lane', 'Jewellery', 'initial'], ['Thread & Needle', 'Alterations', 'swing'], ['Kasi Collective', 'Drop 01', 'ticket']] },
];

/* ---------- Layouts ----------
   Each returns parts on the 1000 by 1000 board. Text carries a hint the studio resolves once the font is loaded:
   fit (widest it may be), arc (sit on a circle) or left (start here). The studio then centres the whole design. */
const ink = (c) => ({ kind: 'solid', c: [c] });
const SKIP = /^(the|and|&|of|for|co\.?)$/i;
export const initials = (name) => {
  const w = name.replace(/[’']s\b/g, '').split(/\s+/).filter((x) => x && !SKIP.test(x));
  if (w.length === 1 && /^[A-Z]{2,3}$/.test(w[0])) return w[0];
  return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] || 'A')[0]).toUpperCase();
};
const say = (t, s) => (s.up ? t.toUpperCase() : t);
function text(t, s, size, x, y, colour, hint) { return { type: 'text', text: say(t, s), font: s.font, weight: s.weight, size, spacing: s.spacing, curve: 0, lead: 1.1, x, y, fill: ink(colour), ...hint }; }
const shape = (name, x, y, w, colour) => ({ type: 'shape', name, x, y, w, fill: ink(colour) });
const icon = (name, x, y, w, colour) => ({ type: 'icon', name, x, y, w, fill: ink(colour) });
// Curved lettering never uses a script face.
const arcFace = (pair) => (pair.script ? { ...pair.s, spacing: 0.16 } : { ...pair.h, up: true, spacing: Math.max(0.08, pair.h.spacing) });

export const LAYOUTS = {
  stacked: { name: 'Stacked', group: 'Wordmarks', make: ({ name, tag, icon: ic }, pair, [d, a]) => [
    ic && icon(ic, 500, 300, 250, a),
    text(name, pair.h, 140, 500, 540, d, { fit: 840 }),
    tag && text(tag, pair.s, 46, 500, 655, a === '#ffffff' ? d : a, { fit: 640 }),
  ] },
  horizontal: { name: 'Side by side', group: 'Wordmarks', make: ({ name, tag, icon: ic }, pair, [d, a]) => [
    ic && icon(ic, 210, 500, 230, a),
    text(name, pair.h, 120, 0, tag ? 468 : 500, d, { fit: 560, left: ic ? 360 : 220 }),
    tag && text(tag, pair.s, 40, 0, 560, d, { fit: 540, left: ic ? 364 : 224 }),
  ] },
  wordmark: { name: 'Wordmark', group: 'Wordmarks', make: ({ name, tag }, pair, [d, a]) => [
    text(name, pair.h, 160, 500, 460, d, { fit: 880 }),
    shape(pair.script ? 'Flourish' : 'Star divider', 500, 575, 380, a),
    tag && text(tag, pair.s, 44, 500, 650, d, { fit: 640 }),
  ] },
  script: { name: 'Script', group: 'Script', make: ({ name, tag }, pair, [d, a]) => [
    text(name, pair.script ? pair.h : { font: 'Yellowtail', weight: 400, spacing: 0, up: false }, 190, 500, 450, d, { fit: 880 }),
    shape('Flourish', 500, 600, 460, a),
    tag && text(tag, pair.s, 44, 500, 680, d, { fit: 600 }),
  ] },
  badge: { name: 'Round badge', group: 'Badges', make: ({ name, tag, icon: ic }, pair, [d, a]) => [
    shape('Badge ring', 500, 500, 820, d),
    text(name, arcFace(pair), 74, 500, 200, d, { arc: { cx: 500, cy: 500, r: 310, top: true, span: 150 } }),
    tag ? text(tag, { ...pair.s, up: true }, 46, 500, 780, a, { arc: { cx: 500, cy: 500, r: 310, top: false, span: 100 } }) : shape('Three stars', 500, 800, 200, a),
    ic ? icon(ic, 500, 500, 270, a) : text(initials(name), pair.h, 200, 500, 510, a, { fit: 380 }),
  ] },
  seal: { name: 'Seal', group: 'Badges', make: ({ name, tag, icon: ic }, pair, [d, a, l]) => [
    shape('Scalloped seal', 500, 500, 860, d),
    shape('Badge ring', 500, 500, 700, l),
    text(name, arcFace(pair), 60, 500, 240, l, { arc: { cx: 500, cy: 500, r: 262, top: true, span: 150 } }),
    tag ? text(tag, { ...pair.s, up: true }, 40, 500, 760, l, { arc: { cx: 500, cy: 500, r: 262, top: false, span: 100 } }) : shape('Three stars', 500, 750, 170, l),
    ic ? icon(ic, 500, 500, 230, a) : text(initials(name), pair.h, 170, 500, 510, a, { fit: 300 }),
  ] },
  patch: { name: 'Oval patch', group: 'Patches', make: ({ name, tag, icon: ic }, pair, [d, a, l]) => [
    shape('Solid oval', 500, 500, 900, d),
    shape('Double oval', 500, 500, 820, l),
    ic && icon(ic, 500, tag ? 382 : 400, 150, a),
    text(name, pair.script ? pair.h : arcFace(pair), 96, 500, ic ? 518 : 480, l, { fit: 580 }),
    tag && text(tag, { ...pair.s, up: true }, 36, 500, ic ? 608 : 580, a, { fit: 420 }),
  ] },
  crest: { name: 'Crest', group: 'Crests', make: ({ name, tag, icon: ic }, pair, [d, a, l]) => [
    shape('Solid shield', 500, 420, 540, d),
    shape('Shield outline', 500, 420, 500, a),
    ic ? icon(ic, 500, 395, 220, l) : text(initials(name), pair.h, 180, 500, 410, l, { fit: 300 }),
    shape('Banner', 500, 760, 760, a),
    text(name, arcFace(pair), 62, 500, 768, d, { fit: 470 }),
    tag && text(tag, { ...pair.s, up: true }, 36, 500, 880, d, { fit: 520 }),
  ] },
  emblem: { name: 'Hexagon emblem', group: 'Crests', make: ({ name, tag, icon: ic }, pair, [d, a]) => [
    shape('Hexagon', 500, 500, 780, d),
    ic ? icon(ic, 500, 405, 240, a) : text(initials(name), pair.h, 170, 500, 410, a, { fit: 300 }),
    text(name, arcFace(pair), 72, 500, 600, d, { fit: 470 }),
    tag && text(tag, { ...pair.s, up: true }, 34, 500, 680, a, { fit: 380 }),
  ] },
  arch: { name: 'Arch', group: 'Crests', make: ({ name, tag, icon: ic }, pair, [d, a, l]) => [
    shape('Solid arch', 500, 380, 520, d),
    ic ? icon(ic, 500, 410, 220, l) : text(initials(name), pair.h, 170, 500, 420, l, { fit: 300 }),
    text(name, pair.h, 110, 500, 730, d, { fit: 760 }),
    tag && text(tag, pair.s, 40, 500, 830, a, { fit: 560 }),
  ] },
  vintage: { name: 'Vintage rope', group: 'Badges', make: ({ name, tag, icon: ic }, pair, [d, a]) => [
    shape('Rope ring', 500, 500, 880, d),
    text(name, arcFace(pair), 62, 500, 200, d, { arc: { cx: 500, cy: 500, r: 330, top: true, span: 128 } }),
    tag && text(tag, { ...pair.s, up: true }, 40, 500, 800, a, { arc: { cx: 500, cy: 500, r: 330, top: false, span: 84 } }),
    shape('Star', 170, 500, 48, a), shape('Star', 830, 500, 48, a),
    ic ? icon(ic, 500, 500, 280, a) : text(initials(name), pair.h, 190, 500, 510, a, { fit: 320 }),
  ] },
  stamp: { name: 'Scalloped stamp', group: 'Badges', make: ({ name, tag, icon: ic }, pair, [d, a, l]) => [
    shape('Stamp', 500, 500, 860, d),
    text(name, arcFace(pair), 58, 500, 220, l, { arc: { cx: 500, cy: 500, r: 272, top: true, span: 140 } }),
    tag ? text(tag, { ...pair.s, up: true }, 38, 500, 780, l, { arc: { cx: 500, cy: 500, r: 272, top: false, span: 96 } }) : shape('Three stars', 500, 750, 170, l),
    ic ? icon(ic, 500, 500, 230, a) : text(initials(name), pair.h, 170, 500, 510, a, { fit: 300 }),
  ] },
  ribbonbadge: { name: 'Badge and ribbon', group: 'Badges', make: ({ name, tag, icon: ic }, pair, [d, a, l]) => [
    shape('Solid circle', 500, 430, 680, d),
    tag && text(tag, { ...pair.s, up: true }, 36, 500, 230, l, { fit: 360 }),
    ic ? icon(ic, 500, 410, 240, l) : text(initials(name), pair.h, 180, 500, 420, l, { fit: 300 }),
    shape('Straight ribbon', 500, 700, 940, a),
    text(name, arcFace(pair), 84, 500, 682, d, { fit: 600 }),
  ] },
  rosette: { name: 'Rosette', group: 'Badges', make: ({ name, tag, icon: ic }, pair, [d, a]) => [
    shape('Rosette', 500, 420, 640, a),
    ic ? icon(ic, 500, 350, 170, d) : text(initials(name), pair.h, 150, 500, 360, d, { fit: 200 }),
    text(name, arcFace(pair), 80, 500, 820, d, { fit: 820 }),
    tag && text(tag, { ...pair.s, up: true }, 36, 500, 900, a, { fit: 560 }),
  ] },
  cog: { name: 'Gear', group: 'Badges', make: ({ name, tag, icon: ic }, pair, [d, a]) => [
    shape('Cog ring', 500, 400, 640, d),
    ic ? icon(ic, 500, 400, 230, a) : text(initials(name), pair.h, 160, 500, 410, a, { fit: 240 }),
    text(name, arcFace(pair), 84, 500, 820, d, { fit: 820 }),
    tag && text(tag, { ...pair.s, up: true }, 38, 500, 905, a, { fit: 560 }),
  ] },
  tape: { name: 'Name patch', group: 'Patches', make: ({ name, tag }, pair, [d, a, l]) => [
    shape('Name tape', 500, 500, 880, d),
    text(name, pair.h, 130, 500, tag ? 468 : 500, l, { fit: 700 }),
    tag && text(tag, { ...pair.s, up: true }, 38, 500, 585, a, { fit: 520 }),
  ] },
  ticket: { name: 'Ticket', group: 'Patches', make: ({ name, tag }, pair, [d, a, l]) => [
    shape('Ticket', 500, 500, 900, d),
    text(name, pair.h, 120, 500, tag ? 468 : 500, l, { fit: 620 }),
    tag && text(tag, { ...pair.s, up: true }, 38, 500, 585, a, { fit: 520 }),
  ] },
  label: { name: 'Label', group: 'Patches', make: ({ name, tag }, pair, [d, a, l]) => [
    shape('Three stars', 500, 290, 220, a),
    shape('Label tag', 500, 500, 920, d),
    text(name, pair.h, 110, 500, 500, l, { fit: 640 }),
    tag && text(tag, { ...pair.s, up: true }, 40, 500, 720, d, { fit: 600 }),
  ] },
  octagon: { name: 'Octagon patch', group: 'Patches', make: ({ name, tag, icon: ic }, pair, [d, a, l]) => [
    shape('Solid octagon', 500, 500, 760, d),
    shape('Octagon frame', 500, 500, 700, l),
    ic && icon(ic, 500, tag ? 370 : 380, 180, a),
    text(name, arcFace(pair), 80, 500, ic ? 520 : 490, l, { fit: 520 }),
    tag && text(tag, { ...pair.s, up: true }, 34, 500, ic ? 610 : 580, a, { fit: 400 }),
  ] },
  postage: { name: 'Postage stamp', group: 'Patches', make: ({ name, tag, icon: ic }, pair, [d, a]) => [
    shape('Postage stamp', 500, 470, 700, d),
    ic ? icon(ic, 500, 400, 170, a) : text(initials(name), pair.h, 130, 500, 410, a, { fit: 240 }),
    text(name, pair.h, 64, 500, 555, d, { fit: 360 }),
    tag && text(tag, { ...pair.s, up: true }, 28, 500, 622, a, { fit: 320 }),
  ] },
  pill: { name: 'Pill', group: 'Patches', make: ({ name, tag }, pair, [d, a]) => [
    shape('Pill outline', 500, 500, 900, d),
    text(name, pair.h, 120, 500, 500, d, { fit: 640 }),
    tag && text(tag, { ...pair.s, up: true }, 38, 500, 720, a, { fit: 560 }),
  ] },
  swing: { name: 'Swing tag', group: 'Patches', make: ({ name, tag, icon: ic }, pair, [d, a, l]) => [
    shape('Swing tag', 500, 500, 700, d),
    ic && icon(ic, 500, 410, 130, a),
    text(name, pair.h, 120, 500, ic ? 545 : 520, l, { fit: 420 }),
    tag && text(tag, { ...pair.s, up: true }, 36, 500, ic ? 640 : 615, l, { fit: 380 }),
  ] },
  shieldchev: { name: 'Chevron shield', group: 'Crests', make: ({ name, tag }, pair, [d, a, l]) => [
    shape('Chevron shield', 500, 440, 540, d),
    text(initials(name), { ...pair.h, up: true }, 110, 500, 282, l, { fit: 240 }),
    text(name, arcFace(pair), 80, 500, 800, d, { fit: 800 }),
    tag && text(tag, { ...pair.s, up: true }, 38, 500, 890, a, { fit: 560 }),
  ] },
  laurel: { name: 'Laurel and ribbon', group: 'Crests', make: ({ name, tag, icon: ic }, pair, [d, a, l]) => [
    shape('Laurel wreath', 500, 400, 680, a),
    ic ? icon(ic, 500, 400, 250, d) : text(initials(name), pair.h, 200, 500, 410, d, { fit: 300 }),
    shape('Swallowtail', 500, 740, 860, d),
    text(name, arcFace(pair), 70, 500, 740, l, { fit: 560 }),
    tag && text(tag, { ...pair.s, up: true }, 36, 500, 880, d, { fit: 520 }),
  ] },
  wings: { name: 'Wings', group: 'Crests', make: ({ name, tag, icon: ic }, pair, [d, a]) => [
    shape('Wings', 500, 420, 900, a),
    ic ? icon(ic, 500, 455, 130, d) : text(initials(name), pair.h, 120, 500, 462, d, { fit: 130 }),
    text(name, arcFace(pair), 80, 500, 760, d, { fit: 820 }),
    tag && text(tag, { ...pair.s, up: true }, 38, 500, 850, a, { fit: 560 }),
  ] },
  sheriff: { name: 'Star badge', group: 'Crests', make: ({ name, tag }, pair, [d, a]) => [
    shape('Sheriff star', 500, 400, 640, a),
    text(initials(name), { ...pair.h, up: true }, 90, 500, 405, d, { fit: 140 }),
    text(name, arcFace(pair), 80, 500, 800, d, { fit: 820 }),
    tag && text(tag, { ...pair.s, up: true }, 38, 500, 890, a, { fit: 560 }),
  ] },
  diamond: { name: 'Diamond', group: 'Crests', make: ({ name, tag, icon: ic }, pair, [d, a, l]) => [
    shape('Solid diamond', 500, 420, 640, d),
    ic ? icon(ic, 500, 420, 230, l) : text(initials(name), pair.h, 170, 500, 430, l, { fit: 230 }),
    text(name, arcFace(pair), 72, 500, 820, d, { fit: 820 }),
    tag && text(tag, { ...pair.s, up: true }, 36, 500, 900, a, { fit: 560 }),
  ] },
  peak: { name: 'Mountain hexagon', group: 'Crests', make: ({ name, tag }, pair, [d, a, l]) => [
    shape('Solid hexagon', 500, 430, 640, d),
    shape('Mountains', 500, 450, 380, l),
    text(name, arcFace(pair), 76, 500, 820, d, { fit: 820 }),
    tag && text(tag, { ...pair.s, up: true }, 36, 500, 900, a, { fit: 560 }),
  ] },
  horseshoe: { name: 'Horseshoe', group: 'Crests', make: ({ name, tag, icon: ic }, pair, [d, a]) => [
    shape('Horseshoe', 500, 400, 520, a),
    ic ? icon(ic, 500, 372, 140, d) : text(initials(name), pair.h, 120, 500, 380, d, { fit: 150 }),
    text(name, arcFace(pair), 80, 500, 800, d, { fit: 820 }),
    tag && text(tag, { ...pair.s, up: true }, 38, 500, 885, a, { fit: 560 }),
  ] },
  fleur: { name: 'Fleur-de-lis', group: 'Crests', make: ({ name, tag }, pair, [d, a]) => [
    shape('Fleur-de-lis', 500, 280, 300, a),
    text(name, pair.h, 140, 500, 560, d, { fit: 840 }),
    shape('Divider', 500, 660, 420, a),
    tag && text(tag, { ...pair.s, up: true }, 42, 500, 730, d, { fit: 600 }),
  ] },
  ruled: { name: 'Between rules', group: 'Wordmarks', make: ({ name, tag }, pair, [d, a]) => [
    shape('Star', 500, 265, 70, a),
    shape('Double rule', 500, 345, 760, d),
    text(name, pair.h, 150, 500, 470, d, { fit: 820 }),
    shape('Double rule', 500, 595, 760, d),
    tag && text(tag, { ...pair.s, up: true }, 44, 500, 675, a, { fit: 620 }),
  ] },
  sunrise: { name: 'Sunrise', group: 'Wordmarks', make: ({ name, tag }, pair, [d, a]) => [
    shape('Sunrise', 500, 330, 560, a),
    text(name, pair.h, 130, 500, 560, d, { fit: 840 }),
    shape('Double rule', 500, 650, 680, d),
    tag && text(tag, { ...pair.s, up: true }, 42, 500, 720, a, { fit: 600 }),
  ] },
  varsity: { name: 'Varsity arch', group: 'Wordmarks', make: ({ name, tag, icon: ic }, pair, [d, a]) => [
    text(name, { ...pair.h, up: true }, 110, 500, 300, d, { fit: 860, curve: 34 }),
    ic ? icon(ic, 500, 540, 280, a) : text(initials(name), pair.h, 300, 500, 560, a, { fit: 420 }),
    shape('Star divider', 500, 760, 520, d),
    tag && text(tag, { ...pair.s, up: true }, 46, 500, 840, d, { fit: 560 }),
  ] },
  initial: { name: 'Initial and name', group: 'Monograms', make: ({ name, tag }, pair, [d, a, l]) => [
    shape('Solid circle', 250, 500, 360, d),
    text(initials(name), pair.script ? pair.h : { ...pair.h, up: true }, 170, 250, 510, l, { fit: 220 }),
    text(name, pair.h, 110, 0, tag ? 468 : 500, d, { fit: 520, left: 480 }),
    tag && text(tag, pair.s, 40, 0, 560, a, { fit: 500, left: 484 }),
  ] },
  wreathmono: { name: 'Wreath monogram', group: 'Monograms', make: ({ name, tag }, pair, [d, a]) => [
    shape('Wreath ring', 500, 480, 760, a),
    text(initials(name), pair.script ? pair.h : { ...pair.h, up: true }, 260, 500, 500, d, { fit: 380 }),
    text(name.length > 3 ? name : (tag || name), { ...pair.s, up: true }, 44, 500, 940, d, { fit: 640 }),
  ] },
  retro: { name: 'Retro script', group: 'Script', make: ({ name, tag }, pair, [d, a]) => [
    text(name, pair.script ? pair.h : { font: 'Yellowtail', weight: 400, spacing: 0, up: false }, 200, 500, 440, d, { fit: 860, rot: -8 }),
    shape('Swash', 520, 575, 640, a),
    tag && text(tag, { ...pair.s, up: true }, 42, 600, 670, d, { fit: 460 }),
  ] },
  bunting: { name: 'Bunting', group: 'Script', make: ({ name, tag }, pair, [d, a]) => [
    shape('Bunting', 500, 250, 860, a),
    text(name, pair.script ? pair.h : { font: 'Dancing Script', weight: 700, spacing: 0, up: false }, 180, 500, 520, d, { fit: 860 }),
    tag && text(tag, { ...pair.s, up: true }, 44, 500, 680, a, { fit: 600 }),
  ] },
  monogram: { name: 'Monogram', group: 'Monograms', make: ({ name, tag }, pair, [d, a]) => [
    shape('Laurel wreath', 500, 470, 720, a),
    text(initials(name), pair.script ? pair.h : { ...pair.h, up: true }, 270, 500, 490, d, { fit: 380 }),
    text(name.length > 3 ? name : (tag || name), pair.s, 46, 500, 900, d, { fit: 640 }),
  ] },
};
export const GROUP_NAMES = ['All', 'Badges', 'Patches', 'Crests', 'Monograms', 'Wordmarks', 'Script'];
/* Layouts that only suit some kinds of business. The rest suit any. */
const ONLY = {
  sheriff: ['security'], bunting: ['family', 'events', 'church', 'food'], horseshoe: ['farm', 'adventure', 'family', 'events', 'pets'],
  wings: ['motor', 'security', 'sport', 'fitness', 'adventure'], cog: ['trades', 'motor', 'tech', 'business', 'fitness'],
  fleur: ['school', 'church', 'lodge', 'drinks', 'events', 'family', 'retail'], peak: ['sport', 'adventure', 'lodge', 'farm', 'fitness'],
  sunrise: ['lodge', 'farm', 'church', 'adventure', 'health', 'drinks', 'business'], swing: ['retail', 'family', 'food', 'events', 'drinks'],
  varsity: ['school', 'sport', 'fitness', 'church'], rosette: ['sport', 'school', 'farm', 'food', 'family', 'pets'],
};

const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];
/** One design from a brief, a layout, a pair and a palette. */
export function design({ name, tag, icon: ic, layout, pair, palette, title }) {
  const L = LAYOUTS[layout], P_ = PAIRS[pair], C = PALETTES[palette][1];
  // Second lines start at a size that stitches on a small chest logo; a long one still shrinks to fit its space.
  const els = L.make({ name, tag, icon: ic }, P_, C).filter(Boolean).map((e) => (e.type === 'text' && e.size < 56 ? { ...e, size: 56 } : e));
  // make: what the design was made from, so the studio can vary one part of it (layout, fonts or colours) and keep the rest.
  return { name: title || `${L.name}, ${P_.name.toLowerCase()} type`, layout, group: L.group, pair, palette, els, make: { name, tag, icon: ic, layout, pair, palette } };
}

/* Variations: the same design with one part changed. Each choice walks through a fixed shuffled order, so tapping again
   keeps giving new ones; the kinds that suit the business and the style come first. what: layout, fonts, colours or all. */
const order = (list, salt) => list.map((x, i) => [x, (Math.sin((i + 1) * 12.9898 + salt * 78.233) * 43758.5453) % 1]).sort((a, b) => a[1] - b[1]).map(([x]) => x);
const walk = (first, rest, cur, salt) => { const l = [...order(first, salt), ...order(rest.filter((x) => !first.includes(x)), salt + 1)]; return l[(l.indexOf(cur) + 1) % l.length]; };
const any = (list, cur) => { const l = list.filter((x) => x !== cur); return l.length ? l[Math.floor(Math.random() * l.length)] : cur; };
export function variant(make, what, salt = 0) {
  const S = SECTORS.find((s) => s.key === make.sector) || SECTORS[0], m = { ...make };
  const layouts = Object.keys(LAYOUTS).filter((k) => !ONLY[k] || ONLY[k].includes(S.key));
  const pairs = Object.keys(PAIRS), mine = [...(STYLE_PAIRS[make.style] || []), ...S.pairs], pals = PALETTES.map((_, i) => i);
  if (what === 'layout') m.layout = walk(layouts, [], m.layout, salt);
  if (what === 'fonts') m.pair = walk(mine, pairs, m.pair, salt);
  if (what === 'colours') m.palette = walk(S.pal, pals, m.palette, salt);
  if (what === 'all') {
    m.layout = any(layouts, m.layout); m.pair = any(Math.random() < 0.7 ? mine : pairs, m.pair); m.palette = any(Math.random() < 0.6 ? S.pal : pals, m.palette);
    if (m.icon && S.icons.includes(m.icon)) m.icon = any(S.icons, m.icon);
  }
  return m;
}

/** Twelve ideas for a brief. seed moves through the combinations, so "More ideas" gives new ones. */
export function ideas({ name, tag, sector, style }, seed = 0) {
  const S = SECTORS.find((s) => s.key === sector) || SECTORS[0];
  const pairs = style && style !== 'any' ? STYLE_PAIRS[style] : S.pairs;
  const kinds = Object.keys(LAYOUTS).filter((k) => !ONLY[k] || ONLY[k].includes(S.key)), out = [];
  for (let i = 0; i < 12; i++) {
    const n = seed * 12 + i;
    out.push(design({ name, tag, icon: pick(S.icons, n * 7 + seed), layout: pick(kinds, n * 5 + seed * 3), pair: pick(pairs, i + seed), palette: pick(S.pal, Math.floor(n / 2) + seed) }));
  }
  return out;
}

/** The template library: three samples for each kind of business, in its own pairs and palettes. */
export const LIBRARY = SECTORS.flatMap((S) => S.samples.map(([name, tag, layout], i) => {
  const make = { name, tag, icon: S.icons[i * 3 % S.icons.length], layout, pair: S.pairs[i % S.pairs.length], palette: S.pal[i % S.pal.length] };
  return { ...design({ ...make, title: name }), sector: S.key, make };
}));

/* Icons to browse by topic: solid shapes from open-licence sets, chosen to stitch well. */
export const ICON_TOPICS = [
  ['Animals', ['fluent-emoji-high-contrast:lion', 'fluent-emoji-high-contrast:elephant', 'fluent-emoji-high-contrast:rhinoceros', 'fluent-emoji-high-contrast:giraffe', 'fluent-emoji-high-contrast:zebra', 'fluent-emoji-high-contrast:leopard', 'fluent-emoji-high-contrast:deer', 'ph:horse-fill', 'ph:cow-fill', 'ph:dog-fill', 'ph:cat-fill', 'ph:paw-print-fill', 'ph:bird-fill', 'fluent-emoji-high-contrast:eagle', 'fluent-emoji-high-contrast:owl', 'ph:fish-fill', 'fluent-emoji-high-contrast:honeybee', 'ph:butterfly-fill', 'ph:rabbit-fill', 'fluent-emoji-high-contrast:bear', 'fluent-emoji-high-contrast:wolf', 'fluent-emoji-high-contrast:fox', 'fluent-emoji-high-contrast:snake', 'fluent-emoji-high-contrast:turtle', 'fluent-emoji-high-contrast:crab', 'fluent-emoji-high-contrast:dolphin', 'fluent-emoji-high-contrast:whale', 'fluent-emoji-high-contrast:rooster', 'fluent-emoji-high-contrast:pig', 'mdi:sheep', 'fluent-emoji-high-contrast:goat', 'fluent-emoji-high-contrast:monkey']],
  ['Nature', ['ph:tree-fill', 'mdi:pine-tree', 'ph:tree-palm-fill', 'ph:leaf-fill', 'ph:flower-fill', 'fluent-emoji-high-contrast:rose', 'ph:flower-tulip-fill', 'fluent-emoji-high-contrast:sunflower', 'ph:cactus-fill', 'ph:mountains-fill', 'ph:sun-fill', 'ph:moon-fill', 'ph:star-fill', 'ph:cloud-fill', 'mdi:waves', 'mdi:water-drop', 'ph:fire-fill', 'ph:snowflake-fill', 'ph:lightning-fill', 'ph:rainbow-fill', 'fluent-emoji-high-contrast:seedling', 'fluent-emoji-high-contrast:mushroom', 'ph:feather-fill', 'ph:clover-fill', 'ph:grains-fill']],
  ['Sport', ['ph:soccer-ball-fill', 'fluent-emoji-high-contrast:rugby-football', 'ph:cricket-fill', 'ph:tennis-ball-fill', 'ph:golf-fill', 'ph:basketball-fill', 'ph:volleyball-fill', 'ph:hockey-fill', 'fluent-emoji-high-contrast:man-running', 'fluent-emoji-high-contrast:person-biking', 'mdi:swim', 'ph:boxing-glove-fill', 'ph:trophy-fill', 'ph:medal-fill', 'mingcute:whistle-fill', 'mdi:dumbbell', 'mdi:karate', 'mdi:horse-riding', 'fluent-emoji-high-contrast:fishing-pole', 'ph:target-fill', 'fluent-emoji-high-contrast:chess-pawn', 'ph:baseball-fill', 'fluent-emoji-high-contrast:skateboard', 'fluent-emoji-high-contrast:man-surfing', 'ph:person-simple-ski-fill']],
  ['Food and drink', ['ph:coffee-fill', 'ph:tea-bag-fill', 'ph:cake-fill', 'fluent-emoji-high-contrast:cupcake', 'ph:bread-fill', 'fluent-emoji-high-contrast:croissant', 'ph:pizza-fill', 'ph:hamburger-fill', 'mdi:grill', 'ph:chef-hat-fill', 'ph:fork-knife-fill', 'ph:wine-fill', 'ph:beer-stein-fill', 'fluent-emoji-high-contrast:cocktail-glass', 'mdi:bottle-wine', 'fluent-emoji-high-contrast:grapes', 'ph:apple-logo-fill', 'fluent-emoji-high-contrast:lemon', 'fluent-emoji-high-contrast:cherry-blossom', 'ph:ice-cream-fill', 'ph:cookie-fill', 'fluent-emoji-high-contrast:doughnut', 'ph:egg-fill', 'ph:cheese-fill', 'mdi:food-steak', 'ph:cooking-pot-fill', 'fluent-emoji-high-contrast:honey-pot']],
  ['Trades and tools', ['ph:hammer-fill', 'ph:wrench-fill', 'ph:screwdriver-fill', 'fluent-emoji-high-contrast:carpentry-saw', 'mingcute:drill-fill', 'ph:paint-roller-fill', 'ph:paint-brush-fill', 'ph:hard-hat-fill', 'ph:toolbox-fill', 'ph:gear-fill', 'ph:plug-fill', 'ph:pipe-fill', 'mdi:faucet', 'ph:house-fill', 'ph:building-fill', 'ph:crane-fill', 'ph:truck-fill', 'ph:ladder-fill', 'ph:ruler-fill', 'ph:scissors-fill', 'fluent-emoji-high-contrast:sewing-needle', 'temaki:needle-and-spool', 'ph:axe-fill', 'ph:shovel-fill', 'temaki:brick-trowel', 'ph:bulldozer-fill']],
  ['Motor and travel', ['ph:car-fill', 'fluent-emoji-high-contrast:pickup-truck', 'ph:bus-fill', 'ph:motorcycle-fill', 'ph:bicycle-fill', 'ph:airplane-fill', 'ph:sailboat-fill', 'ph:anchor-fill', 'ph:train-fill', 'ph:tractor-fill', 'ph:steering-wheel-fill', 'ph:tire-fill', 'mingcute:gas-station-fill', 'ph:road-horizon-fill', 'ph:map-pin-fill', 'ph:compass-fill', 'mdi:racing-helmet', 'ph:rocket-fill', 'ph:flag-checkered-fill', 'ph:suitcase-fill', 'ph:globe-fill', 'mingcute:caravan-fill', 'ph:tent-fill', 'ph:binoculars-fill']],
  ['Health and beauty', ['ph:tooth-fill', 'ph:heartbeat-fill', 'ph:stethoscope-fill', 'ph:first-aid-fill', 'ph:pill-fill', 'ph:flower-lotus-fill', 'mdi:spa', 'fluent-emoji-high-contrast:lipstick', 'fluent-emoji-high-contrast:nail-polish', 'ph:hair-dryer-fill', 'ph:sparkle-fill', 'ph:hand-heart-fill', 'ph:eye-fill', 'fluent-emoji-high-contrast:mirror', 'mdi:face-woman-shimmer', 'mingcute:yoga-fill', 'ph:bathtub-fill', 'icon-park-solid:perfume', 'fluent-emoji-high-contrast:barber-pole', 'mdi:local-pharmacy', 'ph:brain-fill', 'ph:baby-fill']],
  ['School and learning', ['ph:book-fill', 'ph:graduation-cap-fill', 'ph:pencil-fill', 'ph:apple-logo-fill', 'ph:globe-fill', 'ph:atom-fill', 'ph:microscope-fill', 'ph:lightbulb-fill', 'ph:backpack-fill', 'ph:music-note-fill', 'ph:palette-fill', 'ph:chalkboard-fill', 'fluent-emoji-high-contrast:owl', 'ph:calculator-fill', 'ph:flask-fill', 'ph:trophy-fill', 'ph:star-fill', 'ph:puzzle-piece-fill', 'mdi:abc', 'fluent-emoji-high-contrast:school', 'ph:certificate-fill', 'ph:laptop-fill']],
  ['Faith and community', ['ph:church-fill', 'ph:cross-fill', 'fluent-emoji-high-contrast:dove', 'ph:hands-praying-fill', 'fluent-emoji-high-contrast:candle', 'mdi:bible', 'ph:heart-fill', 'fluent-emoji-high-contrast:people-hugging', 'ph:hand-heart-fill', 'ph:handshake-fill', 'ph:crown-fill', 'ph:mosque-fill', 'ph:star-of-david-fill', 'mingcute:home-1-fill', 'ph:sun-fill', 'fluent-emoji-high-contrast:baby-angel', 'ph:bell-fill', 'ph:fish-fill']],
  ['Celebrations', ['ph:gift-fill', 'ph:balloon-fill', 'fluent-emoji-high-contrast:birthday-cake', 'fluent-emoji-high-contrast:party-popper', 'ph:bell-ringing-fill', 'ph:champagne-fill', 'ph:heart-fill', 'ph:star-fill', 'ph:crown-fill', 'ph:confetti-fill', 'ph:camera-fill', 'ph:calendar-fill', 'fluent-emoji-high-contrast:ribbon', 'fluent-emoji-high-contrast:christmas-tree', 'ph:baby-fill', 'ph:music-note-fill', 'fluent-emoji-high-contrast:fireworks', 'mingcute:cake-slice-fill', 'fluent-emoji-high-contrast:bouquet']],
  ['Security and safety', ['ph:shield-check-fill', 'ph:shield-star-fill', 'ph:lock-fill', 'ph:key-fill', 'ph:eye-fill', 'ph:security-camera-fill', 'ph:siren-fill', 'mdi:police-badge', 'ph:police-car-fill', 'ph:flashlight-fill', 'ph:fingerprint-fill', 'ph:dog-fill', 'ph:fire-extinguisher-fill', 'ph:first-aid-fill', 'ph:alarm-fill', 'ph:radio-fill', 'mdi:gate', 'ph:binoculars-fill', 'fluent-emoji-high-contrast:safety-vest', 'ph:shield-fill']],
  ['Business', ['ph:briefcase-fill', 'ph:buildings-fill', 'ph:handshake-fill', 'ph:chart-bar-fill', 'ph:globe-fill', 'ph:target-fill', 'ph:rocket-fill', 'ph:lightbulb-fill', 'ph:gear-fill', 'ph:money-fill', 'ph:coin-fill', 'ph:bank-fill', 'ph:scales-fill', 'ph:pen-fill', 'ph:laptop-fill', 'ph:phone-fill', 'fluent-emoji-high-contrast:e-mail', 'ph:shopping-bag-fill', 'ph:storefront-fill', 'ph:tag-fill', 'ph:diamond-fill', 'ph:crown-fill', 'ph:key-fill', 'ph:compass-fill']],
  ['Music and arts', ['ph:music-note-fill', 'ph:guitar-fill', 'ph:microphone-fill', 'ph:headphones-fill', 'ph:piano-keys-fill', 'fluent-emoji-high-contrast:drum', 'ph:palette-fill', 'ph:paint-brush-fill', 'ph:camera-fill', 'ph:film-reel-fill', 'fluent-emoji-high-contrast:violin', 'fluent-emoji-high-contrast:trumpet', 'ph:vinyl-record-fill', 'fluent-emoji-high-contrast:ballet-shoes', 'ph:pencil-fill', 'ph:scissors-fill']],
  ['Symbols', ['ph:star-fill', 'ph:heart-fill', 'ph:shield-fill', 'ph:crown-fill', 'ph:diamond-fill', 'ph:infinity-fill', 'ph:anchor-fill', 'ph:compass-fill', 'ph:key-fill', 'ph:flag-fill', 'ph:lightning-fill', 'ph:flame-fill', 'ph:eye-fill', 'ph:hand-fill', 'ph:arrow-up-fill', 'ph:target-fill', 'ph:sparkle-fill', 'ph:sun-fill', 'ph:moon-fill', 'ph:hexagon-fill', 'ph:circle-fill', 'ph:triangle-fill', 'ph:check-fill', 'ph:peace-fill', 'ph:yin-yang-fill', 'ph:clover-fill']],
];
