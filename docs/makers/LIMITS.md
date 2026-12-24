# What cutting services publish about flat parts

Read 2026-12-23. These are the sources of `engine/src/nurb/services.json`, which the app checks an ordered piece against. Every number comes from the service's own files or pages. Lines in quotation marks are exact. nurb never fetches any of this by itself: somebody reads the pages again and changes the file and its `read` day, which the app shows.

## Where the numbers come from

- **SendCutSend:** `sendcutsend-specs.json`, linked from https://sendcutsend.com/llm-search-specs/. Its own timestamp is 2026-12-01, though that page says "Updated daily." SendCutSend's ordering guide asks agents not to scrape material pages: "use the companion JSON files instead". So only three material pages (5052, mild steel, acrylic) were read. The size chart at https://sendcutsend.com/materials/min-max/ was compared row by row.
- **OSH Cut:** the material pages (`https://www.oshcut.com/materialdetails/...`), compared row by row with https://www.oshcut.com/minimum-maximum-material-sizes and the public catalog at https://app.oshcut.com/api/v2/materials.

## How the file uses them

- Where a service says two things, the stricter one is in the file. For SendCutSend a laser-cut hole is therefore never under half the thickness, a waterjet one never under 0.070 in, a routed one never under 0.125 in, and no gap is under 0.015 in.
- The largest part is the instant-quote one. A service may cut bigger by hand quote.
- SendCutSend publishes no slot width for laser and waterjet, so its hole number stands in.
- OSH Cut publishes no hole-to-edge distance, and the app says that this isn't checked.
- A thickness counts as listed within 3% or 0.1 mm.
- All 289 rows were compared by script with SendCutSend's spec file and OSH Cut's catalog on the same day. The stainless shim stock rows come straight from OSH Cut's catalog.

## General rules

### SendCutSend
- Laser: "Holes or interior geometry that are smaller than approximately 50% the thickness of your material are unlikely to be cut accurately by the laser." https://sendcutsend.com/guidelines/laser-cutting/
- Waterjet: "All holes and cutouts are no less than 0.070” for most waterjet cut parts". Internal corners get a .032 in radius. https://sendcutsend.com/guidelines/sheet-cutting/
- Router: "We’re unable to accommodate plunge cuts; all holes and slots must be at least 0.125″ wide." Internal corners get a .063 in radius. https://sendcutsend.com/guidelines/cnc-routing/
- What the three numbers mean: "Min Hole Size: the minimum negative geometry we can cut in the material." "Min Bridge Size: the minimum positive geometry we can cut in the material." "The minimum distance required between two circular cut holes will also be the minimum hole to edge size value." https://sendcutsend.com/blog/10-common-reasons-your-design-is-failing-sendcutsend-preflight/ So use `min_edge_in` between two round holes, and `min_bridge_in` between other cuts.
- Advice, not a limit: "we generally recommend keeping your holes at least 1X their diameter from an edge and slots at least 1.5X their width away from edges or other cut features." https://sendcutsend.com/blog/basic-tolerances-and-cut-feature-relationships/
- Router: "Keep material removal under 50%. Designs above that may be rejected." https://sendcutsend.com/guidelines/sheet-cutting/
- Part size is given as two sides, long x short ("Sheet part sizes are long side x short side."). The file's 0.373 x 0.248 is the chart's .25 x .375 less .002.
- Parts over the instant size, up to the custom size, need a custom quote.

### OSH Cut
- No general rule sentence for holes in flat parts was found. https://www.oshcut.com/design-guide/design-rules covers tube only.
- Each thickness has "Min Hole Size" and a "Min Recommended Hole Size" that is twice as large. Both are in the JSON.
- "Minimum Part Size (length or width)" is one number, so it is repeated for both sides.
- Finishing needs more: "Your part needs to have at least 6 square inches of surface area, and be at least 2 inches wide in both directions, to allow finishing." https://www.oshcut.com/online-metal-fabrication

## DXF rules

