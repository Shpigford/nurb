"""What a cutting machine cuts is the design: each file, read by libraries that did not write it, has every shape
where the model has it. Anything that differs, on purpose here, gives no file."""

import io
import json
import re

import numpy as np
import pytest

from nurb import cutter, cutter_read, engine_run, guide, inches, instructions, making, outlines, sheets
from test_making import forget

NOTHING = {"tools": [], "materials": []}
DESIGNS = {
    # A printed box with a label on its front and one on its back, which face away from each other.
    "canister": """
@assembly
def canister():
    box = Pos(0, 0, 40) * Box(120, 80, 80)
    front = made(extrude(Plane((0, -40, 40), x_dir=(1, 0, 0), z_dir=(0, -1, 0)) * Text("FLOUR", 24), 0.2), "cutter", "Front label", material="white permanent vinyl")
    back = made(extrude(Plane((0, 40, 40), x_dir=(-1, 0, 0), z_dir=(0, 1, 0)) * Text("Rye 25", 20), 0.2), "cutter", "Back label", material="white permanent vinyl")
    return [box, front, back]
""",
    "shirt": """
@assembly
def shirt():
    front = Plane((0, 0, 0), x_dir=(1, 0, 0), z_dir=(0, -1, 0))
    cloth = obstacle(Pos(0, 1, 0) * Box(400, 2, 500), "Shirt")
    sun = made(extrude(front * Pos(0, 20) * Circle(60), 0.2), "cutter", "Sun", material="yellow iron-on vinyl")
    words = made(extrude(Plane((0, -0.2, 0), x_dir=(1, 0, 0), z_dir=(0, -1, 0)) * Text("CAMP 9", 40), 0.2), "cutter", "Words", material="navy HTV")
    return [cloth, sun, words]
""",
    "gift_box": """
@part
def gift_box(side=60.0, tall=40.0):
    net = extrude(Rectangle(side + 2 * tall, side) + Rectangle(side, side + 2 * tall), 0.3)
    s = side / 2
    net = score(net, ((-s, -s), (-s, s)), ((s, -s), (s, s)), ((-s, -s), (s, -s)), ((-s, s), (s, s)))
    return made(Rot(0, 0, 30) * net, "cutter", "Box", material="65 lb cardstock")
""",
    "stencil": """
@part
def stencil():
    plate = extrude(RectangleRounded(150, 60, 5), 0.25)
    letters = extrude(Text("BOX", 34, font_style=FontStyle.BOLD), 1, both=True)
    for x in (-26, 0):
        letters -= Pos(x, 0, 0) * Box(3, 60, 5)
    return made(plate - letters, "cutter", "Stencil", material="stencil film")
""",
    "flowers": """
@assembly
def flowers():
    petals = Circle(8) + [Rot(0, 0, 72 * n) * Pos(9, 0) * Circle(7) for n in range(5)]
    flower = extrude(petals - Circle(3), 1.2)
    return [made(Pos(50 * n, 0, 0) * flower, "cutter", "Flower", material="pink felt") for n in range(7)] + [Pos(0, 80, 0) * Box(20, 20, 5)]
""",
}
_built = {}


@pytest.fixture
def build(tmp_path_factory):
    def of(name, source=None):
        if name not in _built or source:
            root = tmp_path_factory.mktemp("cutter")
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


def one(body, material="white vinyl", lead=""):
    return f'\n@part\ndef one():\n    {lead or "pass"}\n    return made({body}, "cutter", "Piece", material="{material}")\n'


def plan(found, have=NOTHING):
    return cutter.made(found["stats"], found["findings"], found["glb_bytes"], have)


def seen(data):
    """The file through svgelements, in mm with y up: (size, {name: shape}, {name: [fold, ...]})."""
    import shapely
    from svgelements import SVG, Path

    svg = SVG.parse(io.StringIO(data.decode()), ppi=96, reify=True)
    mm = 25.4 / 96
    tall = float(re.search(rb'height="([\d.]+)in"', data)[1]) * 25.4
    shapes, folds = {}, {}
    for path in svg.elements(lambda e: isinstance(e, Path)):
        rings = []
        for sub in path.as_subpaths():
            sub = Path(sub)
            rings.append([(s.point(t).x * mm, tall - s.point(t).y * mm) for s in sub if s.length() for t in np.linspace(0, 1, 2 if type(s).__name__ in ("Line", "Close") else 14)[:-1]])
            if path.id.endswith("-score"):
                rings[-1].append((sub[-1].end.x * mm, tall - sub[-1].end.y * mm))
            else:
                assert type(list(sub)[-1]).__name__ == "Close"
        if path.id.endswith("-score"):
            folds[path.id.removesuffix("-score")] = [shapely.LineString(r) for r in rings]
            continue
        whole = shapely.Polygon(rings[0])
        for ring in rings[1:]:
            whole = whole.symmetric_difference(shapely.Polygon(ring))
        shapes[path.id] = whole
    return (svg.width * mm, svg.height * mm), shapes, folds


def silhouettes(found, name):
    """What the model on screen looks like to somebody in front of it, from its triangles alone: x to the right, y up."""
    import shapely

    leaves, _ = instructions._leaves(found["glb_bytes"])
    row = next(r for r in found["stats"]["_cutter"] if r["name"] == name)
    out = []
    for piece, at in zip(row["pieces"], row["at"]):
        at = np.array(at)
        corners = np.concatenate([np.asarray(m.triangles) for _, m in leaves[piece]["meshes"]]).reshape(-1, 3)
        flat = ((corners - at[:3, 3]) @ at[:3, :2]).reshape(-1, 3, 2)
        assert np.linalg.det(at[:3, :3]) == pytest.approx(1)  # a turn, and never a mirror image
        out.append(shapely.unary_union([shapely.Polygon(t).buffer(1e-4) for t in flat if abs(np.linalg.det(t[1:] - t[0])) > 1e-7]))
    return out


