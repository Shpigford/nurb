"""What comes off somebody's router is the design: each file, read by libraries that did not write it, cut with a
round bit in code and put together again. Anything that differs, on purpose here, gives no file."""

import json
import re

import numpy as np
import pytest

from nurb import cnc, engine_run, guide, instructions, laser, outlines, owned, sheets
from test_laser import _again, _numbers, _without, seen
from test_making import forget

NOTHING = {"tools": [], "materials": []}
DESIGNS = {
    # Tabs through slots, a rail through both legs: every joint has inside corners.
    "stool": """
@assembly
def stool(width=360.0, depth=240.0, height=260.0, ply=18.0):
    top = Pos(0, 0, height - ply / 2) * Box(width, depth, ply)
    legs = [Pos(x, 0, height / 2) * Box(ply, depth - 40, height) for x in (50 - width / 2, width / 2 - 50)]
    rail = Pos(0, 0, height / 2) * Box(width - 60, ply, 80)
    for n in range(2):
        top, legs[n] = interlock(top, legs[n], 5)
        legs[n], rail = interlock(legs[n], rail, 3)
    return [made(top, "cnc", "Top", material="3/4 in plywood"), *(made(leg, "cnc", "Leg", material="3/4 in plywood") for leg in legs), made(rail, "cnc", "Rail", material="3/4 in plywood")]
""",
    "drawer": """
@assembly
def drawer(width=300.0, depth=260.0, height=90.0, sheet=12.0, deep=5.0):
    w, d, h, t = width, depth, height, sheet
    front, back = (Pos(0, y, h / 2) * Box(w, t, h) for y in (t / 2 - d / 2, d / 2 - t / 2))
    left, right = (Pos(x, 0, h / 2) * Box(t, d, h) for x in (t / 2 - w / 2, w / 2 - t / 2))
    front, left = interlock(front, left)
    front, right = interlock(front, right)
    back, left = interlock(back, left)
    back, right = interlock(back, right)
    bottom = Pos(0, 0, 18) * Box(w - 2 * t + 2 * deep, d - 2 * t + 2 * deep, 6.5)
    sides = [side - bottom for side in (front, back, left, right)]
    return [*(made(Rot(0, 0, 30) * s, "cnc", n, material="1/2 in plywood") for s, n in zip(sides, ("Front", "Back", "Left", "Right"))), made(Rot(0, 0, 30) * bottom, "cnc", "Bottom", material="1/4 in plywood")]
""",
    # A pocket to the edge, one round a hole, holes the bit fits and holes it doesn't, and a round outline.
    "holder": """
@assembly
def holder():
    plate = extrude(RectangleRounded(320, 140, 20), 18) - Pos(0, 0, 0) * Cylinder(20, 60) - Pos(-120, 0) * Cylinder(2.2, 60) - Pos(120, 0) * Cylinder(2.2, 60)
    plate -= extrude(Pos(0, 0, 18) * Circle(30), -8) + Pos(70, 60, 14) * Box(40, 40, 8)
    plate -= extrude(Pos(-70, -20) * SlotOverall(50, 12), 40, both=True)
    block = Pos(70, 55, 28) * Box(40, 30, 36)
    return [made(plate, "cnc", "Plate", material="18 mm MDF"), block]
""",
    "sign": """
@part
def sign():
    plate = extrude(RectangleRounded(420, 140, 15), 12) - extrude(Text("HELLO", 100, font_style=FontStyle.BOLD), 12) - Pos(-195, 55) * Cylinder(4, 40) - Pos(195, 55) * Cylinder(4, 40)
    for body in plate.solids()[1:]:
        plate -= body
    plate += Pos(142, 0, 6) * Box(12, 110, 12)
    return made(plate, "cnc", "Sign", material="1/2 in MDF")
""",
}
# The widest bit each can be cut with.
MOST = {"sign": 3.175, "drawer": 6.0}
_built = {}


@pytest.fixture
def build(tmp_path_factory):
    def of(name, source=None):
        if name not in _built or source:
            root = tmp_path_factory.mktemp("cnc")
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


def one(body, material="18 mm plywood"):
    return f'\n@part\ndef one():\n    return made({body}, "cnc", "Piece", material="{material}")\n'


def router(bit=6.35, room=None, takes=None):
    return {"tools": [{"name": "CNC machine", "bit": f"{bit} mm", **({"room": f"{room} mm"} if room else {}), **({"takes": takes} if takes else {})}], "materials": []}


def plan(found, have=NOTHING):
    return cnc.made(found["stats"], found["findings"], found["glb_bytes"], have)


