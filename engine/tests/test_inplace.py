"""Copies share clean geometry checks, never a position or a warning."""

from build123d import Box, Pos, Rot

from nurb import checks, print_in_place


def test_a_rotated_copy_gets_its_own_check(monkeypatch):
    block = Box(10, 6, 4)
    parts = print_in_place(block, Pos(20, 0, 0) * block, Pos(40, 0, 0) * Rot(90, 0, 0) * block)
    heights = []
    monkeypatch.setitem(checks.RULES, "mesh", lambda body, ctx: heights.append(round(body.bounding_box().size.Z)) or [])
    assert checks.run(parts, only={"mesh"}) == []
    assert heights == [4, 6]


def test_a_thin_copy_is_marked_at_each_position():
    thin = Box(10, 10, 0.5)
    parts = print_in_place(thin, Pos(20, 0, 0) * thin)
    first, second = checks.run(parts, only={"min_wall"})
    assert "body 1" in first.message and "body 2" in second.message
    assert second.where[0] - first.where[0] == 20


def test_two_identical_joints_are_measured_independently():
    block = Box(10, 10, 10)
    parts = print_in_place(block, Pos(10.4, 0, 0) * block, Pos(20.6, 0, 0) * block)
    (warning,) = checks.run(parts, only={"in_place"})
    assert "bodies 2 and 3 are 0.20mm apart" in warning.message
