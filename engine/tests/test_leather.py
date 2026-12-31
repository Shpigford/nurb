"""Leather: the flat pieces make the thing that is drawn. What is cut is folded back here by code of its own, and then the
layers meet, the holes lie over each other and what goes in fits."""

import contextlib
import io
import json
import math
import pathlib
import re
import zipfile

import numpy as np
import pytest

from nurb import db, dxf, engine_run, instructions, laser, leather_files, making, outlines, share, sheets
from test_making import forget

EXAMPLES = pathlib.Path(__file__).parents[1] / "examples/leather/parts"
LASER = {"tools": [{"name": "Glowforge Pro"}, {"name": "Cricut Maker 3"}], "materials": []}
NOTHING = {"tools": [], "materials": []}
VEG = 'material="vegetable-tanned leather"'
_built = {}


@pytest.fixture
def build(tmp_path_factory):
    def of(name, source=None):
        if source is None and name in _built:
            return _built[name]
        root = tmp_path_factory.mktemp("leather")
        (root / "parts").mkdir()
        (root / "parts" / f"{name}.py").write_text("from nurb import *\n" + source if source else (EXAMPLES / f"{name}.py").read_text(encoding="utf-8"), encoding="utf-8")
        forget()
        found = engine_run._build_in_process(root, name, defer_render=True)
        assert found["error"] is None, found["traceback"]
        found["stats"], found["findings"] = json.loads(json.dumps(found["stats"])), json.loads(json.dumps(found["findings"]))
        if source is None:
            _built[name] = found
        return found

    return of


def rows(found):
    return {row["name"]: row for row in found["stats"]["_leather"]["rows"]}


def rules(found):
    return {f["rule"] for f in found["findings"]}


def one(body, before=""):
    return f"@assembly\ndef thing():\n    {before or 'pass'}\n    return {body}\n"


def folded(row, bend=0.55):
    """Rolls a flat strip up again from what the pattern says, without nurb's own code: a function from how far along it a
    place is to (x, z, turned) on the face that is inside of a fold with more than 0 degrees."""
    along = lambda f: sorted(line[0][0] for line in f["lines"])  # noqa: E731
    skived = lambda u: min([s["to"] for s in row["skives"] if min(p[0] for p in s["box"]) <= u <= max(p[0] for p in s["box"])] or [row["thick"]])  # noqa: E731
    folds = []
    for f in sorted(row["folds"], key=along):
        a, b = along(f)
        thick = skived((a + b) / 2)
        # The line that keeps its length lies `bend` of the thickness from the inside.
        assert b - a == pytest.approx(math.radians(abs(f["degrees"])) * (f["inside"] + bend * thick), abs=0.02)
        folds.append((a, b, math.radians(f["degrees"]), f["inside"] if f["degrees"] > 0 else f["inside"] + thick))

    def at(u):
        x = z = turn = last = 0.0
        for a, b, by, radius in [*folds, (math.inf, math.inf, 0.0, 0.0)]:
            far = min(u, a) - last
            x, z = x + far * math.cos(turn), z + far * math.sin(turn)
            if u <= a:
                break
            part, radius = (min(u, b) - a) / (b - a) * by, math.copysign(radius, by)
            x, z = x + radius * (math.sin(turn + part) - math.sin(turn)), z - radius * (math.cos(turn + part) - math.cos(turn))
            turn, last = turn + part, b
            if u <= b:
                break
        return x, z, turn

    return at


def test_a_strap_folded_back_brings_its_holes_over_each_other(build):
    row = rows(build("key_fob"))["Strap"]
    # 2 mm, a 3 mm ring, the layers meeting 12 mm behind its middle and running on for 63 mm.
    lean = math.asin(1.5 / 12)
    crease = 2 * lean * (3 + 0.55 * 2) - 4 * (3 + 2) * math.tan(lean / 2)
    assert row["size"][0] == pytest.approx(2 * 63 + 2 * math.sqrt(144 - 2.25) + (math.pi + 2 * lean) * (1.5 + 0.55 * 2) + crease, abs=0.01)
    at = folded(row)
    ends = [at(u) for u in (0.0, row["size"][0])]
    assert abs(ends[0][0] - ends[1][0]) < 0.05 and abs(abs(ends[1][2]) - math.pi) < 0.01
    # Both backs lie on one line behind the seam: the layers touch.
    assert abs(ends[1][1] - ends[0][1]) < 0.05
    along = np.array([hole[:2] for hole in row["rounds"]])
    middle = row["size"][0] / 2
    low, high = along[along[:, 0] < middle], along[along[:, 0] > middle]
    assert len(low) == len(high) == 36
    for u, v in low[:12]:
        x = at(u)[0]
        assert min(math.hypot(at(a)[0] - x, b - v) for a, b in high if abs(b - v) < 0.1) < 0.15


