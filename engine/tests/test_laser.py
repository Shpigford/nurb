"""What comes off somebody's laser is the design: each file, read by libraries that did not write it, cut with
the width of the beam and put together again. Anything that differs, on purpose here, gives no file."""

import io
import json
import math
import re

import numpy as np
import pytest

from nurb import cnc, cutter, engine_run, guide, instructions, laser, making, nest, outlines, owned, sheets
from test_making import forget

NOTHING = {"tools": [], "materials": []}
BOX = """
@assembly
def box(width=120.0, depth=80.0, height=60.0, sheet=3.0):
    w, d, h, t = width, depth, height, sheet
    front, back = (Pos(0, y, h / 2) * Box(w, t, h) for y in (t / 2 - d / 2, d / 2 - t / 2))
    left, right = (Pos(x, 0, h / 2) * Box(t, d, h) for x in (t / 2 - w / 2, w / 2 - t / 2))
    bottom = Pos(0, 0, t / 2) * Box(w, d, t)
    front, left = interlock(front, left)
    front, right = interlock(front, right)
    back, left = interlock(back, left)
    back, right = interlock(back, right)
    front, bottom = interlock(front, bottom)
    back, bottom = interlock(back, bottom)
    left, bottom = interlock(left, bottom)
    right, bottom = interlock(right, bottom)
    front -= extrude(Plane((0, -d / 2, h / 2), x_dir=(1, 0, 0), z_dir=(0, -1, 0)) * Text("BOLT8", 14), -0.4)
    back -= Pos(20, d / 2, h / 2) * Rot(90, 0, 0) * Cylinder(6, 20)
    pieces = {"Front": front, "Back": back, "Left": left, "Right": right, "Bottom": bottom}
    return [made(piece, "laser", name, material="1/8 in birch plywood") for name, piece in pieces.items()]
"""
DESIGNS = {
    "box": BOX,
    "crate": """
@assembly
def crate(sheet=3.0):
    across = [Pos(0, y, 20) * Box(160, sheet, 40) for y in (-30, 0, 30)]
    along = [Pos(x, 0, 20) * Rot(0, 0, 90) * Box(110, sheet, 40) for x in (-50, 0, 50)]
    for i in range(3):
        for j in range(3):
            across[i], along[j] = interlock(across[i], along[j], 2)
    return [made(p, "laser", "Long divider", material="3 mm MDF") for p in across] + [made(p, "laser", "Short divider", material="3 mm MDF") for p in along]
""",
    "shelf": """
@assembly
def shelf(sheet=5.5):
    walls = [Pos(x, 0, 60) * Box(sheet, 90, 120) for x in (-80, 80)]
    board = Pos(0, 0, 50) * Box(160 + sheet, 90, sheet)
    for n in range(2):
        walls[n], board = interlock(walls[n], board, 5)
    return [*(made(Rot(0, 0, 25) * w, "laser", "Wall", material="1/4 in plywood") for w in walls), made(Rot(0, 0, 25) * board, "laser", "Board", material="1/4 in plywood")]
""",
    "sign": """
@assembly
def sign():
    plate = extrude(Ellipse(80, 40), 3) - Pos(-60, 0) * Cylinder(2.5, 20) - Pos(0, -22) * extrude(SlotOverall(40, 5), 20, both=True)
    plate -= Pos(0, 0, 3) * extrude(Text("Sey 8&", 26, font_path=str(__import__("nurb.text").text.FONTS_DIR / "Lobster-Regular.ttf")), -0.3)
    return [made(Pos(0, 0, 40) * Rot(80, 0, 0) * plate, "laser", "Sign", material="3 mm black acrylic"), Pos(0, 60, 0) * Box(20, 20, 5)]
""",
    "gear": """
@part
def gear():
    blank = extrude(Circle(30) - Circle(4) - [loc * Pos(18, 0) * Circle(5) for loc in PolarLocations(0, 6)], 4)
    for loc in PolarLocations(30, 24):
        blank -= extrude(loc * Circle(2), 4)
    return made(blank, "laser", "Wheel", material="4 mm acrylic")
""",
}
_built = {}


@pytest.fixture
def build(tmp_path_factory):
    def of(name, source=None):
        if name not in _built or source:
            root = tmp_path_factory.mktemp("laser")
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


def one(body, material="3 mm acrylic"):
    return f'\n@part\ndef one():\n    return made({body}, "laser", "Piece", material="{material}")\n'


def plan(found, have=NOTHING):
    return laser.made(found["stats"], found["findings"], found["glb_bytes"], have)


def kerfed(kerf):
    return {"tools": [], "materials": [{"name": m, "kerf": f"{kerf} mm"} for m in ("1/8 in birch plywood", "3 mm MDF", "1/4 in plywood", "3 mm black acrylic", "4 mm acrylic")]}


def seen(data):
    """The file through svgelements, in mm with y up: {color: [shapely polygon, ...]} in the file's order, and its size."""
    import shapely
    from svgelements import SVG, Path

    svg = SVG.parse(io.StringIO(data.decode()), ppi=96, reify=True)
    mm = 25.4 / 96
    tall = float(re.search(rb'height="([\d.]+)mm"', data)[1])
    out = []
    for path in svg.elements(lambda e: isinstance(e, Path)):
        rings = []
        for sub in path.as_subpaths():
            sub = Path(sub)
            points = [(s.point(t).x * mm, tall - s.point(t).y * mm) for s in sub if s.length() for t in np.linspace(0, 1, 2 if type(s).__name__ in ("Line", "Close") else 14)[:-1]]
            assert type(list(sub)[-1]).__name__ == "Close"
            rings.append(shapely.Polygon(points))
        whole = rings[0]
        for ring in rings[1:]:
            whole = whole.symmetric_difference(ring)
        color = path.stroke.hex if path.stroke.value is not None else path.fill.hex
        out.append((color.upper() if len(color) == 7 else "#" + "".join(2 * c for c in color[1:]).upper(), whole))
    return (svg.width * mm, svg.height * mm), out


