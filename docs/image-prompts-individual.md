# One prompt per image

Each prompt below is complete. Copy one block into ChatGPT, attach the artwork it names from `docs/artwork/`, and generate. The style text is the same in every prompt, word for word. That is what keeps the set consistent, so don't shorten it.

**After generating:** save the largest size as `photos/<file name>.png` and run `python tools/photos.py <file name>`. That crops and grades it like the rest of the site. Then tell us which files are ready, and we switch the pages over.

**Reject and regenerate if:** the stitching looks printed or flat; any letter is wrong; the badge differs from the attached artwork; a face shows; a brand or label appears; or the light comes from the right.

**To fix one detail, send in the same chat:** "Keep everything the same, but [one change]." Change one thing at a time.

## New, 24 December 2026

### `cc-jackets` (replaces the current picture)
4:5 · Home page (the clothing list, shown first) and Corporate clothing, hoodies and jackets card · Attach: `business.png`.

Why: the current mark is stitched all white, although the artwork is white and pale blue; it reads as printed rather than stitched; and the background is a wine vignette instead of the house's flat charcoal-wine.

```
A charcoal grey softshell jacket on a dark walnut wooden hanger, front view turned very slightly to the left, zipped to the top with a stand-up collar, filling most of the frame. On the wearer's left chest, which is the right side of the picture, the attached mark embroidered exactly as in the artwork: four quarter-circle shapes forming a square, the top left and bottom right in white, the top right and bottom left in pale blue, with the gaps between them showing the jacket fabric. The mark is 9 cm wide in real life, about three times the width of the zip tape, its top about 18 cm below the shoulder seam, centred between the zip and the side seam, clear of the zip, the pockets and every seam. The four shapes are fill stitch in short rows offset like brickwork, each edged with a fine satin border, slightly raised. Background: one seamless matte surface in deep charcoal-wine (#2a0c14). Photorealistic editorial product photograph of real machine embroidery, from one consistent studio shoot. Full-frame camera, 85 mm lens, f/5.6, everything that matters in sharp focus. One large soft light from the upper left at a low angle, so the raised thread casts tiny shadows, falling off gently to a darker right side. No second light, no glow, no lens flare. Neutral white balance, deep soft blacks, slightly muted colours, fine natural grain. The embroidery is real: letters, outlines and borders are satin stitch, parallel threads lying side by side across the width of each stroke, slightly raised, with a soft sheen that changes with the thread direction. Larger areas are fill stitch in short rows offset like brickwork. The fabric is pulled in a little around the stitching, with one small natural flaw such as a thread end or a slight wave in the cloth. No faces; people appear only as hands or a cropped torso. No flat print, vinyl, foil, plastic 3D letters, metal badges, brand names, labels with text, watermarks or extra props. Aspect ratio 4:5.
```
Check: the mark is about the width of a hand's palm next to the jacket, two shapes white and two pale blue, and nothing is written anywhere on the jacket.

**After generating:** save it as `photos/cc-jackets.png` (it replaces the current file) and tell us; we run `tools/photos.py cc-jackets` and the site picks it up in both places.

## New, 23 December 2026

- **Real photos come first.** Google, and people choosing a supplier, trust real work more than any generated picture. When you can, photograph: the machine sewing (a 10-second phone video too), three or four finished orders with the customer's permission, your work table, and the two of you at work, with hands and torsos only if you prefer no faces. Use the house look below: warm stone or charcoal-wine background, light from the upper left. Save them in `photos/` and we place them on the home, Pretoria, Services and Google Business pages. See also [external-todo.md](external-todo.md).
- **The new maker pages need no new pictures.** The school crest, patch and cap logo makers (`/design/school-crest-maker/`, `/design/patch-maker/`, `/design/cap-logo-maker/`) and the logo design page use pictures already on the site.
- **The moving words on the home page** are now drawn by `tools/kinetic.py` from the Bellefair letter shapes, with a fill-stitch texture. Nothing to generate.

## Still wanted, 22 December 2026

All other pictures from the curation pass are on the site. These are left, in order of importance:

