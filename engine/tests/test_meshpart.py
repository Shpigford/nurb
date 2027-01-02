"""A part that stays a mesh: dense files cut and joined, judged, exported."""

import json
import time

import pytest
import trimesh
from build123d import Box, Cylinder, Pos, Rot

from nurb import Mesh, checks, db, engine_run, import_stl, load_mesh, mcp_server, meshpart, scan, skadis_pegs
from nurb.meshpart import ROOT


def written(tmp_path, mesh, name="part.stl"):
    target = tmp_path / name
    mesh.export(target)
    return target


def sphere(radius=20.0, subdivisions=5):
    """A closed, curved mesh far past the triangle ceiling `import_stl` keeps."""
    return trimesh.creation.icosphere(subdivisions=subdivisions, radius=radius)


def test_a_dense_curved_mesh_loads_and_cuts_where_import_stl_refuses(tmp_path):
    target = written(tmp_path, sphere(subdivisions=6))  # 81,920 triangles
    with pytest.raises(ValueError, match="load_mesh"):
        import_stl(target)
    started = time.perf_counter()
    cut = load_mesh(target) - Pos(0, 0, 20) * Box(50, 50, 40)
    assert time.perf_counter() - started < 5
    assert cut.trimesh.is_watertight
    # The top half went: what is left is the lower hemisphere.
    assert cut.bounding_box().max.Z == pytest.approx(0, abs=0.05)
    assert cut.volume == pytest.approx(load_mesh(target).volume / 2, rel=0.01)


def test_locations_move_a_mesh_and_a_solid_starts_one(tmp_path):
    mesh = load_mesh(written(tmp_path, trimesh.creation.box([10, 10, 10])))
    moved = Pos(100, 0, 0) * mesh
    assert moved.center().X == pytest.approx(100)
    turned = Rot(0, 0, 90) * Mesh(Box(40, 10, 10))
    assert turned.bounding_box().size.Y == pytest.approx(40)
    assert mesh.sources == moved.sources == ((tmp_path / "part.stl").as_posix(),)
    joined = Mesh(Box(40, 10, 10)) + moved
    assert joined.sources == moved.sources


def test_a_relative_path_reads_from_the_project_being_built(tmp_path):
    (tmp_path / "meshes").mkdir()
    written(tmp_path / "meshes", trimesh.creation.box([10, 10, 10]), "kept.stl")
    token = ROOT.set(tmp_path)
    try:
        assert load_mesh("meshes/kept.stl").sources == ("meshes/kept.stl",)
        with pytest.raises(ValueError, match="This project keeps: meshes/kept.stl"):
            load_mesh("meshes/gone.stl")
    finally:
        ROOT.reset(token)


def test_an_open_surface_is_refused_and_an_inverted_one_is_turned_right(tmp_path):
    box = trimesh.creation.box([10, 10, 10])
    torn = trimesh.Trimesh(box.vertices, box.faces[2:])
    with pytest.raises(ValueError, match="torn.stl has an opening"):
        load_mesh(written(tmp_path, torn, "torn.stl"))
    inverted = box.copy()
    inverted.invert()
    assert load_mesh(written(tmp_path, inverted, "inside_out.stl")).volume == pytest.approx(1000)


def test_a_mesh_is_scaled_before_its_pegboard_hooks_and_not_after():
    hooked = Mesh(Pos(0, 0, 60) * Box(100, 20, 120))
    hooked = skadis_pegs(hooked.scaled(1.1), at=(0, 11, 60))
    assert hooked.pegboards and hooked.scaled(1).pegboards == hooked.pegboards
    with pytest.raises(ValueError, match="scale the mesh before its pegboard hooks"):
        hooked.scaled(0.9)


def test_meshes_apart_are_two_pieces_and_a_sealed_cavity_is_not_one():
    left = Mesh(Box(10, 10, 10))
    apart = left + Pos(10.5, 0, 0) * Mesh(Box(10, 10, 10))
    overlapping = left + Pos(9, 0, 0) * Mesh(Box(10, 10, 10))
    found = checks.run(apart, checks.Context())
    assert len(apart.bodies()) == 2 and [f.rule for f in found] == ["solids"]
    assert "overlap" in found[0].message
    assert len(overlapping.bodies()) == 1
    assert [f.rule for f in checks.run(overlapping, checks.Context())] == []
    hollow = Mesh(Box(20, 20, 20)) - Mesh(Box(10, 10, 10))
    assert len(hollow.bodies()) == 1
    # The cavity's roof is a real overhang; what matters is that it is not a piece.
    assert "solids" not in [f.rule for f in checks.run(hollow, checks.Context())]


