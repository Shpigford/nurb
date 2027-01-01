functions: hand_hole, hand_round
covers: following a hole, flat face or slot through edits, checking hole size, count and spacing, resizing holes and flats on the part, saving a camera view of a detail, pointing at a spot on the person's screen, and keeping the holes and rounded edges a person added by hand

## Follow a feature

Use the person's label for the place they named. In Label a spot, click a wall and choose Follow before saving. A point label stays at its coordinates. Never turn existing points into tracked features by guessing.

With `set_label`, pass a surface point in part coordinates and the optional `role` of `hole`, `face` or `slot`. The engine recognizes simple axis-aligned round through holes, rounded through slots and uniquely facing rectangular flats on a single solid with at most 128 faces. For an opening pick the inside wall or rim. Other geometry can still take point labels.

Read `get_project` after a build. A tracked label has a stable `role_id`. When `on_part` is false the old point is only a hint. Ask which feature to use. Reassign with Move or call `set_label` with the same name, role and a confirmed new point. A saved deletion or split needs a new pick. A temporary size preview does not change the saved reference.

## Find a hole’s size control

Read `stats.hole_controls` in `read_findings` for the current build. Each entry links a parameter (`param`) to a through hole at `center`, with its axis (0 for X, 1 for Y, 2 for Z), depth and diameter in mm. A single parameter can size several holes. Use the declared default or override for the control value, since a radius is half the diameter. On the page, the rims light up while the person types that size: Tab along the size line gets to it.

Only simple parts with direct cylinder radii such as `Cylinder(bore / 2, height)` qualify. A missing link means the relationship is unknown. Never infer one from a matching number alone.

## Resize on the part

For a hole, check that its `stats.hole_controls` entry has `editable: true` before suggesting a direct resize. Tap a linked rim or flat, then drag the name, tap its number to type or use the arrow keys in the field. Escape during a drag restores its start. Reset discards previews. Save as default checks the changes before writing a revision. Restore an earlier revision in History to undo a save.

Read `stats.face_controls` for supported centered boxes, direct position offsets and centered rectangular cuts. Each entry identifies the parameter, plane center, axis and normal sign. The signed `travel` gives the plane movement per millimeter added to the parameter. Only `position` controls allow negative offsets by default. Respect `set_by_plan` locks even when the geometry has a mapping.

## Check the request

Use the label IDs from that part as `roles` in a `pin_spec` or `amend_spec` acceptance predicate. Use one hole ID for `bore_diameter` in mm. Use two distinct parallel holes for `center_spacing` in mm. Use one for `hole_count` with unit `count` and tolerance zero. This counts every supported parallel through hole of the same diameter, so only use it when that describes the whole requested pattern. Rebuild after changing a check or reassigning its label. An unresolved reference cannot establish a pass.

## Keep a relationship through edits

Translate the person's words into math in the part function and a separate acceptance check in the brief. Use existing confirmed labels or call set_label on the built part to identify the features. For a new part, build the derived geometry first, then attach the roles with amend_spec and run_build. Keep independent sizes as keyword defaults. Never add a second slider for a derived position.

- “Keep the 60 mm pattern centered” means place the holes at the plate midpoint plus and minus half the pitch. For a plate starting at zero use `width / 2 - pitch / 2` and `width / 2 + pitch / 2`. Pin `centered` with target 0 and `center_spacing` with target 60 for those two roles. Centering measures the distance from their midpoint to the model bounding box center perpendicular to the hole axis.
- “Space them evenly” means derive the step from the first and last centers. Use `equal_spacing` with target 0 for each consecutive triple in order. It measures how far the middle center is from the midpoint in that plane.
- “Keep a 5 mm gap” means `fixed_gap` with target 5 for the clear distance between two parallel hole rims or between a hole rim and a side face, hole first. Ask which surfaces if unclear. Use mm and the agreed tolerance for each relationship.

For “keep the width fixed”, set `locked: true` on the matching numeric dimension and on the physical extent predicate. Measured and standard sizes already protect matching parameters. A parameter alone cannot prove the outside size. Read get_project for this part before changing the brief. Keep fixed sizes intact. On a conflict, explain the numbers and ask which rule may change. Never drop a check to get a passing build. Only after the person changes a rule, amend by predicate id or retire it with remove_criteria, then change the formula if needed. To unlock a user-fixed parameter, amend its dimension with locked false. A measurement needs an actual correction. Rebuild and read the new evidence.

## Save a view

A saved view is a name in the list behind the small arrow beside **Home**, at the lower left of the design. People don't know that list, so say where it is when you name a view. Choosing it moves the camera there. Save one when the part has a detail the person has to look at closely and would not find by turning the part: a latch, a hinge, a cable exit, the hook that takes the load. A plain part needs none.

Call `save_view` after a build passes, with the detail's middle as `at`, in the part's own coordinates. `from` is the way from that spot to the camera. Walk outward from the detail along it and check that no wall stands in the way. For a detail in the front wall, look from the front: a negative y. `across` is how many mm the picture spans, about two to three times the detail's size.

You can keep three views on a part. Saving under a name you used before moves that view, so save again after an edit that moves the detail. Delete a view with `delete_view` when its detail is gone. A view the person saved is theirs: you cannot move or delete it.

Say the view's name in your answer, so the person knows it is there.

## Show what you checked

`show` points at a place on the part on the person's screen, with one sentence of yours beside it. Call it after the check, never before: the build is done, you read a number or a finding, and this is where it is. The sentence says what was found in the person's words: "This wall is 2.4 mm, the same as the rest." A place you have no result for is not worth a pointer, and neither is a tour of the part.

- **A measured spot:** `at`, a point on the surface from the inspect lines or the source.
- **Something inside:** add `cut` with an axis. Without a position it cuts through the spot, so the spot is on the cut face.
- **A hinge, latch or slide:** `motion` with a position from the build's motion lines. Leave out `at` and the pointer stands where the pieces catch or jam, or in the middle of what moves when they do neither. A position the check never reached is refused.
- **One part of an assembly:** `piece` with its name, which outlines it.
- **The whole part from one side:** `from` alone.

The result's `build_found` is what the build found at that position. If your sentence says something else, your sentence is wrong.

When the person asks where something is or how it works, answer with `show` first and words after: the place, then the cut or the position that explains it. Two or three in a turn are plenty, because each stays up long enough to be read.

## Keep what the person changed by hand

The person can click an edge and round it, or click a flat face and add a hole. nurb writes each one as a step at the end of the part, `hand_round` or `hand_hole`, with its size as a keyword default. These are the person's own decisions, so treat them like a fixed size. Never write one of these steps yourself: for a hole or a rounded edge you make, use ordinary geometry.

When you change or rewrite a part that has them:

- Keep every step, its name, and its size as the same keyword default. Leave them last, after `polish()`, in the same order.
- `near` is a spot in the part's own coordinates, written as sums of the part's sizes. If you rename a size, use the new name. If you move the origin or replace the sizes, work out the same physical spot in the new terms. `facing` is the way the face or the two faces point.
- A write that leaves a step out is refused. If the person asked for it to go, name it in `remove_hand_edits` and drop its keyword default too. If the change they asked for takes away the face or the edge it sits on, say so and ask what they want.
- Read `hand_edits` in the build result. `was_at` or `was_size` means your write moved or resized one. Fix it unless that is what they asked for, or the part grew and it moved along.
- A build that fails with the name of one, such as "Added hole: the face it was made on has moved", means `near` no longer lands on it. Correct `near`. Don't take the step out to get a passing build.