def marks_of(data):
    """(the page's size, [(kind, shapely shape), ...]) through svgelements, in the file's order."""
    size, marks = seen(data)
    ids = re.findall(rb'<path id="([^"]+)"', data)
    kinds = ["outside" if i.endswith(b"outline") else {b"hole": "inside", b"pocket": "pocket", b"drill": "drill"}[i.split(b"-")[1]] for i in ids]
    assert len(ids) == len(marks)
    return size, [(kind, shape) for kind, (_, shape) in zip(kinds, marks)]


def cut(sheet, bit):
    """[(piece, what is left all the way through, [(what is left of a pocket's floor area, how deep)])], from the
    file alone: a round bit goes round the outside of the outlines and inside the holes and pockets."""
    import shapely

    size, marks = marks_of(sheet["file"])
    assert size == pytest.approx(sheet["size"], abs=0.01)
    of = lambda kind: [p for k, p in marks if k == kind]  # noqa: E731
    opened = lambda p: p.buffer(-bit / 2, quad_segs=48).buffer(bit / 2, quad_segs=48)  # noqa: E731
    out = []
    for piece in sheet["pieces"]:
        around = shapely.Polygon(outlines.corners(laser.placed(piece["row"]["outline"], piece["turned"], piece["x"], piece["y"]), 0.01))
        line = max(of("outside"), key=lambda p: p.intersection(around).area)
        left = line.buffer(bit / 2, quad_segs=48).buffer(-bit / 2, quad_segs=48)
        for hole in of("inside"):
            left = left.difference(opened(hole))
        for hole in of("drill"):
            left = left.difference(hole)
        out.append((piece, left, [opened(p).intersection(left) for p in of("pocket") if p.intersects(left.buffer(-0.5))]))
    return out


def solid_of(area, thick):
    import manifold3d

    solid = manifold3d.Manifold()
    for part in getattr(area, "geoms", [area]):
        if part.geom_type == "Polygon" and part.area > 1e-6:
            rings = [np.array(part.exterior.coords)[:-1], *(np.array(r.coords)[:-1] for r in part.interiors)]
            solid = solid + manifold3d.Manifold.extrude(manifold3d.CrossSection(rings, manifold3d.FillRule.EvenOdd), thick)
    return solid


def together(plan_, bit):
    """[(name, solid)]: the cut pieces stood where the design has them, each made of what the bit left."""
    out, used = [], {}
    for sheet in plan_["sheets"]:
        for piece, left, pockets in cut(sheet, bit):
            row = piece["row"]
            n = used[row["letter"]] = used.get(row["letter"], -1) + 1
            solid = solid_of(left, row["thick"])
            for pocket in pockets:
                solid = solid - solid_of(pocket, 50).translate((0, 0, row["thick"] - row["engraved"][0]["deep"]))
            solid = solid.translate((-piece["x"], -piece["y"], 0)).rotate((0, 0, -piece["turned"]))
            out.append((row["name"], solid.transform(np.array(row["at"][n])[:3])))
    return out


def clash(solids):
    return sum((a ^ b).volume() for n, (_, a) in enumerate(solids) for _, b in solids[:n])


@pytest.mark.parametrize("name", DESIGNS)
@pytest.mark.parametrize("bit", [3.175, 6.0, 6.35])
def test_what_the_bit_leaves_is_the_design(name, bit, build):
    """Read by svgelements and cut by shapely: every piece at its size with every hole and pocket, but for the round
    corners a bit leaves and the cleared ones, and nothing is taken out of a neighbor or the edge of the sheet."""
    import shapely

    bit = min(bit, MOST.get(name, bit))
    plan_ = plan(build(name), router(bit))
    assert sum(len(s["pieces"]) for s in plan_["sheets"]) == sum(len(r["pieces"]) for r in plan_["rows"])
    for sheet in plan_["sheets"]:
        pieces = cut(sheet, bit)
        for piece, left, pockets in pieces:
            row, half = piece["row"], piece["row"]["room"] / 2
            lie = lambda loop: shapely.Polygon(outlines.corners(laser.placed(loop, piece["turned"], piece["x"], piece["y"]), 0.002))  # noqa: B023
            holes = [*row["openings"], *(outlines.ring(r) for r in row["rounds"])]
            drawn = lie(row["outline"]).difference(shapely.unary_union([lie(h) for h in holes]))
            assert left.geom_type == "Polygon" and len(left.interiors) == len(holes)
            spots = shapely.unary_union([shapely.Point(laser.placed([list(c["at"])], piece["turned"], piece["x"], piece["y"])[0]).buffer(1.1 * bit) for c in row["cleared"]])
            missing = drawn.difference(left.buffer(1.5 * half + 0.03))
            assert missing.difference(spots).area < 1e-3, "it cut something away that the design has"
            assert missing.area <= len(row["cleared"]) * 0.35 * bit * bit
            sharp = shapely.unary_union([shapely.Point(laser.placed([list(c["at"])], piece["turned"], piece["x"], piece["y"])[0]).buffer(2.2 * bit)
                                         for loop, inside in [(row["outline"], False), *((h, True) for h in holes)] for c in cnc.corners_of(loop, inside, bit)])
            assert left.difference(drawn.buffer(0.03)).difference(sharp).area < 1e-3, "it left something the design doesn't have"
            assert shapely.box(0, 0, *sheet["size"]).buffer(-bit).contains(left)
            assert len(pockets) == len(row["engraved"])
        for n, (_, a, _) in enumerate(pieces):
            for _, b, _ in pieces[:n]:
                assert a.distance(b) >= 2 * bit + 4.5, "the strip between two cuts would break loose"


