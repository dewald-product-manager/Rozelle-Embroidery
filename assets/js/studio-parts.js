/* Parts for the logo studio: ornaments drawn for thread, starter designs, and garments to try a design on.
   Everything here is our own drawing, free to use in any design made with the studio. */

const { PI, sin, cos } = Math;
const f = (n) => Math.round(n * 10) / 10;
const svg = (body, vb = '0 0 200 200') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`;
const ring = (r1, r2, cx = 100, cy = 100) => `M${cx - r1} ${cy}a${r1} ${r1} 0 1 0 ${r1 * 2} 0a${r1} ${r1} 0 1 0 ${-r1 * 2} 0ZM${cx - r2} ${cy}a${r2} ${r2} 0 1 1 ${r2 * 2} 0a${r2} ${r2} 0 1 1 ${-r2 * 2} 0Z`;
const leaf = (x, y, a, l, w) => {
  const c = cos(a), s = sin(a), p = (u, v) => `${f(x + c * u - s * v)} ${f(y + s * u + c * v)}`;
  return `M${p(0, 0)}C${p(l * 0.3, -w)} ${p(l * 0.75, -w * 0.9)} ${p(l, 0)}C${p(l * 0.75, w * 0.9)} ${p(l * 0.3, w)} ${p(0, 0)}Z`;
};
const wreath = (open = 0.7) => {
  let d = '', stem = '';
  for (const side of [-1, 1]) {
    const a0 = PI / 2 + side * open * 0.5, a1 = PI / 2 + side * (PI - 0.25);
    stem += `M${f(100 + cos(a0) * 78)} ${f(100 + sin(a0) * 78)}A78 78 0 0 ${side > 0 ? 1 : 0} ${f(100 + cos(a1) * 78)} ${f(100 + sin(a1) * 78)}`;
    for (let i = 0; i < 9; i++) {
      const t = i / 8, a = a0 + (a1 - a0) * t, x = 100 + cos(a) * 78, y = 100 + sin(a) * 78, tan = a + side * PI / 2;
      d += leaf(x, y, tan - side * 0.55, 26 - t * 8, 7 - t * 2) + leaf(x, y, tan + side * 0.75 + PI * 0, 22 - t * 7, 6 - t * 2);
    }
  }
  return svg(`<path d="${stem}" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round"/><path d="${d}" fill="#000"/>`);
};
const star = (n, r1, r2, cx = 100, cy = 100, rot = -PI / 2) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, a = rot + i * PI / n; return `${f(cx + cos(a) * r)} ${f(cy + sin(a) * r)}`; }).join('L') + 'Z';
const rays = () => Array.from({ length: 24 }, (_, i) => { const a = i * PI / 12, w = 0.06; return `M${f(100 + cos(a - w) * 40)} ${f(100 + sin(a - w) * 40)}L${f(100 + cos(a) * (i % 2 ? 80 : 95))} ${f(100 + sin(a) * (i % 2 ? 80 : 95))}L${f(100 + cos(a + w) * 40)} ${f(100 + sin(a + w) * 40)}Z`; }).join('') + ring(36, 0.01).split('Z')[0] + 'Z';
const wheat = () => {
  let d = 'M100 190C100 150 100 90 100 30';
  for (let i = 0; i < 6; i++) { const y = 150 - i * 20; d += leaf(100, y, -PI / 2 - 0.55, 30, 9) + leaf(100, y, -PI / 2 + 0.55, 30, 9); }
  return svg(`<path d="${d}" fill="#000" stroke="#000" stroke-width="4" stroke-linecap="round"/>`);
};
const sprig = () => {
  let d = 'M30 170C70 140 120 90 170 30';
  for (let i = 0; i < 6; i++) { const t = (i + 0.6) / 6.5, x = 30 + 140 * t, y = 170 - 140 * t + Math.sin(t * PI) * 10, a = -0.87; d += leaf(x, y, a - PI / 2 + 0.35, 34, 10) + leaf(x, y, a + PI / 2 - 0.35, 34, 10); }
  return svg(`<path d="${d}" fill="#000" stroke="#000" stroke-width="4" stroke-linecap="round"/>`);
};
const rose = () => svg(`<g fill="none" stroke="#000" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M100 98c10-2 14 8 8 14-8 8-24 2-24-12 0-18 22-26 36-16 16 12 12 38-6 48-24 14-54-2-56-28-2-30 26-50 54-46 32 4 50 34 40 62"/><path d="M58 128c-14 22-6 50 18 60 24 10 54 2 68-20"/><path d="M100 176c4 8 2 16-4 22"/></g>`);

