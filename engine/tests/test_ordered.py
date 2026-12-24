"""What somebody sends to a cutting service is the design: the file, read by a library that did not write
it, and the page they lay on the real thing. Anything that differs, on purpose here, gives no file."""

import io
import json
import math

import numpy as np
import pytest

from nurb import db, dxf, engine_run, next_steps, ordered, outlines, panels, services, sheets, true_size
from test_making import forget

NOTHING = {"tools": [], "materials": []}
INCHES = {"units": "in", "tools": [], "materials": []}

DESIGNS = {
    "vise": """
@part
def vise(size=203.2, thick=4.7625):
    plate = extrude(RectangleRounded(size, size, 25.4), thick)
    plate -= [Pos(x, y) * Cylinder(5.5, 40) for x in (-82, 82) for y in (-82, 82)]
    plate -= [Pos(60, 10) * Cylinder(7, 40), Pos(-60, 10) * Cylinder(7, 40), Pos(-10, 60) * Cylinder(7, 40)]
    return made(Rot(30, 20, 10) * plate, "ordered", "Vise plate", material="3/16 in mild steel")
""",
    "sign": """
@part
def sign():
    sign = extrude(Ellipse(110, 45) - Text("WELCUM", 34) - Pos(95, 0) * Circle(2.5), 1.6)
    return made(sign, "ordered", "Sign", material="brass")
""",
    "gussets": """
@assembly
def gussets():
    def gusset():
        face = make_face(Polyline((0, 0), (120, 0), (120, 20), (20, 90), (0, 90), (0, 0)))
        return extrude(face, 5) - Pos(15, 15) * Cylinder(4, 30) - Pos(90, 10) * Cylinder(3, 30)
    one = extrude(Rectangle(80, 60), 5) - Pos(20, 10) * Cylinder(3, 20)
    other = extrude(Rectangle(80, 60), 5) - Pos(25, 5) * Cylinder(3, 20)
    return [
        made(gusset(), "ordered", "Gusset", material="aluminum"),
        made(Pos(0, 0, 60) * mirror(gusset(), Plane.YZ), "ordered", "Gusset", material="aluminum"),
        made(Pos(0, 200, 0) * Rot(90, 0, 33) * one, "ordered", "Plate", material="aluminum"),
        made(Pos(0, -200, 0) * other, "ordered", "Plate", material="aluminum"),
        made(Pos(0, 200, 90) * Rot(0, 180, 12) * one, "ordered", "Plate", material="aluminum"),
    ]
""",
    "sunk": """
@part
def sunk():
    plate = Box(100, 60, 6) - Pos(-30, -10) * Cylinder(4, 20) - Pos(-10, 15) * extrude(SlotOverall(20, 6), 30, both=True)
    plate -= Pos(20, 10) * (Cylinder(2.5, 10) + Pos(0, 0, -1.5) * Rot(180, 0, 0) * Cone(2.5, 5.5, 3))
    return made(plate, "ordered", "Hinge plate", material="stainless steel")
""",
    "shim": """
@part
def shim():
    return made(Cylinder(15, 0.5) - Cylinder(6, 3), "ordered", "Shim", material="stainless steel")
""",
    "arch": """
@part
def arch():
    return made(extrude(make_face([RadiusArc((0, 0), (900, 0), -700), Line((900, 0), (0, 0))]), 6), "ordered", "Arch", material="mild steel")
""",
}
_built = {}


@pytest.fixture
def build(tmp_path_factory):
    def of(name, source=None):
        if name not in _built or source:
            root = tmp_path_factory.mktemp("ordered")
            (root / "parts").mkdir()
            (root / "parts" / f"{name}.py").write_text("from nurb import *\n" + (source or DESIGNS[name]), encoding="utf-8")
            forget()
            found = engine_run._build_in_process(root, name, defer_render=True)
            assert found["error"] is None, found["traceback"]
            found["stats"] = json.loads(json.dumps(found["stats"]))
            if source:
                return found
            _built[name] = found
        return _built[name]

    return of


def one(body, material="mild steel"):
    return f'\n@part\ndef one():\n    return made({body}, "ordered", "Piece", material="{material}")\n'


def rows(found, have=NOTHING):
    return ordered.made(found["stats"], found["findings"], found["glb_bytes"], have)


