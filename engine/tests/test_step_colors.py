"""The colors a STEP file gives its bodies: read, shown everywhere the design is, and never part of its shape or its print."""

import json
import struct

import pytest
from build123d import Box, Color, Compound, Location, Pos, Solid, export_step
from build123d import import_step as reader

from nurb import builder, color, db, engine_run, serve, share, stepfile
from test_stepfile import conn, dial, row, same  # noqa: F401  -- conn is a fixture

RED, BLUE, GRAY, ORANGE = "#ff0000", "#0000ff", "#808080", "#ff8800"


class File:
    """A STEP file written the way a CAD program writes one, with a color on any level of it."""

    def __init__(self):
        from nanocct.TCollection import TCollection_ExtendedString
        from nanocct.TDocStd import TDocStd_Document
        from nanocct.XCAFDoc import XCAFDoc_DocumentTool as tool

        self.doc = TDocStd_Document(TCollection_ExtendedString("XCAF"))
        self.shapes, self.colors = tool.ShapeTool_s(self.doc.Main()), tool.ColorTool_s(self.doc.Main())

    def paint(self, label, hex):
        from nanocct.XCAFDoc import XCAFDoc_ColorType

        self.colors.SetColor(label, Color(hex).wrapped, XCAFDoc_ColorType.XCAFDoc_ColorSurf)

    def part(self, shape, color=None, **within):
        """A part, and `within` as {color name: shapes inside it that have that color}."""
        label = self.shapes.AddShape(shape.wrapped, False)
        if color:
            self.paint(label, color)
        for name, inside in within.items():
            for one in inside:
                self.paint(self.shapes.AddSubShape(label, one.wrapped), {"red": RED, "blue": BLUE}[name])
        return label

    def assembly(self, *placed, color=None):
        label = self.shapes.NewShape()
        copies = [self.shapes.AddComponent(label, part, Location(at).wrapped) for part, at in placed]
        if color:
            self.paint(label, color)
        return label, copies

    def read(self, path):
        from nanocct.STEPCAFControl import STEPCAFControl_Writer

        self.shapes.UpdateAssemblies()
        writer = STEPCAFControl_Writer()
        writer.SetColorMode(True)
        writer.SetSHUOMode(True)
        writer.Transfer(self.doc)
        writer.Write(str(path))
        return [found for *_, found in stepfile.read(path)[0]]


def cube():
    return Solid.make_box(10, 10, 10)


def test_a_part_and_one_body_of_several_have_their_own_colors(tmp_path):
    file = File()
    file.part(cube(), GRAY)
    assert file.read(tmp_path / "a.step") == [GRAY]
    file, two = File(), Compound([cube(), Pos(20, 0, 0) * cube()])
    first, second = two.solids()
    file.part(two, red=[first], blue=[second])
    assert file.read(tmp_path / "b.step") == [RED, BLUE]


def test_a_placed_copy_goes_before_its_part_and_an_assembly_is_for_what_says_nothing(tmp_path):
    file = File()
    gray, bare = file.part(cube(), GRAY), file.part(Solid.make_box(5, 5, 5))
    top, copies = file.assembly((gray, (0, 0, 0)), (gray, (30, 0, 0)), (bare, (60, 0, 0)), color=BLUE)
    file.paint(copies[1], ORANGE)
    # Asked before it is written, because the kernel's writer leaves out what an assembly itself says.
    file.shapes.UpdateAssemblies()
    assert [found for _, _, found, _ in stepfile._bodies(file.shapes, file.colors)[0]] == [GRAY, ORANGE, BLUE]
    assert file.read(tmp_path / "a.step") == [GRAY, ORANGE, None]


def test_one_copy_deep_inside_an_assembly_can_differ_from_its_twin(tmp_path):
    from nanocct.NCollection import NCollection_Sequence
    from nanocct.TDF import TDF_Label

    file = File()
    inner, parts = file.assembly((file.part(cube(), GRAY), (0, 0, 0)))
    _, halves = file.assembly((inner, (0, 0, 0)), (inner, (0, 50, 0)))
    path = NCollection_Sequence[TDF_Label]()
    path.Append(halves[1])
    path.Append(parts[0])
    file.paint(file.shapes.SetSHUO(path)[1].Label(), ORANGE)
    assert file.read(tmp_path / "a.step") == [GRAY, ORANGE]


