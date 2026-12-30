"""Distance fields: every shape meshes closed, at the size asked for, and joins solids."""

import math
import pathlib

import numpy as np
import pytest

from nurb import Align, Box, Cylinder, Mesh, Pos, builder, checks, sdf
from nurb.meshpart import shaded
from nurb.printsettings import Print
from nurb.grip import DRAFT
from nurb.registry import Rejected

PARTS = pathlib.Path(__file__).parents[1] / "examples" / "organic" / "parts"


def test_a_sphere_meshes_closed_at_its_own_size_and_volume():
    m = sdf.sphere(20).mesh(0.4).trimesh
    assert m.is_watertight and m.is_winding_consistent
    assert m.extents == pytest.approx([40, 40, 40], abs=0.2)
    assert m.volume == pytest.approx(4 / 3 * math.pi * 20**3, rel=0.01)


def test_a_box_keeps_its_flat_faces_where_they_belong():
    # Faces landing exactly on grid planes once folded triangles inside out.
    m = sdf.box(30, 20, 10, radius=2).mesh(0.4).trimesh
    assert m.is_watertight
    assert m.extents == pytest.approx([30, 20, 10], abs=0.1)


@pytest.mark.parametrize(
    "shape",
    [
        sdf.union(sdf.sphere(10), sdf.sphere(8).move(14), blend=4),
        sdf.subtract(sdf.box(30, 30, 30), sdf.sphere(18), blend=2),
        sdf.gyroid(10, 1.5) & sdf.sphere(15),
        sdf.sphere(20).displace(sdf.cracks(8, 1.2), 1.0).displace(sdf.cells(8), 0.4),
        sdf.cylinder(15, 40, round=4).warp(30, 3).hollow(2).displace(sdf.ripples(3), 0.3),
        sdf.box(20, 20, 40, radius=2).twist(3),
        sdf.capsule((0, 0, 0), (20, 0, 0), 4).repeat_around(5),
        sdf.tube([(0, 0, 0), (10, 0, 15), (0, 0, 30)], [6, 4, 2]),
        sdf.torus(15, 5).rotate(x=90).mirror_x(),
    ],
    ids=["blend", "carve", "gyroid", "stone", "vase", "twist", "star", "tube", "torus"],
)
def test_every_kind_of_shape_meshes_into_one_closed_piece(shape):
    m = shape.mesh(0.5).trimesh
    assert m.is_watertight and m.volume > 0


def test_a_blend_fills_the_seam_a_sharp_union_leaves():
    a, b = sdf.sphere(10), sdf.sphere(10).move(16)
    assert (sdf.union(a, b, blend=6).mesh(0.4).volume > (a | b).mesh(0.4).volume + 50)


def test_hollow_leaves_a_wall_and_a_solid_cuts_its_mouth_flat():
    shell = sdf.sphere(20).hollow(2).mesh(0.4)
    assert shell.volume == pytest.approx(4 / 3 * math.pi * (20**3 - 18**3), rel=0.03)
    cup = (shell - Pos(0, 0, 10) * Box(100, 100, 50, align=(Align.CENTER, Align.CENTER, Align.MIN))).trimesh
    assert cup.is_watertight and cup.bounds[1][2] == pytest.approx(10, abs=0.01)


def test_cutting_a_flat_with_a_solid_leaves_a_clean_edge_where_the_field_leaves_a_jagged_one():
    # The grid cuts across a sharp edge and leaves a band of folded triangles; a solid
    # cut after meshing is exact. Counted as creases sharper than 25 degrees.
    def creases(mesh):
        return int((np.degrees(mesh.trimesh.face_adjacency_angles) > 25).sum())

    cup = sdf.ellipsoid(40, 34, 35).hollow(3)
    in_field = creases((cup & sdf.box(100, 100, 50).move(z=-5)).mesh(0.4))
    with_solid = creases(cup.mesh(0.4) - Pos(0, 0, 20) * Box(200, 200, 100, align=(Align.CENTER, Align.CENTER, Align.MIN)))
    assert with_solid * 5 < in_field


def test_a_texture_meshes_smooth_with_no_crumbs():
    # Plates at their own heights once met in cliffs, which mesh as staircases.
    m = sdf.sphere(25).displace(sdf.cells(14), 0.6).displace(sdf.cracks(14, 3), 0.8).mesh(0.4).trimesh
    assert len(m.split(only_watertight=False)) == 1
    assert (np.degrees(m.face_adjacency_angles) > 25).mean() < 0.15


def test_surface_only_textures_match_full_grid_including_settled_vertices(monkeypatch):
    from nurb import sdf_mesh

    # Thin layers move the crossing even when neither corner changes sign.
    monkeypatch.setattr(sdf_mesh, "BATCH", 4000)
    base = sdf.sphere(8).warp(12, 0.5)
    textured = base.displace(sdf.cells(4), 0.12).displace(sdf.cracks(4), -0.07)
    full = sdf.field(textured.fn, textured.bounds)
    actual, expected = (field.mesh(0.5).trimesh for field in (textured, full))
    np.testing.assert_array_equal(actual.faces, expected.faces)
    np.testing.assert_allclose(actual.vertices, expected.vertices, rtol=0, atol=1e-9)