def grabbed(data):
    """The file through dxfgrabber: (mm per unit, [(area, center)] of closed lines, [(center, radius)] of circles)."""
    import dxfgrabber

    doc = dxfgrabber.read(io.StringIO(data.decode("ascii")))
    mm = {1: 25.4, 4: 1.0}[doc.header["$INSUNITS"]]
    lines, rounds = [], []
    for e in doc.entities:
        if e.dxftype == "CIRCLE":
            rounds.append((e.center[0] * mm, e.center[1] * mm, e.radius * mm))
            continue
        assert e.dxftype == "LWPOLYLINE" and e.is_closed
        area = 0.0
        for (x, y), (p, q), bulge in zip(e.points, [*e.points[1:], e.points[0]], e.bulge):
            turn = 4 * math.atan(bulge)
            area += (x * q - p * y) / 2
            if bulge:
                r = math.dist((x, y), (p, q)) / 2 / abs(math.sin(turn / 2))
                area += math.copysign(r * r * (abs(turn) - math.sin(abs(turn))) / 2, bulge)
        lines.append(abs(area) * mm * mm)
    return mm, lines, rounds


@pytest.mark.parametrize("name", DESIGNS)
@pytest.mark.parametrize("have", [NOTHING, INCHES], ids=["mm", "in"])
def test_another_library_reads_the_same_piece_out_of_the_file(name, have, build):
    found = build(name)
    unit, listed = rows(found, have)
    assert listed
    for row in listed:
        mm, lines, rounds = grabbed(row["file"])
        assert mm == (25.4 if unit == "in" else 1.0)
        area = max([*lines, *(math.pi * r * r for *_, r in rounds)])
        left = 2 * area - sum(lines) - sum(math.pi * r * r for *_, r in rounds)
        want = abs(outlines.area(row["outline"])) - sum(abs(outlines.area(o)) for o in row["openings"]) - sum(math.pi * r * r for *_, r in row["rounds"])
        assert left == pytest.approx(want, abs=1e-3)
        assert sorted(round(r, 4) for *_, r in rounds if math.pi * r * r < area) == sorted(round(r, 4) for *_, r in row["rounds"])
        for paper in ("letter", "a4"):
            assert true_size.pdf(row, row["outer"], row["inner"], "Test", ordered.line(row, unit), paper).startswith(b"%PDF")


@pytest.mark.parametrize("name", DESIGNS)
def test_the_header_says_how_big_the_drawing_is(name, build):
    import ezdxf

    for row in rows(build(name), {**NOTHING, "units": "mm"})[1]:
        header = ezdxf.read(io.StringIO(row["file"].decode("ascii"))).header
        low, high = header["$EXTMIN"], header["$EXTMAX"]
        assert low[:2] == pytest.approx((0, 0), abs=0.02) and high[:2] == pytest.approx(row["size"], abs=0.02)


def test_arcs_are_arcs_and_one_piece_is_one_file(build):
    _, [vise] = rows(build("vise"), INCHES)
    text = vise["file"].decode()
    # Four sides and four round corners, and seven circles. Nothing is drawn as many short lines.
    assert text.count("LWPOLYLINE") == 1 and len(dxf.read(vise["file"])["loops"][0]) == 8
    assert len(dxf.read(vise["file"])["rounds"]) == 7
    _, listed = rows(build("gussets"))
    assert {row["name"]: len(row["pieces"]) for row in listed} == {"Gusset": 2, "Plate A": 2, "Plate B": 1}


def test_letters_read_right_and_the_countersunk_side_is_up(build):
    _, [sign] = rows(build("sign"))
    # The hole is at the right end of the sign, and seen from behind it is at the left.
    [(u, _, _)] = dxf.read(sign["file"])["rounds"]
    assert u == pytest.approx(205, abs=0.01)
    shown = ordered.shown(*rows(build("sunk")))["pieces"][0]
    assert shown["notes"][0].startswith("1 hole has a countersink 11 mm wide. The file has only the plain hole")
    _, [sunk] = rows(build("sunk"))
    [(u, v, wide, _)] = ordered.mouths(sunk)
    # The ring on the page is round the hole it belongs to.
    assert wide == pytest.approx(11) and min(math.dist((u, v), hole[:2]) for hole in dxf.read(sunk["file"])["rounds"] if hole[2] < 3) < 1e-3
    assert true_size.pdf(sunk, sunk["outer"], sunk["inner"], "Test", "", "a4", [(u, v, wide, "Countersink 11 mm")]).startswith(b"%PDF")
    assert sorted(2 * r for *_, r in dxf.read(rows(build("sunk"))[1][0]["file"])["rounds"]) == pytest.approx([5, 8])