@pytest.mark.parametrize("painted, whole, shown", [(1, None, None), (4, None, RED), (1, GRAY, GRAY), (4, GRAY, GRAY)])
def test_colored_faces_give_a_body_without_a_color_the_one_most_of_it_has(tmp_path, painted, whole, shown):
    file, box = File(), cube()
    file.part(box, whole, red=box.faces()[:painted])
    assert file.read(tmp_path / "a.step") == [shown]


def painted_dial():
    shape = dial()
    for child, hex in zip(shape.children, (RED, BLUE)):
        child.color = Color(hex)
    return shape


def design(tmp_path, returned, shape, kind="part"):
    (tmp_path / "parts").mkdir(exist_ok=True)
    (tmp_path / "meshes").mkdir(exist_ok=True)
    export_step(shape, tmp_path / "meshes/thing.step")
    path = tmp_path / "parts/thing.py"
    path.write_text(f'from nurb import *\n\nFILE = "meshes/thing.step"\n\n@{kind}\ndef thing():\n    return {returned}\n')
    return builder.build(path)[0]


def nodes(glb):
    said = json.loads(glb[20 : 20 + struct.unpack_from("<I", glb, 12)[0]])
    return [node["name"].split("@")[0] for node in said["nodes"] if "mesh" in node]


def test_the_design_wears_the_colors_of_the_file(tmp_path):
    assert nodes(builder.to_glb(design(tmp_path, "import_step(FILE).children", painted_dial(), "assembly"))) == ["color-ff0000-0", "color-0000ff-1"]
    assert nodes(builder.to_glb(design(tmp_path, "import_step(FILE)", painted_dial()))) == ["color-ff0000-0", "color-0000ff-1"]
    assert nodes(builder.to_glb(design(tmp_path, "import_step(FILE, body=2)", painted_dial()))) == ["color-0000ff-0"]


def test_a_file_without_colors_looks_like_any_other_design(tmp_path):
    assert nodes(builder.to_glb(design(tmp_path, "import_step(FILE).children", dial(), "assembly"))) == ["part", "part"]
    half = painted_dial()
    half.children[1].color = None
    assert nodes(builder.to_glb(design(tmp_path, "import_step(FILE).children", half, "assembly"))) == ["color-ff0000-0", f"color-{stepfile.PLAIN[1:]}-1"]


def test_a_cut_a_fillet_and_a_move_keep_the_color(tmp_path):
    made = "Pos(5, 0, 0) * fillet((import_step(FILE, body=1) - Cylinder(2, 90)).edges().filter_by(Axis.Z)[:1], 1)"
    assert nodes(builder.to_glb(design(tmp_path, made, painted_dial()))) == ["color-ff0000-0"]


def test_add_color_changes_an_imported_piece_and_the_others_keep_theirs(tmp_path):
    chosen = "[add_color(piece, '#112233') if i else piece for i, piece in enumerate(import_step(FILE).children)]"
    shape = design(tmp_path, chosen, painted_dial(), "assembly")
    assert nodes(builder.to_glb(shape)) == ["color-ff0000-0", "color-112233-1"]
    # An inlay in an imported part: the rest of the part is still in the file's color.
    inlaid = "add_color(import_step(FILE, body=1), '#112233', Pos(9, 9, 0) * Box(2, 2, 90))"
    assert nodes(builder.to_glb(design(tmp_path, inlaid, painted_dial())))[0] == "color-ff0000-0"


def test_the_color_of_a_file_asks_for_no_filament(tmp_path):
    piece = design(tmp_path, "import_step(FILE, body=1)", painted_dial())
    assert color.bodies(piece) is None
    assert builder.by_filament(builder.print_set(piece))[1] is None
    # The plate still shows it as the design does.
    assert nodes(builder.plate_glb(builder.print_set(piece), (256, 256, 256))) == ["color-ff0000-0"]


