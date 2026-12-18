functions:
covers: following a hole, flat face or slot through edits and checking hole size, count and spacing

## Follow a feature

Use the person's label for the place they named. In Label a spot, click a wall and choose Follow before saving. A point label stays at its coordinates. Never turn existing points into tracked features by guessing.

With `set_label`, pass a surface point in part coordinates and the optional `role` of `hole`, `face` or `slot`. The engine recognizes simple axis-aligned round through holes, rounded through slots and uniquely facing rectangular flats on a single solid with at most 128 faces. For an opening pick the inside wall or rim. Other geometry can still take point labels.

Read `get_project` after a build. A tracked label has a stable `role_id`. When `on_part` is false the old point is only a hint. Ask which feature to use. Reassign with Move or call `set_label` with the same name, role and a confirmed new point. A saved deletion or split needs a new pick. A temporary size preview does not change the saved reference.

## Find a hole’s size control

Read `stats.hole_controls` in `read_findings` for the current build. Each entry links a parameter (`param`) to a through hole at `center`, with its axis (0 for X, 1 for Y, 2 for Z), depth and diameter in mm. A single parameter can size several holes. Use the declared default or override for the control value, since a radius is half the diameter. In the workbench, focus the number or slider to outline the rims, or tap a rim to reveal its control.

Only simple parts with direct cylinder radii such as `Cylinder(bore / 2, height)` qualify. A missing link means the relationship is unknown. Never infer one from a matching number alone.

## Check the request

Use the label IDs from that part as `roles` in a `pin_spec` or `amend_spec` acceptance predicate. Use one hole ID for `bore_diameter` in mm. Use two distinct parallel holes for `center_spacing` in mm. Use one for `hole_count` with unit `count` and tolerance zero. This counts every supported parallel through hole of the same diameter, so only use it when that describes the whole requested pattern. Rebuild after changing a check or reassigning its label. An unresolved reference cannot establish a pass.