def spoiled(change):
    """A file with one thing changed in it, by the library that wrote it."""

    def of(data):
        import ezdxf

        doc = ezdxf.read(io.StringIO(data.decode("ascii")))
        change(doc, doc.modelspace())
        out = io.StringIO()
        doc.write(out)
        return out.getvalue().encode("ascii")

    return of


def _line(space):
    return space.query("LWPOLYLINE").first


def _moved(entity, x):
    entity.translate(x, 0, 0)


def _flat(doc, space):
    line = _line(space)
    line.set_points([(x, y, 0) for x, y, _ in line.get_points("xyb")], format="xyb")


def _all(change):
    return lambda doc, space: [change(e) for e in space]


SPOILED = {
    "a hole is 0.15 mm off": lambda doc, space: _moved(space.query("CIRCLE").first, 0.15),
    "a hole is 0.3 mm too wide": lambda doc, space: space.query("CIRCLE").first.dxf.__setattr__("radius", space.query("CIRCLE").first.dxf.radius + 0.15),
    "a hole is missing": lambda doc, space: space.delete_entity(space.query("CIRCLE").first),
    "a hole is there twice": lambda doc, space: space.add_entity(space.query("CIRCLE").first.copy()),
    "the outline is there twice": lambda doc, space: space.add_entity(_line(space).copy()),
    "it is mirrored": lambda doc, space: [e.scale(-1, 1, 1).translate(203.2, 0, 0) for e in space],
    "it is an inch too big": lambda doc, space: [e.scale(25.4, 25.4, 25.4) for e in space],
    "it is 1% too small": lambda doc, space: [e.scale(0.99, 0.99, 0.99) for e in space],
    "the header says inches": lambda doc, space: setattr(doc, "units", 1),
    "the header says nothing": lambda doc, space: doc.header.__setitem__("$INSUNITS", 0),
    "the outline is open": lambda doc, space: setattr(_line(space), "closed", False),
    "its corners are flat": _flat,
    # The ends of a side stay on the model's own corners, where facets alone would let a shallow arc pass.
    "its sides bow out": lambda doc, space: _line(space).set_points([(x, y, b or 0.01) for x, y, b in _line(space).get_points("xyb")], format="xyb"),
    "a stray line": lambda doc, space: space.add_line((0, 0), (10, 10)),
    "a word": lambda doc, space: space.add_text("Vise plate"),
    "a hole outside": lambda doc, space: space.add_circle((400, 0), 5),
    "a hole over the edge": lambda doc, space: space.add_circle((0, 100), 5),
}


@pytest.mark.parametrize("what", SPOILED)
def test_a_file_that_is_wrong_in_one_place_is_refused(what, build):
    # Seven holes, none of which has another across the middle, so that a mirror image is another plate.
    found = build("lopsided", DESIGNS["vise"].replace("vise(", "lopsided(").replace("Pos(-10, 60)", "Pos(-30, 60)").replace("Rot(30, 20, 10) * ", ""))
    unit, [row] = rows(found, {**NOTHING, "units": "mm"})
    ordered.proved(spoiled(lambda doc, space: None)(row["file"]), row, found["glb_bytes"], unit)
    with pytest.raises(sheets.Refused):
        ordered.proved(spoiled(SPOILED[what])(row["file"]), row, found["glb_bytes"], unit)


def test_a_description_that_is_not_the_design_gives_no_file(build):
    found = build("vise")
    for spoil in (
        lambda row: row.update(thick=5.0),
        lambda row: row["rounds"][0].__setitem__(0, row["rounds"][0][0] + 0.2),
        lambda row: row["rounds"].pop(),
        lambda row: row["outline"][0].__setitem__(0, row["outline"][0][0] + 0.5),
    ):
        stats = json.loads(json.dumps(found["stats"]))
        spoil(stats["_order"][0])
        [row] = ordered.made(stats, [], found["glb_bytes"], NOTHING)[1]
        assert "refused" in row and "file" not in row


