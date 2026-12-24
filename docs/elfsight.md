# Google reviews widget (Elfsight): settings to paste

The site shows the Elfsight Google Reviews widget `783df508-5864-4a3b-ab48-2a02bd344aef` in the lower-left corner on screens wider than a tablet, once the visitor scrolls past the first screen. The site places it, shows it, and hides it near the footer and while the WhatsApp card is open. On phones the widget is not loaded at all; the menu shows the rating and links to the Google listing instead.

Checked on 23 December 2026: the widget loads from localhost, and the profile it reads is **Rozelle Embroidery and Crafts**, 539 Felsiet St, Elardus Park, Pretoria. It has a rating of **4.3** from **21** reviews.

## 1. Settings in the Elfsight editor

| Setting | Set it to | Why |
|---|---|---|
| Layout | Light Sticker (as now) | The round badge fits the corner. Clicking it opens the full list. |
| Display mode | **Inline** (as now). Do not choose Floating. | The site already pins it to the corner. Floating mode would stack a second fixed badge on top of it and would ignore the footer and phone rules. |
| Visibility on devices | All devices | The site loads it only on large screens anyway. |
| Rating colour | `#B08A52` | Site gold. A fallback in case Elfsight renames a class. |
| Accent colour | `#961732` | Site wine. |
| Open links in new tab | On (as now) | |
| Filter | Your choice. It is now set to 5 stars and reviews with text only. | The badge says 21 reviews, but the list shows 16. To show every review, set minimum rating to "All" and turn off "only with text". |
| Allowed domains | `rozelleembroidery.co.za` and `www.rozelleembroidery.co.za` | Stops other sites using your widget. If you also want to test locally, add `localhost`. |

## 2. Custom CSS (Style → Custom CSS)

Paste all of it. It only uses Elfsight's stable `es-` class names. It sets the fonts to the site's Bellefair and Jost, which the site already loads. Stars and the ring use thread gold, the button uses wine, and the popup is the site's warm paper. To keep Google's four-colour wordmark, delete the two lines under "Google wordmark".

