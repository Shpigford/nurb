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


def test_the_viewer_gets_each_body_by_itself_and_the_print_does_not(tmp_path):
    """Two halves made differently get two tints, and three alike take turns. What prints
    is one filament either way, so the 3MF names no colors."""
    import io
    import zipfile

    import trimesh
    from build123d import Box, Pos

    from nurb import builder, print_in_place

    def nodes(shape):
        return sorted(trimesh.load(io.BytesIO(builder.to_glb(shape)), file_type="glb").geometry)

    halves = print_in_place(Pos(0, 0, 5) * Box(10, 10, 10), Pos(20, 0, 4) * Box(12, 10, 8))
    assert nodes(halves) == ["body-0-0", "body-1-1"]
    links = print_in_place(*(Pos(20 * i, 0, 5) * Box(10, 10, 10) for i in range(3)))
    assert nodes(links) == ["body-0-0", "body-1-1", "body-2-0"]
    builder.write_3mf(halves, tmp_path / "halves.3mf")
    model = zipfile.ZipFile(tmp_path / "halves.3mf").read("3D/3dmodel.model").decode()
    assert "displaycolor" not in model and "extruder" not in model


def test_links_that_stand_alike_are_measured_once(monkeypatch):
    """And one that stands another way is measured by itself, however alike the two look."""
    import pytest
    from build123d import Box, Pos

    from nurb import inplace
    from nurb.assembly import _Meshes

    link = Box(10, 10, 4)
    row = [Pos(x, 0, 0) * link for x in (0, 10.2, 20.4, 30.6, 40.7)]
    asked, meshes = [], _Meshes()
    real = type(meshes(row[0].solids()[0])).min_gap
    monkeypatch.setattr(inplace, "_gap", lambda a, b, far: asked.append(far) or real(a, b, far))
    found = list(inplace._too_close(row, 0.3, meshes))
    assert [(i, j, over) for i, j, over, _ in found] == [(0, 1, False), (1, 2, False), (2, 3, False), (3, 4, False)]
    assert [near for *_, near in found] == [pytest.approx(far, abs=1e-4) for far in (0.2, 0.2, 0.2, 0.1)]
    assert len(asked) == 2
