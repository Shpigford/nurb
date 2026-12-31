"""A pretend rail on a wall, with clips that go on from the front anywhere along it."""

from build123d import Box, Pos
from nurb import measured
from nurb.systems import room

SYSTEM = {
    "nurb": 1, "whole": "wall", "first": ["clip"],
    "base": {"name": "Aluminum rail", "how": "bought", "size": [420, "rail_height"]},
    "fits": {
        "rail": {
            "says": "Clips on anywhere along the rail.", "gives": "rail_section", "takes": "clip_space", "steps": {"x": 0}, "goes_in": "-z", "stays": "snap", "bends": 1.0,
            "room": {"start": 0.6, "by": 0.15, "of": "catch"},
        },
    },
}

HIGH = measured("rail_height")
GAP = 0.2


def rail_section(long=60):
    """A narrow back on the wall and a wider head in front of it, which the clip reaches behind."""
    return Pos(0, 0, 3) * Box(long, HIGH - 8, 6) + Pos(0, 0, 7.5) * Box(long, HIGH, 3)


def clip_space(long=60):
    """The head with a little room, and in front of the wall a mouth that is narrower by the catch on both sides."""
    head = Pos(0, 0, 7.5) * Box(long, HIGH + 2 * GAP, 3 + 2 * GAP)
    return head + Pos(0, 0, 3) * Box(long, HIGH - 2 * room("rail"), 6 + 0.1)
