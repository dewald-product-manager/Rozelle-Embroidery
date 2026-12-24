# Rozelle Embroidery website

Static HTML, CSS and JavaScript. Needs Node 20 or newer to build and no other packages.

```
node build.mjs        # writes the finished site to site/
node serve.mjs        # http://localhost:4321
```

- `src/pages/` holds the words and page structure
- `src/lib.mjs` holds the header, footer, contact details and search data
- `src/assets/` holds styles, scripts, fonts and images
- `site/` is the output. Upload its contents to the web host. Do not edit it by hand
- The browser icon is the R from the seal: `favicon.svg`, `favicon.ico` and `icon-180.png` in `src/assets/img/`. Search engines get `logo-seal.png`
- `src/prices.mjs` holds the design prices. Change them there and nowhere else
- `photos/` holds the original photographs. `docs/` holds the market research, the image brief, the ChatGPT image prompts, the full shot list for every section (`docs/image-list.md`) and the sample artwork

## Pictures and movement

The moving parts use no libraries.

- `src/assets/js/hero.js` sews the name on the home page in 3D (WebGL 2). It stops when out of view, has a pause button, draws fewer pixels on slow devices, and shows a still picture where WebGL is missing
- `src/assets/js/motion.js` and the "Movement" part of `site.css` run the scroll effects. Visitors who ask their device for less motion get the finished state. Browsers without scroll-driven animation get a plain, complete page
- `src/assets/js/stitch.js` is the stitch engine behind the logo preview, the crest scene and the sample badges

These scripts make the pictures. They need Python with Pillow, NumPy and Playwright, plus Chrome. `marks.py` and `hero-letters.py` also need the local server running.

```
python tools/photos.py          # one studio look for every photograph in photos/
python tools/marks.py           # the eight sample badges, flat and stitched
python tools/seams.py           # the stitched strips between sections
python tools/hero-letters.py    # the stitches for the name in the hero
```

The quote form has no server behind it. It writes an email in the visitor's own mail app.
