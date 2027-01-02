"""A scan of the real thing a part is made for: brought in, read, and judged against.

The object is never a solid: a holder is built from its outline, a cover from its
envelope, a clamp from one fitted spot, and the checks say where a part cuts into it.
"""

import io
import json
import time

import numpy as np
import pytest
import trimesh
from build123d import Align, Box, Pos, Rot, extrude

from nurb import db, engine_run, mcp_server, objects
from nurb.objects import Scan

BASE = "http://127.0.0.1:7373"


def drill():
    """A barrel across the top of a handle, like a cordless drill standing on its battery."""
    barrel = trimesh.creation.cylinder(radius=20, height=120, sections=128)
    barrel.apply_transform(trimesh.transformations.rotation_matrix(np.pi / 2, [0, 1, 0]))
    handle = trimesh.creation.box(extents=[30, 25, 90])
    handle.apply_translation([0, 0, -45])
    mesh = trimesh.util.concatenate([barrel, handle])
    mesh = trimesh.Trimesh(mesh.vertices, mesh.faces).subdivide().subdivide()
    mesh.apply_translation([0, 0, -mesh.bounds[0][2]])
    return mesh


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    conn.close()


def call(conn, name, args):
    return mcp_server.dispatch(conn, name, args, BASE)


def payload(result):
    assert result.is_error is False, result.content[0].text
    return json.loads(result.content[0].text)


def part_id(conn, project_id, name):
    return next(row["id"] for row in db.parts_of(conn, project_id) if row["name"] == name)


def test_a_file_name_becomes_an_object_name():
    assert objects.name_for("DeWalt Nailer (scan).STL") == "dewalt_nailer_scan"
    assert objects.name_for("3d-scan.obj") == "object_3d_scan"


def test_a_scan_in_metres_comes_in_as_millimetres_on_the_bed(tmp_path):
    """Scan apps export metres with no unit; the object is kept in mm, base at z 0, centred."""
    box = trimesh.creation.box(extents=[0.04, 0.03, 0.02])
    box.apply_translation([1.0, 2.0, 3.0])
    path = tmp_path / "phone.stl"
    box.export(path)
    name, mesh, found = objects.read(path)
    assert name == "phone"
    assert mesh.extents == pytest.approx([40, 30, 20], abs=1e-3)
    assert mesh.bounds[0] == pytest.approx([-20, -15, 0], abs=1e-3)
    assert found["unit"] == "m" and found["unit_guessed"] is True
    assert "read as metres" in objects.told(found)


def test_outline_is_the_silhouette_grown_by_the_fit():
    scan = Scan("drill", drill())
    face = scan.outline(along="-Z", fit=0.5)
    box = face.bounding_box()
    # Seen from above: the barrel, 120 by 40, grown half a millimetre all round.
    assert (box.min.X, box.max.X) == pytest.approx((-60.5, 60.5), abs=0.15)
    assert (box.min.Y, box.max.Y) == pytest.approx((-20.5, 20.5), abs=0.15)
    # Measured along the edge: OCCT's own area of a dense spline face is a few percent off.
    edge = np.array([tuple(p) for p in face.outer_wire().positions(np.linspace(0, 1, 1500))])[:, :2]
    area = abs(np.dot(edge[:, 0], np.roll(edge[:, 1], -1)) - np.dot(edge[:, 1], np.roll(edge[:, 0], -1))) / 2
    assert area == pytest.approx(121 * 41, rel=0.01)
    # One smooth wall, so a pocket cut from it is a few faces, not hundreds of slivers.
    assert len(face.edges()) == 1
    # It lies at the bottom of the object and faces back up, so extruding it is a pocket.
    assert box.min.Z == pytest.approx(0, abs=1e-6) and face.normal_at().Z == pytest.approx(1)


def test_outline_fit_words_are_clearances():
    scan = Scan("drill", drill())
    snug = scan.outline(along="-Z", fit="snug").bounding_box().size.X
    loose = scan.outline(along="-Z", fit="loose").bounding_box().size.X
    assert loose - snug == pytest.approx(2 * (objects.FITS["loose"] - objects.FITS["snug"]), abs=0.2)
    with pytest.raises(objects.ObjectError, match="snug"):
        scan.outline(fit="tight")