@pytest.mark.parametrize("body, said", [
    ("Box(100, 60, 3) + Pos(48.5, 0, 20) * Box(3, 60, 40)", "flat pieces only, and this one isn't. A bent"),
    ("Sphere(20)", "flat pieces only"),
    ("Box(100, 60, 6) - Pos(0, 0, 3) * Box(20, 20, 4)", "partway through"),
    ("Box(100, 60, 6) - Pos(0, 0, 3) * Cylinder(3, 4)", "partway through"),
    ("chamfer(Box(100, 60, 6).edges(), 1)", "beveled"),
    ("fillet(Box(100, 60, 6).edges().filter_by(Plane.XY), 1)", "rounded edge"),
    ("Box(100, 60, 8) - Pos(50, 0, 0) * Rot(0, 90, 0) * Cylinder(1.5, 30)", "hole in its edge"),
    ("extrude(Rectangle(120, 60) - Text('O', 40), 3)", "separate pieces"),
    ("Box(100, 60, 6) + Pos(0, 0, 3) * extrude(Text('Hi', 20), 1)", "isn't|partway"),
])
def test_what_is_not_flat_and_square_edged_is_refused_with_why(body, said, build):
    import re

    found = build("one", one(body))
    unit, [row] = rows(found)
    assert "file" not in row and re.search(said, row["refused"]), row["refused"]
    # What the build itself found wrong has no few words.
    assert row.get("short", "It").startswith("It") and ("short" in row or "separate" in said)
    shown = ordered.shown(unit, [row])["pieces"][0]
    assert shown["refused"] == row["refused"] and "size" not in shown


def test_the_page_is_refused_when_a_line_moved(build):
    unit, [row] = rows(build("vise"))
    data = true_size.pdf(row, row["outer"], row["inner"], "Vise", "", "letter")
    size = row["size"]
    shifted = [outlines.ring([100, 100, 7]), *row["inner"][1:]]
    for outer, inner in ((row["outer"], shifted), (row["outer"], row["inner"][1:]), (row["outer"], [*row["inner"], outlines.ring([100, 20, 3])])):
        with pytest.raises(sheets.Refused):
            true_size.verify(data, outer, inner, size, "letter")
    with pytest.raises(sheets.Refused):
        true_size.verify(data, row["outer"], row["inner"], size, "a4")


def test_a_big_piece_goes_over_pages_and_the_ruler_is_true(build):
    import pypdfium2

    _, [arch] = rows(build("arch"))
    data = true_size.pdf(arch, arch["outer"], arch["inner"], "Arch", "", "letter")
    with pypdfium2.PdfDocument(data) as doc:
        assert len(doc) == 5
        for page in doc:
            words = page.get_textpage().get_text_bounded()
            assert "100 mm" in words and "4 in" in words and "100%" in words
    _, [vise] = rows(build("vise"))
    # An 8 in plate fits one sheet of US Letter.
    assert len(true_size.read(true_size.pdf(vise, vise["outer"], vise["inner"], "Vise", "", "letter"))) == 1
    with pypdfium2.PdfDocument(true_size.pdf(vise, vise["outer"], vise["inner"], "Vise", "", "letter")) as doc:
        ruler = [obj.get_bounds() for obj in doc[0].get_objects() if obj.type == 2]
    wide = {round((b[2] - b[0]) * 25.4 / 72, 1) for b in ruler if b[3] - b[1] < 2}
    assert any(abs(w - 100.5) < 0.2 for w in wide) and any(abs(w - 102.1) < 0.2 for w in wide)


# ---- limits ----


def judged(build, body, material, have=INCHES):
    return ordered.shown(*rows(build("one", one(body, material)), have))["pieces"][0]


def test_a_small_hole_is_flagged_with_the_limit_and_the_day(build):
    found = judged(build, "Box(60, 40, 4.7625) - Cylinder(0.79375, 20)", "mild steel")
    assert "The smallest hole is 1/16 in wide, and SendCutSend asks for at least 0.094 in at this thickness." in found["wrong"]
    assert found["fits"] == ["OSH Cut"] and found["read"] == services.day()


