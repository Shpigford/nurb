# nurb design doctrine

Served by the `read_guide` tool. This file is the single source; harness files point at it
rather than repeating it.

These are standing rules for FDM-printed parts, and several are vetoes rather than
preferences. Most of them are physics, so they outlive any particular CAD kernel. The
ones that are specific to OCCT are marked as such and were measured, not reasoned.

## The part contract

```python
from nurb import *

@part
def dispenser(width=80.0, height=120.0, wall=2.0, draft=False):
    body = Box(width, height, wall)
    if draft:
        return body
    bed = body.bounding_box().min.Z
    keep = body.edges().filter_by(lambda e: e.bounding_box().min.Z > bed)
    return polish(body, keep, 1.0)
```

Keyword defaults are the parameters. That one declaration feeds the agent, the CLI, the
viewer, the tests, and any future configurator. Never add a parallel `PARAMS` dict; the
two would drift.

**Write a continuous dimension as a float.** The type of a default is the only thing
that says whether a value is a count or a measurement, and the viewer reads it: an `int`
default gets a slider that steps by one, a `float` default one that moves continuously.
`bracket_count=4` is a count and `chamfer_size=1.0` is a millimetre, so the trailing
`.0` is doing work. Nothing else has to be declared, and there is no annotation to keep
in sync, because the type is already there in the signature.

`draft` is optional and injected by the runtime, never passed by a caller. When it is
true, skip the polish pass. It is worth about 20% on a real part, not the 18x a cube
suggests.

**A parameter with named options is a choice.** Annotate it with `Literal` and the viewer shows a picker instead of a locked value: `font: Literal["Standard", "Heavy", "Stencil"] = "Standard"`. A string with no annotation is text the person types, in a box.

Return one solid. A function that returns two loose bodies still reports a plausible
bounding box and still exports, so nothing downstream catches it.

**When a configuration cannot work, refuse it with `reject`, never a bare raise.** A holder whose hole is narrower than the tool it holds should not build, and `reject("drill_hole_width 14 is under the 14.27mm pin vise plus print shrink: raise it above 14.77", param="drill_hole_width")` is how a part says so. The message states what is wrong and what value fixes it; `param` names the offending parameter so the viewer marks its slider. The viewer presents a refusal as a limit of the design, in amber with the last good geometry still on screen, where a bare `ValueError` arrives as a red traceback that reads as the part being broken. Guard only what would print wrong or not work at all; taste stays a slider.

## Printability

- **Minimum wall 2 to 3mm**, except where fit geometry says otherwise. Fit-critical
  dimensions are already tuned; do not round them for tidiness.
- **Print support-free. No floating features.** Parts print bottom down, building up in
  +z, so every functional feature is grounded. A vertical extrusion or a vertical
  through hole is self-supporting. A shelf, loop, or band floated partway up with a gap
  underneath is not.
- **A counterbore prints mouth toward the bed, and that floats its ceiling.** The shelf the screw head bears on is laid flat over the open pocket, and the smaller hole's first rim is a circle drawn on air; the `hole_ceiling` finding is this exact case, and it appears on any hole rising out of a bridged roof, not just screw pockets. Never answer it with supports inside a pocket nobody can clean: cut the hole with `counterbore(hole_dia, head_dia, head_depth, depth)`, which steps the transition through two sacrificial bridge layers, a slot bridged chord-to-chord across the pocket and the same slot turned ninety degrees across the first, so each layer spans only what the one before it laid and the whole stack prints support-free. A screw head or a nut gets it through `hole(size, depth, kind="counterbore")` or `kind="nut"`, which carry the steps; reach for `counterbore` itself for any other wider recess on the bed side of a hole.
- **Corbel rule.** Grounded does not mean a column to the bed. Support-free means no
  layer overhanging past 45 degrees. Where material would run to the plate only to
  satisfy printing, carry the feature on a 45 degree underside instead: a short vertical
  tip of 4 to 6mm below the floor at the front face, then a 45 degree plane falling back
  into the body. Every layer then overhangs by at most half a bead and bonds to the wall
  behind it.
- **Corbels are always exactly 45 degrees**, the same as every other facet. Never
  steepen one or match it to a ratio. Let the landing point fall where 45 degrees puts
  it. Mismatched facet angles are a veto: every facet on the part, cosmetic or
  structural or corbel, has to read as one system.
- **A large first layer peels its corners as it cools.** Every layer shrinks as it cools and pulls toward the middle of the part, and the pull lands hardest on a sharp plan corner, farthest from the middle and holding on at a point. Past about 20,000mm2 of first layer the accumulated pull beats corner adhesion, and `warp_risk` names the corners that will lift. The fixes are in the outline, which is what makes this a CAD problem where elephant's foot is not: round the vertical corners at 8mm or more, so the peel front is a curve instead of a point, and give a big plate a ribbed floor rather than a solid slab, which is stiffer per gram and halves what contracts. A 1mm polish chamfer is not relief here; it moves the point half a millimetre. The brim and the clean bed are the slicer's share, and they treat the symptom the outline caused. Material multiplies the pull: the threshold is calibrated on PLA, and naming what the machine prints in with `set_printer` (`material: "abs"`, or with `part_name` for one part of a mixed set) tightens it fivefold, because ABS contracts 1 to 2% as it cools where PLA holds under half a percent. PETG judges as PLA, ASA as ABS, and PC and PP tighter still. At the far end the rule stops being about corners: a bed-covering part in ABS, ASA or PC is the wrong material, and the fix is PETG or PLA, not a wider brim.
- **Elephant's foot is a slicer setting**, not a CAD problem. Do not model around it.
- **A pin under 5mm across is perimeters with nothing inside.** There is no room between the walls for infill, so a thin printed pin is a tube, loaded in bending at the weakest weld it has, its base. Under 3mm the nozzle is re-melting each ring as it lays the next, and the pin may not survive its own printing. `pin` fires on a free-standing vertical cylinder taller than twice its diameter; a stub or a locating nub has nothing to lever with and stays silent. The fixes, in order: thicken it past 5mm, give its base a structural chamfer sized like any other loaded junction, or model the hole instead and press in a metal pin, the same trade the fastener rules already make, because off-the-shelf steel beats printed plastic everywhere they compete.

### Holes

- **No hole under 2mm across.** Below that the perimeters converge and the bore prints as a smear or closes outright. A locating hole that small is a drill's job: model a 1mm dimple to centre the bit and let steel cut the diameter.
- **Every vertical bore prints small**, by the same few tenths the fastener table's medium column already absorbs for screws, and the physics does not care that a dowel or a shaft is not a screw. Any bore gets the medium column's slack against its rod's true diameter, and when the diameter genuinely matters, printing is the wrong finisher: model half a millimetre under and drill to size, because a drill holds a tolerance no printer does.
- **A horizontal hole's crown is a bridge.** Under the printer's span limit no rule minds it, but the crown sags into the bore and prints out of round exactly where a fit would bear. Prefer standing the hole vertical; the orientation rules usually allow it. When the axis cannot move and roundness matters, roof the bore with two 45 degree chords meeting in a point above the crown, a teardrop, which is the counterbore's idea turned sideways: every layer leans on the one before instead of spanning air.
- **Cut a vent with `grille`, never a loop of holes.** `lid - Pos(0, 0, thickness / 2) * grille(60, 40, thickness + 2, shape="hex")` fills the region with whole cells only, hex, round or slot, drops any cell that would cross the margin instead of cutting it partial, and refuses a region too small for one cell. Its web defaults to the project's min_wall, so it does not read as a thin wall; a card that raises `min_wall` for its part needs the same number passed as `wall`. Every cell lands in one cut however many there are, where a loop of subtractions takes minutes on a lid. Make the vent's size and cell parameters of the part, and keep `depth` past the panel on both sides.

### Fasteners

**A published standard is not a guess.** Measurements says never improvise a dimension, and a screw is the one place that rule gets misread: nobody has to measure an M3 cap screw, because ISO fixed its head at 5.5mm across in every box you will ever open. So never copy numbers out of a table for a screw: `hole(size, depth, kind)` carries them, and the question you saved goes to something no table can answer.

`hole("M3", 12)` is a cutter to subtract, the same way up as `counterbore`: mouth at the origin, rising up +z, so it seats on a bottom face as it is, and `Pos(x, y, top) * Rot(180, 0, 0) * hole(...)` puts it in a top face. `depth` is the reach from the mouth, and a generous one is a through hole. The kinds:

- `"clearance"`, the default: a plain hole the screw passes through.
- `"counterbore"`: a socket head pocket, head plus 0.4 across and a layer deeper than the head, cut through `counterbore` so its ceiling prints without support. Put it on the bed side.
- `"countersink"`: a 90 degree cone for a flat head screw. Put it on a top face; on the bed, its cone is a bevel on the first layer.
- `"nut"`: a hex pocket for a nut, then the clearance hole on up. The same two bridge steps as a counterbore, so its ceiling prints too. Put it on the bed side.
- `"insert"`: a blind pocket for a heat-set insert, `depth` deep, so make it the insert's length plus a millimetre. Usually from a top face.

Declare the size as a choice the person can change, `screw: Literal["M3", "M4"] = "M3"`, and the viewer shows it as a picker.

**Cut a fastener with `fasten`, not `hole`, whenever real hardware goes in it.** `body - fasten(at, "M4", "insert")` cuts the same holes and also records what goes in them: the viewer draws the screw or insert in metal, and the part gets a hardware list that says what to buy. `at` is the mouth and which way the hole goes in, `Pos(x, y, top) * Rot(180, 0, 0)` for a top face, and the hole may run any direction: one that runs sideways gets a 45 degree roof so it prints without support, so never hand-roll a teardrop for a fastener. The kinds are `hole`'s. `"insert"` is the insert's length plus 1mm deep and takes the bag's numbers as `insert_dia` (the hole) and `insert_length`; `"clearance"`, `"counterbore"` and `"countersink"` need `depth` and `screw`, the screw's length as it is sold, under the head for a socket head and overall for a flat head; `"nut"` needs `depth`. Record each piece of hardware on the part it sits in, the insert on the part that holds it and the screw on the part its head bears on, so a project's list counts each once. `hole` stays for a hole with nothing in it.

