# Images: the shot list

**Done, 22 December 2026.** Every image slot on the site now has its picture: the home page, corporate clothing, the services and sector pages, and all the journal articles. The pictures still wanted are in [image-prompts-individual.md](image-prompts-individual.md). The studio look and the checks are in [image-prompts.md](image-prompts.md), and the garment photos for Try it on are in [image-prompts-tryon.md](image-prompts-tryon.md).

**How to add a picture.** Download the largest size and save it as `photos/<file>.png`, then run `python tools/photos.py <file>` from the project folder. It crops and colour-grades the picture, and also makes the 1200 px size and the AVIF copies that load first (about half the size of WebP). After a tool such as `marks.py` or `hoop-ring.py` makes pictures, run `python tools/avif.py` for the same copies. A new file name also needs its shape in `RATIO` in `src/lib.mjs` and a place on a page. A file name that already exists replaces the old picture on rebuild. Pictures taken off the site are kept in `photos/retired/`.

**Rules for the whole set**
- Three backgrounds only: deep charcoal-wine `#2a0c14`, warm stone `#d8cfc4` and soft white `#f3f1ee`. Wine for craft and close-ups, stone for products, white for clothing on hangers.
- Light comes from the upper left, low and soft, so raised thread casts tiny shadows. Same lens feel throughout: 85 mm, f/5.6, no wide angles.
- The stitching is always the subject. Show garments cropped close, never full outfits in a street or office.
- People: hands, shoulders and torsos only, with no faces. That keeps the set consistent and avoids model releases.
- No real brands, no readable text other than the words given, no logos other than the attached artwork.
- Shapes: **3:2** landscape, **4:5** portrait, **1:1** square. Generate at least 2000 px on the long side.

Artwork to attach lives in `docs/artwork/` (business, bakery, school, club, lodge, label, site and family). Use it wherever a prompt says "attached".

## Made by our own tools

These are drawn or sewn by scripts in `tools/`, not generated: the home hero, the sample marks before and after sewing (`flat-*`, `mark-*`, `split-*`, by `marks.py`), the crest, the seams, and the hoop on the home page (`hoop-ring-*`, by `hoop-ring.py`).

## After generating

1. Send the files back, or save them in `photos/`. We switch the pages over and rebuild.
2. Check each picture on a phone. If the stitching can't be read at phone size, crop closer.
3. When real Rozelle work is photographed, it goes in first, in the same three backgrounds and light.
