"""A battery in a soft bag grows with the years: its place has room for that, and nothing that could go into it."""

import pytest

from nurb import battery_kinds, battery_room

HEAD = """from nurb import *
from nurb.electronics import *

HERE = [("test", "test")]
CELL = component("Lithium battery with a plug", pins={"red": supply(4.2, empty=3.0, gives=500, end="ph2"), "black": ground(end="ph2")}, sources=HERE, battery={"kind": "lithium", "mah": 500, "charge": 500, "protected": True})
BOARD = component("A board", pins={"BAT": need(low=3.4, high=6.0), "GND": ground()}, sources=HERE)

def box(high):
    return Pos(0, 0, high / 2) * Box(40, 50, high + 4) - Pos(0, 0, high / 2) * Box(29.6, 36.6, high)
"""
CASES = {
    "with room": ("pack, box(6.2)", None),
    "no room": ("pack, box(5.05)", "battery_room"),
    "a screw at its edge": ("pack, box(6.2), made(Pos(15.9, 0, 9) * Cylinder(1, 14), 'bought', 'M2 x 14 mm screw')", "battery_screw"),
    "a screw that points at it": ("pack, box(6.2), made(Pos(0, 0, 11) * Cylinder(1, 8), 'bought', 'M2 x 8 mm screw')", "battery_screw"),
    "a screw well away": ("pack, box(6.2), made(Pos(19, 24, 9) * Cylinder(1, 8), 'bought', 'M2 x 8 mm screw')", None),
    "a board on it": ("pack, box(8), device(BOARD, Pos(0, 0, 6.5) * Box(20, 20, 1.6), called='board')", "battery_room battery_sharp"),
    "a wall between": ("pack, box(6.2), device(BOARD, Pos(0, 0, 9) * Box(20, 20, 1.6), called='board')", None),
}


@pytest.mark.parametrize("name", CASES)
@pytest.mark.parametrize("turned", ["", "Rot(0, 90, 0) * "])
def test_the_place_of_a_battery(name, turned, monkeypatch):
    from nurb import builder  # noqa: F401

    monkeypatch.setattr(battery_kinds, "OPEN", True)
    body, rule = CASES[name]
    space = {}
    exec(f"{HEAD}\n@assembly\ndef thing():\n    pack = device(CELL, Pos(0, 0, 2.5) * Box(29, 36, 5), called='cell')\n    return {body}\n", space)
    shape = space["thing"]()
    if turned:  # the same in a case that stands up, seen by turning what is measured
        import numpy as np

        from nurb import held

        turn = np.array([[0, 0, 1, 3.0], [0, 1, 0, 0], [-1, 0, 0, 0]], dtype=float)
        pieces = held._pieces(shape)
        for piece in pieces:
            piece.solid = piece.solid.transform(turn)
            piece.box = np.reshape(piece.solid.bounding_box(), (2, 3))
        found = battery_room.findings(shape, pieces)
    else:
        found = battery_room.findings(shape)
    assert {one.rule for one in found} == set((rule or "").split()), found