def test_envelope_carries_what_passes_through_each_layer():
    """Dropped in from above, the wide barrel at the top never has to pass the narrow
    handle, but the opening above the handle must clear the barrel's lower half."""
    scan = Scan("drill", drill())
    space = scan.envelope(along="-Z", fit=0.5)
    box = space.bounding_box()
    assert box.min.Z == pytest.approx(-0.5, abs=0.01)
    assert box.max.Z == pytest.approx(110, abs=0.01)
    # A thin slice near the bottom is the handle grown by the fit, not the barrel.
    # Its straight sides sit up to a few tenths outside the fit, never inside it.
    bottom = space & Pos(0, 0, 10) * Box(300, 300, 1)
    size = bottom.bounding_box().size
    assert 31 <= size.X <= 31 + 2 * objects.STRAIGHTEN + 0.1 and 26 <= size.Y <= 26 + 2 * objects.STRAIGHTEN + 0.1
    # Near the top it is the whole barrel.
    top = space & Pos(0, 0, 105) * Box(300, 300, 1)
    assert 121 <= top.bounding_box().size.X <= 121 + 2 * objects.STRAIGHTEN + 0.1


def test_fit_reads_flat_round_and_holes():
    scan = Scan("drill", drill())
    flat = scan.fit((0, 12.5, 40))
    assert flat.kind == "flat"
    assert tuple(flat.direction) == pytest.approx((0, 1, 0), abs=0.01)
    barrel = scan.fit((0, 20, 90))
    assert barrel.kind == "round" and not barrel.inside
    assert barrel.diameter == pytest.approx(40, abs=0.2)
    assert abs(barrel.direction.X) == pytest.approx(1, abs=0.01)

    tube = trimesh.creation.annulus(r_min=8, r_max=15, height=40, sections=256)
    hole = Scan("tube", tube).fit((8, 0, 0))
    assert hole.kind == "round" and hole.inside and hole.diameter == pytest.approx(16, abs=0.2)
    assert "a hole, 16.0 mm across" in str(hole)

    with pytest.raises(objects.ObjectError, match="too little surface"):
        scan.fit((500, 0, 0))


def test_a_noisy_bar_still_reads_its_diameter():
    bar = trimesh.creation.cylinder(radius=11, height=200, sections=256).subdivide().subdivide()
    bar.vertices += np.random.default_rng(0).normal(0, 0.15, bar.vertices.shape)
    found = Scan("bar", bar).fit((11, 0, 10))
    assert found.kind == "round" and found.diameter == pytest.approx(22, abs=0.5)


def test_a_scan_moves_like_a_shape():
    scan = Scan("drill", drill())
    moved = Pos(0, 0, 30) * Rot(0, 0, 90) * scan
    low, high = moved.mesh.bounds
    assert low == pytest.approx([-20, -60, 30], abs=1e-6)
    assert high == pytest.approx([20, 60, 140], abs=1e-6)
    assert scan.mesh.bounds[0][2] == pytest.approx(0)  # the original stays put


def test_the_check_says_how_far_the_part_cuts_into_the_object():
    scan = Scan("drill", drill())
    solid = Box(80, 60, 30, align=(Align.CENTER, Align.CENTER, Align.MIN))
    found = objects.interference(solid, [scan])
    assert len(found) == 1 and found[0].rule == "object" and found[0].severity == "fail"
    assert "cuts 15.0 mm into the drill" in found[0].said
    # A pocket cut from its outline clears it.
    holder = solid - extrude(scan.outline(along="-Z", fit=0.5), amount=30)
    assert objects.interference(holder, [scan]) == []


HOLDER = '''from nurb import *


@part
def holder(depth=30.0, fit: Literal["snug", "normal", "loose"] = "normal"):
    drill = scanned("drill")
    block = Box(150, 60, depth, align=(Align.CENTER, Align.CENTER, Align.MIN))
    pocket = Pos(0, 0, 4) * extrude(drill.outline(along="-Z", fit=fit), amount=depth)
    return show_with(block - pocket, Pos(0, 0, 4) * drill)
'''


