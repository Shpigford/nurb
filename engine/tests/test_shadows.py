"""Whether one piece stands in another's way, asked of two depth pictures, is held against the exact solid that the piece passes through."""

import manifold3d
import numpy as np
import pytest

from nurb import buildable, shadows, way_in

cube = lambda *size, at=(0, 0, 0): manifold3d.Manifold.cube(size, True).translate(at)  # noqa: E731
PAIRS = {
    # A panel in a groove 3 mm deep, which is more than gives way, and in one of 2 mm, which isn't.
    "a deep groove": (cube(100, 60, 6), cube(20, 80, 30, at=(57, 0, 0)) - cube(100, 60.4, 6.4)),
    "a shallow groove": (cube(100, 60, 6), cube(20, 80, 30, at=(58, 0, 0)) - cube(100, 60.4, 6.4)),
    "a lid on a wall": (cube(100, 60, 4, at=(0, 0, 32)), cube(100, 5, 60)),
    "a peg in a hole": (manifold3d.Manifold.cylinder(40, 4, 4, 48, True), cube(50, 50, 20) - manifold3d.Manifold.cylinder(60, 4.2, 4.2, 48, True)),
    "a thin sheet far away": (cube(20, 20, 20), cube(60, 60, 0.8, at=(0, 0, 200))),
    "a hook": (cube(40, 10, 5) + cube(5, 10, 30, at=(17, 0, 12)), cube(30, 30, 5, at=(0, 0, 10))),
}


def exactly(piece, other, way, most, much=1.0):
    """What the piece runs into, as a solid: all that lies behind the other one, as far as it is in there."""
    behind = way_in.swept(other, -way * 1000).translate(tuple(-way * most))
    hit = (behind ^ piece).transform(np.column_stack([shadows.frame(way), np.zeros(3)]))
    return not hit.is_empty() and not hit.project().offset(-most * much / 2, manifold3d.JoinType.Round).is_empty()


@pytest.mark.parametrize("what", PAIRS)
def test_it_says_what_the_exact_solid_says_in_every_direction(what):
    pair, ways = PAIRS[what], np.array(way_in.BALL)
    seen = shadows.Shadows(pair, ways)
    for i, j in ((0, 1), (1, 0)):
        most = seen.most[i, j]
        smaller = [min(one.volume() / np.ptp(np.asarray(one.to_mesh().vert_properties)[:, :3] @ way) for one in pair) for way in ways]
        for k, way in enumerate(ways):
            sure = {exactly(pair[i], pair[j], way, most, much) for much in (0.85, 1.15)}
            if len(sure) == 1 and smaller[k] * shadows.COVERS < most**2:  # a narrow miss may be told either way, and a catch gives way
                assert seen.blocked([(i, j, k)]) == [sure.pop()], (what, way)


def test_it_finds_a_sheet_that_looks_now_and_then_would_jump_over():
    seen = shadows.Shadows(PAIRS["a thin sheet far away"], [(0, 0, 1.0), (1.0, 0, 0)])
    assert seen.blocked([(0, 1, 0), (0, 1, 1)]) == [True, False]
    assert seen.blocked([(0, 1, 0)], np.array([45.0, 0, 0])) == [False]  # moved aside before that, it goes past


def test_what_is_drawn_into_another_still_comes_out_the_way_it_points():
    """A tenon in a post without its mortise. That they are in one place is told by another check, and it is no reason to call them stuck."""
    seen = shadows.Shadows([cube(120, 30, 30, at=(70, 0, 0)), cube(40, 40, 200)], [(1.0, 0, 0), (-1.0, 0, 0), (0, 0, 1.0)])
    assert seen.blocked([(0, 1, 0), (0, 1, 1), (0, 1, 2)]) == [False, True, True]


def test_the_order_of_the_pieces_changes_nothing():
    """What is left at the end belongs to the design. In a row of blocks only the last one comes out at a time."""
    shell = cube(60, 60, 60) - cube(50, 50, 50)
    row = [cube(9, 20, 20, at=(-40 + 10 * n, 100, 0)) for n in range(8)]
    channel = cube(100, 40, 40, at=(-5, 100, 0)) - cube(100, 21, 21, at=(5, 100, 0))
    solids = [shell, cube(20, 20, 20), channel, *row]
    for order in (range(11), range(10, -1, -1), (5, 0, 7, 2, 9, 1, 3, 10, 4, 6, 8)):
        assert {order[n] for n in buildable._apart([solids[k] for k in order], lambda: False)} == {0, 1}
