# nurb design doctrine

Served by the `read_guide` tool. This file is the core every part needs, and the how-to for each feature lives in its own topic under `topics/`, which `read_guide(topic=...)` returns. Together they are the single source; harness files point at them rather than repeating them.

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

**Let the outer sizes be the parameters when they can be.** A float named as a size (`width`, `depth`, `height`, `length`, `thickness`, `diameter`) whose value is the part's whole extent along an axis gets a handle on that edge of the part in the viewer, so the person can drag or type the size where they see it. `width=80.0` for an 80 mm wide box earns one; `inner_width=76.0` with two walls added does not. Measure the outside when the person thinks of the part by its outside.

`draft` is optional and injected by the runtime, never passed by a caller. When it is
true, skip the polish pass. It is worth about 20% on a real part, not the 18x a cube
suggests.

**A parameter with named options is a choice.** Annotate it with `Literal` and the viewer shows a picker instead of a locked value: `style: Literal["raised", "engraved", "flush"] = "raised"`. A font is `font: Font = "Standard"`, a picker over every font nurb ships and every one installed on the computer. A string with no annotation is text the person types, in a box.

**A part with more than about eight parameters groups them.** Tag each one with the heading a person would look under, `wall: Annotated[float, Group("Size")] = 2.0`, and tag the two to four they change on nearly every print with `Main`: `text: Annotated[str, Main] = "NURB"`. The panel shows the main ones first and folds each group away under its heading, with anything untagged under "More". Group by what the person is adjusting (Text, Size, Ring hole, Mounting), never by kind of control, and keep a group to one idea. The tags sit beside a `Literal` or a `FilamentColor` in the same annotation, `Annotated[Literal["raised", "flush"], Group("Text")]`. A part with a handful of parameters needs none of this.

Return one solid. A function that returns two loose bodies still reports a plausible
bounding box and still exports, so nothing downstream catches it.

**When a configuration cannot work, refuse it with `reject`, never a bare raise.** A holder whose hole is narrower than the tool it holds should not build, and `reject("drill_hole_width 14 is under the 14.27mm pin vise plus print shrink: raise it above 14.77", param="drill_hole_width")` is how a part says so. The message states what is wrong and what value fixes it; `param` names the offending parameter so the viewer marks its slider. The viewer presents a refusal as a limit of the design, in amber with the last good geometry still on screen, where a bare `ValueError` arrives as a red traceback that reads as the part being broken. Guard only what would print wrong or not work at all; taste stays a slider.

## Printability

