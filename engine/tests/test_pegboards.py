"""Pegboard connectors: the board's lattice on a picked face, on solids and meshes alike."""

import pathlib

import pytest
from build123d import Align, Box, Cylinder, Pos

from nurb import Mesh, builder, multiconnect_slots, skadis_pegs
from nurb.checks import pegboard_findings
from nurb.pegboards import PEGBOARDS, findings, ghosts, rows
from nurb.registry import Rejected

PARTS = pathlib.Path(__file__).parents[1] / "examples" / "pegboard" / "parts"
BASE = (Align.CENTER, Align.MIN, Align.MIN)


@pytest.fixture
def recorded():
    token = PEGBOARDS.set([])
    yield PEGBOARDS.get()
    PEGBOARDS.reset(token)


def carried(part):
    part._nurb_pegboards = list(PEGBOARDS.get())
    PEGBOARDS.get().clear()
    return part


def back():
    """A 100 x 120 plate standing up, its back at y=0 facing -y."""
    return Box(100, 10, 120, align=BASE)


def test_skadis_hooks_sit_on_the_boards_pitch_and_join_the_part(recorded):
    plate = back()
    hung = skadis_pegs(plate, (0, 0, 60))
    assert len(hung.solids()) == 1 and hung.is_valid
    spec = recorded[-1]
    # Columns 20 apart, 40 apart down a column, every other column 20 lower.
    for u, v in spec["available"]:
        column = round((u - spec["available"][0][0]) / 20)
        assert (u - spec["available"][0][0]) % 20 == pytest.approx(0, abs=1e-6)
        assert (v - spec["available"][0][1] - (20 if column % 2 else 0)) % 40 == pytest.approx(0, abs=1e-6)
    # "stable" is the widest pair at the top and at the bottom.
    assert len(spec["active"]) == 4
    # Each hook reaches through a 5mm board and the 3mm plate behind it.
    assert hung.bounding_box().min.Y == pytest.approx(-(5 + 0.5 + 3))
    assert hung.volume > plate.volume


def test_a_thicker_board_reaches_further(recorded):
    near = skadis_pegs(back(), (0, 0, 60), board_thickness=4.0)
    far = skadis_pegs(back(), (0, 0, 60), board_thickness=5.5)
    assert far.bounding_box().min.Y == pytest.approx(near.bounding_box().min.Y - 1.5)


def test_a_board_thickness_no_skadis_has_is_refused():
    with pytest.raises(Rejected, match="measure it"):
        skadis_pegs(back(), (0, 0, 60), board_thickness=12.0)


def test_pegs_can_be_every_hole_the_top_row_or_named(recorded):
    skadis_pegs(back(), (0, 0, 60), pegs="all")
    every = recorded[-1]
    assert every["active"] == every["available"]
    skadis_pegs(back(), (0, 0, 60), pegs="top")
    top = recorded[-1]["active"]
    assert len({v for _, v in top}) == 1 and top[0][1] == max(v for _, v in every["available"])
    skadis_pegs(back(), (0, 0, 60), pegs=[(1, 1)])
    assert recorded[-1]["active"] == [min(top)]


def test_a_named_peg_the_face_does_not_have_is_refused():
    with pytest.raises(ValueError, match="no peg at column 9, row 1"):
        skadis_pegs(back(), (0, 0, 60), pegs=[(9, 1)])


def test_only_holes_whose_hook_fits_on_the_face_are_offered(recorded):
    small = Box(30, 10, 30, align=BASE)
    skadis_pegs(small, (0, 0, 15), pegs="all")
    for u, v in recorded[-1]["available"]:
        # The arm, 4.4 wide and 5 tall, 5 below the slot's middle, and 1mm of margin.
        assert abs(u) + 2.2 + 1 <= 15 + 1e-6
        assert 15 + v - 7.5 - 1 >= -1e-6 and 15 + v - 2.5 + 1 <= 30 + 1e-6


def test_a_face_too_small_for_any_hook_is_refused():
    with pytest.raises(Rejected, match="no room for a SKÅDIS hook"):
        skadis_pegs(Box(5, 10, 8, align=BASE), (0, 0, 4))


def test_a_curved_face_is_refused():
    with pytest.raises(ValueError, match="curved"):
        skadis_pegs(Cylinder(30, 60), (30, 0, 0))


def test_a_point_off_the_part_is_refused():
    with pytest.raises(ValueError, match="from the part"):
        skadis_pegs(back(), (0, -20, 60))


