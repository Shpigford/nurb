functions: keyhole, wall_screw_hole, french_cleat, strip_recess, strip_pad
rules: hole_moved
covers: hanging a part on a wall: keyholes, adhesive strips, French cleats and wall screw holes

## Hanging it on a wall

Keep `mount: Literal["Keyholes", "Adhesive strips", "French cleat"]`, keyholes by default, strips when the person cannot drill, a cleat for heavy loads. Model the part back down on the bed, +y up the wall. Two keyholes, level; `at` is the entry and the slot runs up +y. A strip's `at` is its tab end, on the bottom edge so the tab pulls down. Return the wall half of a cleat as `Rot(90, 0, 0) * french_cleat(length, "wall")` and join nothing after the turn.

Give the whole place in the call, `wall_screw_hole(Pos(x, y, top) * Rot(180, 0, 0), depth=t)`, and never move the cutter afterwards: `Pos(x, y, top) * wall_screw_hole((0, 0, 0))` leaves its screw behind, and the steps show it there. The same goes for `fasten()`.
