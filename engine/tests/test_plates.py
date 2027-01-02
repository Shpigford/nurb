"""A flat face with many holes is cut into triangles between the corners its neighbors have, not by the kernel."""

import numpy as np
import pytest
import trimesh
from build123d import Box, Cylinder, GeomType, Location, Pos, RegularPolygon, Rot, SlotOverall, extrude

from nurb import builder


def drilled(n=6, deep=3.0):
    return Box(n * 10, n * 10, deep) - [Pos(x * 10 - n * 5 + 5, y * 10 - n * 5 + 5, 0) * Cylinder(2.5, deep) for x in range(n) for y in range(n)]


def slotted():
    shapes = SlotOverall(8, 3), RegularPolygon(3, 6)
    return Box(60, 60, 3) - [Pos(x * 10 - 25, y * 10 - 25, -2) * extrude(shapes[(x + y) % 2], 4) for x in range(6) for y in range(6)]


@pytest.mark.parametrize("make", [
    drilled,
    slotted,
    lambda: Pos(4, 5, 6) * Rot(20, 30, 40) * slotted(),
    lambda: drilled(7) - Box(26, 26, 1).moved(Location((0, 0, 1))),  # some of the holes end lower
], ids=["drilled", "slotted", "turned", "two levels"])
def test_a_plate_closes_and_is_as_big_as_the_kernel_makes_it(make, monkeypatch):
    shape = make()
    ours = builder._facet(shape, 0.1, 0.1)
    assert builder._plates(shape.faces(), 0.1, 0.1)
    monkeypatch.setattr(builder, "MANY_HOLES", 10**9)
    kernels = builder._facet(shape, 0.1, 0.1)
    ours, kernels = (trimesh.Trimesh(h.points, h.faces) for h in (ours, kernels))
    assert ours.is_volume and len(ours.faces) == len(kernels.faces)
    assert ours.volume == pytest.approx(kernels.volume, rel=1e-9) and ours.area == pytest.approx(kernels.area, rel=1e-9)


def test_what_makes_no_whole_outline_is_left_to_the_kernel(monkeypatch):
    shape = drilled()
    monkeypatch.setattr(builder, "_along", lambda edge: None)
    assert builder._plates(shape.faces(), 0.1, 0.1) == {}
    held = builder._facet(shape, 0.1, 0.1)
    assert trimesh.Trimesh(held.points, held.faces).is_volume


def test_holes_that_touch_something_are_left_to_the_kernel():
    """The walls of this pocket run along four of the holes. Its outline meets theirs in points, and no side is told from the other there."""
    shape = drilled() - Box(25, 25, 1).moved(Location((0, 0, 1)))
    assert builder._plates(shape.faces(), 0.1, 0.1) == {}


def test_each_triangle_still_knows_its_face():
    shape = drilled()
    held = builder._facet(shape, 0.1, 0.1)
    corners = held.points[held.faces]
    sizes = np.bincount(held.owner, np.linalg.norm(np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0]), axis=1) / 2)
    flat = [i for i, face in enumerate(shape.faces()) if face.geom_type == GeomType.PLANE]
    assert sizes[flat] == pytest.approx([shape.faces()[i].area for i in flat], rel=2e-3)
