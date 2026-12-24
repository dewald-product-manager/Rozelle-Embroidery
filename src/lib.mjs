// Shared layout and helpers.
import { existsSync } from 'node:fs';
import { ico } from './icons.mjs';
export const SITE = 'https://www.rozelleembroidery.co.za';
export const NAME = 'Rozelle Embroidery';
export const CONTACT = {
  email: 'info@rozelleembroidery.co.za',
  phones: [['082 376 0258', '+27823760258'], ['082 415 7011', '+27824157011']],
  fax: '086 609 7584',
  // Who answers each number, for WhatsApp and calls.
  people: [['Rozelle', '082 376 0258', '+27823760258'], ['Theuns', '082 415 7011', '+27824157011']],
};

// A WhatsApp message that already asks for what we need to price the job, so the chat starts with context.
export const waText = (name) => `Hi ${name}, I would like a quote for embroidery.\n\nItems: \nHow many: \nNeeded by: \n\nI will send my logo in the next message.`;
export const waLink = ([name, , intl]) => `https://wa.me/${intl.slice(1)}?text=${encodeURIComponent(waText(name))}`;
export const WA_ICON = '<svg class="ico-wa" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.59-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.42-.08-.12-.28-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.030-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.860 9.860 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.9a11.82 11.82 0 0 0-3.48-8.41z"/></svg>';
const CALL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h2.6l1.4 4.1-2 1.4a12.2 12.2 0 0 0 6.4 6.4l1.4-2 4.1 1.4v2.6a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
// How far along the row of five stars the gold reaches for a rating: whole stars, plus the part of the next star's own
// shape (it spans 2.8 to 21.2 of its 24-unit box), so 4.3 shows a third of a star, not a sliver. Gaps are .11 of a star.
// site.js repeats this for the live rating.
export const starFill = (r) => { const n = Math.floor(r), f = r - n, g = 0.11; return `${Math.min(100, (n * (1 + g) + (f > 0 ? (2.8 + f * 18.4) / 24 : 0)) / (5 + 4 * g) * 100).toFixed(1)}%`; };
// Five stars, filled to the rating. Decorative: the link around it carries the words.
export const stars = (r = REVIEWS.rating) => `<span class="stars" style="--r:${starFill(r)}" aria-hidden="true"><span>${STAR.repeat(5)}</span><span>${STAR.repeat(5)}</span></span>`;
// Google reviews, read from the public Business Profile (Place ID ChIJdxNdz1tklR4R8a9w9_eovos) on 23 Dec 2026.
// rating and count are the fallback text; on a large screen the Elfsight widget's Custom JS sends the live values (docs/elfsight.md).
export const REVIEWS = {
  url: 'https://www.google.com/maps?cid=10069432813498478577',
  write: 'https://search.google.com/local/writereview?placeid=ChIJdxNdz1tklR4R8a9w9_eovos',
  rating: 4.3, count: 21, label: 'Google reviews', elfsight: '783df508-5864-4a3b-ab48-2a02bd344aef',
};

