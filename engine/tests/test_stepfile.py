"""A STEP file as a part's own shape: the same solid in, through the project, and out again."""

import collections
import re

import pytest
from build123d import Axis, Box, Circle, Compound, Cylinder, Ellipse, Plane, Pos, Rectangle, RegularPolygon, Rot, Solid, chamfer, export_step, extrude, fillet, loft, mirror
from build123d import import_step as reader
from nanocct.ShapeProcess import ShapeProcess
from nanocct.STEPCAFControl import STEPCAFControl_Writer
from nanocct.XSControl import XSControl_WorkSession

from nurb import builder, db, engine_run, mcp_server, scan, share, stepfile


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    conn.close()


def bracket():
    """Fillets, a loft, counterbores and a tilted hole, away from the origin: nothing a plate's five numbers could say."""
    body = fillet(Box(70, 40, 8).edges().filter_by(Axis.Z), 7)
    body += Pos(-26, 0, 17) * fillet(Box(10, 40, 30).edges().filter_by(Axis.X).group_by(Axis.Z)[-1], 9)
    body += Pos(12, 0, 4) * loft([Circle(12).face(), Pos(3, 0, 16) * Ellipse(9, 6).face()])
    for y in (-13, 13):
        body -= Pos(27, y, 0) * (Cylinder(2.25, 20) + Pos(0, 0, 3) * Cylinder(4.1, 4.4))
    body -= Pos(-26, 0, 20) * Rot(0, 72, 0) * Cylinder(3.3, 40)
    return (Pos(31, -12, 9) * body).solids()[0]


def dial():
    base = Box(30, 30, 6) - Pos(0, 0, 2) * Cylinder(6.1, 4)
    base.label = "base"
    knob = Pos(0, 0, 9) * fillet(Cylinder(6, 16).edges(), 1.5)
    knob.label = "knob"
    inner = Pos(40, 0, 0) * Compound(label="turned", children=[Rot(0, 0, 30) * knob])
    return Compound(label="dial", children=[base, inner])


def same(a, b):
    """Held against each other every way the shape can be asked."""
    assert a.is_valid and b.is_valid
    assert b.volume == pytest.approx(a.volume, rel=1e-9)
    assert b.area == pytest.approx(a.area, rel=1e-9)
    one, two = a.bounding_box(), b.bounding_box()
    assert [*two.min, *two.max] == pytest.approx([*one.min, *one.max], abs=1e-6)
    assert collections.Counter(f.geom_type for f in b.faces()) == collections.Counter(f.geom_type for f in a.faces())
    for x, y in ((a, b), (b, a)):
        left = x.cut(y)
        assert sum(s.volume for s in left.solids()) == pytest.approx(0, abs=1e-6)


def project(tmp_path, shape):
    (tmp_path / "meshes").mkdir(exist_ok=True)
    (tmp_path / "parts").mkdir(exist_ok=True)
    export_step(shape, tmp_path / "meshes/thing.step")
    return tmp_path


def build(root, returned, name="thing", **values):
    path = root / "parts" / f"{name}.py"
    path.write_text(f"from nurb import *\n\n@part\ndef {name}(drill=5.0):\n    return {returned}\n", encoding="utf-8")
    return builder.build(path, values)[0]


def test_the_shape_in_the_file_is_the_part_and_goes_out_again_unchanged(tmp_path):
    root = project(tmp_path, bracket())
    made = build(root, 'import_step("meshes/thing.step")')
    assert isinstance(made, Solid)
    same(bracket(), made)
    export_step(made, tmp_path / "again.step")
    same(bracket(), reader(tmp_path / "again.step"))


def test_later_work_is_on_the_exact_shape(tmp_path):
    root = project(tmp_path, bracket())
    drilled = build(root, 'import_step("meshes/thing.step") - Pos(20, -12, 9) * Cylinder(drill / 2, 40)', drill=4)
    expected = bracket() - Pos(20, -12, 9) * Cylinder(2, 40)
    same(expected.solids()[0], drilled.solids()[0])
    rim = "[e for e in body.edges() if e.geom_type == GeomType.CIRCLE and abs(e.radius - 4.1) < 1e-6]"
    broken = build(root, f"(lambda body: chamfer({rim}, 0.4))(import_step('meshes/thing.step'))")
    assert broken.is_valid and 0 < bracket().volume - broken.volume < 20


@pytest.mark.parametrize("line", ["from build123d import *", "from build123d import import_step"])
def test_the_file_is_found_when_build123d_is_imported_last(tmp_path, line):
    root = project(tmp_path, bracket())
    path = root / "parts/thing.py"
    path.write_text(f"from nurb import *\n{line}\n\n@part\ndef thing():\n    return import_step('meshes/thing.step')\n", encoding="utf-8")
    same(bracket(), builder.build(path, {})[0])


def test_an_absolute_path_and_the_old_way_to_write_it_still_work(tmp_path):
    root = project(tmp_path, bracket())
    same(bracket(), build(root, f"import_step({str(root / 'meshes/thing.step')!r}).solids()[0]"))