**Mount a circuit board with `mount_board(body, "pi4", at=(0, 0, floor_top))`**: posts with inserts or `kind="self-tap"` pilots, ports cut through nearby walls. Offer the board by full name as a `Literal`. For a board it does not know, add the maker's STEP as an object and `fasten` posts to its holes.

**Ask once before designing around heat-set inserts.** Most people own screws and nuts, and fewer own inserts and the iron to set them. get_project lists the hardware the person saved in Settings. When it holds inserts, use them where a part gets screwed together more than once or a thread has to survive, with those exact numbers. When it holds none and inserts would genuinely help, ask in one line whether they have any, and design for a nut until they say. When the person tells you what is in their drawer, save it with `save_hardware` so every project knows, rather than recording it as a project measurement. Where either would work, make it the person's choice on the part, `joint: Literal["Nut", "Heat-set insert"] = "Nut"`, so they can switch in the viewer.

**Hold a lid shut or snap two parts together with `magnet`.** `body - magnet(at, "6x3")` cuts a pocket and records the magnet the way `fasten` records a screw, with `at` the face the magnet pulls through and which way the pocket goes in. A size is written as sold: `"6x3"` is round, 6mm across and 3mm thick, the most common; `"10x5x2"` is a block, its length along the pocket's x. Magnets have no standard sizes, so ask in one line which magnets the person has when get_project lists none, and design for 6x3 round until they say; save what they tell you with `save_hardware`. There are two methods, and you suggest one in a sentence, saying why, because the person may prefer the other:

- `method="press"`, the default: an open pocket on the face, 0.2mm wider than the magnet, pressed in after the print and glued if it ever loosens. Pick it when the pocket opens on a face the person can reach and does not mind seeing, which is most closures. The magnet sits at the face, so it pulls hardest.
- `method="embed"`: a closed cavity 0.6mm under the face. The print pauses, the magnet drops in, and the print closes over it, so there is no glue and nothing shows. Pick it for a face that must stay clean, a magnet too small to glue well, or one its mate would pull out of a press fit. It has to face straight up or down, and the part's hardware list says the height to pause at, which the person sets in the slicer.

Magnets that meet must face each other with opposite poles. When two parts share magnets, tell the person to press one part's magnets in first, stick a loose magnet onto each, and close the other part over them, so every pair goes in the right way round. Make the size and method choices on the part, `magnet_size: Literal["6x3", "8x3", "10x2"] = "6x3"` and `magnet_fit: Literal["Press-fit", "Embedded"] = "Press-fit"`, and leave at least 1.2mm of plastic around a pocket.

**Keep a part from sliding with `rubber_feet`.** A box, a stand or a tray that sits on a desk wants feet. `rubber_feet(body, "12.7x3.6")` puts four on the bottom at the corners of its footprint, 2mm in from the edge, or where `at=[(x, y), ...]` says. Call it last, after the polish pass and any `add_color`, and before `add_text`. A size is a stick-on bumper as sold, diameter by height: 3M Bumpon SJ5312 is `"12.7x3.6"`, SJ5076 `"8x2.8"`, SJ5302 `"7.9x2.2"` and SJ5303 `"11.2x5.1"`. Ask which bumpers the person has when get_project lists none, and save what they tell you with `save_hardware`. There are two kinds:

- `kind="bumper"`, the default: a recess 0.5mm wider than the bumper that holds 40% of its height, so it cannot be knocked off and the rest lifts the part onto rubber. The bumpers go in the part's hardware list.
- `kind="tpu"`: a 1.2mm pad of the same size filled level into the bottom in its own filament, for a multi-material printer loaded with TPU. It grips without anything to buy, but it does not lift the part. Declare `foot_color: FilamentColor = "#2b2b2b"` and pass it as `color`, and tell the person to load TPU in that slot.

It refuses a foot that hangs off the bottom face or leaves under 1mm of floor over it, and feet the part's center of mass is outside of, so on a round or odd footprint pass `at` yourself. Make the choice the person's, `feet: Literal["Stick-on bumpers", "Printed TPU", "None"] = "Stick-on bumpers"`.

**Tie a cable down with `zip_tie_slot` or `zip_tie_anchor`, and hold one with `cable_clip`.** A zip tie's size is its width as sold: 2.5mm for small ties, 3.6 for the common ones, 4.8 for thicker bundles, 7.6 for heavy duty. Default to 3.6 and make it a choice on the part, `tie: Literal["2.5", "3.6", "4.8"] = "3.6"`. Each feature counts one tie in the part's hardware list.

- `body - zip_tie_slot(at, depth, width=3.6, cable=8)` cuts a pair of through-slots either side of a cable running along the slot's y, so one tie goes down, under and up again. Leave out `cable` for a single slot a tie loops through around an edge or a rib. `at` works as in `fasten`. Slots through a flat plate print as they are, and through a wall the ceiling is short enough to bridge. Keep half the tie's width of plastic around a slot, 1.5mm at least, or pulling the tie tight tears it out; the zip_tie_wall check says where.
- `body + zip_tie_anchor(at, width=3.6)` adds a bridge on a face that a tie threads under, along the anchor's x. Use it where there is no room under the face for a slot. It prints on a face that points up, or on a side wall with its x pointing up, because its ends slope at 45 degrees. Never on a face that points down.
- `cable_clip(cable, base="screw")` is a whole part: a ring that snaps over a cable `cable` mm across, its opening three quarters of that. It is built lying on its side, which is how it prints, so the ring flexes along its layers and does not split. `base="screw"` adds a tab with a clearance hole and counts the screw; `base="adhesive"` is a wider pad for double-sided foam tape. Suggest a screw where the surface takes one and tape on furniture the person does not want to drill.

| Thread | Clearance hole, close | medium | Cap head dia | Cap head height | Flat head dia | Nut across flats | across corners | Nut thickness |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| M2 | 2.2 | 2.4 | 3.8 | 2.0 | 3.8 | 4.0 | 4.4 | 1.6 |
| M2.5 | 2.7 | 2.9 | 4.5 | 2.5 | 4.7 | 5.0 | 5.5 | 2.0 |
| M3 | 3.2 | 3.4 | 5.5 | 3.0 | 6.72 | 5.5 | 6.1 | 2.4 |
| M4 | 4.3 | 4.5 | 7.0 | 4.0 | 8.96 | 7.0 | 7.7 | 3.2 |
| M5 | 5.3 | 5.5 | 8.5 | 5.0 | 11.2 | 8.0 | 8.8 | 4.7 |
| M6 | 6.4 | 6.6 | 10.0 | 6.0 | 13.44 | 10.0 | 11.1 | 5.2 |
| M8 | 8.4 | 9.0 | 13.0 | 8.0 | 17.92 | 13.0 | 14.4 | 6.8 |

Clearance is ISO 273, cap head is ISO 4762 socket head, flat head is ISO 10642 (ISO 7046 below M3), nut is ISO 4032 hex. In mm. `hole` reads this same table, so read it here for the wall around a hole or the room a head needs, not to cut one. Across corners is the column people reach for wrong: an M3 nut is 5.5 across the flats and will not go into a 5.5 hole, and a hexagon drawn with its corners at 6.1 is only 5.3 across its flats, so it will not take the nut either. `hole` sizes the hexagon on the flats plus 0.2.

**Reach for the medium column.** A printed hole comes out under its modelled size, by a few tenths that vary with the machine, the material and how fast the perimeter was laid, so the close column is a fit you have to earn with a printed test rather than one you can assume. Medium already carries that much slack, which is why `hole` cuts it.

**A hole rising out of a pocket on the bed side floats its ceiling.** The kinds above already handle it. For a pocket no kind covers, a custom head or a washer recess, cut it with `counterbore(hole_dia, head_dia, head_depth, depth)` rather than two cylinders.

**Heat-set inserts are the exception that proves the rule.** Their hole is set by the insert a particular vendor ships and not by any standard, the same nominal thread differs by half a millimetre between brands, and the number that matters is the one on the bag in the user's drawer. `hole(kind="insert")` starts from a common size; when the person has inserts on hand, ask, record the hole with `measured()`, and pass it as `insert_dia`.

**Never model a thread under M5.** A printed thread below that is slivers arranged in a helix: the crests print as smears, and what does print strips the first time it is torqued. The hardware above is the answer, a nut in its pocket or a heat-set insert, and `hole` cuts both, and even past M5 a modelled thread is a choice the card justifies, never a default.

**A loaded hole earns a fastener diameter of wall.** An M5 screw wants 5mm of material around its bore. Thinner, and the boss bulges as the screw seats, then splits along a layer weld, which is the one direction a boss cannot spare. The clearance columns say where the hole is; this says how much part has to be around it.

### Fits between printed parts

The fastener table covers steel meeting plastic. Two printed faces that work together get a designed gap of their own, sized by what the pair does, and stated as the total extra on the opening: a bore over its shaft, a pocket over its tongue, whatever dimension the pair shares.

| Fit | Extra on the opening | What it feels like |
| --- | --- | --- |
| press | 0.1 | driven together once, holds by friction |
| snug | 0.2 | slides on by hand, no rattle |
| moving | 0.3 | swings and slides through its whole travel, the hinge floor |
| free | 0.5 | drops in every time, on any printer, in any material |

In mm. The table is where a fit starts, never proof of it: the clearance is recorded as a provisional measurement, so the app knows the fit is untested, and it is corrected when a print says it is off. Two limits: below 0.1 is not a tighter press, it is a bind that varies by machine, and a moving pair never ships at less than 0.3, because the 0.2 that swings freely on the printer that made it seizes on the next one.

## Print orientation

Parts print the way they are modelled, +z up, and for most parts that is the end of it. Orientation becomes a decision in exactly two situations: an overhang a corbel cannot carry without disfiguring the part, and a load that wraps a corner, where no flat orientation keeps every member strong.