// Talk to us: one sheet for both numbers, which first points to the quote form, because a form brings the logo, items and sizes together.
const chatSheet = () => `<dialog class="chat" id="chat" aria-labelledby="chat-h"><div class="chat-in">
  <span class="chat-grab" aria-hidden="true"></span>
  <div class="chat-top"><h2 id="chat-h">Talk to us</h2><button class="chat-x" type="button" data-chat-close aria-label="Close">${ico('x')}</button></div>
  <a class="chat-quote" href="/quote/"><span class="chat-q-text"><b>For a price, use the quote form</b><span>Your logo, items and sizes reach us in one go, so we can answer with a price rather than questions.</span></span><span class="btn small">Start a quote</span></a>
  <p class="chat-or">Or message us on WhatsApp</p>
  <ul class="chat-people">${CONTACT.people.map((who) => `<li><span class="chat-av" aria-hidden="true">${who[0][0]}</span><span class="chat-who"><b>${who[0]}</b><span>${who[1]}</span></span><a class="btn small dark chat-wa" href="${esc(waLink(who))}" rel="noopener">${WA_ICON}<span>WhatsApp</span></a><a class="chat-call tel-only" href="tel:${who[2]}" aria-label="Call ${who[0]}">${ico('phone')}</a></li>`).join('')}</ul>
  <p class="chat-hint">The message opens ready to fill in: what you need, how many and by when. Have your logo handy to send next.</p>
</div></dialog>`;

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Aspect ratio of every prepared photo (width / height).
const RATIO = {
  'mark-business': 1, 'mark-bakery': 1, 'mark-school': 1, 'mark-club': 1, 'mark-lodge': 1, 'mark-label': 1, 'mark-site': 1, 'mark-family': 1,
  'flat-business': 1, 'flat-bakery': 1, 'flat-school': 1, 'flat-club': 1, 'flat-lodge': 1, 'flat-label': 1, 'flat-site': 1, 'flat-family': 1,
  'split-school': 1.5, 'split-club': 1.5, 'split-lodge': 1.5, 'split-site': 1.5, 'split-bakery': 1.5, 'crest-wide': 1.5,
  'machine-dark': 1.5, needles: 1.5, 'raised-bird': 1.5, 'cap-machine': 1.5, thread: 1.5, 'thread-wall': 4 / 5,
  polos: 1.5, 'cc-jackets': 4 / 5, 'lodge-towel': 1.5, 'post-care': 1.5, 'post-school': 1.5, 'post-golf': 1.5, 'post-fabrics': 1.5, suite: 1, 
  needle: 1.5, 'patched-jacket': 4 / 5, 'patch-wall': 4 / 5, 'patch-shield': 4 / 3, 'cap-crest': 1, 'cap-script': 1, 
  'chore-jacket': 4 / 5, 'cap-trucker': 1, 'cap-flat': 1,
  'svc-logo': 4 / 5, 'svc-caps': 4 / 5, 'svc-patches': 4 / 5, 'svc-fashion': 4 / 5, 'svc-towels': 4 / 5, 'svc-corporate': 4 / 5,
  'idea-patches': 4 / 5, 'idea-cap': 4 / 5, 'idea-workjacket': 4 / 5, 'idea-sweat': 4 / 5,
  'cc-golf': 4 / 5, 'cc-shirts': 4 / 5, 'cc-headwear': 1.5, 'cc-workwear': 4 / 5,
  'cc-scrubs': 4 / 5, 'cc-kitchen': 4 / 5, 'cc-bags': 1.5, 'cap-puff-studio': 1, 'patch-studio': 4 / 5, 'digitising-screen': 1.5,
  'fashion-label': 4 / 5, 'gift-gown': 4 / 5, 'club-tour': 1.5, 'school-blazer': 4 / 5, 'school-blazer-macro': 1.5, 'matric-jacket': 4 / 5,
  'post-one': 1.5, 'post-time': 1.5, 'post-placement': 1.5, 'post-artwork': 1.5, 'post-cost': 1.5, 'post-vs-print': 1.5, 'post-patches': 1.5, 'post-patch-types': 1.5, 'apron-bakery': 4 / 5, 'lodge-gown': 4 / 5,
  'baby-blanket': 1, 'cap-raised': 1, 'club-patch': 1, 'club-jacket': 4 / 5, 'design-proof': 4 / 5, 'label-sweatshirt': 4 / 5, 'sec-hero': 4 / 5, 'workwear-back': 4 / 5,
  'gift-towels': 1.5, 'golf-shirt': 1.5, 'journal-desk': 1.5, 'label-tonal': 1.5, 'team-stack': 1.5, 'wedding-gown-set': 1.5,
};
// Close-ups shown across the whole screen also come at 2400 and 3200 px (see TEXTURE in tools/photos.py).
const XL = new Set(['raised-bird']);
// The picture that opens a page fills the whole width of the screen behind the headline.
// The main picture at the top of a page is drawn at about 97% of a phone's width and 54% of a wider screen (measured).
export function pic(name, alt, { lcp = false, sizes = lcp ? '(max-width: 52rem) 97vw, 54vw' : '(max-width: 52rem) 100vw, 50vw', cls = '' } = {}) {
  const r = RATIO[name];
  if (!r) throw new Error(`No ratio for image ${name}`);
  // Every size the picture comes in. AVIF (about half the size of WebP) is offered first when tools/avif.py has made it.
  const widths = [400, 800, 1200, 1600, ...(XL.has(name) ? [2400, 3200] : [])].filter((w) => w === 800 || w === 1600 || has(`${name}-${w}.webp`));
  const set = (ext) => widths.map((w) => `/assets/img/${name}-${w}.${ext} ${w}w`).join(', ');
  const avif = widths.every((w) => has(`${name}-${w}.avif`)) ? `<source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">` : '';
  const img = `<img${cls ? ` class="${cls}"` : ''} src="/assets/img/${name}-800.webp" srcset="${set('webp')}" sizes="${sizes}" width="1600" height="${Math.round(1600 / r)}" alt="${esc(alt)}" ${lcp ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
  return avif ? `<picture>${avif}${img}</picture>` : img;
}
const IMG = new URL('./assets/img/', import.meta.url), seen = new Map();
const has = (file) => { if (!seen.has(file)) seen.set(file, existsSync(new URL(file, IMG))); return seen.get(file); };

/* The main menu: two groups that open as panels, then the studio and the journal. Get a quote is the button beside it. */
const MENU = [
  { name: 'Services', href: '/services/', id: 'm-services', items: [
    ['Logo embroidery', '/services/logo-embroidery/', 'Golf shirts, jackets, bags and more'],
    ['Cap embroidery', '/services/cap-embroidery/', 'Caps, beanies and hats, flat or 3D puff'],
    ['Badges and patches', '/services/badges-and-patches/', 'Sew-on or hook-and-loop backing'],
    ['Fashion embroidery', '/fashion-embroidery/', 'For labels, makers and one-offs'],
    ['Towels and gifts', '/services/personalised-towels-and-gifts/', 'Names, initials and dates'],
    ['Logo digitising', '/services/logo-digitising/', 'Your artwork turned into stitches'],
  ], foot: ['All services and prices', '/services/'] },
  { name: 'Who we serve', id: 'm-sectors', items: [
    ['Corporate clothing', '/corporate-clothing/', 'Uniforms your team will wear'],
    ['Schools and matrics', '/schools/', 'Badges, kit and matric jackets'],
    ['Clubs and teams', '/clubs-and-teams/', 'Badges, caps and tour kit'],
    ['Lodges and hospitality', '/hospitality/', 'Towels, gowns and staff wear'],
    ['Security and uniforms', '/security-and-uniformed-services/', 'Flashes, name tapes and caps'],
    ['Other sectors', '/other-sectors/', 'Churches, clinics, farms and more'],
  ], areas: [['Pretoria', '/embroidery-pretoria/'], ['Johannesburg', '/embroidery-johannesburg/']] },
  { name: 'Design studio', href: '/design/' },
  { name: 'Journal', href: '/journal/' },
];
const ROW_ICON = {
  '/services/logo-embroidery/': 'shirt', '/services/cap-embroidery/': 'hard-hat', '/services/badges-and-patches/': 'badge-check', '/fashion-embroidery/': 'sparkles',
  '/services/personalised-towels-and-gifts/': 'gift', '/services/logo-digitising/': 'scan-line', '/services/': 'list', '/corporate-clothing/': 'briefcase-business',
  '/schools/': 'graduation-cap', '/clubs-and-teams/': 'trophy', '/hospitality/': 'bed-double', '/security-and-uniformed-services/': 'shield', '/other-sectors/': 'layers',
  '/design/': 'palette', '/logo-preview/': 'eye', '/journal/': 'book-open', '/embroidery-pretoria/': 'map-pin', '/embroidery-johannesburg/': 'map-pin',
};
const row = (path, [t, u, d]) => `<li><a href="${u}"${here(path, u)}><span class="d-ic">${ico(ROW_ICON[u] || 'layers')}</span><span class="d-t"><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span>${ico('chevron-right', 'd-chev')}</a></li>`;
// Which tab of the phone tab bar a page belongs to, so one tab is always lit, as in an app. The home page is reached by the logo.
const SHOP = /^\/(services|fashion-embroidery|corporate-clothing|schools|clubs-and-teams|hospitality|security-and-uniformed-services|other-sectors|embroidery-pretoria|embroidery-johannesburg)\//;
const tabOf = (path) => (path === '/' || path === '/404.html' ? '' : SHOP.test(path) ? 'services' : /^\/(design|logo-preview)\//.test(path) ? 'studio' : path === '/quote/' ? 'quote' : 'more');
const tabFor = (path) => (tab, href) => (tabOf(path) !== tab ? '' : ` aria-current="${path === href ? 'page' : 'true'}"`);
// Inner pages carry their table headings into each cell, so a phone can show every row as a small card.
// The roles keep it a table for screen readers once CSS has turned its rows into blocks.
const labelTables = (html) => html.replace(/<table>[\s\S]*?<\/table>/g, (t) => {
  const heads = [...t.matchAll(/<th scope="col">([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
  return t.replace(/<tr>([\s\S]*?)<\/tr>/g, (r) => { let i = 0; return `<tr role="row">${r.slice(4, -5).replace(/<td>/g, () => `<td role="cell" data-th="${esc(heads[i++] || '')}">`)}</tr>`; })
    .replace('<table>', '<table role="table">').replace(/<(thead|tbody)>/g, '<$1 role="rowgroup">').replace(/<th scope="col">/g, '<th scope="col" role="columnheader">');
});
const here = (path, u) => (path === u ? ' aria-current="page"' : '');
const inGroup = (path, g) => [g.href, ...(g.items || []).map((i) => i[1]), ...(g.areas || []).map((a) => a[1])].some((u) => u && u !== '/' && path.startsWith(u));
const chevron = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5"/></svg>';
const navLinks = (path) => MENU.map((g) => {
  if (!g.items) return `<li><a href="${g.href}"${path.startsWith(g.href) ? ` aria-current="${path === g.href ? 'page' : 'true'}"` : ''}>${g.name}</a></li>`;
  const on = inGroup(path, g) ? ' class="on"' : '';
  return `<li class="has-sub"><button type="button" class="sub-btn" aria-expanded="false" aria-controls="${g.id}"${on}>${g.name}${chevron}</button>
    <div class="sub" id="${g.id}"><ul>${g.items.map(([t, u, d]) => `<li><a href="${u}"${here(path, u)}><b>${t}</b><span>${d}</span></a></li>`).join('')}</ul>${g.foot ? `<a class="sub-foot" href="${g.foot[1]}"${here(path, g.foot[1])}>${g.foot[0]}</a>` : ''}${g.areas ? `<p class="sub-areas">Near you: ${g.areas.map(([t, u]) => `<a href="${u}"${here(path, u)}>${t}</a>`).join(' and ')}</p>` : ''}</div></li>`;
}).join('');
// The drawer on small screens: grouped rows, like a phone's settings screen.
const drawerLinks = (path) => {
  const [svc, who] = MENU;
  const group = (title, rows) => `<h2 class="d-h">${title}</h2><ul class="d-list">${rows.map((r) => row(path, r)).join('')}</ul>`;
  return group('Services', [...svc.items, [svc.foot[0], svc.foot[1], 'Prices for every service']])
    + group('Who we serve', who.items)
    + group('Explore', [['Design studio', '/design/', 'Free logo maker, try it on a shirt'], ['Logo preview', '/logo-preview/', 'See your logo in thread'], ['Journal', '/journal/', 'Guides to ordering embroidery'],
      ...who.areas.map(([t, u]) => [`Embroidery in ${t}`, u, ''])]);
};

export const business = {
  '@type': 'LocalBusiness', '@id': `${SITE}/#business`, name: NAME, url: `${SITE}/`, image: `${SITE}/assets/img/share.jpg`, logo: `${SITE}/assets/img/logo-seal.png`,
  description: 'Promotional and branding company in Centurion. Logo embroidery on garments, caps, bags, towels and workwear, with in-house digitising.',
  telephone: CONTACT.phones[0][1], email: CONTACT.email, faxNumber: '+27866097584',
  address: { '@type': 'PostalAddress', addressLocality: 'Centurion', addressRegion: 'Gauteng', addressCountry: 'ZA' },
  areaServed: ['Centurion', 'Pretoria', 'Johannesburg', 'Midrand', 'Sandton'].map((name) => ({ '@type': 'City', name })),
  contactPoint: CONTACT.people.map(([name, , intl]) => ({ '@type': 'ContactPoint', name, telephone: intl, contactType: 'sales', areaServed: 'ZA', availableLanguage: ['English', 'Afrikaans'] })),
  knowsAbout: ['Logo embroidery', 'Cap embroidery', 'Embroidered patches', 'Embroidery digitising', 'Logo design', 'Corporate clothing', 'School badges'],
};