@pytest.mark.parametrize("name", DESIGNS)
def test_the_file_is_the_model(name, build):
    """Read by svgelements and held by shapely against the triangles on screen, at true size."""
    import shapely
    from shapely import affinity

    found = build(name)
    plan_ = plan(found)
    assert sum(len(s["pieces"]) for s in plan_["sheets"]) == sum(len(r["pieces"]) for r in plan_["rows"])
    for sheet in plan_["sheets"]:
        size, shapes, folds = seen(sheet["file"])
        assert size == pytest.approx(sheet["size"], abs=0.01)
        assert len(set(re.findall(rb'fill="(#\w+)"', sheet["file"]))) == 1
        for (key, shape), piece in zip(shapes.items(), sheet["pieces"]):
            assert shapely.box(0, 0, *size).buffer(0.001).contains(shape)
            drawn = silhouettes(found, piece["row"]["name"])[0]
            back = affinity.rotate(shape, -piece["turned"], origin=(0, 0))
            back = affinity.translate(back, drawn.bounds[0] - back.bounds[0], drawn.bounds[1] - back.bounds[1])
            assert back.symmetric_difference(drawn).area < 0.03 * drawn.length
            assert back.hausdorff_distance(drawn) < 0.1
            assert len(folds.get(key, ())) == len(piece["row"]["scores"])
        for n, a in enumerate(shapes.values()):
            for b in list(shapes.values())[:n]:
                assert a.distance(b) > 0.9 * cutter.GAP


def test_iron_on_is_shown_mirrored_and_its_file_reads_right(build):
    """Design Space turns iron-on over by itself, so a file that already was would come out backward."""
    import shapely

    for material, mirrored in (("red iron-on vinyl", True), ("Siser HTV", True), ("red vinyl", False), ("Infusible Ink sheet", True), ("65 lb cardstock", False)):
        plan_ = plan(build("p", one('extrude(Text("L", 60), 0.2)', material)))
        page = cutter.shown(plan_)["sheets"][0]
        assert page["mirrored"] is mirrored
        shape = seen(plan_["sheets"][0]["file"])[1]["A"]
        # The foot of an L is on its right.
        assert shape.centroid.x < (shape.bounds[0] + shape.bounds[2]) / 2
        points = [tuple(map(float, p.split())) for p in re.findall(r"[ML]([\d. ]+)", page["pieces"][0]["path"])]
        on_page = shapely.Polygon(points)
        assert (on_page.centroid.x > (on_page.bounds[0] + on_page.bounds[2]) / 2) is mirrored
        assert on_page.bounds[::2] == pytest.approx(shape.bounds[::2], abs=0.02)


@pytest.mark.parametrize("tool, cricut", [("Cricut", True), ("Cricut Maker 3", True), ("Silhouette Cameo 5", False), ("Vinyl cutter", False), (None, False)])
def test_who_mirrors_it_goes_by_the_machine(tool, cricut, build):
    have = {"tools": [{"name": tool}] if tool else [], "materials": []}
    assert {s["cricut"] for s in cutter.shown(plan(build("shirt"), have))["sheets"]} == {cricut}


def test_a_label_reads_right_on_the_side_it_is_on(build):
    """On the back of a box the front of a label is the side away from the box, however it was drawn."""
    found = build("canister")
    for row in found["stats"]["_cutter"]:
        front = np.array(row["at"][0])[:3, 2]
        assert front == pytest.approx([0, -1 if row["name"] == "Front label" else 1, 0], abs=1e-6)
        assert np.array(row["at"][0])[:3, 1] == pytest.approx([0, 0, 1], abs=1e-6)


BUBBLE = "Polyline((0, 10), (0, 40), (90, 40), (90, 10), (25, 10), (8, 0), (12, 10), (0, 10))"


@pytest.mark.parametrize("stand", ["Plane.XY", "Plane.XZ", "Plane((0, 0, 0), x_dir=(-1, 0, 0), z_dir=(0, 1, 0))", "Plane((0, 0, 0), x_dir=(0, 1, 0), z_dir=(1, 0, 0))", "Plane((3, 4, 5), x_dir=(1, 0, 0), z_dir=(0, -1, 2))"])
def test_every_layer_of_a_stack_reads_the_same_way(stand, build):
    """With nothing drawn under them, the side they are seen from is the one that shows them all."""
    found = build("bubble", f"""
@assembly
def bubble():
    p = {stand}
    under = extrude(p * make_face({BUBBLE}), 0.2)
    middle = extrude(p.offset(0.2) * Pos(45, 25) * Rectangle(70, 20), 0.2)
    top = extrude(p.offset(0.4) * Pos(30, 25) * Rectangle(20, 8), 0.2)
    return [made(under, "cutter", "Bubble", material="white vinyl"), made(middle, "cutter", "Bar", material="black vinyl"), made(top, "cutter", "Dash", material="red vinyl")]
""")
    want = eval(stand, vars(__import__("nurb"))).z_dir
    rows = {r["name"]: r for r in found["stats"]["_cutter"]}
    for row in rows.values():
        assert np.array(row["at"][0])[:3, 2] == pytest.approx(tuple(want), abs=1e-6), row["name"]
    # The tail of the bubble is on its left.
    points = [p for p in rows["Bubble"]["bodies"][0]["outline"]]
    low = min(points, key=lambda p: p[1]) if abs(want.Z) > 0.5 or rows["Bubble"]["size"][0] > 60 else min(points, key=lambda p: p[1])
    assert low[0] < 0.3 * rows["Bubble"]["size"][0]


THREE = [("Small", "Pos(-50, 0) * letters('7F', 12)", "white"), ("Middle", "Pos(-22, 0) * letters('GR', 18)", "black"), ("Big", "Pos(30, 0) * letters('RQ4', 26)", "blue")]


