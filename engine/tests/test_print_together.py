"""An assembly that prints already put together: one object, each piece in its place and color."""

import json
import pathlib
import tempfile
import xml.etree.ElementTree as ET
import zipfile

import numpy as np
import pytest
from build123d import Box, Pos, Rot
from test_print_view import client, conn, make, printed, view  # noqa: F401

from nurb import builder, checks, db, engine_run, inplace, instructions, mcp_server, threemf

# A link on a post, held down by a cap: three pieces that turn against each other.
POST = """from nurb import *


@part
def post(color: FilamentColor = "#e8704a"):
    return add_color(Pos(0, 0, 2) * Cylinder(12, 4) + Pos(0, 0, 9) * Cylinder(4, 10), color)
"""
LINK = """from nurb import *


@part
def link(color: FilamentColor = "#2a5bb8"):
    return add_color(Pos(0, 0, 2.5) * (Box(60, 16, 5) - Cylinder(4.4, 5)), color)
"""
PIVOT = """from nurb import *


@assembly
def pivot():
    return print_in_place(use("post"), Pos(0, 0, 4.4) * use("link"))
"""
APART = PIVOT.replace("print_in_place(", "(")
# The link stands in the air on both sides of the post, so its bottom needs a wide foot.
WIDE = POST.replace("Cylinder(12, 4)", "Box(60, 16, 4)")


def stats(conn, part):
    return json.loads(db.latest_run(conn, part)["stats"])


def findings(conn, part, *rules):
    return [f["message"] for f in json.loads(db.latest_run(conn, part)["findings"]) if f["rule"] in rules]


def objects(client, part):
    """(items the build places, [(part name, filament, bounds)]) of the exported 3MF."""
    data = client.post(f"/api/parts/{part}/export", json={"format": "3mf"}).content
    with tempfile.TemporaryDirectory() as folder:
        file = pathlib.Path(folder) / "p.3mf"
        file.write_bytes(data)
        with zipfile.ZipFile(file) as z:
            root = ET.fromstring(z.read("3D/3dmodel.model"))
            config = ET.fromstring(z.read("Metadata/model_settings.config"))
        placed = threemf.items(file)
    ns = {"m": "http://schemas.microsoft.com/3dmanufacturing/core/2015/02"}
    parts = {}
    for obj in root.iterfind("m:resources/m:object", ns):
        points = [[float(v.get(k)) for k in "xyz"] for v in obj.iterfind("m:mesh/m:vertices/m:vertex", ns)]
        if points:
            parts[obj.get("id")] = np.array(points)
    said = []
    for one in config.iter("part"):
        meta = {m.get("key"): m.get("value") for m in one}
        said.append((meta["name"], meta["extruder"], parts[one.get("id")]))
    return placed, said


def test_the_design_says_it_and_every_file_keeps_the_pieces_in_place(conn, client):
    part = make(conn, post=WIDE, link=LINK, pivot=PIVOT)["pivot"]
    bed = view(client, part)
    assert bed["in_place"] is True and len(bed["pieces"]) == 1 and len(bed["plates"]) == 1
    assert bed["pieces"][0]["size"] == [60, 16, 14] and bed["pieces"][0]["supports"] is None
    assert bed["pieces"][0]["id"] == part and bed["colors"] == 1
    placed, parts = objects(client, part)
    assert [name for name, _ in placed] == ["pivot"]
    assert [(name, slot) for name, slot, _ in parts] == [("Post", "1"), ("Link", "2")]
    lows = [points[:, 2].min() for *_, points in parts]
    assert lows == pytest.approx([0, 4.4], abs=1e-3)
    stl, _ = printed(client, part, "stl")
    assert np.ptp(stl.bounds, axis=0) == pytest.approx([60, 16, 14], abs=0.01)
    assert {round(float(b.bounds[0][2]), 2) for b in stl.split(only_watertight=False)} == {0.0, 4.4}
    assert stats(conn, part)["prints"] == 1 and stats(conn, part)["assembles"] is False
    assert findings(conn, part, "in_place", "overhang", "floating") == []


