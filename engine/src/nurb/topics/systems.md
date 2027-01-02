functions:
rules: fit_blocked, fit_off_step, fit_loose, fit_height, fit_crowds, fit_unclear
covers: parts that all fit together or onto one thing: hooks on a panel, tiles that lock, boxes that stack, clips on a rail, a grid in a drawer. How the fit is written once, and how each part says where it uses it

## Systems

Use this when somebody wants several parts that go together the same way, invented or around something they own. Say "system" to them, or its name. Never say interface, joint, lattice, pitch, clearance or tolerance: say "how they hold together", "every 20 mm", "your fit". One part that goes into one thing is no system.

**Write the fit once, in the shared file `system.py`.** It has two functions that draw the two shapes, and the constant `SYSTEM` that says how they go together. nurb reads `SYSTEM` without running it, so it is plain text and numbers, nothing worked out.

```python
from build123d import *
from nurb.systems import fit_at, room

STEP = 20.0  # from one small hole to the next
HIGH = 8.0  # how thick a tile is

SYSTEM = {
    "nurb": 1, "whole": "desk", "first": ["fit_test", "tile", "pen_cup"],
    "base": {"name": "Tiles", "how": "printed", "part": "tile"},
    "fits": {
        "foot": {
            "says": "Stands in the small square holes.",
            "gives": "peg", "takes": "peg_hole", "around": "top", "comes": "gives",
            "steps": {"x": "STEP", "y": "STEP"}, "turns": 4, "goes_in": "-z", "stays": "weight",
            "room": {"start": 0.2, "by": 0.05, "of": "gap"},
        },
    },
}

def peg():
    wide = 9 - 2 * room("foot")
    return Pos(0, 0, -2.5) * Box(wide, wide, 5)

def peg_hole():
    return Pos(0, 0, -2) * Box(9, 9, 6)

def top():
    return Pos(0, 0, -HIGH / 2) * Box(STEP, STEP, HIGH)
```

**The frame.** Both shapes stand where they are when everything is in place, in the fit's own axes: +z from the base to the thing that is added, +y up on a wall and away from the person on a desk, +x across. The origin is one place. Things may lie on each other there, so draw a foot where it really rests, with no gap added.

**The fields of SYSTEM.** `whole`: "wall", "drawer", "desk" or "stack". `base`: `None`, or its `name` and `how` ("bought", or "printed" with the `part` that is the base), and `size` as `[across, up]` when known. `first`: the parts to print first, in order.

**When somebody else had the idea,** say so in `invented`. That is for every system built on a known open standard: a grid, a rail or a panel that somebody published for others to build on. It has `by`, only the name of the person or the group; `link` and `label` together, where the idea is shown and what the link says, like "The video"; and `license`, one line with the idea's own license and copyright notice. The page then names them first, and the person as who started the page.

```python
    "invented": {
        "by": "Ada Hoyt", "link": "https://example.com/hexnest", "label": "The video",
        "license": "Hexnest has the MIT license, © 2023 Ada Hoyt",
    },
```

Write only what you know or have looked up, and leave out a link or a license you aren't sure of. Never take `invented` out because the person changed something, and never name the person themselves there. A thing they own and build around, like a shop's panel, is the `base` and needs none.

**The fields of a fit.** Every number can be the name of a measurement or of an UPPER_CASE setting of the same file, so a size stands in one place.

- `gives` draws what goes in: a tab, a hook, a foot, a rail. `takes` draws the hole for it, with the room already in it. `around` draws a piece of the part the hole is in, solid, as thick as it really is; it is needed as soon as one of your parts is the side that gives.
- `comes`: which side is on the thing that is added, "takes" (a holder slides over a bracket; the default) or "gives" (a hook goes into a slot, a cup stands in a tile).
- `steps`: `{"x": 20, "y": 20}`, `{"x": 0}` for anywhere along a rail, two slanted ones as `[[80, 0], [40, 69.282]]`, `{}` for one place only. For half steps write the half one. Or `follows` with the name of another fit, for a holder on a bracket that itself hangs in slots.
- `everywhere`: `True` when the base has one at every step, like studs on a plate or squares in a grid. A part then has to go together with every one under it, also where it names no place.
- `turns`: how many ways round it goes in, 1, 2, 4 or 6. `goes_in`: "-z", "-y", "+y", "-x", "+x", or up to three moves with their length, `[["-z", 12], ["-y", 9]]` for in and then down.
- `stays`: "weight", "friction", "snap", "screw" or "magnet". A snap also needs `bends`, how many mm something can give way.
- `room`: `start`, the steps `by`, and `of`, "gap" when more is looser or "catch" when more holds harder. Call `room("foot")` in the function of the side that is printed, and only on one side, else it counts twice. `play`: what a bought thing gives by itself. `up`: the step in height for things that stack.
- `version` belongs to nurb. Never write or change it.
- **A fit that turns out wrong** is changed with `change_fit`, for all parts at once: the measurement, the setting or the shape. Say first what is off, by how much it adds up over the widest part, and wait for the yes. It answers which prints have to be made again.