def fronts(found):
    return {r["name"]: tuple(np.array(r["at"][0])[:3, 2].round(6) + 0.0) for r in found["stats"]["_cutter"]}


@pytest.mark.parametrize("way", [1, -1])
@pytest.mark.parametrize("up", [(0, 0, 1), (0, 0, -1), (0, 1, 0), (0, -0.6, 0.8)])
def test_words_side_by_side_on_one_layer_all_read_right(up, way, build):
    """Three colors next to each other, nothing under them: which comes first or is bigger says nothing."""
    words = "\n".join(f'    out.append(made(extrude(p.offset(0.2) * {what}, 0.2), "cutter", "{name}", material="{color} vinyl decal"))' for name, what, color in THREE[::way])
    found = build("sticker", f"""
@assembly
def sticker():
    p = Plane((0, 0, 0), x_dir=(1, 0, 0), z_dir={up})
    out = [made(extrude(p * Rectangle(150, 60) + p * Pos(60, 25) * Circle(15), 0.2), "cutter", "Base", material="red vinyl decal")]
{words}
    return out
""")
    assert fronts(found) == {name: pytest.approx(up, abs=1e-6) for name in ("Base", "Small", "Middle", "Big")}
    said = [where for s in cutter.shown(plan(found))["sheets"] for where in s["places"]]
    assert sorted(where.split(":")[0] for where in said) == ["Place Big on Base", "Place Middle on Base", "Place Small on Base"]


@pytest.mark.parametrize("up", [(0, 0, 1), (0, 0, -1), (0, 1, 0)])
def test_layers_of_one_size_lie_on_the_one_with_the_most_left(up, build):
    found = build("scene", f"""
@assembly
def scene():
    p, sheet = Plane((0, 0, 0), x_dir=(1, 0, 0), z_dir={up}), Rectangle(120, 80)
    hills, frame = sheet - Pos(20, 10) * Rectangle(30, 20), sheet - Rectangle(90, 60) - Pos(-52, 35) * Circle(3)
    return [made(extrude(p.offset(0.2 * n) * one, 0.2), "cutter", name, material=f"{{name}} vinyl decal") for n, (name, one) in enumerate((("blue", sheet), ("green", hills), ("black", frame)))]
""")
    assert fronts(found) == {name: pytest.approx(up, abs=1e-6) for name in ("blue", "green", "black")}


def test_words_on_both_sides_of_a_card(build):
    found = build("tag", """
@assembly
def tag():
    front, back = Plane((0, -0.15, 0), x_dir=(1, 0, 0), z_dir=(0, -1, 0)), Plane((0, 0.15, 0), x_dir=(-1, 0, 0), z_dir=(0, 1, 0))
    return [made(Box(150, 0.3, 60), "cutter", "Card", material="65 lb cardstock"), made(extrude(front * letters("FR 47", 30), 0.2), "cutter", "Front", material="black vinyl decal"),
            made(extrude(back * letters("QR 9", 20), 0.2), "cutter", "Back", material="red vinyl decal")]
""")
    assert fronts(found) == {"Card": (0, -1, 0), "Front": (0, -1, 0), "Back": (0, 1, 0)}


@pytest.mark.parametrize("turned, up", [("", (0, 0, 1)), ("Rot(90, 0, 0) * ", (0, -1, 0))])
def test_a_wide_layer_in_the_middle_is_no_card(turned, up, build):
    """Film sticks one way, so the star under a banner looks the same way as the words on it."""
    found = build("badge", f"""
@assembly
def badge():
    star, banner = Polygon((0, 20), (-19, 6), (-12, -16), (12, -16), (23, 6), align=None), Rectangle(90, 25)
    return [made({turned}extrude(Pos(0, 0, 0.2 * n) * one, 0.2), "cutter", name, material=f"{{name}} vinyl decal") for n, (name, one) in enumerate((("gold", star), ("red", banner), ("white", letters("FR 47", 14))))]
""")
    assert fronts(found) == {name: pytest.approx(up, abs=1e-6) for name in ("gold", "red", "white")}


def test_a_label_over_a_hole_knows_what_it_is_on(build):
    found = build("grille", """
@assembly
def grille():
    label = extrude(Plane((0, 0, 0), x_dir=(1, 0, 0), z_dir=(0, 0, -1)) * (Rectangle(100, 30) + Pos(40, 15) * Circle(9)), 0.2)
    return [Pos(0, 0, 10) * Box(150, 80, 20) - Cylinder(15, 60), made(label, "cutter", "Label", material="permanent vinyl")]
""")
    assert fronts(found) == {"Label": (0, 0, -1)}


def test_a_guess_is_said(build):
    """Standing alone, nothing says which side of it people look at. Lying flat it faces up, as the guide says."""
    lone = lambda plane: cutter.shown(plan(build("lone", one(f"extrude({plane} * letters('FR 47', 34), 0.2)", "white vinyl decal"))))["sheets"][0]["notes"]  # noqa: E731
    assert any("guessed which side" in note for note in lone("Plane.XZ")) and not any("guessed" in note for note in lone("Plane.XY"))
    assert not any("guessed" in note for s in cutter.shown(plan(build("shirt")))["sheets"] for note in s["notes"])


@pytest.mark.parametrize("side", [(0, -1, 0), (0, 1, 0), (1, 0, 0), (-1, 0, 0)])
@pytest.mark.parametrize("words, size", [("SUGAR", 16), ("FLOUR", 20), ("TEA", 12), ("OIL", 30)])
def test_a_flat_label_on_a_jar_reads_right_all_round(side, words, size, build):
    x = (-side[1], side[0], 0)
    found = build("jar", f"""
@assembly
def jar():
    p = Plane(({side[0] * 40}, {side[1] * 40}, 50), x_dir={x}, z_dir={side})
    return [Cylinder(40, 100, align=(Align.CENTER, Align.CENTER, Align.MIN)), made(extrude(p * letters("{words}", {size}), 0.2), "cutter", "Label", material="permanent vinyl")]
""")
    assert np.array(found["stats"]["_cutter"][0]["at"][0])[:3, 2] == pytest.approx(side, abs=1e-6)


