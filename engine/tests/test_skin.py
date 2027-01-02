"""Whether points are in a solid, by its triangles and for all of them at once, against the kernel's answer for each."""

import numpy as np
import pytest
from build123d import Axis, Box, Cone, Cylinder, Plane, Pos, Rot, Sphere, Torus, Vector, fillet, loft, Rectangle

from nurb import checks, skin


@pytest.mark.parametrize("make", [
    lambda: Box(20, 30, 4) - [Pos(x, y, 0) * Cylinder(2, 9) for x in (-5, 5) for y in (-9, 0, 9)],
    lambda: Box(30, 30, 4) - Pos(0, 0, 1) * Cone(2, 5, 2) - Cylinder(2, 9),
    lambda: Sphere(8) - Sphere(5),  # a hollow nobody can look into
    lambda: fillet(Box(20, 20, 8).edges().filter_by(Axis.Y), 1.5) - Pos(0, 0, 3) * Box(8, 30, 8),
    lambda: Torus(9, 2) + Cylinder(8, 2),
    lambda: loft([Rectangle(12, 12), Plane.XY.offset(9) * Rectangle(5, 9)]) - Cylinder(2, 30),
], ids=["holes", "countersink", "hollow", "fillets", "ring", "loft"])
@pytest.mark.parametrize("turn", [Pos(0, 0, 0), Pos(17, -2, 6) * Rot(20, 35, 11)], ids=["straight", "turned"])
def test_points_are_inside_where_the_kernel_says_so(make, turn):
    shape = turn * make()
    it = skin.Skin(shape)
    chance = np.random.default_rng(1)
    some = chance.integers(0, len(it.corners), 40)
    on = (it.corners[some] * chance.dirichlet((1, 1, 1), 40)[:, :, None]).sum(axis=1)
    beside = [on + it.normals[some] * far for far in (-0.3, -0.05, -1e-3, 1e-3, 0.05, 0.3)]
    points = np.concatenate([*beside, chance.uniform(it.low.min(axis=0), it.high.max(axis=0), (60, 3))])
    solids = shape.solids()
    expected = [any(s.is_inside(Vector(*p)) for s in solids) for p in points]
    assert list(it.within(points)) == expected
    assert 0 < sum(expected) < len(expected)


def test_a_point_on_a_flat_face_counts_as_inside():
    box = Box(10, 10, 10)
    assert list(checks._within(box, [(5, 0, 0), (0, 0, 5), (5, 5, 5), (5.001, 0, 0), (4.999, 0, 0), (5, 6, 0)])) == [True, True, True, False, True, False]