- **Minimum wall 2 to 3mm**, except where fit geometry says otherwise. Fit-critical dimensions are already tuned; do not round them for tidiness.
- **Print support-free. No floating features.** Parts print bottom down, building up in +z, so every functional feature is grounded. A vertical extrusion or a vertical through hole is self-supporting. A shelf, loop, or band floated partway up with a gap underneath is not. The one exception is a sculpted surface, the underside of a creature or a mushroom cap, which may print on tree supports from the bed: the organic-shapes guide has the line, and it never covers a surface that has to fit something.
- **A counterbore prints mouth toward the bed, and that floats its ceiling**: the smaller hole's first rim is drawn on air. The `hole_ceiling` finding is this case, on any hole rising out of a bridged roof. Never answer it with supports inside a pocket: `counterbore(hole_dia, head_dia, head_depth, depth)` steps the transition through two sacrificial bridge layers, a slot across the pocket and the same slot turned ninety degrees, so each layer spans only what the one before laid. `hole(size, depth, kind="counterbore")` and `kind="nut"` carry the steps; use `counterbore` itself for any other wider recess on the bed side of a hole.
- **Corbel rule.** Grounded does not mean a column to the bed. Support-free means no layer overhanging past 45 degrees. Where material would run to the plate only to satisfy printing, carry the feature on a 45 degree underside instead: a short vertical tip of 4 to 6mm below the floor at the front face, then a 45 degree plane falling back into the body. Every layer then overhangs by at most half a bead and bonds to the wall behind it.
- **Corbels are always exactly 45 degrees**, the same as every other facet. Never steepen one or match it to a ratio. Let the landing point fall where 45 degrees puts it. Mismatched facet angles are a veto: every facet on the part, cosmetic or structural or corbel, has to read as one system.
- **A large first layer peels its corners as it cools.** Each layer shrinks toward the middle, and the pull lands hardest on a sharp plan corner. Past about 20,000mm2 of first layer it beats adhesion, and `warp_risk` names the corners that will lift. The fixes are in the outline: round the vertical corners at 8mm or more, so the peel front is a curve, and give a big plate a ribbed floor rather than a solid slab, stiffer per gram with half as much to contract. A 1mm polish chamfer is not relief. The brim and a clean bed are the slicer's share, and treat only the symptom. Material multiplies the pull: the threshold is calibrated on PLA, and naming what the machine prints in with `set_printer` (`material: "abs"`, or with `part_name` for one part of a mixed set) tightens it fivefold, because ABS contracts 1 to 2% as it cools where PLA holds under half a percent. PETG judges as PLA, ASA as ABS, and PC and PP tighter still. At the far end the rule stops being about corners: a bed-covering part in ABS, ASA or PC is the wrong material, and the fix is PETG or PLA, not a wider brim.
- **Elephant's foot is a slicer setting**, not a CAD problem. Do not model around it.
- **A pin under 5mm across is perimeters with nothing inside.** There is no room between the walls for infill, so a thin printed pin is a tube, loaded in bending at the weakest weld it has, its base. Under 3mm the nozzle is re-melting each ring as it lays the next, and the pin may not survive its own printing. `pin` fires on a free-standing vertical cylinder taller than twice its diameter; a stub or a locating nub has nothing to lever with and stays silent. The fixes, in order: thicken it past 5mm, give its base a structural chamfer sized like any other loaded junction, or cut its hole with `pin` and press in a steel dowel pin (`read_guide(topic="bearings-and-pins")`), the same trade the fastener rules already make, because off-the-shelf steel beats printed plastic everywhere they compete.

### Holes

- **No hole under 2mm across.** Below that the perimeters converge and the bore prints as a smear or closes outright. A locating hole that small is a drill's job: model a 1mm dimple to centre the bit and let steel cut the diameter.
- **Every vertical bore prints small**, by the same few tenths the fastener table's medium column already absorbs for screws, and the physics does not care that a dowel or a shaft is not a screw. Any bore gets the medium column's slack against its rod's true diameter, and when the diameter genuinely matters, printing is the wrong finisher: model half a millimetre under and drill to size, because a drill holds a tolerance no printer does.
- **A horizontal hole stays round up to 16mm.** Its crown is a short bridge, and printed side by side, round holes that size came out as clean as roofed ones, while any roof shows as a point. Past 16mm the crown spans enough to sag into the bore, so roof it with two chords rising 30 degrees from horizontal to a low point, so each layer leans on the one before instead of spanning air. `fasten`, `bearing` and the other hole helpers do both for you. Where roundness matters most, prefer standing the hole vertical; the orientation rules usually allow it.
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

**Cut a fastener with `fasten`, not `hole`, whenever real hardware goes in it.** `body - fasten(at, "M4", "insert")` cuts the same holes and also records what goes in them: the viewer draws the screw or insert in metal, and the part gets a hardware list that says what to buy. `at` is the mouth and which way the hole goes in, any direction: a sideways hole stays round up to 16mm and gets a low roof past that, so never hand-roll a teardrop for a fastener. The kinds are `hole`'s. `"insert"` is the insert's length plus 1mm deep and takes the bag's numbers as `insert_dia` (the hole) and `insert_length`; `"clearance"`, `"counterbore"` and `"countersink"` need `depth` and `screw`, the screw's length as it is sold, under the head for a socket head and overall for a flat head; `"nut"` needs `depth`. Record each piece of hardware on the part it sits in, the insert on the part that holds it and the screw on the part its head bears on, so a project's list counts each once. `hole` stays for a hole with nothing in it.

**Ask once before designing around heat-set inserts.** Most people own screws and nuts, and fewer own inserts and the iron to set them. get_project lists the hardware the person saved in Settings. When it holds inserts, use them where a part gets screwed together more than once or a thread has to survive, with those exact numbers. When it holds none and inserts would genuinely help, ask in one line whether they have any, and design for a nut until they say. When the person tells you what is in their drawer, save it with `save_hardware` so every project knows, rather than recording it as a project measurement. Where either would work, make it the person's choice on the part, `joint: Literal["Nut", "Heat-set insert"] = "Nut"`, so they can switch in the viewer.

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

