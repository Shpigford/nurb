functions:
covers: a system of somebody's own around a thing they have, like a panel, a rail, a drawer, a table edge or a crate: the drawing with the places where things can hold on, and their own hook for it

## Around something they have

They have a thing, and want their own parts for it. The order, so that something is on the screen early:

1. **Which thing is it?** A photo, a link, a name, a scan or a few sizes will do. A product gets `ask_found`, with a photo and the sizes below. A thing without a maker, like a table or a crate, gets `ask_measurement` for two or three sizes, with an honest guess. For a scan or a STEP file use `add_object` and `profile_object`.
2. **In the same turn, `show_base`.** It draws the thing from the sizes as they are, found or guessed, with the places where something can hold on. Look at its picture beside their photo. Then end your turn. After the yes nurb asks for the size that decides the hook, and draws the thing anew with what they type.
3. **Their own hook, in two or three ways:** `read_guide(topic="own-system")` and `offer_joints`. What it takes from the thing comes from `base`, so it is checked against what they see.

Never copy a hook that somebody sells. Work out from the thing what can hold on, and draw that.

**Which size decides?** The one the hook has to grip or pass: the thickness of the sheet at a slot, the lip of the edge, the inside width of a drawer. Mark that one with `decides_fit`. Say in one sentence why. How much room there is behind a panel matters as much: a hook that hits the wall never goes in.

**Ask for two sizes, three at most.** Nobody measures a whole panel. How far apart its holes are follows from what is published and from their photo: a panel 16 in wide with 15 slots across has them every inch, because makers take round steps. Count, work it out, and put it in `BASE` as a setting like `STEP = 25.4  # from the photo and its width`, with the count that the photo shows. The drawing beside their photo then says whether it is right. Sizes that change nothing about the hook, like how long a table is, you guess the same way.

### base.py

`BASE` is plain text and numbers, and nurb reads it without running it. A number can be the name of a size: `"slot_spacing"`. The thing is drawn the way it is used: on a wall `+y` is up and `+z` points at the person. In a drawer, on a desk or for a stack `+z` is up and `+y` points away from them. `z` is 0 where something sits on it: the front of a panel, the top of a table, the floor of a drawer.

- `whole`: `"wall"`, `"drawer"`, `"desk"` or `"stack"`. `draws`: the function that returns the whole thing. `link`: its page, when it has one.
- `places`: one to three kinds. `what` and `says` are for the person. `takes` names a function that draws the hole, `gives` one that draws a piece of the edge or rail that something holds on to. Both are drawn at the origin, and `first` says where the first one is. `steps` and `count` say how it goes on. `"steps": {"x": 0}` is anywhere along it, without a count. A place that is there once has neither.
- `facts`: up to three more sizes that matter for a hook.

nurb cuts every hole that `takes` itself, counts the places and says the distances. So draw the thing without them, and compare the picture with their photo. A second kind of hole, like the round ones between the slots, is a second place.

A panel with slots:

```python
from build123d import Box, Pos
from nurb import measured

BASE = {
    "name": "Slotted steel panel", "whole": "wall", "draws": "panel",
    "places": [{"what": "Slots", "says": "Any of them can carry a hook", "takes": "slot", "first": [-160, -160, 0], "steps": {"x": "slot_spacing", "y": "slot_spacing"}, "count": [9, 9]}],
    "facts": [{"what": "Behind it", "size": "room_behind", "says": "Room for a hook, up to the wall"}],
}
THICK, WIDE, TALL = measured("sheet_thickness"), measured("slot_width"), measured("slot_length")


def slot():
    return Box(WIDE, TALL, 4 * THICK)


def panel():
    return Pos(0, 0, -THICK / 2) * Box(400, 400, THICK)
```

The edge of a table. A clamp goes on anywhere along it, so it gives. A rail and the rim of a crate are the same:

```python
from build123d import Box, Pos
from nurb import measured

BASE = {
    "name": "Table", "whole": "desk", "draws": "table",
    "places": [{"what": "Front edge", "says": "A clamp can sit anywhere along it", "gives": "edge", "steps": {"x": 0}}],
    "facts": [{"what": "Table top", "size": "table_thickness", "says": "A clamp has to open this wide"}],
}
THICK = measured("table_thickness")


def edge():
    return Pos(0, 20, -THICK / 2) * Box(60, 40, THICK)


def table():
    return Pos(0, 200, -THICK / 2) * Box(700, 400, THICK)
```

A drawer. It takes something once, and that is its whole floor. A grid for it is a base plate of their own that lies in there, with a `room` that lets it in:

```python
from build123d import Box, Pos
from nurb import measured

BASE = {
    "name": "Kitchen drawer", "whole": "drawer", "draws": "drawer",
    "places": [{"what": "Its floor", "says": "A plate or boxes stand here and can't slide", "takes": "inside"}],
    "facts": [{"what": "Inside", "size": ["drawer_width", "drawer_depth"], "says": "From wall to wall"}, {"what": "Room above", "size": "drawer_height", "says": "Up to the rim"}],
}
WIDE, DEEP, HIGH = measured("drawer_width"), measured("drawer_depth"), measured("drawer_height")


def inside():
    return Pos(0, 0, HIGH / 2 + 0.5) * Box(WIDE, DEEP, HIGH + 1)


def drawer():
    return Pos(0, 0, HIGH / 2 - 6) * Box(WIDE + 24, DEEP + 24, HIGH + 12)
```

### From there to the hook

The source of every way takes the shapes and sizes of the thing from `base`, and `SYSTEM` says that it isn't printed. What enters `gives`: a hook gives and the slot takes, the edge of a table gives and the mouth of a clamp takes. `around` is a small piece of what has the hole, solid where the hole is, at its true thickness: the sheet for a slot, the jaws for a clamp. `steps` are the names that `BASE` has. A hook for the panel above:

```python
from build123d import Box, Pos
from base import TALL, THICK, WIDE, slot
from nurb.systems import room

SYSTEM = {
    "nurb": 1, "whole": "wall", "first": ["fit_test"], "base": {"name": "Slotted steel panel", "how": "bought"},
    "fits": {"hook": {
        "says": "Goes into a slot and drops.", "gives": "hook", "takes": "slot", "around": "sheet", "comes": "gives", "steps": {"x": "slot_spacing", "y": "slot_spacing"},
        "goes_in": [["-z", 6], ["-y", 6]], "stays": "weight", "room": {"start": 0.3, "by": 0.1, "of": "gap"},
    }},
}


def sheet():
    return Pos(0, 0, -THICK / 2) * Box(30, 40, THICK)


def hook(gap=None):
    """The neck stands on the lower end of the slot, and the tongue behind the sheet reaches below it."""
    back = -THICK - (room("hook") if gap is None else gap)
    neck = Pos(0, -TALL / 2 + 4, back / 2) * Box(WIDE - 0.6, 8, -back)
    return neck + Pos(0, -TALL / 2 + 1, back - 1.2) * Box(WIDE - 0.6, 14, 2.4)
```

The first of its `pieces` is `fit_at(sheet() - slot(), "hook", "takes", (0, 0, 0))`, so they see it on their own thing, and the second is the hook with a small holder on it.

The ways are different ideas, like a hook that goes in and drops, two halves that a screw pulls together, or a peg that turns, and each has to fit in the room behind the thing. The first piece of the picture is always a small piece of the thing itself. When only one way can work, offer that one and say why.

When they couldn't measure the size that decides, the test print tries it on the real thing before anything else is printed.
