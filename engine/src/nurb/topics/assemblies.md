functions: assembly, use, hinge, obstacle
rules: pieces_overlap, not_printed, not_shown
covers: showing several parts together, placed and moving, and printing them already put together, in several colors: hinges swept for jams, obstacles, clearances in motion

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
ordinary keyword default, so Move under the part swings it live, and it ends
exactly where the declared range does.

**Previewing motion.** Take hold of the handle on the piece that moves, or press Move under the part, then drag a slide along its path or drag sideways to turn a piece. Drag across that direction to orbit the camera. You can also enter a position, or press Jam at a position to go to the overlap found there. The bar snaps to sampled poses, stopping at the first observed overlap in either direction from the built pose. Pieces that are clear at two positions are also checked between them, so a thin rib is not stepped over. Only pieces closer than 0.3mm the whole way, like teeth in mesh, and a hinge printed in place are checked at the positions alone. A snap from `snap_arm` or `snap_ring` overlaps its catch on the way past, so that is shown as a snap and is not a jam. A mark on the bar shows the built position, and Done returns to it. The preview never changes a parameter or the print layout. For a coupled drive, place the same rigid parts in the same order at every step. A stand-in from `obstacle()` moves too when the assembly poses it from the same parameter: the stem of a switch with the key that presses it, a phone with the lid that holds it. Anything that moves in real use needs `drive()` or `hinge()`: a parameter that only poses the pieces is a size to the person, with no Move and no check of the travel. Whatever Move has to leave out is named in the build's `motion_note`, so read that and fix it. On paired devices, use the assembly findings or ask in chat where the first sampled overlap occurs.

**Showing parts together is an assembly.** A part that redraws its siblings by calling the same shared shape functions is one model of several prints: it fails the one-piece rule, exports as one blob, and the library cannot tell it from a part. Place the siblings with `use(name, **params)`, pass the parameters they share, and add anything that is not printed, like the phone a stand holds, with `obstacle()`, or with `show_with(piece, phone)` when it goes along with one piece. What a part shows with `show_with` in its own file stays out of the assembly, so nothing is there twice. A scan or a mesh can't be shown in an assembly, and `insert`, `access` and `spans` are checked only in a part: `not_shown` says so. That is for what is already there; what the person has to cut, buy or order is `made()`, in `read_guide(topic="ways-to-make")`. In a design with `made()` in it, an `obstacle()` that isn't a wall or a screw into one is never a step or on a list.

**An assembly is drawn the way it is used,** upright, with what it holds in it as `obstacle(thing, "Your phone")` without a color, and `IN_USE = {"on": "wall"}` or `"desk"` above it.

**What prints is every part you return from `use()`.** That holds for one you changed there too, with `+`, `-`, `&`, `fillet` or `.solids()`: it prints in its changed shape, on the side its own file drew it on. `stats.prints` is how many go on the plate, and `read_plate` names them under `made_of`. Still, a change that belongs to the part goes in the part's file, where its own checks see it. What was mirrored, scaled, made again or joined to another part can't be followed, and a `not_printed` warning names it: give it a part file, or a keyword such as `mirrored=True`. A solid you draw in the assembly itself prints only when it is the one piece returned, with nothing but `obstacle()` beside it, or inside `print_in_place`. Beside other pieces it is shown and doesn't print: `not_printed` warns and `stats.only_drawn` names it. A key or a pin that has to be printed needs a part file and `use()`, and what is only there goes in `obstacle()`.

**An assembly that prints already put together returns its pieces through `print_in_place`.** `return print_in_place(base, arm, pin)`, with every printed piece in it and any `obstacle()` beside it. It then prints as one object: each piece where you placed it, in its own color, standing the way you drew it, so draw it the way it prints. Keep 0.3mm between pieces that move, with `tabs=True` when small tabs join them on purpose, to be broken off, and rest each one on the bed or a gap above another. The checks judge it as that one print. Without the call every piece is laid flat by itself and put together by hand. To fit something afterwards, place that assembly in another one with `use()`. In Print the person can pick the other way, which the card keeps as `in_place` under `[part]` and which wins over the source.