**Never model a thread under M5.** A printed thread below that is slivers arranged in a helix: the crests print as smears, and what does print strips the first time it is torqued. The hardware above is the answer, a nut in its pocket or a heat-set insert, and `hole` cuts both, and even past M5 a modelled thread is a choice the card justifies, never a default. From M5 to M8 the hardware still wins, and `thread` refuses anything under 8mm. From M8 up, and for a jar and its lid, `read_guide(topic="printed-threads")`.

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

- **Shear**, a straight down load close to the wall, is handled well and rarely needs reinforcement.
- **Bending moment**, a load projecting forward, is the dominant failure mode. Load times distance levers the top of the part off its mount and concentrates stress at the inside corner where the platform meets the body.
- **Lateral load and torsion** are answered by a second mount point, not by thickening. A single-mount part carrying an off-center load twists.
- **FDM is anisotropic.** Layer bonds are the weak direction and a cantilever moment peels them apart. Spread load into the body with gussets rather than adding section thickness.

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

1. **Gussets**, triangular webs joining the platform top to the body front. The most effective cantilever fix, because they turn bending into compression along the diagonal. Depth about half the projection, height as tall as the body allows while staying low. **Outer ends only, never mid-surface**: a mid-surface gusset obstructs the usable area.
2. **Inside-corner relief**, 3mm, at every load-bearing junction. Cheap, always worth it.
3. **Ribs** under a large platform to stop plate flex, 2 to 3mm wide, front to back.
4. **Another mount point.** When in doubt, add one. The wall interface is stronger than the printed part.

**Gussets are truncated quadrilaterals, never sharp triangles.** End the outer tip with
a short vertical face of about 6mm, drawn in the profile. Do not chamfer thin-web edges
afterwards: slope chamfers leave runout slivers and tip chamfers make compound-angle
artifacts where they meet the platform. **Shape problems on a thin web get fixed in the
profile, not with a dress-up feature.**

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
2. **No chamfers lying in the back face or the bottom face.** The back sits against the wall and the bottom is the bed-contact face. Chamfering an edge that lies in either buys nothing, and where a bottom chamfer meets another one it makes sliver facets and notch points that are very hard to print.
   **An edge that merely ends there is fine**, and this is the distinction to get right, because reading the rule as "nothing touching the bed" throws away the vertical corner chamfers, which are the most-handled edges on the part. A vertical corner's chamfer stands square to the plate and the first layer keeps its full width. A *sloped* edge arriving at the plate is the case that is not fine: its chamfer lands tilted and lays a knife edge into the first layer. That is exactly what `bed_bevel` measures, and it tells a corbel from a chamfer by reach, since a chamfer's reach is its size.
3. **Never touch fit-critical mating geometry**: channels, dovetails, sockets, anything that has to slide onto something else. Lead-in chamfers at a mating mouth sound helpful and are not. They make tiny compound facets that print badly on someone else's machine.
4. **Never polish a concave edge.** A cosmetic chamfer on an inside corner adds a thin wedge instead of taking a corner off: it prints as a feather edge and collects stress where the part is already weakest. A concave junction that needs relieving gets a deliberate 3mm structural chamfer, sized for the load, before the polish pass runs. `is_convex` and `concave_edges` are in the vocabulary a part file gets, because this is the one polish mistake that is invisible in code: the selector reads as an ordinary exposed-edge query and the part builds, exports and prints without complaint. It shipped in this library once.
5. **Select chamfer edges by filtering, never blanket-chamfer.** Mating edges, back-face edges, bottom-face edges and concave edges all have to be excluded.
   **Filter for what must not be touched, then let the kernel refuse the rest.** A chamfer call is all or nothing, so one edge that cannot land takes the whole pass down, and the tempting response is to keep narrowing the set by hand until it builds. That is how a part ends up with three chamfered edges out of ninety. Narrow the set for reasons you can name, then chamfer greedily: try the set, and where it fails, bisect and keep the halves that build. Refuse any batch that makes a face smaller than the corner triangle three chamfers leave, about `0.866 * size ** 2`, since anything smaller is chamfers colliding. Chamfer the original solid with the whole accepted set each time, never the result of the last attempt: an edge belongs to the shape it was selected from, and applying batches in sequence quietly re-chamfers the first body and returns it.