**Then each part says where it uses the fit.** Cut or join the shape with the shared functions, never draw it again, and then note it, because `fit_at` itself draws and cuts nothing: `body = fit_at(body, "foot", "gives", (10, 10, 0), count=(2, 2))`. The place is a `Location` or a point in the part's own axes, turned like the fit: for a part that hangs on a wall and is modeled lying down, a `Location(Plane(origin, x_dir=..., z_dir=...))`. `count` goes along x and y, and `every=(4, 1)` leaves places out. A part with both sides, like a tile, calls it once for each side and each turn. One foot that goes into two fits, on the plate and on another bin, names both: `fit_at(body, ("grid", "stack"), "gives", ...)`. When one rim runs round a whole bin, name all its squares: those in the middle may be empty. `overhangs=True` is for a part that reaches over the edge of its base on purpose. `room_steps("foot")` gives the five values for a test print. The piece to try in it lies loose beside it, so return `print_in_place(holes, piece)`, and write on the holes before that. Note only the places in the holes with `fit_at`, because the loose piece stands on nobody's steps.

**nurb checks each build** and the finding says what is in the way, where, and by how much. Fix the part or the shared shape, and never drop the `fit_at` to get rid of a finding. `check_fit` holds the two shapes against each other before any part is there. A finding about the model says nothing about strength, feel or wear: say that the test print settles those. A tile edge that clicks in sideways can't close a gap between three neighbors, and nurb doesn't check that, so say it when you offer one.

**What a part can't be used without** is counted with it in "Print all of it", lies beside it on the print plate, and stands on its card and on its page with a print file of its own. nurb reads it off the fits: what a part hangs on, and the pins and keys that go into it. A fit is for a pin when it has `"steps": {}` and the pin goes on nothing else, so each holder leaves as many places as it takes. For parts that belong together in another way, like a shelf and its two supports, the part's own file has a line of its own beside `IN_USE`, with their file names: `NEEDS = {"shelf_support": 2}`. It counts before the fits, so `NEEDS = {"cap": 0}` is for a place that can stay empty.

**A part of several pieces is one part of the system.** Make an assembly of its pieces, like a shelf of a deck and two supports, and let the assembly say with `fit_at` where it hangs, in its own frame, for all its places together. Then it has one card, one page and one number, its pieces print with it, and nurb counts the brackets it takes. Its pieces are in no list beside it. Leave the brackets themselves out of it. An assembly without `fit_at` only shows parts together, and they stay parts by themselves.

**What goes in a part** tells people what it is for, so a holder is shown with its tool: on its card, on the wall with all the others, and on its page. Draw it in the part's own file or in a shared one, and return `show_with(body, tool)` as the last thing. Draw the thing about as big as it really is, out of a few plain shapes, in the place where it hangs or stands in use, and let it follow the part's own sizes, so that it fits in every saved size too. It keeps a little air round it, or the check says that it runs into the part. Give it a name, `tool.label = "Your hammer"`, and no color: what nobody prints is gray. No brand and no logo. Several things are one `Compound` with one name.

When several parts are shown empty, send all of them in one `draw_in_use`. Nothing else in them may change, and nurb saves nothing while one of them would print differently. A bin, a tray or a shelf says what it is without anything in it: name it in `stays_empty`, unless the person wants it filled.

A flat bottom on pegs hangs in the air while it prints. Let the part widen from each peg at 45 degrees until they meet.

**A system that stands on another person's.** Then its shared file is here as `base_cobble.py`, and nobody edits it. The new system has a `system.py` of its own for what is new, and nurb writes its `base`. Their fits have a name in front, `cobble.foot`. The part that connects both stands on theirs with their own function, `from base_cobble import STEP, stand`, or with `fit_at(body, "cobble.foot", "gives", ...)`, and gives or takes the new fit on top.

Change a fit in the shared file and all parts follow. A part of the project that has nothing to do with the system needs no `fit_at`.