def test_the_middle_layer_on_the_back_of_a_shirt(build):
    found = build("back", """
@assembly
def back():
    cloth = obstacle(Pos(0, -1, 0) * Box(300, 2, 300), "Shirt")
    p = Plane((0, 0, 0), x_dir=(-1, 0, 0), z_dir=(0, 1, 0))
    return [cloth, *(made(extrude(p.offset(0.2 * n) * Rectangle(100 - 20 * n, 50 - 10 * n), 0.2), "cutter", f"Layer {n}", material=f"{c} HTV") for n, c in enumerate(("red", "white", "blue")))]
""")
    for row in found["stats"]["_cutter"]:
        assert np.array(row["at"][0])[:3, 2] == pytest.approx([0, 1, 0], abs=1e-6)


@pytest.mark.parametrize("name, kind", [
    ("black T-shirt vinyl", "iron-on"), ("vinyl for shirts", "iron-on"), ("white vinyl for a tote bag", "iron-on"), ("StripFlock vinyl", "iron-on"), ("heat vinyl", "iron-on"),
    ("Siser EasyWeed", "iron-on"), ("Cricut Everyday Iron-On", "iron-on"), ("steel gray HTV", "iron-on"), ("glitter HTV", "iron-on for the top"), ("Oracal 651", "sticky vinyl"),
    ("steel blue vinyl", "sticky vinyl"), ("brushed metal vinyl", "sticky vinyl"), ("chocolate brown vinyl", "sticky vinyl"), ("tile decal vinyl", "sticky vinyl"), ("floor decal vinyl", "sticky vinyl"),
    ("ceramic mug vinyl", "sticky vinyl"), ("wood grain vinyl", "sticky vinyl"), ("glitter vinyl", "sticky vinyl"), ("pine green felt", "felt"), ("acrylic felt", "felt"), ("oak leaf green paper", "card or paper"),
    ("oak veneer", "thin wood"), ("magnetic vinyl", "magnet sheet"), ("110 lb index card", "card or paper"), ("faux leather", "leather"), ("metallic cardstock", "card or paper"),
    ("vinyl plank", None), ("vinyl flooring", None), ("sheet steel", None), ("3/4 in plywood", None), ("printable vinyl", None), ("wafer paper", None), ("ceramic tile", None), ("cast acrylic sheet", None),
])
def test_materials_by_the_names_people_write(name, kind):
    said = cutter.judge(name)
    assert (said["kind"]["name"] if said["verdict"] == "ok" else None) == kind, said


def test_only_a_cutting_machine_is_one():
    of = lambda *names: cutter.machine_of({"tools": [{"name": n, **({"takes": "24 in"} if "Tile" in n else {})} for n in names]})  # noqa: E731
    assert of("Tile cutter") is None and of("Pipe cutter", "Cookie cutter", "Laser cutter") is None
    assert of("Cricut Joy", "Tile cutter")["model"]["joy"] and of("Vinyl cutter") and of("Silhouette Cameo 5")


def test_layers_of_two_colors_line_up(build):
    """Both files put back where their pieces are drawn: the words are in the middle of the sun, to a hundredth."""
    rows = {row["name"]: row for row in build("shirt")["stats"]["_cutter"]}
    middle = {}
    for name, row in rows.items():
        at = np.array(row["at"][0])
        middle[name] = (at @ [row["size"][0] / 2, row["size"][1] / 2, 0, 1])[[0, 2]]
    plan_ = plan(build("shirt"))
    assert [s["material"] for s in plan_["sheets"]] == ["yellow iron-on vinyl", "navy HTV"] or len(plan_["sheets"]) == 2
    assert len({s["color"] for s in plan_["sheets"]}) == 2
    assert middle["Sun"] == pytest.approx([0, 20], abs=0.01)
    assert all(piece["turned"] == 0 for s in plan_["sheets"] for piece in s["pieces"])


def test_the_page_says_where_the_second_color_goes(build):
    """Measured again from the triangles of the model, and not from what was read off it."""
    found = build("shirt")
    plan_ = plan(found)
    said = {s["material"]: s["places"] for s in cutter.shown(plan_)["sheets"]}
    assert said["yellow iron-on vinyl"] == []
    (where,) = said["navy HTV"]
    leaves, _ = instructions._leaves(found["glb_bytes"])
    box = {}
    for row in found["stats"]["_cutter"]:
        points = np.concatenate([np.asarray(m.vertices) for _, m in leaves[row["pieces"][0]]["meshes"]])
        box[row["name"]] = points.min(axis=0), points.max(axis=0)
    left, top = box["Words"][0][0] - box["Sun"][0][0], box["Sun"][1][2] - box["Words"][1][2]
    past, down = re.fullmatch(r"Place Words on Sun: ([\d.]+) mm past its left edge, ([\d.]+) mm from its top edge\.", where).groups()
    assert (-float(past), float(down)) == pytest.approx((left, top), abs=0.26)


def test_layers_are_never_turned(build):
    found = build("heart", """
@assembly
def heart():
    shape = make_face(Polyline((0, -60), (55, 5), (30, 40), (0, 20), (-30, 40), (-55, 5), (0, -60)))
    return [made(extrude(shape, 0.2), "cutter", "Heart", material="red iron-on vinyl"), made(Pos(0, 0, 0.2) * extrude(Circle(12), 0.2), "cutter", "Dot", material="white iron-on vinyl")]
""")
    assert next(r for r in found["stats"]["_cutter"] if r["name"] == "Heart")["size"] == pytest.approx([110, 100], abs=1e-3)
    said = [where for s in cutter.shown(plan(found))["sheets"] for where in s["places"]]
    assert said == ["Place Dot on Heart: 43 mm from its left edge, 28 mm from its top edge."]