def test_a_file_in_inches_comes_in_at_its_real_size(tmp_path):
    root = project(tmp_path, Box(2, 1, 0.5))
    path = root / "meshes/thing.step"
    unit = re.compile(r"#(\d+) = \( LENGTH_UNIT\(\) NAMED_UNIT\(\*\) SI_UNIT\(\.MILLI\.,\.METRE\.\) \);")
    inches = (
        r"#\1 = ( CONVERSION_BASED_UNIT('INCH',#9001) LENGTH_UNIT() NAMED_UNIT(#9003) );\n"
        "#9001 = LENGTH_MEASURE_WITH_UNIT(LENGTH_MEASURE(25.4),#9002);\n"
        "#9002 = ( LENGTH_UNIT() NAMED_UNIT(*) SI_UNIT(.MILLI.,.METRE.) );\n"
        "#9003 = DIMENSIONAL_EXPONENTS(1.,0.,0.,0.,0.,0.,0.);"
    )
    said, found = unit.subn(inches, path.read_text())
    assert found == 1
    path.write_text(said)
    same(Box(50.8, 25.4, 12.7).solids()[0], build(root, 'import_step("meshes/thing.step")'))


def test_bodies_keep_their_places_and_one_can_be_picked(tmp_path):
    root = project(tmp_path, dial())
    whole = build(root, 'import_step("meshes/thing.step")')
    assert [c.label for c in whole.children] == ["base", "knob"]
    assert whole.children[1].center().X == pytest.approx(40)
    assert whole.volume == pytest.approx(dial().volume)
    for body in ("2", "'knob'"):
        knob = build(root, f'import_step("meshes/thing.step", body={body})')
        same(whole.children[1], knob)
    for body in ("3", "0", "True", "'lid'"):
        with pytest.raises(ValueError, match="1. base, 2. knob"):
            build(root, f'import_step("meshes/thing.step", body={body})')


def test_a_name_that_several_bodies_have_asks_for_a_number(tmp_path):
    screws = [Pos(x, 0, 0) * Cylinder(2, 8) for x in (0, 10)]
    for screw in screws:
        screw.label = "screw"
    root = project(tmp_path, Compound(label="pair", children=screws))
    with pytest.raises(ValueError, match="several bodies called 'screw'"):
        build(root, 'import_step("meshes/thing.step", body="screw")')


def test_what_one_build_does_to_a_shape_stays_in_that_build(tmp_path):
    root = project(tmp_path, bracket())
    build(root, '(lambda s: (setattr(s, "label", "mine"), s)[1])(import_step("meshes/thing.step"))')
    assert build(root, 'import_step("meshes/thing.step")').label != "mine"
    # A new file under the old name is a new shape.
    export_step(Box(5, 6, 7), root / "meshes/thing.step")
    same(Box(5, 6, 7).solids()[0], build(root, 'import_step("meshes/thing.step")'))


@pytest.mark.parametrize("content", [b"", b"hello", "cut"])
def test_a_file_that_is_no_step_model_says_so(tmp_path, content):
    root = project(tmp_path, bracket())
    path = root / "meshes/thing.step"
    path.write_bytes(path.read_bytes()[:9000] if content == "cut" else content)
    with pytest.raises(ValueError, match="could not be read as a STEP model"):
        build(root, 'import_step("meshes/thing.step")')


def test_surfaces_alone_are_refused_and_beside_a_solid_are_counted(tmp_path):
    sheet = Rectangle(10, 10).face()
    root = project(tmp_path, sheet)
    with pytest.raises(ValueError, match="no solids"):
        build(root, 'import_step("meshes/thing.step")')
    project(tmp_path, Compound(children=[Box(5, 5, 5), Pos(20, 0, 0) * sheet]))
    found, loose = stepfile.read(root / "meshes/thing.step")
    assert len(found) == loose == 1
    assert "1 loose surface in the file" in scan.describe(root / "meshes/thing.step")[0]


def test_a_wrong_path_names_the_files_there_are(tmp_path):
    root = project(tmp_path, bracket())
    with pytest.raises(ValueError, match="This project keeps: meshes/thing.step"):
        build(root, 'import_step("thing.step")')
    with pytest.raises(ValueError, match="load_mesh"):
        build(root, 'import_step("meshes/thing.stl")')


def test_the_chat_hears_that_the_file_is_the_design(tmp_path):
    root = project(tmp_path, dial())
    said, _ = scan.describe(root / "meshes/thing.step", "meshes/thing.step")
    assert 'starts from import_step("meshes/thing.step")' in said and "Never draw it again" in said
    assert "2 separate bodies" in said and "2. knob: 12 x 12 x 16 mm" in said and "body=1" in said
    assert 'load_mesh("' not in said
    assert "For a simple flat plate, offer a version with sizes to change" in said
    # A file without a word is the request, and the words lead to pieces that can be printed.
    assert "says nothing with it" in said and "before you ask anything" in said


