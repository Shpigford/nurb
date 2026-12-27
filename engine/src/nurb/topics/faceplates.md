functions:
rules: text
covers: small, sharp letters on a big part: bolder letters, a plate of small parts for a 0.2 nozzle, or a thin faceplate glued into a recess

## Small letters that print sharp

A 0.4 nozzle draws a letter cleanly when its thinnest stroke is 0.72 mm or more, which is 7.2 mm letters in Standard. A 0.2 nozzle does it from half that, 3.6 mm. The person's word wins over everything here: "one piece", "keep my 0.4" or "I like it like this" ends it, and you don't bring it up again.

Take the first of these that does the job:

1. **Bolder letters.** Larger, fewer words, or a heavier font: Heavy and the other block fonts print smaller than Standard, and the `text` finding names the size that works. It costs nothing and needs no second nozzle, so it is the answer for anybody who only has a 0.4. Never tell somebody to buy a nozzle.
2. **A plate of their own, for pieces that are small already:** labels, tags, dials, key caps. `set_plate` with `finer_nozzle: true` puts them on one plate for the finer nozzle and leaves the rest on theirs, and `export_plate` writes one file for each nozzle with its own presets. `read_plate` names those pieces under `small_letters`. Do it when they ask or say yes, even when they only say "print the small parts with a 0.2 nozzle". An assembly goes on the project's plate as its pieces, and its own Print then makes a file for each nozzle too. The app offers this by itself in Print, so don't bring it up unasked, and after a no there not at all. `export_part` still makes one file for the usual nozzle, so the `text` finding stays: it is about that file, and no reason to change letters that print from their own plate. If it is refused, say why in their words and offer bolder letters.
3. **A faceplate, for small letters on a big part.** A finer nozzle would print the whole part for the sake of its top few layers, so the lettered face becomes a separate thin piece. Only when they have a finer nozzle, said so, or asked for the sharpest letters. If you don't know, ask once, in one sentence, with the bolder letters as the other answer.

**What it costs.** A 0.2 nozzle takes three to five times as long over the same piece. Measured on a P1S: eleven 36 x 14 mm tags went from 40 minutes to 2 hours 20, and a 180 x 90 x 1 mm faceplate from 35 minutes to 3 hours. So say "a good deal longer" or a time from the slicer, never a guess, and never "a bit". The person also changes the nozzle by hand between the two files, unless the printer has two.

**Which filament.** Plain PLA, PETG, ABS and ASA go through a 0.2. TPU, and anything with wood, fiber, marble specks or glitter in it, can clog it, so letters on a part in one of those get bolder instead.

## Drawing a faceplate

- **Only as big as the lettering.** A band or a name plate around the words, 3 to 5 mm larger than they are on each side, not the whole front. It prints in a third of the time, stays flat, and looks like it was meant to be there. Line it up with something the design already has: an edge, a row of holes, the width of the panel.
- **1 mm thick,** letters `style="flush"` and `depth=0.4`, printed lying down with the letters up. Under 0.8 mm it curls and shows the glue. Over 150 mm long make it 1.2 mm.
- **A recess places it.** Cut a pocket in the body exactly as deep as the plate is thick, so the two are level, and 0.15 mm larger on every side. Its walls set the plate straight, so nobody measures or lines anything up. Round the corners of both: the plate's radius is the pocket's less 0.15, and 2 mm or more, because a sharp inside corner never prints sharp.
- **Make the seam a line, not a mistake.** An even 0.3 mm chamfer around the top edge of the plate and around the pocket turns the gap into a groove with the same width all round. A plate in a second color does it too. Never run the seam through a letter, a hole or right beside an edge of the part: leave 3 mm of the body around the pocket.
- **Glue it.** Return both from an assembly and call `glued(body, plate, glue="super glue")` last, with the pieces as you return them. Assemble then has the step and Make the glue. Say in your message: a few small drops, 5 mm in from the edge, then something flat and heavy on it for a few minutes. A 3 mm hole through the back of the pocket, where nobody sees it, lets them push the plate out again to replace it.
- **Holes go through both** at one center, 0.4 mm wider in the body, so what shows is the plate's own clean edge. A screw or a knob's nut that goes through both holds it better than glue, and then it needs none.
- One size in both files: pass the same width and height to both with `use()`, so the pocket and the plate can never differ.

```python
# in parts/cabinet.py: the pocket, 0.15 mm larger on every side, its rim chamfered
pocket = extrude(RectangleRounded(band_width + 0.3, band_height + 0.3, 3.15), -1.0)
before, body = body, body - Pos(0, 43, depth / 2) * pocket
body = chamfer(new_edges(before, combined=body).group_by(Axis.Z)[-1], 0.3)

# in parts/name_band.py: the plate, then its color, then the letters
band = extrude(RectangleRounded(band_width, band_height, 3), 1.0)
band = chamfer(band.edges().group_by(Axis.Z)[-1], 0.3)
band = add_text(band, "SEED LIBRARY", style="flush", size=5, depth=0.4)

# in parts/seed_library.py
size = dict(band_width=188.0, band_height=20.0)
body, face = use("cabinet", **size), Pos(0, 43, 29) * use("name_band", **size)
glued(body, face, glue="super glue")
return [body, face]
```

**When not to.** The face is curved. Letters can be bolder without spoiling the look. The whole part is small enough for its own plate, about 20 cm3. It gets hot, wet or knocked, like a car, a garden or a tool, where a glued plate lifts. Something grips or slides over the seam. Or it would be mostly holes, with little left to glue.

**Say why in one sentence,** in the message that hands the design over: "The band with the names is a separate thin piece, so its small letters can print with a 0.2 nozzle while the cabinet stays quick on the 0.4. It drops into a shallow pocket and is glued there." If they'd rather have it in one piece, make the letters bold enough for the 0.4 and leave it at that.