@pytest.mark.parametrize("gap", [0, 1])
def test_one_thin_spot_in_a_fine_mesh_is_found(gap):
    """Two triangles of 200,000, which a sample of them would miss most of the time. With a gap the mesh is open."""
    body = trimesh.creation.box((40, 40, 10))
    for _ in range(7):
        body = body.subdivide()
    points = body.vertices.copy()
    pit = (abs(points[:, :2] - 5.15) < 0.2).all(axis=1) & (points[:, 2] > 4)
    assert pit.sum() == 4
    points[pit, 2] = -4.7
    wall = Mesh(trimesh.Trimesh(points, body.faces[gap:], process=False))
    finding, = meshpart._thin(wall, checks.Context())
    assert finding.value == pytest.approx(0.3, abs=0.001)
    assert finding.where[:2] == pytest.approx((5.15, 5.15), abs=0.2)


def test_a_mesh_part_is_judged_on_fit_and_overhang():
    big = Mesh(Box(400, 20, 20))
    assert [f.rule for f in checks.run(big, checks.Context())] == ["build_volume"]
    # A T stood on its stem: the bar's underside hangs over air.
    tee = Mesh(Pos(0, 0, 10) * Box(4, 4, 20)) + Mesh(Pos(0, 0, 22) * Box(40, 10, 4))
    overhang = checks.run(tee, checks.Context())
    assert [f.rule for f in overhang] == ["overhang"]
    assert overhang[0].severity == checks.WARN
    # The brim decision reads checks.run with `only`, and a mesh answers it too.
    assert checks.run(tee, checks.Context(), only={"warp_risk"}) == []


def test_a_mesh_part_is_judged_on_its_hardware_like_a_solid_one(tmp_path):
    from nurb import builder

    (tmp_path / "parts").mkdir()
    path = tmp_path / "parts" / "grip.py"
    # An insert 1.5mm from the edge: too little plastic around it, mesh or not.
    path.write_text(
        "from nurb import *\n\n\n@part\ndef grip(mesh=True):\n"
        "    body = Box(40, 40, 10) - fasten(Pos(18.5, 0, 5) * Rot(180, 0, 0), 'M3')\n"
        "    return Mesh(body) if mesh else body\n"
    )
    for mesh in (False, True):
        shape = builder.build(path, overrides={"mesh": mesh})[0]
        assert [f.rule for f in checks.run(shape)] == ["insert_wall"]


@pytest.mark.parametrize("case, rules", [
    ("thin", ["min_wall"]),  # a 0.3mm wall
    ("pierced", ["hole_ceiling"]),  # a counterbore printed mouth-down
    ("boss", []),  # a post through the ceiling carries its own rim
    ("magnet", []),  # the 0.2mm cover prints onto the magnet
])
def test_a_mesh_part_is_judged_on_walls_and_hole_ceilings_like_a_solid_one(tmp_path, case, rules):
    from nurb import builder

    (tmp_path / "parts").mkdir()
    path = tmp_path / "parts" / "walls.py"
    path.write_text(
        "from nurb import *\n\n\n@part\ndef walls(case='thin', mesh=True):\n"
        "    base = (Align.CENTER, Align.CENTER, Align.MIN)\n"
        "    if case == 'thin':\n"
        "        body = Box(20, 20, 10, align=base) - Pos(0, 0, 1) * Box(19.4, 18, 10, align=base)\n"
        "    elif case == 'pierced':\n"
        "        body = Box(20, 20, 10, align=base) - Cylinder(3.2, 5, align=base) - Cylinder(1.7, 10, align=base)\n"
        "    elif case == 'boss':\n"
        "        body = Box(20, 20, 10, align=base) - Cylinder(3.2, 5, align=base) + Cylinder(1.7, 5, align=base)\n"
        "    else:\n"
        "        body = Box(20, 20, 6, align=base) - magnet(Pos(0, 0, 3), '6x2', method='embed')\n"
        "    return Mesh(body) if mesh else body\n"
    )
    for mesh in (False, True):
        shape = builder.build(path, overrides={"case": case, "mesh": mesh})[0]
        assert [f.rule for f in checks.run(shape)] == rules


def test_the_description_says_how_to_open_a_kept_mesh(tmp_path):
    target = written(tmp_path, trimesh.creation.box([10, 20, 30]), "bracket.stl")
    kept, _ = scan.describe(target, "meshes/bracket.stl")
    assert 'load_mesh("meshes/bracket.stl")' in kept
    assert "It sits at x -5 to 5, y -10 to 10, z -15 to 15 mm." in kept
    loose, _ = scan.describe(target)
    assert "load_mesh" not in loose and "not stored" in loose