def test_a_part_reads_its_object_by_name_and_shows_it(conn, tmp_path):
    project_id = db.create_project(conn, "drill holder")
    scanned = tmp_path / "Drill.stl"
    drill().export(scanned)
    added = payload(call(conn, "add_object", {"project_id": project_id, "path": str(scanned)}))
    assert added["name"] == "drill" and added["size_mm"] == [120.0, 40.0, 110.0]
    assert 'scanned("drill")' in added["note"]

    built = payload(call(conn, "write_part_source", {"project_id": project_id, "part_name": "holder", "source": HOLDER}))
    assert built["status"] == "ok", built
    assert not [f for f in built.get("findings", []) if f["rule"] == "object"], built["findings"]
    run = db.latest_ok_run(conn, part_id(conn, project_id, "holder"))
    scene = trimesh.load(io.BytesIO(run["glb"]), file_type="glb")
    assert "context" in scene.geometry
    assert len(scene.geometry["context"].faces) <= objects.SHOWN

    project = payload(call(conn, "get_project", {"project_id": project_id}))
    assert project["objects"] == [{"name": "drill", "size_mm": [120.0, 40.0, 110.0], "triangles": added["triangles"]}]

    spot = payload(call(conn, "measure_object", {"project_id": project_id, "object": "drill", "point": [0, 20, 90]}))
    assert spot["kind"] == "round" and spot["diameter_mm"] == pytest.approx(40, abs=0.2)
    # A tap where the part shows it, 4 mm up, reads the same spot with its axis moved too.
    tapped = payload(
        call(conn, "measure_object", {"project_id": project_id, "object": "drill", "point": [0, 20, 94], "part_name": "holder"})
    )
    assert tapped["diameter_mm"] == pytest.approx(40, abs=0.2)
    assert tapped["center"][2] == pytest.approx(94, abs=0.2)


def test_an_object_that_only_touches_is_fine_and_one_too_big_says_by_how_much():
    from nurb import Box, Cylinder, Pos

    holder = Box(40, 40, 20) - Cylinder(10, 30)
    assert objects.interference(holder, [Cylinder(10, 40), Pos(60, 0, 0) * Box(5, 5, 5)]) == []
    deep, = objects.interference(holder, [Cylinder(10.6, 40)])
    assert deep.severity == "fail" and deep.value == pytest.approx(0.6, abs=0.02)
    assert "cuts 0.6" in deep.message


def test_a_case_round_a_board_of_many_bodies_is_checked_at_once():
    """A maker's model of a board is a hundred bodies that share edges, so it isn't one closed shape. Each save of a case
    round one took up to a minute."""
    board = [trimesh.creation.box((60, 30, 2), trimesh.transformations.translation_matrix((0, 0, 1)))]
    board += [trimesh.creation.box((3, 2, 2), trimesh.transformations.translation_matrix((x, y, 3))) for x in range(-27, 28, 3) for y in range(-12, 13, 4)]
    scan = Scan("board", trimesh.util.concatenate(board))
    scan.mesh.merge_vertices()
    block = Box(70, 40, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))
    pocket = extrude(scan.outline(along="-Z", fit=0.5), amount=20)
    began = time.process_time()
    assert objects.interference(block - pocket, [scan]) == []
    cut, = objects.interference(block - Pos(1.5, 0, 0) * pocket, [scan])
    assert time.process_time() - began < 3
    assert cut.severity == "fail" and cut.value == pytest.approx(1.0, abs=0.03) and cut.where[0] == pytest.approx(-30, abs=0.1)


def test_a_part_that_cuts_into_its_object_fails_where_it_does(conn, tmp_path):
    project_id = db.create_project(conn, "drill holder")
    scanned = tmp_path / "drill.stl"
    drill().export(scanned)
    payload(call(conn, "add_object", {"project_id": project_id, "path": str(scanned)}))
    tight = HOLDER.replace("Pos(0, 0, 4) * drill)", "Pos(0, 0, 2) * drill)")
    built = payload(call(conn, "write_part_source", {"project_id": project_id, "part_name": "holder", "source": tight}))
    cuts = [f for f in built["findings"] if f["rule"] == "object"]
    assert cuts and cuts[0]["severity"] == "fail" and cuts[0]["where"]