- **The two remedies for an overhang finding are a corbel and a tilt.** Reach for the corbel first: it is local, it keeps the part on its natural face, and it disappears into the design. Reach for the tilt when the whole part fights the bed. An open box printed upright wants support inside; printed flat it has one huge first layer that warps and three finishes that do not match; stood on a corner at 45 degrees, nothing needs support and every face is printed as perimeters, one finish.
- **Layer bonds are about half strength**, measured near 50% of in-plane tensile for PLA and worse for ASA. A part loaded around a corner, which is every bracket and every L, has no flat orientation that keeps both legs loading in-plane: one of them always pulls its layers apart. Stood at 45 degrees neither does, and the load path never lies in a single weld plane. A tilt moves the weak plane rather than deleting it, so it is not automatic: a hook printed at an angle fails at the same load with the break somewhere else. It earns its keep on corners, not on straight pulls.
- **`stand(part, tilt, axis, facet)` is the verb.** It rotates the part about a horizontal axis, seats it, and shaves the down corner flat, because a part standing on an unshaved corner meets the bed along a single extrusion line, and that line peels. The facet is 2mm minimum, measured across the flat. 45 degrees is the usual tilt and is not sacred: a shallow part stands at whatever angle brings everything inside the limit. Run the polish pass before standing, in the functional orientation.
- **Stand a part on the corner that grounds every region, and prefer the lowest stance that does.** For an L that is the outside of its elbow, legs up in a V. The sign of the roll depends on which way the model faces, so check rather than reason: the same L rolled the other way stands on the end of one leg as a chevron, still grounded, still legal, but 60% taller on the same facet, and height on a facet is what spends the adhesion margin. The stance to refuse is the tent, elbow up, one leg's tip hanging in air, and it is easy to miss by eye because nothing about it looks steep: every face of the floating tip can sit at exactly 45 degrees, silent to the overhang rule. The `floating` rule fails any region whose first layer has nothing to sit on and `stability` judges the height, so building the stood variant settles the corner choice. Past grounded, inside the limit, and low, the tilt is taste: what remains is where the facet scar lands, which is the user's call.
- **A diagonal print is offered, never imposed.** The facet is cut from visible geometry, and whether that corner may go is not a printability question: only the user knows whether it shows. The pattern is a bool parameter, `diagonal=False`, that applies `stand()` when true, so it shows as a switch beside the sliders and the user judges by flipping it. Its docstring line says what the tilt buys and costs in plain words, "diagonal: prints tilted on a flattened corner, no supports and stronger across the corner", never in the doctrine's. Build it once with the default set to `True` to check the stood configuration, set it back, and tell the user the switch is there; two lines delete it if they pass.
- **Past about twenty times the facet width in height, adhesion is holding a lever, and `stand()` grows fins.** A compact part holds its facet by first-layer adhesion; a tall one needs support fins modelled into the part, never slicer supports, whose loose grip lets warp tension spring the part free mid-print. The recipe is print-farm practice with fixed numbers, so it is generated rather than judged: a thin blade at each side of the part hugging the lean across a small gap, each on a 1mm pad for its own adhesion, joined to the part only by horizontal tines a single layer tall and a bead wide, about 0.5 x 0.5mm, five or so, biased toward the bottom where the young print is least stable. After printing the fins lift off whole and the tine stubs rub off with a fingernail. The tines cost a handful of sub-millimetre faces, declared on the card like any other earned sliver. The stability warning remains the referee for what `stand()` did not build: pass `fins=False` to see it, and a part tilted by hand still gets it.

## Load path

Work out where the weight sits and what it does at the mount before drawing anything.

- **Shear**, a straight down load close to the wall, is handled well and rarely needs
  reinforcement.
- **Bending moment**, a load projecting forward, is the dominant failure mode. Load
  times distance levers the top of the part off its mount and concentrates stress at
  the inside corner where the platform meets the body.
- **Lateral load and torsion** are answered by a second mount point, not by thickening.
  A single-mount part carrying an off-center load twists.
- **FDM is anisotropic.** Layer bonds are the weak direction and a cantilever moment
  peels them apart. Spread load into the body with gussets rather than adding section
  thickness.

**Projection-to-height ratio** decides the reinforcement. A loaded shelf pries at the
wall as a force couple, and those forces scale with projection divided by the height of
the supporting back. Doubling the height halves the pull-out force, and height in the
wall plane is nearly free: no forward mass, almost no material.

```
<= 1.5x    chamfers only
1.5 - 2.5x end gussets
> 2.5x     raise the height until it is back under 2.5, then gussets
```

Do not oversize either. A light part sits near the mounting system's minimum height. An
oversized back on a small hook is wasted material and looks wrong. The checks report
this ratio for any part whose card names which way it reaches.

### Reinforcement, in order of preference

1. **Gussets**, triangular webs joining the platform top to the body front. The most
   effective cantilever fix, because they turn bending into compression along the
   diagonal. Depth about half the projection, height as tall as the body allows while
   staying low. **Outer ends only, never mid-surface**: a mid-surface gusset obstructs
   the usable area.
2. **Inside-corner relief**, 3mm, at every load-bearing junction. Cheap, always worth it.
3. **Ribs** under a large platform to stop plate flex, 2 to 3mm wide, front to back.
4. **Another mount point.** When in doubt, add one. The wall interface is stronger than
   the printed part.

**Gussets are truncated quadrilaterals, never sharp triangles.** End the outer tip with
a short vertical face of about 6mm, drawn in the profile. Do not chamfer thin-web edges
afterwards: slope chamfers leave runout slivers and tip chamfers make compound-angle
artifacts where they meet the platform. **Shape problems on a thin web get fixed in the
profile, not with a dress-up feature.**

### Hanging it on a wall

Pick the mount by the load, and when the person has not said, suggest one in a sentence with the reason and make it their choice on the part, `mount: Literal["Keyholes", "Adhesive strips", "French cleat"] = "Keyholes"`. Each helper records what it hangs on, so the part's hardware list says which screws or strips to buy. Model a wall part back down on the bed with +y up the wall, which is the frame all of them assume.

- **Keyholes** for most things: light to medium loads, and the part sits flush. `body - keyhole(at, "#8")` cuts a round entry for the head and a slot up `+y` with a channel behind it the head slides in. `at` is the entry on the back face, the way into the part. Use two, level and well apart; the hardware list tells the person how far apart to set the screws and how far to leave the heads out. The part needs the lip (2mm), the head's height and 2.2mm more there, 7.2mm for a #8, and the `keyhole` rule warns when the front is thinner. Wall screws are wood screws, `"#6"`, `"#8"` or `"#10"`, or `"3.5mm"`, `"4mm"`, `"5mm"`; #8 (4mm) is the usual.
- **Adhesive strips** (Command strips) when the person cannot drill: rented walls, tiles, light parts. `body - strip_recess(at, "medium")` cuts a 0.5mm pocket that locates the strip and leaves the foam standing proud; `body + strip_pad(at, "medium")` raises a 1mm flat pad instead, for a back that is ribbed or not flat. `at` is the tab end of the strip, which runs up `+y`, and it goes on the part's bottom edge: a strip comes off only by pulling its tab straight down, and the `strip_tab` rule warns when the part covers it. Sizes are `"small"`, `"medium"` and `"large"` or measured, `"60x18"` with the tab; the package says what weight each holds, so ask, and use two or more.
- **A French cleat** for heavy things, shelves and tool racks, and for anything that should lift off and go back. `french_cleat(length, "part")` is the half joined to the part's back, bevel down and in; `french_cleat(length, "wall")` is its own part, screwed to the wall with `screws` countersunk wall screws, bevel up and in. Both come as they hang: wall at y=0, +y away from it, z up. Add a spacer the cleat's depth at the part's bottom so it hangs plumb. Print the wall half on its back, `Rot(90, 0, 0) * french_cleat(length, "wall")` returned as the part with nothing joined after the turn, so its screws stay in their holes, and a part with its cleat face down; the 45 degree bevel needs no support.

A tab with a hole for a wall screw is `wall_screw_hole(at, "#8", depth)`, countersunk for a flat head, the wood screw's version of `fasten(kind="countersink")`, which stays for metric screws into the part.

### Features that flex

Everything above stiffens. A clip or a snap arm works by bending instead, and bending is the load layer welds carry worst, so flexure gets one veto and a few numbers.

- **Flex lies in the layer plane, never across it.** A snap arm built standing up bends around a layer weld and peels on the first deflection, or the fiftieth, and both are failures. Printed lying down, the same bend stretches continuous strands and the arm is as good as the plastic. This is the anisotropy rule with the load reversed: a static part carries load across welds badly, a flexing one not at all, so orientation is decided by the flexing feature before anything else gets a vote.
- **Size a snap arm from the strain it can take, never by eye.** An arm of length L and root thickness t whose hook catches y deep strains its root by y·t / (0.67·L²). Hold that under about 1% in PLA, 1.5% in ABS or ASA and 2.5% in PETG, and take 60% of those for a catch that opens again and again. Thin the arm to half its thickness at the tip and the constant becomes 1.09, so the same catch costs 40% less strain: taper is the cheapest fix there is. An arm shorter than ten times its thickness is stiffer than the formula says, so keep L at 10t or more. PLA's numbers are small because it is brittle, and a snap that has to open more than a few times belongs in PETG.
- **A snap arm is at least 5mm wide, relieved at the root by half its own thickness.** The root relief is structural, sized with the load and cut before polish like the 3mm inside-corner rule it echoes, because the root is where every snap arm breaks.
- **The hook's back face decides whether it lets go.** Lead in at 30 to 45 degrees. A 90 degree back face is a permanent catch that only a tool releases; a back face at the same angle as the lead pulls apart with the same force it went on with. Say which one the part is, because a battery door and a case that is never opened want opposite answers.
- **A clip deflects during assembly and never while engaged.** Plastic creeps: an arm parked under bend is an arm slowly letting go. Give the engaged position 0.5mm of clearance so holding on costs the arm nothing.
- **A lid that snaps on all round is an annular snap.** The bead around its rim may stand proud of the bore by the strain limit times the diameter, 0.9mm on a 60mm PETG lid that opens often, with the same lead and back face rules as a hook. A ring that does not split stiffens fast, so slot the lid's skirt into fingers when the bead has to be any deeper.
- **A living hinge lasts as long as its material lets it.** Measured on printed hinges folded 180 degrees, PLA failed at about 160 flexes and PETG at about 860, where PP passed a million and TPU two million without damage. So in PLA or PETG a living hinge is a proof of concept, and one that has to live is a pin hinge. In PP it is a real part, and `living_hinge` makes it: printed flat so the strands run across the fold, two or three layers thick, 0.4 to 0.6mm. Name the material with `set_printer` before designing one, because the material decides whether it is a hinge at all, and the checks warn about a living hinge in anything but PP.