def test_folds_are_where_the_net_folds(build):
    row = build("gift_box")["stats"]["_cutter"][0]
    assert row["size"] == pytest.approx([140, 140], abs=1e-3)
    ends = sorted(sorted([round(x), round(y)] for x, y in line) for line in row["scores"])
    assert ends == [[[40, 40], [40, 100]], [[40, 40], [100, 40]], [[40, 100], [100, 100]], [[100, 40], [100, 100]]]


@pytest.mark.parametrize("lines, count", [
    ("((-40, 0), (40, 0))", 1),
    ("((-40, 0), (40, 0)), ((0, -30), (0, 30))", 2),  # crossing
    ("((-60, 5), (60, 5)), ((-60, -5), (60, -5))", 2),  # past both ends
    ("((-40, -20), (40, 25))", 1),  # on a slant
    ("((-40, 0), (-10, 0)), ((10, 0), (40, 0))", 2),  # one line with a gap is two
    ("((-40, 30), (40, 30)), ((-40, 0), (40, 0))", 1),  # along the edge is no fold
])
def test_score_and_back(lines, count, build):
    found = build("net", one("net", "cardstock", f"net = score(extrude(Rectangle(80, 60), 0.3), {lines})"))
    assert len(found["stats"]["_cutter"][0]["scores"]) == count
    assert plan(found)["sheets"]


@pytest.mark.parametrize("cut, count", [
    ("score(card, *(((-75 + 7 * n, -50), (-75 + 7 * n, 50)) for n in range(1, 21)))", 20),
    ("score(card, *(((-75 + 7 * n, -50), (-75 + 7 * n, 50)) for n in range(1, 21))) - Pos(74.5, 40, 0.6) * Box(2.4, 2.4, 0.48)", None),
    ("score(card, *(((-75 + 7 * n, -50), (-75 + 7 * n, 50)) for n in range(1, 21))) - Pos(73, 40, 0.36) * extrude(letters('hi', 5), 1)", None),
    ("score(card, ((-10, -50), (-10, 50)), ((-9, -50), (-9, 50)))", 2),  # a spine
    ("score(card, *(((x, 0), (x + 3, 0)) for x in range(-40, 40, 4)))", 20),  # dashes stay dashes
    ("score(card, *(((x, 0), (x + 3, 0)) for x in range(-8, 8, 4)))", 4),
    ("score(card, ((-75, 0), (75, 0)), ((-60, -50), (60, 50)))", 2),
], ids=range(7))
def test_only_folds_are_folds_however_many(cut, count, build):
    found = build("card", one("card", "110 lb cardstock", f"card = extrude(Rectangle(150, 100), 0.6); card = {cut}"))
    if count is None:
        with pytest.raises(sheets.Refused, match="isn't a fold"):
            plan(found)
        return
    assert len(found["stats"]["_cutter"][0]["scores"]) == count and plan(found)["sheets"]


def test_shapes_that_all_but_touch(build):
    for gap in (0.0, 0.0007):
        found = build("one", one(f"extrude(Rectangle(20, 20), 0.2) + Pos({20 + gap}, {20 + gap}) * extrude(Rectangle(20, 20), 0.2)"))
        with pytest.raises(sheets.Refused, match="all but touch"):
            plan(found)


@pytest.mark.parametrize("body, lead, why", [
    ('Rectangle(80, 60, 0.3)', "", None),
    ("score(extrude(Rectangle(80, 60), 0.3))", "", "needs the lines"),
    ("score(extrude(Rectangle(80, 60), 0.3), ((100, 0), (120, 0)))", "", "none of that is on the piece"),
    ("score(extrude(Rectangle(80, 60), 0.3), (1, 2))", "", "a line is"),
    ("score(Box(80, 1, 60), ((0, 0), (10, 0)))", "", "flat piece lying"),
])
def test_score_says_what_is_wrong(body, lead, why):
    import nurb

    if why:
        with pytest.raises(ValueError, match=why):
            eval(body, vars(nurb))


@pytest.mark.parametrize("body, material, why", [
    ('extrude(Rectangle(60, 40), 0.3) - extrude(Text("O", 30), 1, both=True)', "cardstock", "nothing holds"),
    ('extrude(Rectangle(60, 40), 0.3) + Pos(80, 0) * extrude(Circle(9), 0.3)', "pink felt", "its own made"),
    ("extrude(Rectangle(60, 0.2), 0.2)", "vinyl", "thinner than"),
    ("Pos(0, 0, 0) * chamfer(Box(60, 40, 3).edges(), 1)", "craft foam", "square edges"),
    ("Box(60, 40, 1) - Pos(0, 0, 0.5) * Box(20, 20, 0.4)", "chipboard", "isn't a fold"),
    ("Box(600, 40, 0.2)", "vinyl", "room for"),
    ("Box(60, 40, 18)", "chipboard", "cuts up to"),
    ("Box(60, 40, 1)", "wibble", "doesn’t know what"),
    ("Box(60, 40, 1)", "sheet steel", "doesn’t cut"),
])
def test_what_gets_no_file(body, material, why, build):
    with pytest.raises(sheets.Refused, match=why):
        plan(build("one", one(body, material)))


def test_middles_stay_on_the_tape_in_vinyl(build):
    found = build("one", one('extrude(Rectangle(60, 40), 0.2) - extrude(Text("O", 30), 1, both=True)', "stencil vinyl"))
    assert "transfer tape" in " ".join(cutter.shown(plan(found))["sheets"][0]["notes"])


# ---- files broken on purpose ----


