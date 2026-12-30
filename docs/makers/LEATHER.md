# Leather

What nurb knows about leatherwork, where each number comes from, and what nobody publishes. Read on December 30, 2026. The code is `hides.py` (pieces, seams, checks), `leather_known.py` (the numbers), `leather_files.py` (files) and `leather_steps.py` (steps).

Sources are marked: **standard** (ISO, NIST), **trade** (tannery, supplier, tool maker), **maker** (a tutorial), **forum** (a post by somebody who does it, the weakest kind). "Ours" is our own arithmetic or choice.

## In short

- **One description, two views.** A piece is a flat area. One function says where a place on it lies on the hide, another where it lies in the finished thing. The picture uses one, the files the other, and a hole belongs to a place. So a seam has the same holes in every piece it goes through.
- **No measured bend allowance for leather is published anywhere we looked.** nurb's `NEUTRAL = 0.55` is a reasoned value between the two we found, and a test fold on a scrap settles it.
- **A formed corner and a gusset's flange can't be flat and exact at once.** nurb keeps the length across the edge, says how much is pushed together or drawn out along it, and has the holes of a formed piece made after forming.

## The three hard ones

### 1. Folds

A bend takes `turn × (inside radius + k × thickness)`, with the turn in radians and the thickness after skiving. `k` is where the length stays true, as a share of the thickness from the inside.