def cut(sheet, kerf):
    """[(piece, what is left of it)]: the sheet after a round beam this wide has been along every line."""
    import shapely

    _, lines = seen(sheet["file"])
    outer = [p for color, p in lines if color == "#FF00FF"]
    gone = shapely.unary_union([p.exterior.buffer(kerf / 2, quad_segs=32) for color, p in lines if color in ("#FF00FF", "#FF0000")] + [p for color, p in lines if color == "#FF0000"])
    pieces = []
    for one_ in sheet["pieces"]:
        around = shapely.Polygon(outlines.corners(laser.placed(one_["row"]["outline"], one_["turned"], one_["x"], one_["y"]), 0.01))
        path = max(outer, key=lambda p: p.intersection(around).area)
        pieces.append((one_, path.difference(gone)))
    return pieces


def together(plan_, kerf):
    """[(name, solid)]: the cut pieces stood where the design has them, each made of what the beam left."""
    import manifold3d

    out, used = [], {}
    for sheet in plan_["sheets"]:
        for one_, left in cut(sheet, kerf):
            row = one_["row"]
            n = used[row["letter"]] = used.get(row["letter"], -1) + 1
            assert left.geom_type == "Polygon"
            rings = [np.array(left.exterior.coords)[:-1], *(np.array(r.coords)[:-1] for r in left.interiors)]
            solid = manifold3d.Manifold.extrude(manifold3d.CrossSection(rings, manifold3d.FillRule.EvenOdd), row["thick"])
            solid = solid.translate((-one_["x"], -one_["y"], 0)).rotate((0, 0, -one_["turned"]))
            out.append((row["name"], solid.transform(np.array(row["at"][n])[:3])))
    return out


@pytest.mark.parametrize("name", DESIGNS)
@pytest.mark.parametrize("kerf", [0.08, 0.2, 0.45])
def test_what_the_beam_leaves_is_the_design(name, kerf, build):
    """Read by svgelements, cut by shapely: every piece at its size, every hole, and the engraving, at true size."""
    import shapely

    found = build(name)
    plan_ = plan(found, kerfed(kerf))
    assert sum(len(s["pieces"]) for s in plan_["sheets"]) == sum(len(r["pieces"]) for r in plan_["rows"])
    for sheet in plan_["sheets"]:
        size, lines = seen(sheet["file"])
        assert size == pytest.approx(sheet["size"], abs=0.01)
        order = [color for color, _ in lines]
        assert order == sorted(order, key=["#000000", "#0000FF", "#FF0000", "#FF00FF"].index)
        burned = shapely.unary_union([p for color, p in lines if color == "#000000"])
        wanted = []
        for one_, left in cut(sheet, kerf):
            row = one_["row"]
            lie = lambda loop: shapely.Polygon(outlines.corners(laser.placed(loop, one_["turned"], one_["x"], one_["y"]), 0.002))  # noqa: B023
            outline, holes = laser.cuts(row)
            drawn = lie(outline).difference(shapely.unary_union([lie(h) for h in holes]))
            assert len(left.interiors) == len(holes)
            # A beam is round, so an inside corner keeps a little: no more than it can't reach.
            assert left.symmetric_difference(drawn).area < 0.004 * left.length + 60 * (kerf / 2) ** 2
            assert left.hausdorff_distance(drawn) < 0.45 * kerf / 2 + 0.02
            assert shapely.box(0, 0, *size).contains(left)
            wanted += [shapely.normalize(p) for e in row["engraved"] for p in [functools_xor([lie(loop) for loop in e["loops"]])]]
        assert burned.symmetric_difference(shapely.unary_union(wanted)).area < 0.05 + 0.004 * burned.area
        for a, (_, p) in enumerate(lines):
            for color, q in lines[:a]:
                if "#000000" not in (lines[a][0], color):
                    assert p.exterior.distance(q.exterior) > 0.2, "two cuts in one place"


def functools_xor(shapes):
    whole = shapes[0]
    for shape in shapes[1:]:
        whole = whole.symmetric_difference(shape)
    return whole


@pytest.mark.parametrize("name", ["box", "crate", "shelf"])
def test_joints_go_together(name, build):
    """The parts, cut with the beam they were made for, pushed together where the design has them: they touch and
    nothing is in the same place but what a round beam leaves in a square corner. A wider beam leaves them loose."""
    plan_ = plan(build(name), kerfed(0.2))
    solids = together(plan_, 0.2)

    def clash(solids):
        return sum((a ^ b).volume() for n, (_, a) in enumerate(solids) for _, b in solids[:n])

    def gaps(solids):
        whole = solids[0][1]
        for _, solid in solids[1:]:
            whole = whole + solid
        # What closing up every gap under 0.4 mm would add is how much room there is in the joints.
        return drawn - whole.volume()

    drawn = sum(row_volume(row) * len(row["pieces"]) for row in plan_["rows"])
    corners = sum(len(row["outline"]) * len(row["pieces"]) + 4 * len(row["openings"]) for row in plan_["rows"])
    assert clash(solids) < corners * 0.0022 * plan_["rows"][0]["thick"] * 1.5
    assert abs(gaps(solids)) < 0.0006 * drawn
    loose = together(plan_, 0.35)
    assert clash(loose) < 0.05 and gaps(loose) > 20 * abs(gaps(solids))
    tight = together(plan_, 0.1)
    assert clash(tight) > 20 * clash(solids)


def row_volume(row):
    outline, holes = laser.cuts(row)
    return (abs(outlines.area(outline)) - sum(abs(outlines.area(h)) for h in holes)) * row["thick"]