@pytest.mark.parametrize("body, material, fits, said", [
    ("Box(60, 40, 3.175) - Cylinder(5, 20)", "5052 aluminum", ["SendCutSend", "OSH Cut"], None),
    ("Box(60, 40, 5) - Cylinder(5, 20)", "aluminum", [], "doesn't list it 0.197 in thick. The nearest are 0.19 in and 0.25 in"),
    ("Box(60, 40, 0.508) - Cylinder(5, 20)", "stainless steel", ["OSH Cut"], "SendCutSend doesn't list it"),
    ("Box(60, 40, 0.508) - Cylinder(5, 20)", "steel", [], "The nearest is 0.024 in. It lists stainless steel that thick."),
    ("Box(2000, 40, 3.175) - Cylinder(5, 20)", "5052 aluminum", ["OSH Cut"], "SendCutSend lists up to"),
    ("Box(6, 4, 3.175)", "5052 aluminum", ["OSH Cut"], "nothing smaller than"),
    ("Box(60, 40, 3.175) - Pos(27, 0) * Cylinder(2.8, 20)", "5052 aluminum", ["OSH Cut"], "from an edge"),
    ("Box(60, 40, 3.175) - Pos(3, 0) * Cylinder(2.8, 20) - Pos(-3, 0) * Cylinder(2.8, 20)", "5052 aluminum", ["OSH Cut"], "another hole"),
    ("Box(60, 40, 6.35) - Box(20, 0.6, 20)", "mild steel", [], "narrowest slot is 0.023 in"),
    ("Box(60, 40, 6.35) - Pos(6, 0) * Box(10, 10, 20) - Pos(-6, 0) * Box(12.9, 10, 20)", "mild steel", [], "narrowest strip"),
    ("Box(60, 40, 5) - Cylinder(5, 20)", "phosphor bronze", [], None),
    ("Box(60, 40, 5) - Cylinder(5, 20)", "1095 spring steel", [], None),
])
def test_limits(body, material, fits, said, build):
    found = judged(build, body, material)
    assert found["fits"] == fits, found
    told = " ".join([*found["wrong"], *found["other"]])
    assert said is None or said in told, found
    if not fits and said is None:
        assert "nurb has no published limits" in found["unknown"][0] and not found["wrong"]


def test_every_limit_says_where_and_when_it_was_read():
    table = services.table()
    assert len(table["read"].split("-")) == 3
    for entry in table["materials"]:
        assert entry["service"] in table["services"] and entry["source"].startswith("https://")
        for thick, hole, slot, edge, bridge, small, big in entry["rows"]:
            assert 0 < thick < 2 and 0 < hole and 0 < bridge and max(small) < max(big)
            assert slot is None or slot > 0
            assert edge is None or edge > 0


def test_one_project_has_one_unit():
    row = {"how": "ordered", "name": "Plate", "material": "mild steel"}
    beside = {"how": "sheet", "name": "Top", "material": "3/4 in plywood"}
    assert ordered.made({"making": {"rows": [row, beside]}}, [], b"", NOTHING)[0] == "in"
    assert ordered.made({"making": {"rows": [row]}}, [], b"", NOTHING)[0] == "mm"
    # Nobody said which, and 228.6 × 114.3 mm is 9 × 4-1/2 in.
    assert ordered.unit_of([{"size": [228.6, 114.3]}], ["brass"], NOTHING) == "in"
    assert ordered.unit_of([{"size": [228.6, 114.3]}], ["3 mm brass"], NOTHING) == "mm"
    assert ordered.unit_of([{"size": [203.0, 101.5]}], ["brass"], NOTHING) == "mm"


def test_the_size_on_every_client_is_the_one_in_the_file(build):
    [row] = build("sign")["stats"]["making"]["rows"]
    assert (row["size"], row["thick"]) == ([220.0, 90.0], 1.6)


def test_nurb_never_promises_that_a_service_takes_it(build):
    for name in DESIGNS:
        said = json.dumps(ordered.shown(*rows(build(name)))).lower()
        assert not any(word in said for word in ("will accept", "guarantee", "strong enough", "safe"))


# ---- free curves ----


def test_a_curve_is_followed_by_arcs_that_meet_without_a_corner():
    for size in (3.0, 60.0, 900.0):
        at = lambda t: (size * math.cos(2 * math.pi * t), size / 2 * math.sin(2 * math.pi * t))  # noqa: B023, E731
        way = lambda t: (-math.sin(2 * math.pi * t) / math.hypot(math.sin(2 * math.pi * t), math.cos(2 * math.pi * t) / 2), math.cos(2 * math.pi * t) / 2 / math.hypot(math.sin(2 * math.pi * t), math.cos(2 * math.pi * t) / 2))  # noqa: B023, E731
        loop = outlines.arcs(at, way)
        assert outlines.area(loop) == pytest.approx(math.pi * size * size / 2, rel=2e-3 if size < 10 else 1e-4)
        assert len(loop) < 200


