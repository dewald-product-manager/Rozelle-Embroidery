/* More ornaments for the design studio: frames, patches, ribbons and motifs, including South African plants.
   Every shape here is our own drawing, made to stitch cleanly and free to use in any design made with the studio.
   Shapes are one colour: gaps between parts are cut out with a mask, so the studio can recolour them. */

const { PI, sin, cos } = Math;
const f = (n) => Math.round(n * 10) / 10;
const svg = (body, vb = '0 0 200 200') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`;
const solid = (d, vb) => svg(`<path fill="#000" fill-rule="evenodd" d="${d}"/>`, vb);
const strokes = (d, w = 6, vb) => svg(`<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, vb);
const disc = (r, cx = 100, cy = 100) => `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const ring = (r1, r2, cx = 100, cy = 100) => disc(r1, cx, cy) + disc(r2, cx, cy);
const poly = (pts) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
const star = (n, r1, r2, cx = 100, cy = 100, rot = -PI / 2) => poly(Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, a = rot + i * PI / n; return [cx + cos(a) * r, cy + sin(a) * r]; }));
const rrect = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
const leaf = (x, y, a, l, w) => {
  const c = cos(a), s = sin(a), p = (u, v) => `${f(x + c * u - s * v)} ${f(y + s * u + c * v)}`;
  return `M${p(0, 0)}C${p(l * 0.3, -w)} ${p(l * 0.75, -w * 0.9)} ${p(l, 0)}C${p(l * 0.75, w * 0.9)} ${p(l * 0.3, w)} ${p(0, 0)}Z`;
};
// Mirror a path drawn with absolute M, L, C and Z only, left to right across x = 100.
const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (_, x, y) => `${f(200 - x)} ${y}`);
/* A shape built in layers: white shows, black cuts. Each mask has its own id, because the shapes drawer puts many of them in one page. */
let maskId = 0;
const layered = (layers, vb = '0 0 200 200') => {
  const id = `rz-cut-${++maskId}`, [x, y, w, h] = vb.split(' ').map(Number);
  const body = layers.map(([kind, d, sw]) => (kind === 'fill' ? `<path d="${d}" fill="#fff"/>` : kind === 'hole' ? `<path d="${d}" fill="#000"/>`
    : kind === 'line' ? `<path d="${d}" fill="none" stroke="#fff" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<path d="${d}" fill="none" stroke="#000" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`)).join('');
  return svg(`<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}">${body}</mask></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" mask="url(#${id})"/>`, vb);
};

/* Frames */
const cog = (() => {
  const s = 2 * PI / 24, pts = [];
  for (let k = 0; k < 24; k++) { const a = k * s; pts.push([100 + cos(a) * 85, 100 + sin(a) * 85], [100 + cos(a + 0.12 * s) * 97, 100 + sin(a + 0.12 * s) * 97], [100 + cos(a + 0.48 * s) * 97, 100 + sin(a + 0.48 * s) * 97], [100 + cos(a + 0.6 * s) * 85, 100 + sin(a + 0.6 * s) * 85]); }
  return solid(poly(pts) + disc(73) + disc(67) + disc(63));
})();
const stitchRing = svg(Array.from({ length: 44 }, (_, i) => { const a = i * 2 * PI / 44, x = f(100 + cos(a) * 90), y = f(100 + sin(a) * 90); return `<rect x="${f(x - 6)}" y="${f(y - 2.6)}" width="12" height="5.2" rx="2.6" transform="rotate(${f(a * 180 / PI + 90)} ${x} ${y})"/>`; }).join('') + `<path fill-rule="evenodd" d="${ring(80, 75)}"/>`);
const stitchFrame = (() => {
  let d = '';
  for (let i = 0; i < 13; i++) { const t = 14 + i * 14; d += rrect(t - 4, 6, 9, 5, 2.5) + rrect(t - 4, 189, 9, 5, 2.5) + rrect(6, t - 4, 5, 9, 2.5) + rrect(189, t - 4, 5, 9, 2.5); }
  return solid(d + rrect(20, 20, 160, 160, 6) + rrect(26, 26, 148, 148, 3));
})();
const starRing = solid(Array.from({ length: 24 }, (_, i) => { const a = i * 2 * PI / 24; return star(5, 8, 3.4, 100 + cos(a) * 88, 100 + sin(a) * 88); }).join(''));
const wreathRing = (() => {
  let d = '';
  for (let i = 0; i < 34; i++) {
    const a = i * 2 * PI / 34, x = 100 + cos(a) * 80, y = 100 + sin(a) * 80, tan = a + PI / 2;
    d += leaf(x, y, tan - 0.55, 24, 6.4) + leaf(x, y, tan + 0.7, 21, 5.6);
  }
  return svg(`<path d="${disc(80) + disc(77.6)}" fill="#000" fill-rule="evenodd"/><path d="${d}"/>`);
})();
const TICKET = 'M10 56H190V84A16 16 0 0 0 190 116V144H10V116A16 16 0 0 0 10 84Z';
const stamp = (() => {
  const holes = [];
  for (let i = 0; i <= 12; i++) { const t = 10 + i * 15; holes.push(disc(6.2, t, 10), disc(6.2, t, 190), disc(6.2, 10, t), disc(6.2, 190, t)); }
  return layered([['fill', 'M10 10H190V190H10Z'], ['hole', holes.join('')], ['hole', rrect(30, 30, 140, 140, 3)], ['fill', rrect(38, 38, 124, 124, 2)], ['hole', rrect(43, 43, 114, 114, 1)]]);
})();

/* Patches */
const HEART = 'M100 178C54 146 14 116 14 70C14 40 38 20 64 20C82 20 94 30 100 44C106 30 118 20 136 20C162 20 186 40 186 70C186 116 146 146 100 178Z';
const SHIELD = 'M20 14H180V96C180 146 146 176 100 194C54 176 20 146 20 96Z';
const rosette = svg(`<path fill-rule="evenodd" d="${poly(Array.from({ length: 360 }, (_, i) => { const a = i * PI / 180, r = 68 + 5 * cos(18 * a); return [100 + cos(a) * r, 78 + sin(a) * r]; }))}${disc(52, 100, 78)}${disc(46, 100, 78)}"/><path d="M80 136L56 196L72 187L86 198L100 142ZM120 136L144 196L128 187L114 198L100 142Z"/>`);
const sheriff = (() => {
  const tips = Array.from({ length: 6 }, (_, i) => { const a = -PI / 2 + i * PI / 3; return disc(9, 100 + cos(a) * 90, 100 + sin(a) * 90); }).join('');
  return svg(`<path fill-rule="evenodd" d="${star(6, 88, 50)}${disc(38)}${disc(32)}"/><path d="${tips}"/>`);
})();

/* Ribbons */
const wave = (x) => 84 + 8 * sin((x - 2) / 196 * 2 * PI);
const wavyRibbon = (() => {
  const top = [], bot = [];
  for (let x = 2; x <= 198; x += 4) { top.push([x, wave(x)]); bot.unshift([x, wave(x) + 32]); }
  return solid(poly([...top, [186, wave(198) + 16], ...bot, [14, wave(2) + 16]]), '0 68 200 64');
})();
const bunting = (() => {
  const P = (t) => [(1 - t) ** 2 * 4 + 2 * (1 - t) * t * 100 + t * t * 196, (1 - t) ** 2 * 52 + 2 * (1 - t) * t * 90 + t * t * 52];
  const flags = Array.from({ length: 7 }, (_, i) => { const t = (i + 0.5) / 7, [x, y] = P(t), [x0, y0] = P(t - 0.045), [x1, y1] = P(t + 0.045); return poly([[x0, y0], [x1, y1], [x + (y0 - y1) * 0.2, y + 30]]); }).join('');
  return svg(`<path d="M4 52Q100 90 196 52" fill="none" stroke="#000" stroke-width="3.5" stroke-linecap="round"/><path d="${flags}"/>`, '0 44 200 84');
})();

/* Motifs */
const wings = (() => {
  const L = [80, 74, 64, 52, 40];
  const right = L.map((l, i) => { const y0 = 82 + i * 12, x1 = 124 + l, y1 = y0 - 24 + i * 6; return `M124 ${y0}Q${f(124 + l * 0.6)} ${f(y0 - 4)} ${f(x1)} ${f(y1)}`; }).join('');
  const body = `<path d="${right}" fill="none" stroke="#000" stroke-width="9" stroke-linecap="round"/><path d="M116 70C134 70 142 84 138 102C134 120 126 134 116 140C120 118 120 92 116 70Z"/>`;
  return svg(`<g>${body}</g><g transform="matrix(-1 0 0 1 200 0)">${body}</g>`, '0 40 200 112');
})();
const fleur = (() => {
  const centre = 'M100 8C118 34 124 64 112 96L106 118L94 118L88 96C76 64 82 34 100 8Z';
  const side = 'M108 116C112 84 128 64 152 62C172 60 186 76 180 94C176 106 162 110 154 102C164 96 162 82 150 82C134 84 124 100 120 118Z';
  const tail = 'M116 130C122 148 134 156 148 154C138 148 134 140 132 130Z';
  return solid(centre + side + mirror(side) + rrect(62, 116, 76, 14, 4) + 'M94 130L100 168L106 130Z' + tail + mirror(tail));
})();
const laurelPair = (() => {
  let d = '', stem = '';
  for (const side of [-1, 1]) {
    const a0 = PI / 2 + side * 0.32, a1 = PI / 2 + side * (PI * 0.62);
    stem += `M${f(100 + cos(a0) * 78)} ${f(100 + sin(a0) * 78)}A78 78 0 0 ${side > 0 ? 1 : 0} ${f(100 + cos(a1) * 78)} ${f(100 + sin(a1) * 78)}`;
    for (let i = 0; i < 7; i++) {
      const t = i / 6, a = a0 + (a1 - a0) * t, x = 100 + cos(a) * 78, y = 100 + sin(a) * 78, tan = a + side * PI / 2;
      d += leaf(x, y, tan - side * 0.55, 27 - t * 7, 7.4 - t * 1.6) + leaf(x, y, tan + side * 0.75, 23 - t * 6, 6.2 - t * 1.4);
    }
  }
  return svg(`<path d="${stem}" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round"/><path d="${d}"/>`, '0 44 200 156');
})();
const arrow = '<path d="M38 162L156 44" fill="none" stroke="#000" stroke-width="6" stroke-linecap="round"/><path d="M168 32L136 46L154 64Z"/><path d="M46 154L28 150L22 162L36 166ZM46 154L50 172L38 178L34 164ZM60 140L42 136L36 148L50 152ZM60 140L64 158L52 164L48 150Z"/>';
const horseshoe = layered([['line', 'M54 34V108A46 46 0 0 0 146 108V34', 30], ['fill', rrect(34, 22, 40, 16, 4) + rrect(126, 22, 40, 16, 4)],
  ['hole', [[54, 58], [54, 88], [146, 58], [146, 88], [62, 128], [138, 128], [84, 148], [116, 148]].map(([x, y]) => disc(3.6, x, y)).join('')]], '0 10 200 190');