def test_interlock_loses_nothing_and_shares_nothing(build):
    found = build("box")
    total = sum(row_volume(row) for row in found["stats"]["_laser"])
    bolt = math.pi * 36 * 3
    assert total == pytest.approx(120 * 80 * 60 - 114 * 74 * 57 - bolt, rel=1e-6)
    assert not [f for f in found["findings"] if f["severity"] == "fail"]


@pytest.mark.parametrize("body, why", [
    ("interlock(Box(50, 50, 3), Pos(0, 0, 40) * Box(50, 3, 50))", "don't overlap"),
    ("interlock(Box(50, 50, 3), Pos(0, 0, 1) * Box(50, 40, 3))", "right angle"),
    ("interlock(Box(50, 50, 3), Pos(0, 0, 20) * Box(20, 3, 38), 3)", "all the way through"),
    ("interlock(Box(50, 50, 3), Pos(0, 0, 20) * Box(20, 3, 43), 11)", "Use fewer"),
    ("interlock(Box(50, 50, 3), Pos(0, 0, 20) * Box(20, 3, 43), 1.5)", "whole number"),
])
def test_interlock_says_what_to_change(body, why):
    import nurb

    with pytest.raises(ValueError, match=why):
        eval(body, vars(nurb))


# ---- files broken on purpose ----


def _numbers(data, path, change):
    """The file with every point of one path changed."""
    text = data.decode()
    row = re.search(rf'<path id="{path}"[^>]* d="([^"]+)"', text)
    moved = re.sub(r"(-?[\d.]+) (-?[\d.]+)", lambda m: "{:.4f} {:.4f}".format(*change(float(m[1]), float(m[2]))), row[1])
    return (text[: row.start(1)] + moved + text[row.end(1) :]).encode()


def _without(data, path):
    return re.sub(rf'<path id="{path}".*\n', "", data.decode()).encode()


def _again(data, path):
    text = data.decode()
    row = re.search(rf'<path id="{path}".*\n', text)[0]
    return text.replace(row, row + row).encode()


def _first(data, path):
    text = data.decode()
    row = re.search(rf'<path id="{path}".*\n', text)[0]
    return text.replace(row, "").replace("<path", row + "<path", 1).encode()


