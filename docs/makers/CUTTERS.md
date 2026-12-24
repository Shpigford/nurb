# Cutting machines: what their makers publish

For `cutter.py` and `cutters.json`. What nurb does about it is at the end.

All pages read 2026-12-23. nurb never fetches any of this.

## How to read the sources

help.cricut.com answered every direct request with 403, so nothing from it was read live. Each fact carries one of these tags.

- [A date] The full page was read as a web.archive.org copy captured on that date. "Page date" is the "Updated" date the page itself prints; "Edited" is Cricut's own edit line. A page may have changed since the copy.
- [L] Read live with a fetch tool that returns quotes through a model. Check the wording before printing it.
- [S] Only a search result excerpt or summary was seen. Not good enough for a rule until somebody opens the page.
- [C] Community, not a maker. Never cite as a rule.
- [I] My inference, not a source.

Current Cricut machines sold on https://cricut.com/en-us/compare [A 2026-12-05]: Joy 2, Joy Xtra, Explore 5, Maker 5, Venture. Maker 5 is out and was not in the brief. Older machines people still own: Joy, Explore Air 2, Explore 3, Explore 4, Maker, Maker 3, Maker 4.

## 1. How Design Space reads an uploaded SVG

Main page: "How to upload images into Design Space", https://help.cricut.com/hc/en-us/articles/360009556313-How-to-upload-images-into-Design-Space, page date July 27, 2026, Edited March 30, 2026 [A 2026-12-02]. Called UPLOAD below.

Second page: "Image uploads: unsupported items", https://help.cricut.com/hc/en-us/articles/360009553213-Image-uploads-unsupported-items, page date October 18, 2024 [A 2026-10-11]. Called UNSUPPORTED below.

Size, the only maker statement found: "When you upload an SVG file, it will retain its original size, but all vectors are imported as cut lines." (UPLOAD, sewing pattern FAQ). Cricut does not say how it works out the original size: no units, no DPI, no viewBox, no width or height.

Community on size: an Inkscape forum poster who tested it says "The width, height and wiewBox attributes on the outer SVG element is ignored" and "The scale in Cricut is 72 per inch for SVG files", https://inkscape.org/forums/cutplot/svg-scale-exporting-off/, thread started 2019-10-06 [C, A 2025-03-03]. Others in the thread say a 96 per inch file comes in "far too large". 96/72 is 1.33 times too large. Old and unofficial, but if it still holds, a file in mm user units (1 unit = 1 mm) would come in at 72/25.4 smaller, about 35% of its size.

Silhouette says 72 too, from the maker (section 8). So 72 user units per inch is the one choice that agrees with everything found.

Transforms: a forum excerpt says a transform on a layer group made a 1 inch square import as 72 inches [C, S]. No maker statement on transforms.

Path limit: "SVGs are restricted to 5000 paths; more than 5000 will cause an upload error to occur." The error is "File Too Large. To upload, reduce size, then try again." (UPLOAD). No file size limit in MB and no maximum upload dimension found on a maker page.

Not allowed (UNSUPPORTED): "cannot contain pattern fills" (Cricut counts "Color gradients, textures, patterns, images, and photographs"); "cannot contain clipping paths"; "cannot contain editable text"; "cannot contain linked images"; "cannot contain non-vector files". The error shown is "Your file includes unsupported items. For best results, use a different file type."

Namespaces: older release notes list "Invalid namespace found for the following elements" as an upload error, https://help.cricut.com/hc/en-us/articles/29247748906519-Older-Design-Space-Release-Notes [A 2025-07-15]. So write only the plain SVG namespace, no editor metadata.

Recent bugs: the current notes list "Uploaded SVG image not rendering correctly on the Canvas has been fixed" and a new Upload panel, https://help.cricut.com/hc/en-us/articles/27054006457111-Design-Space-Release-Notes, page date October 21, 2026 [A 2026-10-28]. No note in that copy announces stroke import, dashed lines as score, or operations read from an SVG.

