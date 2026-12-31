functions:
covers: ready-made ways for the pieces of a system to hold each other, each complete and tried: a puzzle edge, a loose key, feet on pegs, a foot that clicks, a rail with clips, a slide with a stop, magnets at the side and under a bin

## Ways to hold

Each of these passes nurb's check as it stands. Take one, change its sizes and its pieces for this wish, or draw your own when none does the job well. They are a start and no list to choose from: never name them to the person as nurb's ways, and say what a way does for *them*. `from nurb.systems import` brings the shapes: `wedge`, `bow`, `foot`, `click_foot`, `click_rim`, `prongs`, `prong_slot`, `rail_head`, `rail_clip`, `slide` and `disc`. Each is drawn at the origin as it is in place, and with a gap it is the hole for itself.

Every way is `source`, then `pieces`. The word in brackets is what `tried` in `offer_joints` calls it.

### Drops in from above and can't slide apart (`puzzle_edge`)

```python
from build123d import *
from nurb.systems import fit_at, room, wedge

SIDE = 60.0  # one tile
HIGH = 8.0  # how thick it is

SYSTEM = {
    "nurb": 1, "whole": "desk", "first": ["fit_test", "tile"], "base": {"name": "Tiles", "how": "printed", "part": "tile"},
    "fits": {"edge": {
        "says": "Drops in from above and can't slide apart.", "gives": "tab", "takes": "tab_hole", "around": "edge",
        "steps": {"x": "SIDE", "y": "SIDE"}, "goes_in": "-z", "stays": "weight", "room": {"start": 0.25, "by": 0.05, "of": "gap"},
    }},
}

def tab():
    return wedge(12, 18, 7, HIGH)

def tab_hole(gap=None):
    return wedge(12, 18, 7, HIGH, room("edge") if gap is None else gap)

def edge():
    return Pos(8, 0, HIGH / 2) * Box(16, SIDE, HIGH)
```

```python
from system import *

def tile():
    body = Pos(SIDE / 2, SIDE / 2, HIGH / 2) * Box(SIDE, SIDE, HIGH)
    body = body - Pos(0, SIDE / 2, 0) * tab_hole() + Pos(SIDE, SIDE / 2, 0) * tab()
    body = fit_at(body, "edge", "takes", (0, SIDE / 2, 0))
    return fit_at(body, "edge", "gives", (SIDE, SIDE / 2, 0))

def pieces():
    return [tile(), Pos(SIDE, 0, 0) * tile()]
```

A real tile has the same on its other two sides, a quarter turn round: `Location((x, 0, 0), (0, 0, 90))`.

### Clicks in from the side (`side_click`)

```python
from build123d import *
from nurb.systems import fit_at, prong_slot, prongs, room

SIDE = 60.0
HIGH = 8.0

SYSTEM = {
    "nurb": 1, "whole": "desk", "first": ["fit_test", "tile"], "base": {"name": "Tiles", "how": "printed", "part": "tile"},
    "fits": {"edge": {
        "says": "Pushes in from the side and clicks.", "gives": "arms", "takes": "slot", "around": "edge",
        "steps": {"x": "SIDE", "y": "SIDE"}, "goes_in": "-x", "stays": "snap", "bends": 0.5, "room": {"start": 0.4, "by": 0.1, "of": "catch"},
    }},
}

def arms(catch=None):
    return prongs(14, 12, 2.4, 3.2, room("edge") if catch is None else catch)

def slot():
    return prong_slot(14, 12, 2.4, 3.2, 0.9)

def edge():
    return Pos(10, 0, HIGH / 2) * Box(20, SIDE, HIGH)
```

```python
from system import *

def tile():
    body = Pos(SIDE / 2, SIDE / 2, HIGH / 2) * Box(SIDE, SIDE, HIGH)
    body = body - Pos(0, SIDE / 2, 0) * slot() + Pos(SIDE, SIDE / 2, 0) * arms()
    body = fit_at(body, "edge", "takes", (0, SIDE / 2, 0))
    return fit_at(body, "edge", "gives", (SIDE, SIDE / 2, 0))

def pieces():
    return [tile(), Pos(SIDE, 0, 0) * tile()]
```

The arms lie inside the tile's thickness, so the slot is closed above and below and nothing lifts out. Tell them that a tile in the middle of others doesn't come out by itself.

### Flat edges, held by a loose key (`loose_key`)