BROKEN = {
    "a hole moved": lambda d: _numbers(d, "B-hole-1", lambda x, y: (x + 0.2, y)),
    "a hole grown": lambda d: _numbers(d, "B-hole-1", lambda x, y: (x + 0.12 * (1 if x > 200 else 1.5), y * 1.0008)),
    "a piece mirrored": lambda d: _numbers(d, "C-outline", lambda x, y: (x, 1054.4882 - y)),
    "a piece stretched": lambda d: _numbers(d, "A-outline", lambda x, y: (x * 1.0006, y)),
    "engraving moved": lambda d: _numbers(d, "C-engrave-1", lambda x, y: (x + 1, y)),
    "a missing piece": lambda d: _without(d, "D-outline"),
    "a missing hole": lambda d: _without(d, "B-hole-1"),
    "missing engraving": lambda d: _without(d, "C-engrave-1"),
    "a doubled line": lambda d: _again(d, "D-outline"),
    "a doubled engraving": lambda d: _again(d, "C-engrave-2"),
    "the outline before its hole": lambda d: _first(d, "B-outline"),
    "a line that doesn't close": lambda d: d.replace(b'Z"/>\n</svg>', b'"/>\n</svg>'),
    "inches for mm": lambda d: d.replace(b'width="495mm"', b'width="495in"'),
    "another scale": lambda d: d.replace(b'viewBox="0 0 1870.8661 1054.4882"', b'viewBox="0 0 1403.1496 790.8662"'),
    "a line in no color": lambda d: d.replace(b"#FF0000", b"#FE0000"),
    "words in it": lambda d: d.replace(b"</svg>", b"<text>A</text></svg>"),
    "moved by its group": lambda d: d.replace(b'<path id="A-outline"', b'<path transform="scale(2)" id="A-outline"'),
    "nothing in it": lambda d: re.sub(rb"<path.*\n", b"", d),
    "not a file": lambda d: d[: len(d) // 2],
}


@pytest.mark.parametrize("how", BROKEN)
def test_a_file_that_is_not_the_design_is_refused(how, build):
    sheet = plan(build("box"))["sheets"][0]
    broken = BROKEN[how](sheet["file"])
    assert broken != sheet["file"]
    laser.proved(sheet["file"], sheet)
    with pytest.raises(sheets.Refused, match="no file yet"):
        laser.proved(broken, sheet)


@pytest.mark.parametrize("wrong", [0.0, 0.1, 0.3])
def test_a_file_made_for_another_beam_is_refused(wrong, build):
    sheet = plan(build("box"))["sheets"][0]
    with pytest.raises(sheets.Refused, match="come out the way"):
        laser.proved(laser.write(sheet["size"], laser.lines({**sheet, "kerf": wrong or 1e-6})), sheet)


def test_a_hole_offset_the_wrong_way_is_refused(build, monkeypatch):
    sheet = plan(build("box"))["sheets"][0]
    real = laser._along
    monkeypatch.setattr(laser, "_along", lambda key, by: real(key, abs(by)))
    with pytest.raises(sheets.Refused, match="Back"):
        laser.proved(laser.write(sheet["size"], laser.lines(sheet)), sheet)


def test_a_build_that_misreads_its_model_is_refused(build):
    found = build("box")
    stats = json.loads(json.dumps(found["stats"]))
    row = next(row for row in stats["_laser"] if row["engraved"])
    for loop in row["engraved"][0]["loops"]:
        for c in loop:
            c[0] += 1
            if len(c) > 2:
                c[2] += 1
    with pytest.raises(sheets.Refused, match="engraving"):
        plan({**found, "stats": stats})
    stats = json.loads(json.dumps(found["stats"]))
    next(row for row in stats["_laser"] if row["rounds"])["rounds"][0][0] += 0.3
    with pytest.raises(sheets.Refused, match="size it is in the design"):
        plan({**found, "stats": stats})


# ---- what goes in a laser ----


@pytest.mark.parametrize("material", ["PVC", "3 mm pvc foam board", "vinyl", "Cricut vinyl sticker sheet", "Sintra", "1/8 in Komatex", "Kydex", "ABS", "2 mm ABS sheet", "polycarbonate", "Lexan 1/8 in", "Poly-carbonate",
    "fiberglass", "fibreglass", "FR4", "G10 garolite", "carbon fiber", "coated carbon fibre sheet", "PTFE", "Teflon", "HDPE", "styrofoam", "polystyrene", "foam core", "neoprene", "polyurethane", "chrome-tanned leather",
    "galvanized steel", "pressure-treated plywood", "phenolic", "epoxy sheet", "PVC pleather", "acrylic coated PVC", "vinyl-faced MDF", "ABS and acrylic", "3mmPVC card", "softPVC canvas", "P.V.C. card", "wood grain P.V.C.", "3mmABS wood", "maple LVP", "canvas tarp", "PT pine", "tanalised pine", "film-faced plywood", "veg tan or chrome"])
def test_never_a_file_for_what_the_makers_ban(material):
    assert laser.judge(material)["verdict"] == "never"


@pytest.mark.parametrize("material", ["plastic", "blue plastic", "leather", "faux leather", "PVC-free faux leather", "rubber", "foam", "EVA foam", "nylon", "Delrin", "mirror acrylic", "painted MDF", "marine plywood", "melamine", "unknown sheet",
    "scrap acrylic", "3 mm sheet", "the stuff from my garage", "stickers", "fire-retardant plywood", "self-adhesive cork", "x", "contact paper", "credit card plastic", "gift card stock", "wood effect plastic", "two-ply plastic", "wood PLA", "WPC wood", "tar paper", "roofing felt"])
def test_nurb_asks_when_it_cannot_tell(material):
    assert laser.judge(material)["verdict"] == "ask"


@pytest.mark.parametrize("material", ["1/8 in birch plywood", "3 mm MDF", "clear acrylic", "cast acrylic", "basswood", "untreated pine", "cork", "corrugated cardboard", "card stock", "wool felt", "veg-tan leather", "vegetable tanned leather", "3 mm laser plywood", "walnut hardwood", "acrylic glass", "laser rubber", "heat-treated ash", "lauan", "poster board", "1/8 in Baltic birch plywood, B/BB grade", "14 pt cardstock", "5mm corrugated cardboard"])
def test_makers_list_these(material):
    assert laser.judge(material)["verdict"] == "ok"


def test_nothing_said_about_a_material_calls_it_safe():
    said = laser.known()
    words = json.dumps([[row.get("say"), row.get("why"), row.get("note")] for key in ("never", "cant", "ask", "known") for row in said[key]])
    assert not re.search(r"\bsafe|\bharmless|\bnon-toxic", words, re.I)
    assert "power" not in words and "speed" not in words
    assert all(row["source"].startswith("https://") for key in ("never", "cant", "machines") for row in said[key])
    assert re.fullmatch(r"\d{4}-\d\d-\d\d", said["read"])


@pytest.mark.parametrize("material, why", [("3 mm PVC", "PVC or vinyl"), ("some plastic", "what “some plastic” is made of"), ("1/8 in aluminum", "Metal can’t")])
def test_a_refused_material_has_no_file(material, why, build):
    found = build("one", one("Box(40, 40, 3)", material))
    with pytest.raises(sheets.Refused, match=why):
        plan(found)


def test_a_diode_laser_cannot_cut_clear_acrylic(build):
    found = build("one", one("Box(40, 40, 3)", "3 mm clear acrylic"))
    plan(found, {"tools": [{"name": "xTool P2"}], "materials": []})
    with pytest.raises(sheets.Refused, match="blue diode"):
        plan(found, {"tools": [{"name": "xTool S1"}], "materials": []})


# ---- what a laser can cut ----


@pytest.mark.parametrize("body, why", [
    ("chamfer(Box(40, 40, 3).edges().group_by(Axis.Z)[-1], 1)", "square edges"),
    ("Box(40, 40, 3) - Pos(0, 0, 1) * Box(10, 10, 3)", "partway through"),
    ("Box(40, 40, 3) - Pos(0, 0, 1.5) * Box(10, 10, 0.6) - Pos(0, 0, -1.5) * Box(10, 10, 0.6)", "both faces"),
    ("Box(40, 40, 3) - Rot(90, 0, 0) * Cylinder(1, 60)", "square edges|partway|one thickness"),
    ("Sphere(20)", "flat|one thickness"),
    ("Box(20, 20, 20)", "one thickness"),
    ("extrude(Rectangle(80, 40) - Circle(12) + Circle(6), 3)", "separate pieces"),
])
def test_a_piece_a_laser_cannot_make_is_refused(body, why, build):
    found = build("one", one(body))
    with pytest.raises(sheets.Refused, match=why):
        plan(found)


def test_thin_places_and_slots_narrower_than_the_cut(build):
    thin = build("one", one("Box(40, 40, 3) - Pos(18.2, 0) * Cylinder(1.5, 10)"))
    with pytest.raises(sheets.Refused, match="burns away"):
        plan(thin)
    slot = build("one", one("Box(40, 40, 3) - Box(20, 0.3, 10)"))
    plan(slot, {"tools": [], "materials": [{"name": "3 mm acrylic", "kerf": "0.1 mm"}]})
    with pytest.raises(sheets.Refused, match="no wider than the laser"):
        plan(slot, {"tools": [], "materials": [{"name": "3 mm acrylic", "kerf": "0.3 mm"}]})
    slim = build("one", one("Box(40, 40, 3) - Pos(17.8, 0) * Cylinder(1.5, 10)"))
    assert "chars and snaps" in laser.shown(plan(slim))["sheets"][0]["notes"][0]


def test_a_sharp_corner_is_no_thin_place(build):
    """A letter A comes to a point inside and out, and so does a star."""
    plan(build("one", """
@assembly
def one():
    import math
    points = [((40 if i % 2 == 0 else 15) * math.cos(math.pi * i / 5), (40 if i % 2 == 0 else 15) * math.sin(math.pi * i / 5) - 90) for i in range(10)]
    star = extrude(make_face(Polyline(*points, points[0])), 3)
    return [made(extrude(Text("A", 60).faces()[0], 3), "laser", "Letter", material="3 mm acrylic"), made(star, "laser", "Star", material="3 mm acrylic")]
"""), {"tools": [], "materials": [{"name": "3 mm acrylic", "kerf": "0.3 mm"}]})


def test_big_rounds_and_slotted_hoops_are_the_design(build):
    """A lamp shade's hoops: a big circle is still within the file's own limit, and a rim with slots all round is one outline."""
    for body in ("Cylinder(94, 3) - Cylinder(69, 5) - [Rot(0, 0, 15 * i) * Pos(95, 0, 0) * Box(20, 3, 5) for i in range(24)]",
                 "extrude(make_face(Spline(*[(x, 3 * sin(x / 3)) for x in range(61)]) + Polyline((60, 3 * sin(20)), (60, -30), (0, -30), (0, 0))), 3)",
                 "extrude(make_face(Spline(*[((40 + 6 * cos(i * pi / 4)) * cos(i * pi / 24), (40 + 6 * cos(i * pi / 4)) * sin(i * pi / 24)) for i in range(48)], periodic=True)), 3)",
                 "Box(40, 180, 3) & Pos(-196, 0, 0) * Cylinder(210, 5)", "Cylinder(135, 3)"):
        plan(build("one", "\nfrom math import cos, pi, sin\n" + one(body)))


def test_engraving_is_seen_from_its_own_side(build):
    """Letters under a panel, or on one that stands with its back to us, read right in the laser."""
    for turn in ("", "Rot(180, 0, 0) * ", "Rot(90, 0, 40) * ", "Rot(0, 180, 90) * "):
        for flip in ("Pos(0, 0, 1.5) * extrude(Text('F', 20), -0.4)", "Pos(0, 0, -1.5) * Rot(180, 0, 0) * extrude(Text('F', 20), -0.4)"):
            sheet = plan(build("one", one(f"{turn}(Box(60, 40, 3) - {flip})")))["sheets"][0]
            _, lines = seen(sheet["file"])
            letter = next(p for color, p in lines if color == "#000000")
            # An F has its weight to the left of its box and to the top, whichever way the sheet is turned.
            from shapely import affinity

            letter = affinity.rotate(letter, -sheet["pieces"][0]["turned"], origin=(0, 0))
            if letter.bounds[2] - letter.bounds[0] > letter.bounds[3] - letter.bounds[1]:
                letter = affinity.rotate(letter, 90, origin=(0, 0))
            x0, y0, x1, y1 = letter.bounds
            left, high = letter.centroid.x < (x0 + x1) / 2, letter.centroid.y > (y0 + y1) / 2
            assert left == high, "a mirrored F leans the other way"


def test_a_cut_out_letter_lies_the_way_it_reads(build):
    """Standing to the front, lying, or read from behind the kernel's back: an F leans the way an F does."""
    from shapely import affinity

    for turn in ("Rot(90, 0, 0) * ", "", "Rot(90, 0, 0) * Pos(0, 0, 40) * "):
        sheet = plan(build("one", one(f"{turn}extrude(Text('F', 60), 3)")))["sheets"][0]
        letter = affinity.rotate(seen(sheet["file"])[1][-1][1], -sheet["pieces"][0]["turned"], origin=(0, 0))
        if letter.bounds[2] - letter.bounds[0] > letter.bounds[3] - letter.bounds[1]:
            letter = affinity.rotate(letter, 90, origin=(0, 0))
        x0, y0, x1, y1 = letter.bounds
        assert (letter.centroid.x < (x0 + x1) / 2) == (letter.centroid.y > (y0 + y1) / 2)


# ---- the sheet ----


def test_pieces_stay_inside_the_sheet_and_the_laser(build):
    found = build("box")
    small = {"tools": [{"name": "Glowforge Aura"}], "materials": [{"name": "1/8 in birch plywood", "sheet": "4 x 12 in"}]}
    plan_ = plan(found, small)
    assert plan_["laser"]["area"] == (304, 304) and len(plan_["sheets"]) > 1
    for sheet in plan_["sheets"]:
        assert sheet["size"] == pytest.approx([304, 101.6])
        assert all(0 <= v for line in seen(sheet["file"])[1] for v in line[1].bounds[:2])
    with pytest.raises(sheets.Refused, match="there is room for"):
        plan(found, {"tools": [{"name": "Laser", "takes": "100 x 100 mm"}], "materials": []})


def test_a_page_is_never_five_to_three():
    assert laser._page((250.0, 150.0)) == [250.0, 149.0]
    assert laser._page((495.0, 279.0)) == [495.0, 279.0]


def test_different_pieces_nest_only_when_it_saves_a_sheet():
    square = lambda w, h: [[0, 0], [w, 0], [w, h], [0, h]]  # noqa: E731
    hook = [[0, 0], [200, 0], [200, 40], [40, 40], [40, 200], [0, 200]]
    assert [len(s) for s in nest.on_sheets([square(120, 60), square(80, 60)], [4, 4], (495, 279), 3)] == [8]
    assert nest.on_sheets([square(600, 20)], [1], (495, 279), 3) is None
    laid = nest.on_sheets([hook], [6], (495, 279), 3)
    assert sum(map(len, laid)) == 6
    for sheet in laid:
        assert nest.apart([sheet], [np.array(hook, float)], 3)


def test_machines_are_known_by_name():
    area = lambda name, **k: laser.machine_of({"tools": [{"name": name, **k}]})["area"]  # noqa: E731
    assert area("Glowforge Pro") == (495, 279)
    assert area("xTool F1 Ultra") == (220, 220)
    assert area("Laser cutter") == laser.AREA and laser.machine_of({"tools": [{"name": "Laser cutter"}]})["guess"]
    assert area("Laser cutter", takes="12 x 20 in") == pytest.approx((508, 304.8))
    assert laser.machine_of({"tools": [{"name": "Laser level"}, {"name": "Drill"}]}) is None
    assert laser.machine_of({"tools": [{"name": "Laser printer"}]}) is None


# ---- the fit test ----


@pytest.mark.parametrize("unit", ["mm", "in"])
def test_the_fit_test_measures_the_beam(unit):
    """Cut the test with a beam nobody told it about: the tightest slot the tab goes in is the beam's width."""
    import shapely

    data, said = laser.fit_test(unit)
    _, (tab, comb) = seen_open(data)
    for beam in (0.13, 0.21, 0.38):
        a, b = tab.buffer(-beam / 2, join_style="mitre"), comb.buffer(-beam / 2, join_style="mitre")
        x0, _, x1, top = a.intersection(shapely.box(-1, tab.bounds[3] - 5, 999, 999)).bounds
        goes = []
        for k, text in enumerate(said):
            middle = laser.EDGE + laser.PITCH * (k + 0.5)
            room = shapely.box(middle - 6, 27, middle + 6, 28).difference(b)
            if x1 - x0 <= room.bounds[2] - room.bounds[0] + 1e-9:
                goes.append(float(text) * (1 if unit == "mm" else 25.4))
        # Slots get tighter along the row, and the last one it goes in is at most a step under the beam.
        assert max(goes) == pytest.approx(beam, abs=0.052) and max(goes) <= beam + 1e-9


@pytest.mark.parametrize("room", [(115, 115), (115, 80), (200, 120), (300, 90), (495, 279), (60, 220)])
def test_the_fit_test_fits_a_small_laser(room):
    import shapely

    data, said = laser.fit_test("mm", room)
    size, lines = seen_open(data)
    assert size[0] <= room[0] and size[1] <= room[1]
    page = shapely.box(0, 0, *size)
    assert all(page.contains(line) for line in lines) and not any(a.distance(b) < 2.9 for n, a in enumerate(lines) for b in lines[:n])
    with pytest.raises(sheets.Refused, match="bigger piece"):
        laser.fit_test("mm", (60, 60))


def seen_open(data):
    import shapely

    found = laser.read(data)
    return found["size"], [shapely.Polygon(runs[0]) for kind, _, runs in found["marks"] if kind == "outside"]


def test_a_measured_cut_goes_in_the_file_and_stops_being_a_guess(build):
    guess = laser.shown(plan(build("box")))["stocks"][0]
    assert guess["kerf_guess"] and guess["kerf"] == "0.008"
    known = laser.shown(plan(build("box"), kerfed(0.25)))["stocks"][0]
    assert not known["kerf_guess"] and known["kerf"] in ("0.25", "0.01")


def test_a_sheet_on_the_list_is_found_without_its_size_in_the_design(build):
    found = build("one", one("Box(40, 40, 3)", "Basswood plywood"))
    stock = laser.shown(plan(found, {"tools": [], "materials": [{"name": "3 mm basswood plywood", "kerf": "0.15 mm", "thickness": "2.95 mm"}]}))["stocks"][0]
    assert (stock["kerf"], stock["kerf_guess"], stock["measured"], stock["differs"]) == ("0.15", False, "2.95", False)
    assert laser.shown(plan(found, {"tools": [], "materials": [{"name": "6 mm basswood plywood", "kerf": "0.15 mm"}]}))["stocks"][0]["kerf_guess"]


def test_a_cut_width_is_small(tmp_path, monkeypatch):
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    owned.add(materials=[{"name": "3 mm acrylic", "kerf": "0.15 mm"}])
    assert owned.for_agent(owned.read())["materials"][0]["kerf_mm"] == 0.15
    with pytest.raises(ValueError, match="fit test"):
        owned.add(materials=[{"name": "3 mm acrylic", "kerf": "3 mm"}])


# ---- beside everything else ----


def test_a_mixed_design_keeps_each_way_apart(build):
    found = build("mixed", '''
@assembly
def mixed():
    base = made(Pos(0, 0, 9) * Box(200, 120, 18), "sheet", "Base", material="3/4 in plywood")
    face = made(Pos(0, 0, 78) * Rot(90, 0, 0) * Box(150, 120, 3), "laser", "Face", material="3 mm acrylic")
    foot = Pos(0, 10, 23) * Box(20, 17, 10)
    foot.label = "stand"
    screw = made(Pos(80, 50, 10) * Cylinder(2, 20), "bought", "#8 screw")
    return [base, face, foot, screw]
''')
    stats = found["stats"]
    assert [row["how"] for row in stats["making"]["rows"]][:2] == ["sheet", "laser"]
    assert [row["name"] for row in stats["_cut"]] == ["Base"] and [row["name"] for row in stats["_laser"]] == ["Face"]
    assert [row["letter"] for row in (*stats["_cut"], *stats["_laser"])] == ["A", "B"]
    assert all("size" not in row for row in stats["making"]["rows"] if row["how"] in making.CUT)


def test_a_bad_laser_piece_does_not_hold_up_the_saw(build):
    found = build("half", """
@assembly
def half():
    face = Pos(0, 0, 78) * Rot(90, 0, 0) * Box(150, 120, 3)
    face = chamfer(face.edges().sort_by(Axis.Z)[-1], 1)
    return [made(Pos(0, 0, 9) * Box(200, 120, 18), "sheet", "Base", material="3/4 in plywood"), made(face, "laser", "Face", material="3 mm acrylic")]
""")
    assert sheets.made(found["stats"], found["findings"], found["glb_bytes"], NOTHING)["sheets"]
    with pytest.raises(sheets.Refused, match="square edges"):
        plan(found)


def test_assemble_says_what_the_laser_cuts(build):
    found = build("box")
    steps = instructions.assembly_plan(found["glb_bytes"], "Box", lambda n: n, beamed=plan(found))
    assert steps[0]["groups"] == [{"title": "Laser-cut 5 pieces", "text": "From one sheet of 1/8 in birch plywood. Make has the file and which piece is which."}]
    assert sorted(u for s in steps if s["heading"].isdigit() for u in s["uses"]) == ["Back", "Bottom", "Front", "Left", "Right"]
    refused = instructions.assembly_plan(found["glb_bytes"], "Box", lambda n: n, beamed=False)
    assert "no laser file" in refused[0]["groups"][0]["text"] and "mm" not in str([label for s in refused for *_, label in s["pictures"]])


def test_the_guide_is_short():
    assert len(guide.topics()["laser-cutting"] if isinstance(guide.topics(), dict) else (guide.TOPICS / "laser-cutting.md").read_text()) < 4000


# ---- through the serve, the way the page asks ----


@pytest.fixture
def bench(tmp_path, monkeypatch):
    import threading

    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import db, serve

    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    project = db.create_project(conn, "Shop")
    db.create_part(conn, project, "box", "from nurb import *\n" + BOX)
    part = db.parts_of(conn, project)[0]["id"]
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if "/api/" in getattr(r, "path", "")]))
    yield (lambda tail, **sent: client.post(f"/api/parts/{part}/{tail}", json={"values": {}, **sent})), client, part, conn
    conn.close()