6. **Text goes on with `add_text`, never with `Text` directly, and a logo or a drawing with `add_artwork`, a QR code with `add_qr`.** Read `read_guide(topic="text-and-artwork")` before putting words or a drawing on a part, and `read_guide(topic="qr-codes")` before a QR code.
7. **Color goes on with `add_color`, one region at a time.** Read `read_guide(topic="colors")` before giving a part more than one color.
8. **What the part holds is shown with `show_with`, never modelled into it.** A phone on a stand, a tool in its holder, a bottle in a cage: model the object as a plain solid where it sits and return `show_with(part, phone)`. The viewer draws it see-through beside the part, the person can hide it from the View menu, and it is never printed, checked or exported. Never give it a color with `add_color` or fuse it to the part: then it prints, it lands in the 3MF, and the checks judge it as part of the print (a phone that only touches the stand fails as a second piece). It needs no `show_phone` parameter, because hiding it is the View menu's job. Call it last, after `add_text`.
9. **Consistency is the polish.** One chamfer size across a family is what makes it read as a designed system rather than a pile of prints.

**Sliver check after every polish pass.** Faces under 1mm² are a polish bug unless
justified. The only ones the doctrine allows outright are the corner triangles where
three 1mm chamfers meet at a convex corner, about 0.87mm². Anything else is usually
chamfers colliding near a mating mouth, or a chamfered concave edge. A part declares the
count it has earned on its card, so a new one is a regression and a known one is silent.

## Kernel rules

Specific to OCCT, and measured on real parts rather than reasoned about.

