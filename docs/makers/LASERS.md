# Lasers: what the makers publish

Read on 23 December 2026 from the makers' own pages, except where a row says otherwise. `engine/src/nurb/lasers.json` holds what nurb uses. nurb never fetches any of it, so somebody has to read these pages again now and then.

No file has been opened in Glowforge, LightBurn or xTool Studio. How each one reads a file is from its documents and, where marked, from people's reports.

## The file

| What nurb writes | Why | Source |
|---|---|---|
| SVG | All three take it for cutting. Glowforge takes DXF only from Premium members | [Glowforge](https://support.glowforge.com/hc/en-us/articles/360034142453-upload-your-own-design-file), [LightBurn 2.2](https://docs.lightburnsoftware.com/latest/Reference/FileManagement/), [xTool Studio, 19 Oct 2026](https://support.xtool.com/article/2805) |
| Width and height in mm, over a viewBox at 96 dots an inch | LightBurn's developer says real units remove any doubt. LightBurn and xTool have a 96 or 72 dpi setting, and Glowforge publishes nothing | [LightBurn settings](https://docs.lightburnsoftware.com/latest/Reference/SettingsPreferences/), [its forum, 22 Aug 2025](https://forum.lightburnsoftware.com/t/same-svg-has-different-scale-in-different-programs/177633), [xTool, 27 Feb 2026](https://support.xtool.com/article/2520) |
| Never a page of exactly 5:3 | A Glowforge owner's test in April 2026 found it stretched to 20 × 12 in. Older reports disagree | [Forum, second-hand](https://community.glowforge.com/t/gfui-import-at-wrong-scale/142950) |
| Plain closed paths, no text, no groups | Glowforge and xTool drop text. Clip paths fail in Glowforge | [Glowforge](https://support.glowforge.com/hc/en-us/articles/20821948519579-design-text-is-not-showing), [xTool](https://support.xtool.com/article/2805) |
| Black `#000000` filled: engrave. Blue `#0000FF`: score. Red `#FF0000`: holes. Magenta `#FF00FF`: outlines | Exact LightBurn layers 00, 01, 02 and 07. They also rise as numbers, which is the order Glowforge's own chart follows. The rule itself is from its forum | [LightBurn palette](https://docs.lightburnsoftware.com/latest/Reference/UI/ColorPalette/), [Glowforge order](https://support.glowforge.com/hc/en-us/articles/20546433415451-setting-the-order-of-your-print-steps), [xTool layers, 20 May 2026](https://support.xtool.com/article/2532) |
| Holes in a color of their own | Glowforge doesn't promise to cut them first. xTool does by itself, and LightBurn has a setting | [Glowforge](https://support.glowforge.com/hc/en-us/articles/1260804722550-prepare-to-submit-your-design), [LightBurn](https://docs.lightburnsoftware.com/latest/Reference/OptimizationSettings/), [xTool, 2023](https://support.xtool.com/article/880) |
| Each line once | A doubled line is cut twice | [Glowforge](https://support.glowforge.com/hc/en-us/articles/1260803945090-highlighted-areas-may-be-damaged-warning), [LightBurn](https://docs.lightburnsoftware.com/latest/Reference/DeleteDuplicates/) |

Color doesn't choose cut, score or engrave in LightBurn or xTool, and a stroke arrives as a cut in Glowforge. So the page says what to set each color to.

LightBurn and xTool have a kerf setting of their own, which would allow for the cut a second time, and with the holes on another layer than the outline it would do it the wrong way round. So the page says to leave it at 0.

## The program each laser goes with

Make writes "In xTool Studio" for an xTool, and "In your laser's program" for every other laser. A program is named only when the maker's own page says so.

| Laser | Program | Source |
|---|---|---|
| Any xTool | xTool Studio | "xTool Studio supports all xTool devices and is the recommended software for all users" ([xTool, 17 May 2026](https://support.xtool.com/article/2909), read 23 December 2026) |

- **Glowforge** is not named: its help pages answered nurb's reader with an error on that day. Its [specifications](https://glowforge.com/b/tech-specs/craft) only say "web-based software".
- **OMTech K40+** is not named: OMTech lists two programs for it, LaserGRBL and LightBurn.

## The width of the cut

No maker publishes it by material. nurb starts from 0.2 mm (0.008 in) and calls it a guess until somebody types the number from the fit test. Glowforge's staff said 0.008 to 0.022 in ([2015](https://community.glowforge.com/t/what-is-the-cut-width-of-the-laser/220)). LightBurn's own example measures 0.185 mm ([tutorial](https://docs.lightburnsoftware.com/latest/Learn/Projects/laser-cut-dinosaur/)). xTool's example is 0.1 mm ([4 Sep 2025](https://support.xtool.com/article/2426)).

## What each machine reaches

| Machine | Cutting area | Source |
|---|---|---|
| Glowforge Aura | 304 × 304 mm | [page](https://glowforge.com/b/tech-specs/craft) |
| Glowforge Spark | 279 × 215 mm | [page](https://glowforge.com/b/tech-specs/craft) |
| Glowforge | 495 × 279 mm | [page](https://glowforge.com/b/tech-specs/performance) |
| xTool P3 | 915 × 458 mm | [page](https://support.xtool.com/article/2553) |
| xTool P2 | 600 × 305 mm | [page](https://support.xtool.com/article/86) |
| xTool S1 | 498 × 319 mm | [page](https://support.xtool.com/article/1106) |
| xTool M1 Ultra | 300 × 300 mm | [page](https://support.xtool.com/article/1396) |
| xTool M1 | 385 × 300 mm | [page](https://support.xtool.com/article/1912) |
| xTool F1 Ultra | 220 × 220 mm | [page](https://support.xtool.com/article/1353) |
| xTool F2 Ultra | 220 × 220 mm | [page](https://support.xtool.com/article/1961) |
| xTool F1 | 115 × 115 mm | [page](https://support.xtool.com/article/12) |
| xTool F2 | 115 × 115 mm | [page](https://support.xtool.com/article/2818) |
| OMTech K40+ | 304 × 203 mm | [page](https://help.omtech.com/en/buying-guide/desktop-buying-guide) |

Where a maker gives two figures, the smaller one counts. Any other machine is asked for, with 495 × 279 mm as a guess. Glowforge says engraving gets less room than cutting and gives no number.

## What nurb never makes a file for

| Material | Why | Source |
|---|---|---|
| PVC or vinyl | It gives off a toxic gas that also eats away the machine | [LightBurn](https://docs.lightburnsoftware.com/latest/Learn/01/ClassroomSafety/) |
| ABS | It melts, catches fire and gives off cyanide | [Glowforge](https://support.glowforge.com/hc/en-us/articles/360033633314-safety-glowforge-performance-series) |
| Polycarbonate | It catches fire and gives off toxic fumes | [OMTech](https://help.omtech.com/en/buying-guide/material-polar) |
| Fiberglass or circuit board | Its resin gives off toxic fumes | [OMTech](https://omtech.com/blogs/tips/laser-safety-guide-for-schools) |
| Carbon fiber | Its resin gives off toxic fumes | [Trotec](https://www.troteclaser.com/en/resources/faqs/unsuitable-materials-laser-processing) |
| Epoxy or phenolic | Its resin gives off toxic fumes | [Trotec](https://www.troteclaser.com/en/resources/faqs/unsuitable-materials-laser-processing) |
| Teflon | It gives off very toxic gas | [Trotec](https://www.troteclaser.com/en/resources/faqs/unsuitable-materials-laser-processing) |
| PVB | It gives off toxic fumes | [Trotec](https://www.troteclaser.com/en/resources/faqs/unsuitable-materials-laser-processing) |
| HDPE | It melts and catches fire | [xTool](https://www.xtool.com/blogs/xtool-academy/laser-cutting-materials-list) |
| Polystyrene | It melts and catches fire quickly | [xTool](https://www.xtool.com/blogs/xtool-academy/laser-cut-foam) |
| Polypropylene foam | It melts and catches fire | [xTool](https://www.xtool.com/blogs/xtool-academy/laser-cut-foam) |
| Polyurethane | It gives off cyanide | [xTool](https://www.xtool.com/blogs/xtool-academy/laser-cutting-engraving-plastic) |
| Neoprene | It has chlorine in it, which gives off a toxic gas | [xTool](https://www.xtool.com/blogs/xtool-academy/laser-cut-foam) |
| Chrome-tanned leather | It gives off chromium | [Glowforge](https://support.glowforge.com/hc/en-us/articles/4605593296027-Non-Proofgrade-Materials-FAQ) |
| Galvanized metal | It gives off toxic zinc fumes | [Glowforge](https://support.glowforge.com/hc/en-us/articles/4605593296027-Non-Proofgrade-Materials-FAQ) |
| Beryllium | Its dust and fumes are toxic | [Trotec](https://www.troteclaser.com/en/resources/faqs/unsuitable-materials-laser-processing) |
| Treated wood | What it is treated with gives off toxic fumes | [xTool](https://www.xtool.com/blogs/xtool-academy/best-wood-for-laser-cutting-and-engraving) |
| Metal, glass, stone and ceramic | A home laser can't cut them | [xTool](https://www.xtool.com/products/xtool-p2-55w-co2-laser-cutter) |

One maker saying never is enough, whatever another says. They do disagree:

- **PVC.** xTool's [list of 100 materials](https://support.xtool.com/article/1716) (4 Nov 2026) has a check mark for it on the P2, P2S and P3. [xTool's own safety page](https://support.xtool.com/article/903) says never. nurb refuses.
- **ABS, polycarbonate, HDPE.** OMTech or Trotec allow some of them on their machines. nurb refuses.
- **Treated wood.** xTool lists it under "avoid or use with caution". nurb refuses.
- **Delrin, nylon, PETG, polypropylene, silicone, EVA.** Some allow them and some don't. nurb makes no file and says why.

Anything nurb doesn't recognize gets a question, never a file: "If you aren't completely sure that your material is laser-compatible, do not put it in the Glowforge" ([Glowforge](https://support.glowforge.com/hc/en-us/articles/360033633314-safety-glowforge-performance-series)).

A blue diode laser doesn't cut clear, white or blue acrylic ([xTool, 20 Nov 2024](https://support.xtool.com/article/555), [Glowforge Aura](https://shop.glowforge.com/products/glowforge-aura)). nurb refuses that when it knows the machine is one.

## The one warning

"Stay with the laser the whole time it runs, with its venting on." LightBurn: "Never run your laser unsupervised. A camera feed does not count as supervision" ([fire safety](https://docs.lightburnsoftware.com/latest/Safety/FireSafety/)). Glowforge: "Only operate your Glowforge when it is exhausted to the outdoors or through the Glowforge Air Filter" ([safety](https://support.glowforge.com/hc/en-us/articles/360033633314-safety-glowforge-performance-series)).