```python
from build123d import *
from nurb.systems import bow, fit_at, room

SIDE = 60.0
HIGH = 8.0

SYSTEM = {
    "nurb": 1, "whole": "desk", "first": ["fit_test", "tile", "key"], "base": {"name": "Tiles", "how": "printed", "part": "tile"},
    "fits": {"key": {
        "says": "A small key pressed in from above holds two tiles.", "gives": "key", "takes": "key_hole", "around": "both", "comes": "gives",
        "steps": {"x": "SIDE", "y": "SIDE"}, "turns": 2, "goes_in": "-z", "stays": "friction", "room": {"start": 0.15, "by": 0.05, "of": "gap"},
    }},
}

def key():
    return bow(6, 13, 8, 5)

def key_hole(gap=None):
    return bow(6, 13, 8, 5, room("key") if gap is None else gap)

def both():
    return Pos(0, 0, -HIGH / 2) * Box(30, 30, HIGH)
```

```python
from system import *

def tile():
    body = Pos(SIDE / 2, SIDE / 2, -HIGH / 2) * Box(SIDE, SIDE, HIGH)
    body = body - Pos(0, SIDE / 2, 0) * key_hole() - Pos(SIDE, SIDE / 2, 0) * key_hole()
    return fit_at(body, "key", "takes", (0, SIDE / 2, 0), count=(2, 1))

def pieces():
    return [tile(), Pos(SIDE, 0, 0) * tile(), Pos(SIDE, SIDE / 2, 0) * fit_at(key(), "key", "gives", (0, 0, 0))]
```

### Stands on a grid, and goes anywhere on it (`peg_grid`)

```python
from build123d import *
from nurb.systems import fit_at, foot, room

STEP = 20.0  # from one peg to the next
FLOOR = 6.0  # how thick a bin is at its bottom

SYSTEM = {
    "nurb": 1, "whole": "drawer", "first": ["fit_test", "plate", "bin"], "base": {"name": "Plate", "how": "printed", "part": "plate"},
    "fits": {"peg": {
        "says": "Sits on the pegs of the plate.", "gives": "peg", "takes": "peg_hole", "around": "bottom", "steps": {"x": "STEP", "y": "STEP"}, "everywhere": True, "turns": 4,
        "goes_in": "-z", "stays": "weight", "room": {"start": 0.25, "by": 0.05, "of": "gap"},
    }},
}

def peg():
    return Pos(0, 0, 4) * foot(9, 9, 4)

def peg_hole(gap=None):
    gap = room("peg") if gap is None else gap
    return Pos(0, 0, 1.65) * Box(9 + 2 * gap, 9 + 2 * gap, 5.3)

def bottom():
    return Pos(0, 0, FLOOR / 2) * Box(STEP, STEP, FLOOR)
```

```python
from system import *

def plate(across=3, along=2):
    body = Pos(across * STEP / 2, along * STEP / 2, -1.5) * Box(across * STEP, along * STEP, 3)
    body += [Pos((i + 0.5) * STEP, (j + 0.5) * STEP, 0) * peg() for i in range(across) for j in range(along)]
    return fit_at(body, "peg", "gives", (STEP / 2, STEP / 2, 0), count=(across, along))

def bin_(across, along, high):
    wide, long = across * STEP - 0.6, along * STEP - 0.6
    body = Pos(across * STEP / 2, along * STEP / 2, high / 2) * Box(wide, long, high)
    body -= Pos(across * STEP / 2, along * STEP / 2, FLOOR + high / 2) * Box(wide - 4, long - 4, high)
    body -= [Pos((i + 0.5) * STEP, (j + 0.5) * STEP, 0) * peg_hole() for i in range(across) for j in range(along)]
    return fit_at(body, "peg", "takes", (STEP / 2, STEP / 2, 0), count=(across, along))

def pieces():
    return [plate(), bin_(1, 2, 26), Pos(STEP, 0, 0) * bin_(2, 1, 18)]
```

### Clicks into the one below and stays when it is lifted (`click_stack`)

```python
from build123d import *
from nurb.systems import click_foot, click_rim, fit_at, room

UNIT = 50.0  # one box
WALL = 2.4
IN = UNIT - 0.4 - 2 * WALL - 0.4  # the foot, inside the rim of the box below
DEEP = 4.0

SYSTEM = {
    "nurb": 1, "whole": "stack", "first": ["fit_test", "box"], "base": None,
    "fits": {"stack": {
        "says": "Clicks into the box below.", "gives": "foot_", "takes": "rim", "around": "top", "comes": "gives", "steps": {"x": "UNIT", "y": "UNIT"}, "turns": 2,
        "goes_in": "-z", "stays": "snap", "bends": 0.5, "up": 5, "room": {"start": 0.4, "by": 0.1, "of": "catch"},
    }},
}

def foot_(catch=None):
    return click_foot(IN, IN, DEEP, room("stack") if catch is None else catch)

def rim():
    return click_rim(IN, IN, DEEP, 0.9)

def top():
    return Pos(0, 0, -10) * Box(UNIT - 0.4, UNIT - 0.4, 20) - Pos(0, 0, -14) * Box(IN - 1, IN - 1, 20)
```

