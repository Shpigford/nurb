# CNC routers: what the makers publish

Read on 23 December 2026. `engine/src/nurb/cnc.json` holds what nurb uses. nurb never fetches any of it, so somebody has to read these pages again now and then.

No file has been opened in Easel, Carbide Create or VCarve. How each one reads a file is from its documents and, where marked, from people's reports. Several of those are old.

## The file

| What nurb writes | Why | Source |
|---|---|---|
| SVG | All three take it, in the free plan of Easel and in Carbide Create Core too | [Easel plans, 14 Aug 2026](https://support.easel.com/hc/en-us/articles/52649769958163-Easel-Plans-Pricing), [Carbide Create](https://carbide3d.com/carbidecreate/core-vs-pro/), [VCarve](https://www.vectric.com/products/vcarve/) |
| Width and height in mm, over a viewBox at 96 to the inch | Right in a program that reads the size and in one that assumes 96. Carbide Create's staff say it assumes 96 (11 Mar 2020). Easel's staff ask for real units and a viewBox (18 Sep 2015) | [Carbide 3D forum](https://community.carbide3d.com/t/svg-import-wrong-scale/20519), [Easel forum](https://forum.easel.com/t/how-to-make-an-app/11839) |
| The finished outline, never moved for the bit | Each program moves its toolpath by half the bit, outside or inside the line | [Easel, 8 Oct 2026](https://support.easel.com/hc/en-us/articles/6380072052371-How-to-change-the-Cut-Path), [Carbide Create V5 manual](https://guides.carbide3d.com/files/pdf/carbide-create-v5.pdf), [VCarve](https://docs.vectric.com/docs/VCarveDesktop/V13.0/ENU/Help/form/uiProfileMachineForm/index.html) |
| Cuts as black lines with no fill | Easel turns a fill into a pocket, so a filled piece would be milled away. A black line is all the way through | [Easel staff, 18 Sep 2015](https://forum.easel.com/t/how-to-make-an-app/11839) |
| Pockets as a gray fill | Easel reads white as no depth and black as the whole sheet, evenly in between. The gray has 256 steps, so Make says the real depth to type | The same post, and [Easel, 14 Oct 2026](https://support.easel.com/hc/en-us/articles/360015957214-Cut-Depth-and-Depth-Per-Pass) |
| An island in a pocket drawn the other way round | People report that Easel goes by direction and not by the fill rule | [Forum, second-hand](https://forum.easel.com/t/svg-errors-loading/68478) |
| Named groups: Pockets, Small-holes, Holes, Outlines | VCarve is said to turn them into layers. The others don't, so Make tells the lines apart by what they are | [Vectric forum, from a search](https://forum.vectric.com/viewtopic.php?t=41345) |
| Plain closed paths of lines and cubic curves | Text, clones, transforms and arcs have all failed somewhere | [Carbide 3D staff](https://community.carbide3d.com/t/import-svg-image/45201), [Vectric release notes](https://docs.vectric.com/docs/V11.0/Aspire/ENU/Help/page/release-notes/index.html) |
| No sheet outline, labels or tabs | A sheet outline is one more thing to cut. Carbide Create may move the artwork, so Make gives the size of it all to check | [Forum, second-hand](https://community.carbide3d.com/t/svg-files-with-layers-import-to-cc/71372) |

No program can be told outside or inside by an SVG, so the person sets it. A DXF was left out: Easel doesn't convert its units ([9 Apr 2026](https://support.easel.com/hc/en-us/articles/360056766513-Can-I-import-files-from-another-program)).

VCarve Desktop stops at jobs of 24 × 24 in. Somebody who uses it can type that as their cutting area.

## The program each router goes with

Make writes the program's name only when the maker's own page says so, and "In your CAM program" for every other router. Both pages were read on 23 December 2026.

| Router | Program | Source |
|---|---|---|
| Shapeoko, Nomad | Carbide Create | "Carbide Create Core is included with every Shapeoko and Nomad CNC machine" ([Carbide 3D, no date on the page](https://carbide3d.com/carbidecreate/core-vs-pro/)) |
| X-Carve, X-Carve Pro | Easel | "Easel and Easel Pro will remain fully compatible with X-Carve machines" ([Inventables, 10 December 2024](https://www.inventables.com/blogs/inventables-blogs/saying-goodbye-to-x-carve-a-new-chapter-for-inventables)). The Pro "connects directly to Easel" ([Easel, no date](https://easel.com/partners/machines/inventables-x-carve-pro)) |

## The bit

- **1/4 in (6.35 mm) until somebody types theirs.** Shapeoko ships with one ([page](https://carbide3d.com/shapeoko/value/)).
- **A slot is 1.1 times the bit or wider.** Carbide 3D's staff ask for about 10% (August 2022, [forum](https://community.carbide3d.com/t/slotting-pocketing-tool-diameter/49228)). An Easel user had 0.251 in refused with a 0.25 in bit ([forum](https://forum.easel.com/t/making-a-25-slot-with-a-25-bit/157950)).
- **A cleared corner is a circle 0.25 mm wider than the bit**, through the corner itself. Exactly the bit's size may be skipped ([forum, 26 Dec 2021](https://community.carbide3d.com/t/how-to-create-dogbone-corners-for-a-hinge/37768)). The 0.25 is a judgment: nobody publishes a number.
- **nurb draws them because the programs can't be counted on.** Carbide Create only does it for rectangles drawn in it ([staff, Dec 2023](https://community.carbide3d.com/t/adding-dogbones-to-imported-shapes/71733)), and Easel's help has no such tool.
- **0.25 mm (0.010 in) of room in a joint**, over the measured thickness. People report 0.2 to 0.5 mm. No CAM maker gives a number, so it is a box in Make. It is the play across the sheet's thickness. Along a tab, where the tab and the slot are both cut, it is twice that.
- **Two bits and 5 mm between pieces.** Easel's own default is two bits ([2 Oct 2026](https://support.easel.com/hc/en-us/articles/56024439032723-Nest-Shapes-Fill-Material-Easel-Pro)), which leaves nothing between the two cuts, and a strip that thin breaks loose. Round the sheet there is a rim of the bit and 12 mm for clamps.

## Tabs and clamps

Easel adds tabs when an outline goes all the way through ([5 Oct 2026](https://support.easel.com/hc/en-us/articles/360012453214-How-To-Use-Tabs)). VCarve needs a tick, and Carbide Create's manual places them by hand. So Make says it in one line for everybody. Easel on clamps: "put your clamps out of its way" ([14 Oct 2026](https://support.easel.com/hc/en-us/articles/38443313818515-Clamping-Securing-Material)).

## What nurb makes no file for

- **Steel, titanium and cast iron.** Carbide 3D: "not recommended" ([page](https://shop.carbide3d.com/products/shapeoko4)). It isn't impossible.
- **Glass, stone and ceramic.** Onefinity lists them for engraving only ([page](https://www.onefinitycnc.com/compare-product)).

Carbon fiber gets a file with a warning about its dust ([SainSmart, 18 Nov 2026](https://www.sainsmart.com/blogs/news/how-to-cut-carbon-fiber-cnc-router)). No maker was found that bans PVC, MDF or fiberglass on a router, so nurb doesn't either.

## What each machine reaches

Where a maker gives two figures, the smaller one counts. Any other machine is asked for, with 750 × 750 mm as a guess.

| Machine | Cutting area | Source |
|---|---|---|
| Shapeoko 5 Pro 4x4 | 1219 × 1219 mm | [page](https://carbide3d.com/shapeoko/shapeoko5pro-specs/) |
| Shapeoko 5 Pro 4x2 | 1219 × 609 mm | [page](https://carbide3d.com/shapeoko/shapeoko5pro-specs/) |
| Shapeoko 5 Pro 2x2 | 609 × 609 mm | [page](https://carbide3d.com/shapeoko/shapeoko5pro-specs/) |
| Shapeoko 4 Standard | 406 × 406 mm | [page](https://carbide3d.com/vs/shapeoko-vs-xcarve/) |
| Shapeoko 4 XL | 812 × 406 mm | [page](https://carbide3d.com/vs/shapeoko-vs-xcarve/) |
| Shapeoko 4 XXL | 812 × 812 mm | [page](https://carbide3d.com/vs/shapeoko-vs-xcarve/) |
| Shapeoko 3 Standard | 406 × 406 mm | [page](https://web.archive.org/web/20200108054859id_/https://carbide3d.com/shapeoko/) |
| Shapeoko 3 XL | 838 × 406 mm | [page](https://web.archive.org/web/20200108054859id_/https://carbide3d.com/shapeoko/) |
| Shapeoko 3 XXL | 838 × 812 mm | [page](https://web.archive.org/web/20200108054859id_/https://carbide3d.com/shapeoko/) |
| Shapeoko HDM | 685 × 533 mm | [page](https://shop.carbide3d.com/collections/cnc-routers) |
| Nomad 3 | 203 × 203 mm | [page](https://shop.carbide3d.com/products/nomad-3) |
| X-Carve Pro 4x4 | 1219 × 1219 mm | [page](https://www.inventables.com/pages/x-carve-tech-specs) |
| X-Carve Pro 4x2 | 1219 × 609 mm | [page](https://www.inventables.com/pages/x-carve-tech-specs) |
| X-Carve 1000 mm | 750 × 750 mm | [page](https://carbide3d.com/vs/shapeoko-vs-xcarve/) |
| X-Carve 750 mm | 550 × 550 mm | [page](https://community.inventables.com/t/maximum-size-material/54077), seen only in a search or a forum post, so Make calls it a guess |
| X-Carve 500 mm | 300 × 300 mm | [page](https://community.inventables.com/t/maximum-size-material/54077), seen only in a search or a forum post, so Make calls it a guess |
| Onefinity Gen 2 Elite Foreman | 1247 × 1244 mm | [page](https://www.onefinitycnc.com/product-page/onefinity-gen-2-elite-cnc-router) |
| Onefinity Gen 2 Elite Journeyman | 1244 × 838 mm | [page](https://www.onefinitycnc.com/product-page/onefinity-gen-2-elite-cnc-router) |
| Onefinity Gen 2 Elite Woodworker | 838 × 838 mm | [page](https://www.onefinitycnc.com/product-page/onefinity-gen-2-elite-cnc-router) |
| Onefinity Apprentice | 419 × 419 mm | [page](https://www.onefinitycnc.com/compare-product) |
| Onefinity Gen 1 Foreman | 1219 × 1219 mm | [page](https://www.onefinitycnc.com/post/introducing-the-elite-foreman-a-48x48-cutting-machine) |
| Onefinity Gen 1 Journeyman | 1219 × 812 mm | [page](https://www.onefinitycnc.com/post/introducing-the-elite-foreman-a-48x48-cutting-machine) |
| Onefinity Gen 1 Woodworker | 812 × 812 mm | [page](https://www.onefinitycnc.com/post/introducing-the-elite-foreman-a-48x48-cutting-machine) |
| Onefinity Machinist | 406 × 406 mm | [page](https://www.onefinitycnc.com/product-page/machinistoriginal), seen only in a search or a forum post, so Make calls it a guess |
| Genmitsu 3018-PRO | 300 × 180 mm | [page](https://genmitsu.com/collections/all) |
| Genmitsu 3018-PROVer V2 | 290 × 180 mm | [page](https://genmitsu.com/collections/all) |
| Genmitsu 3020-PRO MAX V2 | 300 × 205 mm | [page](https://genmitsu.com/collections/all) |
| Genmitsu 4040-PRO | 400 × 400 mm | [page](https://genmitsu.com/collections/all) |
| Genmitsu PROVerXL 4030 | 400 × 300 mm | [page](https://genmitsu.com/collections/milling-machines) |
| LongMill MK2 12x30 | 810 × 366 mm | [page](https://resources.sienci.com/view/gs-calibration-tools/), seen only in a search or a forum post, so Make calls it a guess |
| LongMill MK2 30x30 | 855 × 810 mm | [page](https://resources.sienci.com/view/lmk2-eeprom-settings/), seen only in a search or a forum post, so Make calls it a guess |
| LongMill MK2 48x30 | 1219 × 855 mm | [page](https://resources.sienci.com/view/gs-calibration-tools/), seen only in a search or a forum post, so Make calls it a guess |
| LongMill MK3 30x30 | 812 × 812 mm | [page](https://sienci.com/product/longmill-mk3-30x30/), seen only in a search or a forum post, so Make calls it a guess |
| LongMill MK3 48x30 | 1244 × 812 mm | [page](https://sienci.com/product/longmill-mk3-48x30/), seen only in a search or a forum post, so Make calls it a guess |
| AltMill 4x4 | 1244 × 1244 mm | [page](https://sienci.zendesk.com/hc/en-us/articles/33153486824724-About-the-Altmill) |
| AltMill 2x4 | 1244 × 635 mm | [page](https://sienci.com/product/altmill-2x4/), seen only in a search or a forum post, so Make calls it a guess |
| BobsCNC Evolution 4 | 609 × 609 mm | [page](https://web.archive.org/web/20220119214429id_/https://www.bobscnc.com/products/evolution-4-cnc-router-kit) |
| BobsCNC Evolution 3 | 457 × 406 mm | [page](https://web.archive.org/web/20210928162524id_/https://www.bobscnc.com/products/evolution-3-cnc-router-kit) |
| Stepcraft D.420 | 415 × 298 mm | [page](https://shop.stepcraft.us/stepcraft-cnc-machine-comparison) |
| Stepcraft D.600 | 596 × 417 mm | [page](https://shop.stepcraft.us/stepcraft-cnc-machine-comparison) |
| Stepcraft D.840 | 833 × 594 mm | [page](https://shop.stepcraft.us/stepcraft-cnc-machine-comparison) |
| Stepcraft M.500 | 543 × 348 mm | [page](https://shop.stepcraft.us/stepcraft-cnc-machine-comparison) |
| Stepcraft M.700 | 743 × 479 mm | [page](https://shop.stepcraft.us/stepcraft-cnc-machine-comparison) |
| Stepcraft M.1000 | 1044 × 679 mm | [page](https://shop.stepcraft.us/stepcraft-cnc-machine-comparison) |
| MillRight Mega V | 482 × 482 mm | [page](https://web.archive.org/web/20210805083716id_/https://millrightcnc.com/product/mega-v-xxl/) |
| MillRight Mega V XL | 889 × 889 mm | [page](https://web.archive.org/web/20210805083716id_/https://millrightcnc.com/product/mega-v-xxl/) |
| MillRight Mega V XXL | 1270 × 1270 mm | [page](https://web.archive.org/web/20210805083716id_/https://millrightcnc.com/product/mega-v-xxl/) |
| MillRight Mega V Pro XL | 889 × 888 mm | [page](https://web.archive.org/web/20221202003325id_/https://millrightcnc.com/product/mega-v-pro/) |
| FoxAlien Masuter Pro | 400 × 400 mm | [page](https://www.foxalien.com/products/cnc-router-masuter-pro) |
| FoxAlien Masuter 3 | 400 × 400 mm | [page](https://www.foxalien.com/products/cnc-router-masuter-3) |
| FoxAlien Masuter 3S | 400 × 400 mm | [page](https://www.foxalien.com/products/cnc-router-masuter-3s) |
| FoxAlien Masuter Pro Max | 600 × 600 mm | [page](https://www.foxalien.com/products/2026-new-cnc-router-masuter-pro-max-2x2-500w-brushless-spindle) |
| FoxAlien Vasto | 400 × 400 mm | [page](https://www.foxalien.com/products/cnc-router-machine-vasto) |
| FoxAlien Vasto XL | 600 × 600 mm | [page](https://www.foxalien.com/products/cnc-router-machine-vasto-xl) |
| FoxAlien Vasto XXL | 1000 × 1000 mm | [page](https://www.foxalien.com/products/cnc-router-machine-vasto-xxl) |
| Maslow 4 | 2400 × 1200 mm | [page](https://www.maslowcnc.com/about-maslow4) |
| Shaper Origin | 2440 × 1220 mm | [page](https://www.shapertools.com/en-us/origin) |

Shaper Origin is held in the hand and has no area. It gets files of its own, one for each piece: see [ORIGIN.md](ORIGIN.md).