const protea = (() => {
  const bracts = Array.from({ length: 11 }, (_, i) => { const t = i / 10, a = -PI + 0.42 + t * (PI - 0.84); return leaf(100, 146, a, 66 + 26 * sin(t * PI), 15); }).join('');
  const dome = 'M64 128C60 92 76 64 100 60C124 64 140 92 136 128C124 138 76 138 64 128Z';
  return layered([
    ['fill', bracts], ['cut', bracts, 4.5],
    ['fill', dome], ['cut', dome, 5], ['cut', 'M82 126C78 104 84 84 96 70M100 128C98 104 100 84 104 68M118 126C122 104 118 86 108 72', 3.5],
    ['line', 'M100 146V196', 8], ['fill', leaf(100, 182, -0.45, 46, 11) + leaf(100, 170, -PI + 0.45, 46, 11)],
  ]);
})();
const aloe = (() => {
  const leaves = Array.from({ length: 9 }, (_, i) => { const t = i / 8, a = -PI + 0.3 + t * (PI - 0.6); return leaf(100, 190, a, 64 + 34 * sin(t * PI), 13); }).join('');
  const flowers = Array.from({ length: 10 }, (_, i) => { const y = 28 + i * 7, s = i % 2 ? 1 : -1; return leaf(100, y, PI / 2 - s * 1.05, 19 - i * 0.6, 4.2); }).join('');
  return layered([['line', 'M100 150V24', 5], ['fill', flowers], ['cut', flowers, 1.8], ['fill', leaves], ['cut', leaves, 4]]);
})();
const baobab = svg(`<path d="M72 194C82 162 84 132 80 106C94 100 106 100 120 106C116 132 118 162 128 194Z"/><path d="M84 110C70 92 56 80 38 74M90 102C84 82 80 64 70 48M100 102V44M110 102C118 82 124 66 134 50M116 110C132 92 148 80 166 74" fill="none" stroke="#000" stroke-width="9" stroke-linecap="round"/><path d="${[[34, 70, 14], [52, 62, 11], [66, 44, 13], [100, 38, 15], [136, 46, 13], [150, 62, 11], [168, 70, 14], [84, 50, 9], [118, 52, 9]].map(([x, y, r]) => disc(r, x, y)).join('')}M24 192H176V198H24Z"/>`);
const pine = solid(poly([[100, 6], [142, 62], [122, 62], [160, 110], [136, 110], [178, 162], [22, 162], [64, 110], [40, 110], [78, 62], [58, 62]]) + 'M90 162H110V196H90Z');
const swash = solid('M8 132C70 134 130 122 192 92C134 132 70 146 8 132Z', '0 84 200 64');
const checks = solid(Array.from({ length: 20 }, (_, i) => { const c = i % 10, r = Math.floor(i / 10); return (c + r) % 2 ? '' : `M${c * 20} ${84 + r * 16}h20v16h-20Z`; }).join('') + 'M0 80H200V82H0ZM0 118H200V120H0Z', '0 76 200 48');