```python
from system import *

def box(high):
    body = Pos(0, 0, high / 2) * Box(UNIT - 0.4, UNIT - 0.4, high) + foot_()
    body -= Pos(0, 0, high / 2 + 2) * Box(IN - 3, IN - 3, high)
    body -= Pos(0, 0, high) * rim()
    body = fit_at(body, "stack", "takes", (0, 0, high))
    return fit_at(body, "stack", "gives", (0, 0, 0))

def pieces():
    return [box(25), Pos(0, 0, 25) * box(25)]
```

Hollow a box only above its foot, so the foot stays whole. A real box widens at 45 degrees from the foot, or its bottom hangs in the air.

### Clicks onto a rail from the front, anywhere along it (`rail_clip`)

```python
from build123d import *
from nurb.systems import fit_at, rail_clip, rail_head, room

HIGH = 30.0  # the rail

SYSTEM = {
    "nurb": 1, "whole": "wall", "first": ["fit_test", "rail", "hook"], "base": {"name": "Rail", "how": "printed", "part": "rail"},
    "fits": {"rail": {
        "says": "Clicks on from the front, anywhere along the rail.", "gives": "head", "takes": "mouth", "around": "clip", "steps": {"x": 0},
        "goes_in": "-z", "stays": "snap", "bends": 1.0, "room": {"start": 0.6, "by": 0.15, "of": "catch"},
    }},
}

def head(long=40):
    return rail_head(long, HIGH)

def mouth(catch=None, long=60):
    return rail_clip(long, HIGH, room("rail") if catch is None else catch)

def clip(wide=20):
    return Pos(0, 0, 7) * Box(wide, HIGH + 6, 9)
```

```python
from system import *

def rail():
    return fit_at(head(70), "rail", "gives", (0, 0, 0))

def hook():
    body = clip() + Pos(0, -HIGH / 2, 21) * Box(20, 5, 20) + Pos(0, -HIGH / 2 + 5, 29) * Box(20, 12, 4)
    return fit_at(body - mouth(), "rail", "takes", (0, 0, 0))

def pieces():
    return [rail(), hook()]
```

### Slides down from above and rests on a stop (`slide_down`)

```python
from build123d import *
from nurb.systems import fit_at, room, slide

STEP = 40.0  # from one plate to the next
BACK = 7.0  # how thick a holder is at the wall

SYSTEM = {
    "nurb": 1, "whole": "wall", "first": ["fit_test", "strip", "holder"], "base": {"name": "Strip", "how": "printed", "part": "strip"},
    "fits": {"slide": {
        "says": "Slides down onto the plate and can't tip forward.", "gives": "key_plate", "takes": "channel", "around": "back", "steps": {"x": "STEP"},
        "goes_in": "-y", "stays": "weight", "room": {"start": 0.25, "by": 0.05, "of": "gap"},
    }},
}

def key_plate():
    return slide(12, 18, 4, 30)

def channel(gap=None):
    return slide(12, 18, 4, 30, room("slide") if gap is None else gap)

def back():
    return Pos(0, 0, BACK / 2) * Box(30, 40, BACK)
```

```python
from system import *

def strip():
    body = Pos(STEP / 2, 0, -2) * Box(2 * STEP, 40, 4) + key_plate() + Pos(STEP, 0, 0) * key_plate()
    return fit_at(body, "slide", "gives", (0, 0, 0), count=(2, 1))

def holder():
    body = back() + Pos(0, -17, 22) * Box(30, 6, 30) - channel()
    return fit_at(body, "slide", "takes", (0, 0, 0))

def pieces():
    return [strip(), holder()]
```

### Held side by side by magnets (`side_magnets`)

