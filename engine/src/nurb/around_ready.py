"""Things that many people have, drawn by nurb from a few sizes: a panel with slots, a bar or a rod on a wall, the edge of a table, a
crate, a drawer. An agent names the kind and the sizes as well as it knows them, so there is a picture within seconds, and only what
is none of these needs a base.py of its own. What comes out is an ordinary base.py: the agent can read it and change it.

The hooks of the guide (topics/around-something.md) take their sizes and shapes from it by these names, so they don't change."""

import math

# What a question is called where the name of the size isn't what somebody would say.
LABELS = {
    "slot_width": "How wide one hole is", "slot_length": "How tall one hole is", "slot_spacing": "From hole to hole", "slot_spacing_up": "From hole to hole, upward",
    "sheet_thickness": "How thick the panel is", "room_behind": "Room behind it", "room_below": "Room underneath",
    "drawer_width": "How wide it is inside", "drawer_depth": "How deep it is inside", "drawer_height": "How high it is inside",
}

# The hook of the guide that is tried on each, for `offer_joints`.
WAYS = {"panel": "slot_hook", "bar": "bar_hook", "rod": "rod_hook", "edge": "edge_clamp", "crate": "rim_saddle", "drawer": "peg_grid"}

HEAD = "from build123d import *\nfrom nurb import measured\n\n"