### Hinges

Anything that swings gets its hinge from `add_hinge(fixed, moving, axis, length, diameter, knuckles, kind, through)`, never from knuckles drawn by hand. It takes the person's two bodies as they print and returns both with their knuckles: a box and its lid, a door and its frame, the two halves of a case, a stand's two panels. A hand-drawn hinge fails in ways that build clean and pass every rule until it turns: a round pin lying down droops into its bore and prints fused, a knuckle hung off a wall prints on air, and a body left inside the other half's swing jams. `add_hinge` grows each knuckle out of its own body with a 45 degree support leaning into that body (or a square drop when the bed is nearer), and cuts each body back from exactly where the other's knuckles pass through `through`, with flat-floored notches that print.

**Pick the kind by what the part is for, and say which in the card.**

- `"in_place"`, the default, when nobody wants to assemble anything. It prints already pinned: each joint between knuckles is a 45 degree cone in a socket 0.3mm larger, which prints on itself with nothing in the air. Return both bodies through `print_in_place`. Tell the person to let it cool before the first turn, and that the first turn takes a firm twist to break it free.
- `"pin"`, when the hinge has to outlast the part. A teardrop bore runs the length of the axis for a rod, `rod=1.75` for filament plus 0.3 of slack. Print the bodies together or apart, then push the rod through. Filament costs nothing but turns brittle over the years, so for a product name a steel rod or a nail and pass its diameter.
- `"snap"`, when the halves must come apart. The fixed body carries a pin and the moving body's knuckles are open barrels that clip down over it. Their mouths face up, because a barrel flexes at the point opposite its mouth and the bottom of a barrel lying on its side bends along its layers; any other way round, it splits. Nothing published fixes how much narrower the mouth is than the pin, so `opening` starts at 85% of it and is the one to step with `fit_steps`.
- `living_hinge(first, second, axis, length)` when there is no pin at all, only a strip thin enough to fold, and only in PP (see the flex rules above). It is one part, returned last, and the checks warn about it in any other material.

**The axis lies flat as the part prints.** A hinge standing upright stacks its knuckles, and every knuckle above the first starts its first layer on 0.3mm of air over the one below, so `add_hinge` refuses it. Print the part so the axis lies on its side: a cabinet door hinged on its long edge prints lying down, the same hinge as any flat one.

**Put the axis where both bodies can reach it, and keep each knuckle inside its own wall.** A knuckle that ends a few tenths short of a wall's face leaves a sliver, and one that pokes through to the inside of a box leaves a strip in the corner, so each knuckle sits within its wall's thickness or wholly behind it. The two shapes that come up most:

- **A box with a hinged lid.** The axis runs behind the back wall, its knuckle inside the wall's thickness, and the lid prints standing behind the box, hanging from the axis to the bed. It swings up and over through 270 degrees and lands on the rim, so the axis sits above the rim by as much as the lid hangs out from it plus its thickness. `examples/hinges/hinged_box` is a 1 inch box built this way.
- **A clamshell.** Two halves printed open side up, side by side, with the axis on the rim between them, so they fold rim onto rim at 180 degrees. The halves stand apart by the knuckle radius less the wall, and a little more.

**`through` is the swing, and it shapes the notches.** It is in degrees from the pose the part prints in, positive lifting the moving body off the bed, `(0, 180)` by default for anything that folds flat and `(0, 270)` for the hanging lid. Each body is cut back from wherever the other's knuckles pass, so declare what the design needs: a wider range notches more, and a narrower one than the part really swings leaves material to jam on.

**Read which way a published clearance is measured.** `print_in_place` and `add_hinge` hold 0.3mm face to face across every gap, because both surfaces print at once and the gap has to survive the slicer. Published hinge clearances mix per side with on the diameter, which is why they run from 0.2 to 0.6mm, so convert before using one. If the knuckles of a hinge fuse at the bed and nowhere else, that is elephant's foot, and its answer is the slicer's compensation setting, not a wider gap.

**A hinge's swing is checked where it is shown.** `add_hinge` keeps its own knuckles clear, but the rest of the two bodies can still meet mid-swing, a lid's corner against a side wall. Shown with its mate in an assembly, `hinge()` sweeps the moving part through the range the design claims and names the angle where it jams. A stop is where that sweep jams, and a detent is a stop the design wants; neither has a published size for printed parts, so a click is a bump sized with `fit_steps` like any other fit nobody can look up.

### Grip textures

**A grip texture is a mesh, added last.** `knurl(diameter, height, pattern="diamond")` is a knurled cylinder standing on z=0, solid through, and `grip_pattern(width, length, pattern="ribs")` is raised ribs or hex bumps on a patch centred at the origin, reaching just below z=0 so they fuse into the face. Both return a `Mesh`, because a texture drawn as a solid is thousands of facets that take seconds to fuse and the check pass over an hour to read, where the mesh fuses in milliseconds. So finish the solid first, polish pass included, then convert and add: `Mesh(body) + Pos(0, 0, skirt) * knurl(30, 18)`, or `Mesh(handle) + Pos(0, 0, top) * grip_pattern(60, 20, pattern="hex")`. After that the part is a mesh part: still cut with `-` and placed with `Pos`, but with no edges left to chamfer. A knurl is solid through, so a shaft bore inside it is cut after the knurl goes on, or the knurl fills it again.

**Size the knurl to sit inside the body it grips.** Make the body's grip section a hair narrower than the knurl's valleys (`diameter - 2 * depth`) or leave it out, so the knurl is the surface and not buried in it. Both helpers refuse a pitch under four nozzle widths, 1.6mm on a 0.4 nozzle, because finer ridges print as a smooth wall; 2 to 3mm reads as a grip in the hand. A knurl prints best standing up: on its side, the downward flanks are overhangs and the mesh overhang rule will say so. Expose `pattern`, `pitch` and `depth` as parameters, and a draft build skips the texture without being told, the way `draft` skips the polish pass.

## Aesthetics

Function is not the whole job. A part gets looked at every day it hangs on the wall, and among the shapes that all work, pick the one worth looking at. The priority is fixed: a measured fit is never rounded for looks and structure is never thinned for elegance. But most dimensions on a part are neither fit nor structure, they are choices, and a choice made with intent is what separates a designed object from an extruded one.

- **Free dimensions get deliberate proportions.** When nothing constrains a ratio, pick one and mean it, rather than letting a dimension land wherever the arithmetic left it. Near-equal reads as a mistake: make two dimensions equal or make them clearly different.
- **Visual weight follows load.** Material where the stress is and air where it is not makes a part look strong in the same places it is strong. A uniform slab reads as unconsidered; a gusseted, relieved shape explains itself.
- **Symmetry is the default.** An asymmetric feature is earned by function, a cable exit, a handed mount, and once earned it is committed to rather than half-hidden.
- **Features align.** Holes share a centerline, faces land on shared planes, repeated features sit on an even rhythm. An edge that almost lines up with another is worse than either placement.
- **Restraint is the ornament.** The faceted language, one chamfer size, every facet at 45 degrees, is already the decoration. Nothing decorative gets added that printability has to pay for, and nothing arbitrary breaks the system.

Beyond these, proportion is taste, and taste is a slider: expose the parameter and let the user's eye decide in the viewer rather than defending a number in chat.

## Polish pass

The polish pass runs last, after structure is finished.

1. **Chamfers are the default on exposed edges**, 1mm, never below 0.8mm. A consistent faceted look that prints reliably beats a fillet default. The one sanctioned round-edge treatment is `crown`, for the top rim of a closed perimeter wall, and it is **asked for, never assumed**: reach for it when the user wants a rounded rim, or when a mating part genuinely requires one, and chamfer the rim like any other edge otherwise. It exists because filleting a variable-height roofline directly dies in OCCT's corner capping, not because rims want beads.
2. **No chamfers lying in the back face or the bottom face.** The back sits against the
   wall and the bottom is the bed-contact face. Chamfering an edge that lies in either
   buys nothing, and where a bottom chamfer meets another one it makes sliver facets and
   notch points that are very hard to print.
   **An edge that merely ends there is fine**, and this is the distinction to get right,
   because reading the rule as "nothing touching the bed" throws away the vertical corner
   chamfers, which are the most-handled edges on the part. A vertical corner's chamfer
   stands square to the plate and the first layer keeps its full width. A *sloped* edge
   arriving at the plate is the case that is not fine: its chamfer lands tilted and lays
   a knife edge into the first layer. That is exactly what `bed_bevel` measures, and it
   tells a corbel from a chamfer by reach, since a chamfer's reach is its size.
3. **Never touch fit-critical mating geometry**: channels, dovetails, sockets, anything
   that has to slide onto something else. Lead-in chamfers at a mating mouth sound
   helpful and are not. They make tiny compound facets that print badly on someone
   else's machine.
4. **Never polish a concave edge.** A cosmetic chamfer on an inside corner adds a thin
   wedge instead of taking a corner off: it prints as a feather edge and collects stress
   where the part is already weakest. A concave junction that needs relieving gets a
   deliberate 3mm structural chamfer, sized for the load, before the polish pass runs.
   `is_convex` and `concave_edges` are in the vocabulary a part file gets, because this
   is the one polish mistake that is invisible in code: the selector reads as an
   ordinary exposed-edge query and the part builds, exports and prints without
   complaint. It shipped in this library once.
