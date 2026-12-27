"""The unit of a size, read from the source: said only when it is proved, and never guessed."""

import time

import pytest

from nurb import units

HEAD = "from nurb import *\n\nIN = 25.4\n{more}\n@part\ndef thing({args}):\n{body}\n"


def read(body, args="width=30.0, ply=0.75", more=""):
    return units.written(HEAD.format(more=more, args=args, body="\n".join(f"    {line}" for line in body.split("\n"))))


@pytest.mark.parametrize("body, more", [
    ("return Box(width * IN, 9, ply * 25.4)", ""),
    ("w, t = width * IN, ply * IN\nreturn Box(w - 2 * t, 9, t)", ""),
    ("inner = width - 2 * ply\nif width < 3:\n    reject(f'{width} in is too narrow')\nreturn Box(inner * IN, 9, IN * ply)", ""),
    ("return Box(mm(width), 9, mm(ply))", "def mm(x):\n    return x * IN\n"),
    # A shape of the file's own, by a name nurb has too.
    ("return Box(width, 9, ply)", "def Box(a, b, c):\n    return Pos(0, 0, 0) * Cylinder(a * IN, c * IN)\n"),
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
    # Feet, centimeters, a share, sixteenths and a size times itself.
    ("return Box(width * 12 * IN, 9, ply * IN * 12)", ""),
    ("return Box(width / 2.54 * IN, 9, ply / 16 * IN)", ""),
    ("return Box(ft(width), 9, ft(ply))", "def ft(x):\n    return x * 12 * IN\n"),
    ("s = ply * IN\nreturn Box(s * width, 9, 9)", ""),
    ("return Box(width * IN * IN, 9, ply / IN)", ""),
    # Turned into mm somewhere the size itself is not seen to go.
    ("w = width\nw *= 25.4\nt = ply\nt *= 25.4\nreturn Box(w, 9, t)", ""),
    ("boards = []\nboards.append((width, ply))\nreturn [Box(w * IN, 9, t * IN) for w, t in boards]", ""),
    ("return scale(Box(width, 9, ply), by=25.4)", ""),
    ("return Box(width, 9, ply).scale(IN)", ""),
    ("return Box(mm(width), 9, mm(ply))", "def mm(x, k=25.4):\n    return x * k\n"),
    ("k = 1.0 if width > 99 else IN\nreturn Box(width * k, 9, ply * k)", ""),
    ("return Box(width * U.IN, 9, ply * U.IN)", "class U:\n    IN = 25.4\n"),
    ("return Box(width * CM, 9, ply * FT)", "CM = 10.0\nFT = 304.8\n"),
    ("def side(w=width, t=ply):\n    return Box(w * IN, 9, t * IN)\nreturn side()", ""),
    ("return Box(width / 0.03937, 9, ply / 0.03937)", ""),
    # One way in inches and one as it is, and a shape resized or replaced by something this can't see.
    ("return Box(u(width), 9, u(ply))", "BIG = True\n\ndef u(x):\n    if BIG:\n        return x * IN\n    return x\n"),
    ("return to_mm(Box(width, 9, ply))", "from shop import to_mm\n"),
    ("return Box(width, 9, ply)", "from shop import Box\n"),
    ("return board(width, ply)", "def inches(f):\n    return lambda *a: f(*(x * IN for x in a))\n\n@inches\ndef board(w, t):\n    return Box(w, 9, t)\n"),
    ("return board(width, ply)", "def board(w, t):\n    return Box(w, 9, t)\n\nboard = inches(board)\n"),
    ("return Box(width, 9, ply).transform_geometry(M)", ""),
    ("mm = lambda x: x\nreturn Box(mm(width), 9, mm(ply))", "def mm(x):\n    return x * IN\n"),
    # A slope, a share of 2 in and halves.
    ("return [Pos(x, 0, width * x) * Pos(x, 0, ply * x * IN) for x in range(0, 600, 100)]", ""),
    ("return Box(width * 2 * IN, 9, ply / 2 * IN)", ""),
    ("return use('board', width=width, ply=ply)", ""),
    ("import math\nreturn Box(math.prod([width, IN]), 9, math.prod([ply, IN]))", ""),
])
def test_a_size_that_is_not_certain_is_left_alone(body, more):
    assert read(body, more=more) == {}


def test_a_length_that_goes_into_a_shape_as_it_is_is_in_mm():
    body = """w, half = width, depth / 2
side = Box(w - 2 * plywood, depth, plywood) - Pos(0, 0, reach) * Cylinder(IN / 8, 3 * IN)
for n in range(count):
    side -= Pos(n * slope, half, 0) * peg(hole)
side += Pos(0, 0, share * depth) * Cylinder(5, 18, sweep)
return side.rotate(Axis.X, lean + lean_offset)"""
    args = "width=762.0, depth=203.2, plywood=18.0, reach=12.0, slope=0.5, hole=6.0, share=0.4, sweep=90.0, lean=10.0, lean_offset=5.0, count=3, tall=30"
    # A share, an angle, a count and a size that goes nowhere are none.
    assert read(body, args, "def peg(d):\n    return Cylinder(d / 2, 20)\n") == dict.fromkeys(("width", "depth", "plywood", "reach", "hole"), 1.0)


def test_a_count_is_never_a_size():
    assert read("return Box(slots * IN, width * IN, shelves * 2 * IN)", "slots=6, width=30, shelves=3") == {"width": 25.4}
    # A pegboard's holes are an inch apart, and 24 of them are not 24 in.
    holes = "for x in range(holes_width):\n    Pos(x * IN, 0, 0)\nreturn Box(holes_width * IN, holes_tall * IN, ply * IN)"
    assert read(holes, "holes_width=24, holes_tall=16, ply=0.25") == {"ply": 25.4}


def test_a_source_that_does_not_parse_says_nothing():
    assert units.written("def (") == {} and units.written("x = 1") == {}


def test_a_long_chain_of_names_is_read_at_once():
    chain = "\n".join(["a0 = width", *(f"a{n + 1} = a{n} - (a{n} / 8 + 0.25)" for n in range(60)), "return Box(a60, 9, ply)"])
    begun = time.monotonic()
    assert read(chain) == {"ply": 1.0} or read(chain) == {"width": 1.0, "ply": 1.0}
    assert time.monotonic() - begun < 1


def test_only_a_length_is_a_size_as_the_page_says_too():
    """The same list as `isLength` in paramsState.test.ts."""
    rows = [("width", "float", 40.0), ("text", "str", "NURB"), ("lid", "bool", True), ("hole_count", "int", 4), ("wall_mm", "int", 3), ("lean_angle", "float", 10.0),
            ("taper", "float", 0.5), ("corner", "float", 6.0), ("system.CLEARANCE", "float", 0.2), ("lid_deg", "int", 90), ("ink", "color", "#1a1a1a")]
    assert [n for n, kind, default in rows if units.is_size({"name": n, "kind": kind, "default": default})] == ["width", "wall_mm", "corner", "system.CLEARANCE"]
