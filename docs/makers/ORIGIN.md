# Shaper Origin: what Shaper publishes

Read on 29 December 2026. `engine/src/nurb/origin.py` holds what nurb uses. nurb never fetches any of it, so somebody has to read these pages again now and then, above all in 2027: Shaper's products are moving to Festool, and Shaper accounts became MyFestool accounts on 15 December 2026 ([FAQ](https://www.shapertools.com/en-us/next-chapter-faqs)).

No Origin has cut a file from nurb yet. The files follow Shaper's pages, are read back and cut in code (`cnc.proved`), and were opened in librsvg and in macOS Quick Look.

## The file

| What nurb writes | Why | Source |
|---|---|---|
| SVG, width and height in mm | "Saved in real world units (inches, mm, etc.)" and in RGB | [SVG files basics](https://support.shapertools.com/hc/en-us/articles/115002735274) |
| Black fill, black line: the outline | Exterior cut. "Use this to cut out a positive shape at the specified dimensions" | [Cut type encoding](https://support.shapertools.com/hc/en-us/articles/115002721473), its picture has the colors |
| White fill, black line: holes and slots | Interior cut | The same page |
| Gray fill, no line: pockets | Pocketing cut. Red, green and blue have to be equal | The same page, and [gray in Inkscape](https://support.shapertools.com/hc/en-us/articles/1260801903470) |
| Blue line: holes under 3.5 mm, to drill by hand | A guide, which Origin never cuts | The same page |
| `shaper:cutDepth="6.35mm"` on every cut | Origin shows it over the cut and warns past it. The person still sets the depth of the tool | [Depth in the file](https://support.shapertools.com/hc/en-us/articles/12946815194011), [Encoded depth](https://support.shapertools.com/hc/en-us/articles/10400926390683) |
| The finished edge, never moved for the bit | Origin moves the bit to the side by the cut type and the bit's width | [Cut types](https://support.shapertools.com/hc/en-us/articles/115002894673) |
| Closed paths | An open one can only be cut on the line | [Can't change cut type](https://support.shapertools.com/hc/en-us/articles/360003080033) |
| A groove up to twice as wide as the bit as an inside cut, not a pocket | Pocket stays a quarter of the bit away from every edge, and Shaper says to use an inside cut where a ledge is too narrow | [Pocketing](https://support.shapertools.com/hc/en-us/articles/360005473253), [Fusion troubleshooting](https://support.shapertools.com/hc/en-us/articles/115003081434) |

A pocket round a part that stays is one gray path with the middle left out. Shaper's pages don't say how Origin reads that, so Make asks the person to look at the screen first.

There can also be a red triangle as an anchor ([Custom anchors](https://support.shapertools.com/hc/en-us/articles/4402965445019)). nurb writes none: Origin has nine anchor points on every design anyway.

## Getting it onto the tool

No open interface for another program was found, no link that takes a file, and no program for partners or developers. Looked for on Shaper's site, its help center and [its GitHub](https://github.com/ShaperTools). What there is:

- **A USB stick,** formatted as FAT32, then Design, Import, USB on the tool ([page](https://support.shapertools.com/hc/en-us/articles/4407905514651), [page](https://support.shapertools.com/hc/en-us/articles/360000282573)). Shaper doesn't say whether folders on it are shown, so nurb puts the files at the top.
- **My Files** in the person's own account, where they upload SVGs ([page](https://support.shapertools.com/hc/en-us/articles/8020255379483), the view is [hub.shapertools.com/cloud](https://hub.shapertools.com/cloud)). A tool that is signed in shows them under Design, Import, My Files. nurb saves the files and opens that page.

## At the wood

| What nurb says | Source |
|---|---|
| Strips of tape at most 3 in apart, also in front of the cut | [Using ShaperTape](https://support.shapertools.com/hc/en-us/articles/115002790213). Another page says 4 in |
| Scrap wood under it, double-sided tape under what is cut free | [Dos and don'ts](https://support.shapertools.com/hc/en-us/articles/115002790173) |
| Z-Touch after every change of the bit | [Cutting basics](https://support.shapertools.com/hc/en-us/articles/115003077854) |
| Each pass no deeper than the bit is wide | [Getting great cuts](https://support.shapertools.com/hc/en-us/articles/360002514553), and 1/4 in at most in wood with a 1/4 in bit ([Materials](https://support.shapertools.com/hc/en-us/articles/360016398434)) |
| After a pocket, once round its edge on Inside | [Pocketing](https://support.shapertools.com/hc/en-us/articles/360005473253) |
| 43 mm deep at most | [Origin](https://www.shapertools.com/en-us/origin) |
| Shaper's own 1/4 in bit cuts 3/4 in deep, its 1/8 in bit 1/2 in | [1/4 in](https://www.shapertools.com/en-us/store/product/1-4-in-x-3-4-in-up-spiral-flat-router-bit), [1/8 in](https://www.shapertools.com/en-us/store/product/1-8-in-x-1-2-in-up-spiral-flat-router-bit) |

What was left out on purpose: sheets and nesting, tabs, clamping rims, speeds and one depth for each file. Those are for a machine with a bed.