# kind: (what it is, {size: (guess in mm, where to measure, why)}, the file). The sizes that decide the hook come first.
KINDS = {
    "panel": (
        "a flat panel on a wall with holes or slots in rows",
        {
            "sheet_thickness": (1.5, "Across the edge of the panel, or at one of its holes.", "The hook has to reach round it."),
            "slot_width": (5, "Across one hole, side to side.", "The hook has to go through."),
            "slot_length": (15, "The same hole from top to bottom.", "The hook goes in there and drops."),
            "slot_spacing": (40, "From the left side of one hole to the left side of the next.", "Wide things hang in several holes."),
            "slot_spacing_up": (40, "From the top of one hole to the top of the one above it.", "Tall things hang in several rows."),
            "room_behind": (12, "From the back of the panel to the wall.", "The hook needs room there."),
        },
        '''BASE = {
    "name": @name, "link": @link, "whole": "wall", "draws": "panel",
    "places": [@places],
    "facts": [{"what": "Thickness", "size": "sheet_thickness", "says": "A hook reaches round it"}, {"what": "Behind it", "size": "room_behind", "says": "Room for a hook, up to the wall"}],
}
THICK, WIDE, TALL, BEHIND = measured("sheet_thickness"), measured("slot_width"), measured(@tall), measured("room_behind")
STEP, STEP_UP = measured("slot_spacing"), measured(@step_up)
ACROSS, UP = @across, @up  # how many holes there are
ROUND = @round  # a round hole, or a slot


def slot():
    """One hole, right through. Its middle is the origin, and the front of the panel is at z=0."""
    return Cylinder(WIDE / 2, 4 * THICK) if ROUND else Box(WIDE, TALL, 4 * THICK)


def sheet():
    """A piece of the panel round one hole, without the hole."""
    return Pos(0, 0, -THICK / 2) * Box(WIDE + 24, TALL + 24, THICK)


def panel():
    return Pos((ACROSS - 1) * STEP / 2, (UP - 1) * STEP_UP / 2, -THICK / 2) * Box(ACROSS * STEP, UP * STEP_UP, THICK)
''',
    ),
    "bar": (
        "a flat bar or strip on a wall with room behind it, like a kitchen rail",
        {
            "bar_thickness": (4, "Across the bar, from its front to its back.", "The hook goes over it."),
            "bar_height": (30, "From its lower edge to its upper edge.", "The hook holds on below as well."),
            "room_behind": (15, "From the back of the bar to the wall.", "The hook needs room there."),
        },
        '''BASE = {
    "name": @name, "link": @link, "whole": "wall", "draws": "whole_bar",
    "places": [{"what": "The bar", "says": "A hook can hang anywhere along it", "gives": "bar", "steps": {"x": 0}}],
    "facts": [{"what": "Thickness", "size": "bar_thickness", "says": "A hook reaches over it"}, {"what": "Behind it", "size": "room_behind", "says": "Room for a hook, up to the wall"}],
}
THICK, HIGH, BEHIND = measured("bar_thickness"), measured("bar_height"), measured("room_behind")


def bar(long=60):
    """A piece of the bar. Its front is at z=0 and its upper edge at y=0."""
    return Pos(0, -HIGH / 2, -THICK / 2) * Box(long, HIGH, THICK)


def whole_bar():
    ends = [Pos(x, -HIGH / 2, -THICK - BEHIND / 2) * Box(12, HIGH * 0.6, BEHIND) for x in (-230, 230)]
    return bar(500) + ends
''',
    ),
    "rod": (
        "a round rod or tube on a wall, like a towel rail",
        {
            "rod_thickness": (12, "Across the rod.", "The hook goes round it."),
            "room_behind": (30, "From the back of the rod to the wall.", "The hook needs room there."),
        },
        '''BASE = {
    "name": @name, "link": @link, "whole": "wall", "draws": "whole_rod",
    "places": [{"what": "The rod", "says": "A hook can hang anywhere along it", "gives": "rod", "steps": {"x": 0}}],
    "facts": [{"what": "Thickness", "size": "rod_thickness", "says": "A hook reaches round it"}, {"what": "Behind it", "size": "room_behind", "says": "Room for a hook, up to the wall"}],
}
THICK, BEHIND = measured("rod_thickness"), measured("room_behind")


def rod(long=60):
    """A piece of the rod. Its middle is the origin."""
    return Rot(0, 90, 0) * Cylinder(THICK / 2, long)


def whole_rod():
    ends = [Pos(x, 0, -(THICK / 2 + BEHIND) / 2) * Cylinder(THICK * 0.45, THICK / 2 + BEHIND) for x in (-230, 230)]
    return rod(500) + ends
''',
    ),
    "edge": (
        "the edge of a table, a desk or a shelf",
        {
            "edge_thickness": (25, "From the top to the underside, at the edge.", "What holds on there has to open that wide."),
            "room_below": (100, "From the edge back to the first thing under the top, like a rail or a drawer.", "So deep can it reach under there."),
        },
        '''BASE = {
    "name": @name, "link": @link, "whole": "desk", "draws": "top",
    "places": [{"what": "The front edge", "says": "A clamp can sit anywhere along it", "gives": "edge", "steps": {"x": 0}}],
    "facts": [{"what": "Thickness", "size": "edge_thickness", "says": "A clamp has to open that wide"}, {"what": "Free underneath", "size": "room_below", "says": "So far can it reach under there"}],
}
THICK, UNDER = measured("edge_thickness"), measured("room_below")


def edge(long=60, deep=40):
    """A piece of the edge. Its top is at z=0 and its front at y=0."""
    return Pos(0, deep / 2, -THICK / 2) * Box(long, deep, THICK)


def top():
    return edge(700, 400) + Pos(0, (UNDER + 400) / 2, -THICK - 25) * Box(600, 400 - UNDER, 50) if UNDER < 360 else edge(700, 400)
''',
    ),
    "crate": (
        "a crate or an open box with a rim",
        {
            "rim_thickness": (10, "Across the upper edge of the side.", "What hangs there reaches over it."),
            "crate_width": (400, "Along the front, outside.", "So much fits side by side."),
            "crate_depth": (300, "From front to back, outside.", "So much fits along the short side."),
            "crate_height": (220, "From the table up to the rim, outside.", "So long can something hang."),
        },
        '''BASE = {
    "name": @name, "link": @link, "whole": "desk", "draws": "crate",
    "places": [{"what": "The rim", "says": "Something can hang anywhere along it", "gives": "rim", "steps": {"x": 0}}],
    "facts": [{"what": "Thickness", "size": "rim_thickness", "says": "What hangs there reaches over it"}, {"what": "Crate", "size": ["crate_width", "crate_depth", "crate_height"], "says": "Wide, deep and high, outside"}],
}
THICK, WIDE, DEEP, HIGH = measured("rim_thickness"), measured("crate_width"), measured("crate_depth"), measured("crate_height")


def rim(long=60, down=40):
    """A piece of the front board. Its upper edge is at z=0 and its front at y=0."""
    return Pos(0, THICK / 2, -down / 2) * Box(long, THICK, down)


def crate():
    inside = Pos(0, DEEP / 2, -HIGH / 2 + THICK) * Box(WIDE - 2 * THICK, DEEP - 2 * THICK, HIGH)
    return Pos(0, DEEP / 2, -HIGH / 2) * Box(WIDE, DEEP, HIGH) - inside
''',
    ),
    "drawer": (
        "a drawer, or another flat space with walls round it",
        {
            "drawer_width": (300, "Inside, from the left wall to the right wall.", "Everything in it adds up to that."),
            "drawer_depth": (450, "Inside, from the front to the back.", "Everything in it adds up to that."),
            "drawer_height": (80, "From the floor to the lowest thing above it when it's shut.", "Nothing may stand higher."),
        },
        '''BASE = {
    "name": @name, "link": @link, "whole": "drawer", "draws": "drawer",
    "places": [{"what": "The floor", "says": "What stands here can't slide past the walls", "takes": "inside"}],
    "facts": [{"what": "Inside", "size": ["drawer_width", "drawer_depth"], "says": "From wall to wall"}, {"what": "Room above", "size": "drawer_height", "says": "Up to the lowest thing over it"}],
}
WIDE, DEEP, HIGH = measured("drawer_width"), measured("drawer_depth"), measured("drawer_height")


def inside():
    """All the room there is. The floor is at z=0, and the middle of it is the origin."""
    return Pos(0, 0, HIGH / 2 + 0.5) * Box(WIDE, DEEP, HIGH + 1)


def drawer():
    return Pos(0, 0, HIGH / 2 - 6) * Box(WIDE + 24, DEEP + 24, HIGH + 12)
''',
    ),
}


