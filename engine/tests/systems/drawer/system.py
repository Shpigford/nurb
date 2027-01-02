"""A plate with studs in a drawer, and bins that stand on it in steps of half a big square."""

from build123d import Box, Pos
from nurb.systems import room

STEP = 15.0  # from one stud to the next
STUD = 8.0
TALL = 3.0

SYSTEM = {
    "nurb": 1, "whole": "drawer", "first": ["base_plate"],
    "base": {"name": "Base plate", "how": "printed", "part": "base_plate", "size": [300, 210]},
    "fits": {
        "stud": {
            "says": "Sits on the studs of the base plate.", "gives": "stud", "takes": "stud_hole", "around": "bottom", "steps": {"x": "STEP", "y": "STEP"}, "everywhere": True, "turns": 4,
            "goes_in": "-z", "stays": "weight", "room": {"start": 0.25, "by": 0.05, "of": "gap"},
        },
    },
}


def stud():
    return Pos(0, 0, TALL / 2) * Box(STUD, STUD, TALL)


def bottom():
    return Pos(0, 0, 3) * Box(STEP - 1, STEP - 1, 6)


def stud_hole():
    wide = STUD + 2 * room("stud")
    return Pos(0, 0, (TALL + 0.4) / 2 - 0.05) * Box(wide, wide, TALL + 0.5)