| Topic | SendCutSend | OSH Cut |
|---|---|---|
| Units | Inch or mm. "We do not support cm or meter units." (laser guideline). "Set $INSUNITS correctly (1 = inches, 4 = mm)." The person then confirms: "select INCH or MM and click CONFIRM before proceeding" (ordering guide) | The person picks them after upload: "This is a DXF file so it doesn’t actually have units specified, so I need to tell the system what the units are." (tutorials/osh-cut-online-quoting-app). Whether the header is read: not published |
| Closed shapes | "Every cut path must form a closed shape." (sheet-cutting) | Not published |
| Duplicates, overlaps | "Duplicate paths in your 2D vector file (.dxf, .dwg, .eps, or .ai format) will be rejected by our automated system" (faq/what-are-common-problems). Shared lines are refused too | Not published |
| Text | "Active text boxes won’t cut." Convert to outlines (sheet-cutting) | "you should not upload a print containing tables, dimension, text, or other non part callouts" (design-guide/dxf-for-laser-cutting) |
| Borders, title blocks | "Strip out dimensions, notes, borders, title blocks, and any other annotation." (sheet-cutting) | Same line as above |
| Layers | "All cut-path geometry should be on the same layer." (sheet-cutting) | Not published |
| Curves | "Use polylines and arcs, not splines where possible." (ordering guide). Avoid dense nodes | Splines are named as fine for SVG and AI. For DXF: not published |
| Parts per file | One is preferred: "upload one part per file and set the quantity at checkout" (sheet-cutting). Different parts may share a file. Never for parts with bends, taps, countersinks or hardware | "You can upload a single part, multiple parts, and different quantities of individual parts, all in the same file!" (design-guide/dxf-for-laser-cutting) |
| Pieces that fall out | "We’re unable to include dropped pieces with your order" (blog/10-common-reasons). Add bridges, or send them as separate parts | Not published |
| Kerf | Do not offset. The service compensates (blog/best-practices-for-designing-and-laser-cutting-small-parts) | Kerf is listed per thickness. Who compensates: not published |
| DXF version | Not published | Not published |