def test_each_body_as_a_part_of_its_own_is_in_its_place_and_can_be_printed(tmp_path):
    root = project(tmp_path, dial())
    for n, name in enumerate(("base", "knob"), 1):
        build(root, f'import_step("meshes/thing.step", body={n})', name)
    path = root / "parts/whole.py"
    path.write_text('from nurb import *\n\n@assembly\ndef whole():\n    return use("base"), use("knob")\n', encoding="utf-8")
    whole = builder.build(path)[0]
    assert whole.volume == pytest.approx(dial().volume)
    assert [*whole.bounding_box().max] == pytest.approx([*dial().bounding_box().max], abs=1e-6)
    assert [piece.label for piece in builder.print_set(whole)] == ["base", "knob"]


def test_a_plate_that_cannot_get_sizes_falls_back_to_the_exact_shape(conn, tmp_path):
    root = project(tmp_path, bracket())
    pid = db.create_project(conn, "bracket")
    db.set_project_file(conn, pid, "meshes/thing.step", (root / "meshes/thing.step").read_bytes())
    later = mcp_server.recover_part(conn, {"project_id": pid, "mesh": "meshes/thing.step"}, "")
    assert "import_step('meshes/thing.step')" in later.work().content[0].text


SOURCE = 'from nurb import *\n\n@part\ndef thing():\n    return import_step("meshes/thing.step")\n'


def row(conn, project_id):
    (only,) = [part for part in db.parts_of(conn, project_id) if part["kind"] == "part"]
    return only


def exported(conn, part_id, tmp_path):
    out = tmp_path / "out.step"
    out.write_bytes(engine_run.export_part(conn, part_id, "step")[0])
    return reader(out)


def test_it_stays_exact_through_the_library_a_move_and_a_shared_link(conn, tmp_path):
    root = project(tmp_path, bracket())
    data = (root / "meshes/thing.step").read_bytes()
    first, second = db.create_project(conn, "one"), db.create_project(conn, "two", folder=True)
    db.set_project_file(conn, first, "meshes/thing.step", data)
    part = db.create_part(conn, first, "thing", SOURCE)
    assert engine_run.run_build(conn, part)[1]["error"] is None
    same(bracket(), exported(conn, part, tmp_path))
    bundle = share.bundle(conn, row(conn, first), db.latest_ok_run(conn, part), {})
    assert [f["path"] for f in bundle["files"]] == ["meshes/thing.step"]
    db.move_part(conn, part, second)
    same(bracket(), exported(conn, part, tmp_path))
    landed, _ = share.land(conn, bundle)
    db.approve_project(conn, landed)
    same(bracket(), exported(conn, row(conn, landed)["id"], tmp_path))


def told(shape, write, text):
    """What a file says, without the moment it was written and the kernel's count of what it wrote."""
    write(shape, str(text))
    return re.sub(r"FILE_NAME\(.*?;|NEXT_ASSEMBLY_USAGE_OCCURRENCE\('\d+'", "", text.read_text(), flags=re.S)


EVERY_REPAIR = {ShapeProcess.Operation.DirectFaces, ShapeProcess.Operation.SplitCommonVertex}


@pytest.mark.parametrize("shape, touch", [
    (Box(20, 20, 4) - Pos(-5, 0) * Cylinder(3, 4) - Pos(5, 0) * Cylinder(3, 4), False),
    (extrude(Rectangle(30, 20) - Pos(-3, 0) * RegularPolygon(3, 4) - Pos(3, 0) * RegularPolygon(3, 4), 2), True),
    (mirror(Pos(5, 5) * Cylinder(3, 4), about=Plane.YZ), False),
    (chamfer(Cylinder(5, 10).edges().group_by(Axis.Z)[0], 1), False),
], ids=["two holes", "two holes that touch", "mirrored", "chamfered"])
def test_the_search_for_holes_that_touch_is_only_left_out_where_none_do(shape, touch, tmp_path):
    def with_every_repair(shape, path):
        STEPCAFControl_Writer(XSControl_WorkSession(), False).SetShapeProcessFlags(EVERY_REPAIR)
        export_step(shape, path)

    assert stepfile._outlines_touch(shape.wrapped) == touch
    assert told(shape, stepfile.write, tmp_path / "ours.step") == told(shape, with_every_repair, tmp_path / "all.step")
    back = reader(tmp_path / "ours.step")
    assert back.is_valid and back.volume == pytest.approx(shape.volume) and len(back.faces()) == len(shape.faces())


def test_what_one_writer_is_told_holds_for_the_next():
    """`stepfile.write` is only fast while it does."""
    for repairs in ({ShapeProcess.Operation.DirectFaces}, EVERY_REPAIR):
        STEPCAFControl_Writer(XSControl_WorkSession(), False).SetShapeProcessFlags(repairs)
        assert STEPCAFControl_Writer(XSControl_WorkSession(), False).GetShapeProcessFlags() == (repairs, True)