@pytest.mark.parametrize("name", ["stool", "drawer"])
@pytest.mark.parametrize("bit", [3.175, 6.35])
def test_joints_go_together(name, bit, build):
    """The pieces cut with the bit they were made for, pushed together where the design has them: nothing is in the
    same place. Without the cleared corners it is, and with a wider bit it is."""
    bit = min(bit, MOST.get(name, bit))
    plan_ = plan(build(name), router(bit, room=0.2))
    solids = together(plan_, bit)
    assert clash(solids) < 0.05
    drawn = sum((abs(outlines.area(r["outline"])) - sum(abs(outlines.area(h)) for h in laser.cuts(r)[1])) * r["thick"] * len(r["pieces"]) for r in plan_["rows"])
    left = sum(s.volume() for _, s in solids) + sum(abs(outlines.area(loop)) * e["deep"] * len(r["pieces"]) for r in plan_["rows"] for e in r["engraved"] for loop in e["loops"][:1])
    assert left == pytest.approx(drawn, rel=0.02)
    assert clash(together(plan_, 2.5 * bit)) > 20


FACING = """
@assembly
def facing(pocket={pocket}, beside={beside}):
    # Lopsided every way, so that one turned over or mirrored can't pass for the other.
    plate = Box(120, 80, 12) - Pos(45, 30) * Box(40, 30, 40) - Pos(-40, -20) * Cylinder(8, 40)
    if pocket:
        plate -= Pos(-35, 22, 6) * Box(30, 16, 10)
    out = []
    for n, way in enumerate([(0, 0, 0), (180, 0, 0), (90, 0, 0), (-90, 0, 0), (0, 90, 0), (0, -90, 0)]):
        at = Pos(200 * n, 0, 0) * Rot(*way)
        out.append(made(at * plate, "cnc", f"Plate {{n}}", material="1/2 in plywood"))
        if beside:
            out.append(at * Pos(0, 0, -26) * Box(100, 60, 40))
    return out
"""


@pytest.mark.parametrize("pocket", [False, True])
@pytest.mark.parametrize("beside", [False, True])
def test_no_piece_is_cut_backward_whichever_way_it_faces(pocket, beside, build):
    """Cut from the file, with what is up in the machine up, and stood where the design has it: the same solid. That
    goes for a piece with nothing under it, and for one on the back of something."""
    found = build("facing", FACING.format(pocket=pocket, beside=beside))
    plan_ = plan(found, router(3.175))
    model = {tuple(np.round(box.mean(axis=0) / 200).astype(int))[0]: solid for solid, box, _ in cnc._things(found["glb_bytes"]).values() if solid.volume() < 1.2e5}
    solids = together(plan_, 3.175)
    assert len(solids) == len(model) == 6
    for name, solid in solids:
        want = model[int(name.split()[1])]
        # Only what a round bit leaves in square corners differs.
        assert (solid - want).volume() + (want - solid).volume() < 12 * 5 * 0.215 * 1.6**2 + 0.002 * want.volume()


def test_square_corners_would_clash(build, monkeypatch):
    found = build("stool")
    monkeypatch.setattr(cnc, "cleared", lambda loop, corners, bit, inside: loop)
    monkeypatch.setattr(cnc, "_made", {})
    with pytest.raises(sheets.Refused, match="corner"):
        plan(found, router(6.35, room=0.21))


def test_only_corners_something_fits_into_are_cleared(build):
    rows = {r["name"]: r for r in plan(build("stool"))["rows"]}
    assert (len(rows["Top"]["cleared"]), len(rows["Leg"]["cleared"])) == (16, 8)
    alone = plan(build("one", one("Box(120, 120, 18) - Box(40, 40, 40)")))
    assert not alone["rows"][0]["cleared"] and not alone["joined"] and alone["rows"][0]["room"] == 0
    assert "come out round" in " ".join(cnc.shown(alone)["sheets"][0]["notes"])
    # A round peg doesn't reach into a square hole's corners, so they stay as they are.
    peg = plan(build("peg", '\n@assembly\ndef peg():\n    return [made(Box(120, 120, 18) - Box(40, 40, 40), "cnc", "Plate", material="18 mm MDF"), Cylinder(20, 60)]\n'))
    assert not peg["rows"][0]["cleared"]


