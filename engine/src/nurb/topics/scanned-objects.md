functions: scanned
covers: a holder, mount, cover or clamp made for a scanned object or a maker's STEP model: outline, envelope, fit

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
