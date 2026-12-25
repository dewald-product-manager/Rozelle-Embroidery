/* Home page hero: ROZELLE sewn in three-dimensional thread, with a rose for the O.
   Every stitch is a real curved tube, lit the way thread shines. Plain WebGL 2, no libraries. */

const root = document.querySelector('.stage'), canvas = root.querySelector('canvas'), button = root.querySelector('button');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('still');
const { PI, sin, cos, hypot, min, max, atan2, abs } = Math;
const TAU = PI * 2, clamp = (v, a, b) => min(b, max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (t) => t * t * (3 - 2 * t);
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const hex = (h) => [0, 2, 4].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], clamp(t, 0, 1)));

/* ---------- The design. One list of stitches: from, to, base height, arch, thickness, colour, start time ---------- */
const IVORY = hex('f7f0e6'), DEEP = hex('2e040d'), WINE = hex('5c0c1f'), ROSE = hex('7e1a2e'), BLUSH = hex('c98d8c'), LEAF = hex('52683e'), LEAF_D = hex('2a3d25'), LEAF_L = hex('8c9d66'), GOLD = hex('c99a45');

const KNOTS = 0;
// Three designs from one set of parts. Long: ROZELLE with the rose for the O. Tall: a large rose above the whole name.
// Bare: the tall rose alone, for a box too small to carry the name.
function design(letters, tall, bare) {
  const all = [], queue = [];
  const put = (list, x1, y1, x2, y2, z, arch, size, col) => list.push([x1, y1, x2, y2, z, arch, size, ...col.map((c) => c * (0.93 + rnd() * 0.14)), 0]);

  /* Lettering: satin across every stroke, all the letters at once */
  const shift = tall ? {} : { R: -118, Z: 118, E: 118, L: 118, L2: 118, E2: 118 };
  for (const [name, v] of Object.entries(bare ? {} : letters)) {
    if (name === 'O' && !tall) continue;
    const n = v.length / 4, dx = shift[name] ?? 0;
    // Satin columns, digitised ahead of time by tools/hero-letters.py: one stitch across the stroke at a time.
    for (let i = 0; i < n; i++) {
      const [x1, y1, x2, y2] = v.slice(i * 4, i * 4 + 4), len = hypot(x2 - x1, y2 - y1), at = 0.25 + i / n * 2.5, list = [];
      // A low, even arch and very little change in colour from stitch to stitch: the satin reads as one smooth, silky surface.
      put(list, x1 + dx, -y1, x2 + dx, -y2, 0, 1.6 + min(3.2, len * 0.05), 3.6, IVORY);
      for (const st of list) { for (let c = 7; c < 10; c++) st[c] = IVORY[c - 7] * (0.985 + (st[c] / IVORY[c - 7] - 1) * 0.2); st[10] = at; all.push(st); }
    }
  }

  /* A rose: petals overlap from the outside in, each one shaded from a dark throat to a pale, curled lip */
  const rose = (cx, cy, R, turn, part) => {
    // Long-and-short shading: rows of radial stitches, alternately long and short at each row, every row
    // splitting back into the one before so the colours melt into each other instead of banding.
    const petal = (a, half, r0, r1, z, shade) => {
      const lip = (t) => r1 * (1 - 0.2 * abs(t) ** 3.2 + 0.03 * cos(t * 6 + a * 3)), rows = 4, list = [];
      const at = (t, r) => [cx + cos(a + t * half) * r, cy + sin(a + t * half) * r];
      const tone = (f, t) => {
        const c = f < 0.55 ? blend(blend(DEEP, WINE, 0.15 + shade), ROSE, (f / 0.55) ** 1.4) : blend(ROSE, BLUSH, (f - 0.55) / 0.45 * (0.45 + shade * 0.6));
        return blend(c, DEEP, 0.08 + 0.06 * sin(t * 2.4 + a));
      };
      const edge = (k, i) => (k <= 0 ? 0 : k >= rows ? 1 : k / rows + (i % 2 ? 0.055 : -0.055) + (rnd() - 0.5) * 0.02);
      for (let k = 0; k < rows; k++) {
        const n = Math.round(half * 2 * r1 * mix(0.62, 1, k / (rows - 1)) / 3.2);
        for (let i = 0; i <= n; i++) {
          const t = (i / n) * 2 - 1, e = lip(t), f0 = max(0, edge(k, i) - (k ? 0.06 : 0)), f1 = min(0.98, edge(k + 1, i + k));
          const [x1, y1] = at(t * mix(0.9, 0.98, f0), mix(r0, e, f0)), [x2, y2] = at(t * mix(0.9, 0.98, f1), mix(r0, e, f1));
          put(list, x1, y1, x2, y2, z + k * 1.2, 4.5, 4.2, tone((k + 0.5) / rows, t));
        }
      }
      // The turned-over lip: a narrow satin edge, palest where the light catches it.
      const n = Math.round(half * 2 * r1 / 2.9), wide = R * 0.05;
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * 2 - 1, e = lip(t), w = wide * (0.35 + 0.65 * (1 - t * t)), [x1, y1] = at(t + 0.008, e - w), [x2, y2] = at(t - 0.004, e + w * 0.15);
        put(list, x1, y1, x2, y2, z + 5.2, 4.5, 3.8, blend(ROSE, BLUSH, 0.25 + shade * 0.35 + 0.18 * cos(t * 1.6 + a - 2.2)));
      }
      part.push(...list);
    };
    for (let i = 0; i < 5; i++) petal(turn + i * TAU / 5, 0.8, R * 0.42, R, i * 3, 0.1 + (i % 2) * 0.12);
    for (let i = 0; i < 5; i++) petal(turn + 0.6 + i * TAU / 5, 0.82, R * 0.3, R * 0.76, 20 + i * 3, 0.2 + (i % 2) * 0.12);
    for (let i = 0; i < 3; i++) petal(turn + 0.2 + i * TAU / 3, 1.12, R * 0.18, R * 0.53, 40 + i * 4, 0.3);
    // The heart: small cupped petals wrapped round each other, satin across each, darker towards the middle.
    const cup = (ac, span, ro, ri, z, light) => {
      const n = Math.max(6, Math.round(span * 2 * ro / 2.8));
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * 2 - 1, w = Math.cos(t * PI / 2) ** 0.7, a1 = ac + t * span, rin = mix(ro * 0.97, ri, w);
        put(part, cx + cos(a1 + 0.05) * rin, cy + sin(a1 + 0.05) * rin, cx + cos(a1) * ro, cy + sin(a1) * ro, z, 5 + 3 * w, 4.0, blend(blend(DEEP, ROSE, 0.35 + light * 0.5), BLUSH, light * 0.55 * w));
      }
    };
    [[0.36, 4, 0.95, 0.5], [0.27, 4, 1.0, 0.45], [0.19, 3, 1.15, 0.3], [0.12, 3, 1.25, 0.15]].forEach(([r, count, span, light], j) => {
      for (let i = 0; i < count; i++) cup(turn + 1.3 * j + i * TAU / count, span, R * r, R * r * 0.42, 52 + j * 4 + i * 0.6, light);
    });
    const core = R * 0.06, m = Math.round(core * 2 / 2.6);
    for (let i = 0; i <= m; i++) { const y = -core + (2 * core * i) / m, w = Math.sqrt(max(0, core * core - y * y)); put(part, cx - w * 0.9 + y * 0.3, cy + y, cx + w * 0.9 + y * 0.3, cy + y - w * 0.4, 70, 6, 4.0, blend(DEEP, WINE, 0.4)); }
  };

  const bez = (p, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [0, 1].map((i) => a * p[0][i] + b * p[1][i] + c * p[2][i] + d * p[3][i]); };
  const dir = (p, t) => { const a = bez(p, max(0, t - 0.01)), b = bez(p, min(1, t + 0.01)); return atan2(b[1] - a[1], b[0] - a[0]); };
  const stem = (p, len, wide, part) => {
    const n = Math.round(len / 3.4);
    for (let i = 0; i <= n; i++) { const t = i / n, [x, y] = bez(p, t), a = dir(p, t) + 1.02, w = wide * mix(0.6, 1, t); put(part, x - cos(a) * w, y - sin(a) * w, x + cos(a) * w, y + sin(a) * w, 0, 6, 4.4, blend(LEAF_D, LEAF, 0.35 + 0.5 * t)); }
  };
  const leaf = (x, y, a, len, wide, part) => {
    const bend = (t) => sin(t * PI) * len * 0.07;
    const on = (t, s) => { const u = t * len, v = bend(t) + s; return [x + cos(a) * u - sin(a) * v, y + sin(a) * u + cos(a) * v]; };
    const n = Math.round(len / 3.2);
    for (const side of [1, -1]) for (let i = 1; i < n; i++) {
      const t = i / n, w = wide * sin(min(1, t * 1.12) * PI) ** 0.8 * (1 - t * 0.25), [x1, y1] = on(max(0, t - 0.1), side * 1.4), [x2, y2] = on(t + 0.05 * (1 - t), side * w);
      if (w > 3) put(part, x1, y1, x2, y2, 2, 7, 4.2, blend(side > 0 ? LEAF : LEAF_D, LEAF_L, side > 0 ? 0.15 + t * 0.4 : t * 0.25));
    }
    for (let i = 0; i < n; i++) { const t = i / n, [x1, y1] = on(t * 0.84, 0), [x2, y2] = on(t * 0.84 + 0.05, 0); put(part, x1, y1, x2, y2, 7, 2, 3, blend(LEAF, LEAF_L, 0.55)); }
  };
  const bud = (x, y, a, r, part) => {
    for (const [off, w, z] of [[-0.5, 0.5, 4], [0.5, 0.5, 8], [0, 0.46, 14]]) {
      const n = Math.round(r / 2.6);
      for (let i = 0; i <= n; i++) { const t = (i / n) * 2 - 1, b = a + off * 0.7 + t * w, e = r * (1.5 - 0.45 * t * t - abs(off) * 0.3); put(part, x + cos(a) * r * 0.1, y + sin(a) * r * 0.1, x + cos(b) * e, y + sin(b) * e, z, 11, 5, blend(WINE, BLUSH, 0.2 + 0.35 * (1 - t * t) + (off ? 0 : 0.2))); }
    }
    for (const o of [-0.75, 0, 0.75]) leaf(x - cos(a) * r * 0.2, y - sin(a) * r * 0.2, a + o, r * (o ? 0.95 : 0.7), r * 0.16, part);
  };

  const spray = [], bloom = [];
  const cx = tall ? 1460 : 936, cy = tall ? 560 : -205, R = tall ? 520 : 262;
  const K = R / 262, X = (x) => cx + x * K, Y = (y) => cy + y * K, P = (...q) => q.map(([x, y]) => [X(x), Y(y)]);
  // One long stem sweeps out under the lettering, with leaves and buds along it.
  const main = P([1190, -262], [820, -340], [330, -420], [60, -170]);
  if (!tall) stem(main, 1230, 6.4, spray);
  const along = (t, side, len, wide, turn = 0.75) => { const [x, y] = bez(main, t); leaf(x, y, dir(main, t) + PI + side * turn, len * K, wide * K, spray); };
  if (!tall) {
    const twig = P([660, -330], [760, -420], [850, -420], [930, -392]); stem(twig, 290, 5, spray); bud(...bez(twig, 1), dir(twig, 1) + 0.25, 50, spray);
    along(0.06, -1, 92, 24, 0.6); along(0.17, 1, 108, 28); along(0.3, -1, 118, 31); along(0.47, 1, 120, 30, 0.6); along(0.62, -1, 136, 36); along(0.74, 1, 112, 30, 0.5);
    bud(...bez(main, 0), dir(main, 0) + PI, 44, spray);
  }
  for (const [a, l, w] of tall ? [[2.5, 210, 60], [0.5, 220, 62], [3.6, 200, 56], [1.35, 190, 52], [5.75, 190, 50]] : [[2.35, 190, 54], [3.75, 186, 50], [0.95, 168, 46], [4.45, 150, 40]]) leaf(X(cos(a) * 205), Y(sin(a) * 205), a, l * K, w * K, spray);
  rose(cx, cy, R, 0.35, bloom);
  // The rose is sewn last, over the bases of the leaves: lift it clear of them so no leaf shows through a petal.
  for (const s of bloom) s[4] += 10;

  // The needle sews the stem and leaves, then the rose.
  const T0 = 0.5, T1 = 3.6, T2 = 10.2;
  spray.forEach((s, i) => { s[10] = T0 + (T1 - T0) * i / spray.length; });
  bloom.forEach((s, i) => { s[10] = T1 + (T2 - T1) * (i / bloom.length) ** 0.94; });
  queue.push(...spray, ...bloom);
  return { stitches: [...all, ...queue], lead: all.length, queue, knots: KNOTS, end: T2 + 0.3, box: bare ? [660, 20, 2270, 1340] : tall ? [400, -410, 2520, 1160] : [285, -640, 2635, 110] };
}