MESH_PART = """
from nurb import *

@part
def graft(pocket=6.0, sink=1.0):
    base = load_mesh("meshes/base.stl") - Pos(0, 0, 10) * Cylinder(pocket / 2, 10)
    return base + Pos(0, 0, 10 - sink) * load_mesh("meshes/ball.stl")
"""


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db")
    yield conn
    conn.close()


def _project_with_meshes(conn, tmp_path):
    project_id = json.loads(mcp_server.dispatch(conn, "create_project", {}, "http://x").content[0].text)["id"]
    base = trimesh.creation.box([30, 30, 10])
    base.apply_translation([0, 0, 5])
    db.add_project_file(conn, project_id, "meshes/base.stl", written(tmp_path, base, "base.stl").read_bytes())
    db.add_project_file(conn, project_id, "meshes/ball.stl", written(tmp_path, sphere(8, 4), "ball.stl").read_bytes())
    return project_id


def test_a_mesh_part_builds_lists_its_files_and_exports_through_the_engine(conn, tmp_path):
    project_id = _project_with_meshes(conn, tmp_path)
    listed = json.loads(mcp_server.dispatch(conn, "get_project", {"project_id": project_id}, "http://x").content[0].text)
    assert listed["meshes"] == ["meshes/ball.stl", "meshes/base.stl"]
    wrote = mcp_server.dispatch(
        conn, "write_part_source", {"project_id": project_id, "part_name": "graft", "source": MESH_PART}, "http://x"
    )
    built = json.loads(wrote.content[0].text)
    assert built["status"] == "ok", built
    assert built["stats"]["meshes"] == ["meshes/base.stl", "meshes/ball.stl"]
    assert "a mesh" in built["inspect"] and "starts from meshes/base.stl" in built["inspect"]
    part_id = conn.execute("SELECT id FROM parts WHERE name = 'graft'").fetchone()["id"]
    stl, name, _ = engine_run.export_part(conn, part_id, "stl")
    assert name == "graft.stl" and len(stl) > 84
    three, _, _ = engine_run.export_part(conn, part_id, "3mf")
    assert three[:2] == b"PK"
    with pytest.raises(ValueError, match="STEP carries solids"):
        engine_run.export_part(conn, part_id, "step")


def test_cylinders_cut_into_a_mesh_are_round_to_the_export_tolerance():
    cut = Mesh(Box(20, 20, 10)) - Mesh(Cylinder(5, 20))
    hole = Mesh(Box(20, 20, 10)).volume - cut.volume
    assert hole == pytest.approx(3.14159 * 25 * 10, rel=0.002)


def _folder(tmp_path, name, source):
    (tmp_path / "parts").mkdir(exist_ok=True)
    (tmp_path / "meshes").mkdir(exist_ok=True)
    written(tmp_path / "meshes", trimesh.creation.box([10, 10, 10]), "cube.stl")
    path = tmp_path / "parts" / f"{name}.py"
    path.write_text(source)
    return path


def test_a_mesh_loaded_at_the_top_of_a_part_file_reads_from_the_project(tmp_path):
    from nurb import builder

    path = _folder(tmp_path, "hoisted", '''from nurb import *

CUBE = load_mesh("meshes/cube.stl")


@part
def hoisted(gap=1.0):
    return CUBE + Pos(10 - gap, 0, 0) * CUBE
''')
    shape, _, _ = builder.build(path)
    assert shape.bounding_box().size.X == pytest.approx(19)
    assert shape.bounding_box().center().X == pytest.approx(4.5)


def test_a_solid_from_a_file_says_what_was_fixed_in_it_too(conn, tmp_path):
    project_id = json.loads(mcp_server.dispatch(conn, "create_project", {}, "http://x").content[0].text)["id"]
    box = trimesh.creation.box([30, 20, 10])
    box.faces[3] = box.faces[3][::-1].copy()
    db.add_project_file(conn, project_id, "meshes/box.stl", written(tmp_path, box, "box.stl").read_bytes())
    source = "from nurb import *\n\n\n@part\ndef block(hole=4.0):\n    return import_stl('meshes/box.stl') - Cylinder(hole / 2, 30)\n"
    wrote = mcp_server.dispatch(conn, "write_part_source", {"project_id": project_id, "part_name": "block", "source": source}, "http://x")
    built = json.loads(wrote.content[0].text)
    assert built["status"] == "ok", built
    assert built["stats"]["meshes"] == [{"path": "meshes/box.stl", "mended": "One triangle turned the right way.", "solid": True}]


def test_an_assembly_refuses_a_mesh_part_in_words(tmp_path):
    from nurb import builder

    _folder(tmp_path, "cube", '''from nurb import *


@part
def cube(size=1.0):
    return load_mesh("meshes/cube.stl").scaled(size)
''')
    path = tmp_path / "parts" / "rig.py"
    path.write_text('''from nurb import *


@assembly
def rig(open_deg=0.0):
    return Box(40, 40, 2), use("cube")
''')
    with pytest.raises(ValueError, match="cube is a mesh part, and an assembly places solids"):
        builder.build(path)


