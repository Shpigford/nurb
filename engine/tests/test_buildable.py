"""What nobody can put together is told, and what only looks hard isn't: a false alarm sends an agent to repair a design that works."""

import pathlib

import pytest

from nurb import buildable, builder

EXAMPLES = pathlib.Path(__file__).resolve().parents[1] / "examples"
BOX = "Box(80, 60, 40) - Box(74, 54, 34)"
LEAN = "Pos(0, 0, 60) * Rot(-20, 0, 0)"
SLOT = f"Pos(0, 10, 20) * Box(140, 90, 40) - {LEAN} * Box(100.6, 6.6, 101)"
SIGN = f"{LEAN} * (Box(100, 6, 90) - [Pos(x, 0, z) * Rot(90, 0, 0) * Cylinder(3, 9) for x in range(-40, 41, 10) for z in range(0, 41, 10)])"
DESIGNS = {
    "a board in a shut box": (f"[{BOX}, made(Box(50, 40, 2), 'bought', 'Circuit board')]", ["no_way_in"]),
    "a panel in a frame of one piece": ("[Box(300, 200, 20) - Box(260, 160, 30) - Box(272, 172, 6.4), Box(270, 170, 6)]", ["no_way_in"]),
    "something in the air": ("[Box(80, 80, 10), Pos(0, 0, 55) * Box(10, 10, 100), Pos(25, 0, 60) * Box(20, 20, 20)]", ["hangs_in_air"]),
    # It has room to lie anywhere in there, and a slot that is too short for it.
    "a loose board in a box with a slot": ("[Box(84, 64, 44) - Box(74, 54, 34) - Box(30, 90, 6), made(Box(50, 40, 2), 'bought', 'Circuit board')]", ["no_way_in"]),
    "a loose board with parts on it": ("[Box(84, 64, 44) - Box(74, 54, 34) - Box(30, 90, 6), made(Box(50, 40, 2) + Pos(10, 5, 3) * Box(12, 12, 6) - Pos(20, 15, 0) * Cylinder(1.5, 9), 'bought', 'Circuit board')]", ["no_way_in"]),
    "a loose board in a box with a slot for it": ("[Box(84, 64, 44) - Box(74, 54, 34) - Box(56, 90, 6), made(Box(50, 40, 2), 'bought', 'Circuit board')]", []),
    # The same box in two halves, in an order that nobody has to find.
    "a board in a box of two": (f"[({BOX}) & Pos(0, 0, -10) * Box(90, 90, 20), ({BOX}) & Pos(0, 0, 10) * Box(90, 90, 20), made(Box(50, 40, 2) + Box(4, 4, 34), 'bought', 'Circuit board')]", []),
    "a board behind a catch": ("[Box(60, 50, 20) - Pos(0, 0, 5) * Box(51, 41, 20) + Pos(25, 0, 9) * Box(3, 8, 2), made(Box(50, 40, 2), 'bought', 'Circuit board')]", []),
    "a key that goes in and along": ("[Pos(0, 0, 15) * Box(110, 40, 30) - Pos(20, 0, 27) * Box(24, 24, 40) - Pos(-8, 0, 12) * Box(80, 24, 10) - Pos(-8, 0, 25) * Box(80, 10, 30), "
                                     "Pos(-34, 0, 0) * (Pos(0, 0, 12) * Box(22, 23, 9.2) + Pos(0, 0, 26) * Box(9, 9, 24) + Pos(0, 0, 40) * Cylinder(11, 6))]", []),
    "a sign in a slot that leans": (f"[{SLOT}, {SIGN}]", []),
    "a sign in a slot that goes through": (f"[{SLOT.replace('101)', '300)')}, {SIGN}]", []),
    "a coin in a slot that leans": (f"[{SLOT}, {LEAN} * Rot(90, 0, 0) * Cylinder(50, 6)]", []),
    # That they are in one place is told by `clashes`. They still come apart the way the tenon points.
    "a tenon drawn into a post without its mortise": ("[Box(40, 40, 200), Pos(70, 0, 0) * Box(120, 30, 30)]", []),
    "a lid shown lifted": ("[Box(60, 60, 20), Pos(0, 0, 15) * Box(20, 20, 10), Pos(0, 0, 60) * Box(60, 60, 3)]", []),
    "one that hangs on a wall": ("[Box(20, 20, 200), Pos(30, 0, 0) * Box(40, 20, 20), Pos(70, 0, 60) * Box(10, 20, 10), obstacle(Pos(0, 15, 0) * Box(400, 10, 400), 'Wall')]", []),
}


@pytest.mark.parametrize("what", DESIGNS)
def test_only_what_nobody_can_put_together_is_told(tmp_path, what):
    pieces, told = DESIGNS[what]
    (tmp_path / "parts").mkdir()
    path = tmp_path / "parts" / "thing.py"
    path.write_text(f"from nurb import *\n\n@assembly\ndef thing():\n    return {pieces}\n")
    assert [f.rule for f in buildable.findings(builder.build(path)[0])] == told


def test_a_large_design_is_looked_at_as_well(tmp_path):
    """It was left out from sixty pieces on, and nobody was told."""
    (tmp_path / "parts").mkdir()
    path = tmp_path / "parts" / "thing.py"
    path.write_text(f"from nurb import *\n\n@assembly\ndef thing():\n    return [{BOX}, Box(50, 40, 2), *[Pos(100 + 30 * (n % 9), 30 * (n // 9), 0) * Box(20, 20, 40) for n in range(80)]]\n")
    [told] = [f for f in buildable.findings(builder.build(path)[0]) if f.rule == "no_way_in"]
    assert told.value == 2


def test_clips_that_are_turned_in_are_no_alarm():
    """Taken apart without a clock, this example was called impossible to put together: each clip goes through its seat and is turned behind the board."""
    shape = builder.build(EXAMPLES / "pegboard" / "parts" / "tool_holder_on_board.py")[0]
    assert not [f for f in buildable.findings(shape) if f.rule == "no_way_in"]