def test_displacement_never_moves_a_surface_further_than_its_depth():
    m = sdf.sphere(20).displace(sdf.noise(5), 1.5).mesh(0.4).trimesh
    r = np.linalg.norm(m.vertices, axis=1)
    assert r.min() > 18.4 and r.max() < 21.6


def test_a_field_joins_solids_both_ways():
    knob = sdf.sphere(10).mesh(0.4) - Cylinder(2, 30)
    assert knob.trimesh.is_watertight
    assert knob.volume == pytest.approx(4 / 3 * math.pi * 1000 - math.pi * 4 * 20, rel=0.03)
    joined = Mesh(Cylinder(5, 10)) + sdf.sphere(6).move(z=5)
    assert joined.trimesh.is_watertight


def test_a_part_may_return_the_field_itself(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "ball.py").write_text("from nurb import *\n\n@part\ndef ball(r=10.0):\n    return sdf.sphere(r)\n")
    shape, _, _ = builder.build(tmp_path / "parts" / "ball.py")
    assert isinstance(shape, Mesh) and shape.trimesh.is_watertight


def test_draft_meshes_coarser():
    token = DRAFT.set(True)
    try:
        draft = sdf.sphere(20).mesh(0.4)
    finally:
        DRAFT.reset(token)
    assert draft.triangles < sdf.sphere(20).mesh(0.4).triangles / 2


@pytest.mark.parametrize(
    "shape, says",
    [
        (sdf.gyroid(10, 1), "no end"),
        (sdf.sphere(5) & sdf.sphere(5).move(20), "empty"),
        (sdf.field(lambda x, y, z: np.sqrt(x * x + y * y + z * z) - 10, ((-5, -5, -5), (5, 5, 5))), "runs past"),
    ],
    ids=["endless", "empty", "bounds"],
)
def test_a_field_that_cannot_mesh_says_why(shape, says):
    with pytest.raises(Rejected, match=says):
        shape.mesh(0.5)


def test_too_fine_a_detail_refuses():
    with pytest.raises(Rejected, match="finer than anything prints"):
        sdf.sphere(10).mesh(0.05)


@pytest.mark.parametrize("name", ["pebble_knob", "tentacle_hook", "stone_pot"])
def test_the_examples_build_as_one_closed_piece(name):
    shape, _, _ = builder.build(PARTS / f"{name}.py")
    assert shape.trimesh.is_watertight and len(shape.trimesh.split(only_watertight=False)) == 1
    if name == "tentacle_hook":
        assert shape.bounding_box().min.Z == pytest.approx(0, abs=0.001)
    if name == "stone_pot":
        # A full 3 mm floor around the 8 mm drain, and open above it.
        probe = Pos(0, 0, 2) * Cylinder(12, 6)
        assert (shape & probe).volume == pytest.approx(math.pi * (12**2 - 4**2) * 3, rel=0.01)
        assert (shape & Cylinder(3.9, 10)).triangles == 0
        assert not checks.run(shape, only={"min_wall"})


def _asking_for_supports(mesh):
    mesh._nurb_print = Print(supports=True)
    return mesh


def test_a_sculpted_underside_on_tree_supports_is_not_an_overhang():
    cap = sdf.union(sdf.cylinder(6, 30).move(z=15), sdf.ellipsoid(25, 25, 12).move(z=32), blend=3).mesh(0.4)
    mushroom = cap & Box(300, 300, 100, align=(Align.CENTER, Align.CENTER, Align.MIN))
    bare = [f for f in checks.run(mushroom) if f.rule == "overhang"]
    assert bare and "print_settings(supports=True)" in bare[0].message
    assert [f for f in checks.run(_asking_for_supports(mushroom)) if f.rule == "overhang"] == []


def test_supports_from_the_bed_do_not_excuse_an_overhang_above_the_part():
    # A ledge inside a pot hangs over the pot's own floor, where a support from the bed cannot stand.
    pot = sdf.union(sdf.cylinder(30, 40, round=2).move(z=20).hollow(3), sdf.torus(27, 4).move(z=30), blend=1)
    mesh = _asking_for_supports(pot.mesh(0.4) & Box(300, 300, 35, align=(Align.CENTER, Align.CENTER, Align.MIN)))
    (found,) = [f for f in checks.run(mesh) if f.rule == "overhang"]
    assert "cannot reach" in found.message and found.where[2] > 25


def test_a_solid_part_asking_for_supports_still_hears_about_its_overhangs():
    shelf = Mesh(Pos(0, 0, 10) * Box(10, 10, 20) + Pos(0, 0, 22.5) * Box(80, 10, 5))
    assert [f for f in checks.run(_asking_for_supports(shelf)) if f.rule == "overhang"]


