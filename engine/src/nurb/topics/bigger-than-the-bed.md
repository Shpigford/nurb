functions: split_for_bed
covers: a part longer than the printer's bed, printed in pieces pinned with filament

## Bigger than the bed

A part longer than the bed, a mount for a nail gun, a shelf rail, a long drawer insert, stays one part and prints in pieces: return it through `split_for_bed`, last, after `show_with`: `return split_for_bed(show_with(mount, nailer))`. After it builds, the runtime cuts it into the fewest pieces that fit the project's printer with a margin, puts holes for short lengths of 1.75mm filament across each cut wherever the wall can hold one, judges each piece as its own print, tints neighbours apart in the viewer, and lays the pieces out apart in a download. Change the printer and the pieces change with it, so never hard-code a bed size or cut by hand. Tell the person how it goes together: a short piece of filament in each pin hole, glue on the faces. A part that already fits is left whole, so a part that might outgrow the bed with a slider can say it from the start. It cannot keep colors or lettering yet and refuses a part with `add_color` or `add_text`, so a part that splits stays one filament.