def test_a_missing_object_says_which_ones_exist(conn, tmp_path):
    project_id = db.create_project(conn, "drill holder")
    scanned = tmp_path / "drill.stl"
    drill().export(scanned)
    payload(call(conn, "add_object", {"project_id": project_id, "path": str(scanned)}))
    wrong = HOLDER.replace('scanned("drill")', 'scanned("saw")')
    built = payload(call(conn, "write_part_source", {"project_id": project_id, "part_name": "holder", "source": wrong}))
    assert "no object called 'saw'" in built["error"] and "It has: drill" in built["error"]


def test_bringing_in_a_new_scan_rebuilds_the_parts_that_read_it(conn, tmp_path, monkeypatch):
    project_id = db.create_project(conn, "drill holder")
    scanned = tmp_path / "drill.stl"
    drill().export(scanned)
    payload(call(conn, "add_object", {"project_id": project_id, "path": str(scanned)}))
    payload(call(conn, "write_part_source", {"project_id": project_id, "part_name": "holder", "source": HOLDER}))
    queued = []
    monkeypatch.setattr(engine_run, "want_rebuild", lambda ids, project: queued.extend(ids))
    payload(call(conn, "add_object", {"project_id": project_id, "path": str(scanned)}))
    assert queued == [part_id(conn, project_id, "holder")]


def test_the_doctrine_example_builds_clean_around_its_object(conn, tmp_path):
    """The part the scanned-objects topic shows is a real part, not prose."""
    from importlib.resources import files

    section = files("nurb").joinpath("topics", "scanned-objects.md").read_text(encoding="utf-8")
    source = section[section.index("```python\n") + 10 : section.index("```\n", section.index("```python"))]
    project_id = db.create_project(conn, "drill mount")
    scanned = tmp_path / "drill.stl"
    drill().export(scanned)
    payload(call(conn, "add_object", {"project_id": project_id, "path": str(scanned)}))
    built = payload(call(conn, "write_part_source", {"project_id": project_id, "part_name": "drill_mount", "source": source}))
    assert built["status"] == "ok", built
    assert not [f for f in built["findings"] if f["severity"] == "fail"], built["findings"]


def test_a_tap_near_a_junction_closes_in_on_the_one_shape():
    """A handlebar running into its stem: the default read starts wide, sees both, and
    narrows until it sees the bar alone."""
    bar = trimesh.creation.cylinder(radius=11, height=300, sections=256)
    bar.apply_transform(trimesh.transformations.rotation_matrix(np.pi / 2, [0, 1, 0]))
    stem = trimesh.creation.box(extents=[40, 60, 60])
    stem.apply_translation([0, 0, -30])
    mesh = trimesh.util.concatenate([bar, stem]).subdivide().subdivide()
    mesh.vertices += np.random.default_rng(0).normal(0, 0.1, mesh.vertices.shape)
    found = Scan("handlebar", mesh).fit((28, 0, 11))
    assert found.kind == "round" and found.diameter == pytest.approx(22, abs=0.6)
    assert abs(found.direction.X) == pytest.approx(1, abs=0.02)


def test_a_second_scan_with_a_generic_name_goes_beside_the_first(conn, tmp_path):
    """Every phone scan is scan.stl; the second must not replace the first."""
    project_id = db.create_project(conn, "two scans")
    scanned = tmp_path / "scan.stl"
    drill().export(scanned)
    first = payload(call(conn, "add_object", {"project_id": project_id, "path": str(scanned)}))
    other = tmp_path / "other" / "scan.stl"
    other.parent.mkdir()
    trimesh.creation.box(extents=[40, 30, 20]).export(other)
    second = payload(call(conn, "add_object", {"project_id": project_id, "path": str(other)}))
    assert (first["name"], second["name"]) == ("scan", "scan_2")
    # A named file brought in again is the same object, replaced.
    named = tmp_path / "drill.stl"
    drill().export(named)
    payload(call(conn, "add_object", {"project_id": project_id, "path": str(named)}))
    again = payload(call(conn, "add_object", {"project_id": project_id, "path": str(named)}))
    assert again["name"] == "drill"
    assert [o["name"] for o in payload(call(conn, "get_project", {"project_id": project_id}))["objects"]] == ["drill", "scan", "scan_2"]