def test_the_wallets_outside_is_longer_than_two_halves_by_its_fold(build):
    row = rows(build("card_wallet"))["Outside"]
    assert row["size"][0] == pytest.approx(144 + math.pi * (2.25 + 0.55 * 1.4), abs=0.01)
    x, z, _ = folded(row)(row["size"][0])
    assert abs(x) < 0.02 and abs(z) == pytest.approx(4.5, abs=0.02)


def test_the_belt_is_as_long_as_its_size(build):
    row = rows(build("belt"))["Belt"]
    holes = sorted(c[0] for loop in row["openings"] if (c := outlines.circle(loop)))
    assert np.diff(holes) == pytest.approx([25] * 4, abs=0.01)
    assert not rules(build("belt")) & {"leather_edge", "leather_hardware", "leather_holes"}
    assert leather_files.from_the_fold([row])["Belt"].count("900 mm") == 1
    # From the middle of the bar, which is the middle of the big fold, to the middle hole. Bent, the bar is nearer than flat.
    big = max(row["folds"], key=lambda f: f["degrees"])
    bar = sum(line[0][0] for line in big["lines"]) / 2
    slot = max(row["openings"], key=lambda loop: 0 if outlines.circle(loop) else abs(outlines.area(loop)))
    assert np.mean([p[0] for p in slot]) == pytest.approx(bar, abs=0.5)
    at = folded(row)
    far = abs(at(bar)[0] - at(holes[2])[0])
    assert far == pytest.approx(900 + 2, abs=0.3)  # to the back of the bar


def test_every_seam_has_the_same_holes_in_both_pieces(build):
    for name in ("card_wallet", "phone_sheath", "tool_bag", "plier_sheath"):
        kept = build(name)["stats"]["_leather"]
        for seam in kept["sewn"]["seams"]:
            mine = [s["mine"] for row in kept["rows"] for s in row["seams"] if s["id"] == seam["id"]]
            assert mine and set(mine) == {seam["holes"]}, name
            assert max(seam["gaps"]) - min(seam["gaps"]) < 0.5


def test_a_gussets_holes_lie_closer_where_it_goes_round_a_corner(build):
    found = build("bag", f"""
@assembly
def bag():
    panel = leather(fillet(Rectangle(222, 161).vertices().group_by(Axis.Y)[0], 36), 2.0)
    gusset = leather_gusset(panel, 60, 2.0, flange=10)
    back, gusset, thread = leather_stitch(panel, gusset, along=leather_edge(panel, 6, open="top"), spacing=4)
    return [made(back, "leather", "Back", {VEG}), made(gusset, "leather", "Gusset", {VEG}), thread]
""")
    flat, strip = rows(found)["Back"], rows(found)["Gusset"]
    assert len(flat["rounds"]) == len(strip["rounds"])
    b = np.sort([r[1] for r in strip["rounds"]])
    gaps = np.diff(b)
    # The wall turns with 25 mm in its middle and the stitches with 30.
    assert gaps.max() == pytest.approx(4.0, abs=0.06) and gaps.min() == pytest.approx(gaps.max() * 25 / 30, abs=0.03)
    # As long as its own middle line: across, up on both sides, less what two round corners save.
    assert strip["size"][1] == pytest.approx(200 + 2 * 150 - 2 * 25 * (2 - math.pi / 2), abs=0.1)
    assert "leather_forming" in rules(found)