**No two pieces may stand in one place.** `pieces_overlap` names two pieces that are solid in the same spot, how deep, where, and the shortest move that clears it: "Back cuts 0.70 mm into Front at all 4 screws". Fix the size that causes it, or move the piece, and build again. Check that the move doesn't push it into something else. It covers printed pieces, `made()` pieces that are bought or ordered, and boards from `mount_board`. It stays quiet about up to 0.5 mm, which is a press fit, and up to 1 mm for a bought thing, which is drawn from its rough sizes. It also leaves out what goes together on purpose: screws, inserts, magnets, bearings, pins, cables, plugs, tubes and seals by their `made()` name, `snap_arm` and `snap_ring`, a matching `thread`, gears in mesh, prints in TPU and `print_in_place()`. Pieces that are `glued()` may touch, and no more: glue holds two faces, so cut a recess for one that goes into the other. So name a bought thing for what it is. An `obstacle()` is not checked at rest: draw something the person has to fit in with `made(..., "bought", ...)`. Only when two pieces really are meant to share a place, say how many such pairs there are in the assembly's card, `pieces_overlap = 1` under `[accepted]`, and tell the person which.

**The declared range is a claim, and the checks audit it** the way min_wall audits
a wall: each hinge sweeps through it against everything else in the scene, and a
finding is the angle where it jams plus the coordinates of the contact. Declare what
the design needs, never what happens to pass. An obstacle that turns with the hinged part is carried by it: it never jams against that part, and it is checked against everything else on the way. A door that must stay open by gravity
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

**Tangent is not a jam, and it is not clearance either.** A jam is intersection volume, so two faces that kiss at zero volume never stop the sweep, the closed door resting on its stop included. In plastic a zero-clearance pass is already a bind, so the sweep also measures the distance between the moving part and everything it passes, and holds it to the fits table: 0.3mm is the least a moving pair carries through its whole travel, and 0.5mm is what never binds. A pass closer than 0.3mm that opens up again on both sides is a `motion` warning naming the stretch, the closest pose, the gap and the spot: it will rub or catch, so widen the gap there or move what it passes. The whole travel is read, so the warning is the same wherever the slider sits. A pair that is near at every pose is the joint itself and is not judged by the motion (a knuckle on its own hinge line, teeth in mesh), and neither is a stretch that runs into either end of the travel, which is the stop: the door resting on it, or the approach to a jam the sweep already reports.

**The stop the sweep finds can be the detent the design wants.** The door that
motivated all of this rests open at 240 degrees against the back of its own mount,
held there by gravity, and that contact is a feature with a card entry, not a finding
to engineer away. Read a jam before redesigning around it.

**Never trust a swing worked out by hand.** The same hinge was hand-modelled three times and gave three answers, one of them "impossible"; the wrong one ran a convex test against a non-convex profile, which is exactly the kind of quiet modelling error a kernel boolean cannot make. The sweep is the authority.

**The sweep is priced per pose, and the declaration sets the pose count.** Every step is a kernel boolean against the rest of the scene, so a door walking 90 degrees at the default 3-degree step is cheap, while a full-circle rotor at the same step is 120 poses and can hold the check for seconds on real geometry. A clean sweep pays the whole walk, since only a jam stops it early. `through=(0, 360)` at the default step is a fine-grained jam audit, not a formality: a free spinner that only needs a gross clearance check should declare a larger `step`, and a range wider than the design actually claims buys nothing but poses.

One hinge sweeps at a time; the others hold their pose, which is the conservative
reading of a mechanism you can only move one hand at a time. Printability rules stay
off assemblies that are put together by hand: each part already answered them alone, and overhang measured
on an assembled scene reports confident nonsense.