def test_a_scan_named_in_another_script_never_replaces_a_different_one(conn, tmp_path):
    project_id = db.create_project(conn, "lid and base")
    kept = []
    for name, size in (("Крышка 2", 30), ("Дно 2", 20), ("Крышка 2", 30), ("Crème lid", 10), ("Crème lid", 12)):
        path = tmp_path / f"{name}.stl"
        trimesh.creation.box(extents=[size, size, size]).export(path)
        kept.append(objects.store(conn, project_id, path)["name"])
    assert kept == ["object_2", "object_2_2", "object_2", "cr_me_lid", "cr_me_lid"]
    assert objects.called("object_2_2") is None


def test_a_holder_cut_from_an_envelope_has_no_strips_that_read_as_chamfers(conn, tmp_path):
    """A traced edge is noisy and its corners are tight; the envelope's walls must not
    come out as millimetre-wide faces the checks call polish in an inside corner."""
    project_id = db.create_project(conn, "drill holder")
    scanned = tmp_path / "drill.stl"
    mesh = drill()
    mesh.vertices += np.random.default_rng(2).normal(0, 0.2, mesh.vertices.shape)
    mesh.export(scanned)
    payload(call(conn, "add_object", {"project_id": project_id, "path": str(scanned)}))
    source = """from nurb import *


@part
def holder(wall=4.0, depth=30.0):
    drill = Pos(0, 0, wall) * scanned("drill")
    base = Box(50, 40, depth + wall, align=(Align.CENTER, Align.CENTER, Align.MIN))
    return show_with(base - drill.envelope(along="-Z"), drill)
"""
    built = payload(call(conn, "write_part_source", {"project_id": project_id, "part_name": "holder", "source": source}))
    assert built["status"] == "ok", built
    assert not [f for f in built["findings"] if f["rule"] in ("concave_cosmetic", "sliver", "object")], built["findings"]


def test_a_lip_that_holds_the_object_is_not_read_as_cutting_into_it():
    """A dovetail slot's 45 degree lip: the nearest face's normal points the wrong way at
    that edge, and a rod clear of every wall must still read clear."""
    from build123d import Plane, Polygon

    block = Box(80, 30, 40, align=(Align.CENTER, Align.CENTER, Align.MIN))
    slot = Plane.XZ * Polygon((-15, 40.01), (15, 40.01), (25, 20), (-25, 20), align=None)
    holder = block - extrude(slot, 20, both=True)
    rod = trimesh.creation.cylinder(radius=3, height=28)
    rod.apply_transform(trimesh.transformations.rotation_matrix(np.pi / 2, [1, 0, 0]))
    rod.apply_translation((10, 0, 33))
    assert objects.interference(holder, [Scan("rod", rod)]) == []
    rod.apply_translation((0, 0, -12))  # now through the slot's floor
    assert objects.interference(holder, [Scan("rod", rod)])[0].severity == "fail"


def test_a_text_stl_left_in_objects_does_not_break_the_listing(conn, tmp_path):
    project_id = db.create_project(conn, "imported")
    text = trimesh.creation.box(extents=[10, 20, 30]).export(file_type="stl_ascii")
    db.set_project_file(conn, project_id, "objects/block.stl", text.encode() if isinstance(text, str) else text)
    assert objects.listed(conn, project_id)[0]["size_mm"] == [10.0, 20.0, 30.0]