export const ORNAMENTS = {
  'Circle badge': svg(`<path fill="#000" fill-rule="evenodd" d="${ring(96, 84)}${ring(80, 77)}"/>`),
  'Solid circle': svg('<circle cx="100" cy="100" r="96"/>'),
  'Dotted ring': svg(`<path fill="#000" fill-rule="evenodd" d="${ring(96, 88)}"/>${Array.from({ length: 36 }, (_, i) => `<circle cx="${f(100 + cos(i * PI / 18) * 78)}" cy="${f(100 + sin(i * PI / 18) * 78)}" r="2.6"/>`).join('')}`),
  'Shield outline': svg('<path fill="#000" fill-rule="evenodd" d="M20 14H180V96C180 146 146 176 100 194C54 176 20 146 20 96ZM34 28V96C34 138 62 162 100 178C138 162 166 138 166 96V28Z"/>'),
  'Solid shield': svg('<path d="M20 14H180V96C180 146 146 176 100 194C54 176 20 146 20 96Z"/>'),
  'Banner': svg('<path d="M4 92L36 80V126L4 140L18 110ZM196 92L164 80V126L196 140L182 110Z" opacity=".75"/><path d="M28 76Q100 104 172 76V120Q100 148 28 120Z"/>', '0 60 200 100'),
  'Arch': svg('<path fill="#000" fill-rule="evenodd" d="M16 196V100A84 84 0 0 1 184 100V196ZM28 184H172V100A72 72 0 0 0 28 100Z"/>'),
  'Oval frame': svg('<path fill="#000" fill-rule="evenodd" d="M100 6C152 6 194 48 194 100S152 194 100 194 6 152 6 100 48 6 100 6ZM100 16C58 16 16 52 16 100S58 184 100 184 184 148 184 100 142 16 100 16Z" transform="matrix(1 0 0 .72 0 28)"/>', '0 28 200 144'),
  'Hexagon': svg('<path fill="#000" fill-rule="evenodd" d="M100 4L183 52V148L100 196L17 148V52ZM100 18L171 59V141L100 182L29 141V59Z"/>'),
  'Laurel wreath': wreath(0.7),
  'Olive sprig': sprig(),
  'Wheat': wheat(),
  'Rose line': rose(),
  'Star': svg(`<path d="${star(5, 96, 40)}"/>`),
  'Sparkle': svg('<path d="M100 4C106 70 130 94 196 100C130 106 106 130 100 196C94 130 70 106 4 100C70 94 94 70 100 4Z"/>'),
  'Sunburst': svg(`<path d="${rays()}"/>`),
  'Crown': svg('<path d="M24 150L12 62L62 104L100 36L138 104L188 62L176 150ZM24 162H176V180H24Z"/>'),
  'Divider': svg('<path d="M8 98H80V102H8ZM120 98H192V102H120ZM100 84L116 100L100 116L84 100Z"/>', '0 70 200 60'),
  'Rule': svg('<rect x="0" y="96" width="200" height="8" rx="4"/>', '0 80 200 40'),
  'Heart': svg('<path d="M100 178C54 146 14 116 14 70C14 40 38 20 64 20C82 20 94 30 100 44C106 30 118 20 136 20C162 20 186 40 186 70C186 116 146 146 100 178Z"/>'),
};

/* Starter designs. Sizes and places are on a 1000 by 1000 board. */
const ink = (c) => ({ kind: 'solid', c: [c] });
export const TEMPLATES = [
  { name: 'Club badge', els: [
    { type: 'shape', name: 'Circle badge', x: 500, y: 500, w: 760, fill: ink('#1d2a4d') },
    { type: 'text', text: 'TRAIL CLUB', font: 'Oswald', weight: 600, size: 92, spacing: 0.18, curve: 150, x: 500, y: 348, fill: ink('#1d2a4d') },
    { type: 'icon', name: 'ph:mountains-fill', x: 500, y: 505, w: 300, fill: ink('#3d6e8f') },
    { type: 'text', text: 'EST. 2026', font: 'Oswald', weight: 500, size: 66, spacing: 0.26, curve: -95, x: 500, y: 702, fill: ink('#c8792b') },
  ] },
  { name: 'Coffee shop', els: [
    { type: 'icon', name: 'ph:coffee-bean-fill', x: 500, y: 300, w: 200, fill: ink('#5b3a29') },
    { type: 'text', text: 'Bean & Thread', font: 'Playfair Display', weight: 700, size: 108, spacing: 0, curve: 0, x: 500, y: 500, fill: ink('#2d1d16') },
    { type: 'shape', name: 'Divider', x: 500, y: 600, w: 420, fill: ink('#c8792b') },
    { type: 'text', text: 'COFFEE ROASTERS', font: 'Jost', weight: 500, size: 52, spacing: 0.32, curve: 0, x: 500, y: 680, fill: ink('#5b3a29') },
  ] },
  { name: 'Monogram', els: [
    { type: 'shape', name: 'Laurel wreath', x: 500, y: 500, w: 720, fill: ink('#4c5f3f') },
    { type: 'text', text: 'AJ', font: 'Cormorant Garamond', weight: 600, size: 300, spacing: 0.02, curve: 0, x: 500, y: 520, fill: { kind: 'linear', c: ['#961732', '#c2185b'], angle: 90 } },
  ] },
  { name: 'Site team', els: [
    { type: 'shape', name: 'Solid shield', x: 500, y: 470, w: 520, fill: ink('#16233f') },
    { type: 'icon', name: 'ph:hard-hat-fill', x: 500, y: 420, w: 240, fill: ink('#ff7a1a') },
    { type: 'text', text: 'SITE TEAM', font: 'Archivo Black', weight: 400, size: 96, spacing: 0.06, curve: 0, x: 500, y: 800, fill: ink('#16233f') },
  ] },
  { name: 'School crest', els: [
    { type: 'shape', name: 'Solid shield', x: 500, y: 430, w: 520, fill: { kind: 'linear', c: ['#961732', '#5e1526'], angle: 90 } },
    { type: 'icon', name: 'ph:book-open-fill', x: 500, y: 400, w: 230, fill: ink('#f6f2e8') },
    { type: 'shape', name: 'Banner', x: 500, y: 790, w: 700, fill: ink('#d9a93a') },
    { type: 'text', text: 'HONOURS', font: 'Cinzel', weight: 700, size: 70, spacing: 0.12, curve: 0, x: 500, y: 796, fill: ink('#17264d') },
  ] },
  { name: 'Script name', els: [
    { type: 'text', text: 'Rosie’s', font: 'Great Vibes', weight: 400, size: 220, spacing: 0, curve: 0, x: 500, y: 470, fill: { kind: 'linear', c: ['#961732', '#d0567a', '#f2a65a'], angle: 0 } },
    { type: 'text', text: 'BAKERY · EST 2019', font: 'Montserrat', weight: 600, size: 48, spacing: 0.28, curve: 0, x: 500, y: 640, fill: ink('#3a2a2a') },
  ] },
];

