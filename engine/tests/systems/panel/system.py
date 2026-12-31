"""A bought steel sheet with slots, hooks that go in and down, and holders that slide onto the hooks."""

from build123d import Box, Polygon, Pos, extrude
from nurb import measured
from nurb.systems import room

SYSTEM = {
    "nurb": 1, "whole": "wall", "first": ["bracket"],
    "base": {"name": "Slotted panel", "how": "bought"},
    "fits": {
        "slot": {
            "says": "The bracket hooks into one slot of the panel.", "gives": "hook", "takes": "panel_slot", "around": "sheet", "comes": "gives",
            "steps": {"x": "slot_spacing", "y": 60}, "goes_in": [["-z", 12], ["-y", 9]], "stays": "weight", "play": 0.35,
        },
        "slide": {
            "says": "A holder slides down onto the bracket.", "gives": "bracket_plate", "takes": "channel", "around": "back", "follows": "slot", "goes_in": "-y", "stays": "weight",
            "room": {"start": 0.25, "by": 0.05, "of": "gap"},
        },
    },
}

THICK = 1.5


def sheet():
    return Pos(0, 0, -THICK / 2) * Box(24, 56, THICK)


def panel_slot():
    return Box(3, 25, 8)


def hook():
    """Its neck lies at the bottom of the slot, and the tongue behind the sheet reaches below that."""
    neck = Pos(0, -8.5, -1.2) * Box(2.4, 8, 2.4)
    return neck + Pos(0, -13, -3.2) * Box(2.4, 17, 2.4)


def _plate(wide, deep, long):
    return extrude(Polygon((-6 - wide, 0), (6 + wide, 0), (10 + wide, 4 + deep), (-10 - wide, 4 + deep), align=None), long)


def bracket_plate(long=25):
    """Wider in front, so nothing comes off to the front. It stands from y = -12.5 to 12.5."""
    from build123d import Rot

    return Pos(0, long / 2, 0) * Rot(90, 0, 0) * _plate(0, 0, long)


def back():
    """Of a holder: open below, and with its stop above."""
    return Pos(0, 2, 4) * Box(25, 29, 8)


def channel(long=25):
    from build123d import Rot

    return Pos(0, long / 2 + 0.2, 0) * Rot(90, 0, 0) * _plate(room("slide"), 0.2, long + 1.2)