def test_pucker_is_what_goes_round_the_phone(build):
    from nurb.hides import section

    # The example in docs/makers/LEATHER.md: from stitch to stitch 3 mm outside the wall's foot.
    legs = section([3, (90, 1), 4, (-90, 2), 72, (-90, 2), 4, (90, 1), 3], 2.0, grain="in")
    assert legs.length == pytest.approx(102.34, abs=0.01)
    ends, _, _ = legs.at([0.0, legs.length])
    assert ends[1][0] - ends[0][0] == pytest.approx(88.0, abs=0.01) and abs(ends[1][1] - ends[0][1]) < 1e-6
    front, back = (rows(build("phone_sheath"))[name] for name in ("Front", "Back"))
    turned = math.pi / 2 * (1 + 1.1) + (9.3 - 4) + math.pi / 2 * (1 + 1.1)
    assert front["size"][0] - back["size"][0] == pytest.approx(2 * (turned - 4 + 10), abs=0.05)
    assert not front["rounds"] and len(front["after"]) == len(back["rounds"])


@pytest.mark.parametrize("name", ["phone_sheath", "plier_sheath", "knife_sheath"])
def test_what_goes_in_fits_a_pocket_of_any_shape_and_comes_out_again(build, name):
    import manifold3d

    from nurb.instructions import _leaves

    found = build(name)
    assert not rules(found) & {"pieces_overlap", "leather_holes", "leather_edge"}
    leaves, things = _leaves(found["glb_bytes"])

    def solid(meshes):
        whole = [m.copy() for _, m in meshes]
        for m in whole:
            m.visual = type(m.visual)()
            m.merge_vertices(merge_norm=True, merge_tex=True)
        return manifold3d.Manifold.batch_boolean([manifold3d.Manifold(manifold3d.Mesh64(np.asarray(m.vertices, float), np.asarray(m.faces, np.uint64))) for m in whole], manifold3d.OpType.Add)

    hide = [solid(leaf["meshes"]) for leaf in leaves.values() if leaf["how"] == "leather"]
    held = solid(things[0]["meshes"])
    assert held.volume() > 1000 and all(one.volume() > 1000 for one in hide)
    for up in np.linspace(0, 200, 21):
        assert max((held.translate((0, float(up), 0)) ^ one).volume() for one in hide) < 1.0


def test_a_piece_with_a_left_and_a_right_is_not_cut_as_its_mirror_image(build):
    """The pattern is seen from the smooth side and the laser file from the back. Both are held against the finished thing."""
    found = build("tag", f"""
@assembly
def tag():
    shape = make_face(Polyline((0, 0), (80, 0), (80, 20), (25, 20), (25, 60), (0, 60), (0, 0)))
    up = leather(shape, 2.0, grain="up")
    down = Pos(0, 100, 0) * leather(shape, 2.0, grain="down")
    return [made(up, "leather", "Up", {VEG}), made(down, "leather", "Down", {VEG})]
""")
    drawn = [(0, 0), (80, 0), (80, 20), (25, 20), (25, 60), (0, 60)]
    turned = [(80 - x, y) for x, y in drawn]
    plan = leather_files.made(found["stats"], found["findings"], found["glb_bytes"], LASER)
    sheet = plan["machines"]["laser"]["plan"]["sheets"][0]
    read = [np.array(run[0]) for kind, _, run in laser.read(sheet["file"])["marks"] if kind == "outside"]

    def same(one, other):
        """Is one of these the other, turned and moved but never turned over?"""
        a, b = (laser._solid([p], "NonZero") for p in (one, other))
        for quarter in range(4):
            t = a.rotate(90 * quarter)
            x, y = np.array(b.bounds()[:2]) - np.array(t.bounds()[:2])
            if laser._same(t.translate((x, y)), b, 0.3):
                return True
        return False

    assert not same(drawn, turned)
    for name, seen in (("Up", drawn), ("Down", turned)):  # looking at the smooth side
        assert same(outlines.corners(rows(found)[name]["outline"]), seen)
        assert same(outlines.corners(dxf.read(leather_files.for_die(rows(found)[name], "mm"))["loops"][0]), seen)
    kinds = [p["row"]["name"] for p in sheet["pieces"]]
    assert sorted(kinds) == ["Down", "Up"]
    # The laser looks at the back, so it sees the other one.
    assert sum(same(run, drawn) for run in read) == 1 and sum(same(run, turned) for run in read) == 1
    for piece in sheet["pieces"]:
        lies = outlines.corners(laser.placed(piece["row"]["outline"], piece["turned"], 0, 0))
        assert same(lies, turned if piece["row"]["name"] == "Up" else drawn)


