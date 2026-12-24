# Image brief

Almost every picture on the site is now made for it; four Unsplash photographs remain (see the Image credits page). Real photographs of Rozelle's work should replace stock and generated pictures first. Use generated images only for mood and garments, never as examples of Rozelle's work. The old pictures of Rozelle's work, and the Our work page, are kept in `src/held/` until there are better photographs.

## Photograph these (phone is fine, daylight, plain background)

1. Any finished chest logo, close enough to see the thread
2. Your machine running, with your own hands in frame. This is the picture the Pretoria page needs most
3. The thread shelf
4. A stack of finished caps or golf shirts, ready to deliver
5. The badge, cushion and baby towels again. The old files are only 250 to 570 pixels wide

## Generate these

Five new pictures are still wanted, and eight existing ones need their scale or placement fixed (a pass on 22 December 2026 found logos too big for caps and golf shirts, a logo crowding a placket, a badge over a pocket flap and a curling patch). All the prompts are in [image-prompts-individual.md](image-prompts-individual.md); the studio style and the checks are in [image-prompts.md](image-prompts.md).

## Rules for every picture

- If a page talks about embroidery, the picture must show embroidery. A metal badge, a print or a computer mock-up does not count. Look at it at full size before using it
- Put the original in `photos/` and run `python tools/photos.py name`. This gives it the same light, colour and edges as the rest
- Use 3:2, 4:5 or 1:1
- Add its ratio to `RATIO` in `src/lib.mjs`, then run `node build.mjs`. A stock photograph also needs its photographer in `CREDITS` in `src/pages/utility.mjs`

Removed in December 2026 because they did not show embroidery, or not clearly: a school blazer with a metal prefect pin, a towel that looked printed with another hotel's name, a computer mock-up of a lace patch, and chenille numbers on a jacket sleeve.
