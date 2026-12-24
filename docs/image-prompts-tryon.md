# Try it on: garment photos

**Done, 22 December 2026.** All 14 garments are photographed and on the site: golf shirt, T-shirt, hoodie, softshell, work shirt, chef jacket, scrub top, safety vest, apron, cap, beanie, tote bag, backpack and towel. They are used in the design studio's **Try it on** tab and in **Place your logo** on the quote page. Nothing needs generating now.

**Sharper close-ups, optional, 23 December 2026.** Try it on now has a close-up view that loads a photo twice the size. Eleven garments were generated at 1254 px, so their close-ups are soft: apron, backpack, beanie, chef, hoodie, jacket, polo, scrubs, towel, vest and work. The cap, T-shirt and tote are already 2048 px. To sharpen the rest, regenerate each one with the prompt below at **2048 × 2048 px**, keeping the same garment, angle and framing, then run `python tools/tryon.py` and check the logo positions again. Start with the polo, hoodie and jacket, which people pick most.

Each garment is photographed once, in light grey on green. The website recolours it to every fabric colour, keeping the folds and light of the photo, and stitches the logo on top.

## To redo a garment or add a new one

1. Generate it with the prompt below. Replace the words in square brackets. Nothing needs to be attached. Use the largest square size, at least 2048 × 2048 px.
2. Save it as `photos/try/<name>.png`, for example `photos/try/polo.png`, and run `python tools/tryon.py`. The script cuts the garment out, measures it, and writes the photo, a small picture for the garment list, and `try.json`.
3. A new garment also needs an entry in `FRACTIONS` in `tools/tryon.py` (where each logo position sits), in `GARMENTS` in `src/assets/js/studio-parts.js`, in the list in `src/pages/studio.mjs` and in `USUAL` (its usual colour) in `src/assets/js/studio.js`.
4. Check the logo positions on the contact sheet before you publish.

**Logo positions.** The positions follow the usual trade sizes, written out at the top of `FRACTIONS`. A left-chest logo is 7.5 to 10 cm wide, about 10 cm from the centre front and level with the bottom of the placket. A cap front is at most 5.5 cm high, about 2 cm above the brim. A beanie cuff takes at most 5 cm. On a towel, the logo sits 2.5 cm above the border. Every position also stays clear of buttons, flaps, strings, zips, tape and necklines. The positions are fractions of each photo, measured on 22 December 2026. A new photo of a garment moves its seams and pockets, so measure it again. The garment's real width in `FRACTIONS` sets the logo's scale. It is chosen so a 9 cm logo looks right against both the chest and the placket or pocket.

```
Photorealistic e-commerce product photograph of a plain [garment, with its collar, zip, buttons, pockets or seams], shown on an invisible ghost mannequin so it has a natural three-dimensional body shape, seen straight from the front at chest height. The garment is completely plain: one solid light neutral grey colour (about #BDBDBD), not heathered, no logo, no print, no label, no tag, no text. The [fabric] texture is visible. Soft natural folds at the sleeves and waist only; the chest area is smooth and flat. Centred, symmetrical, filling about 80% of the frame height, with even space on all sides; nothing touches the edge. Background: one flat, uniform chroma-key green (#00B140), with no shadow, no gradient, no floor and no horizon. Even, soft studio light from the upper left, gentle shading toward the lower right, no harsh highlights. Sharp focus across the whole garment, true colour, no vignette. No person, no hanger, no mannequin visible, no props. Square 1:1 image.
```

For a cap, beanie, bag or towel, leave out the ghost mannequin and say how it stands or lies: for example "standing upright, seen from the front" or "folded flat, seen from above".

**Reject and regenerate if:**
- the garment is not light grey, or has any print, logo, label, tag or text on it;
- it is turned to the side or seen from above at an angle;
- a person, hanger, mannequin stand or prop is visible;
- the background is not one flat green, or has a shadow, gradient or floor line;
- the garment touches or is cut off by the edge of the picture.

**Known limit:** everything in the photo takes the fabric colour, so the silver tape on the safety vest turns the colour of the vest. Keeping the tape silver needs a change in `src/assets/js/garments.js`, not a new photo.

## Why grey on green

- **Light grey** can be recoloured to any fabric, from white to black, without losing the folds. A white or black garment would lose either its highlights or its shadows.
- **Green** separates cleanly from grey, so the cut-out has clean edges with no halo.
- **Straight on, centred and filling a fixed share of the frame**: this lets the script place the left chest, the sleeve and the cap front by measuring each garment, not by hand.