def same(kind, given, now):
    """{size: the one it is by itself}: a round hole has one size, and holes as far apart up as across have one distance. Somebody who
    measures one of the two has measured both. `given` is what the agent says, `now` what is written down."""
    pairs = {"slot_length": "slot_width", "slot_spacing_up": "slot_spacing"} if kind == "panel" else {}
    size = lambda name: given.get(name, now.get(name))  # noqa: E731
    return {name: of for name, of in pairs.items() if size(of) is not None and size(name) in (None, size(of))}


def fitting(way, source, numbers):
    """The numbers at the top of a tried way as this thing needs them. `source` is its base.py, `numbers` its sizes."""
    if way != "slot_hook" or not {"slot_width", "sheet_thickness"} <= set(numbers) or "ROUND = True" not in source and "slot_length" not in numbers:
        return {}
    hole = numbers["slot_width"] * 0.78 if "ROUND = True" in source else numbers["slot_length"] - 0.4
    return {"DROP": round(min(5.0, 0.4 * hole), 1), "IN": float(max(10, math.ceil(numbers["sheet_thickness"] + 5)))}


def source(kind, name, link=None, count=None, between=False, one=()):
    """The base.py of one of these. `one` is what `same` said."""
    across, up = count or (10, 8)
    tall, step_up = ("slot_width" if "slot_length" in one else "slot_length"), ("slot_spacing" if "slot_spacing_up" in one else "slot_spacing_up")
    grid = f'"steps": {{"x": "slot_spacing", "y": "{step_up}"}}'
    places = f'{{"what": "Holes", "says": "Any of them can carry a hook", "takes": "slot", {grid}, "count": [{across}, {up}]}}'
    if between and across > 1 and up > 1:
        places += f', {{"what": "Holes between", "says": "The same, half a step aside", "takes": "slot", "first": ["slot_spacing/2", "{step_up}/2", 0], {grid}, "count": [{across - 1}, {up - 1}]}}'
    text = KINDS[kind][2]
    for word, value in (("@name", repr(name)), ("@link", repr(link)), ("@places", places), ("@tall", f'"{tall}"'), ("@step_up", f'"{step_up}"'), ("@round", str("slot_length" in one)), ("@across", str(across)), ("@up", str(up))):
        text = text.replace(word, value)
    return HEAD + text