def test_a_solid_joined_to_a_field_is_shaded_on_its_own():
    # A post through a sculpted ball meets it at about 50 degrees. Shaded as one surface,
    # the post's long triangles took the ball's normals at their ends and drew as streaks.
    ball = sdf.sphere(20).displace(sdf.noise(6), 0.5).mesh(0.4) + Cylinder(12, 60)
    assert ball.fielded is not None and ball.fielded.any() and not ball.fielded.all()
    out = shaded(ball)
    on_post = np.abs(np.hypot(out.vertices[:, 0], out.vertices[:, 1]) - 12) < 0.01
    upright = np.abs(out.face_normals[:, 2]) < 0.2
    walls = out.faces[on_post[out.faces].all(axis=1) & upright]
    assert len(walls) and np.abs(out.vertex_normals[walls.ravel()][:, 2]).max() < 0.2


def test_a_lattice_blended_to_its_shell_as_thick_as_its_struts_meshes_with_few_folds():
    def folds(blend):
        orb = sdf.intersect(sdf.sphere(15).hollow(3), sdf.gyroid(8, 1.6), blend=blend).mesh(0.4).trimesh
        assert len(orb.split(only_watertight=False)) == 1
        return (np.degrees(orb.face_adjacency_angles) > 60).mean()

    assert folds(1.6) < 0.6 * folds(0.8)


def test_displacement_remains_continuous_through_a_hollow_wall():
    field = sdf.sphere(15).displace(sdf.ripples(30), 2).hollow(3)
    # At a crest the outer radius is 17 mm and the inner radius is 14 mm.
    radius = np.array([12.5, 13.5, 14.5, 16.5, 17.5])
    z = np.full_like(radius, 7.5)
    assert (field(np.sqrt(radius**2 - z**2), 0 * z, z) < 0).tolist() == [False, False, True, True, False]
    shell = field.mesh()
    assert shell.trimesh.is_watertight and len(shell.bodies()) == 1
    assert len(shell.trimesh.split(only_watertight=False)) == 2


def test_lattice_refused_before_allocating_tetrahedra(monkeypatch):
    from nurb import sdf_mesh

    # Same bounds and sample count, dramatically different surface areas.
    monkeypatch.setattr(sdf_mesh, "MOST_CROSSINGS", 20_000)
    box = sdf.box(20, 20, 20, radius=2)
    assert box.mesh().triangles
    with pytest.raises(Rejected, match="too much surface"):
        (box & sdf.gyroid(10, 1.6)).mesh()


def test_warp_and_twist_keep_offset_units_at_the_ends():
    ball = sdf.sphere(10).warp(20, 0).grow(2).mesh()
    assert ball.trimesh.extents == pytest.approx([24] * 3, abs=0.1)
    twisted = sdf.box(30, 25, 40, radius=2).twist(4).grow(2).mesh()
    assert twisted.trimesh.extents[2] == pytest.approx(44, abs=0.1)


def test_radial_copies_can_reach_across_sector_boundaries():
    petals = sdf.box(5, 30, 6, radius=2).move(x=10).repeat_around(4)
    assert petals(10, 14, 0) < 0
    assert petals.mesh().trimesh.extents == pytest.approx([30, 30, 6], abs=0.1)


def test_a_second_boolean_keeps_the_first_cut_flat():
    cap = sdf.sphere(12).mesh() - Box(30, 30, 20, align=(Align.CENTER, Align.CENTER, Align.MAX))
    for result in (cap, cap - Pos(40) * Box(5, 5, 5)):
        floor = np.abs(result.trimesh.triangles[:, :, 2]).max(axis=1) < 0.001
        assert floor.any() and np.array_equal(result.fielded, ~floor)


def test_a_sculpted_detail_does_not_excuse_a_solid_overhang():
    from nurb import Cone

    post = Mesh(Pos(0, 0, 10) * Cylinder(5, 20) + Pos(0, 0, 24) * Cone(5, 24, 8))
    for z in (10, 28):  # hidden inside the post, then visible above it
        part = _asking_for_supports(post + sdf.sphere(4).move(z=z))
        (warning,) = checks.run(part, only={"overhang"})
        assert warning.value > 1800


def test_embedded_hardware_keeps_the_support_request():
    from nurb import magnet
    from nurb.holes import HARDWARE

    cap = sdf.union(sdf.cylinder(6, 30).move(z=15), sdf.ellipsoid(25, 25, 12).move(z=32), blend=3).mesh()
    cap = cap & Box(80, 80, 60, align=(Align.CENTER, Align.CENTER, Align.MIN))
    token = HARDWARE.set([])
    try:
        part = cap - magnet(Pos(0, 0, 0), "6x3", method="embed")
        part._nurb_hardware = builder.Hardware(HARDWARE.get())
    finally:
        HARDWARE.reset(token)
    assert checks.run(part, only={"overhang"})
    assert not checks.run(_asking_for_supports(part), only={"overhang"})


def test_reduced_build_picture_keeps_the_sculpted_marker(monkeypatch):
    from nurb import engine_run, raster, scan

    monkeypatch.setattr(scan, "PICTURED", 2000)
    monkeypatch.setattr(raster, "composite", lambda glb, **_: raster._split(glb)[0])
    result = engine_run._build_in_process(PARTS.parent, "pebble_knob")
    preview = result["render"]
    assert len(preview.faces) <= 2000
    assert preview.metadata["sculpted"].all()