def test_the_same_phone_scan_sent_twice_is_kept_once(conn, tmp_path):
    project_id = db.create_project(conn, "retried")
    scanned = tmp_path / "scan.stl"
    drill().export(scanned)
    first = payload(call(conn, "add_object", {"project_id": project_id, "path": str(scanned)}))
    again = payload(call(conn, "add_object", {"project_id": project_id, "path": str(scanned)}))
    assert first["name"] == again["name"] == "scan"


def test_sharing_a_part_carries_only_the_scans_it_reads(conn, tmp_path):
    """A scan is the person's own object: a shared link must not publish one the part never uses."""
    from nurb import share

    project_id = db.create_project(conn, "two parts", folder=True)
    for name in ("drill", "saw"):
        path = tmp_path / f"{name}.stl"
        drill().export(path)
        payload(call(conn, "add_object", {"project_id": project_id, "path": str(path)}))
    payload(call(conn, "write_part_source", {"project_id": project_id, "part_name": "holder", "source": HOLDER}))
    row = next(r for r in db.parts_of(conn, project_id) if r["name"] == "holder")
    run = db.latest_ok_run(conn, row["id"])
    paths = [f["path"] for f in share.bundle(conn, row, run, {})["files"]]
    assert "objects/drill.stl" in paths and "objects/saw.stl" not in paths


def board_step(path):
    """A board with four 2.75 mm mounting holes and a block on top, off the origin like a maker's file."""
    from build123d import Cylinder, export_step

    board = Box(85, 56, 1.6)
    for x in (-29, 29):
        for y in (-24.5, 24.5):
            board -= Pos(x, y, 0) * Cylinder(1.375, 2)
    board += Pos(30, 0, 5.8) * Box(15, 15, 10)
    export_step(Pos(100, 50, 20) * board, path)
    return path


CASE = '''from nurb import *


@part
def case(wall=2.0):
    board = Pos(0, 0, wall) * scanned("board")
    hole = board.fit(near=(-27.625, -24.5, wall + 0.8))
    tray = Box(95, 66, 8, align=(Align.CENTER, Align.CENTER, Align.MIN)) - Pos(0, 0, wall) * Box(89, 60, 8, align=(Align.CENTER, Align.CENTER, Align.MIN))
    post = Pos(hole.center.X, hole.center.Y, 0) * Cylinder(hole.radius - 0.1, wall + 1.6, align=(Align.CENTER, Align.CENTER, Align.MIN))
    return show_with(tray + post, board)
'''


def test_a_step_model_comes_in_exact_and_measures_its_holes_exactly(conn, tmp_path):
    project_id = db.create_project(conn, "pi case")
    added = payload(call(conn, "add_object", {"project_id": project_id, "path": str(board_step(tmp_path / "Board.step"))}))
    assert added["name"] == "board" and added["size_mm"] == [85.0, 56.0, 11.6]
    assert added["exact"] is True and added["unit_guessed"] is False
    assert "STEP model" in added["note"]
    # Kept twice, the same way round: triangles for the viewer and the checks, the model for fits.
    stl = db.project_file(conn, project_id, "objects/board.stl")
    step = db.project_file(conn, project_id, "objects/board.step")
    assert stl and step
    exact = objects._step_from_bytes(step["content"]).bounding_box()
    assert (exact.min.Z, exact.min.X, exact.max.X) == pytest.approx((0, -42.5, 42.5), abs=1e-6)

    project = payload(call(conn, "get_project", {"project_id": project_id}))
    assert project["objects"][0]["exact"] is True

    hole = payload(call(conn, "measure_object", {"project_id": project_id, "object": "board", "point": [-27.6, -24.5, 0.8]}))
    assert hole["exact"] is True and hole["kind"] == "round" and hole["inside"] is True
    assert hole["diameter_mm"] == 2.75 and hole["rms_mm"] == 0
    assert hole["center"][:2] == [-29.0, -24.5] and abs(hole["direction"][2]) == 1
    far = call(conn, "measure_object", {"project_id": project_id, "object": "board", "point": [0, 0, 80]})
    assert far.is_error and "too little surface" in far.content[0].text
    top = payload(call(conn, "measure_object", {"project_id": project_id, "object": "board", "point": [0, 0, 1.7]}))
    assert top["kind"] == "flat" and top["direction"] == [0, 0, 1] and top["center"][2] == 1.6