@pytest.mark.parametrize("room", [0.1, 0.25, 0.9])
def test_square_corners_beside_a_joint_keep_their_file(room, build):
    """Room in the joints moves every edge, and an inside corner that nothing fits into stays sharp on the way."""
    lap = build("lap", """
@assembly
def lap(ply=18.0):
    a, b = interlock(Pos(0, 0, 100) * Box(300, ply, 200), Pos(0, 0, 100) * Box(ply, 300, 200), 2)
    a -= Pos(-120, 0, 190) * Box(80, 40, 60) + Pos(90, 0, 60) * Box(50, 40, 50)
    return [made(a, "cnc", "Long", material="3/4 in plywood"), made(b, "cnc", "Cross", material="3/4 in plywood")]
""")
    plan_ = plan(lap, router(6.35, room=room))
    assert [len(r["cleared"]) for r in plan_["rows"]] == [2, 2]
    assert clash(together(plan_, 6.35)) < 0.05


def test_the_line_is_the_finished_edge_and_never_moved_for_the_bit(build):
    """The program moves its toolpath by half the bit. A file that had done it too would be off by a whole bit."""
    found = build("one", one("Box(200, 100, 18) - Cylinder(20, 60)"))
    for bit in (3.175, 12.7):
        _, marks = marks_of(plan(found, router(bit))["sheets"][0]["file"])
        assert [kind for kind, _ in marks] == ["inside", "outside"]
        (_, hole), (_, outline) = marks
        x0, y0, x1, y1 = outline.bounds
        assert sorted((x1 - x0, y1 - y0)) == pytest.approx([100, 200], abs=1e-3)
        assert hole.bounds[2] - hole.bounds[0] == pytest.approx(40, abs=0.01)


# ---- files broken on purpose ----

