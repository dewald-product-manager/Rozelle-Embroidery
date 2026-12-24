# Image prompts for ChatGPT

The studio look shared by every generated picture on the site, and the checks to run on each one. Use it for any new picture, so the set keeps reading as one shoot.

**Done, 22 December 2026.** All sixteen pictures in the last set are on the site: `school-blazer`, `school-blazer-macro`, `matric-jacket`, `lodge-towel`, `lodge-gown`, `apron-bakery` (asked for as `restaurant-apron`), `golf-shirt`, `team-stack`, `cap-raised`, `club-patch`, `club-jacket`, `workwear-back`, `label-sweatshirt`, `label-tonal`, `wedding-gown-set` and `baby-blanket`. The pictures still wanted, and the eight scale and placement fixes, have ready prompts in [image-prompts-individual.md](image-prompts-individual.md).

**What these are for.** They show ideas: garments, positions and finishes. They are not Rozelle's orders, and the site says so. Photographs of real Rozelle work should replace them as soon as there are any (see [image-brief.md](image-brief.md)).

## How to use them

1. Start one new ChatGPT chat. Paste the **studio style** below as your first message and ask it to keep to it for every picture.
2. For each picture, **attach the artwork file** named in its heading (from `docs/artwork/`), then paste the prompt. Without the artwork, ChatGPT invents a logo and gets lettering wrong.
3. Check the result against the **reject list**. Most first attempts look printed, not stitched.
4. Fix one thing at a time in the same chat. Start with the **repair lines** at the end.
5. Download the largest size. Save it in `photos/` under the file name given, then run `python tools/photos.py name`. This crops it and gives it the same colour treatment as the other photographs.

## Studio style (paste this first)

> Every picture in this chat belongs to one editorial product shoot. Keep these the same each time.
> Photorealistic photograph, full-frame camera, 85 mm lens at f/5.6. One large soft light from the upper left at a low angle, so that raised thread casts tiny shadows. Gentle fall-off to a darker right side. No second light, no glow, no lens flare.
> Background: one seamless matte surface in deep charcoal-wine, warm stone or soft white, as each prompt says. Nothing else in the frame unless I name it.
> Colour: neutral white balance, deep soft blacks, slightly muted colours.
> Framing: the embroidery sits just off centre with clear space around it, and the garment runs out of the frame on at least one side.
> The embroidery is real machine embroidery. Lettering, outlines and borders are satin stitch: parallel threads lying side by side across the width of each stroke, slightly raised, with a soft shine that changes with the direction of the thread. Large areas are fill stitch: short rows, offset like brickwork. The fabric is pulled in a little around the stitching. There are small natural flaws: a thread end, a slight wave in the cloth.
> Never: flat print, vinyl, foil, plastic 3D letters, blur over the threads, brand names, labels with text, watermarks.

## Reject the picture if

- The threads do not follow the shape. In satin stitch they cross each stroke from side to side
- The design is perfectly flat, or sits on the cloth like a sticker
- The fabric weave shows through the colour, which means it was printed
- Letters are wrong, doubled or melted. Read every word
- The crest, badge or mark has changed from the artwork
- The embroidery is too big for the garment. Check it against the real sizes below
- A logo touches or crowds the placket, a button, a pocket flap, a seam, a neckline or a drawstring
- A patch lifts at a corner or curls like a sticker
- A ruler or tape in the picture does not match the size of the embroidery next to it
- There is a metal badge, a brand label or a second logo anywhere
- The light comes from a different side than the rest of the set

## Repair lines

Paste one at a time.

- *Change only the embroidery. Make it real satin stitch: separate parallel threads running across each stroke, slightly raised, with tiny shadows between them. Keep everything else the same.*
- *The stitching looks printed. Lower the light on the left so the thread throws shadows onto the cloth, and let the fabric pucker slightly round the edge.*
- *Compare with the attached artwork. Correct the shapes and spelling so they match it exactly. Change nothing else.*
- *Make the embroidery 9 cm wide in real life: about a sixth of the width of the chest and about three times the width of the placket.*
- *Move the logo away from the placket. Leave a gap of about half the logo's width between them, and line the logo up with the bottom of the placket.*
- *Remove everything in the background except the plain surface.*
- *Same picture, but move the camera closer until the embroidery fills half of the frame.*

## Real sizes

These are the sizes the site's own articles give. A picture that shows other sizes contradicts the page it sits on.

| Place | Real size | How it looks in the picture |
|---|---|---|
| Left chest, golf shirt or work shirt | 8 to 10 cm wide | About three times the width of the placket. Centred level with the bottom of the placket, with a gap of about half its width to the placket |
| Cap front | About 11 cm wide at most, never more than 5.5 cm high | Between the eyelets and the brim, with bare cap above and below it |
| Sleeve | 5 to 8 cm wide | On the outside of the arm, clear of the hem and the shoulder seam |
| Gown, left chest | 8 to 9 cm wide | On the chest panel beside the lapel, not on the lapel |
| Blazer pocket | About 7 cm wide | Inside the pocket, below the opening |
| Name tape | About 8 to 10 cm wide | Above the pocket or on the chest, clear of the neckline |
| Back of a jacket | 20 to 28 cm wide | About 10 cm below the collar |

## Sizes

Ask for **1024 × 1536** for portraits, **1536 × 1024** for landscapes and **1024 × 1024** for squares, or larger if your plan offers it. `tools/photos.py` crops to the shape the site needs.

The prompts follow OpenAI's own image guide: say "photorealistic", describe the lens, light and real texture, put exact words in quotation marks, name what must stay the same and change one thing at a time. Source: [GPT image generation models prompting guide](https://github.com/openai/openai-cookbook/blob/main/examples/multimodal/image-gen-models-prompting-guide.ipynb).