```css
/* Rozelle Embroidery: Elfsight Google Reviews (layout: Light Sticker + popup)
   Paste into Widget editor > Style > Custom CSS. Selectors use Elfsight's
   stable es-* classes only (never the hashed sc-/xxxx classes).
   Fonts come from the host page (Bellefair + Jost are loaded by site.css). */

/* ---------- tokens + base font (badge root and popup root) ---------- */
.es-main-container,
.es-popup-container {
  --rz-bg: #fcfaf7;
  --rz-ink: #320a15;
  --rz-muted: rgb(50 10 21 / .62);
  --rz-wine: #961732;
  --rz-deep: #7a1027;
  --rz-gold: #b08a52;
  --rz-line: rgb(50 10 21 / .12);
  --rz-shadow: 0 1px 2px rgb(50 10 21 / .06), 0 8px 24px -8px rgb(50 10 21 / .18);
  font-family: Jost, "Segoe UI", system-ui, sans-serif !important;
  color: var(--rz-ink);
  -webkit-font-smoothing: antialiased;
}

/* ---------- stars: gold everywhere (badge, header, reviews) ---------- */
.es-rating-container .es-rating-item-filled svg path { fill: #b08a52 !important; }
.es-rating-container .es-rating-item-unfilled svg path { fill: rgb(50 10 21 / .14) !important; }

/* ---------- sticker badge ---------- */
.es-badge-container {
  border: 0 !important;
  box-shadow: var(--rz-shadow) !important;
  transition: transform .25s cubic-bezier(.2,.7,.2,1), box-shadow .25s ease;
}
.es-light-sticker-container { cursor: pointer; border-radius: 50%; }
.es-light-sticker-container:hover .es-badge-container,
.es-badge-container:hover { transform: translateY(-2px); }
.es-light-sticker-container:focus-visible { outline: 2px solid #b08a52; outline-offset: 4px; }

/* Google 4-colour ring -> thin gold ring on warm white */
.es-light-sticker-circle {
  border-width: 2px !important;
  background:
    linear-gradient(#fcfaf7, #fcfaf7) padding-box,
    conic-gradient(from 210deg, #b08a52, #d6c3a2, #b08a52, #8a6a3a, #b08a52) border-box !important;
}
.es-light-sticker-circle::after { background: transparent !important; }
/* inner hairline for an embroidered "double ring" feel */
.es-light-sticker-circle::before {
  content: ""; position: absolute; inset: 3px; border-radius: 50%;
  border: 1px dashed rgb(150 23 50 / .28); pointer-events: none;
}
/* keep the shine but make it a soft gold glint */
.es-sticker-shine-stripe {
  background: linear-gradient(90deg, transparent, rgb(214 195 162 / .9), transparent) !important;
}

.es-sticker-rating-number {
  font-family: Bellefair, "Times New Roman", serif !important;
  font-weight: 400 !important;
  font-size: 26px !important;
  line-height: 1 !important;
  letter-spacing: .01em;
  color: #320a15 !important;
}
/* Google wordmark: one quiet tone instead of four colours */
.es-light-sticker-container .es-google-logo svg path { fill: #7a1027 !important; }
.es-light-sticker-container .es-google-logo { opacity: .85; }

/* ---------- popup ---------- */
.es-backdrop-container {
  background: rgb(50 10 21 / .45) !important;
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
}
.es-popup-content,
.es-reviews-popup-content-popup,
.es-reviews-popup-content-container {
  background: #fcfaf7 !important;
}
.es-popup-content {
  border-radius: 10px !important;
  box-shadow: 0 30px 80px -20px rgb(50 10 21 / .45) !important;
}
.es-popup-close-control-icon,
.es-popup-close-button { color: #320a15 !important; }
.es-popup-close-button svg path { fill: currentColor !important; }
.es-popup-close-button:hover { color: #961732 !important; }

/* header: "Google Reviews 4.3 ★★★★☆ (21)" */
.es-header-heading-text {
  font-family: Bellefair, "Times New Roman", serif !important;
  font-weight: 400 !important;
  font-size: 26px !important;
  color: #320a15 !important;
  letter-spacing: .01em;
}
.es-header-heading-logo svg path { fill: #7a1027 !important; }
.es-header-rating .es-rating-value,
.es-rating-value {
  font-family: Bellefair, "Times New Roman", serif !important;
  font-weight: 400 !important;
  color: #320a15 !important;
}
.es-header-rating-reviews-count { color: rgb(50 10 21 / .62) !important; }
.es-reviews-popup-content-header { border-bottom-color: rgb(50 10 21 / .12) !important; }

/* "Review us on Google" button (Elfsight sets inline styles, hence !important) */
.es-header-write-review-button {
  background-color: #961732 !important;
  border-color: #961732 !important;
  color: #fcfaf7 !important;
  border-radius: 8px !important;
  font-family: Jost, "Segoe UI", sans-serif !important;
  font-weight: 500 !important;
  letter-spacing: .04em;
  box-shadow: 0 1px 2px rgb(50 10 21 / .12);
  transition: background-color .2s ease, transform .2s ease;
}
.es-header-write-review-button .es-button-base-overlay { border-radius: 8px !important; padding: 10px 20px !important; }
.es-header-write-review-button:hover { background-color: #7a1027 !important; border-color: #7a1027 !important; }
.es-header-write-review-button:active { transform: translateY(1px); }
.es-header-write-review-button:focus-visible { outline: 2px solid #b08a52 !important; outline-offset: 3px; }

/* reviews: flat on the warm popup, hairline separators */
.es-review-background-container,
.es-reviews-popup-review-container .es-review-container {
  background: transparent !important;
  box-shadow: none !important;
}
.es-popup-close-control-container,
.es-popup-close-button { background: #fff !important; box-shadow: 0 0 0 1px rgb(50 10 21 / .12) !important; }
.es-reviews-popup-review-separator-line { background: rgb(50 10 21 / .12) !important; border-color: rgb(50 10 21 / .12) !important; height: 1px !important; opacity: 1 !important; }
.es-review-author-name {
  font-family: Jost, "Segoe UI", sans-serif !important;
  font-weight: 600 !important;
  color: #320a15 !important;
}
a.es-review-author-name-container:hover .es-review-author-name { color: #961732 !important; }
.es-review-info-date { color: rgb(50 10 21 / .55) !important; font-size: 12.5px !important; letter-spacing: .02em; }
.es-review-content,
.es-review-content-text-container,
.es-text-shortener {
  font-family: Jost, "Segoe UI", sans-serif !important;
  color: #320a15 !important;
  font-size: 15px !important;
  line-height: 1.65 !important;
}
.es-text-shortener-control { color: #961732 !important; font-weight: 500 !important; }
.es-text-shortener-control:hover { color: #7a1027 !important; }
.es-review-avatar-container { box-shadow: 0 0 0 1px rgb(50 10 21 / .08); border-radius: 50%; }
.es-popup-container a:focus-visible { outline: 2px solid #b08a52; outline-offset: 2px; border-radius: 4px; }

/* scrollbar inside the popup */
.es-scrollable-container { scrollbar-width: thin; scrollbar-color: rgb(150 23 50 / .35) transparent; }

@media (prefers-reduced-motion: reduce) {
  .es-sticker-shine { display: none !important; }
  .es-badge-container { transition: none !important; }
}
```