def test_the_files_have_every_hole_and_fold(build):
    found = build("key_fob")
    plan = leather_files.made(found["stats"], found["findings"], found["glb_bytes"], LASER)
    row = plan["rows"][0]
    data = leather_files.file(plan, "laser", "Fob")[1]
    marks = laser.read(data)["marks"]
    kinds = [kind for kind, *_ in marks]
    assert kinds.count("inside") == 72 and kinds.count("outside") == 1
    # Only the ends of the fold are marked: leather cracks along a line that is scored across it.
    assert all(math.dist(*run) <= 4.01 for kind, _, runs in marks if kind == "score" for run in runs)
    read = dxf.read(leather_files.file(plan, "die", "Fob")[1])
    assert len(read["loops"]) == 1 and not read["rounds"]
    name, pdf, kind = leather_files.file(plan, "paper", "Fob")
    assert kind == "application/pdf" and pdf.startswith(b"%PDF")
    assert row["size"][0] == pytest.approx(max(x for x, _ in read["loops"][0]) - min(x for x, _ in read["loops"][0]), abs=0.01)
    bag = build("tool_bag")
    several = leather_files.file(leather_files.made(bag["stats"], bag["findings"], bag["glb_bytes"], NOTHING), "die", "Bag")
    assert len(zipfile.ZipFile(io.BytesIO(several[1])).namelist()) == 4


def test_a_formed_piece_says_why_it_has_no_holes(build):
    import pypdfium2

    found = build("phone_sheath")
    plan = leather_files.made(found["stats"], found["findings"], found["glb_bytes"], NOTHING)
    said = [" ".join(page.get_textpage().get_text_bounded().split()) for page in pypdfium2.PdfDocument(leather_files.paper(plan, "Sheath", "letter")[0])]
    front, back = (next(text for text in said if text.startswith(name) or f"{name} ·" in text) for name in ("Front", "Back"))
    assert "No stitching holes yet" in front and "through those of the piece behind it" in front and "stitching holes yet" not in back
    # A strap with everything on it says all of it, on the page and over the ruler.
    belt = build("belt")
    pages = pypdfium2.PdfDocument(leather_files.paper(leather_files.made(belt["stats"], belt["findings"], belt["glb_bytes"], NOTHING), "Belt", "letter")[0])
    for page in pages:
        text = page.get_textpage()
        assert "arrow: along the hide." in " ".join(text.get_text_bounded().split())
        spots = [text.get_charbox(n) for n in range(text.count_chars())]
        assert max(box[2] for box in spots) <= page.get_width() - 12 * 72 / 25.4 + 1


def test_chrome_tanned_leather_gets_a_pattern_and_no_laser_file(build):
    found = build("pouch", one('[made(leather(Rectangle(90, 60), 1.2), "leather", "Pouch", material="chrome-tanned leather")]'))
    plan = leather_files.made(found["stats"], found["findings"], found["glb_bytes"], LASER)
    assert "chromium" in " ".join(plan["machines"]["laser"]["refused"])
    assert leather_files.file(plan, "paper", "Pouch")[1]
    with pytest.raises(sheets.Refused):
        leather_files.file(plan, "laser", "Pouch")


def test_checks_say_what_goes_wrong(build):
    close = one(f'[made(a, "leather", "A", {VEG}), made(b, "leather", "B", {VEG}), t]', "a, b, t = leather_stitch(leather(Rectangle(80, 40), 2), Pos(0, 0, 2) * leather(Rectangle(80, 40), 2), along=[(-30, 18.6, 2), (30, 18.6, 2)])")
    assert "leather_edge" in rules(build("close", close))
    alone = close.replace(f'made(b, "leather", "B", {VEG}), ', "")
    assert "leather_holes" in rules(build("alone", alone))
    snap = one(f'[made(a[0], "leather", "A", {VEG}), made(b[0], "leather", "B", {VEG}), s]', 'a, b, s = leather_snap(Pos(0, 0, 5) * leather(Rectangle(40, 40), 5), leather(Rectangle(40, 40), 5), at=(0, 0, 5), kind="line 20")')
    assert "leather_hardware" in rules(build("snap", snap))
    assert "leather_hardware" not in rules(build("snap_fits", snap.replace("40), 5)", "40), 2)").replace("0, 0, 5", "0, 0, 2")))
    tight = one(f'[made(leather_fold([40, (180, 0.5), 40], 30, 4), "leather", "A", {VEG})]')
    assert "leather_fold" in rules(build("tight", tight))
    assert "leather_forming" in rules(build("soft", one('[made(leather_mold(Rectangle(60, 90), 10, 2), "leather", "A", material="chrome-tanned leather")]')))
    wood = one('[made(leather(Rectangle(40, 40), 2), "laser", "A", material="leather")]')
    with pytest.raises(AssertionError, match="always"):
        build("wood", wood)