def test_widths_and_gaps():
    square = [[0, 0], [50, 0], [50, 20], [0, 20]]
    assert outlines.widths(square)[0] == pytest.approx(20)
    assert outlines.gap(outlines.ring([10, 10, 4]), square)[0] == pytest.approx(6, abs=1e-3)
    notched = [[0, 0], [50, 0], [50, 20], [30, 20], [30, 5], [27, 5], [27, 20], [0, 20]]
    assert outlines.widths(notched, True)[0] == pytest.approx(5)
    assert outlines.widths(notched, False)[0] == pytest.approx(3)


# ---- the serve ----


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "nurb.db", check_same_thread=False)
    yield conn
    conn.close()


@pytest.fixture
def client(conn):
    import threading

    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import serve

    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    return TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))


def test_the_page_gets_the_checks_the_file_and_the_paper(conn, client):
    project = db.create_project(conn, "Vise")
    db.create_part(conn, project, "vise", "from nurb import *\n" + DESIGNS["vise"])
    part = db.parts_of(conn, project)[0]["id"]
    ask = lambda tail, **sent: client.post(f"/api/parts/{part}/{tail}", json={"values": {}, **sent})  # noqa: E731
    order = ask("order").json()
    assert order["unit"] == "in" and order["pieces"][0] | {"unknown": 0, "read": 0, "read_on": 0, "answers": 0} == {
        "read_on": 0, "answers": 0, "about": "8 × 8", "name": "Vise plate", "count": 1, "material": "Mild steel", "size": "8 × 8 in", "thick": "3/16 in", "notes": [], "fits": ["SendCutSend", "OSH Cut"], "wrong": [], "other": [], "unknown": 0, "read": 0,
    }
    got = ask("order/file", name="Vise plate")
    assert got.status_code == 200 and dxf.read(got.content)["unit"] == "in"
    assert "Vise plate, mild steel, 0.188 in thick.dxf" in got.headers["content-disposition"]
    assert ask("order/file", name="Vise plate", paper="a4").content.startswith(b"%PDF")
    assert ask("order/file", name="Vise plate", paper="a3").status_code == 400
    assert ask("order/file", name="Another plate").status_code == 409
    # What the stage shows is the piece by itself, lying down.
    import trimesh

    flat = trimesh.load(io.BytesIO(client.get(order["glb_url"]).content), file_type="glb")
    assert flat.extents == pytest.approx((203.2, 203.2, 4.7625), abs=0.02) and flat.bounds[0][2] == pytest.approx(0, abs=1e-3)
    # A thicker one is another file.
    assert client.post(f"/api/parts/{part}/order", json={"values": {"thick": 6.35}}).json()["pieces"][0]["thick"] == "1/4 in"


def test_every_piece_goes_on_paper_in_one_file_and_lies_flat_beside_the_others(conn, client):
    import pypdfium2
    import trimesh

    project = db.create_project(conn, "Gussets")
    db.create_part(conn, project, "gussets", "from nurb import *\n" + DESIGNS["gussets"])
    part = db.parts_of(conn, project)[0]["id"]
    ask = lambda tail, **sent: client.post(f"/api/parts/{part}/{tail}", json={"values": {}, **sent})  # noqa: E731
    pages = lambda **sent: [p.get_textpage().get_text_bounded() for p in pypdfium2.PdfDocument(ask("order/file", paper="a4", **sent).content)]  # noqa: E731
    assert pages() == [text for name in ("Gusset", "Plate A", "Plate B") for text in pages(name=name)]
    assert ask("order/file").status_code == 409
    scene = trimesh.load(io.BytesIO(client.get(ask("order").json()["glb_url"]).content), file_type="glb")
    meshes = list(scene.dump())
    assert len(meshes) == 5 and all(m.extents[2] == pytest.approx(5, abs=0.02) for m in meshes)
    for n, a in enumerate(meshes):
        for b in meshes[n + 1 :]:
            assert (np.maximum(a.bounds[0], b.bounds[0]) - np.minimum(a.bounds[1], b.bounds[1]))[:2].max() > 1


