"""What two bodies could touch on a hinge's way, against cutting them with each other at each turn."""

import manifold3d
import numpy as np
import pytest

from nurb import turning
from nurb.motion import _triangles

M = manifold3d.Manifold


def box(x, y, z, *at):
    return M.cube((x, y, z), True).translate(at)


CASES = {
    # a lid that lies open beside its box and closes onto it
    "lid": (box(40, 2, 60, 24, -4, 0) + box(2, 8, 60, 43, -1, 0), box(40, 2, 60, -24, -4, 0) + box(2, 8, 60, -43, -1, 0)),
    "post in the way": (box(30, 4, 2, 20, 0, 0), box(3, 3, 20, -12, 9, 0) + box(3, 3, 20, -12, -9, 0)),
    "knuckles on one line": (M.cylinder(10, 4, circular_segments=60) + box(20, 3, 9, 12, 0, 5), M.cylinder(10, 4, circular_segments=60).translate((0, 0, 10.3)) + box(20, 3, 9, -12, 0, 15)),
    "a cone in its socket": (M.cylinder(4, 4, 0.5, 40), M.cylinder(8, 7, 7, 40).translate((0, 0, -2)) - M.cylinder(4, 4, 0.5, 40).translate((0, 0, 0.5)) - M.cylinder(4, 4.5, 4.5, 40).translate((0, 0, -3.5))),
    "over the line": (box(3, 30, 3, 0, 0, 0), box(3, 3, 3, 14, 0, 0)),
}


@pytest.mark.parametrize("name", CASES)
def test_nothing_that_meets_is_left_out(name):
    one, other = CASES[name]
    stretches = turning.meetings(_triangles(one), _triangles(other), -180, 180)
    clear = turning.Clear(stretches)
    meets = [t for t in np.arange(-180, 180.1, 2.5) if (one.rotate((0, 0, t)) ^ other).volume() > 1e-6]
    for t in meets:
        assert any(low <= t <= high for low, high in stretches) and not clear(t)
    assert all(low <= high for low, high in stretches)
    assert all(a[1] < b[0] for a, b in zip(stretches, stretches[1:]))


def test_what_cannot_meet_is_known_without_a_cut():
    knuckles = CASES["knuckles on one line"]
    assert turning.meetings(*map(_triangles, knuckles), -60, 60) == []
    lid = turning.meetings(*map(_triangles, CASES["lid"]), 0, 180)
    assert lid and lid[0][0] > 120  # clear for most of its way


def test_a_stretch_is_only_passed_once_somebody_looked_behind_it():
    clear = turning.Clear([(10, 20), (50, 60)])
    assert clear(0) and clear(-30) and not clear(15) and not clear(30)
    clear.looked(30)
    assert clear(45) and not clear(55) and not clear(70)
    clear.looked(15)  # on a stretch, which says nothing about the rest of it
    assert not clear(12)