/* ---------- Garments ----------
   Each garment is drawn on a 1000 by 1000 board, front view, light from the upper left.
   base(colour) gives the cloth, shade() the folds and seams that lie over the embroidery too.
   perCm is board units for each centimetre of real garment. places are where a logo can go. */
const tone = (hex, k) => {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
  return '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, '0')).join('');
};
const SHADE_DEFS = `<defs>
<linearGradient id="side" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".18" stop-color="#000" stop-opacity=".06"/><stop offset=".45" stop-color="#fff" stop-opacity=".07"/><stop offset=".8" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
<linearGradient id="down" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
<radialGradient id="dome" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="softer" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
</defs>`;
const fold = (d, k = 0.1, w = 34) => `<path d="${d}" fill="none" stroke="${k > 0 ? '#000' : '#fff'}" stroke-opacity="${Math.abs(k)}" stroke-width="${w}" stroke-linecap="round" filter="url(#soft)"/>`;
const seam = (d, c, w = 2.2, dash = '7 6') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" stroke-linecap="round"/>`;
const line = (d, c, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const ribs = (x0, x1, y0, y1, step, c) => Array.from({ length: Math.floor((x1 - x0) / step) }, (_, i) => `M${x0 + i * step + step / 2} ${y0}V${y1}`).join('').replace(/^/, `<path stroke="${c}" stroke-width="1.6" stroke-opacity=".5" d="`) + '"/>';

const SHORT = 'M392 128L268 168C226 182 196 200 176 226L92 352C118 372 152 388 186 398C210 405 236 410 254 412C252 560 250 700 250 790C250 840 252 880 256 912C420 930 580 930 744 912C748 880 750 840 750 790C750 700 748 560 746 412C764 410 790 405 814 398C848 388 882 372 908 352L824 226C804 200 774 182 732 168L608 128C586 172 414 172 392 128Z';
const LONG = 'M392 128L268 168C226 182 200 204 186 236C150 330 120 520 104 760C102 790 100 812 100 830C126 842 160 846 190 842C196 760 214 560 254 430C252 560 250 700 250 790C250 840 252 880 256 912C420 930 580 930 744 912C748 880 750 840 750 790C750 700 748 560 746 430C786 560 804 760 810 842C840 846 874 842 900 830C900 812 898 790 896 760C880 520 850 330 814 236C800 204 774 182 732 168L608 128C586 172 414 172 392 128Z';
const tops = (body, extra = '') => (c) => {
  const dk = tone(c, -0.28), dd = tone(c, -0.5);
  return `<path d="M392 128C430 104 570 104 608 128C586 172 414 172 392 128Z" fill="${dd}"/><path d="${body}" fill="${c}"/>${extra ? extra(c, dk, dd) : ''}`;
};
const shirtShade = (body, more = '') => () => `${SHADE_DEFS}<clipPath id="cl"><path d="${body}"/></clipPath><g clip-path="url(#cl)"><rect x="0" y="0" width="1000" height="1000" fill="url(#side)"/><rect width="1000" height="1000" fill="url(#down)"/>
${fold('M300 470C330 620 320 760 350 900', 0.1)}${fold('M690 480C670 640 690 780 660 900', 0.12)}${fold('M420 430C440 560 430 700 455 880', -0.07, 26)}${fold('M560 600C575 700 560 800 585 900', 0.06, 22)}
${fold('M260 420C300 430 330 440 360 430', 0.16, 26)}${fold('M740 420C700 430 670 440 640 430', 0.18, 26)}${more}</g>`;

export const GARMENTS = {
  tee: {
    name: 'T-shirt', perCm: 9.6, places: [['Left chest', 610, 330, 9], ['Centre chest', 500, 360, 20], ['Right chest', 390, 330, 9], ['Right sleeve', 155, 300, 7]],
    base: tops(SHORT, (c, dk) => `${line('M392 128C414 172 586 172 608 128', tone(c, -0.12), 22)}${seam('M396 142C420 184 580 184 604 142', dk)}${seam('M120 368L200 404M880 368L800 404', dk)}${seam('M262 896C420 914 580 914 738 896', dk)}${line('M268 168C258 250 252 330 254 412M732 168C742 250 748 330 746 412', dk, 2.4)}`),
    shade: shirtShade(SHORT),
  },
  polo: {
    name: 'Golf shirt', perCm: 9.6, places: [['Left chest', 615, 340, 9], ['Right chest', 385, 340, 9], ['Right sleeve', 155, 300, 7]],
    base: tops(SHORT, (c, dk, dd) => `<path d="M470 150H530V340H470Z" fill="${tone(c, -0.06)}" stroke="${dk}" stroke-width="2"/>${[205, 255, 305].map((y) => `<circle cx="500" cy="${y}" r="8" fill="${tone(c, 0.35)}" stroke="${dd}" stroke-width="1.5"/><circle cx="497" cy="${y - 2}" r="1.6" fill="${dd}"/><circle cx="503" cy="${y + 2}" r="1.6" fill="${dd}"/>`).join('')}
      <path d="M392 128C380 150 400 200 440 262L500 214L470 156C440 150 410 140 392 128Z" fill="${tone(c, 0.04)}" stroke="${dk}" stroke-width="2"/><path d="M608 128C620 150 600 200 560 262L500 214L530 156C560 150 590 140 608 128Z" fill="${tone(c, 0.02)}" stroke="${dk}" stroke-width="2"/>
      <path d="M104 340L186 398L198 378L116 322Z" fill="${tone(c, -0.08)}"/>${ribs(110, 190, 330, 395, 6, dk).replace('d="', 'transform="rotate(27 150 360)" d="')}<path d="M896 340L814 398L802 378L884 322Z" fill="${tone(c, -0.08)}"/>${seam('M262 896C420 914 580 914 738 896', dk)}${line('M268 168C258 250 252 330 254 412M732 168C742 250 748 330 746 412', dk, 2.4)}`),
    shade: shirtShade(SHORT, `${fold('M440 262C450 300 470 320 500 330', 0.2, 18)}`),
  },
  hoodie: {
    name: 'Hoodie', perCm: 9.2, places: [['Centre chest', 500, 460, 18], ['Left chest', 615, 330, 8.5]],
    base: (c) => {
      const dk = tone(c, -0.28), dd = tone(c, -0.55);
      return `<path d="M330 170C300 80 390 30 500 30C610 30 700 80 670 170C620 150 380 150 330 170Z" fill="${tone(c, -0.12)}"/><path d="M392 128C420 70 580 70 608 128C586 182 414 182 392 128Z" fill="${dd}"/><path d="${LONG}" fill="${c}"/>
      <path d="M392 128C380 150 400 190 460 200C440 170 420 150 392 128ZM608 128C620 150 600 190 540 200C560 170 580 150 608 128Z" fill="${tone(c, -0.1)}"/>
      ${line('M462 196C460 260 466 300 458 340M538 196C540 260 534 300 542 336', tone(c, 0.3), 6)}<rect x="450" y="336" width="14" height="26" rx="4" fill="${tone(c, 0.45)}"/><rect x="536" y="332" width="14" height="26" rx="4" fill="${tone(c, 0.45)}"/>
      <path d="M318 640C420 620 580 620 682 640L716 840H284Z" fill="${tone(c, -0.03)}" stroke="${dk}" stroke-width="2"/>${seam('M326 652C420 634 580 634 674 652M296 828H704', dk)}${line('M318 640C340 700 330 780 300 840M682 640C660 700 670 780 700 840', dk, 3)}
      <path d="M256 860C420 880 580 880 744 860L744 912C580 930 420 930 256 912Z" fill="${tone(c, -0.08)}"/>${ribs(260, 740, 866, 916, 7, dk)}
      <path d="M102 770C130 782 162 786 192 782L190 842C160 846 126 842 100 830Z" fill="${tone(c, -0.08)}"/><path d="M898 770C870 782 838 786 808 782L810 842C840 846 874 842 900 830Z" fill="${tone(c, -0.08)}"/>${line('M268 168C258 250 252 330 254 430M732 168C742 250 748 330 746 430', dk, 2.4)}`;
    },
    shade: shirtShade(LONG, `${fold('M150 400C140 560 130 700 130 820', 0.12, 30)}${fold('M850 400C860 560 870 700 870 820', 0.16, 30)}${fold('M330 170C400 150 600 150 670 170', 0.25, 20)}`),
  },
  jacket: {
    name: 'Softshell jacket', perCm: 9.2, places: [['Left chest', 630, 320, 9], ['Right chest', 370, 320, 9], ['Right sleeve', 150, 420, 7]],
    base: (c) => {
      const dk = tone(c, -0.32), dd = tone(c, -0.55), lt = tone(c, 0.2);
      return `<path d="M392 128C430 104 570 104 608 128C586 172 414 172 392 128Z" fill="${dd}"/><path d="${LONG}" fill="${c}"/>
      <path d="M380 150L388 70C430 58 570 58 612 70L620 150C580 132 420 132 380 150Z" fill="${tone(c, -0.06)}" stroke="${dk}" stroke-width="2"/><path d="M388 70C430 90 570 90 612 70" fill="none" stroke="${dk}" stroke-width="2"/>
      <path d="M494 78H506V912H494Z" fill="${dd}"/>${seam('M500 82V908', tone(c, -0.15), 6, '2 3')}<path d="M492 150h16l-2 52h-12z" fill="#b9b9bd"/><rect x="489" y="200" width="22" height="34" rx="6" fill="#8d8d92"/>
      ${seam('M484 82V908M516 82V908', dk, 1.8)}${line('M268 168C330 230 420 250 494 252M732 168C670 230 580 250 506 252', dk, 2.2)}${line('M560 440L690 420', dd, 4)}${line('M440 440L310 420', dd, 4)}
      ${seam('M260 892C420 908 480 910 494 910M506 910C520 910 580 908 740 892', dk)}${line('M268 168C258 250 252 330 254 430M732 168C742 250 748 330 746 430', dk, 2.4)}<path d="M100 812C130 824 162 826 192 822" fill="none" stroke="${lt}" stroke-opacity=".3" stroke-width="3"/>`;
    },
    shade: shirtShade(LONG, `${fold('M150 400C140 560 130 700 130 820', 0.14, 30)}${fold('M850 400C860 560 870 700 870 820', 0.18, 30)}${fold('M380 140C450 125 550 125 620 140', 0.2, 16)}`),
  },
  work: {
    name: 'Work shirt', perCm: 9.4, places: [['Left pocket', 650, 410, 8], ['Above left pocket', 650, 270, 8], ['Right pocket', 350, 410, 8], ['Above right pocket', 350, 270, 8]],
    base: (c) => {
      const dk = tone(c, -0.3), dd = tone(c, -0.5), bt = tone(c, 0.38);
      return `<path d="${LONG}" fill="${c}"/>
      <path d="M392 128L380 100C430 86 570 86 620 100L608 128C586 172 414 172 392 128Z" fill="${tone(c, -0.12)}"/><path d="M392 128C384 160 420 210 470 236L500 172C470 160 430 145 392 128ZM608 128C616 160 580 210 530 236L500 172C530 160 570 145 608 128Z" fill="${tone(c, 0.03)}" stroke="${dk}" stroke-width="2"/>
      <path d="M484 176H516V912H484Z" fill="${tone(c, -0.04)}" stroke="${dk}" stroke-width="1.6"/>${[230, 330, 430, 530, 630, 730, 830].map((y) => `<circle cx="500" cy="${y}" r="7" fill="${bt}" stroke="${dd}" stroke-width="1.4"/>`).join('')}
      ${[[290, 410], [590, 710]].map(([a, b]) => `<path d="M${a} 330H${b}V470C${b} 480 ${b - 10} 488 ${b - 20} 488H${a + 20}C${a + 10} 488 ${a} 480 ${a} 470Z" fill="${tone(c, -0.02)}" stroke="${dk}" stroke-width="2"/>${seam(`M${a + 8} 342V468M${b - 8} 342V468M${a + 10} 478H${b - 10}`, dk, 1.8)}<path d="M${a - 4} 300H${b + 4}V340C${(a + b) / 2 + 20} 352 ${(a + b) / 2 - 20} 352 ${a - 4} 340Z" fill="${tone(c, 0.03)}" stroke="${dk}" stroke-width="2"/>${seam(`M${a + 6} 310H${b - 6}`, dk, 1.8)}<circle cx="${(a + b) / 2}" cy="334" r="6" fill="${bt}" stroke="${dd}" stroke-width="1.3"/>`).join('')}
      ${line('M268 168C330 210 420 220 484 220M732 168C670 210 580 220 516 220', dk, 2)}<path d="M102 770C130 782 162 786 192 782L190 842C160 846 126 842 100 830ZM898 770C870 782 838 786 808 782L810 842C840 846 874 842 900 830Z" fill="${tone(c, -0.06)}" stroke="${dk}" stroke-width="1.6"/>${seam('M262 896C420 914 480 914 484 914M516 914C520 914 580 914 738 896', dk)}${line('M268 168C258 250 252 330 254 430M732 168C742 250 748 330 746 430', dk, 2.4)}`;
    },
    shade: shirtShade(LONG, `${fold('M150 400C140 560 130 700 130 820', 0.12, 30)}${fold('M850 400C860 560 870 700 870 820', 0.16, 30)}`),
  },
  cap: {
    name: 'Cap', perCm: 30, places: [['Front', 500, 420, 10]],
    base: (c) => {
      const dk = tone(c, -0.3), dd = tone(c, -0.5);
      return `<path d="M210 560C200 330 330 190 500 190C670 190 800 330 790 560Z" fill="${c}"/>
      ${line('M500 196V552M500 196C420 230 330 330 300 556M500 196C580 230 670 330 700 556', dk, 2.2)}${seam('M486 200V552M514 200V552', dk, 1.6, '5 5')}${seam('M500 196C432 236 350 330 318 556M500 196C568 236 650 330 682 556', dk, 1.6, '5 5')}
      <circle cx="500" cy="196" r="17" fill="${tone(c, -0.08)}" stroke="${dk}" stroke-width="2"/><circle cx="350" cy="300" r="7" fill="${dd}"/><circle cx="650" cy="300" r="7" fill="${dd}"/>
      <path d="M160 556C240 520 760 520 840 556C880 590 860 690 780 716C640 760 360 760 220 716C140 690 120 590 160 556Z" fill="${tone(c, -0.04)}"/>${seam('M190 580C300 548 700 548 810 580M206 620C320 590 680 590 794 620M222 660C340 634 660 634 778 660', dk, 1.8, '6 5')}
      <path d="M160 556C240 520 760 520 840 556C760 540 240 540 160 556Z" fill="${dd}" opacity=".6"/>`;
    },
    shade: () => `${SHADE_DEFS}<clipPath id="cl"><path d="M210 560C200 330 330 190 500 190C670 190 800 330 790 560Z"/></clipPath><g clip-path="url(#cl)"><rect width="1000" height="1000" fill="url(#dome)"/></g>
      <clipPath id="br"><path d="M160 556C240 520 760 520 840 556C880 590 860 690 780 716C640 760 360 760 220 716C140 690 120 590 160 556Z"/></clipPath><g clip-path="url(#br)"><rect width="1000" height="1000" fill="url(#side)"/>${fold('M200 600C400 560 600 560 800 600', 0.25, 40)}</g>`,
  },
  beanie: {
    name: 'Beanie', perCm: 23, places: [['Cuff', 500, 605, 8]],
    base: (c) => {
      const dk = tone(c, -0.32);
      return `<path d="M250 520C240 280 360 150 500 150C640 150 760 280 750 520Z" fill="${c}"/>${Array.from({ length: 22 }, (_, i) => { const x = 260 + i * 22; return `<path d="M${x} 520C${x + (x - 500) * 0.05} 400 ${500 + (x - 500) * 0.6} 250 500 160" fill="none" stroke="${dk}" stroke-width="2" stroke-opacity=".55"/>`; }).join('')}
      <path d="M220 500C400 476 600 476 780 500L792 700C600 730 400 730 208 700Z" fill="${tone(c, -0.04)}"/>${ribs(214, 788, 488, 718, 13, dk)}`;
    },
    shade: () => `${SHADE_DEFS}<clipPath id="cl"><path d="M250 520C240 280 360 150 500 150C640 150 760 280 750 520Z"/></clipPath><g clip-path="url(#cl)"><rect width="1000" height="1000" fill="url(#dome)"/></g><clipPath id="cf"><path d="M220 500C400 476 600 476 780 500L792 700C600 730 400 730 208 700Z"/></clipPath><g clip-path="url(#cf)"><rect width="1000" height="1000" fill="url(#side)"/>${fold('M220 510C400 486 600 486 780 510', 0.3, 18)}</g>`,
  },
  tote: {
    name: 'Tote bag', perCm: 13.5, places: [['Centre', 500, 600, 18], ['Lower corner', 660, 820, 7]],
    base: (c) => {
      const dk = tone(c, -0.25);
      return `<path d="M330 340C330 160 450 130 460 300M540 300C550 130 670 160 670 340" fill="none" stroke="${tone(c, -0.08)}" stroke-width="34" stroke-linecap="round"/>${seam('M330 330C330 180 440 150 452 290M548 290C560 150 670 180 670 330', dk, 1.6)}
      <path d="M240 330H760L792 908H208Z" fill="${c}"/>${seam('M252 352H748M244 880H756', dk)}${line('M240 330L208 908M760 330L792 908', dk, 2)}<path d="M310 320h40v60h-40zM650 320h40v60h-40z" fill="${tone(c, -0.06)}"/>${seam('M316 330V372M344 330V372M656 330V372M684 330V372', dk, 1.4, '4 4')}`;
    },
    shade: () => `${SHADE_DEFS}<clipPath id="cl"><path d="M240 330H760L792 908H208Z"/></clipPath><g clip-path="url(#cl)"><rect width="1000" height="1000" fill="url(#side)"/><rect width="1000" height="1000" fill="url(#down)"/>${fold('M380 360C400 560 380 760 400 900', 0.08, 40)}${fold('M640 360C620 560 650 760 620 900', 0.1, 40)}</g>`,
  },
  apron: {
    name: 'Apron', perCm: 10, places: [['Bib', 500, 290, 10], ['Pocket', 500, 650, 12]],
    base: (c) => {
      const dk = tone(c, -0.28);
      return `<path d="M380 200C370 90 420 40 500 40C580 40 630 90 620 200" fill="none" stroke="${tone(c, -0.1)}" stroke-width="22"/><path d="M250 430C180 440 120 470 80 520M750 430C820 440 880 470 920 520" fill="none" stroke="${tone(c, -0.1)}" stroke-width="20" stroke-linecap="round"/>
      <path d="M370 190H630V380C630 400 640 420 690 430C730 436 750 440 752 460V930H248V460C250 440 270 436 310 430C360 420 370 400 370 380Z" fill="${c}"/>${seam('M380 200H620M258 918H742M258 470V918M742 470V918', dk)}
      <path d="M330 560H670V740H330Z" fill="${tone(c, -0.03)}" stroke="${dk}" stroke-width="2"/>${seam('M340 572H660M500 572V738', dk, 1.6)}`;
    },
    shade: () => `${SHADE_DEFS}<clipPath id="cl"><path d="M370 190H630V380C630 400 640 420 690 430C730 436 750 440 752 460V930H248V460C250 440 270 436 310 430C360 420 370 400 370 380Z"/></clipPath><g clip-path="url(#cl)"><rect width="1000" height="1000" fill="url(#side)"/><rect width="1000" height="1000" fill="url(#down)"/>${fold('M360 480C380 650 360 800 380 920', 0.1, 40)}${fold('M630 480C610 650 640 800 620 920', 0.12, 40)}</g>`,
  },
  scrubs: {
    name: 'Scrub top', perCm: 9.6, places: [['Left chest', 612, 360, 7.5], ['Right chest', 388, 360, 8], ['Pocket', 360, 530, 7], ['Right sleeve', 150, 300, 6]],
    base: (c) => {
      const dk = tone(c, -0.3), dd = tone(c, -0.5);
      return `<path d="${SHORT}" fill="${c}"/><path d="M392 128L500 330L608 128C586 140 414 140 392 128Z" fill="${dd}"/><path d="M392 128L500 330L608 128" fill="none" stroke="${tone(c, -0.12)}" stroke-width="20" stroke-linejoin="round"/>${seam('M404 148L500 316L596 148', dk)}
      <path d="M290 460H430V600C430 612 422 620 410 620H310C298 620 290 612 290 600Z" fill="${tone(c, -0.03)}" stroke="${dk}" stroke-width="2"/>${seam('M298 472H422', dk, 1.8)}${seam('M120 368L200 404M880 368L800 404M262 896C420 914 580 914 738 896', dk)}${line('M268 168C258 250 252 330 254 412M732 168C742 250 748 330 746 412', dk, 2.4)}`;
    },
    shade: shirtShade(SHORT),
  },
  chef: {
    name: 'Chef jacket', perCm: 9.4, places: [['Left chest', 640, 320, 8], ['Right chest', 360, 320, 8], ['Left sleeve', 850, 420, 7]],
    base: (c) => {
      const dk = tone(c, -0.22), bt = tone(c, -0.45);
      return `<path d="${LONG}" fill="${c}"/><path d="M392 128L388 76C430 64 570 64 612 76L608 128C586 160 414 160 392 128Z" fill="${tone(c, -0.06)}" stroke="${dk}" stroke-width="2"/>
      <path d="M392 128C430 170 520 190 560 200L560 912H256C252 880 250 840 250 790C250 700 252 560 254 430Z" fill="${tone(c, 0.02)}" stroke="${dk}" stroke-width="2"/>${seam('M572 210V900', dk, 1.8)}
      ${[260, 380, 500, 620, 740].map((y) => `<circle cx="430" cy="${y}" r="10" fill="${bt}"/><circle cx="640" cy="${y}" r="10" fill="${bt}"/>`).join('')}
      <path d="M102 770C130 782 162 786 192 782L190 842C160 846 126 842 100 830ZM898 770C870 782 838 786 808 782L810 842C840 846 874 842 900 830Z" fill="${tone(c, -0.05)}" stroke="${dk}" stroke-width="1.6"/>${line('M268 168C258 250 252 330 254 430M732 168C742 250 748 330 746 430', dk, 2.4)}`;
    },
    shade: shirtShade(LONG, `${fold('M150 400C140 560 130 700 130 820', 0.1, 30)}${fold('M850 400C860 560 870 700 870 820', 0.13, 30)}`),
  },
  vest: {
    name: 'Reflective vest', perCm: 9.4, places: [['Left chest', 640, 330, 8], ['Right chest', 360, 330, 8]],
    base: (c) => {
      const dk = tone(c, -0.25);
      const body = 'M392 128L330 150C320 250 290 320 250 360C252 560 250 700 250 790C250 840 252 880 256 912C420 930 580 930 744 912C748 880 750 840 750 790C750 700 748 560 750 360C710 320 680 250 670 150L608 128C600 240 560 300 500 320C440 300 400 240 392 128Z';
      return `<path d="${body}" fill="${c}"/>${seam('M496 324V912', dk, 2)}
      <path d="M252 640C420 656 580 656 748 640V700C580 716 420 716 252 700ZM252 780C420 796 580 796 748 780V840C580 856 420 856 252 840Z" fill="#cfd3d6"/><path d="M252 652C420 668 580 668 748 652M252 792C420 808 580 808 748 792" fill="none" stroke="#fff" stroke-width="6" stroke-opacity=".6"/>
      <path d="M352 150L392 128C394 230 420 290 460 316V640H352Z" fill="none"/>${seam('M262 372C300 330 326 260 336 160M738 372C700 330 674 260 664 160', dk, 1.8)}`;
    },
    shade: () => `${SHADE_DEFS}<clipPath id="cl"><path d="M330 150C320 250 290 320 250 360V912H750V360C710 320 680 250 670 150Z"/></clipPath><g clip-path="url(#cl)"><rect width="1000" height="1000" fill="url(#side)"/><rect width="1000" height="1000" fill="url(#down)"/>${fold('M360 420C380 620 360 800 380 920', 0.08, 40)}${fold('M640 420C620 620 650 800 620 920', 0.1, 40)}</g>`,
  },
  towel: {
    name: 'Towel', perCm: 7.4, places: [['Above the border', 500, 540, 12], ['On the border', 500, 700, 14]],
    base: (c) => {
      const dk = tone(c, -0.2), dd = tone(c, -0.35);
      const loops = Array.from({ length: 60 }, (_, i) => `M${190 + i * 10.4} 300V890`).join('');
      return `<path d="M170 250H830C850 250 860 262 858 282L846 900C846 914 836 922 822 922H178C164 922 154 914 154 900L142 282C140 262 150 250 170 250Z" fill="${c}"/>
      <path d="${loops}" stroke="${dk}" stroke-width="1.4" stroke-opacity=".35"/><path d="M146 620H854V780H146Z" fill="${tone(c, -0.08)}"/>${seam('M150 628H850M150 772H850', dd, 2, '3 3')}
      <path d="M170 250H830C850 250 860 262 858 282L856 330C700 300 300 300 144 330L142 282C140 262 150 250 170 250Z" fill="${tone(c, 0.05)}"/>${seam('M156 300C330 280 670 280 844 300M160 906H840', dk, 1.8)}`;
    },
    shade: () => `${SHADE_DEFS}<clipPath id="cl"><path d="M170 250H830C850 250 860 262 858 282L846 900C846 914 836 922 822 922H178C164 922 154 914 154 900L142 282C140 262 150 250 170 250Z"/></clipPath><g clip-path="url(#cl)"><rect width="1000" height="1000" fill="url(#side)"/><rect width="1000" height="1000" fill="url(#down)"/>${fold('M150 330C400 300 600 300 850 330', 0.22, 26)}${fold('M400 360C420 560 400 760 420 900', 0.05, 50)}</g>`,
  },
  backpack: {
    name: 'Backpack', perCm: 12, places: [['Front pocket', 500, 650, 10], ['Top', 500, 360, 9]],
    base: (c) => {
      const dk = tone(c, -0.3), dd = tone(c, -0.5);
      return `<path d="M420 170C420 100 580 100 580 170" fill="none" stroke="${dd}" stroke-width="22" stroke-linecap="round"/>
      <path d="M260 300C260 210 360 160 500 160C640 160 740 210 740 300V880C740 910 720 930 690 930H310C280 930 260 910 260 880Z" fill="${c}"/>${seam('M280 300C280 230 370 184 500 184C630 184 720 230 720 300', dk)}
      <path d="M310 540C310 515 330 500 355 500H645C670 500 690 515 690 540V830C690 852 672 870 650 870H350C328 870 310 852 310 830Z" fill="${tone(c, -0.04)}" stroke="${dk}" stroke-width="2"/>${seam('M322 540C322 524 334 512 355 512H645C666 512 678 524 678 540', dd, 2.4, '3 2')}
      <rect x="560" y="520" width="14" height="40" rx="5" fill="#a9a9ae"/>${line('M300 400H700', dk, 2)}${seam('M300 392H700', dk, 1.4)}`;
    },
    shade: () => `${SHADE_DEFS}<clipPath id="cl"><path d="M260 300C260 210 360 160 500 160C640 160 740 210 740 300V880C740 910 720 930 690 930H310C280 930 260 910 260 880Z"/></clipPath><g clip-path="url(#cl)"><rect width="1000" height="1000" fill="url(#side)"/><rect width="1000" height="1000" fill="url(#dome)" opacity=".6"/></g>`,
  },
};
export const garmentSvg = (key, colour, part) => {
  const g = GARMENTS[key];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">${part === 'shade' ? g.shade() : g.base(colour)}</svg>`;
};