def test_without_the_call_it_is_taken_apart_until_the_person_says_otherwise(conn, client):
    part = make(conn, post=WIDE, link=LINK, pivot=APART)["pivot"]
    bed = view(client, part)
    assert bed["in_place"] is False and len(bed["pieces"]) == 2
    assert stats(conn, part)["assembles"] is True

    assert client.post(f"/api/parts/{part}/in-place", json={"in_place": True}).status_code == 200
    bed = view(client, part)
    assert bed["in_place"] is True and len(bed["pieces"]) == 1 and stats(conn, part)["prints"] == 1
    assert client.post(f"/api/parts/{part}/steps", json={}).status_code != 200

    # It is remembered through a change to the design, and can be put back.
    project = conn.execute("SELECT project_id FROM parts WHERE id = ?", (part,)).fetchone()[0]
    mcp_server.dispatch(conn, "write_part_source", {"project_id": project, "part_name": "link", "source": LINK.replace("60", "50")}, "http://x")
    engine_run.run_build(conn, part)
    assert view(client, part)["in_place"] is True
    assert client.post(f"/api/parts/{part}/in-place", json={"in_place": False}).status_code == 200
    assert len(view(client, part)["pieces"]) == 2


def test_the_person_can_take_apart_what_the_design_prints_together(conn, client):
    part = make(conn, post=WIDE, link=LINK, pivot=PIVOT)["pivot"]
    client.post(f"/api/parts/{part}/in-place", json={"in_place": False})
    assert len(view(client, part)["pieces"]) == 2 and stats(conn, part)["assembles"] is True
    assert client.post(f"/api/parts/{part}/in-place", json={"in_place": "yes"}).status_code == 400


def test_laid_on_another_side_it_turns_as_one(conn, client):
    part = make(conn, post=WIDE, link=LINK, pivot=PIVOT)["pivot"]
    assert client.post(f"/api/parts/{part}/side", json={"normal": [0, 1, 0], "up": [0, 0, 1]}).status_code == 200
    assert view(client, part)["pieces"][0]["size"] == [60, 14, 16]
    placed, parts = objects(client, part)
    assert len(placed) == 1 and [name for name, *_ in parts] == ["Post", "Link"]
    # The link is still 4.4 mm from the bottom of the post, now sideways.
    post, link = ((points[:, 1].min(), points[:, 1].max()) for *_, points in parts)
    assert min(link[0] - post[0], post[1] - link[1]) == pytest.approx(4.4, abs=1e-3)


def test_copies_of_it_are_counted_and_placed_whole(conn, client):
    part = make(conn, post=WIDE, link=LINK, pivot=PIVOT)["pivot"]
    identity = engine_run.part_identity(conn, part)
    made = engine_run.copies_geometry(identity, "3mf", plate=[[(0, 0, 0, 0)], [(0, 90, 0, 60)]])
    with tempfile.TemporaryDirectory() as folder:
        file = pathlib.Path(folder) / "p.3mf"
        file.write_bytes(made["bytes"])
        found = threemf.items(file)
    assert made["note"].startswith("2 copies") and len(found) == 2
    assert all(mesh.bounds[1][2] == pytest.approx(14, abs=0.01) for _, mesh in found)


