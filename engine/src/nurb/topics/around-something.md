functions:
covers: a system of somebody's own around a thing they have, like a panel, a rail, a rod, a drawer, a table edge or a crate: its drawing with the places where things can hold on, and hooks for each that are tried

## Around something they have

They have a thing, and want their own parts for it. Something is on the screen within seconds, and they measure two sizes, three at most:

1. **`show_base` with `ready`, first of all.** Name the kind and guess its sizes from their words, their photo or their link. A thing without a maker, like a crate or a table: `ask` for the two sizes that decide, and end your turn. A scan or a STEP file: read its sizes off with `add_object` and `profile_object`, write them down with `record_measurement`, and then draw it.
2. **A product: then look it up,** and call `ask_found` with the same names for its sizes, `decides_fit` on the one the hook grips. How far apart holes are follows from what is published and from the photo: a panel 16 in wide with 15 slots across has them every inch, because makers take round steps. Nobody measures a whole panel. End your turn. After the yes nurb asks for the size that decides, and draws the thing anew with what they type.
3. **Their hook, in two or three ways,** as soon as no card waits: `offer_joints` with the names, one of them with `tried` when it fits.

**Which size decides?** The one the hook has to grip or pass: the thickness of the sheet at a slot, the lip of the edge, the inside of a drawer. How much room there is behind a panel matters as much: a hook that hits the wall never goes in. When they can't measure it, the test print tries it on the real thing before anything else is printed.

Never copy a hook that somebody sells. Work out from the thing what can hold on, and draw that.

### Ways to hold on to it

The thing is bought, so `SYSTEM` says `"how": "bought"`, and its shapes come from `base`: never draw them again. The first of the `pieces` is always a small piece of the thing itself, with `fit_at` like any other, and it stays gray. Then comes what holds on, with a small hook or tray on it. What enters `gives`: a hook gives and the slot takes; a bar, an edge or a rim gives and the mouth that goes over it takes. `room` is on the side you print. The ways are different ideas: goes in and drops, a peg that turns, two halves that a screw pulls together, a clip that snaps under. When only one can work, offer that one and say why.

Each of these is `source`, `pieces` and its test print, and passes nurb's check as it stands. Start from the one for this thing. What they hang on it is a second fit only when things go on and off the hook by themselves.

#### Goes into a slot and drops (`slot_hook`)

For a panel. `DROP` is how far it drops: at most 0.4 of `PASS`, or the neck gets too thin, so 2 mm in ordinary pegboard. `IN` is the thickness and 5 mm more. With `tried` nurb sets both. When holes are as far apart up as across, there is only `slot_spacing`: then `steps` has it twice.

```python
from build123d import *
from base import BEHIND, ROUND, TALL, THICK, WIDE, sheet, slot
from nurb.systems import fit_at, room

DROP = 5.0  # how far it drops
IN = 10.0  # how far it goes in
NECK = 0.6 * WIDE if ROUND else WIDE - 0.6  # side to side, and what goes through the hole at once
PASS = 0.78 * TALL if ROUND else TALL - 0.4

SYSTEM = {
    "nurb": 1, "whole": "wall", "first": ["fit_test", "hook"], "base": {"name": "Panel", "how": "bought"},
    "fits": {"hook": {
        "says": "Goes into a hole and drops.", "gives": "tongue", "takes": "slot", "around": "sheet", "comes": "gives",
        "steps": {"x": "slot_spacing", "y": "slot_spacing_up"}, "goes_in": [["-z", "IN"], ["-y", "DROP"]], "stays": "weight", "room": {"start": 0.3, "by": 0.15, "of": "gap"},
    }},
}

def tongue(gap=None):
    """The neck stands on the lower end of the hole, and the tongue behind the sheet reaches below it."""
    gap, thick, low = room("hook") if gap is None else gap, min(3.0, BEHIND - 2), -PASS / 2
    neck = Pos(0, low + (PASS - DROP) / 2, -(THICK + gap) / 2) * Box(NECK, PASS - DROP, THICK + gap)
    return neck + Pos(0, low + PASS / 2 - DROP, -THICK - gap - thick / 2) * Box(NECK, PASS, thick)
```