def test_one_too_big_for_paper_leaves_the_others_theirs(conn, client):
    import urllib.parse

    project = db.create_project(conn, "Big")
    big = 'made(Box(3000, 1200, 5), "ordered", "Wall", material="aluminum")'
    db.create_part(conn, project, "big", f"from nurb import *\n\n@assembly\ndef big():\n    return [{big}, made(Pos(0, 0, 50) * Box(80, 60, 5), 'ordered', 'Plate', material='aluminum')]\n")
    part = db.parts_of(conn, project)[0]["id"]
    got = client.post(f"/api/parts/{part}/order/file", json={"values": {}, "paper": "a4"})
    assert got.content.startswith(b"%PDF") and "Wall would take" in urllib.parse.unquote(got.headers["x-nurb-left-out"])


@pytest.mark.parametrize("body, material, answers", [
    ("Box(60, 40, 3.175) - Cylinder(5, 20)", "5052 aluminum", [("fits", "SendCutSend"), ("fits", "OSH Cut"), ("unknown", "OSH Cut")]),
    ("Box(60, 40, 3.175)", "5052 aluminum", [("fits", "SendCutSend"), ("fits", "OSH Cut")]),
    ("Box(60, 40, 4.7625) - Cylinder(0.79375, 20)", "mild steel", [("fits", "OSH Cut"), ("unknown", "OSH Cut"), ("wrong", "SendCutSend")]),
    ("Box(60, 40, 0.508)", "stainless steel", [("fits", "OSH Cut"), ("unlisted", "SendCutSend")]),
    ("Box(60, 40, 5)", "granite", [("no_limits", None)]),
    ("Box(60, 40, 6.35)", "3/16 in mild steel", [("thickness", None), ("fits", "SendCutSend"), ("fits", "OSH Cut")]),
])
def test_the_answers_in_parts_are_the_ones_in_sentences(body, material, answers, build):
    found = judged(build, body, material)
    assert [(a["is"], a["service"]) for a in found["answers"]] == answers
    assert [a["service"] for a in found["answers"] if a["is"] == "fits"] == found["fits"]
    told = " ".join([*found["wrong"], *found["other"]])
    assert all(a["text"] in told for a in found["answers"] if a["is"] in ("wrong", "unlisted", "thickness"))


def test_a_part_with_nothing_to_order_has_no_order(conn, client):
    project = db.create_project(conn, "Clip")
    db.create_part(conn, project, "clip", "from nurb import *\n\n@part\ndef clip():\n    return Box(10, 10, 10)\n")
    part = db.parts_of(conn, project)[0]["id"]
    assert client.post(f"/api/parts/{part}/order", json={"values": {}}).status_code == 409
    assert not {"_order", "making"} & set(json.loads(db.latest_ok_run(conn, part)["stats"]))


def test_the_way_to_make_it_at_home_is_one_click_away():
    part = {"title": "Vise plate", "name": "vise", "source": "x", "archived": False}
    built = {"finished_at": "x", "status": "ok", "findings": [], "stale": False}
    row = {"how": "ordered", "name": "Vise plate", "count": 1}
    steps = next_steps.offered(part, 1, built, [], making={"printed": 0, "rows": [row]})
    assert [s["label"] for s in steps] == ["Make this", "Make it at home"]
    assert not any(s["id"] == "at_home" for s in next_steps.offered(part, 1, built, []))


def test_a_cut_list_still_refuses_a_free_curve(build):
    from build123d import Ellipse, extrude

    assert panels.read(extrude(Ellipse(60, 30), 4))["curved"]
    found = build("oval", '\n@part\ndef oval():\n    return made(extrude(Ellipse(60, 30), 4), "sheet", "Oval", material="plywood")\n')
    assert any(f["rule"] == "panel_flat" and "free curve" in f["message"] for f in found["findings"])


def test_curves_of_every_kind_get_a_file(build):
    for body in (
        "extrude(make_face(Spline([(0, 0), (60, -20), (100, 10), (70, 40), (40, 25), (-10, 40)], periodic=True)), 3)",
        "extrude(make_face(Spline([(0, 0), (270, -90), (450, 45), (315, 180), (180, 112), (-45, 180)], periodic=True)), 3)",
        "extrude(make_face([Spline((0, 100), (75, 112), (150, 100), (225, 88), (300, 100)), Polyline((300, 100), (300, 0), (0, 0), (0, 100))]), 3)",
        "extrude(Rectangle(900, 300) - Text('CSUS', 200), 6)",
    ):
        [row] = rows(build("one", one(body)))[1]
        assert "file" in row, (body, row["refused"])