- **Two chamfered convex edges need more than `2 * chamfer_size` of face between them.** Closer and OCCT raises `BRep_API: command not done`, which build123d surfaces as "Failed creating a chamfer, try a smaller length value(s)". At 1mm the shelf fails with 1.66mm between the edges and builds with 2.16mm; at 0.5mm it builds with 1.16mm. The threshold tracks the chamfer exactly. This is the single most common way a part stops building, so `chamfer` says this much at the point of failure rather than leaving the kernel's advice to stand: taking "try a smaller length" at its word is how a part ends up with a 0.4mm chamfer that lands and then prints as a defect.
- **One chamfered edge needs more than `chamfer_size` of face**, which is the same rule with one chamfer instead of two and is easy to miss because it looks like plenty of room. It bites wherever a polished edge sits beside something that is never polished: a concave junction, a structural chamfer's toe, a pocket wall. Measured on three different parts, all at the same threshold: 1.08mm builds and 1.00mm fails at a 1mm chamfer.
- **A batch chamfer failure is not a bad edge.** Every edge in a failing set chamfers fine on its own, so testing them one at a time reports that nothing is wrong. Bisect the set pairwise instead. "Try a smaller length" would never have found the rule above.
- **`polish` already did that bisecting, and the build says what it dropped.** `stats.polish` is the count asked for and the count that landed, and the inspect report lists the midpoint of every edge left sharp, longest first. Read those before bisecting anything by hand: the sharp edges are the ones short of room, and the rule above says how much room they need.
- **The second way a chamfer dies, where bisecting does not help**, is an edge whose end lands on a vertex with four faces around it and only three edges between them. Two of those faces touch at a point without sharing an edge, and OCCT has no cap for that corner. The edge fails on its own, on a clean body, at every length down to 0.05mm, so nothing about the failure looks like a clearance problem. The fix is to chamfer in two passes so that the first one gives those two faces a real edge to meet along, then reselect from the result. Found on the parts bin, where the front drop and the side taper land at the same height by design.
- **The third way a chamfer dies is the kernel itself dying.** A polish on a body assembled from several unions can take OCCT down with a segmentation fault instead of an error (issue #247, inside `Geom2dAdaptor_Curve::D0`), and no Python code can catch that. The build runs in its own worker process, so the engine survives it and the run comes back saying the engine stopped, but the fix is in the part: polish the simple solids before uniting them, or take those edges out of the set. The tell is a `--draft` build that succeeds while the full build dies.
- **Prefer `new_edges` over geometric selectors.** Each chamfer changes topology, so a selector resolved against pristine geometry drifts once an earlier chamfer runs. `new_edges(before, combined=after)` returns exactly the edges an operation created. It is the algebra-mode equivalent of a builder's `Select.LAST`, and algebra mode is what a part file uses, so `part.edges() - last` is not available. It is what makes a part survive flexing its counts.
- **A loft through three or more sections wanders unless `ruled=True`.** With two sections the flag changes nothing, measured to the same volume, so a plain taper is fine either way. At three, the smooth default fits one spline through all of them and the wall between sections is nowhere the numbers say: lofting a 20mm square through a 10mm waist, the wall halfway there reads 12.5mm across where the straight line says 15. Every wall thickness and overhang worked out from the section dimensions drifts by that much, silently, between the stations. `ruled=True` puts the wall exactly on the straight line between sections, which is why the gridfinity shelf builds as one five-section ruled loft. Mismatched sections are not the hazard they look like: a square lofts to a hexagon or to its own 45 degree twin without complaint, so there is no vertex-matching rule, only the spline one.
- **A ruled loft between polygons polishes like a prism; a smooth loft to a curve does not.** The rim where a square meets a circle refuses a 1mm chamfer and accepts 0.5, and taking the kernel's "smaller length" advice there walks straight under the 0.8mm floor. When a lofted part is going to be polished, prefer ruled polygonal sections; a rim that has to be round anyway is `crown`'s case, not a shrinking chamfer's.
- **Loft does not police its sections.** Two sections landing nearly in one plane, the shape a `Pos` typo makes, return a fraction-of-a-mm3 sliver solid instead of raising. It builds, exports and passes the one-solid check, so the bounding box and the render are what catch it. A loft whose result looks wrong by eye is wrong at a section, not at the surface.
- **A subtraction that misses is a legal no-op.** Cut a solid that sits entirely outside the body, the way a hand-spaced pattern of holes does once its spacing walks it off the face (a vent is `grille`'s job, which lays out whole cells inside the region every build), and OCCT returns the untouched body without complaint. The build is green, the code ran, and nothing was removed, so a cut is never confirmed by the fact that it built. Confirm the material left: the volume dropped by roughly what the cutter should have taken, the openings show in the build's inspect, or a section render shows them. A pattern of cuts also fails partly, some landing and some missing, which averages into a volume that looks plausible, so count the openings rather than trusting the total.
- **Two faces on one surface fuse into a face the mesher cannot close.** A thread whose runout cone has the same apex and slope as the shaft's tip cone, or two cylinders on one axis at one radius, unite into a single face with a slit through it. The solid is valid and every B-rep rule passes, but the STL and 3MF carry edges shared by three triangles, and the slicer's repair prints them as stray bits. The `mesh` rule catches it. The fix is to make the surfaces differ, a different slope or a radius 0.1mm off, never to retry the boolean.
- **A Fusion workaround is sometimes a real constraint wearing a disguise.** The gusset drop that existed only to escape `ASM_BL_NO_MATE` turned out to be the same "a chamfer needs room to land" constraint at a different number. Deleting it would have been wrong; restating it as a rule was right.

## Cards

A part file carries geometry, not rationale. Every part worth keeping has a card next to
it, same basename. **Read the card before editing the part, and update it when done.**

Four sections, and one of them does work nothing else does:

- `## What it is`
- `## Design notes`, why the key dimensions are what they are
- `## Don't`, **required**, what was tried and rejected. Geometry records what is; only this records what is deliberately absent. Without it an agent helpfully re-adds the lead-in chamfer that was retired on purpose.
- `## Changelog`, dated

Plus two machine-facing pieces:

- The **AUTO block**, regenerated on every build. Never hand-edit it. It is a cache, not a source of truth, and it holds no timestamp so regenerating it on unchanged geometry produces no diff.
- The **accepted baselines**, a TOML fence carrying what this part has already justified: its sliver count, its real minimum wall, its printer settings. The number goes next to the sentence that earns it, because a count on its own is a magic number. Machine facts stay out of it: a bed size belongs to the machine, so it lives in `printer.toml` at the project root, which names a shipped profile (`profile = "bambu_a1_mini"`) and can override any check setting machine-wide. A printer is really a fact about the workshop, not the project, so the workshop file (`%APPDATA%\nurb\config.toml` on Windows, `~/.config/nurb/config.toml` elsewhere) takes the same schema and covers every project on the machine; `printer.toml` overrides it where they disagree. `min_wall` follows the project's nozzle unless one of them sets it: 2.5 nozzle widths, so 1.0mm on a 0.4, 0.5mm on a 0.2 and 1.5mm on a 0.6. A detail too fine for a 0.4 is fine on a 0.2 project, and a 0.6 project flags walls a 0.4 would have printed.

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

**Never make a fit test unless the person asks for one, and never bring one up.** When they ask, read `read_guide(topic="fit-tests")` first.

**When there is nobody to ask**, write the guess down and mark it `provisional = true`.
The danger was never the guess, it is that a guess and a measurement look identical six
months later. `how` is still required, because "eyeballed against a broom" tells the
next person how far to trust it, and every build lists the provisional values it read
until somebody picks up a caliper.

A measured value pays for itself across a family. Notch measured one bracket pitch and
amortized it over sixteen parts.

## Print plate

A project has a print plate: its parts, as many of each as the person wants, laid out in rows on their printer's bed. The person sets it up in the app, and you can with `set_plate`; `read_plate` says what is on it now. Name only the parts to change, by part name, and an assembly by its own name: it prints as its pieces. A part can go on more than once at different variants, three sizes of one stand on one plate: each variant is its own row with its own count, named by `part_name` and `variant`, and `remove` takes a variant's row off again.

When pieces sit past the bed's edge, the answer says how many plates splitting would take. That choice is the person's, so ask whether to split onto more plates or print fewer, and change nothing until they say. A part bigger than the bed stays off whatever you do; say so rather than trying to fit it. The person exports the plates or opens them in their slicer from the app, which can pack them tighter than the rows do, so the plate count is the most it will take.

## Print time and files

Call `read_printer_status` for live progress. If a Bambu printer has no connection, point the person to Connect in the library. Never ask for an access code in chat. Call `list_printers` before answering questions about the person's printers. Use the machine id when choosing between printers of the same model.

The print time and filament weight come from the person's slicer, never from your own estimate. `get_project` carries the last one the app or you got for each part's build; when it is missing and the question needs it, `slice_part` gets it, the same slice the app's print time row runs. Use it to answer how long a print takes and to weigh a wall or infill change by what it costs, and say which settings it was sliced with.

When the person asks for the file, `export_part` writes the part as a 3MF or STL and `export_plate` writes the plate, the same files the app's download menu and Export button give, into their Downloads unless they name a folder. Say where each file is and what print settings it carries. When they want something to post, `export_part` with `gif` writes the part turning on a loop, in its colors. Do not export unasked: the app's download is one click away for them.

## Verification

"It built" is not verification. A build reports the solid count, runs the rules and returns the four views; the rest of this list is yours.

Before presenting a part:

1. **Flex the driving parameters up as well as down**, for example 4 to 6 to 2 to 4, by building with the default changed and then putting it back. Growth is what catches a frozen selector; shrinking alone passes a broken part.
2. **Check fit-critical faces by coordinate** after any polish or resize. The build's inspect lists them, with each finding resolved to the face it fired on. Which faces are fit-critical is still yours to know, which is why this is not something a build can run for you.
3. **Confirm the solid count**, which is almost always one.
4. **Read the findings.** Zero findings is the bar, and a finding fired at a part that prints fine is a bug in the rule, not something to accept quietly.
5. **Predict a baseline before you look at it.** Working out what the sliver count should be from the polish exclusions turns the number into a test of the rule instead of something to write down.
6. **Look at it.** Every passing build returns the part from four angles, and `look` returns them again; the build's inspect resolves each finding to the face it fired on, in coordinates. A part can pass every numeric check and still be visibly wrong.