def test_a_test_fold_teaches_how_this_leather_bends():
    from nurb.hides import leather_bend, leather_length

    path = [60, (180, 1.5), 60]
    # Folded, it came out 1 mm longer than drawn: this leather needs 1 mm less for that fold.
    found = leather_bend(1.0, path, 2.0)
    assert leather_length(path, 2.0, bend=found) == pytest.approx(leather_length(path, 2.0) - 1.0, abs=0.01)
    # A second test starts from what the first one said.
    assert leather_bend(0, path, 2.0, bend=found) == found
    with pytest.raises(ValueError, match="measure"):
        leather_bend(6.0, path, 2.0)


def test_a_kept_piece_comes_back_with_its_holes(tmp_path):
    """nurb writes the parts of an assembly down as they were built, and a piece without its skin would have no holes."""
    from build123d import Pos, Rectangle

    from nurb import built_parts, builder, hides

    a, b, _ = hides.leather_stitch(hides.leather(Rectangle(60, 40), 2), Pos(0, 0, 2) * hides.leather(Rectangle(60, 40), 2), along=[(-20, 14, 2), (20, 14, 2)])
    data = io.BytesIO()
    built_parts._Writer(data).dump(b)
    data.seek(0)
    back = built_parts._Reader(data).load()
    assert len(hides.read(back)["rounds"]) == 11
    want, got = (builder.to_mesh(piece) for piece in (b, back))
    assert len(got.faces) == len(want.faces) > 100 and np.allclose(got.bounds, want.bounds, atol=1e-6)


def test_the_steps_go_in_the_order_leather_is_worked_in(build):
    found = build("phone_sheath")
    steps = instructions.assembly_plan(found["glb_bytes"], "Sheath", lambda n: n, hides=found["stats"]["_leather"])
    said = [f"{step['text']} {step.get('more', '')}" for step in steps if step["heading"].isdigit()]
    order = [next(n for n, text in enumerate(said) if re.match(start, text)) for start in ("Make the holes in the back", "Smooth the edges", "Form the front", "Lay the front", "Glue and sew", "Finish the outside")]
    assert order == sorted(order) and "right through the front" in said[order[4]]
    # The leather, the thread and the rest are on the list to buy, and thread by its length.
    buy = [row["name"] for row in found["stats"]["making"]["rows"] if row["how"] == "bought"]
    assert any(re.match(r"Vegetable-tanned leather, 2 mm \(5 oz\), [\d.]+\ssq\sft", name) for name in buy) and any(re.match(r"Waxed thread, 0.8 mm, [\d.]+ m", name) for name in buy)
    assert "scrap" not in " ".join(said) and all(step["pictures"] for step in steps)


def slits(mesh):
    """Long triangles without any width, which a picture has as a line beside the holes."""
    sides = np.linalg.norm(mesh.triangles - np.roll(mesh.triangles, 1, axis=1), axis=2).max(axis=1)
    return int(((mesh.area_faces < 1e-6) & (sides > 1)).sum())