BROKEN = {
    "a slot moved": lambda d: _numbers(d, "A-hole-1", lambda x, y: (x + 0.4, y)),
    "a slot too tight": lambda d: _numbers(d, "A-hole-1", lambda x, y: (x * 0.999, y)),
    "a piece mirrored": lambda d: _numbers(d, "B-outline", lambda x, y: (x, 2834.6457 - y)),
    "a piece stretched": lambda d: _numbers(d, "A-outline", lambda x, y: (x * 1.0006, y)),
    "a missing piece": lambda d: _without(d, "B-outline"),
    "a missing slot": lambda d: _without(d, "A-hole-1"),
    "a doubled line": lambda d: _again(d, "B-outline"),
    "the outlines first": lambda d: re.sub(rb'(<g id="Holes">.*?</g>\n)(<g id="Outlines">.*?</g>\n)', rb"\2\1", d, flags=re.S),
    "a filled outline": lambda d: d.replace(b'<path id="B-outline" fill="none"', b'<path id="B-outline" fill="#000000"'),
    "a line that doesn't close": lambda d: d.replace(b'Z"/>\n</g>', b'"/>\n</g>', 1),
    "inches for mm": lambda d: d.replace(b'width="750mm"', b'width="750in"'),
    "another scale": lambda d: d.replace(b'viewBox="0 0 2834.6457 2834.6457"', b'viewBox="0 0 2125.9843 2125.9843"'),
    "a group nobody knows": lambda d: d.replace(b'"Holes"', b'"Guides"'),
    "words in it": lambda d: d.replace(b"</svg>", b"<text>A</text></svg>"),
    "moved by its group": lambda d: d.replace(b'<path id="A-outline"', b'<path transform="scale(2)" id="A-outline"'),
    "a piece on another": lambda d: _numbers(d, "B-outline", lambda x, y: (x - 60, y - 60)),
    "nothing in it": lambda d: re.sub(rb"<path.*\n", b"", d),
    "not a file": lambda d: d[: len(d) // 2],
}


@pytest.mark.parametrize("how", BROKEN)
def test_a_file_that_is_not_the_design_is_refused(how, build):
    sheet = plan(build("stool"))["sheets"][0]
    broken = BROKEN[how](sheet["file"])
    assert broken != sheet["file"]
    cnc.proved(sheet["file"], sheet)
    with pytest.raises(sheets.Refused, match="no file yet"):
        cnc.proved(broken, sheet)


@pytest.mark.parametrize("by", [3.175, -3.175, 0.3])
def test_a_file_already_moved_for_the_bit_is_refused(by, build):
    sheet = plan(build("stool"))["sheets"][0]
    moved = [(kind, name, [laser._along(json.dumps(loop), by) for loop in loops]) for kind, name, loops in cnc.lines(sheet)]
    with pytest.raises(sheets.Refused, match="no file yet"):
        cnc.proved(cnc.write(sheet["size"], moved), sheet)


def test_a_pocket_out_of_place_is_refused(build):
    plan_ = plan(build("holder"))
    sheet = plan_["sheets"][0]
    for change in (lambda x, y: (x + 1, y), lambda x, y: (x * 1.002, y)):
        for n in range(1, 3):
            with pytest.raises(sheets.Refused, match="pocket"):
                cnc.proved(_numbers(sheet["file"], f"A-pocket-{n}", change), sheet)


def test_a_build_that_misreads_its_model_is_refused(build):
    found = build("holder")
    stats = json.loads(json.dumps(found["stats"]))
    for c in stats["_cnc"][0]["engraved"][0]["loops"][0]:
        c[0] += 1
        if len(c) > 2:
            c[2] += 1
    with pytest.raises(sheets.Refused, match="pocket|corner"):
        plan({**found, "stats": stats})
    stats = json.loads(json.dumps(found["stats"]))
    stats["_cnc"][0]["rounds"][0][0] += 0.3
    with pytest.raises(sheets.Refused, match="size it is in the design"):
        plan({**found, "stats": stats})


# ---- what a router can cut ----


@pytest.mark.parametrize("body, why", [
    ("Box(120, 120, 18) - Box(5, 40, 40)", "narrower bit"),
    ("Box(120, 120, 18) - Pos(0, 60) * Box(5, 40, 40)", "narrower bit"),
    ("Box(120, 120, 18) - Pos(0, 0, 9) * Box(5, 40, 10)", "narrower bit"),
    ("chamfer(Box(120, 120, 18).edges().group_by(Axis.Z)[-1], 1)", "square edges"),
    ("Box(120, 120, 18) - Pos(0, 0, 9) * Box(20, 20, 10) - Pos(0, 0, -9) * Box(20, 20, 6)", "both faces"),
    ("Box(120, 120, 18) - Pos(-30, 0, 9) * Box(20, 20, 10) - Pos(30, 0, 9) * Box(20, 20, 6)", "different depths"),
    ("Box(120, 120, 18) - Pos(0, 0, 9) * Box(20, 20, 35)", "under it"),
    ("Box(120, 120, 18) - Rot(90, 0, 0) * Cylinder(4, 200)", "square edges|partway|one thickness"),
    ("extrude(Rectangle(120, 80) - Circle(30) + Circle(15), 18)", "separate pieces"),
    ("Box(120, 120, 18) - Pos(52, 0) * Box(14.5, 40, 40)", "breaks"),
    ("Box(900, 900, 18)", "there is room for"),
])
def test_a_piece_a_router_cannot_make_is_refused(body, why, build):
    with pytest.raises(sheets.Refused, match=why):
        plan(build("one", one(body)))


def test_holes_narrower_than_the_bit_have_a_color_of_their_own(build):
    found = build("holder")
    wide = cnc.shown(plan(found))["sheets"][0]
    assert wide["kinds"] == ["pocket", "drill", "inside", "outside"] and wide["deep"] == "8 mm"
    assert "too narrow for your bit" in " ".join(wide["notes"])
    assert cnc.shown(plan(found, router(3.0)))["sheets"][0]["kinds"] == ["pocket", "inside", "outside"]


def test_a_pocket_at_the_edge_runs_out_past_it(build):
    """A pocket that stopped at the edge would keep two round corners there."""
    import shapely

    plan_ = plan(build("holder"))
    for piece, left, pockets in cut(plan_["sheets"][0], 6.35):
        lie = lambda loop: shapely.Polygon(outlines.corners(laser.placed(loop, piece["turned"], piece["x"], piece["y"]), 0.01))  # noqa: B023
        drawn = shapely.unary_union([lie(e["loops"][0]) for e in piece["row"]["engraved"]]).intersection(left)
        missing = drawn.difference(shapely.unary_union(pockets).buffer(0.03))
        assert missing.area < 1e-3
    assert len(plan_["rows"][0]["cleared"]) == 2


def test_the_agent_and_the_steps_hear_of_it(build):
    found = build("stool")
    named = lambda name: name  # noqa: E731
    first = instructions.assembly_plan(found["glb_bytes"], "Stool", named, routed=plan(found))[0]
    assert first["groups"][0]["title"] == "Cut 4 pieces on your CNC router" and "Make has the file" in first["groups"][0]["text"]
    none = instructions.assembly_plan(found["glb_bytes"], "Stool", named, routed=False)
    assert "no CNC file" in none[0]["groups"][0]["text"] and " mm" not in " ".join(words for step in none for *_, words in step["pictures"])


def test_a_round_piece_measures_the_same_both_ways(build):
    found = build("one", one("Cylinder(76.2, 12.7)", "1/2 in plywood"))
    assert cnc.shown(plan(found))["sheets"][0]["selected"] == "6 × 6 in"


SHELF = """
@assembly
def one(ply=18.0, deep=6.0):
    sides = [Pos(x, 0, 200) * Box(ply, 200, 400) for x in (-150, 150)]
    board = Pos(0, 0, 200) * Box(300 - ply + 2 * deep, 200, ply)
    return [*(made(s - board, "cnc", "Side", material="3/4 in plywood") for s in sides), made(board, "cnc", "Shelf", material="3/4 in plywood")]
"""


def test_a_shelf_in_a_full_dado_gets_its_room(build):
    """Nothing in it has a corner to clear, and it still has to go in."""
    found = build("one", SHELF)
    shown = cnc.shown(plan(found, router(6.35, room=0.3)))
    assert shown["joined"]
    side = next(r for r in plan(found, router(6.35, room=0.3))["rows"] if r["name"] == "Side")
    xs = [p[0] for p in outlines.corners(side["lines"]["pocket"][0][0])]
    assert max(xs) - min(xs) == pytest.approx(18.3, abs=1e-3)
    peg = build("peg", '\n@assembly\ndef peg():\n    return [made(Box(120, 120, 18) - Cylinder(10, 60), "cnc", "Plate", material="18 mm MDF"), Cylinder(10, 60)]\n')
    assert plan(peg)["joined"]
    screw = build("bolt", '\n@assembly\ndef bolt():\n    return [made(Box(120, 120, 18) - Cylinder(5, 60), "cnc", "Plate", material="18 mm MDF"), made(Cylinder(5, 60), "bought", "M10 bolt")]\n')
    assert not plan({**screw, "findings": []})["joined"]


@pytest.mark.parametrize("body", [
    "extrude(RectangleRounded(300, 200, 10), 18) - Pos(0, 95, 18) * Box(300, 20, 12)",
    "extrude(make_face(Polyline((0, 0), (300, 0), (240, 200), (60, 200), (0, 0))), 18) - Pos(150, 100, 18) * Box(400, 20, 12)",
    "extrude(Circle(120), 18) - Pos(0, 0, 18) * Box(400, 20, 12)",
    "extrude(RectangleRounded(300, 200, 30), 18) - Pos(150, 100, 18) * Box(100, 100, 12)",
    "Box(300, 200, 18) - Pos(0, 100, 9) * Rot(0, 0, 25) * Box(60, 60, 12)",
    "Box(300, 200, 18) + Pos(0, 110) * Box(20, 20, 18) - Pos(0, 80, 9) * Box(100, 40, 12)",
    "Box(300, 200, 18) + Pos(0, 110) * Box(40, 20, 18) - Pos(0, 80, 9) * Box(200, 40, 12)",
])
@pytest.mark.parametrize("bit", [3.175, 6.35])
def test_pockets_that_meet_the_edge_any_way_get_a_file(body, bit, build):
    import shapely

    plan_ = plan(build("one", one(body)), router(bit))
    for piece, left, pockets in cut(plan_["sheets"][0], bit):
        lie = lambda loop: shapely.Polygon(outlines.corners(laser.placed(loop, piece["turned"], piece["x"], piece["y"]), 0.01))  # noqa: B023
        want = lie(piece["row"]["engraved"][0]["loops"][0])
        assert want.intersection(left).difference(pockets[0].buffer(0.03)).area < 6 * 0.22 * (bit / 2) ** 2
        piece_is = lie(piece["row"]["outline"]).buffer(-0.02)
        assert pockets[0].intersection(piece_is).difference(want.buffer(0.03)).area < 1e-3


@pytest.mark.parametrize("body", [
    "Box(300, 200, 18) - Pos(0, 79.5, 9) * Box(100, 40, 12)",
    "Box(300, 200, 18) - Pos(-30.2, 0, 9) * Box(60, 60, 12) - Pos(30.2, 0, 9) * Box(60, 60, 12)",
    "Box(300, 200, 18) - Pos(0, 0, 9) * Box(60, 60, 12) - Pos(45.3, 0) * Cylinder(15, 60)",
])
def test_a_wall_too_thin_to_stand_beside_a_pocket_is_refused(body, build):
    with pytest.raises(sheets.Refused, match="breaks off"):
        plan(build("one", one(body)))


def test_a_corner_no_bit_can_clear_says_what_helps(build):
    """A circle through a sharp corner doesn't clear it, however narrow the bit."""
    found = build("star", """
@assembly
def star():
    tip = make_face(Polyline((0, 0), (90, 0), (45, 45 * 3 ** 0.5), (0, 0)))
    return [made(Pos(45, 26) * Box(200, 160, 18) - extrude(tip, 60, both=True), "cnc", "Plate", material="18 mm MDF"), made(Pos(0, 0, -9) * extrude(tip, 18), "cnc", "Insert", material="18 mm oak")]
""")
    for bit in (3.175, 6.35):
        with pytest.raises(sheets.Refused, match="Round off that corner"):
            plan(found, router(bit))


def test_many_holes_do_not_take_long(build):
    import time

    found = build("one", one("Box(700, 700, 6) - [Pos(30 * i, 30 * j) * Cylinder(5, 20) for i in range(-10, 10) for j in range(-10, 10)]", "6 mm plywood"))
    start = time.monotonic()
    assert len(plan(found, router(6.35))["rows"][0]["rounds"]) == 400
    assert time.monotonic() - start < 30  # 4 s on a Mac, and CI is slow


def test_the_page_says_when_a_square_pocket_comes_out_round(build):
    notes = lambda body: " ".join(cnc.shown(plan(build("one", one(body))))["sheets"][0]["notes"])  # noqa: E731
    assert "come out round" in notes("Box(120, 120, 18) - Pos(0, 0, 9) * Box(40, 40, 10)")
    assert "come out round" not in notes("Box(120, 120, 18) - Pos(0, 0, 9) * Cylinder(20, 10)")
    assert "come out round" not in notes("Box(120, 120, 18) - Pos(0, 0, 9) * Box(40, 200, 10)")


def test_a_bad_router_piece_does_not_hold_up_the_saw(build):
    found = build("mixed", '\n@assembly\ndef mixed():\n    return [made(Box(300, 200, 18), "sheet", "Board", material="3/4 in plywood"), made(Pos(0, 400, 0) * Sphere(20), "cnc", "Ball", material="18 mm MDF"), made(Pos(0, 800, 0) * Box(60, 60, 3), "laser", "Tag", material="3 mm birch plywood")]\n')
    assert sheets.made(found["stats"], found["findings"], found["glb_bytes"], NOTHING)["sheets"]
    assert laser.made(found["stats"], found["findings"], found["glb_bytes"], NOTHING)["sheets"]
    with pytest.raises(sheets.Refused, match="Ball"):
        plan(found)


def test_sizes_the_person_keeps(monkeypatch, tmp_path):
    monkeypatch.setattr(owned, "_file", lambda: tmp_path / "workshop.json")
    for bad in ({"bit": "2 in"}, {"bit": "0.1 mm"}, {"room": "3 mm"}):
        with pytest.raises(ValueError):
            owned.add(tools=[{"name": "CNC machine", **bad}])
    owned.add(tools=[{"name": "CNC machine", "room": "0 in"}])
    assert cnc.machine_of(owned.read())["room"] == 0 and owned.for_agent(owned.read())["tools"][0]["room_mm"] == 0
    owned.add(remove=["CNC machine"])
    with pytest.raises(ValueError):
        owned.add(tools=[{"name": "Saw", "blade": "0 in"}])
    owned.add(tools=[{"name": "Shapeoko", "bit": "1/8 in", "room": "0.1 mm", "takes": "16 x 16 in"}])
    machine = cnc.machine_of(owned.read())
    assert machine["bit"] == pytest.approx(3.175) and machine["room"] == 0.1 and not machine["guess"] and not machine["bit_guess"]
    assert machine["area"] == pytest.approx((406.4, 406.4))
    # A router held in the hand is not one, and neither is a laser.
    for name in ("Router", "Trim router", "Router table", "CNC laser", "Cricut"):
        assert cnc.machine_of({"tools": [{"name": name}], "materials": []}) is None


def test_nobody_gives_feeds_or_calls_it_safe():
    words = json.dumps(cnc.known()) + (guide.TOPICS / "cnc-router.md").read_text(encoding="utf-8")
    assert not re.search(r"\bsafe\b|\brpm\b|\bmm/min\b|\bipm\b", words, re.I)
    assert all(row["source"].startswith("https://") for key in ("cant", "notes", "machines") for row in cnc.known()[key])


def test_the_guide_is_short():
    assert len((guide.TOPICS / "cnc-router.md").read_text(encoding="utf-8")) < 3500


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
    db.create_part(conn, project, "stool", "from nurb import *\n" + DESIGNS["stool"])
    part = db.parts_of(conn, project)[0]["id"]
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if "/api/" in getattr(r, "path", "")]))
    yield (lambda tail, **sent: client.post(f"/api/parts/{part}/{tail}", json={"values": {}, **sent})), client, part, conn
    conn.close()