/* ---------- Shaders ---------- */
const COMMON = `#version 300 es
precision highp float; precision highp sampler2D;
uniform mat4 uView; uniform vec4 uBox; uniform float uTime; uniform vec3 uLight; uniform vec3 uEye; uniform sampler2D uHeight;
float fold(vec2 p) { float t = uTime * .22; return 15. * sin(p.x * .0021 + p.y * .0017 + t) + 10. * sin(p.x * .0043 - p.y * .0036 - t * 1.3 + 1.7) + 26. * sin(p.x * .0011 + 2.1) * sin(p.y * .0023 + .4); }
vec3 foldN(vec2 p) { float e = 8.; return normalize(vec3(fold(p - vec2(e, 0)) - fold(p + vec2(e, 0)), fold(p - vec2(0, e)) - fold(p + vec2(0, e)), 2. * e)); }
vec2 toMap(vec2 p) { return (p - uBox.xy) / (uBox.zw - uBox.xy); }
float high(vec2 p, float lod) { return textureLod(uHeight, toMap(p), lod).r * 90.; }
float lamp(vec3 p) { vec2 d = (p.xy - uLight.xy) / max(vec2(1150., 760.), (uBox.zw - uBox.xy) * .62); return .2 + 1.15 * exp(-dot(d, d) * .95); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
vec3 tone(vec3 c) { c = max(vec3(0), c); c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }`;