def test_one_object_opens_out_of_a_3mf_that_holds_several(tmp_path):
    from build123d import Mesher

    target = tmp_path / "plate.3mf"
    mesher = Mesher()
    mesher.add_shape(Box(10, 10, 10))
    mesher.add_shape(Pos(40, 0, 0) * Box(20, 5, 5))
    mesher.write(str(target))
    with pytest.raises(ValueError, match=r"holds 2 objects .*object=1"):
        load_mesh(target)
    second = load_mesh(target, object=2)
    assert second.bounding_box().size.X == pytest.approx(20)
    with pytest.raises(ValueError, match="no object 3"):
        load_mesh(target, object=3)


def test_a_mirrored_component_is_not_read_inside_out(tmp_path):
    import zipfile

    def mesh_xml(box):
        v = "".join(f'<vertex x="{x}" y="{y}" z="{z}"/>' for x, y, z in box.vertices)
        t = "".join(f'<triangle v1="{a}" v2="{b}" v3="{c}"/>' for a, b, c in box.faces)
        return f"<mesh><vertices>{v}</vertices><triangles>{t}</triangles></mesh>"

    big = trimesh.creation.box((20, 20, 20))
    big.apply_translation((10, 10, 10))
    small = trimesh.creation.box((10, 10, 10))
    small.apply_translation((5, 5, 25))
    core = "http://schemas.microsoft.com/3dmanufacturing/core/2015/02"
    root = (f'<model unit="millimeter" xmlns="{core}"><resources>'
            f'<object id="1" type="model">{mesh_xml(big)}</object>'
            f'<object id="2" type="model">{mesh_xml(small)}</object>'
            '<object id="3" type="model"><components><component objectid="1"/>'
            '<component objectid="2" transform="-1 0 0 0 1 0 0 0 1 20 0 0"/>'
            '</components></object></resources><build><item objectid="3"/></build></model>')
    path = tmp_path / "mirror.3mf"
    with zipfile.ZipFile(path, "w") as z:
        z.writestr("3D/3dmodel.model", root)
    # One mirrored piece beside a plain one: the total stays positive, so only the reader can fix it.
    assert round(load_mesh(str(path)).volume) == 9000


def test_a_mesh_cut_to_nothing_exports_nothing_rather_than_an_empty_file(tmp_path):
    from nurb import builder

    empty = Mesh(Box(10, 10, 10)) - Mesh(Box(20, 20, 20))
    assert empty.triangles == 0
    with pytest.raises(builder.BuildError, match="no geometry"):
        builder.write_stl(empty, tmp_path / "empty.stl")


def test_moving_a_mesh_part_carries_the_files_it_opens(conn, tmp_path):
    project_id = _project_with_meshes(conn, tmp_path)
    mcp_server.dispatch(
        conn, "write_part_source", {"project_id": project_id, "part_name": "graft", "source": MESH_PART}, "http://x"
    )
    part_id = conn.execute("SELECT id FROM parts WHERE name = 'graft'").fetchone()["id"]
    elsewhere = db.create_project(conn, "elsewhere", folder=True)
    db.move_part(conn, part_id, elsewhere)
    assert db.mesh_paths(conn, elsewhere) == ["meshes/ball.stl", "meshes/base.stl"]
    # A different file under one of those names, in any case, stops the move.
    third = db.create_project(conn, "third", folder=True)
    db.add_project_file(conn, third, "meshes/Ball.stl", b"other triangles")
    with pytest.raises(ValueError, match="already keeps a different meshes/Ball.stl"):
        db.move_part(conn, part_id, third)
    assert conn.execute("SELECT project_id FROM parts WHERE id = ?", (part_id,)).fetchone()[0] == elsewhere


def test_a_mesh_part_lays_out_on_a_print_plate_beside_a_solid():
    from nurb import builder

    bed = (256.0, 256.0, 256.0)
    [plate] = builder.plates([("mesh", Mesh(Box(20, 20, 10))), ("solid", Box(10, 10, 10))], bed)
    placed = [shape for _, shape in plate]
    assert isinstance(placed[0], Mesh) and placed[0].bounding_box().min.Z == pytest.approx(0)
    assert builder.off_plate(placed, bed) == 0
    assert builder.plate_glb(placed, bed)[:4] == b"glTF"


def test_a_flat_operand_is_refused_in_words_rather_than_by_manifold():
    from build123d import Rectangle

    with pytest.raises(ValueError, match="not a closed solid"):
        Mesh(Box(20, 20, 5)) - Mesh(Rectangle(5, 5))