def test_a_smaller_assembly_printed_in_place_is_one_piece_of_the_bigger_one(conn, client):
    whole = 'from nurb import *\n\n\n@assembly\ndef whole():\n    return use("pivot"), Pos(0, 0, 14) * use("knob"), Pos(100, 0, 0) * use("pivot")\n'
    knob = "from nurb import *\n\n\n@part\ndef knob():\n    return Pos(0, 0, 3) * Cylinder(6, 6)\n"
    parts = make(conn, post=WIDE, link=LINK, pivot=PIVOT, knob=knob, whole=whole)
    pieces = view(client, parts["whole"])["pieces"]
    assert sorted((p["label"], p["id"]) for p in pieces) == sorted([("Pivot", parts["pivot"])] * 2 + [("Knob", parts["knob"])])
    said = client.post(f"/api/parts/{parts['whole']}/steps", json={}).json()
    assert {row["name"]: row["count"] for row in said["needs"]["pieces"]} == {"Pivot": 2, "Knob": 1}
    assert not any("Build" in step["text"] for step in said["steps"])


def built(tmp_path, **sources):
    folder = tmp_path / "p" / "parts"
    folder.mkdir(parents=True)
    for name, source in sources.items():
        (folder / f"{name}.py").write_text(source)
    return folder


def judged(*pieces):
    # Another side that prints better is advice, and has its own test.
    return [f for f in inplace.judge(inplace._joined(pieces, 0.3), checks.Context()) if f.rule != "orientation"]


def test_pieces_that_would_fuse_are_named_with_the_room_they_need():
    base = "Base", Pos(0, 0, 2) * Box(40, 40, 4)
    for z, how, severity in ((6, "touch", "warn"), (6.1, "are 0.1 mm apart", "warn"), (5.5, "overlap", "fail")):
        said = [f for f in judged(base, ("Lid", Pos(0, 0, z) * Box(40, 40, 4))) if f.rule == "in_place"]
        assert [f.severity for f in said] == [severity] and said[0].message.startswith(f"Base and Lid {how}, so they ")
        assert said[0].message.endswith("They need 0.3 mm between them")
    assert judged(base, ("Lid", Pos(0, 0, 6.3) * Box(40, 40, 4))) == []


def tabbed(z):
    """A lid held off what is below it by four small tabs."""
    lid = Pos(0, 0, z + 2.3) * Box(40, 40, 4)
    for x, y in ((-15, -15), (15, -15), (-15, 15), (15, 15)):
        lid += Pos(x, y, z + 0.15) * Box(0.8, 0.8, 0.3)
    return lid


@pytest.mark.parametrize("sunk", [0, 0.1])
def test_small_spots_are_told_apart_from_faces_and_can_be_meant(sunk):
    pieces = [("Base", Pos(0, 0, 2) * Box(40, 40, 4)), ("Lid", tabbed(4 - sunk)), ("Cap", tabbed(8.3 - 2 * sunk))]
    said = judged(*pieces)
    assert [(f.rule, f.severity) for f in said if f.rule == "in_place"] == [("in_place", "warn")]
    assert said[0].said == "Base, Lid, and Cap touch in 8 small spots. That's right for tabs you break off, otherwise leave 0.3 mm"
    assert inplace._touching(pieces, inplace.Pieces(tuple(pieces), 0.3, tabs=True)) == []


def test_a_real_face_is_no_tab_even_when_tabs_are_meant():
    pieces = [("Base", Pos(0, 0, 2) * Box(40, 40, 4)), ("Rail", Pos(0, 0, 6) * Box(1, 40, 4)), ("Pin", Pos(0, 0, 4) * Box(3, 3, 9))]
    said = inplace._touching(pieces, inplace.Pieces(tuple(pieces), 0.3, tabs=True))
    assert [f.severity for f in said] == ["fail", "warn"] and "print stuck together" in said[1].message


def test_pairs_with_one_finding_are_one_line():
    base = "Base", Pos(0, 0, 2) * Box(100, 40, 4)
    blocks = [(f"Block {n}", Pos(20 * n - 50, 0, 6.1 + n / 50) * Box(10, 10, 4)) for n in range(5)]
    (said,) = [f for f in judged(base, *blocks) if f.rule == "in_place"]
    assert said.said == "Base and Block 0, Base and Block 1, and 3 more pairs are 0.1 to 0.18 mm apart, so they could print stuck together. They need 0.3 mm between them"
    assert "Base and Block 4" in said.message