```python
from build123d import *
from nurb.systems import disc, fit_at, room

STEP = 40.0
HIGH = 14.0

SYSTEM = {
    "nurb": 1, "whole": "drawer", "first": ["fit_test", "bin"], "base": None,
    "fits": {"magnet": {
        "says": "A round magnet in each side pulls two bins together.", "gives": "magnet", "takes": "magnet_hole", "around": "sides", "comes": "gives",
        "steps": {"x": "STEP", "y": "STEP"}, "turns": 2, "goes_in": "-x", "stays": "magnet", "room": {"start": 0.1, "by": 0.05, "of": "gap"},
    }},
}

def magnet():
    return disc(8, 6)  # two of 3 mm, one glued into each side

def magnet_hole(gap=None):
    return disc(8, 6, room("magnet") if gap is None else gap)

def sides():
    return Pos(-10, 0, 0) * Box(20, 20, HIGH)  # the one it goes into, coming from +x
```

```python
from system import *

def bin_():
    body = Pos(STEP / 2, STEP / 2, HIGH / 2) * Box(STEP, STEP, HIGH) - Pos(STEP / 2, STEP / 2, HIGH / 2 + 2) * Box(STEP - 12, STEP - 12, HIGH)
    body = body - Pos(0, STEP / 2, HIGH / 2) * magnet_hole() - Pos(STEP, STEP / 2, HIGH / 2) * magnet_hole()
    body = fit_at(body, "magnet", "takes", (STEP, STEP / 2, HIGH / 2))
    return fit_at(body, "magnet", "takes", Location((0, STEP / 2, HIGH / 2), (0, 0, 180)))  # the magnet comes in from the other side here

def pieces():
    return [bin_(), Pos(STEP, 0, 0) * bin_(), Pos(STEP, STEP / 2, HIGH / 2) * fit_at(magnet(), "magnet", "gives", (0, 0, 0))]
```

### Drops into a plate and is pulled down by magnets (`magnet_foot`)

One magnet is glued into each foot and one into the plate under it, both flat with their face. The foot keeps the bin in its place, and the magnets only pull. Say to glue all of them the same way round: test each against the last one first.

```python
from build123d import *
from nurb.systems import disc, fit_at, room

STEP = 30.0  # from one square of the plate to the next
DEEP = 1.6  # how far a foot goes in
MAGNET = 8.1  # an 8 mm magnet with room to glue it in
THICK = 3.1  # one magnet, 3 mm

SYSTEM = {
    "nurb": 1, "whole": "drawer", "first": ["fit_test", "plate", "bin"], "base": {"name": "Plate", "how": "printed", "part": "plate"},
    "fits": {"foot": {
        "says": "Drops into its square, and magnets keep it there.", "gives": "foot", "takes": "foot_hole", "around": "square", "comes": "gives",
        "steps": {"x": "STEP", "y": "STEP"}, "turns": 4, "goes_in": "-z", "stays": "magnet", "room": {"start": 0.2, "by": 0.05, "of": "gap"},
    }},
}

def tapered(wide):
    return Rot(180, 0, 0) * extrude(Rectangle(wide, wide), DEEP, taper=45)  # so a foot prints without support

def magnet_pair():
    return Pos(0, 0, -DEEP) * Rot(0, 90, 0) * disc(MAGNET, 2 * THICK)  # two holes, one up into the foot and one down into the plate

def foot():
    return tapered(STEP - 2) - magnet_pair()

def foot_hole(gap=None):
    wide = STEP - 2 + 2 * (room("foot") if gap is None else gap)
    return tapered(wide) + Pos(0, 0, 0.5) * Box(wide, wide, 1) + magnet_pair()  # and open above the plate

def square():
    return Pos(0, 0, -3.5) * Box(STEP, STEP, 7)
```

```python
from system import *

def base_plate(across=3, along=2):
    body = Pos(STEP * across / 2, STEP * along / 2, -3.5) * Box(STEP * across, STEP * along, 7)
    for x in range(across):
        for y in range(along):
            body -= Pos(STEP * (x + 0.5), STEP * (y + 0.5), 0) * foot_hole()
    return fit_at(body, "foot", "takes", (STEP / 2, STEP / 2, 0), count=(across, along))

def bin_(across=1, along=1, high=24):
    wide, long = STEP * across - 0.4, STEP * along - 0.4
    body = Pos(STEP * across / 2, STEP * along / 2, high / 2) * (Box(wide, long, high) - Pos(0, 0, 4) * Box(wide - 3, long - 3, high))
    for x in range(across):
        for y in range(along):
            at = Pos(STEP * (x + 0.5), STEP * (y + 0.5), 0)
            body = body + at * foot() - at * magnet_pair()
    return fit_at(body, "foot", "gives", (STEP / 2, STEP / 2, 0), count=(across, along))

def pieces():
    return [base_plate(), bin_(1, 2, 26), Pos(STEP, 0, 0) * bin_(2, 1, 18)]
```
