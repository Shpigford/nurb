functions: keyhole, wall_screw_hole, french_cleat, strip_recess, strip_pad
covers: hanging a part on a wall: keyholes, adhesive strips, French cleats and wall screw holes

## Hanging it on a wall

Offer `mount: Literal["Keyholes", "Adhesive strips", "French cleat"]`, keyholes by default, strips when the person cannot drill, a cleat for heavy loads. Model the part back down on the bed, +y up the wall. Two keyholes, level; `at` is the entry and the slot runs up +y. A strip's `at` is its tab end, on the bottom edge so the tab pulls down. Return the wall half of a cleat as `Rot(90, 0, 0) * french_cleat(length, "wall")` and join nothing after the turn.