@pytest.mark.parametrize("across", [3, 10, 15])
def test_shift_moves_the_lattice_by_exactly_that_much(recorded, across):
    skadis_pegs(back(), (0, 0, 60), pegs="all")
    before = {u for u, _ in recorded[-1]["available"]}
    skadis_pegs(back(), (0, 0, 60), pegs="all", shift=(across, 0))
    after = {u for u, _ in recorded[-1]["available"]}
    # The whole lattice moved exactly `across`: each column sits a whole 20mm pitch from a moved old one.
    first = min(before)
    assert after and all((u - across - first) / 20 == pytest.approx(round((u - across - first) / 20)) for u in after)


def test_no_hook_reaches_past_the_top_of_its_face(recorded):
    face = Box(30, 10, 18, align=BASE)
    for up in (0, 5, 10):
        try:
            hung = skadis_pegs(face, (0, 0, 9), pegs="all", shift=(0, up))
        except Rejected:
            continue
        assert hung.bounding_box().max.Z <= 18 + 1e-6


@pytest.mark.parametrize("tall", [16, 18])
def test_a_face_just_tall_enough_gets_a_hook(recorded, tall):
    hung = skadis_pegs(Box(30, 10, tall, align=BASE), (0, 0, tall / 2))
    assert len(hung.solids()) == 1 and hung.bounding_box().max.Z <= tall + 1e-6


def test_a_mesh_moved_after_its_hooks_keeps_them_where_they_went():
    from build123d import Rot

    hung = skadis_pegs(Mesh(back()), (0, 0, 60))
    moved = Pos(0, 0, 50) * hung
    assert min(g.bounding_box().min.Z for g in ghosts(moved)) == pytest.approx(min(g.bounding_box().min.Z for g in ghosts(hung)) + 50, abs=0.01)
    # Turned upside down after the hooks went on, it prints the way the warning asks.
    assert findings(hung) and not findings(Rot(180, 0, 0) * hung)


def test_hooks_go_on_a_downloaded_mesh_the_same_way(recorded):
    solid = skadis_pegs(back(), (0, 0, 60))
    solid_spec = recorded[-1]
    mesh = skadis_pegs(Mesh(back()), (0, 0, 60))
    assert isinstance(mesh, Mesh) and len(mesh.bodies()) == 1
    assert mesh.pegboards[-1]["active"] == solid_spec["active"]
    assert mesh.volume == pytest.approx(solid.volume, rel=0.01)


def test_multiconnect_slots_are_28_apart_on_opengrid_and_25_on_multiboard(recorded):
    thick = Box(120, 8, 80, align=BASE)
    cut = multiconnect_slots(thick, (0, 0, 40))
    assert cut.is_valid and cut.volume < thick.volume
    grid = sorted(u for u, _ in recorded[-1]["active"])
    assert all(b - a == pytest.approx(28) for a, b in zip(grid, grid[1:]))
    multiconnect_slots(thick, (0, 0, 40), board="Multiboard")
    board = sorted(u for u, _ in recorded[-1]["active"])
    assert all(b - a == pytest.approx(25) for a, b in zip(board, board[1:]))
    # The round end 13 below the face's top edge.
    assert recorded[-1]["active"][0][1] == pytest.approx(40 - 13)


def test_a_multiconnect_slot_opens_15_3_wide_and_runs_out_the_bottom(recorded):
    thick = Box(40, 8, 60, align=BASE)
    cut = multiconnect_slots(thick, (0, 0, 30), pegs=[(1, 1)])
    u = recorded[-1]["active"][0][0]
    # The face just inside the bottom edge is open across 15.3, closed outside it.
    from build123d import Vector

    assert not cut.is_inside(Vector(u, 0.2, 1))
    assert not cut.is_inside(Vector(u + 7.5, 0.2, 1))
    assert cut.is_inside(Vector(u + 7.8, 0.2, 1))
    # The pocket flares to 20.3 at 4.15 deep.
    assert not cut.is_inside(Vector(u + 10.0, 4.0, 1))
    assert cut.is_inside(Vector(u, 4.4, 1))


def test_a_back_thinner_than_6_5_is_refused_for_a_slot():
    with pytest.raises(Rejected, match="6.5mm of plastic"):
        multiconnect_slots(Box(120, 4, 80, align=BASE), (0, 0, 40))


def test_an_unknown_board_is_refused():
    with pytest.raises(ValueError, match="openGrid"):
        multiconnect_slots(Box(120, 8, 80, align=BASE), (0, 0, 40), board="pegboard")