Layers by color: vector formats "separate your designs into layers based on color" (UNSUPPORTED). "Files designed with layers will automatically be separated into layers after uploading and saving" and "Vector images designed with layers will appear on your Canvas as a grouped image. If ungrouped, the image layers can be moved and sized separately." (UPLOAD). Cricut never states that one fill color is exactly one layer: two separate paths of one color may be two layers. [I] Join all shapes of one color into one compound path to be safe.


Holes: no maker page says even-odd or nonzero. The Contour tool shows inner loops as separate cut lines that can be hidden (https://help.cricut.com/hc/en-us/articles/360009508613-How-to-use-Contour-in-Design-Space, page date September 20, 2024 [A 2025-03-28]). [I] Write an outer loop and its holes as one path with opposite winding, so both rules give the same answer.

Placement on the mat: "All of the images and text in your project will be separated onto different mats based on their operation and material color. Attached images will be placed together based on selections made on the Canvas." https://help.cricut.com/hc/en-us/articles/26762475430167-Prepare-screen-Design-Space-Guide, page date May 15, 2025 [A 2026-03-02].

Rearranging: "In general, projects are cut in material saver mode, so images are automatically placed on the cutting mat as close together as possible to conserve material. Attach holds your cuts in position relative to one another". https://help.cricut.com/hc/en-us/articles/360009380514-How-to-use-Attach-in-Design-Space, page date October 3, 2024 [A 2026-01-02].

Group does not hold a layout: "This will not affect how images are laid out on the cutting mats." https://help.cricut.com/hc/en-us/articles/26751604105879-Canvas-screen-Design-Space-Guide, page date May 22, 2025 [A 2026-10-17]. Called CANVAS below.

Weld is permanent: "Wherever cut paths have intersected, only the exterior cut path will remain." Combine (Unite, Subtract, Intersect, Exclude) stays editable. https://help.cricut.com/hc/en-us/articles/9503908902551-Using-Combine-Slice-and-Weld-to-create-new-shapes-in-Design-Space, Edited September 30, 2024 [A 2025-12-19].

What follows [I]: a sheet that nurb nests is kept only if the person selects a color's pieces and picks Attach. One compound path per color may also hold the layout, since it is one object. Test it.

## 2. Cut, score and draw

An SVG cannot be relied on to carry score or pen: "all vectors are imported as cut lines ... be sure to change the relevant lines to Draw lines, then use the Attach tool to fasten them" (UPLOAD).

"Cut, Draw, Score, Engrave, Deboss, Perf, and Wavy are all referred to as Operations." The person picks it from the Operation menu, per layer. https://help.cricut.com/hc/en-us/articles/26922998476183-Design-Space-Selecting-Operation, Edited September 15, 2026 [A 2026-10-18].

CANVAS lists the menu: Cut (Basic, Wavy, Perforate), Draw (Pen, Foil), Score, Deboss, Engrave, Print Then Cut, Guide. Guide: "The layer will not be cut".

No maker page says a stroke color, line width or dashed line becomes a score. Not found, which is not proof that it does not exist.

What follows [I]: fold lines get their own color so they arrive as their own layer, and nurb tells the person to change that layer to Score and Attach it. Until they do, the machine cuts the fold. Say so beside the file.

## 3. Mats and the largest cut

12 x 12 in mat: "The maximum cutting area on a 12 in x 12 in (30.5 cm x 30.5 cm) mat is 11.5 in x 11.5 in (29 cm x 29 cm)." A larger image moves to the 12 x 24 mat. https://help.cricut.com/hc/en-us/articles/360009504333-How-to-change-the-mat-or-material-size-in-Design-Space [A 2025-10-07].

| Machine | Mat | Largest cut on the mat | Without a mat (Smart Materials) | Source |
|---|---|---|---|---|
| Joy | 4.5 x 6.5, 4.5 x 12 in | 4.25 x 6.25, 4.25 x 11.75 in | 4.5 in x 4 ft one shape | Joy guide [A 2025-08-13] |
| Joy 2 | 4.5 x 6.5, 4.5 x 12 in | 4.25 x 6.25, 4.25 x 11.75 in [S] | 4.5 in x 4 ft | Joy 2 guide [S], compare [A 2026-12-05] |
| Joy Xtra | 8.5 x 12 in | 8.25 x 11.75 in | 8.5 in x 4 ft | Joy Xtra guide, page date Sept 11, 2024 [A 2025-10-11], compare |
| Explore 3, 4 | 12 x 12, 12 x 24 in | 11.5 x 11.5 in; 12 x 24 not confirmed for these models | 11.7 in x 12 ft | mat size page, Smart Materials page |
| Explore 5 | 12 x 12, 12 x 24 in | 11.5 x 11.5, 11.5 x 23.5 in [S] | compare says 11.7 in x 12 ft, product page excerpt says 12 in [S] | they disagree, use 11.7 |
| Maker, 3, 4 | 12 x 12, 12 x 24 in | 11.5 x 11.5, 11.5 x 23.5 in | Maker 3 and 4: 11.7 in x 12 ft; Maker: none | Maker guide [A 2026-12-16] |
| Maker 5 | 12 x 12, 12 x 24 in | 11.5 x 11.5; large is 11.5 x 23.75 on the product page [A 2026-12-04], 11.5 x 23.5 on the spec page [S] | 12 in x 12 ft | they disagree, use 23.5 |
| Venture | 24 x 12, 24 x 28 in | 23.5 x 11.5, 23.5 x 27.5 in | 24 in x 12 ft on compare | Venture guide [A 2025-10-14] |

URLs: Joy https://help.cricut.com/hc/en-us/articles/360042981173-Cricut-Joy-Quick-Start-Guide. Joy 2 https://help.cricut.com/hc/en-us/articles/36545520180887-Cricut-Joy-2-Quick-Start-Guide. Joy Xtra https://help.cricut.com/hc/en-us/articles/26308155935895-Cricut-Joy-Xtra-Quick-Start-Guide. Maker https://help.cricut.com/hc/en-us/articles/26281240513431-Cricut-Maker-Quick-Start-Guide. Maker 5 https://cricut.com/en-us/cutting-machines/cricut-maker/cricut-maker-5/cricut-maker-5/2012940.html and https://help.cricut.com/hc/en-us/articles/42865107739287-Cricut-Maker-5-specifications-and-requirements. Explore 5 https://cricut.com/en-us/cutting-machines/cricut-explore/cricut-explore-5/cricut-explore-5/2012400.html. Venture https://help.cricut.com/hc/en-us/articles/15863937671319-Cricut-Venture-Quick-Start-Guide. Smart Materials https://help.cricut.com/hc/en-us/articles/1500007912041-All-About-Smart-Materials, page date March 30, 2026 [A 2026-10-30].

Smart Materials scraps: "To use scraps of Smart Materials shorter than 6 in (15.24 cm) or narrower than 13 in (33 cm), place them on a cutting mat." (Smart Materials page). Smart Paper on Maker 5 stops at 11.2 in (Maker 5 FAQ, https://help.cricut.com/hc/en-us/articles/42954702029207-Cricut-Maker-5-frequently-asked-questions [A 2026-10-31]).

Print Then Cut, tall x wide, https://help.cricut.com/hc/en-us/articles/360009429814-How-large-can-I-Print-Then-Cut, Edited August 19, 2026 [A 2026-12-08]. Letter: 9.94 x 7.44 in on Joy Xtra, Explore, Maker and Venture; 9.94 x 3.19 in on Joy 2. A4: 10.62 x 7.2 in, Joy 2 10.62 x 3.07. Tabloid: 15.94 x 9.94 in on Explore, Maker and Venture. The area is not a full rectangle, so a design may not use both limits at once.

## 4. Smallest features, thickness and blades

Fine-Point blade: Cricut publishes no smallest shape, line width or letter height that I could find. The nearest are below.

Card inserts only: "Keep small details ¼ inch or larger or you may have difficulty weeding the designs." https://help.cricut.com/hc/en-us/articles/1500000395181-Cricut-Cutaway-Cards-and-Card-Mat, page date March 31, 2026 [A 2026-10-18]. Written for Cutaway Cards, not vinyl.

General: "If you are cutting an image that is very intricate or small, try cutting something simpler or larger". https://help.cricut.com/hc/en-us/articles/360009505313-Cutting-pressure-issues [A 2025-10-18].

Design Space has an "object too small" message (release notes), but its limit is not published.

Knife Blade (Maker machines only): "no smaller than ¾ in (1.9 cm). This includes the size of interior cuts" and "keeping lines at least as thick as a standard wooden pencil". Material no wider than 11 in, and not on the mobile app. https://help.cricut.com/hc/en-us/articles/360009431954-All-about-Cricut-Knife-Blade, page date November 20, 2025 [A 2026-03-27].

Basswood with the Knife Blade: largest cut "10.5” x 11.5” or 10.5” x 23.5”", smallest "0.75” x 0.75”", and "all cuts are at least ¼” away from the edge". https://help.cricut.com/hc/en-us/articles/360009431394-Cricut-Maker-Cutting-basswood-with-Knife-Blade, Edited February 14, 2024 [A 2025-09-05]. Chipboard: largest "10.5” x 10.5”", same smallest and edge rule, "2mm Cricut Chipboard only". https://help.cricut.com/hc/en-us/articles/360009431434-Cricut-Maker-Cutting-Cricut-chipboard-with-Knife-Blade [A 2025-09-14]. The material list below also has a 1.5 mm chipboard setting.

Rotary Blade (Maker machines only): "no smaller than 3/4 in (1.9 cm) in size and that the space between cut paths be at least 3/4 in (1.9 cm) or more". https://help.cricut.com/hc/en-us/articles/360009518253-Cricut-Rotary-Blade-Calibration-and-Troubleshooting, Edited February 27, 2025 [A 2025-08-10].

Thickness: https://help.cricut.com/hc/en-us/articles/360009504773-Which-materials-can-I-cut-with-my-Cricut-smart-cutting-machine, page date September 8, 2026 [A 2026-12-14]. Joy 2 under 1.65 mm. Explore Air 2, 3, 4 and 5 under 2.0 mm. Maker, Maker 3 and 4 under 2.4 mm. Maker 5 up to 3 mm, "we do not guarantee that every material up to that thickness can be cut". Venture 2.0 mm (Venture guide). These are ceilings; the blade is often lower: the Deep-Point blade "cuts materials up to 1.5 mm" (Explore 5 page [A 2026-12-15]).

Blades by material, from the same material list. Craft foam: Deep-Point on Maker 5, Maker and Explore; Venture uses its Performance Fine-Point. Felt: Fine-Point for plain and wool felt on Maker and Explore; stiff felt Deep-Point on Maker 5 and Fine-Point on older Makers; acrylic or bonded felt is often Rotary on Maker. Light chipboard 0.37 mm: Fine-Point on Explore and Maker. Heavy chipboard 2.0 mm: Knife Blade, Maker only. Basswood 0.8 and 1.6 mm: Knife Blade, Maker only. Balsa up to 2.4 mm: Knife Blade, Maker only. The compare page shows Joy 2 and Joy Xtra with no craft foam, felt, chipboard or softwood.

## 5. Iron-on and mirroring

Why: liner side goes down, so "you need to mirror your design in Design Space before cutting. Otherwise, your design will appear backward". https://help.cricut.com/hc/en-us/articles/360009432354-How-to-mirror-your-design-in-Design-Space, page date September 21, 2024 [A 2025-07-09].

Design Space does it by itself: "Auto Mirror will automatically turn on for materials that require mirroring, such as Iron-On or Infusible Ink." and turns off for cardstock or vinyl. https://help.cricut.com/hc/en-us/articles/27772323493655-How-Auto-Mirror-Works-in-Design-Space, page date March 31, 2026 [A 2026-12-11].

When Auto Mirror applies, from the same page read in full [A 2026-12-11]: it goes by the material picked ("based on the material you select"), so vinyl or cardstock picked for iron-on leaves it off. The page shows it for Windows and Mac and for the phone app. The person can turn it off, and with Save Material Settings on that is kept for that one mat. On Explore Air 2 and older, the dial on the machine picks the material, and Mirror can go on and off as it turns. On a Joy Xtra with the Card Mat the message comes after the one about the star wheels. It is not used for Print Then Cut. No other machine is named. An older page (edited November 6, 2023, the link above) still tells people to turn Mirror on by hand for each mat, and says Design Space reminds them.

Double mirror: [I] a file nurb already mirrored would be flipped back by Auto Mirror and press on backward. Never mirror an iron-on file. Mirror is per mat.

Not mirrored: Printable Iron-On, "Do not mirror your design." https://help.cricut.com/hc/en-us/articles/8417504638871-Printable-Iron-On-Instructions, Edited April 14, 2026 [A 2026-10-09], and the kits, https://help.cricut.com/hc/en-us/articles/39808408050711-Printable-Iron-On-Kits, page date August 10, 2026 [A 2026-12-20]. Auto Mirror is not applied to Print Then Cut. Sublimation Printable Iron-On is also not mirrored [S].

Infusible Ink is mirrored: "Yes. Just like iron-on/HTV projects, you must mirror your design before cutting". https://help.cricut.com/hc/en-us/articles/360023925294-Infusible-Ink-FAQ [A 2025-10-11].

Layering: "Specialty iron-on such as Foil, Glitter, Holographic, and Holographic Sparkle Iron-On may be used for top layers only." "SportFlex Iron-On should be layered on top of other SportFlex Iron-On only." "keep your design to four (4) or fewer layers". https://help.cricut.com/hc/en-us/articles/360009501533-Cricut-EasyPress-Layering-technique, page date October 18, 2024 [A 2025-10-07]. Glow in the dark and reflective are top layer only too, https://help.cricut.com/hc/en-us/articles/26761451036439-Cricut-Specialty-Iron-On [A 2026-12-19].

Vinyl: transfer with Transfer Tape; standard for most, StrongGrip for textured such as Shimmer. https://help.cricut.com/hc/en-us/articles/7054720637719-Cricut-Vinyl, Edited October 2, 2024 [A 2026-12-14].

Window cling: "If orientation is important to your design, mirror your mats before cutting." https://help.cricut.com/hc/en-us/articles/360009431294-Window-Cling-Instructions, Edited February 19, 2025 [A 2025-08-13]. Auto Mirror stays off for vinyl, so inside glass needs Mirror turned on by hand. For vinyl under a lid Cricut says "you can simply mirror your design before you cut", https://cricut.com/blog/how-to-achieve-an-etched-glass-look-using-frosted-vinyl/ [A 2026-05-16].

## 6. Safety

Permanent vinyl: "*Not intended for food or mouth contact". Also "Vinyl projects can be placed in the dishwasher as long as material is applied to a dishwasher-safe surface" and "Lead- & phthalate-free". https://cricut.com/en-us/materials/material-type/vinyl/cricut-joy-smart-vinyl-%E2%80%93-permanent-black/2011704.html [A 2026-02-20]. Dishwasher friendly is not food safe.

The machine: "Cricut smart cutting machines are not food safe, and cannot cut fondant or similar materials." (material list, section 4).

Food stencils: a Cricut blog cuts "stencils from food-safe acetate", https://cricut.com/blog/how-to-make-cake-decorations-using-your-cricut-machine/ [A 2026-07-13]. That sits badly beside the line above, so nurb should not offer food stencils. The stencil film page makes no food claim.

Cannot be cut: "acrylic and aluminum sheets" can be engraved, not cut (material list). No Cricut list of banned or toxic materials was found. A drag blade makes no smoke, so the laser ban on PVC does not carry over [I].

Infusible Ink: "Use in a well-ventilated area". https://help.cricut.com/hc/en-us/articles/360048731214-Infusible-Ink-Safety-Warnings, page date October 18, 2024 [A 2025-08-14].

Children: Cricut says its vinyl, iron-on and Infusible Ink are tested to "applicable requirements of CPSIA", https://cricut.com/blog/cricut-commitment-to-safety-and-compliance/, March 3, 2023 [A 2026-08-11]. It says nothing about sleepwear or flammability.

Children's sleepwear: 16 CFR 1615 covers sizes 0 to 6X and 1616 sizes 7 to 14. Tight-fitting sleepwear may have no "ornamentation or trim ... which extends more than 6 millimeters (1/4 inch)" and carries the label "WEAR SNUG-FITTING, NOT FLAME RESISTANT". https://www.cpsc.gov/FAQ/Infant-Tightfitting-Garments [A 2026-10-15]. No official source found on iron-on applied at home to sleepwear. [I] Suggest not doing it, as caution and not as a quoted rule.

## 7. Cards and scoring

Scoring Stylus: Venture, Explore 4 and older, Maker 4 and older. On Venture and Explore 4 and older it sits beside the blade, "so you can cut and score in one step—without changing mats". Scoring Tool: Joy 2, Explore 5, Maker 5. https://help.cricut.com/hc/en-us/articles/360009432294-All-About-Cricut-Blades-and-Machine-Tools, Last Updated October 29, 2026 [A 2026-12-14]. The compare page shows no scoring tool for Joy Xtra.

Scoring Wheels (Maker machines only): single for "uncoated, light materials", for example 80 lb cardstock; double for "coated or heavier materials like poster board and cardboard". https://help.cricut.com/hc/en-us/articles/360009518113-Cricut-Scoring-Wheel-Tools, Edited February 27, 2025 [A 2026-03-27]. Cardstock at 100 lb and up is listed as double [S].

Fold direction: with the double wheel "you fold into the score lines", so the pretty side goes face down unless pretty sides should meet. It "requires that you fold into the crease", and folding against it can crack the material. (Scoring wheel page). No maker rule found for the stylus or Scoring Tool.

[I] With folds in both directions on one sheet, some folds go against the double wheel's crease. No notation in the file changes that, so put the direction in the steps.

Score plus cut needs Attach: "Attach can also fasten a draw or score layer to a cut layer to tell the machine on which image layer the text or score line should be placed." (CANVAS). For a multi-layer image, ungroup first, then attach (Attach page).

## 8. Silhouette and Brother

### Silhouette

Editions: Basic opens STUDIO, GSD and DXF, not SVG. Designer Edition and up opens SVG. https://silhouetteamerica.freshdesk.com/support/solutions/articles/35000282776-file-types-and-features [A 2026-10-27]. "To open SVG files you will need Silhouette Studio Designer Edition or above", https://www.silhouetteamerica.com/silhouette-studio [L].

Size: "SVG files need to be at the default rate of 72 DPI to retain their size." https://silhouetteamerica.freshdesk.com/support/solutions/articles/35000276938-importing-and-exporting-troubleshooting, modified September 23, 2026 [L, A 2026-10-12]. It is written under exporting, and does not mention mm or viewBox.

Position: Studio keeps the placement in the file unless Document Position is set to Centered in the SVG import preferences (same page). So the layout is kept, unlike Cricut.

After import: "You usually need to turn on cut lines with imported SVGs" and set line thickness to 0.0 "so there’s no risk of cutting on both sides of a skinny line". https://www.silhouette101.com/archives/using-svgs-in-silhouette-studio-designer-edition-and-higher [A 2023-10-02]. This points to no stroke, or the thinnest one [I].

Score: no import rule for score or dashed lines found. Studio can schedule actions "by line color, fill color, or by layer" (Studio 5 manual, https://www.silhcdn.com/m/d/software-guides/Studio_5_0.pdf), so a separate fold color works there too, once the person assigns the tool.

Machines: material height 3 mm on Cameo 4 and 5, 2 mm on Portrait 2, 3 and Cameo 3, https://silhouetteamerica.freshdesk.com/support/solutions/articles/35000273078-features-cutting-machines- [A 2026-08-17]. Mats are 12 x 12 and 12 x 24 in for Cameo, 8 x 12 in for Portrait [S]. Cameo 5 cutting area is given as 12 x 24 in with a mat [S], and listings disagree. Not solid enough for a limit.

### Brother ScanNCut

"The CanvasWorkspace Web version has been discontinued." Use CanvasWorkspace for PC, ScanNCut Link or Artspira. https://support.canvasworkspace.brother.com/cwsinfo/top/en.html [L, A 2026-11-27]. Any guide that names the web version is out of date.

SVG is an import format in CanvasWorkspace, https://support.brother.com/g/b/faqend.aspx?c=us&lang=en&prod=hf_cm650wxeus&faqid=faqh00100928_000, January 27, 2021 [A 2025-03-31]. "It may not be possible to import files in SVG or DXF format, depending on their content." https://help.brother-usa.com/app/answers/detail/a_id/150525 [A 2023-10-15].

Errors, https://support.brother.com/g/b/faqend.aspx?c=us&lang=en&prod=hf_cm650wxeus&faqid=faqh00101503_000, January 22, 2020 [L]: "Since the shape was larger than the mat, it was reduced in size when imported." and "This file contains over 600 parts. Reduce the number of parts to 600 or less". So an oversized file changes scale, and nurb must never write one.

Not imported: text, images, USE and Symbol tags, gradient, opacity, line width and other line styles [S]. So a dashed line means nothing there.

Size: no Brother statement on DPI, mm or viewBox. Work area on the mats: 296 x 298 mm on 12 x 12, 296 x 603 mm on 12 x 24 [S, SDX manual].

### Would one file work in all three?

The proposed file: mm width and height, matching viewBox in mm, closed filled paths by color, layers by group.

Cricut: shapes and colors yes. Size doubtful with an mm viewBox. Layout kept only with Attach. Groups are not what keeps layers apart; color is.

Silhouette: yes in Designer Edition and up, size doubtful with an mm viewBox. Cut lines must be turned on. Not in the free Basic Edition.

Brother: shapes probably yes. Size unknown. Needs the PC app or Artspira.

Judgement [I]: do not ship the mm viewBox. Write the coordinates themselves at 72 units per inch, viewBox in those units, and width and height in inches to match. A program that honors width and viewBox gets the right size, and one that ignores both and assumes 72 also does. Only one that ignores both and assumes 96 is wrong, at 75%. Then one file can serve all three. Offer Cricut now, and call the other two untested until somebody opens a file in them.

## Not confirmed from a maker source

- How Design Space works out size: units, DPI, viewBox, width and height. This is the biggest gap. Upload one 100 mm square in each form and read the W and H boxes.
- Whether transforms, groups, `use`, masks and `style` attributes survive. Avoid them all.
- Fill rule, whether open paths stay open, and whether a stroke is cut on its center line.
- Whether one compound path per color arrives as one layer and keeps its layout without Attach.
- Any maximum file size in MB or upload dimension.
- Any smallest shape, line width or letter height for the Fine-Point blade in vinyl, iron-on or paper.
- Whether SVG can carry Score or Draw. The help pages say the person sets it, and no 2025 or 2026 change was found.
- Largest cut for Explore 3 and 4 on the 12 x 24 mat, and for Explore 5 and Joy 2 beyond search excerpts.
- Thickness for Joy and Joy Xtra.
- Any Cricut statement on children's sleepwear, or a list of materials never to cut.
- Silhouette and Brother score import, and Brother's size reading.

## What nurb does with it

- Make names Design Space for a Cricut, from UPLOAD in section 1, and "In your machine's program" for any other machine.
- The numbers in a file are 72 to the inch, and its page says its size in inches. The page in Make gives the size the machine's program should show, because Cricut doesn't say how it works one out.
- One filled path for each piece, holes the other way round from their outline, no transform, text, group or metadata. One color for each material, and never the same color for two.
- The file is never mirrored. Make shows iron-on the way it lies on the mat, says the file isn't mirrored, and asks the person to check Mirror on a Cricut, or to turn it on for another machine.
- Fold lines are blue open lines. Make says to set them to Score and to attach everything.
- What a blade reaches is the mat less 1/4 in on every side, or 1/8 in on the small mats of a Joy.
- A sheet over 0.8 mm of chipboard or 0.7 mm of wood needs the Knife Blade: a Maker, nothing under 3/4 in, and 10.5 in wide at most.
- The smallest width in vinyl, card, felt and the rest is nurb's own guess. Cricut publishes none for its standard blade.
- No stencils for food, and no word that vinyl is safe for it.
- Silhouette and Brother get the same file. Nobody has opened one there, so nurb doesn't name them.