5. **Select chamfer edges by filtering, never blanket-chamfer.** Mating edges, back-face
   edges, bottom-face edges and concave edges all have to be excluded.
   **Filter for what must not be touched, then let the kernel refuse the rest.** A
   chamfer call is all or nothing, so one edge that cannot land takes the whole pass
   down, and the tempting response is to keep narrowing the set by hand until it builds.
   That is how a part ends up with three chamfered edges out of ninety. Narrow the set
   for reasons you can name, then chamfer greedily: try the set, and where it fails,
   bisect and keep the halves that build. Refuse any batch that makes a face smaller
   than the corner triangle three chamfers leave, about `0.866 * size ** 2`, since
   anything smaller is chamfers colliding. Chamfer the original solid with the whole
   accepted set each time, never the result of the last attempt: an edge belongs to the
   shape it was selected from, and applying batches in sequence quietly re-chamfers the
   first body and returns it.
6. **Text goes on with `add_text`, never with `Text` directly.** A part that has words on it (a name tag, a bin label, a filament swatch, a part number) takes the words as a parameter, `text="PLA Silk"`, so the person changes them by typing in the panel. `add_text(body, text, face, style=..., font=...)` draws only with the fonts nurb ships, because build123d's `Text` quietly falls back to a system font and the part then builds differently on another machine. It fits the text to the face unless you pass `size`, handles a stray piece like the dot on an "i" itself, and keeps raised and flush letters as their own body, which the viewer shows in a second color and the 3MF puts on a second filament. Call it last, after the polish pass: a move, or a cut into the letters, after it and the letters lose their color. Labelling pieces and then joining them, like the steps of a fit test, keeps the letters. Raised is the default and the right choice for small text, since a thin recess closes up; flush is for two-color prints where the face must stay flat; engraved is for one color. Cut-through text uses `font="Stencil"`, or the middles of O and A fall out. For letters in a color of their own, pass `color=text_color` and declare `text_color: FilamentColor = "#ffffff"`. Offer the style and font as choices on the part: `style: Literal["raised", "engraved", "flush"] = "raised"`. Keep all three styles in that choice even when the text sits on the face that prints against the bed: dropping one hides it from the person, who then never learns it exists. Raised text on the bed face fails the `text` check, which tells them to pick another style or ask for the part to be turned over; when they ask, turn it so the text faces up for raised and keep the face-down print for the other two. Text 0.6mm proud is three 0.2mm layers, which is where a one-filament printer pauses for the color swap. A logo or a drawing goes on the same way: `add_artwork(body, "logo")` takes the same face, size, depth, style, rotation and color, and the same `text` check warns when its thinnest lines are too thin at that size. It reads artwork kept with the project by name, which `get_project` lists: an SVG attached in the chat is kept already and the turn names it; for a PNG or JPG of a logo or a drawing, call `import_artwork` with its name from `find_photos`, and look at the traced outline it returns. For a part that is the drawing's own shape, a cookie cutter, a stamp or a keychain, `artwork("cat", size=80)` is the outline as faces, `size` mm on its longer side, to extrude, offset or cut like any sketch. Make the size a parameter, so the person sets it in the panel.
7. **Color goes on with `add_color`, one region at a time.** A multi-color printer puts a filament on a body, never on a face, so a region in its own color is a solid: an inlay cut level into a face (a screen, a dial), or a feature that stands on the part (knobs, trim). `add_color(part, screen_color, screen)` cuts `screen` out of the part where they overlap, adds it where it stands outside, and keeps it as its own body, which the viewer shows in that color and the 3MF puts on its own filament; `add_color(part, body_color)` with no region colors everything no region claims. Declare each adjustable color as `screen_color: FilamentColor = "#1a1a1a"` so the panel shows it as swatches, and regions in the same color share one filament. Call it after the polish pass and before `add_text`, in one chain at the end of the part. An assembly shows every part it places in that part's own colors, so color the parts, not the assembly. Choose regions a person would name, and make an inlay at least 0.6mm deep, three layers, or the color shows through thin. Every extra color costs purge and time on the printer, so suggest the fewest that make the design read: two or three, and four only when the person asks. When asked to suggest colors, use what the part looks like (a retro TV reads as a cream body, dark screen, warm knobs) and name the filaments the scheme needs.
8. **What the part holds is shown with `show_with`, never modelled into it.** A phone on a stand, a tool in its holder, a bottle in a cage: model the object as a plain solid where it sits and return `show_with(part, phone)`. The viewer draws it see-through beside the part, the person can hide it from the View menu, and it is never printed, checked or exported. Never give it a color with `add_color` or fuse it to the part: then it prints, it lands in the 3MF, and the checks judge it as part of the print (a phone that only touches the stand fails as a second piece). It needs no `show_phone` parameter, because hiding it is the View menu's job. Call it last, after `add_text`.
9. **Consistency is the polish.** One chamfer size across a family is what makes it read
   as a designed system rather than a pile of prints.

**Sliver check after every polish pass.** Faces under 1mm² are a polish bug unless
justified. The only ones the doctrine allows outright are the corner triangles where
three 1mm chamfers meet at a convex corner, about 0.87mm². Anything else is usually
chamfers colliding near a mating mouth, or a chamfered concave edge. A part declares the
count it has earned on its card, so a new one is a regression and a known one is silent.

## Kernel rules

Specific to OCCT, and measured on real parts rather than reasoned about.

- **Two chamfered convex edges need more than `2 * chamfer_size` of face between them.**
  Closer and OCCT raises `BRep_API: command not done`, which build123d surfaces as
  "Failed creating a chamfer, try a smaller length value(s)". At 1mm the shelf fails
  with 1.66mm between the edges and builds with 2.16mm; at 0.5mm it builds with 1.16mm.
  The threshold tracks the chamfer exactly. This is the single most common way a part
  stops building, so `chamfer` says this much at the point of failure rather than
  leaving the kernel's advice to stand: taking "try a smaller length" at its word is how
  a part ends up with a 0.4mm chamfer that lands and then prints as a defect.
- **One chamfered edge needs more than `chamfer_size` of face**, which is the same rule
  with one chamfer instead of two and is easy to miss because it looks like plenty of
  room. It bites wherever a polished edge sits beside something that is never polished:
  a concave junction, a structural chamfer's toe, a pocket wall. Measured on three
  different parts, all at the same threshold: 1.08mm builds and 1.00mm fails at a 1mm
  chamfer.
- **A batch chamfer failure is not a bad edge.** Every edge in a failing set chamfers
  fine on its own, so testing them one at a time reports that nothing is wrong. Bisect
  the set pairwise instead. "Try a smaller length" would never have found the rule above.
- **`polish` already did that bisecting, and the build says what it dropped.** `stats.polish` is the count asked for and the count that landed, and the inspect report lists the midpoint of every edge left sharp, longest first. Read those before bisecting anything by hand: the sharp edges are the ones short of room, and the rule above says how much room they need.
- **The second way a chamfer dies, where bisecting does not help**, is an edge whose end
  lands on a vertex with four faces around it and only three edges between them. Two of
  those faces touch at a point without sharing an edge, and OCCT has no cap for that
  corner. The edge fails on its own, on a clean body, at every length down to 0.05mm, so
  nothing about the failure looks like a clearance problem. The fix is to chamfer in two
  passes so that the first one gives those two faces a real edge to meet along, then
  reselect from the result. Found on the parts bin, where the front drop and the side
  taper land at the same height by design.