def test_the_page_gets_the_layout_the_file_and_the_fit_test(bench):
    ask, client, part, conn = bench
    plan_ = ask("laser").json()["plan"]
    assert plan_["laser"]["guess"] and plan_["stocks"][0]["kerf_guess"] and plan_["stocks"][0]["measured"] is None
    assert [c["kind"] for c in plan_["sheets"][0]["colors"]] == ["engrave", "inside", "outside"]
    got = ask("laser/file", sheet=1)
    assert got.status_code == 200 and got.headers["content-type"].startswith("image/svg+xml")
    assert 'filename="Box, 1-8 in birch plywood.svg"' in got.headers["content-disposition"]
    _, lines = seen(got.content)
    import shapely

    x0, y0, x1, y1 = shapely.unary_union([p for _, p in lines]).bounds
    # What the page says the laser's own program will show, with everything selected.
    wide, tall = (float(v) * 25.4 for v in plan_["sheets"][0]["selected"].removesuffix(" in").split(" × "))
    assert (x1 - x0, y1 - y0) == pytest.approx((wide, tall), abs=0.03)
    assert laser.read(ask("laser/file", test="1/8 in birch plywood").content)
    assert ask("laser/file", sheet=9).status_code == 409 and ask("laser/file").status_code == 400
    assert ask("laser/file", test="vinyl").status_code == 409