```python
from system import *

def holder():
    left = Pos(-NECK / 2, 0, 0)  # flush with the hook on this side, which is the one it prints on
    body = left * Pos(10, -8, 2.5) * Box(20, TALL + 22, 5) + tongue()
    body += left * Pos(10, -TALL / 2 - 14, 16) * Box(20, 6, 26) + left * Pos(10, -TALL / 2 - 10, 27) * Box(20, 14, 4)
    return fit_at(body, "hook", "gives", (0, 0, 0))

def pieces():
    return [fit_at(sheet() - slot(), "hook", "takes", (0, 0, 0)), holder()]
```

```python
from nurb import *
from nurb.systems import fit_at, room_steps
from system import *

@part
def fit_test():
    body, places = Part(), []
    for n, gap in enumerate(room_steps("hook")):
        at = Pos(24 * n, 0, 0) * Rot(0, -90, 0)  # on its side, so the hook lies in the layers
        grip = Pos(0, 0, 7) * Box(NECK, TALL + 16, 14)
        body += at * (grip + tongue(gap))
        body = add_text(body, str(n + 1), (at * Pos(NECK / 2, 0, 7) * Rot(0, 90, 0) * Rectangle(12, 10)).face(), size=8)
        places.append(at)
    for at in places:
        body = fit_at(body, "hook", "gives", at)
    return body
```

#### Hangs over a bar (`bar_hook`)

```python
from build123d import *
from base import HIGH, THICK, bar
from nurb.systems import fit_at, room

LIP = 12.0  # how far it reaches down behind the bar

SYSTEM = {
    "nurb": 1, "whole": "wall", "first": ["fit_test", "hook"], "base": {"name": "Rail", "how": "bought"},
    "fits": {"bar": {
        "says": "Hangs over the bar, anywhere along it.", "gives": "bar", "takes": "mouth", "around": "back", "steps": {"x": 0},
        "goes_in": "-y", "stays": "weight", "room": {"start": 0.4, "by": 0.15, "of": "gap"},
    }},
}

def mouth(gap=None, long=80):
    gap = room("bar") if gap is None else gap
    return Pos(0, -HIGH / 2 - 20, -(THICK + gap) / 2) * Box(long, HIGH + 40, THICK + gap)

def back(wide=20):
    """What goes over the bar, solid: the lip behind it is 3 mm thick."""
    low, front = -THICK - 4.5, 5
    return Pos(0, (5 - LIP) / 2, (low + front) / 2) * Box(wide, LIP + 5, front - low) + Pos(0, (5 - HIGH) / 2, front / 2) * Box(wide, HIGH + 5, front)
```

```python
from system import *

def holder():
    body = back() - mouth() + Pos(0, -HIGH + 3, 16) * Box(20, 6, 24) + Pos(0, -HIGH + 8, 26) * Box(20, 16, 4)
    return fit_at(body, "bar", "takes", (0, 0, 0))

def pieces():
    return [fit_at(bar(), "bar", "gives", (0, 0, 0)), holder()]
```

```python
from nurb import *
from nurb.systems import fit_at, room_steps
from system import *

@part
def fit_test():
    body, places = Part(), []
    for n, gap in enumerate(room_steps("bar")):
        at = Pos((THICK + 24) * n, 0, 10) * Rot(0, -90, 0)  # on its side, so the lip bends along its layers
        one = back() + Pos(0, -HIGH / 2, 6) * Box(20, 12, 12)
        body += at * (one - mouth(gap))
        body = add_text(body, str(n + 1), (at * Pos(10, -HIGH / 2, 6) * Rot(0, 90, 0) * Rectangle(10, 9)).face(), size=7.5)
        places.append(at)
    for at in places:
        body = fit_at(body, "bar", "takes", at)
    return body
```

A rod's test print is the same with `top()` and a grip in front of it.

#### Hangs over a rod (`rod_hook`)

```python
from build123d import *
from base import THICK, rod
from nurb.systems import fit_at, room

SYSTEM = {
    "nurb": 1, "whole": "wall", "first": ["fit_test", "hook"], "base": {"name": "Rod", "how": "bought"},
    "fits": {"rod": {
        "says": "Hangs over the rod, anywhere along it.", "gives": "rod", "takes": "mouth", "around": "top", "steps": {"x": 0},
        "goes_in": "-y", "stays": "weight", "room": {"start": 0.4, "by": 0.15, "of": "gap"},
    }},
}

def mouth(gap=None, long=80):
    r = THICK / 2 + (room("rod") if gap is None else gap)
    return Rot(0, 90, 0) * Cylinder(r, long) + Pos(0, -THICK, 0) * Box(long, 2 * THICK, 2 * r)

def top(wide=20):
    """What goes over the rod, solid: the wall round it is 4 mm thick."""
    r = THICK / 2 + 5
    return Rot(0, 90, 0) * Cylinder(r, wide) + Pos(0, -THICK / 4, 0) * Box(wide, THICK / 2, 2 * r)
```

