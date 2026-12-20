functions:
covers: using less filament, making a part lighter or cheaper to print, a percentage to save

## Using less filament

For an open construction choice, read `design-choices` and use `compare_designs` before committing to a shape. Compare an infilled body with a purposeful opening or simple web when the inside is free. Small cutouts add perimeters and can cost more filament. Preserve vents, grip, load paths, sizes, protected faces and any pattern the person chose.

For an existing part with adjustable thickness, call `reduce_filament`. It tries thinner steps, rebuilds each one, checks it and compares the two weights from the person's own slicer. Never edit walls by hand to save filament, estimate a weight from volume, or lower the walls or infill in the print settings to reach the goal.

**Choose what may shrink.** Name one to three parameters that only carry plastic: a wall, a floor, a rib, a solid core. Never name a size that only sets a color's area or depth, or where a region prints stronger. Put the one that matters least first. Stop each at a size that still prints and does its job, 1.2 mm or more for an ordinary wall on a 0.4 mm nozzle. Leave out anything measured, anything the person asked for, and walls around a screw, magnet or snap. If the part has no such parameter, say so and offer to add one as its own edit first.

**A thinner wall moves one of its sides.** The tool protects the outside shape, every round hole and slot, and the inside: each surface set back from the outline, such as a pocket, its floor, or the inner corner of a bracket. A square opening counts as the inside, so pin its size before letting the inside change. If both sides are protected, an ordinary wall cannot change and the answer says which size would move. Ask one physical question, such as "Can the inside be 1 mm wider?" Then call again with that side in `can_change`. Never assume it. Pin the sizes that matter with `pin_spec` first, because a pinned requirement holds whatever `can_change` says.

**Ask or save.** "Make this use 20% less filament" is a request, so send the 20 and `apply: true`. "Could this be lighter?" is a question, so send `apply: false`, give both weights and wait. With a target it stops at the first step that reaches it. Without one it goes as far as the limits and checks allow.

**Say what the slicer said.** Give both weights in grams and the sizes that changed. The original stays in History. If the goal was out of reach, say how much was possible and name the limit in `blocked_by`, and do not save a smaller cut without asking. If the outcome is `unverified`, say the saving could not be checked and why. Repeat every line of `not_checked` that matters to this part.

**Strength is not checked.** If the part holds weight, say so before the person prints it. If they gave a limit for how far it may bend, send `max_flex_mm`. Only a setup with a tested estimate can pass, and there are none yet, so expect nothing to change and say why. Never treat a lighter part as strong enough.