def test_sizes_typed_in_make_reach_the_file(bench):
    from nurb import db

    ask, client, part, conn = bench
    before = ask("laser/file", sheet=1).content
    assert ask("sheets/size", kind="kerf", size="0.012 in", material="1/8 in birch plywood").json()["saved"]
    stock = ask("laser").json()["plan"]["stocks"][0]
    assert stock["kerf"] == "0.012" and not stock["kerf_guess"]
    assert ask("laser/file", sheet=1).content != before
    assert ask("sheets/size", kind="kerf", size="1/8 in", material="1/8 in birch plywood").status_code == 400
    assert ask("sheets/size", kind="area", size="200 x 150 mm").json()["saved"]
    found = ask("laser").json()["plan"]
    assert found["laser"] == {"name": "Laser cutter", "area": "200 × 150 mm", "guess": False, "program": None, "models": None} and len(found["sheets"]) > 1
    # A measured thickness goes through the design, and every joint is as deep as the sheet.
    now = ask("sheets/size", kind="thickness", size="3.2 mm", material="1/8 in birch plywood").json()
    assert (now["param"], now["value"]) == ("sheet", 3.2)
    client.post(f"/api/parts/{part}/apply", json={"values": {"sheet": 3.2}})
    stats = json.loads(db.latest_run(conn, part)["stats"])
    assert {round(row["thick"], 4) for row in stats["_laser"]} == {3.2}
    bottom = next(row for row in stats["_laser"] if row["name"] == "Bottom")
    assert {round(min(p[0], bottom["size"][0] - p[0]), 3) for p in bottom["outline"]} >= {0.0, 3.2}