const THREAD_V = `${COMMON}
layout(location=0) in vec2 aTube; layout(location=1) in vec4 aEnds; layout(location=2) in vec3 aShape; layout(location=3) in vec4 aColour;
uniform float uClock; uniform bool uMap;
out vec3 vN, vT, vP, vC; out vec2 vUv; out float vZ, vSide;
void main() {
  float age = clamp((uClock - aColour.a) / .3, 0., 1.); age = 1. - (1. - age) * (1. - age) * (1. - age); float t = aTube.x * age, a = aTube.y;
  vec2 d = aEnds.zw - aEnds.xy; float len = max(length(d), .001); vec2 u = d / len, n = vec2(-u.y, u.x);
  float e = 2. * t - 1., body = 1. - e * e * e * e * e * e, size = aShape.z * .5;
  float rise = aShape.x + aShape.y * body - 3. * (1. - body);
  float slope = aShape.y * -12. * e * e * e * e * e / len;
  vec3 T = normalize(vec3(u, slope)), B = vec3(n, 0), N = normalize(cross(T, B)); if (N.z < 0.) N = -N;
  float w = size * 1.18 * mix(.72, 1., body);
  vec2 xy = mix(aEnds.xy, aEnds.zw, t) + n * cos(a) * w;
  float z = rise + sin(a) * size * 1.1;
  vN = normalize(B * cos(a) + N * sin(a)); vT = T; vC = aColour.rgb; vUv = vec2(t * len, a); vSide = body; vZ = z;
  vP = vec3(xy, z + fold(xy));
  if (age <= 0.) { gl_Position = vec4(2, 2, 2, 1); return; }
  gl_Position = uMap ? vec4(toMap(xy) * 2. - 1., 0, 1) : uView * vec4(vP, 1);
}`;
const THREAD_F = `${COMMON}
in vec3 vN, vT, vP, vC; in vec2 vUv; in float vZ, vSide; uniform bool uMap; out vec4 o;
void main() {
  if (uMap) { o = vec4(clamp(vZ / 90., 0., 1.), 0, 0, 1); return; }
  // Two plies twisted together: the surface normal leans along the thread as the twist goes round.
  float ply = vUv.x * .42 + vUv.y * 1.15, groove = abs(sin(ply)), fibre = sin(vUv.y * 13. + vUv.x * .9) * .5 + .5;
  vec3 T = normalize(vT), N = normalize(normalize(vN) + T * cos(ply) * .34);
  vec3 L = normalize(uLight - vP), V = normalize(uEye - vP), H = normalize(L + V), R = normalize(vec3(.85, -.25, .35));
  float tl = dot(T, L), tv = dot(T, V), th = dot(T, H);
  float shine = pow(sqrt(max(0., 1. - th * th)), 90.) * max(0., dot(N, L) * .8 + .2), soft = pow(max(0., sqrt(1. - tl * tl) * sqrt(1. - tv * tv) - tl * tv), 14.);
  float wrap = clamp((dot(N, L) + .3) / 1.3, 0., 1.);
  vec2 away = normalize(uLight.xy - vP.xy) ;
  float near = high(vP.xy + away * 9., 2.2), far = high(vP.xy + away * 26., 3.6);
  float shade = 1. - .5 * smoothstep(1., 22., near - vZ) - .3 * smoothstep(0., 26., far - vZ);
  float deep = mix(.55, 1., smoothstep(0., .75, vSide)) * mix(.72, 1., groove) * mix(.5, 1., clamp(sin(vUv.y) * 1.4, 0., 1.));
  float lit = lamp(vP);
  vec3 c = vC * (wrap * 1.5 * lit * shade + .07) * deep;
  c += (vC * .95 + .05 + .3 * max(vC.g, .12)) * (shine * .7 + soft * .18) * lit * shade * deep * (.75 + .25 * fibre);
  c += vC * vec3(1., .5, .58) * pow(max(0., dot(N, R)), 3.) * .3 * deep;
  // Loose fibres catch light along the edges of each thread.
  float fuzz = pow(1. - abs(dot(normalize(vN), V)), 2.5) * (.7 + .3 * fibre);
  c += (vC * .5 + .02) * fuzz * lit * shade * .55;
  o = vec4(tone(c) + (hash(gl_FragCoord.xy) - .5) / 255., 1);
}`;
const CLOTH_V = `${COMMON}
layout(location=0) in vec2 aAt; out vec3 vP;
void main() { vP = vec3(aAt, fold(aAt)); gl_Position = uView * vec4(vP, 1); }`;
const CLOTH_F = `${COMMON}
in vec3 vP; uniform float uFine; out vec4 o;
void main() {
  vec2 p = vP.xy; float s = 3.4;
  // Twill: each thread floats over two and under two, one step along on every row.
  vec2 q = p / s; float row = floor(q.y), over = fract((q.x + row) * .25), rib = sin(over * 3.14159), warp = sin(fract(q.y) * 3.14159);
  vec3 weave = vec3(cos(over * 6.2832) * .16, cos(fract(q.y) * 6.2832) * .13, 1.);
  vec3 N = normalize(foldN(p) * vec3(2.6, 2.6, 1.) + vec3(weave.xy * uFine, 0));
  vec3 L = normalize(uLight - vP), V = normalize(uEye - vP), H = normalize(L + V);
  vec2 away = normalize(uLight.xy - p);
  float contact = high(p + away * 5., 2.), mid = high(p + away * 20., 4.), wide = high(p + away * 46., 5.6);
  float shadow = 1. - clamp(contact * .03, 0., .62); shadow *= 1. - clamp(mid * .026, 0., .55); shadow *= 1. - clamp(wide * .02, 0., .4);
  float lit = lamp(vP) * shadow;
  float slub = vnoise(p * vec2(.035, .7)) * .6 + vnoise(p * .012) * .4;
  vec3 base = mix(vec3(.0128, .0019, .0041), vec3(.0215, .0029, .0061), rib * warp * .75 + slub * .25);
  base = mix(vec3(.0172, .0024, .0051), base, uFine) * (.92 + .16 * vnoise(p * .004));
  vec3 c = base * (pow(max(0., dot(N, L)), 1.4) * 3.6 * lit + .16);
  c += vec3(.16, .022, .038) * pow(max(0., dot(N, H)), 22.) * .1 * lit * mix(.6, rib, uFine);
  c += vec3(.07, .009, .019) * pow(max(0., dot(N, normalize(vec3(.9, -.2, .35)))), 2.) * .22 * shadow;
  o = vec4(tone(c) + (hash(gl_FragCoord.xy) - .5) / 255., 1);
}`;
const LOOSE_V = `${COMMON}
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNormal; layout(location=2) in vec2 aAlong; out vec3 vP, vN; out vec2 vUv;
void main() { vP = aPos; vN = aNormal; vUv = aAlong; gl_Position = uView * vec4(aPos, 1); }`;
const LOOSE_F = `${COMMON}
in vec3 vP, vN; in vec2 vUv; uniform vec3 uColour; uniform bool uSteel; out vec4 o;
void main() {
  vec3 N = normalize(vN), L = normalize(uLight - vP), V = normalize(uEye - vP), H = normalize(L + V), R = reflect(-V, N);
  if (uSteel) {
    float sky = smoothstep(-.1, .9, R.y), strip = smoothstep(.55, .62, R.y) * smoothstep(.86, .76, R.y);
    vec3 c = mix(vec3(.09, .08, .085), vec3(.78, .78, .8), sky) + vec3(1.5) * strip + vec3(1.6) * pow(max(0., dot(N, H)), 160.) + vec3(.1, .03, .04) * smoothstep(.2, -.8, R.y);
    o = vec4(tone(c), 1); return;
  }
  float ply = vUv.x * .42 + vUv.y * 1.15;
  o = vec4(tone(uColour * (max(0., dot(N, L)) * 1.5 + .16) * mix(.6, 1., abs(sin(ply))) + vec3(.35) * pow(max(0., dot(N, H)), 30.) * .5), 1);
}`;