def test_a_part_can_mean_its_tabs_too():
    base = Pos(0, 0, 2) * Box(40, 40, 4)
    for tabs, rules in ((False, ["in_place"]), (True, [])):
        shape = inplace.print_in_place(base, tabbed(4), tabs=tabs)
        assert [f.rule for f in inplace.findings(shape, checks.Context()) if "above the bed" not in f.message] == rules


def test_a_piece_with_nothing_under_it_says_so():
    base = "Base", Pos(0, 0, 2) * Box(40, 40, 4)
    said = judged(base, ("Lid", Pos(0, 0, 14) * Box(40, 40, 4)))
    assert [(f.rule, f.severity) for f in said] == [("floating", "fail")]
    assert said[0].message == "Lid starts 12.0 mm above the bed, with nothing under it to print on"


def test_an_underside_is_carried_only_where_another_piece_is_close_below():
    base = "Base", Pos(0, 0, 2) * Box(40, 40, 4)
    past = judged(base, ("Lid", Pos(10, 0, 6.3) * Box(40, 40, 4)))
    assert past and all(f.severity == "fail" and f.message.startswith("Lid: ") for f in past)
    # A beam over two posts is a bridge, up to what the printer spans.
    posts = [(f"Post {x}", Pos(x, 0, 5) * Box(4, 10, 10)) for x in (-12, 12)]
    assert judged(*posts, ("Beam", Pos(0, 0, 12.3) * Box(28, 10, 4))) == []
    # An arm from its own hub to a post is held at both ends, and one that reaches past nothing isn't.
    hub = Pos(0, 0, 7) * Box(6, 10, 14) + Pos(12, 0, 12) * Box(24, 10, 4)
    assert judged(("Arm", hub), ("Post", Pos(20, 0, 4.85) * Box(6, 10, 9.7))) == []
    assert [f.rule for f in judged(("Arm", hub), ("Post", Pos(40, 0, 4.85) * Box(6, 10, 9.7)))] == ["overhang"]
    far = [(f"Post {x}", Pos(x, 0, 5) * Box(4, 10, 10)) for x in (-30, 30)]
    assert [f.rule for f in judged(*far, ("Beam", Pos(0, 0, 12.3) * Box(64, 10, 4)))] == ["overhang"]


def test_it_stays_as_drawn_unless_another_side_needs_no_support(tmp_path):
    folder = built(tmp_path, cup=(
        "from nurb import *\n\n\n@part\ndef cup():\n    return Pos(0, 0, 12) * Box(30, 30, 24) - Pos(0, 0, 9) * Box(24, 24, 20)\n"
    ), pair='from nurb import *\n\n\n@assembly\ndef pair():\n    return Pos(0, 0, 10) * use("cup"), Pos(0, 0, 10) * Pos(0, 50, 0) * use("cup")\n')
    shape, _, _ = builder.build(folder / "pair.py")
    whole = inplace._joined([("A", Pos(0, 0, 2) * Box(60, 60, 4) + Pos(0, 0, -10) * Box(8, 8, 20)), ("B", Pos(0, 0, 6.3) * Box(20, 20, 4))], 0.3)
    assert inplace.best_side(whole, checks.Context()) == (0.0, 0.0, 1.0)
    table = inplace._joined([("Top", Pos(0, 0, 22) * Box(60, 60, 4) + Pos(0, 0, 10) * Box(8, 8, 20)), ("Ring", Pos(0, 0, 17) * (Box(20, 20, 5) - Box(9, 9, 5)))], 0.3)
    assert inplace.best_side(table, checks.Context()) == (0.0, 0.0, -1.0)
    inplace.settle(shape, checks.Context(in_place=True), folder / "pair.py")
    assert shape._nurb_scene.whole is not None