def test_what_is_done_to_a_flat_piece_shows_it_flat(build):
    """The sheath is folded in the design, and somebody who cuts it out has it lying flat."""
    found = build("knife_sheath")
    kept, thick = found["stats"]["_leather"], {row["name"]: row["thick"] for row in rows(found).values()}

    def pictures(**more):
        steps = instructions.assembly_plan(found["glb_bytes"], "Sheath", lambda n: n, hides={**kept, **more})
        return {step["text"].split()[0]: step["pictures"] for step in steps if step["heading"].isdigit()}

    for start in ("Make", "Smooth"):
        shown = pictures()[start]
        assert [label for *_, label in shown] == ["Sheath", "Welt"]
        for shot, _, label in shown:
            ((_, mesh),) = shot.meshes
            # As large as the pattern, a slab with every stitching hole through it.
            assert mesh.extents == pytest.approx([*rows(found)[label]["size"], thick[label]], abs=0.01)
            assert not slits(mesh)
            assert mesh.is_volume and 1 - mesh.euler_number / 2 == len(rows(found)[label]["rounds"])
    # A page online has one picture for each step, so both lie on it, and the holes come in the second step.
    online = pictures(by_hand={"laser": True}, laser=False)
    cut, holes = (online[start][0][0].meshes for start in ("Cut", "Make"))
    assert len(cut) == len(holes) == 2 and all(mesh.euler_number == 2 for _, mesh in cut) and all(mesh.euler_number < 0 for _, mesh in holes)
    # A piece that is drawn twice has no outlines.
    assert all(len({id(mesh) for _, mesh in shot.meshes}) == len(shot.meshes) for shown in online.values() for shot, *_ in shown)
    folded = online["Fold"][0][0].meshes
    assert not any(slits(mesh) for _, mesh in folded)
    assert max(mesh.extents[2] for _, mesh in folded) > 2 * thick["Sheath"]


def test_a_piece_beside_its_flat_size_lies_flat(build):
    found = build("knife_sheath")
    first, sizes, *_ = instructions.assembly_plan(found["glb_bytes"], "Sheath", lambda n: n, hides=found["stats"]["_leather"])
    assert sizes["heading"] == "Leather" and [label.split(",")[0] for *_, label in sizes["pictures"]] == ["1 x Sheath", "1 x Welt"]
    for (shot, *_), row in zip(sizes["pictures"], found["stats"]["_leather"]["rows"]):
        ((_, mesh),) = shot.meshes
        assert mesh.extents == pytest.approx([*row["size"], row["thick"]], abs=0.01)
    # The page before it shows what it will be.
    assert max(mesh.extents[2] for _, mesh in first["pictures"][0][0].meshes) > 2 * 2.8


def test_needles_are_counted_and_leather_and_thread_are_not(build):
    found = build("knife_sheath")
    buy = {row["name"]: row["count"] for row in found["stats"]["making"]["rows"] if row["how"] == "bought"}
    assert buy.pop("Blunt harness needles") == 2 and set(buy.values()) == {0}
    needs = instructions.assembly_plan(found["glb_bytes"], "Sheath", lambda n: n, hides=found["stats"]["_leather"])[0]["needs"]["things"]
    assert {"name": "Blunt harness needles", "count": 2, "how": "bought"} in needs


def test_leather_has_its_own_way_and_color():
    assert making.color(making.Made("leather", "Strap", "vegetable-tanned leather")) == making.LEATHER
    assert making.color(making.Made("leather", "Strap", "black bridle leather")) == making.NAMED["black"]


def test_a_link_to_leather_tells_an_older_nurb_to_update(tmp_path, monkeypatch):
    """An older nurb knows none of these words, so without a number of its own the copy would fail on every build there."""
    from nurb import vocabulary

    assert share.LEATHER_WORDS == {name for name in vars(vocabulary) if name.startswith("leather")}
    fob, plain = (EXAMPLES / "key_fob.py").read_text(encoding="utf-8"), "from nurb import *\n@part\ndef slab(leather=2.0):\n    return Box(9, 9, leather)\n"
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    with contextlib.closing(db.connect()) as conn:

        def shared(name, source):
            project = db.create_project(conn, name)
            part = db.create_part(conn, project, name, source)
            run, told = engine_run.run_build(conn, part)
            assert told["error"] is None, told["error"]
            run = conn.execute("SELECT * FROM build_runs WHERE id = ?", (run,)).fetchone()
            return json.loads(json.dumps(share.bundle(conn, db.parts_of(conn, project)[0], run, {})))

        sent = shared("key_fob", fob)
        assert sent["format"] == 5 and shared("slab", plain)["format"] == 1
        project, name = share.land(conn, sent)
        assert name == "key_fob" and db.parts_of(conn, project)[0]["source"] == sent["source"]
        monkeypatch.setattr(share, "LEATHER", 99)
        with pytest.raises(share.ShareError, match="Update nurb"):
            share.land(conn, sent)


def test_a_word_of_ones_own_is_not_nurbs():
    own = "from nurb import *\ndef leather(x):\n    return x\n@part\ndef slab():\n    return leather(Box(9, 9, 2))\n"
    assert not share._has_leather(own) and share._has_leather(own.replace("def leather", "def suede"))