1. **Scale and placement fixes, prompts 6 to 13.** A pass over all 73 photos found eight where the embroidery is the wrong size or in the wrong place for a real garment. Three of them are on the home page: `svc-caps`, `cc-golf` and `svc-corporate`. One, `post-placement`, sits in the article about placement and contradicts it.
2. **`cap-machine`** and **`machine-dark`** replace the last two stock photos with a story (the Caps page and the Services overview). One shows someone else's cap, the other a real machine maker's name.
3. **`idea-workjacket`** and **`post-cost`** fix two of our own pictures: a background that does not match its row, and a quote dated 2025.
4. **`lodge-gowns`** is optional. The Hospitality page no longer has a wide picture; this would bring one back.
5. **Backgrounds, prompt 14, optional.** `baby-blanket` sits on cold grey and `patched-jacket` on lilac.

**Real sizes.** Every garment picture must match the sizes our articles give: 8 to 10 cm on the left chest (about three times the placket's width, level with the bottom of the placket, a gap of half its width to the placket), at most 5.5 cm high on a cap front, and clear of every button, flap, seam and neckline. The full table is in [image-prompts.md](image-prompts.md#real-sizes).

**Pictures checked and fine as they are:** angles, scale and composition are right on all the others, including `school-blazer`, `post-golf`, `post-time`, `team-stack`, `polos`, `lodge-gown`, `workwear-back` and all the patch and towel pictures.

**The house look, for every new picture:**
- **Backgrounds:** use only warm stone (#d8cfc4) for light garments and flat lays, and deep charcoal-wine (#2a0c14) for dark garments and hero pictures. Never cold grey, pure white, pink or green.
- **Light:** one soft light from the upper left. The right side is always the darker side.
- **Logos:** only the made-up brands in `docs/artwork/`, including `security.png` (Koppie Guard).
- **Names on garments:** South African names, such as Thabo, Lerato, N. Dlamini, Dr N. Mokoena and K. Nkosi.
- **Thread colours:** wine red, cream, forest green, navy, gold, pale blue, orange and charcoal.

**Stock photos that stay:** `suite` (Hospitality) and `thread-wall` (404 page). `cap-machine` and `machine-dark` stay until their replacements are in. When one is replaced, we remove its photographer from the Image credits page.

**Not needed any more:** `machine-room`. The Pretoria page now uses `needles`. A real photograph of the workshop is still the best picture for that page (see [image-brief.md](image-brief.md)).

## Prompts

### 1. `cap-machine`
3:2 · Caps page, how caps are stitched · Attach: `lodge.png`.

Why: the current stock photo shows someone else's blue cap and lettering under a crowded machine head, in cold light.

```
Use the attached artwork exactly as drawn: same shapes, colours and words. Close view of a khaki cap clamped on the curved cap frame of an embroidery machine, the attached badge half stitched on the front: the green tree is done, the orange sun is being sewn now. One needle is down in the cloth. Two hands at the bottom edge of the frame steady the brim. Thread cones in green, orange and cream are soft and out of focus above. Photorealistic editorial product photograph of real machine embroidery, from one consistent studio shoot. Full-frame camera, 85 mm lens, f/5.6, everything that matters in sharp focus. One large soft light from the upper left at a low angle, so the raised thread casts tiny shadows, falling off gently to a darker right side. No second light, no glow, no lens flare. Neutral white balance, deep soft blacks, slightly muted colours, fine natural grain. The embroidery is real: letters, outlines and borders are satin stitch, parallel threads lying side by side across the width of each stroke, slightly raised, with a soft sheen that changes with the thread direction. Larger areas are fill stitch in short rows offset like brickwork. The fabric is pulled in a little around the stitching, with one small natural flaw such as a thread end or a slight wave in the cloth. No faces; people appear only as hands or a cropped torso. No flat print, vinyl, foil, plastic 3D letters, metal badges, brand names, labels with text, watermarks or extra props. Aspect ratio 3:2.
```
### 2. `machine-dark`
3:2 · Services overview · Attach: nothing.

Why: the current stock photo shows a real machine maker's name on the machine.

```
A modern single-head embroidery machine with a 15-needle head and a small touch screen, three-quarter view from the left, on a dark workbench. Thread cones on the top rack in wine red, cream, forest green, navy and gold. A hoop of navy cloth sits on the arm. The machine has no visible maker's name or logo; the screen shows only a simple outline of a shield. Background: one seamless matte surface in deep charcoal-wine (#2a0c14). Photorealistic editorial product photograph of real machine embroidery, from one consistent studio shoot. Full-frame camera, 85 mm lens, f/5.6, everything that matters in sharp focus. One large soft light from the upper left at a low angle, so the raised thread casts tiny shadows, falling off gently to a darker right side. No second light, no glow, no lens flare. Neutral white balance, deep soft blacks, slightly muted colours, fine natural grain. The embroidery is real: letters, outlines and borders are satin stitch, parallel threads lying side by side across the width of each stroke, slightly raised, with a soft sheen that changes with the thread direction. Larger areas are fill stitch in short rows offset like brickwork. The fabric is pulled in a little around the stitching, with one small natural flaw such as a thread end or a slight wave in the cloth. No faces; people appear only as hands or a cropped torso. No flat print, vinyl, foil, plastic 3D letters, metal badges, brand names, labels with text, watermarks or extra props. Aspect ratio 3:2.
```
### 3. `idea-workjacket`
4:5 · Home, "ideas" row · Attach: nothing. Send the line in the chat that made the original, or attach the current picture from `photos/`.

Why: the other ideas sit on charcoal-wine; this one is on stone.

```
Keep everything the same, but change the background to one seamless matte surface in deep charcoal-wine (#2a0c14), and keep the light from the upper left.
```
### 4. `post-cost`
3:2 · Article: what embroidery costs · Attach: `business.png`.

Why: the quote in the picture shows a 2025 date and unreadable text. Prices on the site are in rand.

```
Use the attached artwork exactly as drawn: same shapes, colours and words. A navy golf shirt folded on the left with the attached mark on the left chest. On the right, a printed A4 quote lying flat, with the attached mark small at the top, the heading Quote, three short lines of grey text, and a total that reads R 4 850.00. A plain black calculator at the bottom right corner. Background: one seamless matte surface in warm stone (#d8cfc4). Photorealistic editorial product photograph of real machine embroidery, from one consistent studio shoot. Full-frame camera, 85 mm lens, f/5.6, everything that matters in sharp focus. One large soft light from the upper left at a low angle, so the raised thread casts tiny shadows, falling off gently to a darker right side. No second light, no glow, no lens flare. Neutral white balance, deep soft blacks, slightly muted colours, fine natural grain. The embroidery is real: letters, outlines and borders are satin stitch, parallel threads lying side by side across the width of each stroke, slightly raised, with a soft sheen that changes with the thread direction. Larger areas are fill stitch in short rows offset like brickwork. The fabric is pulled in a little around the stitching, with one small natural flaw such as a thread end or a slight wave in the cloth. No faces; people appear only as hands or a cropped torso. No flat print, vinyl, foil, plastic 3D letters, metal badges, brand names, labels with text, watermarks or extra props. Aspect ratio 3:2.
```
### 5. `lodge-gowns` (optional)
3:2 · Hospitality, wide picture · Attach: `lodge.png`.

Why: the old stock photo of two plain gowns was retired, so Hospitality has no wide picture. This would add one that matches the other lodge pictures.

```
Use the attached artwork exactly as drawn: same shapes, colours and words. Two white waffle bathrobes hanging side by side on dark wooden hooks against a warm limewashed plaster wall, front view. Each robe has the attached badge embroidered on the left chest, about 7 cm wide. The belts hang loose. A folded white towel with the same badge lies on a wooden bench below. Background: one seamless matte surface in warm stone (#d8cfc4). Photorealistic editorial product photograph of real machine embroidery, from one consistent studio shoot. Full-frame camera, 85 mm lens, f/5.6, everything that matters in sharp focus. One large soft light from the upper left at a low angle, so the raised thread casts tiny shadows, falling off gently to a darker right side. No second light, no glow, no lens flare. Neutral white balance, deep soft blacks, slightly muted colours, fine natural grain. The embroidery is real: letters, outlines and borders are satin stitch, parallel threads lying side by side across the width of each stroke, slightly raised, with a soft sheen that changes with the thread direction. Larger areas are fill stitch in short rows offset like brickwork. The fabric is pulled in a little around the stitching, with one small natural flaw such as a thread end or a slight wave in the cloth. No faces; people appear only as hands or a cropped torso. No flat print, vinyl, foil, plastic 3D letters, metal badges, brand names, labels with text, watermarks or extra props. Aspect ratio 3:2.
```

## Scale and placement fixes

Prompts 6 to 8 are new pictures, because the fault is in the whole layout. Prompts 9 to 14 are edits: attach the current picture from `photos/<file name>.png` (and the artwork, where named), then send the line. If the edit changes more than the one thing, start a new chat and try again.

### 6. `svc-caps`
4:5 · Home and Services, caps card · Attach: `club.png`.

Why: the half-stitched badge covers the whole front of the cap, about 12 cm high. A real cap front takes at most 5.5 cm.

```
Use the attached artwork exactly as drawn: same shapes, colours and words. Close view of a black structured six-panel cap clamped on the curved steel cap frame of an embroidery machine, seen from the front and slightly above. The attached badge is half stitched on the front panel: the left half is finished thread, the right half is still only a thin running-stitch outline. The badge is in true scale: about 6 cm wide and 5.5 cm high on a cap whose front is about 11 cm wide, centred between the two front eyelets and the brim seam, with bare black cap showing above it and about 1.5 cm of cap between the badge and the brim. It follows the curve of the crown. One needle is down in the cloth; the other needles hang above, out of focus. Background: one seamless matte surface in deep charcoal-wine (#2a0c14). Photorealistic editorial product photograph of real machine embroidery, from one consistent studio shoot. Full-frame camera, 85 mm lens, f/5.6, everything that matters in sharp focus. One large soft light from the upper left at a low angle, so the raised thread casts tiny shadows, falling off gently to a darker right side. No second light, no glow, no lens flare. Neutral white balance, deep soft blacks, slightly muted colours, fine natural grain. The embroidery is real: letters, outlines and borders are satin stitch, parallel threads lying side by side across the width of each stroke, slightly raised, with a soft sheen that changes with the thread direction. Larger areas are fill stitch in short rows offset like brickwork. The fabric is pulled in a little around the stitching, with one small natural flaw such as a thread end or a slight wave in the cloth. No faces; people appear only as hands or a cropped torso. No flat print, vinyl, foil, plastic 3D letters, metal badges, brand names, labels with text, watermarks or extra props. Aspect ratio 4:5.
```
### 7. `cap-puff-studio`
1:1 · Services (3D puff) and the puff article · Attach: nothing.

Why: the puff letters are about 9 cm high and run past the side seams. Our own article says a cap front takes at most 5.5 cm.

```
Close view of a black structured six-panel cap, three-quarter view from the left, resting on its brim. The word "ROZ" in cream 3D puff embroidery on the front panel: bold rounded block letters about 4 cm high, the whole word about 9 cm wide on a front about 11 cm wide, centred between the two front eyelets and the brim seam, with bare cap showing above, below and to each side. The letters follow the curve of the crown. Puff embroidery: satin stitches wrapped tightly over raised foam, rounded edges, clean ends, no foam showing at the edges. Background: one seamless matte surface in deep charcoal-wine (#2a0c14). Photorealistic editorial product photograph of real machine embroidery, from one consistent studio shoot. Full-frame camera, 85 mm lens, f/5.6, everything that matters in sharp focus. One large soft light from the upper left at a low angle, so the raised thread casts tiny shadows, falling off gently to a darker right side. No second light, no glow, no lens flare. Neutral white balance, deep soft blacks, slightly muted colours, fine natural grain. The fabric is pulled in a little around the stitching, with one small natural flaw such as a thread end or a slight wave in the cloth. No faces. No flat print, vinyl, foil, plastic 3D letters, metal badges, brand names, labels with text, watermarks or extra props. Aspect ratio 1:1.
```
### 8. `post-placement`
3:2 · Article: where to put a logo · Attach: `business.png`.

Why: the ruler under the logo reads 0 to 9 cm but is almost three times as wide as the logo, so the picture says the logo is about 3 cm. The logo also touches the placket. This is the article that teaches size and placement, so the picture must agree with it.

```
Use the attached artwork exactly as drawn: same shapes, colours and words. Top-down view of a navy golf shirt laid flat, from the collar down to a little below the placket, both shoulders and the tops of the sleeves in the frame. The attached mark is embroidered on the left chest (the right side of the picture), 9 cm wide, centred about 19 cm below the shoulder seam at the neck and level with the bottom of the placket, with a clear gap of about 4 cm between the mark and the placket. It is about three times the width of the placket. A short wooden ruler with centimetre marks lies just below the mark, parallel to it, and its 0 and 9 cm marks line up exactly with the left and right edges of the mark. Background: one seamless matte surface in warm stone (#d8cfc4). Photorealistic editorial product photograph of real machine embroidery, from one consistent studio shoot. Full-frame camera, 85 mm lens, f/5.6, everything that matters in sharp focus. One large soft light from the upper left at a low angle, so the raised thread casts tiny shadows, falling off gently to a darker right side. No second light, no glow, no lens flare. Neutral white balance, deep soft blacks, slightly muted colours, fine natural grain. The embroidery is real: letters, outlines and borders are satin stitch, parallel threads lying side by side across the width of each stroke, slightly raised, with a soft sheen that changes with the thread direction. Larger areas are fill stitch in short rows offset like brickwork. The fabric is pulled in a little around the stitching, with one small natural flaw such as a thread end or a slight wave in the cloth. No faces; people appear only as hands or a cropped torso. No flat print, vinyl, foil, plastic 3D letters, metal badges, brand names, labels with text, watermarks or extra props. Aspect ratio 3:2.
```
Check: the ruler and the mark are the same width. If not, send "Keep everything the same, but make the ruler's 0 to 9 cm span exactly as wide as the mark."

### 9. `cc-golf`
4:5 · Home and Corporate clothing, golf shirts card · Attach: the current picture and `business.png`.

Why: the mark is about four times the width of the placket (about 12 cm in real life) and sits right beside it.

```
Keep everything the same, but make the embroidered mark smaller and move it away from the placket: about three times the width of the placket (9 cm in real life), centred level with the bottom of the placket, with a gap of about half the mark's width between the mark and the placket.
```
Then, in the same chat: "Keep everything the same, but change the light grey wall to warm stone (#d8cfc4)."

### 10. `svc-corporate`
4:5 · Home and Services, corporate card · Attach: the current picture.

Why: on all three shirts the mark is about 12 cm wide and almost touches the placket.

```
Keep everything the same, but make the embroidered mark on each of the three shirts smaller: about three times the width of the placket (9 cm in real life), with a gap of about half the mark's width between the mark and the placket.
```
### 11. `club-patch`
1:1 · Services, patches · Attach: the current picture.

Why: the top right corner of the patch curls up like a peeling sticker. A sewn patch lies flat.

```
Keep everything the same, but make the patch lie completely flat on the jacket, with every corner down and stitched along the whole edge. No corner lifts.
```
### 12. `cc-scrubs`
4:5 · Home, Corporate clothing and the medical article · Attach: the current picture.

Why: the name runs into the V-neck. A name tape sits on the chest with clear fabric between it and the neckline.

```
Keep everything the same, but make the embroidered name "Dr N. Mokoena" and "Dentist" a little smaller, about 8 cm wide, and move it down and away from the neck, so about 3 cm of plain fabric separates it from the V-neck. Its top lines up with the top of the logo on the other side.
```
### 13. `sec-hero`
4:5 · Security page, top picture · Attach: the current picture and `security.png`.

Why: the bottom of the shield badge overlaps the pocket flap. Badges are sewn above the pocket or on the pocket face, never across the flap.

```
Keep everything the same, but move the shield badge on the right side of the picture up, so it sits fully above the pocket flap, with about 1 cm of plain shirt between the badge and the top of the flap.
```
### 14. Backgrounds (optional)
Attach the current picture and send one line each.

- `baby-blanket` (1:1, Services, gifts): "Keep everything the same, but change the cold grey background to one seamless matte surface in warm stone (#d8cfc4)."
- `patched-jacket` (4:5, Services, patches): "Keep everything the same, but change the lilac wall to one seamless matte surface in warm stone (#d8cfc4)."