- **The third way a chamfer dies is the kernel itself dying.** A polish on a body assembled from several unions can take OCCT down with a segmentation fault instead of an error (issue #247, inside `Geom2dAdaptor_Curve::D0`), and no Python code can catch that. The build runs in its own worker process, so the engine survives it and the run comes back saying the engine stopped, but the fix is in the part: polish the simple solids before uniting them, or take those edges out of the set. The tell is a `--draft` build that succeeds while the full build dies.
- **Prefer `new_edges` over geometric selectors.** Each chamfer changes topology, so a
  selector resolved against pristine geometry drifts once an earlier chamfer runs.
  `new_edges(before, combined=after)` returns exactly the edges an operation created. It
  is the algebra-mode equivalent of a builder's `Select.LAST`, and algebra mode is what a
  part file uses, so `part.edges() - last` is not available. It is what makes a part
  survive flexing its counts.
- **A loft through three or more sections wanders unless `ruled=True`.** With two sections the flag changes nothing, measured to the same volume, so a plain taper is fine either way. At three, the smooth default fits one spline through all of them and the wall between sections is nowhere the numbers say: lofting a 20mm square through a 10mm waist, the wall halfway there reads 12.5mm across where the straight line says 15. Every wall thickness and overhang worked out from the section dimensions drifts by that much, silently, between the stations. `ruled=True` puts the wall exactly on the straight line between sections, which is why the gridfinity shelf builds as one five-section ruled loft. Mismatched sections are not the hazard they look like: a square lofts to a hexagon or to its own 45 degree twin without complaint, so there is no vertex-matching rule, only the spline one.
- **A ruled loft between polygons polishes like a prism; a smooth loft to a curve does not.** The rim where a square meets a circle refuses a 1mm chamfer and accepts 0.5, and taking the kernel's "smaller length" advice there walks straight under the 0.8mm floor. When a lofted part is going to be polished, prefer ruled polygonal sections; a rim that has to be round anyway is `crown`'s case, not a shrinking chamfer's.
- **Loft does not police its sections.** Two sections landing nearly in one plane, the shape a `Pos` typo makes, return a fraction-of-a-mm3 sliver solid instead of raising. It builds, exports and passes the one-solid check, so the bounding box and the render are what catch it. A loft whose result looks wrong by eye is wrong at a section, not at the surface.
- **A subtraction that misses is a legal no-op.** Cut a solid that sits entirely outside the body, the way a hand-spaced pattern of holes does once its spacing walks it off the face (a vent is `grille`'s job, which lays out whole cells inside the region every build), and OCCT returns the untouched body without complaint. The build is green, the code ran, and nothing was removed, so a cut is never confirmed by the fact that it built. Confirm the material left: the volume dropped by roughly what the cutter should have taken, the openings show in the build's inspect, or a section render shows them. A pattern of cuts also fails partly, some landing and some missing, which averages into a volume that looks plausible, so count the openings rather than trusting the total.
- **Two faces on one surface fuse into a face the mesher cannot close.** A thread whose runout cone has the same apex and slope as the shaft's tip cone, or two cylinders on one axis at one radius, unite into a single face with a slit through it. The solid is valid and every B-rep rule passes, but the STL and 3MF carry edges shared by three triangles, and the slicer's repair prints them as stray bits. The `mesh` rule catches it. The fix is to make the surfaces differ, a different slope or a radius 0.1mm off, never to retry the boolean.
- **A Fusion workaround is sometimes a real constraint wearing a disguise.** The gusset
  drop that existed only to escape `ASM_BL_NO_MATE` turned out to be the same "a chamfer
  needs room to land" constraint at a different number. Deleting it would have been
  wrong; restating it as a rule was right.

## Starting from a mesh

A mesh attached in chat is kept with the project under `meshes/`, and `get_project` lists what is kept. There are four ways to use one, and the request picks between them, not the file. When the part is made for the thing in the file, a holder, a mount, a case or a clamp around something the person owns, the file is the object and never the part: the turn names it as an object too, so read it with `scanned("name")` and build around it (see Designing around a scanned object). When the person wants a downloaded part changed as it is (cut a pocket, graft one part into another, trim a flange, scale it), open it with `load_mesh("meshes/holster.stl")`: it stays triangles, combines with `+`, `-` and `&` against another mesh or any solid, and moves with `Pos(...) * mesh` and `Rot(...) * mesh`. It has no size limit and rebuilds in well under a second at a hundred thousand triangles. When the file is small and flat-faced and the part needs chamfers or face selectors, `import_stl` makes it a real solid and refuses with the reason when it cannot. When its own sizes should be parameters, measure it and model it; nothing recovers a parameter from triangles.

A mesh part is a part like any other: keyword defaults are its parameters, and they are where things sit and how big the cuts are (`pocket_width`, `holster_x`, `sink`), never the mesh's own dimensions. A mesh keeps the coordinates its file was drawn in, so read where it sits before placing anything against it: the attachment text gives its span on each axis, and the inspect report of a build gives the result's. A solid starts a mesh expression as `Mesh(Box(...))`, because build123d's operators raise on a mesh to their right.

Two meshes joined must overlap: sink one into the other by a millimetre or two. Meshes that meet only along an edge or at a point, or sit a hair apart, come out as two pieces, and the build says so. Cut with boxes and cylinders sized from the spans, and check the picture after each cut, because a box placed from a guessed coordinate removes the wrong thing silently. A mesh has no edges to chamfer or faces to select, so polish does not apply, and its check pass covers being one closed piece that fits and its overhangs only. It exports as STL or 3MF, not STEP, and it cannot go in an assembly, which places solids; join meshes inside one part instead. A 3MF holding several objects opens one at a time, with `load_mesh(path, object=1)` by number or by name.

## Shared files

When parts are meant to match, the geometry they must agree on lives in one shared file, imported by every part that uses it: a wall, a chamfer size, a mounting profile, the label recess. `write_shared_source` with the name `system` makes `system.py`, and a part reads it with `from system import WALL`. Changing it moves the whole family: the first part that imports it builds at once and the rest rebuild in the background, so one edit is how a set of bins gets thicker walls together.

The person tunes a shared file from the project panel, so write it for them. Every UPPER_CASE name bound once at the top of the file to a plain number (`CLEARANCE = 0.2  # slide fit, depth`) shows there as a slider, captioned by its comment; give each one a comment in plain words. A number that is the file's own business, a boolean overshoot or a tolerance, starts with an underscore (`_EPS = 1e-4`) and stays out of the panel. A name derived from others (`CHANNEL_WIDTH = POCKET_WIDTH + 2 * SIDE_CLEARANCE`) is not a slider either, because moving it would only fight the numbers it comes from.

A system is extracted, never scaffolded. Build the first two or three parts plainly, then lift what they genuinely say twice. You do not have to hunt for it: a build in a project with siblings comes back with `repeats` when this part says what another already says, naming the parts and the lines. Two parts that happen to share a number are not yet a system; two parts that would both have to change when the number changes are. The test of a real extraction is what does not use it: a part that genuinely differs keeps its own geometry, and a helper with a flag for each exception is the wrong abstraction wearing the right name.

## Cards

A part file carries geometry, not rationale. Every part worth keeping has a card next to
it, same basename. **Read the card before editing the part, and update it when done.**

Four sections, and one of them does work nothing else does:

- `## What it is`
- `## Design notes`, why the key dimensions are what they are
- `## Don't`, **required**, what was tried and rejected. Geometry records what is; only
  this records what is deliberately absent. Without it an agent helpfully re-adds the
  lead-in chamfer that was retired on purpose.
- `## Changelog`, dated

Plus two machine-facing pieces:

- The **AUTO block**, regenerated on every build. Never hand-edit it. It is a cache, not
  a source of truth, and it holds no timestamp so regenerating it on unchanged geometry
  produces no diff.
- The **accepted baselines**, a TOML fence carrying what this part has already justified: its sliver count, its real minimum wall, its printer settings. The number goes next to the sentence that earns it, because a count on its own is a magic number. Machine facts stay out of it: a bed size belongs to the machine, so it lives in `printer.toml` at the project root, which names a shipped profile (`profile = "bambu_a1_mini"`) and can override any check setting machine-wide. A printer is really a fact about the workshop, not the project, so `~/.config/nurb/config.toml` takes the same schema and covers every project on the machine; `printer.toml` overrides it where they disagree. `min_wall` follows the project's nozzle unless one of them sets it: 2.5 nozzle widths, so 1.0mm on a 0.4, 0.5mm on a 0.2 and 1.5mm on a 0.6. A detail too fine for a 0.4 is fine on a 0.2 project, and a 0.6 project flags walls a 0.4 would have printed.

```toml
[part]
min_wall = 1.0
forward = [-1, 0, 0]

[accepted]
sliver = 6
```

### Variants

A version of a part that is the same function at different numbers is a variant, not a new part: a 0.4 and a 0.6 nozzle version, PETG and ASA versions, three sizes of a stand. Save it with `save_variant`, and read the part's variants with `list_variants`. The person picks a variant beside the sliders, saves their own there, and can put a part on the print plate at several of them at once, each with its own count (`set_plate` takes a `variant` per row). A copy of the part per version drifts apart the first time one of them is fixed.

A variant holds every slider value, so changing the part's defaults later leaves each variant as it was saved. A parameter added later reads its default in every variant; one removed is dropped from them. When a fix belongs in every version, change the geometry in the source, not the numbers in each variant.

The test is whether it is the same geometry. A wider cradle on the same J is a variant. A different mechanism is a part, however similar the slab looks.

## Measurements

The bottleneck on a one-off is not geometry, it is dimensions. A wrong number produces a
perfect model of the wrong object, and nothing downstream can catch it.

**Ask for a measurement. Never improvise one.** A guessed clearance that happens to
build is worse than a failure, because it prints. Record what you are told in
`measurements.toml` at the project root, with how it was obtained, and read it with
`measured()`:

```toml
[shelf_depth]
value = 340
unit = "mm"
how = "tape measure, freezer middle shelf, 2026-07-20"
```

```python
from nurb import measured

depth = measured("shelf_depth")
```

An unknown name raises, naming what is on file. That failure is the point: it is the
moment to ask rather than to pick something plausible.

**Ask with `ask_measurement`, before you plan.** It puts a card on the person's screen with a number field, so they can answer at the bench with the calipers in one hand. Work out every size only they can give you, ask for all of them in one go, and end your turn there; the answers come back together as their next message. Three is usually the most a part needs, because the rest has a published size or is yours to choose. Say in `measure` where each jaw of the calipers goes, since "the width" of most things can be read two ways. Give an honest `guess_mm`: whoever does not know gets that number, recorded as provisional. A question that is not a size ("round or square?") is an ordinary sentence in the chat, and goes before the cards when the answer changes what to measure.

**A published number is a measurement, not a guess.** When the part mates with a manufactured product or a published standard, a VESA mount, a gridfinity bin, a camera thread, the number already exists in a datasheet, and making somebody caliper a hole pattern a standards body fixed is friction wearing rigor's clothes. Research it, record it like any other measurement with `how` naming the source ("VESA MIS-D 100, manufacturer product page"), and ask only for what nobody published, like the opening the finished thing has to fit. Two limits keep this honest: the user's actual object outranks the spec when the two disagree, because clones drift, and a number inferred from a product photo or a listing's marketing copy was never published at all, so it is a guess and gets marked like one.

**A photo is a shape, never a dimension.** It can identify the standard, that the siding is dutch lap, that the rail is 2020 extrusion, and the published profile carries the numbers from there. Pixels carry no millimetres, so a dimension read off a photo is a guess and gets marked like one.

**A scan is reference geometry, not metrology.** Its error changes with the scanner, the surface and the technique: a dedicated scanner holds a few tenths, a phone a millimetre or so. Design around a scan with the clearances below, and never read a press fit or a snap off one: ask for that size with calipers.

**A size measured with the phone's camera is good to about 2 mm.** The nurb app on a LiDAR iPhone can answer a size card from one photo, and that answer arrives saying so and is recorded as provisional. Use it as it is for the outside of a holder, a box or a cover, where a couple of millimetres of clearance absorbs it. For a press fit, a snap or anything that must not wobble, ask for that one size with calipers.

**A fit against a real object is a guess until it is printed.** The object's number can be exact, a published spec or a caliper reading, and the fit is still not: a printer lays a bore a few tenths under its modelled size, by an amount that depends on the machine, the material and the speed. So the clearance a fit is modelled with is its own measurement, read through `measured()`, recorded `provisional = true` with `how` naming where it started ("snug, fit table, not printed yet"), never folded into the object's number.

**Never make a fit test unless the person asks for one, and never bring one up.** The app offers a fit test itself, as a button above the download, when a sliced print runs past an hour and the part has a fit nobody has printed: a provisional measurement, or a scanned object it is shaped around. So do not build one, suggest one, or list one under Needs you. When the person asks (the button writes "Make a fit test for this part before I print it" into the chat), make a second part in the same project named after the first with `_fit_test` on the end (`phone_stand_fit_test`), carrying only the mating surface, a thin ring or strip, a fraction of the part's filament. It reads the same measurements through `measured()`, which is how the app links the two, and the fit test asks the person Did it fit, with It fits, Too loose and Too tight, or Which one fit when it steps a clearance (below). One fit test covers every untested fit it can reach, so put a puck ring and a pocket corner on one plate rather than testing one fit at a time. After the person prints it and says it fits, the app clears the provisional flag on the measurements that went into it. For a loose or tight fit, correct the measurement, rebuild the fit test, and ask again.

**Step a clearance instead of guessing it twice.** When the fit test covers a provisional clearance, print the mating feature once for each value of `fit_steps("slot_fit")`, side by side on one strip so they print as one piece, and label each one with its value: `add_text(tab, f"{c:g}")`. It returns five values 0.1 apart around the measured start, never under 0.1, and records them on the build, so the app asks Which one fit? with exactly those numbers, writes the chosen one as the measurement and clears the provisional flag, so do not ask in the chat which step fit and do not record it yourself. One fit test steps one measurement; read the object's own sizes with `measured()` as usual. Keep the single test for a fit that is not a gap you can widen, like a snap's catch. If every step was too loose or too tight, move the start past the end that missed and rebuild.

**A clearance printed before is a better start than the table.** When `read_measurements` shows `printed_before` on a provisional clearance, a stepped fit test on the same printer, material and nozzle turned that same table value into another number. Start from that number, keep it provisional, and say where it came from in `how`. The person's measurement panel offers the same swap.

**Cut the fit test from the part, never redraw it.** `cut_from("phone_stand", region)` builds the part as saved and returns only what lies inside `region`, a box placed over the mating surface: `return cut_from("phone_stand", Pos(0, 20, 4) * Box(70, 12, 8))`. Join a handle or a label to it if it needs one. The test is then the part's own surface, it rebuilds when the part changes, it reads the part's measurements without naming them, and its download is only the piece. When the piece leaves out some of the part's untested fits, name the ones it does test with `measured("name")` in the test's own file, so It fits clears only those. Only a part named `<part>_fit_test` may call it, in its own file. Never copy the part's shape code into the test, and never import, exec or run the part's file from another part: a redrawn surface drifts from the real one, and running a part's file by hand leaks its modules into other projects' builds. `use()` is for assemblies, and a fit test is not one.

**When there is nobody to ask**, write the guess down and mark it `provisional = true`.
The danger was never the guess, it is that a guess and a measurement look identical six
months later. `how` is still required, because "eyeballed against a broom" tells the
next person how far to trust it, and every build lists the provisional values it read
until somebody picks up a caliper.

A measured value pays for itself across a family. Notch measured one bracket pitch and
amortized it over sixteen parts.

## Designing around a scanned object

When the person brings in a scan, of a drill, a nailer, a bike handlebar, a game controller, the part is made for that thing: a holder, a wall mount, a cover, a clamp. The scan arrives with the turn as a picture and a size, already kept with the project under a name (get_project lists `objects`), in mm, sitting on the bed. It is never the part and never a solid to edit. A part reads it and builds around it:

```python
from nurb import *

@part
def drill_mount(depth=40.0, wall=4.0, fit: Literal["snug", "normal", "loose"] = "normal"):
    drill = Pos(0, 0, wall) * scanned("drill")
    pocket = extrude(drill.outline(along="-Z", fit=fit), amount=depth)
    block = Box(drill.size.X + 2 * wall + 4, drill.size.Y + 2 * wall + 4, depth + wall, align=(Align.CENTER, Align.CENTER, Align.MIN))
    return show_with(block - pocket, drill)
```

**Four reads, and nothing else.** `scanned("name")` is the object; move it like a shape, `Pos(...) * Rot(...) * scanned("drill")`, so it sits where the part holds it. `.outline(along, fit)` is what it covers seen the way it goes in, grown by the fit, as a face at its leading end facing back, so `extrude(outline, amount=...)` is a pocket for a holder, a stand or a drawer insert. `.envelope(along, fit, step)` is the space it takes going in, built in layers, for a cover, a case or a sleeve to subtract; each layer holds everything that passes through it, so the object slides in along `along` without catching. `.fit(near=point)` says whether one spot is flat or round, with its diameter, axis and whether it is a hole, for a clamp around a handlebar or a bracket against a face; build from `.plane`, `.axis` and `.diameter`. `.size` and `.bounding_box()` give the overall numbers.

**`along` is the way the object moves to go in.** "-Z" drops it in from above, which is a desk holder. A wall mount is the object turned so its back faces the wall and dropped in from above, or slid in sideways along "-X"; decide which with the person before modelling, because it decides the whole shape. When it is unclear which side goes against the wall, ask them to tap that side of the object and turn the scan so that side faces where the wall is.

**The fit is a word the person can change.** Declare it as `fit: Literal["snug", "normal", "loose"] = "normal"` and pass it to `outline` and `envelope`, so the viewer shows it as a picker. Snug, normal and loose are 0.3, 0.6 and 1.0 mm, set for a scan's error; a number of mm works too when the person asks for one. Never invent a parameter called clearance or tolerance for the person to tune: the word is the control.

**Show the object, always.** Return `show_with(part, drill)` with the object exactly where the part holds it. The person sees it see-through beside the part, and the `object` rule reports where the part cuts into it, in mm and where. A cut is a pocket placed wrong or too small; fix the placement before growing the fit.

**A tap names a spot on the object.** "This spot on the object: x, y, z mm" is the person pointing at the scan where the part shows it. Read it with `measure_object` and that part's name before modelling against it, and in the source read the same spot with `.fit(near=(x, y, z))` on the object as the part placed it, so the read stays in the code and rebuilds with it.

**A STEP model from its maker is exact.** An enclosure for a Raspberry Pi, a case for a fan, a mount for a board: the person downloads the maker's STEP file and it comes in as an object like a scan, and get_project marks it `exact`. Everything above works the same, and `.fit(near=...)` and `measure_object` answer from the model's own faces: a mounting hole is its true diameter and axis, with `exact` true and no rms to weigh. Read every hole and standoff that way and place screws and posts from those numbers, never from the outline.

**No fit test unless they ask.** The app offers one for a long print shaped around a scan. When the person asks, make it a thin slice of the part where it meets the object with `cut_from`, so it reads the scan the same way the part does.

## Bigger than the bed

A part longer than the bed, a mount for a nail gun, a shelf rail, a long drawer insert, stays one part and prints in pieces: return it through `split_for_bed`, last, after `show_with`: `return split_for_bed(show_with(mount, nailer))`. After it builds, the runtime cuts it into the fewest pieces that fit the project's printer with a margin, puts holes for short lengths of 1.75mm filament across each cut wherever the wall can hold one, judges each piece as its own print, tints neighbours apart in the viewer, and lays the pieces out apart in a download. Change the printer and the pieces change with it, so never hard-code a bed size or cut by hand. Tell the person how it goes together: a short piece of filament in each pin hole, glue on the faces. A part that already fits is left whole, so a part that might outgrow the bed with a slider can say it from the start. It cannot keep colors or lettering yet and refuses a part with `add_color` or `add_text`, so a part that splits stays one filament.

## Assemblies

Every rule above judges one solid being manufactured. An assembly judges solids being
used together: a door on its mount, a lid over the machine it covers. The failure it
exists for built clean, checked clean, exported watertight and printed beautifully,
then jammed at 45 degrees of its swing, because the collision between two correct
parts existed only in the physical world. No per-solid rule can have an opinion about
motion.

The contract mirrors a part's. An assembly is a function in `parts/` whose keyword
defaults are its parameters; what it returns is placed solids rather than one solid.
`use(name)` builds a sibling part where it was modelled, `hinge(solid, axis, through,
at)` declares a revolute joint and poses it, and `obstacle(solid, name)` adds what the
parts mount into: the machine, the wall, the shelf above. The joint angle is an
ordinary keyword default, so the viewer's slider swings it live, and the slider ends
exactly where the declared range does.

**Showing parts together is an assembly.** A part that redraws its siblings by calling the same shared shape functions is one model of several prints: it fails the one-piece rule, exports as one blob, and the library cannot tell it from a part. Place the siblings with `use(name, **params)`, pass the parameters they share, and add anything that is not printed, like the phone a stand holds, with `obstacle()`.

**The declared range is a claim, and the checks audit it** the way min_wall audits
a wall: each hinge sweeps through it against everything else in the scene, and a
finding is the angle where it jams plus the coordinates of the contact. Declare what
the design needs, never what happens to pass. A door that must stay open by gravity
needs past 90 degrees; declaring (0, 90) because that sweeps clean is writing the test
to match the bug.

**Nothing full width may cross the pivot line.** The mount that carries a hinge has to
reach the pin from somewhere, so some of it always lives above or behind the pin, and
any full-width material on the moving part that reaches past the pivot sweeps straight
into it. The door that jammed at 45 did so against its own top edge, carried past the
pin to support the knuckles; the knuckles got narrow tabs instead, sized to pass
beside the mount, and the panel now starts at the pivot line.

**Obstacles are boxes and prisms, never thin hand-drawn profiles.** Three nearly
collinear points make a razor sliver, and OCCT answers a boolean against a degenerate
solid with chunks of the other operand: measured once as a 152,000mm3 phantom
collision at a pose that was actually clear. The sweep refuses any intersection that
is not a subset of its inputs and names the solid to fix, but the fix is to model the
obstacle as something with honest volume in the first place.

**Tangent is not a jam, and it is not clearance either.** A jam is intersection volume, so two faces that kiss at zero volume never stop the sweep, the closed door resting on its stop included. In plastic a zero-clearance pass is already a bind, so the sweep also measures the distance between the moving part and everything it passes, and holds it to the fits table: 0.3mm is the least a moving pair carries through its whole travel, and 0.5mm is what never binds. A pass that comes closer than 0.3mm somewhere along the travel and opens up again on both sides is a `motion` warning naming the stretch where the gap is lost, the closest pose, the gap measured on the exact faces and the spot: it will rub or catch once printed, so widen the gap there or move what it passes. The whole travel is read, so the warning is the same wherever the slider sits. A pair that is near at every pose is the joint itself and is not judged by the motion (a knuckle on its own hinge line, teeth in mesh), and neither is a stretch that runs into either end of the travel, which is the stop: the door resting on it, or the approach to a jam the sweep already reports.

**The stop the sweep finds can be the detent the design wants.** The door that
motivated all of this rests open at 240 degrees against the back of its own mount,
held there by gravity, and that contact is a feature with a card entry, not a finding
to engineer away. Read a jam before redesigning around it.

**Never trust a swing worked out by hand.** The same hinge was hand-modelled three times and gave three answers, one of them "impossible"; the wrong one ran a convex test against a non-convex profile, which is exactly the kind of quiet modelling error a kernel boolean cannot make. The sweep is the authority.

**The sweep is priced per pose, and the declaration sets the pose count.** Every step is a kernel boolean against the rest of the scene, so a door walking 90 degrees at the default 3-degree step is cheap, while a full-circle rotor at the same step is 120 poses and can hold the check for seconds on real geometry. A clean sweep pays the whole walk, since only a jam stops it early. `through=(0, 360)` at the default step is a fine-grained jam audit, not a formality: a free spinner that only needs a gross clearance check should declare a larger `step`, and a range wider than the design actually claims buys nothing but poses.

One hinge sweeps at a time; the others hold their pose, which is the conservative
reading of a mechanism you can only move one hand at a time. Printability rules stay
off assemblies entirely: each part already answered them alone, and overhang measured
on an assembled scene reports confident nonsense.

## Mechanisms

Gears, racks and print-in-place sets are where a part stops being a shape and starts being a machine, and a machine fails in ways a picture cannot show: teeth that look right and grind, a pin that snaps on the first pull, two bodies that print fused. Each of those has a tool here, so use the tool and never draw the geometry by hand.

**Teeth come from `gear`, `ring_gear` and `rack`, never from a sketch.** Only an involute flank keeps the contact rolling at one ratio, and a trapezoid tooth renders exactly like one. Every gear sits on the bed with its axis on Z and tooth 0 along +X; a ring has a tooth space on +X; a rack runs along +X with its pitch line on Y=0 and its teeth up +Y. Two gears mesh at `center_distance(a, b, module)` apart, and `mesh_angle(driver, driven, turn, toward)` is how far to turn the driven gear so its teeth fall between the driver's at any `turn`. A pinion at the origin turned to `270 - 180 / teeth + turn` meshes a rack placed at `Pos(math.radians(turn) * pitch_radius(teeth, module), -pitch_radius(teeth, module), 0)`.

**Size teeth for a nozzle, not for a textbook.** Module 1.5 is the default, 1.25 the least for anything that carries load, and 0.8 the floor a 0.4mm nozzle can draw at all. A pinion under 12 teeth undercuts and points its tips; go up a tooth before going down a module. `backlash` is the total play between two gears along the pitch circle, 0.2 by default, and both gears of a pair take the same value. Less binds on a printer that lays a flank a tenth fat.

**Herringbone is the default for anything that carries load or prints in place.** A spur gear is loudest and weakest; a helical gear is quieter and stronger but pushes itself along its shaft; a herringbone cancels that thrust, centres itself, and keeps a print-in-place planet from walking out of its ring. Two gears meshing outside each other take opposite `helix` signs, and a gear inside a ring takes the ring's sign. 20 to 30 degrees is the range.

**A planetary set is `planetary(sun, planet, count, module)`, and it refuses what cannot assemble.** The ring has to be sun plus twice the planet, the sun plus the ring has to divide by the planet count, and the planets need room between their tips. When it refuses, it says which counts would work. With the ring held, `ratio` is sun turns per carrier turn and `poses(turn)` gives the placements of the sun, each planet, the carrier and the ring with the sun turned `turn` degrees, already in mesh.

**A gear train is the exception to extraction.** Gears that mesh share a module, and their tooth counts set where every shaft goes, so those numbers are chosen before the first gear exists, the way a published standard is. Put the module, the tooth counts and the shaft spacing in `system.py` from the start, and let every gear part and the housing read them.

**Key a gear that carries torque.** A round bore slips on a round shaft under load. Give the shaft a D-flat or a hex and cut the same shape, plus the snug fit, into the gear. A round bore is for an idler spinning free on its pin, at the moving fit.

**A printed pin is a weld waiting to break.** A pin standing upright is a stack of layer welds, and a pin that takes a shock across its axis snaps at the weld nearest its root on the first hard pull. Make a loaded pin 5mm or more across, print it lying down so the load runs along its strands, or replace it with a length of filament or a steel pin. A coupling that carries a sudden load wants a broad shape, lobes or a hex that seats by gravity, never a thin drive dog.

**`drive(param, through, step)` makes one slider move the whole mechanism.** A hinge moves one solid about one axis; a gear train moves every gear at once, each by its own rule, and the assembly already writes those rules when it poses each gear from the parameter. So the parameter is the joint:

```python
@assembly
def gearbox(turn=0.0):
    drive("turn", through=(0, 120), step=2)
    sun, planets, carrier, ring = planetary(12, 15, count=3).poses(turn)
    return [sun * use("sun"), ring * use("ring"), *[p * use("planet") for p in planets]]
```

The sweep calls the assembly again at every step of `through` and checks every pair whose placement relative to each other changed, so it finds the angle where two teeth clash and names the pair. The slider spans exactly `through`. Return the same solids in the same order at every value. A step bigger than a tooth can jump a clash, so keep it under a third of a tooth on the fastest gear: `360 / teeth / 3` degrees.

**`print_in_place(*bodies, gap=0.3)` is several bodies on purpose.** A gear cartridge, a captive hinge or a chain prints already assembled, and that is a set of bodies the one-piece rule would otherwise refuse. The declaration names the gap, and the check holds every pair to it and puts every body on the bed. The gap is measured square to the surfaces, and a helical flank leans away from the pitch circle, so meshing teeth need three times the gap as `backlash`: 0.9 for the 0.3 default. If a pair still comes up short, the check names it and the distance. Herringbone teeth are what hold a planet captive in its ring, top and bottom, with nothing else. To show the set turning, an assembly places each gear as its own part; the print-in-place part is what prints.

## Print plate

A project has a print plate: its parts, as many of each as the person wants, laid out in rows on their printer's bed. The person sets it up in the app, and you can with `set_plate`; `read_plate` says what is on it now. Name only the parts to change, by part name, and an assembly by its own name: it prints as its pieces. A part can go on more than once at different variants, three sizes of one stand on one plate: each variant is its own row with its own count, named by `part_name` and `variant`, and `remove` takes a variant's row off again.

When pieces sit past the bed's edge, the answer says how many plates splitting would take. That choice is the person's, so ask whether to split onto more plates or print fewer, and change nothing until they say. A part bigger than the bed stays off whatever you do; say so rather than trying to fit it. The person exports the plates or opens them in their slicer from the app, which can pack them tighter than the rows do, so the plate count is the most it will take.

## Print time and files

The print time and filament weight come from the person's slicer, never from your own estimate. `get_project` carries the last one the app or you got for each part's build; when it is missing and the question needs it, `slice_part` gets it, the same slice the app's print time row runs. Use it to answer how long a print takes and to weigh a wall or infill change by what it costs, and say which settings it was sliced with.

When the person asks for the file, `export_part` writes the part as a 3MF or STL and `export_plate` writes the plate, the same files the app's download menu and Export button give, into their Downloads unless they name a folder. Say where each file is and what print settings it carries. When they want something to post, `export_part` with `gif` writes the part turning on a loop, in its colors. Do not export unasked: the app's download is one click away for them.

**Instructions are pages, and `export_document` writes them.** When the person asks for assembly instructions, a parts list or a sheet to print, write them as pages with pictures of the parts: a PDF in their Downloads, or one PNG per page. IKEA-style instructions are a page of every part to gather, each picture labelled with how many, then one page per step: a number, one or two plain sentences, and a picture of the assembly with that step done. A step is a parameter of the assembly: give it `step: int = N`, where N is its step count so the viewer still shows it whole, place only the parts the first `step` steps add, and lift the part the newest step adds clear of where it goes along the way it goes on, so the picture shows the motion. Each page then draws the assembly at `{"step": n}`. Choose the view that shows each step's joint, check every page in the sheet the result returns, and fix a step whose picture does not show what its words say before you hand the file over. Instructions describe the parts as they are: when a step cannot be done with them, tell the person and ask, rather than changing a part to make the instructions work.

## Verification

"It built" is not verification. A build reports the solid count, runs the rules and returns the four views; the rest of this list is yours.

Before presenting a part:

1. **Flex the driving parameters up as well as down**, for example 4 to 6 to 2 to 4, by building with the default changed and then putting it back. Growth is what catches a frozen selector; shrinking alone passes a broken part.
2. **Check fit-critical faces by coordinate** after any polish or resize. The build's inspect
   lists them, with each finding resolved to the face it fired on. Which faces are
   fit-critical is still yours to know, which is why this is not something a build
   can run for you.
3. **Confirm the solid count**, which is almost always one.
4. **Read the findings.** Zero findings is the bar, and a finding fired at a part that
   prints fine is a bug in the rule, not something to accept quietly.
5. **Predict a baseline before you look at it.** Working out what the sliver count
   should be from the polish exclusions turns the number into a test of the rule instead
   of something to write down.
6. **Look at it.** Every passing build returns the part from four angles, and `look` returns them again; the build's inspect resolves each finding to the face it fired on, in coordinates. A part can pass every numeric check and still be visibly wrong.