def _points(data, path, change, only=None):
    text = data.decode()
    row = re.search(rf'<path id="{path}"[^>]* d="([^"]+)"', text)
    subs = re.findall(r"M[^M]+", row[1])
    moved = "".join(re.sub(r"(-?[\d.]+) (-?[\d.]+)", lambda m: "{:.4f} {:.4f}".format(*change(float(m[1]), float(m[2]))), sub) if only is None or n == only else sub for n, sub in enumerate(subs))
    return (text[: row.start(1)] + moved + text[row.end(1) :]).encode()


def _row(data, path):
    return re.search(rf'<path id="{path}".*\n', data.decode())[0]


def _less(data, path, n):
    row = _row(data, path)
    subs = re.findall(r"M[^MZ]+Z?", re.search(r' d="([^"]+)"', row)[1])
    return data.decode().replace("".join(subs), "".join(s for k, s in enumerate(subs) if k != n)).encode()


BROKEN = {
    "read the wrong way round": lambda d: _points(d, "A", lambda x, y: (200 - x, y)),
    "a letter moved": lambda d: _points(d, "A", lambda x, y: (x + 0.2, y), 0),
    "a letter missing": lambda d: _less(d, "A", 0),
    "a hole missing": lambda d: _less(d, "A", 3),
    "stretched": lambda d: _points(d, "A", lambda x, y: (x * 1.002, y)),
    "a doubled line": lambda d: d.decode().replace('d="M', 'd="' + re.findall(r"M[^M]+", re.search(r' d="([^"]+)"', _row(d, "A"))[1])[0] + "M", 1).encode(),
    "a doubled piece": lambda d: d.decode().replace(_row(d, "A"), 2 * _row(d, "A")).encode(),
    "a missing piece": lambda d: d.decode().replace(_row(d, "B"), "").encode(),
    "an open line": lambda d: d.replace(b'Z"/>\n</svg>', b'"/>\n</svg>'),
    "mm for inches": lambda d: re.sub(rb'width="([\d.]+)in"', rb'width="\1mm"', d),
    "72 dots an inch": lambda d: re.sub(rb'viewBox="0 0 ([\d.]+) ([\d.]+)"', lambda m: b'viewBox="0 0 %.4f %.4f"' % (float(m[1]) * 0.75, float(m[2]) * 0.75), d),
    "over the edge": lambda d: _points(d, "A", lambda x, y: (x - 5, y)),
    "another color": lambda d: d.replace(b'fill="#', b'fill="#1', 1).replace(b"#1", b"#", 0),
    "only an outline": lambda d: d.replace(b'stroke="none"', b'stroke="#FF0000"', 1),
    "text in it": lambda d: d.replace(b"</svg>", b"<text>FLOUR</text></svg>"),
    "moved by a transform": lambda d: d.replace(b'<path id="A"', b'<path transform="scale(-1 1)" id="A"'),
    "nothing in it": lambda d: re.sub(rb"<path.*\n", b"", d),
    "cut short": lambda d: d[: len(d) // 2],
}


@pytest.mark.parametrize("how", BROKEN)
def test_a_file_that_is_not_the_design_is_refused(how, build):
    sheet = plan(build("canister"))["sheets"][0]
    cutter.proved(sheet["file"], sheet)
    broken = BROKEN[how](sheet["file"])
    assert broken != sheet["file"]
    with pytest.raises(sheets.Refused, match="no file yet"):
        cutter.proved(broken, sheet)


@pytest.mark.parametrize("how", ["moved", "gone", "solid"])
def test_a_fold_in_the_wrong_place_is_refused(how, build):
    sheet = plan(build("gift_box"))["sheets"][0]
    cutter.proved(sheet["file"], sheet)
    broken = {
        "moved": lambda d: _points(d, "A-score", lambda x, y: (x + 0.5, y)),
        "gone": lambda d: d.decode().replace(_row(d, "A-score"), "").encode(),
        "solid": lambda d: d.replace(b"#0000FF", b"#FF0000"),
    }[how](sheet["file"])
    with pytest.raises(sheets.Refused, match="no file yet"):
        cutter.proved(broken, sheet)


def test_a_hole_is_a_hole_by_either_rule(build):
    """Programs differ in how they fill a path, and Cricut doesn't say which way it does."""
    sheet = plan(build("canister"))["sheets"][0]
    row = _row(sheet["file"], "A")
    subs = re.findall(r"M[^M]+", re.search(r' d="([^"]+)"', row)[1])
    turned = [run for run in cutter.read(sheet["file"])["pieces"][0]]
    ways = [np.sign(outlines.area([list(p) for p in run])) for run in turned]
    assert len(subs) == len(turned) and set(ways) == {1.0, -1.0}
    same = outlines.turned_over([list(p) for p in turned[ways.index(-1.0)]], 0.0)
    back = "M" + "L".join(f"{-x * cutter.PX:.4f} {(sheet['size'][1] - y) * cutter.PX:.4f}" for x, y in same) + "Z"
    broken = sheet["file"].decode().replace(subs[ways.index(-1.0)], back).encode()
    with pytest.raises(sheets.Refused, match="filled in"):
        cutter.proved(broken, sheet)


@pytest.mark.parametrize("tool, body, material, why", [
    ("Cricut Joy", "Box(60, 40, 1.5)", "craft foam", "doesn’t list craft foam for the Joy"),
    ("Cricut Explore 3", "Box(60, 40, 2)", "chipboard", "only a Cricut Maker"),
    ("Cricut Maker 3", "Box(60, 40, 2) - Cylinder(5, 9)", "chipboard", "Knife Blade cuts"),
    ("Cricut Maker 3", "Box(60, 40, 2)", "chipboard", None),
    ("Cricut Maker", "Box(60, 40, 3)", "basswood", "cuts up to 2.4"),
    ("Cricut Explore Air 2", "Box(60, 40, 3)", "craft foam", "cuts up to 2"),
    ("Cricut Joy", "Box(200, 120, 0.2)", "vinyl", "room for"),
])
def test_what_each_machine_can_cut(tool, body, material, why, build):
    found, have = build("one", one(body, material)), {"tools": [{"name": tool}], "materials": []}
    if why is None:
        assert "Knife Blade" in " ".join(cutter.shown(plan(found, have))["sheets"][0]["notes"])
        return
    with pytest.raises(sheets.Refused, match=why):
        plan(found, have)


def test_a_piece_that_is_not_the_model_is_refused(build):
    found = build("canister")
    stats = json.loads(json.dumps(found["stats"]))
    stats["_cutter"][0]["bodies"][0]["outline"] = [[p[0] + 0.3, *p[1:]] for p in stats["_cutter"][0]["bodies"][0]["outline"]]
    with pytest.raises(sheets.Refused, match="in the design"):
        cutter.made(stats, found["findings"], found["glb_bytes"], NOTHING)


# ---- with everything else ----


def test_vinyl_on_plywood_leaves_the_cut_list_alone(build):
    found = build("sign", """
@assembly
def sign():
    board = made(Pos(0, 0, 9) * Box(300, 150, 18), "sheet", "Board", material="3/4 in plywood")
    words = made(Pos(0, 0, 18) * extrude(Text("HELLO", 50), 0.2), "cutter", "Words", material="black vinyl")
    return [board, words]
""")
    assert not [f for f in found["findings"] if "Words" in f["message"]]
    assert sheets.made(found["stats"], found["findings"], found["glb_bytes"], NOTHING)["sheets"]
    assert len(plan(found)["sheets"]) == 1
    steps = instructions.assembly_plan(found["glb_bytes"], "Sign", lambda n: n, bladed=plan(found))
    assert [g["title"] for g in steps[0]["groups"]] == ["Cut 1 panel", "Cut 1 piece on your cutting machine"]


def test_seven_alike_are_one_row(build):
    rows = build("flowers")["stats"]["_cutter"]
    assert [(r["letter"], len(r["pieces"])) for r in rows] == [("A", 7)]


def test_copies_turned_in_the_design_are_one_row(build):
    found = build("ring", """
@assembly
def ring():
    leaf = extrude(Pos(40, 0) * (Rectangle(40, 12) - Pos(12, 2) * Circle(2)), 1)
    return [made(Rot(0, 0, 37 * n) * leaf, "cutter", "Leaf", material="green felt") for n in range(6)]
""")
    (row,) = found["stats"]["_cutter"]
    assert len(row["pieces"]) == 6 and sorted(row["size"]) == pytest.approx([12, 40], abs=1e-3)
    assert sum(len(s["pieces"]) for s in plan(found)["sheets"]) == 6


def test_a_star_is_not_turned_for_nothing(build):
    found = build("one", one("extrude(Circle(30) + [Rot(0, 0, 30 * n) * Pos(35, 0) * Rectangle(30, 6) for n in range(12)], 0.2)"))
    assert found["stats"]["_cutter"][0]["size"] == pytest.approx([100, 100], abs=0.2)


def test_script_letters_are_joined(build):
    """Two letters that overlap would be cut one inside the other."""
    found = build("one", one('extrude(letters("Biscuit", 40, "Pacifico"), 0.2)'))
    row = found["stats"]["_cutter"][0]
    assert len(row["bodies"]) < 7 and plan(found)["sheets"]
    with pytest.raises(ValueError, match="something to write"):
        __import__("nurb").letters(" ", 10)


@pytest.mark.parametrize("said, unit", [("a box 4 x 3 in", "in"), ('6" wide', "in"), ("90 mm wide", "mm"), ("make it blue", "mm"), ("put it in 3 boxes", "mm"), ("make 2 in white and 5 in black", "mm"), ("about 8 in wide", "in"), ("4 x 3 x 3 in, please", "in")])
def test_sizes_come_in_the_units_they_write(said, unit):
    assert sheets.unit_of(inches.having(NOTHING, [said])) == unit
    assert sheets.unit_of(inches.having({**NOTHING, "units": "in"}, [said])) == ("in" if unit == "in" or "wide" not in said else "mm"), "their words here win over Settings"


def test_each_material_has_a_color_of_its_own(build):
    found = build("three", """
@assembly
def three():
    square = extrude(Rectangle(20, 20), 0.2)
    return [made(square, "cutter", "A", material="red vinyl"), made(add_color(Pos(30, 0) * square, "#12ab34"), "cutter", "B", material="Oracal 651"),
            made(Pos(60, 0) * square, "cutter", "C", material="matte red permanent vinyl")]
""")
    colors = {s["material"]: s["color"] for s in plan(found)["sheets"]}
    assert colors["red vinyl"] == "#C62F2F" and colors["Oracal 651"] == "#12AB34" and len(set(colors.values())) == 3


def test_looking_at_the_tools_never_asks(bench):
    from nurb import db, mcp_server, owned

    _, part, conn = bench
    project = conn.execute("SELECT project_id FROM parts WHERE id = ?", (part,)).fetchone()[0]
    count = lambda: conn.execute("SELECT count(*) FROM messages").fetchone()[0]  # noqa: E731
    before = count()
    said = mcp_server.ask_tools(conn, {"project_id": project, "they_said": "", "only_look": True}, "")
    assert "No tools are on their list" in str(said) and count() == before and not owned.read()["asked"]
    owned.add(tools=[{"name": "Cricut Joy"}])
    assert "Cricut Joy" in str(mcp_server.ask_tools(conn, {"project_id": project, "they_said": "", "only_look": True}, ""))


def test_the_guide_is_short():
    assert len((guide.TOPICS / "cutting-machine.md").read_text(encoding="utf-8")) < 4000


@pytest.fixture
def bench(tmp_path, monkeypatch):
    import threading

    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import db, serve

    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    project = db.create_project(conn, "Kitchen")
    db.create_part(conn, project, "canister", "from nurb import *\n" + DESIGNS["canister"])
    part = db.parts_of(conn, project)[0]["id"]
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if "/api/" in getattr(r, "path", "")]))
    yield (lambda tail, **sent: client.post(f"/api/parts/{part}/{tail}", json={"values": {}, **sent})), part, conn
    conn.close()


