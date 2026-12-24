// Design prices, in rand. The only place they are written: the pages read them from here.
// Set a little below what comparable South African studios published in December 2026 (see docs/market-research.md).
// ROZELLE MUST CONFIRM THESE, and whether VAT applies, before the site goes live.
export const DESIGN = {
  logo: ['Logo design', 1295, 'Two ideas to choose from and two rounds of changes'],
  redraw: ['Logo refresh', 625, 'Your current logo updated, tidied or redrawn as a clean file'],
  starter: ['Starter set', 2555, 'Logo, business card, letterhead and email signature'],
  patch: ['Patch or cap design', 630, 'One idea drawn for thread, with a border'],
  card: ['Business card', 630, 'Two sides, ready for the printer'],
  flyer: ['Flyer or poster', 485, 'One side, any standard size'],
  menu: ['Menu or price list', 595, 'One page'],
  sign: ['Sign or banner', 945, 'Artwork at the size your sign writer needs'],
  social: ['Social media set', 555, 'Four matching posts'],
  profile: ['Company profile', 3780, 'Eight pages, for print or email'],
  hour: ['Anything else', 315, 'Per hour, agreed before we start'],
};
// What studios typically charge: the middle of the published prices in docs/market-research.md (December 2026).
export const TYPICAL = { logo: 2080, redraw: 1040, card: 1040, flyer: 1170, sign: 1560, menu: 969, social: 899, profile: 6240, hour: 520 };
export const rand = (n) => `R${String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')}`;
export const priceList = (keys = Object.keys(DESIGN)) => `<dl class="prices">${keys.map((k) => { const [t, p, d] = DESIGN[k]; return `<div><dt>${t}<span>${d}</span></dt><dd><small>${k === 'hour' ? '' : 'from '}</small>${rand(p)}${TYPICAL[k] ? `<span class="typical">Studios charge about ${rand(TYPICAL[k])}</span>` : ''}</dd></div>`; }).join('')}</dl>`;
