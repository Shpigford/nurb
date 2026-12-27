# Small letters and a finer nozzle

A 0.4 nozzle draws a letter cleanly when its thinnest stroke is 0.72 mm or more. A 0.2 does it from 0.36 mm. nurb offers the small pieces that gain from it a plate of their own, one file for each nozzle. `engine/src/nurb/fine.py` says which pieces those are, `engine_run._one_nozzle` makes the files, `finer_offer` in `serve.py` works the offer out, and `FinerNozzle.tsx` shows it.

## How the offer is worked out

It starts after the plates and the price are on the page, and its slices take turns with every other price. nurb slices the whole print through the usual nozzle, then the rest through the usual nozzle and the small pieces through the finer one, and offers the difference. Comparing only the small pieces promises too little: beside the rest they took 16 minutes, on a plate of their own 36.

The two pictures come from two more slices of one piece, the one with the thinnest strokes. `toolpaths.py` reads the lines out of the G-code of Bambu Studio, OrcaSlicer or PrusaSlicer. An X1 or a P1 draws everything 2 mm lower than its bed says, so the piece is found where the file draws it.

## What the makers say (read on December 27, 2026)

- Bambu Studio 2.9.2 has a 0.2 preset for every Bambu printer nurb knows. In its own files, Wood, Sparkle, Marble, Aero, TPU and everything with carbon or glass fiber has no 0.2 preset, while Galaxy and Glow do.
- Prusa's finest is 0.25. It rules out flexible, wood, metal and fiber-filled filament there and calls fine glitter no problem: [Prusa nozzle types](https://help.prusa3d.com/article/prusa-nozzle-types-for-nextruder-printers_928993).

nurb often knows only "PLA" and not which spool, so the page always says to use plain filament. When the person picked their own filament preset and its maker has none for the finer nozzle, nothing is offered.

## Opening the files

nurb opens one file at a time, the one for the plate on screen, because the nozzle is changed in between. While Bambu Studio is running, another project opens in a window of its own, unless "single instance" is on in its settings: then it takes the place of the first. Two projects sent while it is still starting are both loaded into that one start, which is the other reason to send one. This is `MacOpenFiles` in [GUI_App.cpp](https://github.com/bambulab/BambuStudio/blob/v02.09.02.62/src/slic3r/GUI/GUI_App.cpp).

## Not built: both nozzles in one print

Some printers with two nozzles can print one job with two sizes: the small letters through the 0.2 and everything else through the 0.4, with nothing to change by hand. Then small letters on a big part need no faceplate either.

Who can, as of December 27, 2026:

| Printer | Two sizes in one job | Source |
| --- | --- | --- |
| H2D | Since Bambu Studio 2.9.2 | [Release notes](https://github.com/bambulab/BambuStudio/releases/tag/v02.09.02.62) |
| H2C, X2D | Bambu estimates February 2027, or March with its filament track switch | [Announcement](https://blog.bambulab.com/h2d-h2c-and-x2d-will-support-hybrid-printing-with-multi-orifice-nozzles/) |
| H3C | Yes, Bambu had it there first | [Guide for the H3C](https://wiki.bambulab.com/h3c/manual/mixed-nozzle-size-printing) |

The one place for it is `Plan.finer` in `plate.py`. It says which nozzle a printer has on and which finer one it takes. A third answer belongs there, that both are on at once, and then:

1. **Know it.** A fact per printer in `printers.toml`, and the slicer's version: older ones refuse such a file. The person has to have both nozzles on, which nurb can't see, so the offer has to ask for that in its words.
2. **Say it in the file.** The 3MF has to name a nozzle size for each filament or region. Bambu Studio's settings for it are called `multi_nozzle_diameter_mode`, `filament_diameter_map` and a nozzle size per slot. nurb never writes those by hand (`slicing.write_project` says why), so first find out whether its command line takes them. That is untested.
3. **Split by region, not by piece.** `fine.sharper` picks whole pieces. Here the letters of a big part count too, so the top layers around them need a region of their own, the way a color has one.
4. **One file, no nozzle change.** The offer says how much longer it takes and nothing about changing a nozzle, and Print keeps its one button.
5. **Try it.** Bambu calls its estimates of the purge tower rough in this mode, and says some combinations are still being improved.