def test_the_page_gets_the_mat_and_the_file(bench):
    from nurb import db, mcp_server

    ask, part, conn = bench
    shown = ask("cutter").json()["plan"]
    assert shown["machine"]["guess"] and shown["sheets"][0]["mat"] == [304.8, 304.8]
    got = ask("cutter/file", sheet=1)
    assert got.status_code == 200 and got.headers["content-type"].startswith("image/svg+xml")
    assert 'filename="Canister, white permanent vinyl.svg"' in got.headers["content-disposition"]
    import shapely

    x0, y0, x1, y1 = shapely.unary_union(list(seen(got.content)[1].values())).bounds
    wide, tall = (float(v) for v in shown["sheets"][0]["selected"].removesuffix(" mm").split(" × "))
    assert (x1 - x0, y1 - y0) == pytest.approx((wide, tall), abs=0.03)
    assert ask("cutter/file", sheet=9).status_code == 409 and ask("cutter/file").status_code == 400
    # Somebody who writes in inches reads inches.
    db.add_message(conn, conn.execute("SELECT project_id FROM parts WHERE id = ?", (part,)).fetchone()[0], "user", "Make the canister 5 in wide", None)
    assert ask("cutter").json()["plan"]["unit"] == "in"
    # A smaller mat moves the pieces onto it, and stays on their list.
    assert ask("sheets/size", kind="mat", size="4.5 x 6.5 in").json()["saved"]
    now = ask("cutter").json()["plan"]
    assert not now["machine"]["guess"] and now["sheets"][0]["mat"] == [114.3, 165.1]
    # Nobody said it's a Cricut, and its program would turn iron-on over by itself.
    assert now["machine"]["name"] == "Cutting machine" and not now["sheets"][0]["cricut"]
    told = mcp_server._cutter(conn, db.latest_run(conn, part)["id"])
    assert told["files"] == len(now["sheets"]) and "no cutting machine" not in told["note"]