## 3. Custom JS (Settings → Custom JS)

It does three things:
1. Adds `rel="noopener"` to Google links.
2. Sends the live rating to the page, so the menu shows the current numbers (the site listens for the `rozelle:reviews` event).
3. Sends click events to Google Analytics, if analytics is ever added. Until then it does nothing.

```js
// Rozelle Embroidery: Elfsight Custom JS (Widget editor > Settings > Custom JS)
// Runs as Function('widget','util', code). `util` searches the widget's shadow roots.
// Elfsight's validator refuses `var`, so this uses const and let only.
// 1) Harden external links. 2) Tell the host page the rating, so the site's
//    mobile menu / bottom bar can show "4.3 ★ · 21 Google reviews" without a 2nd fetch.
// 3) Send click events to GA4 if gtag exists (no-op otherwise).
(() => {
  const track = (name, params) => {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  };
  util.waitForElement('.es-light-sticker-container').then((badge) => {
    badge.addEventListener('click', () => track('reviews_badge_open'));
    let tries = 0;
    const read = () => {        // label reads "Rating: 0 ... 0 reviews" until data arrives
      const m = (badge.getAttribute('aria-label') || '').match(/Rating:\s*([\d.]+).*?(\d+)\s+review/i);
      if (m && parseFloat(m[1]) > 0) {
        const detail = { rating: parseFloat(m[1]), count: parseInt(m[2], 10) };
        window.__rozelleReviews = detail;
        window.dispatchEvent(new CustomEvent('rozelle:reviews', { detail: detail }));
      } else if (tries++ < 40) setTimeout(read, 250);
    };
    read();
  });
  if (window.__rozelleReviewsClicks) return;   // Custom JS can re-run; bind once
  window.__rozelleReviewsClicks = true;
  document.addEventListener('click', (e) => {
    const path = e.composedPath ? e.composedPath() : [e.target];
    for (const n of path) {
      if (!n || !n.matches) continue;
      if (n.matches('.es-header-write-review-button')) { track('reviews_write_click'); break; }
      if (n.matches('a[href]') && /google\./.test(n.href)) {
        n.target = '_blank'; n.rel = 'noopener noreferrer';
        track('reviews_link_click', { link_url: n.href }); break;
      }
    }
  }, true);
})();
```

## 4. When the rating changes

The phone menu shows **4.3** and **21 reviews**, stored in `REVIEWS` in `src/lib.mjs`. Phones never load the widget, so these numbers do not update by themselves. Update them now and then, for example after each batch of new reviews, then rebuild.

## 5. Privacy (already on /privacy/)

When the widget loads, the browser contacts these Elfsight domains:
- `elfsightcdn.com`
- `core.service.elfsight.com`
- `universe-static.elfsightcdn.com`
- `static.elfsight.com`
- `service-reviews-ultimate.elfsight.com`
- `phosphor.utils.elfsightcdn.com`, for reviewer photos, and only once the list is opened.

It sets two third-party cookies: `elfsight_viewed_recently`, for about 17 minutes, and Cloudflare's `_cfuvid`. It stores nothing on the site's own domain.

The widget transfers about 305 KB before anyone opens it, and about 470 KB with the list open. This is why it loads only on large screens, and only after scrolling.