export const faq = (qs) => `<section class="wrap text faqs" id="questions"><h2>Questions people ask</h2><div>${qs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`;
export const faqSchema = (qs) => ({ '@type': 'FAQPage', mainEntity: qs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });

/** Two pictures side by side, each with a line about the idea it shows. */
export const duo = (a, b) => `<section class="wrap duo">${[a, b].map(([img, alt, cap]) => `<figure>${pic(img, alt, { sizes: '(max-width: 40rem) 92vw, 46vw' })}<figcaption>${cap}</figcaption></figure>`).join('')}</section>`;
export const table = (caption, head, rows) => `<div class="scroll"><table><caption>${caption}</caption><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

// A section's id comes from its heading: "What fits on each cap" becomes #what-fits-on-each-cap.
export const anchor = (s) => s.replace(/<[^>]+>/g, '').toLowerCase().replace(/&[a-z]+;|[’'"]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const text = (title, body) => `<section class="wrap text" id="${anchor(title)}"><h2>${title}</h2><div>${body}</div></section>`;

export const crumbs = (trail) => `<nav class="wrap crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>${trail.map(([t, u], i) => `<li>${i === trail.length - 1 ? `<span aria-current="page">${t}</span>` : `<a href="${u}">${t}</a>`}</li>`).join('')}</ol></nav>`;
const crumbSchema = (trail) => ({ '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...trail].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) });

/** Stitched strips between sections: an overlocked edge, a fine line sewn out from the rose, or a loose thread pulled by a needle. */
export const seam = (kind = 'merrow') => kind === 'thread'
  ? `<div class="seam seam-thread" aria-hidden="true"><svg viewBox="0 0 1440 240" preserveAspectRatio="xMidYMid slice"><defs><mask id="pulled"><path pathLength="1" d="${THREAD}"/></mask></defs><path class="shade" mask="url(#pulled)" d="${THREAD}"/><path class="run" mask="url(#pulled)" d="${THREAD}"/><g class="needle"><path class="tail" d="M-84 0C-104 0 -122 3 -140 9"/><path d="M-92 -2.4Q-96 0 -92 2.4L-12 1.6L14 0L-12 -1.6Z"/><path class="eye" d="M-88 0H-77"/></g></svg></div>`
  : kind === 'rose' ? '<div class="seam seam-rose" aria-hidden="true"><i></i><span></span><i></i></div>'
  : `<div class="seam seam-${kind}" aria-hidden="true"></div>`;
const THREAD = 'M-40 172C170 172 300 84 468 88S690 186 812 172C918 160 968 74 914 58C858 42 838 146 948 172S1248 128 1480 112';

const closing = (c = {}) => `
<section class="twill close band" aria-labelledby="close-h"><div class="wrap">
  <div><h2 id="close-h">${c.title || 'Send us your logo'}</h2>
  <p class="lead">${c.text || 'Tell us the item, the quantity, the size and the date you need it. We will come back to you with a quote.'}</p>
  <div class="actions"><a class="btn light" href="${c.href || '/quote/'}">${c.button || 'Get a quote'}</a><a class="more tel-only" href="tel:${CONTACT.phones[0][1]}">Call ${CONTACT.phones[0][0]}</a><a class="more web-only" href="${esc(waLink(CONTACT.people[0]))}" rel="noopener" data-chat>WhatsApp us</a></div></div>
  <img class="seal" src="/assets/img/emblem.svg" width="339" height="339" alt="" loading="lazy">
</div></section>`;

export function layout(p) {
  const url = SITE + p.path, title = p.title, cur = tabFor(p.path);
  // The phone header: back goes up one level when there is no page to go back to, and the page's short name replaces the logo once its headline has scrolled away.
  const parent = p.trail?.length > 1 ? p.trail.at(-2)[1] : '/', short = p.short || (p.trail ? p.trail.at(-1)[0] : NAME);
  p = { ...p, body: labelTables(p.body) };
  if (p.desc.length > 165) console.warn(`Long description (${p.desc.length}): ${p.path}`);
  const graph = [...(p.path === '/' ? [business, { '@type': 'WebSite', url: `${SITE}/`, name: NAME, inLanguage: 'en-ZA' }] : [{ '@type': 'LocalBusiness', '@id': business['@id'], name: NAME, url: business.url }]), ...(p.trail ? [crumbSchema(p.trail)] : []), ...(p.schema || [])];
  return `<!doctype html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(p.desc)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="${p.article ? 'article' : 'website'}">
<meta property="og:site_name" content="${NAME}">
<meta property="og:locale" content="en_ZA">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/img/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${p.path === '/' ? '#16060b' : '#fcfaf7'}">
<link rel="icon" href="/favicon.ico?v=6" sizes="16x16 32x32 48x48">
<link rel="apple-touch-icon" href="/assets/img/icon-180.png?v=6">
<link rel="manifest" href="/assets/site.webmanifest">
<link rel="preload" href="/assets/fonts/bellefair.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/jost.woff2" as="font" type="font/woff2" crossorigin>
${p.head || ''}<link rel="stylesheet" href="/assets/css/site.css">
${(p.css || []).map((c) => `<link rel="stylesheet" href="/assets/css/${c}.css">\n`).join('')}<script>/* Page changes move like an app: on a phone a new page slides in from the right and going back slides it away; a tab in the tab bar swaps in place. The studio slides on every screen. Runs before the first paint. */addEventListener('pagereveal',function(e){var v=e.viewTransition,n=window.navigation,a=n&&n.activation;if(!v||!v.types||!a||!a.from)return;var t='';try{t=sessionStorage.getItem('rz-vt')||'';sessionStorage.removeItem('rz-vt')}catch(x){}var app=function(u){return new URL(u).pathname.indexOf('/design/studio/')===0},f=app(a.from.url),g=app(location.href);if(g&&!f)t='push';else if(f&&!g)t='pop';else if(!matchMedia('(max-width: 48rem)').matches)t='';else if(a.navigationType==='traverse')t=a.entry.index<a.from.index?'pop':'push';else if(!t)t='push';if(t)v.types.add(t)});</script>
<script type="module" src="/assets/js/site.js"></script>
${(p.scripts || []).map((s) => `<script type="module" src="/assets/js/${s}.js"></script>`).join('\n')}
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>
</head>
${p.app ? `<body class="app">
<main id="main" class="app-main">${p.body}</main>
</body>
</html>` : `<body>
<a class="skip" href="#main">Skip to content</a>
<header class="head${p.path === '/' || p.over ? ' over' : ''}"><div class="wrap">
  ${p.path === '/' ? '' : `<a class="nav-back" href="${parent}" aria-label="Back" data-back>${ico('chevron-left')}</a>`}
  <a class="logo" href="/" aria-label="Rozelle Embroidery, home"><img src="/assets/img/logo.svg" width="297" height="72" alt=""></a>
  <p class="nav-title" aria-hidden="true">${esc(short)}</p>
  <nav aria-label="Main"><ul>${navLinks(p.path)}</ul></nav>
  <a class="btn small" href="/quote/">Get a quote<span class="count"></span></a>
  <button class="nav-share" type="button" aria-label="Share this page" data-share hidden>${ico('share')}</button>
  <button class="menu-btn" id="drawer-open" type="button" aria-expanded="false" aria-controls="drawer"><span class="menu-word">Menu</span><svg class="menu-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg></button>
</div><div class="head-thread" aria-hidden="true"></div></header>
<dialog class="drawer" id="drawer" aria-label="Menu"><div class="drawer-scroll"><div class="drawer-sheet">
  <div class="d-bar"><p class="d-title">Menu</p><button class="d-close" id="drawer-close" type="button" autofocus aria-label="Close menu">${ico('x')}</button></div>
  <div class="d-quick"><a class="d-q main" href="/quote/">${ico('file-text')}<span>Quote</span><i class="count"></i></a><a class="d-q" href="${esc(waLink(CONTACT.people[0]))}" rel="noopener" data-chat>${WA_ICON}<span>WhatsApp</span></a><a class="d-q" href="tel:${CONTACT.people[0][2]}">${ico('phone')}<span>Call</span></a><a class="d-q" href="/design/">${ico('palette')}<span>Studio</span></a></div>
  <a class="d-reviews" href="${REVIEWS.url}" rel="noopener" target="_blank"><b class="d-score" data-rating>${REVIEWS.rating.toFixed(1)}</b><span class="visually-hidden"> out of 5 from </span><span>${stars()}<span class="d-rc"><span data-count>${REVIEWS.count}</span> ${REVIEWS.label}</span></span>${ico('arrow-up-right', 'd-chev')}</a>
  <nav aria-label="Menu">${drawerLinks(p.path)}</nav>
  <h2 class="d-h">Talk to us</h2>
  <ul class="d-list d-contact">${CONTACT.people.map((who) => `<li><span class="d-ic">${who[0][0]}</span><span class="d-t"><b>${who[0]}</b><small>${who[1]}</small></span><a href="${esc(waLink(who))}" rel="noopener" aria-label="WhatsApp ${who[0]}">${WA_ICON}</a><a href="tel:${who[2]}" aria-label="Call ${who[0]}">${ico('phone')}</a></li>`).join('')}<li><a href="mailto:${CONTACT.email}"><span class="d-ic">${ico('mail')}</span><span class="d-t"><b>Email</b><small>${CONTACT.email}</small></span>${ico('chevron-right', 'd-chev')}</a></li></ul>
  <p class="d-foot">Centurion, Gauteng. Delivery in Pretoria and Johannesburg by arrangement.</p>
</div></div></dialog>
<main id="main">${p.trail ? crumbs(p.trail) : ''}${p.body}</main>
${p.noclose ? '' : closing(p.close)}
${p.path === '/quote/' ? '' : `<nav class="dock" aria-label="Quick actions"><a href="/services/" data-tab${cur('services', '/services/')}>${ico('shirt')}<span>Services</span></a><a href="/design/" data-tab${cur('studio', '/design/')}>${ico('palette')}<span>Studio</span></a><a class="go" href="/quote/" data-tab>${ico('file-text')}<span>Quote</span><i class="count"></i></a><a class="wa" href="${esc(waLink(CONTACT.people[0]))}" rel="noopener" data-chat>${WA_ICON}<span>WhatsApp</span></a><button type="button" data-menu aria-controls="drawer" aria-expanded="false"${tabOf(p.path) === 'more' ? ' aria-current="true"' : ''}>${ico('layout-grid')}<span>More</span></button></nav>`}
<div class="toasts" aria-live="polite"></div>
${p.path === '/quote/' ? '' : `<div class="floats"><aside class="float-reviews" aria-label="Google reviews" data-reviews="${REVIEWS.elfsight}" hidden><button class="fr-x" type="button" aria-label="Hide reviews">${ico('x')}</button></aside><a class="btn dark float-wa" href="${esc(waLink(CONTACT.people[0]))}" rel="noopener" data-chat>${WA_ICON}<span>WhatsApp us</span></a></div>`}
${chatSheet()}
<footer class="foot"><div class="wrap">
  <div class="cols">
    <div class="stack"><img src="/assets/img/logo-white.svg" width="338" height="82" alt="Rozelle Embroidery Studio" loading="lazy"><p>Embroidery, digitising and branded clothing from Centurion. Delivery in Pretoria, Johannesburg and surrounding areas by arrangement, at additional cost.</p></div>
    <div class="foot-links"><h2>Services</h2><ul><li><a href="/services/logo-embroidery/">Logo embroidery</a></li><li><a href="/services/cap-embroidery/">Cap embroidery</a></li><li><a href="/services/badges-and-patches/">Badges and patches</a></li><li><a href="/fashion-embroidery/">Fashion embroidery</a></li><li><a href="/design/logo-design/">Logo design</a></li><li><a href="/design/">Free logo maker</a></li><li><a href="/services/logo-and-patch-design/">Logo and patch design</a></li><li><a href="/services/logo-digitising/">Logo digitising</a></li><li><a href="/services/personalised-towels-and-gifts/">Towels and gifts</a></li><li><a href="/corporate-clothing/">Corporate clothing</a></li></ul></div>
    <div class="foot-links"><h2>Find your way</h2><ul><li><a href="/embroidery-pretoria/">Embroidery in Pretoria</a></li><li><a href="/embroidery-johannesburg/">Embroidery in Johannesburg</a></li><li><a href="/schools/">School and matric wear</a></li><li><a href="/clubs-and-teams/">Clubs and teams</a></li><li><a href="/hospitality/">Lodges and guest houses</a></li><li><a href="/security-and-uniformed-services/">Security and uniformed services</a></li><li><a href="/other-sectors/">Other sectors</a></li><li><a href="/design/school-crest-maker/">School crest maker</a></li><li><a href="/design/patch-maker/">Patch maker</a></li><li><a href="/design/cap-logo-maker/">Cap logo maker</a></li><li><a href="/logo-preview/">Logo preview</a></li><li><a href="/journal/">Journal</a></li></ul></div>
    <div class="foot-contact"><h2>Contact</h2><ul>${CONTACT.phones.map(([t, h]) => `<li><a href="tel:${h}">${t}</a></li>`).join('')}<li>Fax ${CONTACT.fax}</li><li><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></li><li>Centurion, Gauteng</li></ul></div>
  </div>
  <div class="legal"><span>© ${new Date().getFullYear()} Rozelle Embroidery</span><a href="/privacy/">Privacy</a><a href="/image-credits/">Image credits</a></div>
</div></footer>
</body>
</html>`}`;
}
