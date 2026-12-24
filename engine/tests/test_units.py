"""The unit of a size, read from the source: said only when every use agrees, and never guessed."""

import pytest

from nurb import edit, units

HEAD = "from nurb import *\n\nIN = 25.4\n{more}\n@part\ndef thing({args}):\n{body}\n"


def read(body, args="width=30.0, ply=0.75", more=""):
    return units.written(HEAD.format(more=more, args=args, body="\n".join(f"    {line}" for line in body.split("\n"))))


@pytest.mark.parametrize("body, more", [
    ("return Box(width * IN, 9, ply * 25.4)", ""),
    ("w, t = width * IN, ply * IN\nreturn Box(w - 2 * t, 9, t)", ""),
    ("inner = width - 2 * ply\nif width < 3:\n    reject(f'{width} in is too narrow')\nreturn Box(inner * IN, 9, IN * ply)", ""),
    ("return Box(mm(width), 9, mm(ply / 2))", "def mm(x):\n    return x * IN\n"),
    ("u = 25.4\nreturn Box(width * u, 9, max(ply, 0.5) * u)", ""),
])
def test_a_size_turned_into_mm_wherever_it_is_used_is_in_inches(body, more):
    assert read(body, more=more) == {"width": 25.4, "ply": 25.4}


def test_build123d_s_own_inch_is_one():
    assert units.written("from nurb import *\nfrom build123d import IN\n\n@part\ndef thing(width=30.0):\n    return Box(width * IN, 9, 9)\n") == {"width": 25.4}


@pytest.mark.parametrize("body, more", [
    # As it is in one place and turned into mm in another.
    ("return Box(width * IN, width, ply * IN) + Box(9, 9, ply)", ""),
    # Through what this can't follow use by use.
    ("return Box(mm(width), 9, mm(ply))", "mm = lambda x: x * IN\n"),
    ("a, b = map(mm, (width, ply))\nreturn Box(a, 9, b)", "def mm(x):\n    return x * IN\n"),
    ("s = [v * IN for v in (width, ply)]\nreturn Box(s[0], 9, s[1])", ""),
    ("job = Job(width, ply)\nreturn job.box()", "class Job:\n    def __init__(self, a, b):\n        self.a, self.b = a, b\n    def box(self):\n        return Box(self.a * IN, 9, self.b * IN)\n"),
    ("d = {'w': width, 't': ply}\nreturn Box(d['w'] * IN, 9, d['t'] * IN)", ""),
    ("return board(width, ply)", "from system import board\n"),
    ("return Box(width * 2.54 * 10, 9, ply * 10)", ""),
    ("foot = 12 * IN\nreturn Box(width * foot, 9, ply * foot)", ""),
    ("width = width * IN\nply *= IN\nreturn Box(width, 9, ply)", ""),
    ("import math\nreturn Box(math.prod([width, IN]), 9, math.prod([ply, IN]))", ""),
])
def test_a_size_that_is_not_certain_is_left_alone(body, more):
    assert read(body, more=more) == {}


def test_a_length_that_never_meets_an_inch_is_in_mm():
    body = "side = Box(width, depth, plywood) - Pos(0, 0, reach) * Cylinder(IN / 8, 3 * IN)\nif width - 2 * plywood < 60:\n    reject('too narrow')\nreturn (side - Pos(count * 5, 0, 0) * Box(slope * depth, 1, 1)).rotate(Axis.X, lean)"
    args = "width=762.0, depth=203.2, plywood=18.0, reach=12.0, slope=0.5, lean=10.0, count=3, length_in=4.0"
    # A share, an angle and a count are none, and a name that says inches is not mm.
    assert read(body, args) == {"width": 1.0, "depth": 1.0, "plywood": 1.0, "reach": 1.0}


def test_a_source_that_does_not_parse_says_nothing():
    assert units.written("def (") == {} and units.written("x = 1") == {}


def test_the_history_says_the_unit_of_a_size_in_inches():
    at = lambda width: HEAD.format(more="", args=f"width={width}, count=2", body="    return Box(width * IN, count, 9)")  # noqa: E731
    assert edit.changed(at(30.0), at(28.5)) == "Width 30 to 28.5 in"