def test_the_page_gets_the_layout_and_the_file(bench):
    import shapely

    ask, *_ = bench
    plan_ = ask("cnc").json()["plan"]
    assert plan_["machine"]["guess"] and plan_["machine"]["bit_guess"] and plan_["machine"]["bit"] == "1/4" and plan_["stocks"][0]["measured"] is None
    got = ask("cnc/file", sheet=1)
    assert got.status_code == 200 and got.headers["content-type"].startswith("image/svg+xml")
    assert 'filename="Stool, 3-4 in plywood.svg"' in got.headers["content-disposition"]
    x0, y0, x1, y1 = shapely.unary_union([p for _, p in marks_of(got.content)[1]]).bounds
    # What the page says the CAM program will show, with everything selected.
    wide, tall = (float(v) * 25.4 for v in plan_["sheets"][0]["selected"].removesuffix(" in").split(" × "))
    assert (x1 - x0, y1 - y0) == pytest.approx((wide, tall), abs=0.03)
    assert ask("cnc/file", sheet=9).status_code == 409 and ask("cnc/file").status_code == 400


def test_sizes_typed_in_make_reach_the_file(bench):
    ask, client, part, conn = bench
    before = ask("cnc/file", sheet=1).content
    assert ask("sheets/size", kind="bit", size="1/8 in").json()["saved"]
    machine = ask("cnc").json()["plan"]["machine"]
    assert machine["bit"] == "1/8" and not machine["bit_guess"]
    narrow = ask("cnc/file", sheet=1).content
    assert narrow != before
    assert ask("sheets/size", kind="room", size="0.02 in").json()["saved"] and ask("cnc/file", sheet=1).content != narrow
    assert ask("sheets/size", kind="bit", size="3 in").status_code == 400
    assert ask("sheets/size", kind="reach", size="16 x 16 in").json()["saved"]
    found = ask("cnc").json()["plan"]
    assert found["machine"]["area"] == "16 × 16 in" and not found["machine"]["guess"] and len(found["sheets"]) > 1
    # A measured thickness goes through the design, and every slot follows it.
    now = ask("sheets/size", kind="thickness", size="17.6 mm", material="3/4 in plywood").json()
    assert (now["param"], now["value"]) == ("ply", 17.6)