def test_a_model_picked_in_make_is_the_laser_from_then_on(bench):
    ask, *_ = bench
    assert "xTool P2" in ask("laser").json()["plan"]["laser"]["models"]
    before = ask("laser/file", sheet=1).content
    assert ask("sheets/size", kind="model", way="laser", size="A laser").status_code == 400
    assert ask("sheets/size", kind="model", way="saw", size="xTool P2").status_code == 400
    assert ask("sheets/size", kind="model", way="laser", size="xTool P2").json()["saved"]
    found = ask("laser").json()["plan"]["laser"]
    assert (found["name"], found["guess"], found["program"], found["models"]) == ("xTool P2", False, "xTool Studio", None)
    assert ask("laser/file", sheet=1).content != before  # A bigger page, because it reaches further.
    # Another pick replaces it, and what is known about it stays.
    owned.change("tools", "xTool P2", {"name": "Laser cutter"})
    assert ask("sheets/size", kind="model", way="laser", size="Glowforge").json()["saved"]
    assert [t["name"] for t in owned.read()["tools"]] == ["Glowforge"]
    # Every model the setup offers, and the unit it was picked in.
    assert ask("sheets/size", kind="model", way="laser", size="Glowforge Pro", shown_in="cm").status_code == 400
    assert ask("sheets/size", kind="model", way="laser", size="Glowforge Pro", shown_in="in").json()["saved"]
    assert "Glowforge Pro" in [t["name"] for t in owned.read()["tools"]] and owned.read()["shown_in"] == "in"
    owned.change("tools", "Glowforge Pro", {"name": "Glowforge"})
    # Somebody who has it by its name already doesn't get it twice.
    owned.add(tools=[{"name": "Laser cutter", "takes": "200 x 150 mm"}])
    assert ask("sheets/size", kind="model", way="laser", size="Glowforge").json()["saved"]
    assert [t["name"] for t in owned.read()["tools"]] == ["Glowforge"]


