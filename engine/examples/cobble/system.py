"""Cobble: tiles for a desk that lock into each other, and things that stand in them.

Two fits carry all of it. A tile has tabs on its right and its far edge and holes for tabs on the other two, so tiles drop
in next to each other from above. Its top is a grid of small square holes, and everything that goes on a tile has square
feet for them.
"""

from build123d import Box, Polygon, Pos, Rectangle, extrude, loft

from nurb.systems import fit_at, room

TILE = 80.0  # one tile
STEP = 20.0  # from one small hole to the next
HIGH = 8.0  # how thick a tile is
PEG = 9.0  # the small square holes
DEEP = 5.0
FLOOR = 8.2  # how much a part needs above the tile before anything in it can be hollow

SYSTEM = {
    "nurb": 1, "whole": "desk", "first": ["fit_test", "tile", "pen_cup"],
    "base": {"name": "Tiles", "how": "printed", "part": "tile"},
    "fits": {
        "edge": {
            "says": "Drops in from above and can't slide apart.", "gives": "tab", "takes": "tab_hole", "around": "edge",
            "steps": {"x": "TILE", "y": 40}, "goes_in": "-z", "stays": "weight",
            "room": {"start": 0.3, "by": 0.1, "of": "gap"}, "version": 1,
        },
        "foot": {
            "says": "Stands in the small square holes.", "gives": "peg", "takes": "peg_hole", "around": "top", "comes": "gives",
            "steps": {"x": "STEP", "y": "STEP"}, "turns": 4, "goes_in": "-z", "stays": "weight",
            "room": {"start": 0.2, "by": 0.05, "of": "gap"}, "version": 1,
        },
    },
}


def box(x, y, z, wide, deep, high):
    """A box from its corner."""
    return Pos(x + wide / 2, y + deep / 2, z + high / 2) * Box(wide, deep, high)


def _tab(gap, high):
    """Narrow at the edge and wide at its end, which is what keeps two tiles together. It ends before the first small hole."""
    outline = Polygon((0, -5 - gap), (4 + gap, -7 - gap), (4 + gap, 7 + gap), (0, 5 + gap), align=None)
    return extrude(outline, high)


def tab():
    """On a right edge, its middle at the bottom of that edge."""
    return _tab(0, HIGH)


def tab_hole(gap=None):
    """In the left edge of the next tile."""
    return Pos(-0.01, 0, -1) * _tab(room("edge") if gap is None else gap, HIGH + 2)


def edge():
    """The strip of the next tile that a tab goes into."""
    return box(0, -20, 0, 10, 40, HIGH)


def peg():
    """Under a part. It stands on the bottom of its hole."""
    return Pos(0, 0, -DEEP / 2) * Box(PEG - 2 * room("foot"), PEG - 2 * room("foot"), DEEP)


def top():
    """The bit of a tile round one small hole."""
    return Pos(0, 0, -HIGH / 2) * Box(STEP, STEP, HIGH)


def peg_hole():
    return Pos(0, 0, 0.5 - DEEP / 2) * Box(PEG, PEG, DEEP + 1)


def stand(body, across, along):
    """A part that lies on the tile from its corner at (0, 0), on a peg for every small hole it covers.

    Give it a bottom that is solid up to `FLOOR`. Above each peg it widens at 45 degrees until it meets the next one, so
    all of it prints without support.
    """
    narrow = PEG - 2 * room("foot")
    high = FLOOR - 2
    foot = loft([Rectangle(narrow, narrow), Pos(0, 0, high) * Rectangle(STEP, STEP)])
    places = [Pos((i + 0.5) * STEP, (j + 0.5) * STEP, 0) for i in range(across) for j in range(along)]
    body -= box(-1, -1, -1, across * STEP + 2, along * STEP + 2, high + 1) - [place * foot for place in places]
    body += [place * peg() for place in places]
    return fit_at(body, "foot", "gives", (STEP / 2, STEP / 2, 0), count=(across, along))