/* ---------- Small matrix helpers ---------- */
const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; };
const norm = (v) => { const l = hypot(...v) || 1; return v.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const look = (e, c) => { const f = norm(e.map((v, i) => v - c[i])), s = norm(cross([0, 1, 0], f)), u = cross(f, s); const d = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]); return new Float32Array([s[0], u[0], f[0], 0, s[1], u[1], f[1], 0, s[2], u[2], f[2], 0, d(s), d(u), d(f), 1]); };
const FOV = 0.46, lens = (asp, n, f) => { const t = 1 / Math.tan(FOV / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
const foldAt = (x, y, time) => { const t = time * 0.22; return 15 * sin(x * 0.0021 + y * 0.0017 + t) + 10 * sin(x * 0.0043 - y * 0.0036 - t * 1.3 + 1.7) + 26 * sin(x * 0.0011 + 2.1) * sin(y * 0.0023 + 0.4); };

async function start() {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: still });
  if (!gl) throw new Error('no WebGL 2');
  const letters = await (await fetch('/assets/js/hero-letters.json')).json();
  // The shaders compile in the background where the browser allows it, so the page does not freeze while they do.
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const make = (v, f) => {
    const p = gl.createProgram(), sh = [];
    for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); sh.push(s); }
    gl.linkProgram(p);
    return { p, sh, u: {} };
  };
  const progs = [make(THREAD_V, THREAD_F), make(CLOTH_V, CLOTH_F), make(LOOSE_V, LOOSE_F)];
  if (parallel) while (!progs.every(({ p }) => gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR))) await new Promise((ok) => setTimeout(ok, 30));
  for (const { p, sh, u } of progs) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(sh.map((s) => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(p));
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
  }
  const [thread, cloth, loose] = progs;
  const buffer = (data, type = gl.ARRAY_BUFFER, use = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, use); return b; };
  const attr = (i, n, stride, off, each = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(i, each); };

  // The upper half of a tube, shared by every stitch.
  const SEG = 9, SIDE = 6, tube = [], faces = [];
  for (let i = 0; i <= SEG; i++) for (let j = 0; j <= SIDE; j++) tube.push(i / SEG, -0.25 + j / SIDE * (PI + 0.5));
  for (let i = 0; i < SEG; i++) for (let j = 0; j < SIDE; j++) { const a = i * (SIDE + 1) + j, b = a + SIDE + 1; faces.push(a, b, a + 1, a + 1, b, b + 1); }
  const tubeB = buffer(new Float32Array(tube)), faceB = buffer(new Uint16Array(faces), gl.ELEMENT_ARRAY_BUFFER);
  const threadA = gl.createVertexArray(), clothA = gl.createVertexArray(), looseA = gl.createVertexArray(), looseB = gl.createBuffer(), stitchB = gl.createBuffer();
  const map = gl.createTexture(), target = gl.createFramebuffer(), MW = 1024, MH = 512;
  gl.bindTexture(gl.TEXTURE_2D, map); gl.texStorage2D(gl.TEXTURE_2D, 11, gl.R8, MW, MH);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  let D, tall, bare, clothN, W = 0, H = 0, scale = 1, aspect = 1, bandTop = 0, bandEnd = 1, bandL = 0, bandR = 1, woven = '';
  const hero = root.closest('.hero'), box = hero?.querySelector('.hero-art');
  const clothV = gl.createBuffer(), clothI = gl.createBuffer();
  // The cloth reaches past every edge of the canvas, and further still when the picture is framed into part of it.
  const weave = () => {
    const [x0, y0, x1, y1] = D.box, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, NX = 110, NY = 80, v = [], f = [];
    const w = (x1 - x0) * 2.6 / clamp(bandR - bandL, 0.3, 1), h = (y1 - y0) * (tall ? 4.6 : 5) / clamp(bandEnd - bandTop, 0.3, 1);
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) v.push(mx + (i / NX - 0.5) * w, my + (j / NY - 0.5) * h);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; f.push(a, a + 1, b, b, a + 1, b + 1); }
    gl.bindVertexArray(clothA); gl.bindBuffer(gl.ARRAY_BUFFER, clothV); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); attr(0, 2, 8, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, clothI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(f), gl.STATIC_DRAW); clothN = f.length;
    gl.bindVertexArray(null);
  };
  const build = () => {
    seed = 7; D = design(letters, tall, bare); times = Float32Array.from(D.stitches, (s) => s[10]);
    canvas.setAttribute('aria-label', bare ? 'A red rose sewn in thread on dark fabric' : tall ? 'A red rose sewn above the name Rozelle in white thread, on dark fabric' : 'The name Rozelle sewn in white thread on dark fabric, with a red rose for the letter O');
    gl.bindVertexArray(threadA);
    gl.bindBuffer(gl.ARRAY_BUFFER, tubeB); attr(0, 2, 8, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, stitchB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(D.stitches.flat()), gl.STATIC_DRAW);
    attr(1, 4, 44, 0, 1); attr(2, 3, 44, 16, 1); attr(3, 4, 44, 28, 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faceB);
    gl.bindVertexArray(null); weave(); mapped = -1;
  };
  let mapped = -1, quality = 1, times = new Float32Array(0);
  // The letters, then the spray and the rose: each run is in the order it is sewn, so a search finds where the needle is.
  const after = (a, b, v) => { while (a < b) { const m = (a + b) >> 1; if (times[m] <= v) a = m + 1; else b = m; } return a; };
  // Point the stitch attributes at stitch i, to draw a run of stitches from the middle of the buffer.
  const from = (i) => { gl.bindBuffer(gl.ARRAY_BUFFER, stitchB); attr(1, 4, 44, i * 44, 1); attr(2, 3, 44, 16 + i * 44, 1); attr(3, 4, 44, 28 + i * 44, 1); };
  const size = () => {
    const b = root.getBoundingClientRect(); if (!b.width || !b.height) return;
    // The cloth and thread are soft, so a sharper canvas than this costs a lot and shows nothing more.
    const dpr = min(devicePixelRatio || 1, 1.5, Math.sqrt(2.2e6 / (b.width * b.height))) * quality, w = Math.round(b.width * dpr), h = Math.round(b.height * dpr);
    scale = dpr; aspect = b.width / b.height;
    // The picture is framed inside .hero-art, a box that CSS places (beside the words on a wide screen, above them on an
    // upright one), while the cloth fills the whole canvas. Where there is no box (an upright phone) it fills the canvas.
    const f = box?.getClientRects().length ? box.getBoundingClientRect() : null, framed = !!(f && f.width > 1 && f.height > 1);
    bandL = 0; bandR = 1; bandTop = 0; bandEnd = 1;
    if (framed) { bandL = (f.left - b.left) / b.width; bandR = (f.right - b.left) / b.width; bandTop = (f.top - b.top) / b.height; bandEnd = (f.bottom - b.top) / b.height; }
    if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; }
    // CSS may name the design for its box (--art: wordmark, lockup or rose). Otherwise: the rose above the name suits a box
    // up to about twice as wide as it is tall, and the long design, with the rose as the O, a wider band.
    const kind = box ? getComputedStyle(box).getPropertyValue('--art').trim() : '';
    const t = kind === 'wordmark' ? false : kind === 'lockup' || kind === 'rose' ? true : framed ? aspect * (bandR - bandL) / (bandEnd - bandTop) < 2.05 : aspect < 1.05;
    const r = kind === 'rose', cut = [framed, (bandR - bandL).toFixed(1), (bandEnd - bandTop).toFixed(1)].join();
    if (t !== tall || r !== bare) { tall = t; bare = r; woven = cut; build(); } else if (cut !== woven) { woven = cut; weave(); }
  };

  /* Needle and loose thread: rebuilt each frame into one reused buffer, with no garbage for the browser to collect. */
  const looseData = new Float32Array(48000), ringTmp = new Float32Array(64 * 16 * 8), QUAD = [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1];
  let looseN = 0;
  const ring = (path, radius, sides = 10) => {
    const from = looseN / 8, n = path.length, W = (sides + 1) * 8;
    let ux = 0.2, uy = 0.9, uz = 0.35, run = 0;
    for (let i = 0; i < n; i++) {
      const a = path[max(0, i - 1)], b = path[min(n - 1, i + 1)], p = path[i];
      let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2], l = hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      let sx = ty * uz - tz * uy, sy = tz * ux - tx * uz, sz = tx * uy - ty * ux; l = hypot(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l;
      ux = sy * tz - sz * ty; uy = sz * tx - sx * tz; uz = sx * ty - sy * tx;
      if (i) run += hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1], p[2] - path[i - 1][2]);
      const r = radius(i / (n - 1));
      for (let j = 0; j <= sides; j++) {
        const g = j / sides * TAU, c = cos(g), s = sin(g), nx = sx * c + ux * s, ny = sy * c + uy * s, nz = sz * c + uz * s, o = i * W + j * 8;
        ringTmp[o] = p[0] + nx * r; ringTmp[o + 1] = p[1] + ny * r; ringTmp[o + 2] = p[2] + nz * r;
        ringTmp[o + 3] = nx; ringTmp[o + 4] = ny; ringTmp[o + 5] = nz; ringTmp[o + 6] = run; ringTmp[o + 7] = g;
      }
    }
    for (let i = 1; i < n; i++) for (let j = 0; j < sides; j++) for (let q = 0; q < 12; q += 2) {
      const o = (i - 1 + QUAD[q]) * W + (j + QUAD[q + 1]) * 8;
      for (let k = 0; k < 8; k++) looseData[looseN + k] = ringTmp[o + k];
      looseN += 8;
    }
    return [from, looseN / 8 - from];
  };

  let step = 1 / 60, clock = still ? 1e3 : 0, time = 0, last = 0, playing = !still, seen = true, frame = 0, slow = 0;
  let px = 0, py = 0, tx = 0, ty = 0, nx = 0, ny = 0, nz = 0, nc = WINE, placed = false;
  const uniforms = ({ p, u }, view, eye, light) => { gl.useProgram(p); gl.uniformMatrix4fv(u.uView, false, view); gl.uniform4fv(u.uBox, D.map); gl.uniform1f(u.uTime, time); gl.uniform3fv(u.uLight, light); gl.uniform3fv(u.uEye, eye); gl.uniform1i(u.uHeight, 0); };

  const paint = (dt) => {
    const [x0, y0, x1, y1] = D.box; D.map = [x0 - 160, y0 - 160, x1 + 160, y1 + 200];
    const sewing = clock < D.end, done = clamp((clock - D.end) / 1.6, 0, 1);
    px += (tx - px) * min(1, dt * 1.5); py += (ty - py) * min(1, dt * 1.5);
    // Frame the whole design, leaving the lower part of the picture for the words.
    const settle = 1 - smooth(smooth(clamp(clock / 7, 0, 1))), w = x1 - x0, h = y1 - y0, half = Math.tan(FOV / 2);
    const band = bandEnd - bandTop, across = bandR - bandL, fit = band < 0.999 || across < 0.999, ra = aspect * across / band;
    const far = max(w / 2 / (half * ra) * (tall ? 1.2 : 1.045), h / 2 / half * (fit ? (tall ? 1.16 : 1.1) : tall ? 1.5 : 1.62)) * (1 - settle * (tall ? 0.07 : 0.16));
    const mx = (x0 + x1) / 2 - settle * (tall ? 0 : 210), my = (y0 + y1) / 2 - far * half * (fit ? 0.04 : tall ? max(0.1, 0.8 - h / (2 * far * half)) : 0.2 * (1 - settle * 0.35));
    const eye = [mx + (px * 0.1 + settle * 0.12) * far, my - (0.1 + py * 0.05 + settle * 0.16) * far, far * 0.985];
    // Squeeze the picture's frame into its box: a scale and shift after projection, so the cloth still fills the whole hero.
    const view = mul(new Float32Array([across, 0, 0, 0, 0, band, 0, 0, 0, 0, 1, 0, bandL + bandR - 1, 1 - bandTop - bandEnd, 0, 1]), mul(lens(ra, far * 0.2, far * 3), look(eye, [mx, my, 0])));
    const light = [mix(x0, x1, tall ? 0.4 : 0.33) + px * w * 0.3 + sin(time * 0.35) * w * 0.05, y1 - h * (tall ? 0.4 : 0.1) - py * h * 0.35, tall ? 900 : 560];

    gl.activeTexture(gl.TEXTURE0);
    if (mapped < D.end + 0.3) {
      // A height map of what has been sewn so far, blurred by its own mip levels, gives the soft shadows. It only ever
      // grows (MAX blending), so each frame adds just the stitches still growing since the last: the shadows follow the
      // needle smoothly, at a small, even cost, instead of every stitch being redrawn in a burst ten times a second.
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.viewport(0, 0, MW, MH);
      if (mapped < 0) { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindTexture(gl.TEXTURE_2D, null); uniforms(thread, view, eye, light); gl.uniform1i(thread.u.uMap, 1); gl.uniform1f(thread.u.uClock, clock);
      gl.bindVertexArray(threadA);
      for (const [a, b] of [[0, D.lead], [D.lead, times.length]]) { const i = after(a, b, mapped - 0.31), j = after(a, b, clock); if (j > i) { from(i); gl.drawElementsInstanced(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0, j - i); } }
      from(0); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, map); gl.generateMipmap(gl.TEXTURE_2D); mapped = clock;
    }
    gl.bindTexture(gl.TEXTURE_2D, map); gl.viewport(0, 0, W, H); gl.enable(gl.DEPTH_TEST); gl.clearColor(0.06, 0.012, 0.025, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    uniforms(cloth, view, eye, light); gl.uniform1f(cloth.u.uFine, clamp(H * band / (2 * far * half) * 3.4 / 2.2 - 0.35, 0, 1)); gl.bindVertexArray(clothA); gl.drawElements(gl.TRIANGLES, clothN, gl.UNSIGNED_SHORT, 0);
    // Stitches the needle has not reached yet are not drawn at all (once the letters are done, nothing before them waits).
    const sewn = !D.lead || clock > times[D.lead - 1] ? after(D.lead, times.length, clock) : times.length;
    uniforms(thread, view, eye, light); gl.uniform1i(thread.u.uMap, 0); gl.uniform1f(thread.u.uClock, clock); gl.bindVertexArray(threadA); gl.drawElementsInstanced(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0, sewn);
    if (still) return;

    /* Where the needle is */
    const q = D.queue; let lo = 0, hi = q.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (q[m][10] <= clock) lo = m; else hi = m - 1; }
    const s = q[lo], K = tall ? 1.7 : 1, beat = sewing ? (1 + cos(clock * 2 * PI * 2.6)) / 2 : 1;
    let gx = 0, gy = 0, m = 0; for (let j = max(0, lo - 16); j <= lo; j++) { gx += q[j][2]; gy += q[j][3]; m++; }
    gx /= m; gy /= m; const end = q[q.length - 1];
    const goal = done ? [mix(gx, end[2] + 215 * K, smooth(done)), mix(gy, end[3] + 150 * K, smooth(done))] : [gx, gy], ease = placed ? min(1, dt * 6) : 1;
    nx += (goal[0] - nx) * ease; ny += (goal[1] - ny) * ease; nz += ((sewing ? beat * 56 * K - 10 + s[4] : 96 * K + sin(time * 1.1) * 7) - nz) * (placed ? min(1, dt * 10) : 1);
    nc = blend(nc, lo >= q.length - D.knots || done ? ROSE : s.slice(7, 10), dt * 4); placed = true;
    const ax = norm([0.5, 0.62, 0.6]), base = foldAt(nx, ny, time), tip = [nx, ny, base + nz], L = 285 * K, on = (d) => tip.map((v, i) => v + ax[i] * d);
    looseN = 0;
    const steel = ring([0, 5, 14, 30, 60, 110, 170, 222, 236, 250, 264, 276, L].map((d) => on(d * (d === L ? 1 : K))), (f) => K * (f < 0.01 ? 0.3 : f < 0.1 ? 2 : f < 0.2 ? 3.4 : f < 0.3 ? 4.6 : f > 0.99 ? 1.4 : f > 0.62 && f < 0.9 ? 6.6 : 5.6), 14);
    const eyeAt = on(250 * K), last = [s[2], s[3], foldAt(s[2], s[3], time) + s[4] + 6], bow = (a, b, c, d, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
    const sway = sin(time * 1.7) * 16 * K;
    const line = ring(bow(last, [last[0] - 70 * K, last[1] + 60 * K, last[2] + 150 * K], [eyeAt[0] - 190 * K + sway, eyeAt[1] + 70 * K, eyeAt[2] + 40 * K], eyeAt, 40), () => 2.7 * K, 8);
    const tail = ring(bow(eyeAt, [eyeAt[0] + 70 * K, eyeAt[1] + 30 * K, eyeAt[2]], [eyeAt[0] + 110 * K + sway, eyeAt[1] - 150 * K, eyeAt[2] - 90 * K], [eyeAt[0] + 215 * K + sway * 1.6, eyeAt[1] - 190 * K, eyeAt[2] - 150 * K], 30), () => 2.7 * K, 8);
    gl.bindVertexArray(looseA); gl.bindBuffer(gl.ARRAY_BUFFER, looseB); gl.bufferData(gl.ARRAY_BUFFER, looseData.subarray(0, looseN), gl.DYNAMIC_DRAW); attr(0, 3, 32, 0); attr(1, 3, 32, 12); attr(2, 2, 32, 24);
    uniforms(loose, view, eye, light); gl.uniform3fv(loose.u.uColour, nc); gl.uniform1i(loose.u.uSteel, 1); gl.drawArrays(gl.TRIANGLES, ...steel); gl.uniform1i(loose.u.uSteel, 0); gl.drawArrays(gl.TRIANGLES, ...line); gl.drawArrays(gl.TRIANGLES, ...tail);
  };

  const label = () => { const over = clock >= D.end && playing; button.dataset.state = !playing ? 'play' : over ? 'again' : 'pause'; button.querySelector('span').textContent = !playing ? 'Play animation' : over ? 'Sew it again' : 'Pause animation'; };
  let moved = 0;
  const loop = (now) => {
    frame = 0; if (!playing || !seen || document.querySelector(':modal')) { last = 0; return; }
    // Once the stitching has settled, stop drawing until the pointer moves: a still picture costs nothing.
    if (clock > D.end + 4 && now - moved > 2500) { last = 0; return; }
    const dt = last ? min(0.05, (now - last) / 1000) : 0.016, real = last ? now - last : 16; last = now;
    step += (dt - step) * 0.15; const before = clock; clock += step; time += step; paint(step);
    if ((before < D.end) !== (clock < D.end)) label();
    // If the graphics chip cannot keep up, draw fewer pixels rather than drop frames.
    if (clock > 0.6) { slow = real > 24 ? slow + 1 : max(0, slow - 0.5); if (slow > 8 && quality > 0.45) { quality *= 0.8; slow = 0; size(); } }
    frame = requestAnimationFrame(loop);
  };
  const wake = () => { if (!frame && playing && seen) frame = requestAnimationFrame(loop); };

  size(); paint(0.016);
  const watch = (fn) => { const ro = new ResizeObserver(fn); ro.observe(root); if (box) ro.observe(box); document.fonts?.ready.then(fn); };
  if (still) { root.classList.add('live'); window.heroReady = true; watch(() => { size(); paint(0.016); }); return; }
  root.classList.add('live'); button.hidden = false; label(); wake();
  watch(() => { size(); if (!frame) paint(0.016); });
  button.addEventListener('click', () => { if (button.dataset.state === 'again') { clock = 0; mapped = -1; placed = false; } else playing = !playing; moved = performance.now(); label(); wake(); });
  hero.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const b = hero.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width * 2 - 1; ty = (e.clientY - b.top) / b.height * 2 - 1; moved = performance.now(); wake(); });
  hero.addEventListener('pointerleave', () => { tx = ty = 0; moved = performance.now(); wake(); });
  // Stop all work when the browser is not drawing the hero, and start again just before it comes back.
  const show = (v) => { seen = v; wake(); };
  // A menu or dialog over the page hides the hero (loop, above): carry on sewing when it closes.
  document.addEventListener('close', () => requestAnimationFrame(wake), true);
  if ('contentVisibility' in document.documentElement.style) root.addEventListener('contentvisibilityautostatechange', (e) => show(!e.skipped));
  else new IntersectionObserver((es) => show(es.at(-1).isIntersecting), { rootMargin: '200px' }).observe(root);
  canvas.addEventListener('webglcontextlost', () => { playing = false; asPicture(); });
  window.hero = { at(t) { playing = false; cancelAnimationFrame(frame); frame = 0; const n = 90; mapped = -1; clock = max(0, t - 1.5); for (let i = 0; i < n; i++) { clock += 1.5 / n; time += 1.5 / n; } for (let i = 0; i < 25; i++) paint(0.05); } };
}
// Without WebGL, a picture of the finished embroidery in the picture's box: the name alone where CSS asks for the
// wordmark (an upright phone), otherwise the rose above the name.
const asPicture = () => {
  const box = root.closest('.hero')?.querySelector('.hero-art'), kind = box ? getComputedStyle(box).getPropertyValue('--art').trim() : '';
  const i = new Image(); i.alt = ''; i.decoding = 'async'; i.src = `/assets/img/hero-still-${kind === 'wordmark' ? 'wide' : 'lockup'}.webp`;
  (box ?? root).append(i); root.classList.remove('live'); root.classList.add('flat'); button.hidden = true;
};
// Started after the first paint, so the headline shows at once while the graphics chip sets up the scene. No request for
// the high-performance chip: on a laptop with two, waking the large one takes a moment and costs battery.
requestAnimationFrame(() => setTimeout(() => start().catch((e) => { console.info('Hero shown as a picture:', e.message); asPicture(); })));
