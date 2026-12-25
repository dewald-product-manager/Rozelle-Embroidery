/* Place your logo: a sample of every kind of item we embroider. Pick one, drag the logo where it should go and size it,
   as in a phone photo editor: drag from anywhere, pinch or pull a corner to resize, tap to send it to a spot.
   It is added to the quote: the item goes on the list, the position is ticked, and a sheet with every placement is attached. */
import { layers, spec, thumb, sew, onCloth, hasHd, isReady } from './garments.js';
import { loadImage, prepare, plan, draw, colours } from './stitch.js';
import { grip } from './grip.js';
import { toast } from './toast.js';

const N = 1000, SHEET = 'logo-placements.jpg';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const half = (v) => Math.round(v * 2) / 2;
const OWN = /^(logo-placements|logo-studio-mock-up)/;

// Each sample, the item it puts on the list, and the colour it is shown in first.
const KINDS = [
  ['polo', 'Classic cotton-blend golf shirt', 'Navy'], ['tee', 'Cotton T-shirt', 'White'], ['work', 'Bush shirt', 'Khaki'],
  ['hoodie', 'Pullover hoodie', 'Charcoal'], ['jacket', 'Softshell jacket', 'Black'], ['vest', 'High-visibility vest or jacket', 'Safety yellow'],
  ['chef', 'Chef jacket', 'White'], ['scrubs', 'Scrub top', 'Atlantic'], ['apron', 'Bib apron', 'Black'],
  ['cap', 'Baseball cap', 'Navy'], ['beanie', 'Beanie', 'Maroon'], ['towel', 'Bath, hand and gym towels', 'White'],
  ['tote', 'Canvas tote bag', 'Natural'], ['backpack', 'Laptop bag or backpack', 'Charcoal'],
];
// The tick box on the form that each named place belongs to.
const box = (g, place) => {
  if (/sleeve/i.test(place)) return 'Sleeve';
  if (/^back/i.test(place)) return 'Full back';
  if (g === 'cap') return place === 'Front' ? 'Cap front' : 'Cap side or back';
  if (g === 'towel') return 'Towel border';
  if (g === 'tote' || g === 'backpack') return 'Bag front';
  if (place === 'Left chest' || place === 'Right chest') return place;
  return 'Somewhere else';
};
const widthBox = (cm) => (cm < 6.5 ? 'About 5 cm' : cm < 9 ? '8 cm' : cm < 15 ? '10 cm' : cm >= 18 ? '20 to 28 cm (back)' : 'Not sure');