```python
from system import *

def holder():
    front = THICK / 2 + 2.5
    body = top() + Pos(0, -20, front) * Box(20, 40, 5) + Pos(0, -37, front + 14) * Box(20, 6, 26) + Pos(0, -32, front + 25) * Box(20, 16, 4)
    return fit_at(body - mouth(), "rod", "takes", (0, 0, 0))

def pieces():
    return [fit_at(rod(), "rod", "gives", (0, 0, 0)), holder()]
```

#### Sits over a rim (`rim_saddle`)

For a crate, an open box or a board that stands on its edge.

```python
from build123d import *
from base import THICK, rim
from nurb.systems import fit_at, room

DOWN = 24.0  # how far it reaches down on both sides

SYSTEM = {
    "nurb": 1, "whole": "desk", "first": ["fit_test", "hook"], "base": {"name": "Crate", "how": "bought"},
    "fits": {"rim": {
        "says": "Sits over the rim, anywhere along it.", "gives": "rim", "takes": "mouth", "around": "saddle", "steps": {"x": 0},
        "goes_in": "-z", "stays": "weight", "room": {"start": 0.3, "by": 0.15, "of": "gap"},
    }},
}

def mouth(gap=None, long=80):
    gap = room("rim") if gap is None else gap
    return Pos(0, THICK / 2, -DOWN) * Box(long, THICK + 2 * gap, 2 * DOWN)

def saddle(wide=20):
    """What goes over the rim, solid: 4 mm on each side of it."""
    return Pos(0, THICK / 2, (4 - DOWN) / 2) * Box(wide, THICK + 10, DOWN + 4)
```

```python
from system import *

def holder():
    body = saddle() - mouth() + Pos(0, -16, 3 - DOWN) * Box(20, 24, 6) + Pos(0, -26, 9 - DOWN) * Box(20, 4, 18)
    return fit_at(body, "rim", "takes", (0, 0, 0))

def pieces():
    return [fit_at(rim(), "rim", "gives", (0, 0, 0)), holder()]
```

```python
from nurb import *
from nurb.systems import fit_at, room_steps
from system import *

@part
def fit_test():
    body, places = Part(), []
    for n, gap in enumerate(room_steps("rim")):
        at = Pos(-56 * (n % 2), (THICK + 34) * (n // 2), 0) * Rot(0, -90, 0)  # on its side, so it bends along its layers, and in two rows for a small printer
        one = saddle() + Pos(0, -9, 2 - DOWN / 2) * Box(20, 12, DOWN + 4)
        body += at * (one - mouth(gap))
        body = add_text(body, str(n + 1), (at * Pos(10, -9.5, 2 - DOWN / 2) * Rot(0, 90, 0) * Rectangle(12, 9)).face(), size=7.5)
        places.append(at)
    for at in places:
        body = fit_at(body, "rim", "takes", at)
    return body
```

#### Goes round an edge, held by a screw (`edge_clamp`)

For a table or a shelf. An M5 screw from below cuts its own thread and presses against the underside.

```python
from build123d import *
from base import THICK, edge
from nurb.systems import fit_at, room

DEEP = 30.0  # how far it reaches over the top

SYSTEM = {
    "nurb": 1, "whole": "desk", "first": ["fit_test", "hook"], "base": {"name": "Table", "how": "bought"},
    "fits": {"edge": {
        "says": "Goes round the edge, and a screw holds it.", "gives": "edge", "takes": "mouth", "around": "jaws", "steps": {"x": 0},
        "goes_in": "+y", "stays": "screw", "room": {"start": 0.6, "by": 0.3, "of": "gap"},
    }},
}

def mouth(gap=None, long=80):
    gap = room("edge") if gap is None else gap
    return Pos(0, 50, -(THICK + gap) / 2) * Box(long, 100, THICK + gap)

def jaws(wide=24):
    """What goes round the edge, solid: 4 mm over it, 10 mm under it for the screw."""
    return Pos(0, (DEEP - 8) / 2, (4 - THICK - 12) / 2) * Box(wide, DEEP + 8, THICK + 16)
```