| What | k | Kind |
|---|---|---|
| Leather in a bending test, assumed and said to be | 0.5 | standard, [ISO 3378](https://cdn.standards.iteh.ai/samples/31149/87ce848aadc647548832ce3202e6b19d/ISO-3378-2002.pdf) |
| "Twice the thickness for one fold", worked back | 0.64 | maker, [pattern making](https://www.instructables.com/Making-Leather-Patterns/) |
| Metal, which thins on the outside | 0.33 to 0.5 | trade |
| nurb | 0.55 | ours |

Leather gives on the inside more easily than it stretches on the outside, so its true length lies in the middle or further out, the other way than in metal. A second opinion (GPT-6.3 Astra) came to 0.50 to 0.60 by the same reasoning. The difference is small: 0.1 more or less changes a full fold round a 3 mm bar in 1.5 mm leather by 0.5 mm. A fold hammered flat is crushed, and there the formula is only a start.

A strap round a bar doesn't make a half turn. Its layers meet at a seam behind the bar, so it goes round further: 180° and twice `asin(bar radius / distance to the seam)`, with a small bend back at the seam.

**Worked example, a key fob.** A 25 mm strap, 2 mm thick, skived to 1.5 mm at the fold, round a 3 mm bar. The layers meet 12 mm behind the bar's middle and run on for 60 mm.

- It turns 180° + 2 × 7.18° = 194.4° with 1.5 mm inside: 3.392 rad × (1.5 + 0.55 × 1.5) = 7.89 mm.
- With both straight parts, both bends back and both 60 mm ends: **151.5 mm** of strap. A plain "60 + 60 + 24" gives 144, and the ring wouldn't get to where it is drawn.

Turned edges and wallets are the same sum. An outer layer that goes round an inner one is longer by π × the distance between their middles, in a half turn. That fits what people cut: 1/8 in to 20 mm longer, mostly 1/4 to 1/2 in ([forum](https://leatherworker.net/forum/topic/85415-wallet-help), [forum](https://leatherworker.net/forum/topic/69028-wallet-question), [forum](https://leatherworker.net/forum/topic/54387-question-about-bi-fold-wallets)).

**Cracks.** The smooth side is drawn out by `(1 − k) / (inside radius / thickness + k)`. Dry vegetable-tanned calf broke at 30 to 38 % ([NIST](https://nvlpubs.nist.gov/nistpubs/jres/11/jresv11n1p147_A2b.pdf), standard). Wet leather goes much further: 8/9 oz cracked when folded dry at a buckle, and 18 folds wet had no crack ([forum](https://leatherworker.net/forum/topic/68802-belt-leather-cracking-at-buckle-fold-how-to-eliminate-it/page/2)). A supplier wets strap ends for five seconds before folding ([trade](https://www.weaverleathersupply.com/blogs/leathercrafting/the-secret-to-preventing-leather-cracking-from-our-founder-harry-weaver)). Nobody publishes a smallest radius. nurb warns under half the thickness, and its steps always say to dampen the fold.

**Skiving at the fold is disputed.** Half the thickness ([maker](https://www.artofmanliness.com/skills/how-to/how-to-make-a-leather-belt/)), a third ([forum](https://leatherworker.net/forum/topic/82715-skiving-strap-ends/)), or never, because thin leather round metal breaks there ([forum](https://leatherworker.net/forum/topic/7455-rules-for-straps)). nurb only skives what the design says.

### 2. Pucker

How much wider a pocket is cut than the place it is sewn to. nurb follows the leather across the pocket: rim, bend at the foot, wall, bend over the edge of what is inside, top, and back down. The sum along that line, at `k`, is the width to cut.

Where it is less deep than its two bends need, it climbs at an angle: `cos(angle) = 1 − depth / (foot radius + edge radius + thickness)`.

**Worked example, a phone.** 76 × 150 × 9 mm with 2 mm round edges, in 2 mm leather on a flat back. The foot bends with 1 mm inside, and the stitches run 3 mm outside the wall's foot.

| Across the pocket | mm |
|---|---|
| Top, 76 − 2 × 2 | 72.0 |
| Two bends over the edges, π/2 × (2 + 0.55 × 2) | 9.74 |
| Two walls, 9 − 2 − 2 − 1 | 8.0 |
| Two bends at the foot, π/2 × (1 + 0.55 × 2) | 6.60 |
| Two rims to the stitches | 6.0 |
| **To cut between the stitch lines** | **102.3** |
| Between them on the back piece, 72 + 2 × 5 + 6 | 88.0 |
| **Pucker** | **14.3** |

The second opinion got 13.7 for the same pocket. It measured the foot bend from the wrong face: the smooth side is the inside there.

It agrees with what holster makers do when both layers bulge: stitches at the outline plus half the thickness of the thing plus one thickness of leather ([forum](https://leatherworker.net/forum/topic/33507-help-creating-first-pancake-holster-pattern), [forum](https://leatherworker.net/forum/topic/35380-holster-stitch-lines)). Several of them still found that tight, and some use less. nurb adds 0.3 mm of room on every side, `room=`.

**At a corner** the rim is cut on a bigger circle than it is sewn on. The extra has to go somewhere: into the leather when it is wet, or into wrinkles. nurb says how much, `1 − finished length / cut length` along the stitches, and warns from 45 % on. That limit is ours, and so is every other one here: nobody publishes one, nor how far wet leather stretches. The second opinion would warn at 10 %, which a phone's corner passes in every pocket that people really make.

nurb takes off nothing for stretch, so a pocket comes out loose rather than tight. A piece to be formed is cut 10 mm bigger all round, to hold on to, and trimmed after. A supplier's phone case has 2 in more on each side for that ([trade](https://www.instructables.com/Wet-Formed-Leather-Cell-Phone-Case/)).

Forming: only vegetable-tanned leather is recommended for it ([trade](https://www.weaverleathersupply.com/blogs/leathercrafting/leather-tanning)). Water under 160 °F ([maker](https://makezine.com/article/digital-fabrication/3d-printing-workshop/use-3d-printing-shape-leather/)). Drying in an oven is disputed, 140 °F at most ([forum](https://leatherworker.net/forum/topic/110492-curing-leather-in-the-oven)) or 200 to 210 °F ([trade](https://www.weaverleathersupply.com/pages/wet-molding-veg-tanned-leather-an-easy-tutorial)), so the steps say to let it dry overnight away from heat.

### 3. Stitching holes

The seam is one line in the finished thing. nurb divides it once, straight parts and corners, and asks every piece which of its places lies there. So the numbers can't differ, and the spacing on each flat piece comes out of its own shape.

- A turn sharper than 30° is a corner: a hole lies exactly on it, and each side of it is divided by itself. Round corners run through.
- Each side gets `round(length / spacing)` stitches, so they are evened out and none is left over.
- The spacing is the one people see, on the finished thing. On a gusset bent round a corner the flat holes lie closer, by `wall radius / stitch radius`.

**Worked example, a bag.** The gusset's wall runs 200 mm across and 150 mm up two sides, with 25 mm corners, and the seam lies 5 mm outside it, 4 mm stitches.

| | Panel | Gusset, flat |
|---|---|---|
| Straight parts | 400 mm | 400 mm |
| Two corners | 94.2 mm, at 30 mm radius | 78.5 mm, at 25 mm radius |
| Holes | **125** | **125** |
| Apart on the straight | 3.99 mm | 3.99 mm |
| Apart in the corners | 3.99 mm | **3.32 mm** |

Punched at 4 mm on both, the gusset would come out four holes short. Its flange also has to stretch by 5/25 = 20 % at the stitches. nurb warns from 15 % on (ours) and says to round the panel's corners more. The rule people use for its length, `across + 2 × up − 0.858 × radius` on the stitch line, is the same geometry ([forum](https://leatherworker.net/forum/topic/59149-how-to-find-gusset-length-on-bag)).

## Leather

1 oz = 1/64 in = 0.4 mm ([trade](https://www.weaverleathersupply.com/pages/leather-thickness-chart), [trade](https://www.hermannoakleather.com/pages/leather-grading-guide)). It is sold as a range one ounce wide, and a split hide is within 0.2 to 0.3 mm ([trade](https://www.rmleathersupply.com/pages/splitting)). So people measure theirs.

| For | mm | Kind |
|---|---|---|
| Belt | 3.2 to 3.6 | [trade](https://www.montanaleather.com/leather-thickness-and-conversion-chart/) |
| Wallet, inside and outside | 0.8 to 1.2, 1.2 to 1.6 | [trade](https://tandyleather.com/blogs/tandy-blog/leather-weight-thickness-chart) |
| Sheath | 2.5 to 3.6 | [trade](https://www.woodcraft.com/cdn/shop/files/wmag-17_Knife_sheath.pdf) |
| Tool roll | about 2 | [trade](https://cdn.shopify.com/s/files/1/0577/8253/4343/files/Project_Leather_Tool_Roll_2.pdf) |
| Key fob | 2 to 2.4 | [maker](https://www.carryology.com/utility/how-to-make-a-leather-key-fob/) |

- Straps are cut along the back of the animal, because the other way one end stretches ([forum](https://leatherworker.net/forum/topic/6840-which-direction-does-leather-stretch/)). A double shoulder is the exception and is cut across ([trade](https://www.weaverleathersupply.com/blogs/leathercrafting/cuts-of-leather)). The pattern has an arrow on every piece three times as long as wide.
- Under 0.5 mm is too thin to skive to in most cases (the splitting service above).

## Stitches and thread

- Irons and chisels are sold at 2.7, 3, 3.38, 3.85, 4 and 5 mm ([trade](https://springfieldleather.cld.bz/2025-Catalog/124/)). Stitches per inch are 25.4 / mm and shops round them. The number on some chisels is the gap and not the distance from tip to tip ([trade](https://cdn.shopify.com/s/files/1/0577/8253/4343/files/Hand_Sttiching_Chisel_Needle_Guide.pdf), [forum](https://leatherworker.net/forum/topic/55198-mm-to-spi-for-pricking-irons)).
- nurb suggests 3 mm with 0.6 mm thread for a wallet, 4 with 0.8 for most, 5 with 1.0 for belts and sheaths. Sources differ by about one size of thread.
- Two needles of 1.02 mm go with 0.8 mm thread, 1.09 with 1.0 ([maker of needles](https://jjneedles.com/wp-content/uploads/2026/05/Needle-Guide.pdf)). A round hole is the thread / 0.7, rounded up: 0.9, 1.2 and 1.5 mm. A laser's hole of about 1 mm may need an awl to open.
- **Thread:** two threads run along the seam and each goes through the leather at every stitch, so `2 × seam × (1 + thickness / spacing)`, and 150 mm for each needle. That is 3 to 5 times the seam, and people say 3.5 to 5 ([maker](https://www.artofmanliness.com/skills/how-to/how-to-sew-leather-and-other-tough-materials/), [trade](https://www.weaverleathersupply.com/pages/how-to-hand-sew-leather)).
- **From the edge:** 1/8 in ([trade](https://weaverleathersupply.com/pages/how-to-make-your-own-leather-bifold-wallet)), or one thickness, of one layer or of all of them, which is disputed ([forum](https://leatherworker.net/forum/topic/86255)). nurb suggests 3 mm or one layer, and refuses less than 0.6 of the thickness, or 0.8 mm, of leather beside the hole.
- 1 mm at least is left between two holes.

## Hardware

Shops use the same names for different lengths, so nurb asks for the length of the post.

| | Leather | Hole | Source |
|---|---|---|---|
| Double cap rivet, 6 mm post | 1.5 to 3.5 mm | 3 mm | [trade](https://www.sailrite.com/Double-Cap-Rivets-Black-100-pack) |
| 7 mm | up to 4.5 | 3 | same |
| 9 mm | 4.5 to 6.5 | 3 | same |
| 10 mm | 6.5 to 7.5 | 3 | [trade](https://www.montanaleather.com/product/brass-double-cap-rivets-2/) |
| 12 mm | 7.5 to 9.5 | 3 | first one |
| Line 20 snap | 1.6 to 3 mm on each side | 3 | [trade](https://springfieldleather.cld.bz/2025-Catalog/160/), hole weak |
| Line 24 snap | 2.8 to 4 mm on each side | 4 | same, hole weak |
| Screw post | its length and 1 to 2 mm more | 4.8 (3/16 in) | [trade](https://www.montanaleather.com/how-to-make-a-leather-belt/) |

- **Snap holes are the weakest number here.** One shop says 2 and 3.5 mm, another 4.8 for both, and posts of one size differ between makers. The steps say to try it on a scrap.
- Punch numbers mean two different sizes on two tools of one maker, so nurb only says mm.
- **Belts:** the size is from the buckle's bar to the middle hole, five holes 1 in apart, a slot of 1 in for the tongue, 3 to 6 in from the last hole to the tip ([trade](https://cdn.shopify.com/s/files/1/0577/8253/4343/files/Project_Belt_Making.pdf), [maker](https://www.artofmanliness.com/skills/how-to/how-to-make-a-leather-belt/)).
- A strap is as wide as its buckle. A strap 1 to 2 mm narrower is often said, and we found no source for it.

## Files

- **Laser.** The same code as for wood: holes red and first, outlines magenta and last. It is seen from the back, so the smoke and the marks land on the side nobody looks at, and tape on the smooth side keeps that clean. No maker says which side goes up. Folds have a short blue mark at both ends only, because leather cracks along a line that is scored across it. The cut is 0.1 to 0.2 mm wide ([trade](https://ponoko.com/laser-cutting/leather)). A diode cut 1 to 3 mm and a CO2 laser 1 to 5 in a maker's tests ([trade](https://support.xtool.com/article/2859)).
- **Chrome-tanned leather gets no laser file.** A study measured high chromium(VI) without ventilation ([ACS Chem. Health Saf. 2024](https://doi.org/10.1021/acs.chas.4c00010)). Laser makers say the same.
- **Cutting machine.** Outlines and hardware holes. A blade can't turn round a 1 mm hole, so stitches are punched through the paper pattern.
- **Paper.** Every piece at real size over as many sheets as it takes, with a 100 mm and a 4 in ruler on each page, lettered marks where two sheets meet, holes, folds dashed, skiving dotted, and an arrow along the hide. The finished PDF is opened again and measured.
- **Die maker.** One DXF for each piece, closed lines at 1:1, once each, with round hardware holes. Die makers take DXF, AI, EPS and PDF ([trade](https://clickerdie.com/clicker-dies.html), [trade](https://milwaukeesrd.com/get-a-quote/)). Stitch holes are left out: each costs extra, and one maker can't do slanted slots ([forum](https://leatherworker.net/forum/topic/55263)). Whether a file must be mirrored is not published, so its pieces are all seen from the smooth side, and the page says that.

## Not found

A measured bend allowance, a smallest radius for a fold, a gusset's corner or a formed corner, how far wet leather stretches or how deep it forms, a factor for a gathered pocket, a hole for each needle, the distance between two blades in a leather die.