def test_the_agent_hears_what_the_person_sees(bench):
    from nurb import db, mcp_server

    ask, client, part, conn = bench
    ask("cnc")
    told = mcp_server._cnc(conn, db.latest_run(conn, part)["id"])
    assert told["files"] == 1 and any("bit, which is a guess" in line for line in told["tell_the_person"])
    assert "no CNC router on the person's list" in told["note"] and "no G-code" in told["note"]
    db.add_revision(conn, part, "from nurb import *\n" + one("Box(120, 120, 18) - Box(4, 30, 40)"))
    ask("cnc")
    told = mcp_server._cnc(conn, db.latest_run(conn, part)["id"])
    assert "narrower bit" in told["refused"][0] and "files" not in told


def test_a_router_of_several_sizes_is_asked_for():
    asks = lambda name: cnc.sizes_shown("in", cnc._machine({"name": name}) | {"said": ""}, [])["machine"]["models"] is not None  # noqa: E731
    assert asks("Shapeoko 4") and asks("CNC machine") and asks(None)
    # A size nurb only has second-hand is shown as a guess, and not asked for.
    assert not asks("Shapeoko 4 XL") and not asks("LongMill MK2 12x30")


def test_machines_are_known_by_name():
    of = lambda name: cnc.machine_of({"tools": [{"name": name}], "materials": []})  # noqa: E731
    for name, area in (("Shapeoko 4 XXL", (812, 812)), ("My shapeoko 5 pro 4x2", (1219, 609)), ("X-Carve Pro 4x4", (1219, 1219)), ("Nomad 3", (203, 203))):
        assert of(name)["area"] == area and not of(name)["guess"], name
    # Known, but from no page of the maker's own.
    assert of("X-Carve 750")["area"] == (550, 550) and of("X-Carve 750")["guess"]
    assert of("Homemade CNC")["guess"]
    # One of several sizes with that name.
    assert of("X-Carve Pro")["guess"] and of("Shapeoko 4")["guess"] and not of("Shapeoko 4 Standard")["guess"]
    assert of("Genmitsu 3018 with laser")["area"][0] <= 300


@pytest.mark.parametrize("material, verdict", [("3 mm mild steel", "cant"), ("tempered glass", "cant"), ("slate tile", "cant"), ("3/4 in plywood", "ok"), ("aluminum", "ok"), ("fiberglass sheet", "ok"), ("cast acrylic glass", "ok"), ("ironwood", "ok"), ("slate gray acrylic", "ok"), ("steel gray HDPE", "ok"), ("cork tile", "ok"), ("marble look MDF", "ok"), ("carbon fiber plate", "ok")])
def test_what_a_hobby_router_cuts(material, verdict):
    assert cnc.judge(material)["verdict"] == verdict