export const SHAPES = {
  'Single ring': solid(ring(96, 86)),
  'Stitch ring': stitchRing,
  'Star ring': starRing,
  'Cog ring': cog,
  'Wreath ring': wreathRing,
  'Stitch frame': stitchFrame,
  'Ticket frame': solid(TICKET + 'M18 64H182V77.4A24 24 0 0 0 182 122.6V136H18V122.6A24 24 0 0 0 18 77.4Z', '0 50 200 100'),
  'Postage stamp': stamp,
  'Solid diamond': solid(poly([[100, 2], [198, 100], [100, 198], [2, 100]])),
  'Solid hexagon': solid('M100 4L183 52V148L100 196L17 148V52Z'),
  'Solid octagon': solid(poly(Array.from({ length: 8 }, (_, i) => [100 + cos(PI / 8 + i * PI / 4) * 98, 100 + sin(PI / 8 + i * PI / 4) * 98]))),
  'Ticket': solid(TICKET, '0 50 200 100'),
  'Swing tag': solid('M62 6H138L170 40V194H30V40Z' + disc(9, 100, 34)),
  'Rosette': rosette,
  'Chevron shield': layered([['fill', SHIELD], ['hole', 'M10 112L100 64L190 112V146L100 98L10 146Z']]),
  'Sheriff star': sheriff,
  'Wavy ribbon': wavyRibbon,
  'Smile ribbon': svg('<g transform="matrix(1 0 0 -1 0 184)"><path d="M4 108L36 120V74L4 62L18 92ZM196 108L164 120V74L196 62L182 92Z" opacity=".75"/><path d="M28 124Q100 96 172 124V80Q100 52 28 80Z"/></g>', '0 44 200 90'),
  'Bunting': bunting,
  'Swash': swash,
  'Checkered strip': checks,
  'Wings': wings,
  'Fleur-de-lis': fleur,
  'Open laurel': laurelPair,
  'Crossed arrows': svg(`<g>${arrow}</g><g transform="matrix(-1 0 0 1 200 0)">${arrow}</g>`),
  'Horseshoe': horseshoe,
  'Pine tree': pine,
  'Star outline': strokes(star(5, 88, 36, 100, 106), 12),
  'Heart outline': strokes(HEART, 13),
  'Protea': protea,
  'Aloe': aloe,
  'Baobab': baobab,
};