def test_a_design_of_nurbs_own_looks_as_it_did(tmp_path):
    own = "[Box(5, 5, 5), Pos(20, 0, 0) * Box(6, 5, 5)]"
    assert nodes(builder.to_glb(design(tmp_path, own, dial(), "assembly"))) == ["part", "part"]
    # build123d's own color was never shown, and one import elsewhere doesn't change that.
    path = tmp_path / "parts/thing.py"
    path.write_text("from nurb import *\n\n@part\ndef thing():\n    box = Box(5, 5, 5)\n    box.color = Color('red')\n    return box\n")
    assert not [name for name in nodes(builder.to_glb(builder.build(path)[0])) if name.startswith("color-")]


def test_a_piece_keeps_its_own_color_on_a_plate_beside_its_inlay(tmp_path):
    made = "[add_color(Box(9, 9, 9), '#112233', Pos(0, 0, 4) * Box(2, 2, 1)), Pos(20, 0, 0) * Box(5, 5, 5)]"
    assert builder.worn(design(tmp_path, made, dial(), "assembly")) == {"0": "#6f7b8b", "1": "#ff5230"}


def test_the_colors_follow_a_turn_and_a_placed_part(tmp_path):
    assert nodes(builder.to_glb(design(tmp_path, "Rot(90, 0, 0) * import_step(FILE)", painted_dial()))) == ["color-ff0000-0", "color-0000ff-1"]
    turned = design(tmp_path, "Rot(90, 0, 0) * add_color(import_step(FILE, body=1), '#112233', Pos(9, 9, 0) * Box(2, 2, 90))", painted_dial())
    assert nodes(builder.plate_glb(builder.print_set(turned), (256, 256, 256))) == ["color-ff0000-0", "color-112233-0"]
    assert [found for found, _ in color.bodies(turned)] == [None, "#112233"]
    design(tmp_path, "import_step(FILE, body=1)", painted_dial())
    whole = tmp_path / "parts/whole.py"
    whole.write_text("from nurb import *\n\n@assembly\ndef whole():\n    return use('thing'), Pos(90, 0, 0) * Rot(90, 0, 0) * use('thing'), Pos(0, 90, 0) * Box(5, 5, 5)\n")
    for _ in range(2):  # the second one comes from what the first one kept
        assert nodes(builder.to_glb(builder.build(whole)[0])) == ["color-ff0000-0", "color-ff0000-1", "part"]


def shown(conn, part_id, tmp_path):
    assert engine_run.run_build(conn, part_id)[1]["error"] is None
    out = tmp_path / "out.step"
    out.write_bytes(engine_run.export_part(conn, part_id, "step")[0])
    ours, theirs = (sorted(shape.solids(), key=lambda s: s.center().X) for shape in (dial(), reader(out)))
    for a, b in zip(ours, theirs, strict=True):
        same(a, b)
    # What goes out as STEP says the colors again.
    assert [found for *_, found in stepfile.read(out)[0]] == [RED, BLUE]
    return nodes(db.latest_ok_run(conn, part_id)["glb"])


def test_the_colors_come_along_and_leave_the_shape_alone(conn, tmp_path):  # noqa: F811
    export_step(painted_dial(), tmp_path / "dial.step")
    data = (tmp_path / "dial.step").read_bytes()
    first = db.create_project(conn, "dial")
    kept, _ = serve._mesh_slot(conn, first, "dial.step", data)
    db.add_project_file(conn, first, kept, data)
    part = db.create_part(conn, first, "dial", f'from nurb import *\n\n\n@assembly\ndef dial():\n    return import_step("{kept}").children\n')
    wears = ["color-ff0000-0", "color-0000ff-1"]
    assert shown(conn, part, tmp_path) == wears
    bundle = share.bundle(conn, row(conn, first), db.latest_ok_run(conn, part), {})
    db.move_part(conn, part, db.create_project(conn, "two", folder=True))
    assert shown(conn, part, tmp_path) == wears
    landed, _ = share.land(conn, bundle)
    db.approve_project(conn, landed)
    assert shown(conn, row(conn, landed)["id"], tmp_path) == wears