def test_a_hole_opened_out_is_called_what_it_is(build):
    note = lambda body: ordered.shown(*rows(build("one", one(body))))["pieces"][0]["notes"][0]  # noqa: E731
    assert note("Box(80, 60, 6) - Cylinder(2.7, 20) - Pos(0, 0, 1.5) * Cylinder(5, 3)").startswith("1 hole has a counterbore 10 mm wide. ")
    cone = "Box(80, 60, 6) - Cylinder(2.7, 20) - Pos(0, 0, 2) * Cone(2.7, 4.7, 2) - Pos(0, 0, -2) * Cone(4.7, 2.7, 2)"
    assert "and not all from one side" in note(cone)
    _, [row] = rows(build("one", one(cone)))
    assert [m[3] for m in ordered.mouths(row)] == ["Countersink"]


@pytest.mark.parametrize("material, thick, said", [
    ("0.125 inch aluminium", 6.35, "its material says 0.125 inch"),
    ("3/16 in mild steel", 3.175, "its material says 3/16 in"),
    ("16 ga steel", 3.0, "A gauge is another thickness"),
    ("1/8 in 5052 aluminum", 3.175, None),
    ("3 mm steel", 3.0, None),
])
def test_a_material_that_names_another_thickness_is_a_warning(material, thick, said):
    told = ordered._apart_from_its_name(material, thick, "in")
    assert (told is None) if said is None else said in told


def test_a_pointed_corner_is_no_thin_strip(build):
    found = judged(build, "extrude(make_face(Polyline((0, 0), (120, 0), (0, 56), (0, 0))), 3.175)", "5052 aluminum")
    assert found["fits"] == ["SendCutSend", "OSH Cut"] and not found["wrong"]


def test_the_words_people_use_for_metal():
    assert services._listed('1/8" 6061-T6') == ("aluminum", "6061")
    assert services._listed("AR400 steel") is None and services._listed("AR 500 plate steel") is None
    assert services._listed("stainless 304, 2 mm") == ("stainless", "304")


def test_two_plates_and_a_plate_a_are_three_things(build):
    found = build("trio", """
@assembly
def trio():
    a = Box(60, 40, 3) - Cylinder(3, 9)
    b = Box(60, 40, 3) - Pos(10, 5) * Cylinder(3, 9)
    c = Box(50, 50, 3)
    return [made(a, "ordered", "Plate", material="steel"), made(Pos(0, 0, 20) * b, "ordered", "Plate", material="steel"), made(Pos(0, 0, 40) * c, "ordered", "Plate A", material="steel")]
""")
    listed = rows(found)[1]
    assert sorted(row["name"] for row in listed) == ["Plate A", "Plate B", "Plate C"] and all("file" in row for row in listed)


def test_a_name_no_file_can_have_still_saves(conn, client):
    project = db.create_project(conn, "Names")
    db.create_part(conn, project, "names", """from nurb import *

@assembly
def names():
    return [
        made(Box(60, 40, 3), "ordered", 'Left/Right "big" plate', material="mild steel"),
        made(Pos(0, 0, 9) * Box(50, 40, 3), "ordered", "Пластина", material="сталь 3 mm"),
    ]
""")
    part = db.parts_of(conn, project)[0]["id"]
    named = lambda name, **sent: client.post(f"/api/parts/{part}/order/file", json={"values": {}, "name": name, **sent}).headers["content-disposition"]  # noqa: E731
    assert "filename=\"Left-Right 'big' plate, mild steel, 3 mm thick.dxf\"" in named('Left/Right "big" plate')
    assert "filename=\"Left-Right 'big' plate on paper.pdf\"" in named('Left/Right "big" plate', paper="a4")
    assert "filename*=UTF-8''%D0%9F" in named("Пластина")
    assert ordered.line({"material": "сталь 3 mm", "thick": 3.0, "size": [50, 40], "sunk": []}, "mm") == "3 mm thick, 50 × 40 mm. Seen from its front."