def test_a_part_reads_a_step_object_exactly_where_it_placed_it(conn, tmp_path):
    project_id = db.create_project(conn, "pi case")
    payload(call(conn, "add_object", {"project_id": project_id, "path": str(board_step(tmp_path / "board.stp"))}))
    built = payload(call(conn, "write_part_source", {"project_id": project_id, "part_name": "case", "source": CASE}))
    assert built["status"] == "ok", built
    # The post fills the hole 0.1 mm under its radius, so it never cuts into the board.
    assert not [f for f in built.get("findings", []) if f["rule"] == "object"], built["findings"]
    # A tap where the part shows it, 2 mm up, reads the hole there.
    tapped = payload(
        call(conn, "measure_object", {"project_id": project_id, "object": "board", "point": [29.0, 25.8, 2.8], "part_name": "case"})
    )
    assert tapped["exact"] and tapped["diameter_mm"] == 2.75 and tapped["center"][:2] == [29.0, 24.5]


def test_a_moved_step_object_fits_in_the_frame_it_was_moved_to(tmp_path):
    name, mesh, _ = objects.read(board_step(tmp_path / "board.step"))
    board = Pos(10, 0, 5) * Rot(90, 0, 0) * Scan(name, mesh, exact=objects._step_from_bytes(mesh.metadata["step"]))
    spot = board.matrix @ np.array([-27.625, -24.5, 0.8, 1])
    found = board.fit(spot[:3])
    assert found.exact and found.kind == "round" and found.radius == pytest.approx(1.375)
    center = board.matrix @ np.array([-29, -24.5, 0.8, 1])
    assert np.allclose([found.center.X, found.center.Y, found.center.Z], center[:3], atol=1e-6)
    assert abs(found.direction.Y) == pytest.approx(1)


def test_a_scan_brought_in_over_a_step_object_drops_the_exact_model(conn, tmp_path):
    project_id = db.create_project(conn, "pi case")
    payload(call(conn, "add_object", {"project_id": project_id, "path": str(board_step(tmp_path / "board.step"))}))
    scanned = tmp_path / "board.stl"
    drill().export(scanned)
    added = payload(call(conn, "add_object", {"project_id": project_id, "path": str(scanned)}))
    assert "exact" not in added
    assert db.project_file(conn, project_id, "objects/board.step") is None


def test_a_step_file_that_fails_or_holds_no_solids_says_why(conn, tmp_path):
    from build123d import Rectangle, export_step

    project_id = db.create_project(conn, "pi case")
    broken = tmp_path / "broken.step"
    broken.write_text("ISO-10303-21;\nnot really\n")
    refused = call(conn, "add_object", {"project_id": project_id, "path": str(broken)})
    assert refused.is_error and "could not be read as a STEP model" in refused.content[0].text
    flat = tmp_path / "surface.step"
    export_step(Rectangle(10, 10), flat)
    refused = call(conn, "add_object", {"project_id": project_id, "path": str(flat)})
    assert refused.is_error and "has no solids" in refused.content[0].text


def test_moving_a_part_carries_its_step_object_and_sharing_leaves_it(conn, tmp_path):
    from nurb import share

    project_id = db.create_project(conn, "pi case")
    payload(call(conn, "add_object", {"project_id": project_id, "path": str(board_step(tmp_path / "board.step"))}))
    payload(call(conn, "write_part_source", {"project_id": project_id, "part_name": "case", "source": CASE}))
    row = next(r for r in db.parts_of(conn, project_id) if r["name"] == "case")
    paths = [f["path"] for f in share.bundle(conn, row, db.latest_ok_run(conn, row["id"]), {})["files"]]
    # The triangles carry the part; the exact model stays home, since it can outgrow a link.
    assert "objects/board.stl" in paths and "objects/board.step" not in paths
    elsewhere = db.create_project(conn, "elsewhere")
    db._carry_meshes(conn, project_id, elsewhere, CASE, False)
    assert db.project_file(conn, elsewhere, "objects/board.step") is not None
