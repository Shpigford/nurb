"""The tile everything else stands on."""

from nurb import *
from nurb.systems import fit_at

from system import DEEP, HIGH, PEG, STEP, TILE, box, peg_hole, tab, tab_hole

IN_USE = {"up": "+Z", "on": "desk"}


@part
def tile(across=1, along=1):
    """across: how many tiles wide
    along: how many tiles deep"""
    wide, deep = across * TILE, along * TILE
    body = box(0, 0, 0, wide, deep, HIGH)
    squares = int(wide / STEP), int(deep / STEP)
    body -= [Pos((i + 0.5) * STEP, (j + 0.5) * STEP, HIGH) * peg_hole() for i in range(squares[0]) for j in range(squares[1])]
    body = fit_at(body, "foot", "takes", (STEP / 2, STEP / 2, HIGH), count=squares)

    # Tabs on the right and at the back, holes for them on the left and in front. The second pair is a quarter turn round.
    back = Rot(0, 0, 90)
    for hole, out, count in (
        (Pos(0, 20, 0), Pos(wide, 20, 0), 2 * along),
        (Pos(wide - 20, 0, 0) * back, Pos(wide - 20, deep, 0) * back, 2 * across),
    ):
        body -= [hole * Pos(0, 40 * k, 0) * tab_hole() for k in range(count)]
        body += [out * Pos(0, 40 * k, 0) * tab() for k in range(count)]
        body = fit_at(body, "edge", "takes", hole, count=(1, count))
        body = fit_at(body, "edge", "gives", out, count=(1, count))
    return body