@pytest.mark.parametrize("returned, said", [
    ('print_in_place(use("post")), use("link")', "with every printed piece in it"),
    ('print_in_place(use("post"), made(Box(5, 5, 5), "bought", "Caster"))', "pieces that are all printed"),
])
def test_what_it_cannot_take_is_refused_in_words(tmp_path, returned, said):
    folder = built(tmp_path, post=POST, link=LINK, pivot=PIVOT.replace('print_in_place(use("post"), Pos(0, 0, 4.4) * use("link"))', returned))
    with pytest.raises(ValueError, match=said):
        builder.build(folder / "pivot.py")


def test_a_part_that_calls_it_inside_an_assembly_is_still_a_part(tmp_path):
    folder = built(tmp_path, link=LINK, pair="from nurb import *\n\n\n@part\ndef pair():\n    return print_in_place(Box(5, 5, 5), Pos(10, 0, 0) * Box(5, 5, 5))\n",
                   both='from nurb import *\n\n\n@assembly\ndef both():\n    return use("pair"), Pos(0, 40, 0) * use("link")\n')
    shape, _, _ = builder.build(folder / "both.py")
    assert shape._nurb_scene.in_place is None and len(builder.print_set(shape)) == 2


def test_an_assembly_with_a_cut_piece_has_nothing_to_choose(tmp_path):
    mixed = 'from nurb import *\n\n\n@assembly\ndef mixed():\n    return use("post"), Pos(50, 0, 0) * use("link"), Pos(0, 80, 0) * made(Box(5, 5, 5), "bought", "Caster")\n'
    folder = built(tmp_path, post=POST, link=LINK, mixed=mixed)
    shape, _, _ = builder.build(folder / "mixed.py")
    inplace.settle(shape, checks.Context(in_place=True), folder / "mixed.py")
    assert not inplace.can_choose(shape) and shape._nurb_scene.whole is None


def test_pauses_and_hardware_stay_with_the_piece_they_are_in(tmp_path):
    from nurb import magnets

    folder = built(tmp_path, base="from nurb import *\n\n\n@part\ndef base():\n    return Pos(0, 0, 5) * Box(30, 30, 10)\n",
                   lid="from nurb import *\n\n\n@part\ndef lid():\n    pause_at(3)\n    return Pos(0, 0, 3) * Box(30, 30, 6) - fasten(Pos(0, 0, 6), 'M3', 'insert')\n",
                   box='from nurb import *\n\n\n@assembly\ndef box():\n    return print_in_place(use("base"), Pos(0, 0, 10.3) * use("lid"))\n')
    result = engine_run._build_in_process(folder.parent, "box")
    assert result["error"] is None, result["traceback"]
    assert result["stats"]["assembles"] is True and result["stats"]["prints"] == 1
    plan = instructions.assembly_plan(result["glb_bytes"], "Box", str.capitalize, hardware=result["stats"]["hardware"])
    # One print, and then the insert: nothing puts the lid on the base.
    assert plan[0]["needs"]["pieces"] == [{"name": "Box", "count": 1}]
    assert [s["uses"] for s in plan if s["heading"].isdigit()] and not any("Lid" in s["text"] or "Base" in s["text"] for s in plan)
    shape, _, _ = builder.build(folder / "box.py")
    inplace.settle(shape, checks.Context(), folder / "box.py")
    assert magnets.pauses([shape._nurb_scene.whole.solid]) == [13.3]


def test_turning_keeps_colors_and_supports(tmp_path):
    from nurb import color

    folder = built(tmp_path, post=POST, link=LINK, pivot=PIVOT)
    shape, _, _ = builder.build(folder / "pivot.py")
    inplace.settle(shape, checks.Context(), folder / "pivot.py")
    turned = color.moved(shape._nurb_scene.whole.solid, Pos(5, 0, 0) * Rot(0, 90, 0))
    assert [c for c, _ in color.bodies(turned)] == ["#e8704a", "#2a5bb8"]
    assert turned.volume == pytest.approx(shape.volume)
