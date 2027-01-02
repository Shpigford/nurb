"""Boxes that stack, with nothing under them."""

from build123d import Box, Pos
from nurb.systems import room

UNIT = 60.0  # one square
HIGH = 20.0  # one step in height
WALL = 2.4
DEEP = 4.0

SYSTEM = {
    "nurb": 1, "whole": "stack", "base": None, "first": ["box"],
    "fits": {
        "stack": {
            "says": "The foot of a box drops into the rim below.", "gives": "foot", "takes": "rim", "around": "top", "comes": "gives", "steps": {"x": "UNIT", "y": "UNIT"}, "turns": 4,
            "goes_in": "-z", "stays": "weight", "up": "HIGH", "room": {"start": 0.3, "by": 0.1, "of": "gap"},
        },
    },
}

INSIDE = UNIT - 1 - 2 * WALL


def foot():
    wide = INSIDE - 2 * room("stack")
    return Pos(0, 0, -DEEP / 2) * Box(wide, wide, DEEP)


def top():
    return Pos(0, 0, -5) * Box(UNIT - 1, UNIT - 1, 10)


def rim():
    return Pos(0, 0, -DEEP / 2) * Box(INSIDE, INSIDE, DEEP + 1)
