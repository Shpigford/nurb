"""Squares with round corners and slopes at 45 degrees. A foot lies on the slopes of its square, with no gap at all."""

from build123d import Box, Pos, RectangleRounded, extrude

STEP = 40.0
DEEP = 4.0

SYSTEM = {
    "nurb": 1, "whole": "drawer", "first": ["plate"],
    "base": {"name": "Plate", "how": "printed", "part": "plate"},
    "fits": {
        "square": {"says": "Drops into a square of the plate.", "gives": "foot", "takes": "square", "around": "piece", "comes": "gives", "steps": {"x": "STEP", "y": "STEP"}, "everywhere": True, "turns": 4},
        "stack": {"says": "Stands in the rim of the bin below.", "gives": "foot", "takes": "square", "around": "piece", "comes": "gives", "steps": {"x": "STEP", "y": "STEP"}, "turns": 4},
    },
}


def foot():
    """Its top is level with the top of the plate."""
    return extrude(RectangleRounded(STEP - 2, STEP - 2, 5), -DEEP, taper=45)


def square():
    return foot()


def piece():
    return Pos(0, 0, -DEEP / 2) * Box(STEP, STEP, DEEP)
