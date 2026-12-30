functions: add_hinge, living_hinge
covers: anything that swings: a box lid, a door, a clamshell, a folding stand; in-place, pin and snap hinges; a hinge from a shop that opens in Move

## Hinges

Anything printed that swings gets its hinge from `add_hinge(fixed, moving, axis, length, diameter, knuckles, kind, through)`, never from knuckles drawn by hand. It takes the person's two bodies as they print and returns both with their knuckles: a box and its lid, a door and its frame, the two halves of a case, a stand's two panels. A hand-drawn hinge fails in ways that build clean and pass every rule until it turns: a round pin lying down droops into its bore and prints fused, a knuckle hung off a wall prints on air, and a body left inside the other half's swing jams. `add_hinge` grows each knuckle out of its own body with a 45 degree support leaning into that body (or a square drop when the bed is nearer), and cuts each body back from exactly where the other's knuckles pass through `through`, with flat-floored notches that print.

**Pick the kind by what the part is for, and say which in the card.**

- `"in_place"`, the default, when nobody wants to assemble anything. It prints already pinned: each joint between knuckles is a 45 degree cone in a socket 0.3mm larger, which prints on itself with nothing in the air. Return both bodies through `print_in_place`. Tell the person to let it cool before the first turn, and that the first turn takes a firm twist to break it free.
- `"pin"`, when the hinge has to outlast the part. A bore runs the length of the axis for a rod, `rod=1.75` for filament plus 0.3 of slack. Print the bodies together or apart, then push the rod through. Filament costs nothing but turns brittle over the years, so for a product name a steel rod and pass its diameter, then put it on the hardware list by cutting the same axis again with `pin(at, rod, length, fit="moving")`, which changes no geometry.
- `"snap"`, when the halves must come apart. The fixed body carries a pin and the moving body's knuckles are open barrels that clip down over it. Their mouths face up, because a barrel flexes at the point opposite its mouth and the bottom of a barrel lying on its side bends along its layers; any other way round, it splits. Nothing published fixes how much narrower the mouth is than the pin, so `opening` starts at 85% of it and is the one to step with `fit_steps`.
- `living_hinge(first, second, axis, length)` when there is no pin at all, only a strip thin enough to fold, and only in PP (see `read_guide(topic="snap-fits")`). It is one part, returned last, and the checks warn about it in any other material.

**The axis lies flat as the part prints.** A hinge standing upright stacks its knuckles, and every knuckle above the first starts its first layer on 0.3mm of air over the one below, so `add_hinge` refuses it. Print the part so the axis lies on its side: a cabinet door hinged on its long edge prints lying down, the same hinge as any flat one.

**Put the axis where both bodies can reach it, and keep each knuckle inside its own wall.** A knuckle that ends a few tenths short of a wall's face leaves a sliver, and one that pokes through to the inside of a box leaves a strip in the corner, so each knuckle sits within its wall's thickness or wholly behind it. The two shapes that come up most:

- **A box with a hinged lid.** The axis runs behind the back wall, its knuckle inside the wall's thickness, and the lid prints standing behind the box, hanging from the axis to the bed. It swings up and over through 270 degrees and lands on the rim, so the axis sits above the rim by as much as the lid hangs out from it plus its thickness. `examples/hinges/hinged_box` is a 1 inch box built this way.
- **A clamshell.** Two halves printed open side up, side by side, with the axis on the rim between them, so they fold rim onto rim at 180 degrees. The halves stand apart by the knuckle radius less the wall, and a little more.

**`through` is the swing, and it shapes the notches.** It is in degrees from the pose the part prints in, positive lifting the moving body off the bed, `(0, 180)` by default for anything that folds flat and `(0, 270)` for the hanging lid. Each body is cut back from wherever the other's knuckles pass, so declare what the design needs: a wider range notches more, and a narrower one than the part really swings leaves material to jam on.

**Read which way a published clearance is measured.** `print_in_place` and `add_hinge` hold 0.3mm face to face across every gap, because both surfaces print at once and the gap has to survive the slicer. Published hinge clearances mix per side with on the diameter, which is why they run from 0.2 to 0.6mm, so convert before using one. If the knuckles of a hinge fuse at the bed and nowhere else, that is elephant's foot, and its answer is the slicer's compensation setting, not a wider gap.

**A hinge's swing is checked where it is shown.** `add_hinge` keeps its own knuckles clear, but the rest of the two bodies can still meet mid-swing, a lid's corner against a side wall. Return the bodies through `print_in_place` and the build swings one about the other through the whole of `through`, and the `motion` lines in the report say what it met and how much room it takes. The person swings it by a handle on the part. For parts printed apart, `hinge()` in an assembly does the same.

- `stops at 144 deg` is a jam: the bodies run into each other and nothing past that angle can be reached. Cut the body back at the point it names, or give `through` the travel the part really has. Tell the person the angle it reaches.
- `pushes past 0.67 mm at 179 deg` is a bump that overlaps for a few millimeters and is clear again. It is right for a latch and a fault anywhere else, and geometry cannot tell which, so check that the point it names is your latch. Draw the latch with `snap_arm` or `snap_ring` where it fits, because those are also checked for strain. The overlap is measured, but how hard the lid pushes, or whether it stays shut when dropped, is not worked out: never say it will.
- `passing through 110 x 166 x 93.5 mm` is the room it needs around it, the last number its height off the bed. Say it when the part has to open under a shelf or in a drawer.

Move no body between `add_hinge` and `print_in_place`: a hinge that is not where it was drawn shows no motion. Put lettering on a body before `print_in_place` too, because `add_text` on its result drops the motion.

## A hinge from a shop

A plywood door or a worktop that folds hangs on bought hinges. To let it open in Move, draw each hinge as two solids and keep it one thing to buy:

- The leaf that stays, with the pin, is the hinge: `made(still, "bought", "3 in hinge")`, on the piece that doesn't move.
- The leaf that turns says whose it is: `made(leaf, "bought", "Moving leaf, comes with the hinge")`. It is on no list, and Assemble shows both leaves as one hinge.
- The door, its moving leaves and the screws in them are one smaller `@assembly`, and the one above it turns that as a whole: `hinge(use("door"), Axis((0, 12.5, 0), (0, 0, 1)), through=(0, 90), at=turn)`, with the axis in the middle of the pin. A leaf left out of it stays behind, and the door runs into it.
- Each screw is drawn where it sits, through its own leaf and into the one piece behind that leaf. Cut its hole in both, and keep the two leaves apart from each other and from the pin by a few tenths.