def test_every_free_hole_is_drawn_as_a_ghost(recorded):
    part = carried(skadis_pegs(back(), (0, 0, 60)))
    spec = part._nurb_pegboards[0]
    assert len(ghosts(part)) == len(spec["available"]) - len(spec["active"])
    [row] = rows(part)
    assert row["board"] == "SKÅDIS" and row["facing"] == "-Y" and len(row["active"]) == 4


def test_hooks_printed_standing_warn(recorded):
    part = carried(skadis_pegs(back(), (0, 0, 60)))
    [warn] = findings(part)
    assert warn.rule == "skadis_print"


def test_hooks_printed_upside_down_do_not_warn(recorded):
    part = carried(skadis_pegs(back(), (0, 0, 60), up=(0, 0, -1)))
    assert findings(part) == []
    assert pegboard_findings(part) == []


def test_hooks_printed_upside_down_have_nothing_in_the_air(recorded):
    from nurb import checks

    for thickness in (3.0, 5.0, 6.0):
        part = skadis_pegs(Box(16, 10, 24, align=BASE), (0, 0, 12), pegs="top", board_thickness=thickness, up=(0, 0, -1))
        assert checks.run(part, checks.Context(), only=["floating"]) == []


def test_a_hook_goes_in_raised_and_drops_to_hang(recorded):
    """Raised by the drop, the whole hook passes the 15mm slot; dropped, its plate sits 6 below the arm."""
    from nurb.pegboards import HOOK_DROP, SLOT_LENGTH, _hook

    hook = _hook(5.0)
    box = hook.bounding_box()
    # In the board (z 0 to 5) the hook is no taller than the slot once raised.
    within = hook & Pos(0, 0, 2.5) * Box(10, 40, 5)
    tall = within.bounding_box()
    assert tall.max.Y + HOOK_DROP - (-2.5) <= SLOT_LENGTH - 0.5 + 1e-6
    assert box.min.Y == pytest.approx(-2.5 - HOOK_DROP)


def test_the_print_warning_reaches_a_mesh_part(recorded):
    part = skadis_pegs(Mesh(back()), (0, 0, 60))
    from nurb import checks

    assert "skadis_print" in [f.rule for f in checks.run(part, checks.Context())]


def test_pegs_on_a_mesh_ignore_degenerate_triangles():
    import numpy as np
    import trimesh

    from nurb.pegboards import _flat_face

    raw = Mesh(back()).trimesh
    n = len(raw.vertices)
    verts = np.vstack([raw.vertices, [[0.0, 0.0, 0.0], [0.0, 0.0, 0.0], [0.0, 0.0, 120.0]]])
    faces = np.vstack([raw.faces, [[n, n + 1, n + 2]]])
    dirty = Mesh(trimesh.Trimesh(vertices=verts, faces=faces, process=False))
    triangles, normal = _flat_face(dirty, np.array([0.0, 0.0, 60.0]))
    assert len(triangles) > 0
    assert normal == pytest.approx([0.0, -1.0, 0.0], abs=1e-6)


@pytest.mark.parametrize("name", ["skadis_rack", "skadis_rack_fit_test", "multiconnect_shelf"])
def test_the_examples_build_as_one_piece_with_their_connectors(name):
    shape, _, _ = builder.build(PARTS / f"{name}.py")
    assert len(shape.solids()) == 1
    assert shape._nurb_pegboards and all(spec["active"] for spec in shape._nurb_pegboards)
    assert findings(shape) == []


def test_the_engine_puts_the_pegboard_in_the_stats_and_its_ghosts_in_the_glb(tmp_path):
    import io

    import trimesh

    from nurb import engine_run

    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "plate.py").write_text(
        "from nurb import *\n\n\n@part\ndef plate():\n"
        "    return skadis_pegs(Box(100, 10, 120, align=(Align.CENTER, Align.MIN, Align.MIN)), (0, 0, 60))\n"
    )
    result = engine_run._build_in_process(tmp_path, "plate")
    [row] = result["stats"]["pegboard"]
    assert row["board"] == "SKÅDIS" and len(row["active"]) == 4 and len(row["available"]) > 4
    assert "skadis_print" in [f["rule"] for f in result["findings"]]
    scene = trimesh.load(io.BytesIO(result["glb_bytes"]), file_type="glb", force="scene")
    assert "context" in scene.geometry