export function placer(q) {
  const root = document.querySelector('#placer'), dlg = document.querySelector('#place-dialog');
  if (!root || !dlg) return { count: () => 0, text: () => '' };
  const FABRICS = JSON.parse(root.dataset.fabrics);
  const hexOf = (name) => FABRICS.find(([n]) => n === name)?.[1] || '#1d2a4d';
  const $ = (s) => dlg.querySelector(s);
  const placed = [];          // { g, item, colour, place, cm, x, y, thumb }
  let logo = null;            // { id, art } the prepared logo, background removed
  let cur = null, editing = -1, twill, sewn = { key: '' }, timer;

  /* The gallery */
  const grid = root.querySelector('.garb');
  grid.innerHTML = KINDS.map(([g]) => `<li><button type="button" class="gcard" data-g="${g}"><span class="gpic"><img alt="" width="360" height="360"></span><span class="gname">${spec(g).name}</span><span class="gdone" hidden>Placed</span></button></li>`).join('');
  grid.addEventListener('click', (e) => { const b = e.target.closest('.gcard'); if (b) open(b.dataset.g); });
  // Pictures of each item, made one at a time so the page stays responsive.
  // They start when the gallery comes near the screen, with a pause between each so taps and scrolling go first.
  const rest = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(() => ok(), { timeout: 300 }) : setTimeout(ok, 16)));
  const pictures = async () => { for (const [g, , c] of KINDS) { const img = grid.querySelector(`[data-g="${g}"] img`); try { img.src = await thumb(g, hexOf(c)); } catch { /* left blank */ } await rest(); } };
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); pictures(); } }, { rootMargin: '600px 0px' }); io.observe(grid); } else pictures();

  /* The logo comes from the files on the form, or is chosen here. */
  const images = () => q.files().filter((f) => /^image\/(png|jpe?g|webp|svg\+xml|gif)$/.test(f.type) && !OWN.test(f.name));
  async function useLogo() {
    const f = images()[0], id = f ? `${f.name}|${f.size}` : '';
    if (id === (logo?.id || '')) return;
    if (!f) { logo = null; return; }
    const url = URL.createObjectURL(f);
    try { logo = { id, art: prepare(await loadImage(url), { removeBackground: true }) }; } catch { logo = null; } finally { URL.revokeObjectURL(url); }
    sewn.key = '';
  }
  $('#place-file').addEventListener('change', async (e) => { q.take([...e.target.files]); e.target.value = ''; await useLogo(); hint(); grab.sync(); paint(); });

  /* The dialog */
  const pic = $('.place-pic'), canvas = pic.querySelector('canvas'), ctx = canvas.getContext('2d'), cmIn = $('#place-cm');
  const swatches = $('.place-colours');
  swatches.innerHTML = FABRICS.map(([n, h, light]) => `<label class="pcol${light ? ' light' : ''}" style="--c:${h}" title="${n}"><input type="radio" name="place-colour" value="${n}"><span class="visually-hidden">${n}</span></label>`).join('');
  swatches.addEventListener('change', (e) => { cur.colour = e.target.value; $('[data-colour]').textContent = cur.colour; paint(); });
  const maxCm = () => Math.round(Math.max(...spec(cur.g).places.map((p) => p[3])) * 1.6);
  const aspect = () => (logo ? logo.art.width / logo.art.height : 1 / 0.6);
  const say = () => {
    const t = `${cur.cm} cm`;
    cmIn.value = cur.cm; $('output[for=place-cm]').textContent = t; $('[data-ppill]').textContent = `${cur.place}, ${t}`; $('[data-pwhere]').textContent = cur.place;
    dlg.querySelectorAll('.place-spots .spot').forEach((b) => b.setAttribute('aria-pressed', b.textContent === cur.place));
    $('[data-say]').textContent = `${spec(cur.g).name} in ${cur.colour.toLowerCase()}, ${cur.place.toLowerCase()}, ${t} wide.`;
  };

  function open(g, i = -1) {
    editing = i;
    const k = KINDS.find(([key]) => key === g), G = spec(g), p0 = G.places[0];
    cur = i >= 0 ? { ...placed[i] } : { g, item: k[1], colour: k[2], place: p0[0], cm: p0[3], x: p0[1], y: p0[2] };
    $('h2').textContent = `Place your logo on the ${G.name.toLowerCase()}`;
    $('.place-spots').replaceChildren(...G.places.map(([n], j) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'spot'; b.dataset.j = j; b.textContent = n; return b; }));
    cmIn.min = 2; cmIn.max = maxCm(); cur.cm = clamp(cur.cm, 2, maxCm());
    swatches.querySelector(`input[value="${cur.colour}"]`).checked = true; $('[data-colour]').textContent = cur.colour;
    $('[data-add]').textContent = i >= 0 ? 'Save changes' : 'Add to my quote';
    say(); dlg.showModal(); fit();
    useLogo().then(() => { if (i < 0) { cur.cm = fits(p0); say(); } hint(); grab.sync(); paint(); });
  }
  // The usual width for a place, made narrower for a tall logo so it fits the height there (between seams, flaps or folds).
  const fits = (p) => clamp(half(Math.min(p[3], (p[4] || 99) * (logo ? aspect() : 1))), 2, maxCm());
  const hint = () => { $('.place-logo').hidden = !!logo; $('[data-add]').disabled = !logo; };
  $('.place-spots').addEventListener('click', (e) => {
    const b = e.target.closest('.spot'); if (!b) return;
    const p = spec(cur.g).places[b.dataset.j], s = cssPer(), w = fits(p);
    grab.to({ x: p[1] * s, y: p[2] * s, w: w * spec(cur.g).perCm * s }, () => { Object.assign(cur, { place: p[0], x: p[1], y: p[2], cm: w }); say(); paint(); });
    q.say(`${p[0]}, ${w} cm wide`);
  });
  const setWidth = (v) => { cur.cm = clamp(half(v), 2, maxCm()); say(); grab.sync(); paint(true); };
  cmIn.addEventListener('input', () => setWidth(+cmIn.value));
  dlg.querySelectorAll('[data-pstep]').forEach((b) => b.addEventListener('click', () => setWidth(cur.cm + +b.dataset.pstep)));
  dlg.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dlg.close()));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

  /* Moving and resizing on the picture (grip.js). It settles on a named place when it comes close to one. */
  const cssPer = () => pic.clientWidth / N;
  let before = null;
  const grab = grip(pic, {
    get: () => { if (!cur || !pic.clientWidth) return null; const s = cssPer(), w = cur.cm * spec(cur.g).perCm * s; return { x: cur.x * s, y: cur.y * s, w, h: w / aspect() }; },
    set: (st, end) => {
      const s = cssPer(); cur.x = clamp(st.x / s, 0, N); cur.y = clamp(st.y / s, 0, N); cur.cm = st.w / (spec(cur.g).perCm * s);
      if (end) { cur.cm = clamp(half(cur.cm), 2, maxCm()); settle(); } else { $('output[for=place-cm]').textContent = `${half(cur.cm)} cm`; paint(true); }
    },
    snaps: () => { const s = cssPer(); return spec(cur.g).places.map((p) => ({ x: p[1] * s, y: p[2] * s })); },
    limits: () => { const k = spec(cur.g).perCm * cssPer(); return [2 * k, maxCm() * k]; },
    tag: () => `${half(cur.cm)} cm`,
    start: () => { before ??= { x: cur.x, y: cur.y }; },
  });
  async function settle() {
    const p = spec(cur.g).places.find((pl) => Math.abs(pl[1] - cur.x) < 1.5 && Math.abs(pl[2] - cur.y) < 1.5);
    if (p) { cur.x = p[1]; cur.y = p[2]; }
    cur.place = p ? p[0] : 'Chosen spot';
    const was = before; before = null;
    if (was && !(await onCloth(cur.g, cur.x, cur.y))) { // dropped off the item: it glides back
      const s = cssPer(); grab.to({ x: was.x * s, y: was.y * s, w: cur.cm * spec(cur.g).perCm * s }); q.say('Keep the logo on the item'); return;
    }
    say(); paint(); q.say(`Logo at ${cur.place.toLowerCase()}, ${cur.cm} cm wide`);
  }

  /* Drawing: the item with its weave and folds, and the logo sewn at its real width. */
  async function stitched(px, cm) {
    const key = `${logo.id}|${Math.round(px / 3)}`;
    if (sewn.key === key) return sewn;
    const perCm = px / cm, p = plan(logo.art, { width: px, row: clamp(perCm * 0.036, 1.2, 6), palette: colours(logo.art, 6), satin: perCm * 0.75, maxLength: perCm * 0.42 });
    const l = document.createElement('canvas'); l.width = p.w + 80; l.height = p.h + 80; draw(l.getContext('2d'), p, 40, 40);
    sewn = { key, layer: l };
    return sewn;
  }
  // The item on its backdrop, with its shadow and folds, made once per item, colour and size (the shadow blur is the slow part).
  let back = { key: '' };
  async function backdrop(it, s, hd, keep) {
    const colour = hexOf(it.colour), key = `${it.g}|${colour}|${s}|${hd}`;
    if (back.key === key) return back;
    const { base, shade, photo } = await layers(it.g, colour, hd), k = s / N;
    twill ??= await loadImage('/Rozelle-Embroidery/assets/img/twill.png');
    const c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    const bg = x.createRadialGradient(s * 0.4, s * 0.3, s * 0.1, s * 0.5, s * 0.5, s * 0.8); bg.addColorStop(0, '#f7f3f0'); bg.addColorStop(1, '#e4dbd6');
    x.fillStyle = bg; x.fillRect(0, 0, s, s);
    const layer = document.createElement('canvas'); layer.width = layer.height = s;
    const lc = layer.getContext('2d'); lc.imageSmoothingQuality = 'high'; lc.drawImage(base, 0, 0, s, s);
    if (!photo) { // a photo has its own weave; the drawing gets a twill texture
      lc.globalCompositeOperation = 'source-atop'; lc.globalAlpha = 0.28; lc.fillStyle = lc.createPattern(twill, 'repeat');
      lc.setTransform(k * 0.55, 0, 0, k * 0.55, 0, 0); lc.fillRect(0, 0, s / (k * 0.55), s / (k * 0.55)); lc.setTransform(1, 0, 0, 1, 0, 0);
    }
    x.save(); x.shadowColor = 'rgba(40,10,20,.28)'; x.shadowBlur = 30 * k; x.shadowOffsetY = 18 * k; x.drawImage(layer, 0, 0); x.restore();
    x.globalAlpha = 0.9; x.drawImage(shade, 0, 0, s, s); x.globalAlpha = 1; // the cloth's folds and weave, before the logo
    const made = { key, canvas: c, shade };
    if (keep) back = made;
    return made;
  }
  async function render(c, x, s, it, { quick = false, onScreen = false } = {}) {
    const G = spec(it.g), k = s / N, colour = hexOf(it.colour);
    // The large photo for a large picture; on screen the small one shows until the large one is ready.
    const wantHd = s > 1100 && hasHd(it.g), hd = wantHd && (!onScreen || isReady(it.g, colour, true));
    if (wantHd && !hd) layers(it.g, colour, true).then(() => paint()).catch(() => {});
    const { canvas: bk, shade } = await backdrop(it, s, hd, onScreen);
    x.drawImage(bk, 0, 0);
    const px = it.cm * G.perCm * k, cx = it.x * k, cy = it.y * k;
    if (logo) {
      const l = quick && sewn.layer ? null : (await stitched(px, it.cm)).layer;
      sew(x, shade, s, (sc) => {
        if (l) sc.drawImage(l, cx - l.width / 2, cy - l.height / 2);
        else { const r = px / (sewn.layer.width - 80); sc.drawImage(sewn.layer, cx - sewn.layer.width * r / 2, cy - sewn.layer.height * r / 2, sewn.layer.width * r, sewn.layer.height * r); }
      });
    } else if (onScreen) {
      x.fillStyle = 'rgba(150,23,50,.92)'; x.font = `500 ${Math.max(12, 22 * k)}px Jost, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Your logo', cx, cy);
    }
  }
  let ticket = 0, quickId = 0;
  function paint(quick = false) {
    if (!cur) return;
    if (quick) { // once a frame while the logo moves; the real stitching follows when it is let go
      if (!quickId) quickId = requestAnimationFrame(() => { quickId = 0; draw1(true); });
      clearTimeout(timer); timer = setTimeout(() => draw1(false), 280);
      return;
    }
    draw1(false);
  }
  async function draw1(quick) {
    const t = ++ticket;
    // Drawn off screen first, so a slow stitch plan never leaves the picture half painted.
    const off = document.createElement('canvas'); off.width = canvas.width; off.height = canvas.height;
    await render(off, off.getContext('2d'), canvas.width, cur, { quick, onScreen: true });
    if (t !== ticket) return;
    ctx.drawImage(off, 0, 0);
  }
  function fit() { const s = pic.clientWidth, dpr = Math.min(2, devicePixelRatio || 1); if (!s) return; canvas.width = canvas.height = Math.round(s * dpr); grab.sync(); }
  new ResizeObserver(() => { if (dlg.open) { fit(); paint(); } }).observe(pic);

  /* Adding to the quote */
  $('[data-add]').addEventListener('click', async () => {
    if (!logo) return;
    const c = document.createElement('canvas'); c.width = c.height = 360; sewn.key = '';
    await render(c, c.getContext('2d'), 360, cur);
    cur.thumb = c.toDataURL('image/jpeg', 0.85);
    const p = cur, fresh = editing < 0;
    if (fresh) placed.push(p); else placed[editing] = p;
    const added = q.addItem(p.item); q.tick(box(p.g, p.place)); q.width(widthBox(p.cm));
    dlg.close(); list(); await sheet(); q.changed?.();
    // Said once, in a toast that screen readers also hear. A new placement can be taken back; the item goes with it if it came with it.
    const where = `logo at ${p.place.toLowerCase()}, ${p.cm} cm wide`;
    toast(added ? `${spec(p.g).name} added to your list, ${where}` : fresh ? `Placement added: ${where}` : `Placement changed: ${where}`, fresh ? { label: 'Undo', run: async () => {
      const i = placed.indexOf(p);
      if (i >= 0) placed.splice(i, 1);
      if (added) q.removeItem(p.item);
      list(); await sheet(); q.changed?.();
    } } : undefined);
  });

  const shelf = root.querySelector('.placed');
  function list() {
    shelf.replaceChildren(...placed.map((p, i) => {
      const li = document.createElement('li');
      li.innerHTML = '<img alt="" width="120" height="120"><div><b></b><span></span></div><button type="button" class="text-btn" data-edit>Change</button><button type="button" class="text-btn" data-drop>Remove</button>';
      li.querySelector('img').src = p.thumb;
      li.querySelector('b').textContent = `${spec(p.g).name}, ${p.colour.toLowerCase()}`;
      li.querySelector('span').textContent = `${p.place}, ${p.cm} cm wide`;
      li.querySelector('[data-edit]').addEventListener('click', () => open(p.g, i));
      li.querySelector('[data-drop]').addEventListener('click', async () => { placed.splice(i, 1); list(); await sheet(); q.changed?.(); q.say('Placement removed'); });
      return li;
    }));
    shelf.hidden = !placed.length;
    grid.querySelectorAll('.gcard').forEach((b) => { b.querySelector('.gdone').hidden = !placed.some((p) => p.g === b.dataset.g); });
  }

  /* One picture with every placement, attached to the request, so the studio sees exactly what was chosen.
     Each picture is 1200 pixels square and uses the large garment photos. */
  async function sheet() {
    if (!placed.length) { q.drop(SHEET); return; }
    const cols = Math.min(2, placed.length), rows = Math.ceil(placed.length / cols), S = 1200, cap = 110;
    const c = document.createElement('canvas'); c.width = cols * S; c.height = rows * (S + cap); const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    for (const [i, p] of placed.entries()) {
      const ox = (i % cols) * S, oy = Math.floor(i / cols) * (S + cap);
      const t = document.createElement('canvas'); t.width = t.height = S; sewn.key = '';
      await render(t, t.getContext('2d'), S, p); x.drawImage(t, ox, oy);
      x.fillStyle = '#320a15'; x.font = '600 38px Jost, sans-serif'; x.textBaseline = 'middle';
      x.fillText(`${i + 1}. ${spec(p.g).name}, ${p.colour}: ${p.place}, ${p.cm} cm wide`, ox + 36, oy + S + cap / 2);
    }
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.88));
    q.put(new File([blob], SHEET, { type: 'image/jpeg' }));
  }

  q.onFiles(() => { useLogo().then(() => { if (dlg.open) { hint(); grab.sync(); paint(); } }); });
  return { count: () => placed.length, text: () => placed.map((p, i) => `${i + 1}. ${p.item} (${p.colour}): logo at ${p.place.toLowerCase()}, ${p.cm} cm wide, centre ${Math.round(p.x / 10)}% across and ${Math.round(p.y / 10)}% down the sample. See ${SHEET}.`).join('\n') };
}