### Etching and engraving
- **SendCutSend:** "We do not offer laser engraving or solid etching at this time." It offers faint single-line etching on 2024, 5052, 6061 and 7075 aluminum, 1075, 4130, mild steel, G90, and 304 and 316 stainless. https://sendcutsend.com/faq/do-you-offer-laser-etching-or-laser-engraving/ Put those paths on a layer named `SCS_SLE`, explode text into paths, and leave an order note. https://sendcutsend.com/blog/setting-up-your-design-for-single-line-etching-or-single-line-no-kerf-through-cuts/ It can't be combined with finishing.
- **OSH Cut:** engraving is offered ("engraving":true, https://app.oshcut.com/api/capabilities). A line is set to cut, engrave or ignore in the app. A layer or color for it: not published. The catalog marks brass and copper as not engravable. Deburring may remove it.

## Choose when ordering

| | SendCutSend | OSH Cut |
|---|---|---|
| Countersink | ABS .125 to .234, aluminum .125 to .750, Delrin .125 to .270, HDPE .187 to .500. "Draw only the minor hole in your CAD file". Holes under 4 in are resized. https://sendcutsend.com/services/countersinking/ | Offered in steel, stainless and aluminum, 82 or 90 degrees, "18-gauge or thicker". What to draw in a DXF: not published. https://www.oshcut.com/services/countersinking |
| Tapping | 4-40 to 1/2-20 and M2 to M10 on the tapping page; the range depends on thickness. "Model your hole at the size listed below for the tap you want." It is also resized for you. Part 1 x 1.5 to 36 x 46 in. https://sendcutsend.com/services/tapping/ | "6-32 to 1 1/2-6 (standard) and M3 x 0.5 to M36 - 4.0 (Metric)". What to draw: not published. https://www.oshcut.com/services/metal-tapping |
| Bends | Metals .030 to .250 and polycarbonate, up to 130 degrees, 16 to 96 in long depending on thickness. https://sendcutsend.com/services/cnc-bending/ | "up to 119" in length. We can bend up to 3/4" steel, 1/2" stainless steel, and 3/8" aluminum." https://www.oshcut.com/faq |

The `services` list on each row says which of these a thickness can have.

## What they won't make

- **SendCutSend** (terms last updated June 5th, 2026): a design must not be "designed or intended to be used as or to manufacture, assemble, complete, repair, modify, convert, conceal, or facilitate the use of, any weapon, firearm, firearm frame, firearm receiver, unfinished frame or receiver, firearm part or component, parts kit," followed by "magazine, ammunition component, suppressor or silencer, destructive device, explosive weapon, prohibited weapon accessory, or other item regulated under applicable law." Also barred: items for illegal drugs, infringing designs, and obscene or harassing content. "If we determine, in our sole discretion, that your Design does not comply with the SendCutSend Design Policy or applicable law once production has already begun, we reserve the right to cancel your order, and you may not receive a refund for your order." https://sendcutsend.com/terms-of-service/
- **OSH Cut:** no weapons rule was found in its terms, its FAQ or a site search. The buyer certifies that the parts "are not subject to U.S. export controls, including without limitation the International Traffic in Arms Regulations (ITAR) or Export Administration Regulations (EAR)." The terms also say products are "not intended, designed, or certified for use in life-safety critical, aerospace, defense, medical, nuclear, automotive safety, or other mission-critical applications". https://www.oshcut.com/terms-of-service

## Conflicts

SendCutSend:
1. **The 50% rule and the table disagree.** 86 of 93 laser rows in the spec file list a hole smaller than half the thickness (5052 at .125: .032, not .0625). The guideline itself points to the per-material number.
2. **The 5052 page contradicts the table.** Its article says "Minimum hole size: Equal to material thickness" and "Leave at least 2x thickness between a hole and an edge." The table says .032 and .038 at .125. https://sendcutsend.com/materials/5052-aluminum/ Acrylic's page has a similar guideline of 1.5x the thickness to the edge.
3. **A .015 floor.** A blog post says "No geometry should ever be smaller than .015”". Six rows list .014: mild steel .059, 304 .060, 5052 .063 and .080, 6061 .040 and .063.
4. **The size chart and the spec file disagree**:
   - G90 instant maximum: chart 44 x 30 (.030) and 46 x 36 (the rest); file 56 x 44. Custom: chart 119 x 59, file 119 x 47.
   - 5052 smallest part: at .187, chart .75 x .5, file .498 x .498. At .313, chart 1 x .75, file .748 x .498.
   - Carbon fiber smallest part: 4 mm and 5 mm, chart 3 x 3, file 1.998 x .998. 8 mm, chart "MIN SIZE TBD", file 1.998 x .998.
   - Carbon fiber 2 mm instant maximum: chart 56 x 23, file 47 x 23.
   - Light grey acrylic custom maximum: chart 47 x 47, file 47 x 35.
   - Polycarbonate .177 is only in the file, .120 only in the chart.
5. **Router maximum.** The guidelines say 44 x 30 for HDPE, MDF and plywood. The chart and the file say 44 x 44.
6. **Engraving.** The FAQ says no. The ordering guide and the spec file list it, and https://sendcutsend.com/services/laser-engraving/ is password-protected. Treat it as not offered.
7. **SVG.** The ordering guide accepts it. The upload page and the guidelines don't list it.

OSH Cut:
1. Copper 110 annealed .043: both pages say 119 x 59, the catalog says 47 x 35. Copper 101 .040: 35.5 x 11.5 on the pages, 35 x 11 in the catalog. All other rows agree in the three places.

Where two numbers disagree, the stricter one is the safe choice.

## Not published

- SendCutSend: a slot width for laser and waterjet (the hole number is the closest), and whether anything besides the two sides decides "smallest part".
- OSH Cut: a hole-to-edge distance. "Min Recommended Wall Thickness" is saved as `min_bridge_in`, and the page doesn't define it.
- OSH Cut: no titanium, plastic, wood or composite is listed. https://www.oshcut.com/materials
- Neither: a DXF version.

## Limits of this reading

Brass, copper, titanium and the other SendCutSend material pages weren't opened, so their articles may contradict the table as the 5052 page does. A request for the laser guideline returned the page, but one check that evening redirected to the sheet-cutting page, so the laser page may be on its way out.
