functions: keyhole, wall_screw_hole, french_cleat, strip_recess, strip_pad
rules: hole_moved
covers: hanging a part on a wall: keyholes, adhesive strips, French cleats and wall screw holes

## Hanging it on a wall

Keep `mount: Literal["Keyholes", "Adhesive strips", "French cleat"]`, keyholes by default, strips when the person cannot drill, a cleat for heavy loads. Model the part back down on the bed, +y up the wall, with `IN_USE = {"up": "+Y", "on": "wall"}` above it and what hangs there in `show_with(...)`. One that prints upright has no `"up"`: nurb sees by its slots, hooks or screws which side is against the wall, and where a picture shows the back, `"back": "+X"` in that line says so. Two keyholes, level; `at` is the entry and the slot runs up +y. A strip's `at` is its tab end, on the bottom edge so the tab pulls down. Return the wall half of a cleat as `Rot(90, 0, 0) * french_cleat(length, "wall")` and join nothing after the turn.

**What the screws go into:** ask what the wall is when nobody said. `into="wall"`, for drywall, brick or concrete, puts a wall plug for every screw on the list and into the steps. Without a word the steps say it for both. Say `into="wood"` for a wall of wood or into its studs, and for anything under a desk, a shelf or a cabinet. When they said brick, concrete or drywall, say in your last message which kind of plug that wall takes. nurb chooses a length that shops have and writes it on the list, so name the same one. Give `length=` where the screw may not come through: `wall_screw_hole(at, depth=8, into="wood", length=20)` under 18 mm of wood. Draw what it hangs under or on with `obstacle(..., "Cabinet bottom")`, and the steps show it there.

Give the whole place in the call, `wall_screw_hole(Pos(x, y, top) * Rot(180, 0, 0), depth=t)`, and never move the cutter afterwards: `Pos(x, y, top) * wall_screw_hole((0, 0, 0))` leaves its screw behind, and the steps show it there. The same goes for `fasten()`.