```python
from system import *

def holder():
    body = jaws() - mouth() - Pos(0, 20, -THICK - 8) * Cylinder(2.25, 20)
    body += Pos(0, -18, -THICK - 9) * Box(24, 24, 6) + Pos(0, -28, -THICK - 3) * Box(24, 4, 18)
    return fit_at(body, "edge", "takes", (0, 0, 0))

def pieces():
    return [fit_at(edge(), "edge", "gives", (0, 0, 0)), holder()]
```

```python
from nurb import *
from nurb.systems import fit_at, room_steps
from system import *

@part
def fit_test():
    body, places = Part(), []
    for n, gap in enumerate(room_steps("edge")):
        turned = n % 2  # back to back, so nothing lies in another one's mouth
        at = Pos((THICK + 24) * (n // 2) + (THICK + 8) * turned, -42 * turned, 12) * Rot(0, 0, 180 * turned) * Rot(0, -90, 0)
        one = jaws() + Pos(0, -11, (4 - THICK - 12) / 2) * Box(24, 8, THICK + 16)
        body += at * (one - mouth(gap) - Pos(0, 20, -THICK - 8) * Cylinder(2.25, 20))
        body = add_text(body, str(n + 1), (at * Pos(12, -7.5, -10) * Rot(0, 90, 0) * Rectangle(13, 12)).face(), size=8)
        places.append(at)
    for at in places:
        body = fit_at(body, "edge", "takes", at)
    return body
```

**A drawer** needs a plate or boxes of their own that lie in there: the `peg_grid` of the page `ways-to-hold` is a `tried` way for it, with `STEP` for the bins. `from base import DEEP, WIDE` has the inside, and the plate is that less 1 mm. Bigger than their printer? Then it is several plates side by side.

### The first set and its test print

As on the page `own-system`, but there is no base to print: `fit_test`, then one useful part. `first` in SYSTEM has these two. The real thing is there to try with, so the test print is five loose pieces with a number each, and no sixth one. Say where to try them: in one hole, over the rim. Take the hook from `system`, draw what they want on it, and put `fit_at` on the finished part. It prints lying on its side, so the hook lies in the layers and nothing hangs in the air: everything is flush with that side, and the last line turns it, like `return Rot(0, -90, 0) * fit_at(body, "rim", "takes", (0, 0, 0))`. Something wide with a hook in two holes gets the hook in the layers too, or a chamfer of 45 degrees under it.

### A thing that is none of the kinds

`source` in place of `ready` is a `base.py` of your own. `BASE` is plain text and numbers, and nurb reads it without running it. A number can be the name of a size: `"slot_spacing"`, or `"slot_spacing/2"` in `first`. The thing is drawn the way it is used: on a wall `+y` is up and `+z` points at the person. In a drawer, on a desk or for a stack `+z` is up and `+y` points away from them. `z` is 0 where something sits on it.

- `whole`: `"wall"`, `"drawer"`, `"desk"` or `"stack"`. `draws`: the function that returns the whole thing. `link`: its page, when it has one.
- `places`: one to three kinds. `what` and `says` are for the person. `takes` names a function that draws the hole, `gives` one that draws a piece of the edge or rail that something holds on to. Both are drawn at the origin, and `first` says where the first one is. `steps` and `count` say how it goes on. `"steps": {"x": 0}` is anywhere along it, without a count. A place that is there once has neither.
- `facts`: up to three more sizes that matter for a hook.

nurb cuts every hole that `takes` itself, so draw the thing without them. A scan is never drawn itself, because it isn't closed: take its sizes. A closed file can be: `load_mesh("meshes/thing.stl")`. A tube with a groove on top:

```python
from build123d import Box, Pos
from nurb import measured

BASE = {
    "name": "Tent rail", "whole": "wall", "draws": "rail",
    "places": [{"what": "The groove", "says": "Something can slide in anywhere", "takes": "groove", "steps": {"x": 0}}],
    "facts": [{"what": "Groove", "size": "groove_width", "says": "What goes in there is thinner"}],
}
OPEN = measured("groove_width")


def groove(long=60):
    return Pos(0, 0, -3) * Box(long, OPEN, 8)


def rail():
    return Pos(0, 0, -10) * Box(500, 24, 20)
```