def test_make_takes_every_model_the_setup_does(tmp_path, monkeypatch):
    """One list of models: a Glowforge Pro picked in the setup can be picked in Make too, and the unit Make showed stays."""
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    nothing = owned.read()
    shown = {
        "Laser cutter": laser.sizes_shown(*laser.stocks_of([], nothing))["laser"],
        "CNC machine": cnc.sizes_shown(*cnc.stocks_of([], nothing))["machine"],
        "Cricut": cutter.sizes_shown(*cutter.stocks_of([], nothing))["machine"],
    }
    for name, machine in shown.items():
        assert machine["models"] == [model["name"] for tool in owned.common() if tool["name"] == name for model in tool["models"]]
    assert "Glowforge Pro" in shown["Laser cutter"]["models"] and "Cricut Maker 4" in shown["Cricut"]["models"]
    owned.add(tools=[{"name": "Laser cutter"}])
    owned.pick_model("Laser cutter", "Glowforge Pro", "in")
    assert (owned.read()["tools"], owned.read()["shown_in"]) == ([{"name": "Glowforge Pro"}], "in")


def test_a_model_never_costs_somebody_what_they_said(tmp_path, monkeypatch):
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    owned.add(tools=[{"name": "Shapeoko 4 XL"}, {"name": "CNC machine", "bit": "1/8 in", "room": "0.02 in"}])
    owned.pick_model("CNC machine", "Shapeoko 4 XL")
    assert owned.read()["tools"] == [{"name": "Shapeoko 4 XL", "bit": "1/8 in", "room": "0.02 in"}]
    # A name of their own says more than the model does, and both stay. Make then goes by the model.
    owned.add(tools=[{"name": "Garage laser and CNC"}])
    owned.pick_model("Garage laser and CNC", "Glowforge")
    assert [t["name"] for t in owned.read()["tools"]] == ["Shapeoko 4 XL", "Garage laser and CNC", "Glowforge"]
    assert laser.machine_of(owned.read())["name"] == "Glowforge" and cnc.machine_of(owned.read())["name"] == "Shapeoko 4 XL"


def test_a_notch_in_a_curved_edge_is_a_joint(build):
    found = build("bent", '''
@assembly
def bent():
    side = extrude(Rectangle(300, 200) - Pos(0, -150) * Circle(140), 3)
    side -= Pos(0, -10, 0) * Box(3, 8, 60)
    bar = Pos(0, -16, 0) * Box(3, 20, 60)
    return [made(side, "laser", "Side", material="3 mm birch plywood"), made(bar, "laser", "Bar", material="3 mm birch plywood")]
''')
    assert laser.shown(plan(found))["joined"]


def test_only_a_design_that_goes_together_asks_for_the_thickness(build):
    assert laser.shown(plan(build("box")))["joined"] and laser.shown(plan(build("crate")))["joined"]
    assert not laser.shown(plan(build("sign")))["joined"] and not laser.shown(plan(build("gear")))["joined"]


def test_a_program_is_named_only_with_its_makers_page():
    for module in (laser, cnc, cutter):
        for row in module.known()["programs"]:
            assert row["source"].startswith("https://") and row["name"]
    named = lambda module, name: sheets.program_of(module.known(), name)  # noqa: E731
    assert named(laser, "xTool S1") == "xTool Studio" and named(laser, "Glowforge") is None and named(laser, "OMTech K40+") is None
    assert named(cnc, "Shapeoko 4 XL") == named(cnc, "Nomad 3") == "Carbide Create" and named(cnc, "X-Carve Pro 4x4") == "Easel" and named(cnc, "LongMill MK2 30x30") is None
    assert named(cutter, "Cricut Maker 3") == "Design Space" and named(cutter, "Silhouette Cameo 5") is None and named(cutter, None) is None


def test_a_size_to_tell_a_piece_by():
    about = lambda mm, unit: sheets.about(mm, unit)  # noqa: E731
    assert [about(v, "mm") for v in (120.4, 119.95, 10.2, 4.56)] == ["120", "120", "10", "4.6"]
    assert [about(v * 25.4, "in") for v in (11.63, 5.303, 0.862, 14)] == ["11-5/8", "5-5/16", "7/8", "14"]
    assert about(3.175, "in") == "1/8"


def test_the_agent_hears_what_the_person_sees(bench):
    from nurb import db, mcp_server

    ask, client, part, conn = bench
    ask("laser")
    told = mcp_server._laser(conn, db.latest_run(conn, part)["id"])
    assert told["files"] == 1 and any("fit test" in line for line in told["tell_the_person"])
    assert "no laser on the person's list" in told["note"] and "no power or speed" in told["note"]
    db.add_revision(conn, part, "from nurb import *\n" + one("Box(40, 40, 3)", "clear vinyl"))
    ask("laser")
    told = mcp_server._laser(conn, db.latest_run(conn, part)["id"])
    assert "PVC or vinyl" in told["refused"][0] and "never rename it" in told["note"] and "files" not in told