def test_pieces_never_touch_the_mat_s_edge():
    for mat in ((304.8, 304.8), (304.8, 609.6), (114.3, 165.1)):
        have = {"tools": [{"name": "Cricut", "takes": f"{mat[0]} x {mat[1]} mm"}], "materials": [{"name": "vinyl", "sheet": "8.5 x 11 in"}]}
        margin = cutter._margin({"mat": mat})
        _, _, (stock,) = cutter.stocks_of([{"material": "vinyl", "thick": 0.2}], have)
        for room, across, lies in zip(stock["room"], mat, stock["lies"]):
            assert room + 2 * margin <= across + 1e-6 and room + margin + cutter.EDGE <= max(lies, across) + 1e-6


def test_a_printed_stencil_is_pointed_at_their_cutting_machine(tmp_path, monkeypatch):
    from nurb import mcp_server, owned

    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    assert mcp_server._cut_instead({"name": "crate_stencil"}, {}) is None
    owned.add(tools=[{"name": "Cricut Joy Xtra"}])
    assert "Cricut Joy Xtra" in mcp_server._cut_instead({"name": "crate_stencil"}, {})["note"]
    assert mcp_server._cut_instead({"name": "crate_stencil"}, {"stats": {"making": {"printed": 0}}}) is None
    assert mcp_server._cut_instead({"name": "cable_clip"}, {}) is None


def test_a_build_never_reads_the_materials_table(build, monkeypatch):
    """That file belongs to the serve: what a part's code can reach says only what a piece is."""
    monkeypatch.setattr(cutter, "known", lambda: pytest.fail("a build asked for cutters.json"))
    for n, source in enumerate((DESIGNS["shirt"], DESIGNS["flowers"], DESIGNS["gift_box"])):
        assert build(re.search(r"def (\w+)", source)[1], source)["stats"]["_cutter"]


NET = "score(extrude(Rectangle(120, 60), 0.3), ((-30, -30), (-30, 30)), ((30, -30), (30, 30)))"


@pytest.mark.parametrize("name, body, film", [
    ("glued_nets", f"nets = [made(Pos(0, 70 * n) * {NET}, 'cutter', f'Box {{n}}', material='65 lb cardstock') for n in range(2)]\n    for net in nets:\n        glued(net)\n    return nets", False),
    ("sleeves", f"return [made(Pos(0, 70 * n) * {NET}, 'cutter', f'Sleeve {{n}}', material='65 lb cardstock') for n in range(2)]", False),
    # Drawn as they stand in the finished box, so nurb knows where each goes.
    ("panels", "floor = made(Box(60, 60, 2), 'cutter', 'Floor', material='2 mm chipboard')\n    walls = [made(Pos(29 * x, 0, 21) * Box(2, 60, 40), 'cutter', f'Wall {x}', material='2 mm chipboard') for x in (-1, 1)]\n    glued(floor, *walls)\n    return [floor, *walls]", True),
])
def test_what_is_folded_by_hand_has_steps_and_no_film(build, name, body, film):
    """It showed flat sheets that lie on each other."""
    found = build(name, f"\n@assembly\ndef {name}():\n    {body}\n")
    steps = instructions.assembly_plan(found["glb_bytes"], "Box", str, bladed=plan(found))
    assert ("whole" in steps[-1]) is film and making.by_hand(found["stats"]) is not film and len(steps) > 2
