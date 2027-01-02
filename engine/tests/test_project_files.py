"""Every file of a design out of one build: the same ones Make and Assemble save, each saying what it is for."""

import io
import json
import pathlib
import re
import threading
import zipfile

import pypdfium2
import pytest
from PIL import Image
from starlette.applications import Starlette
from starlette.testclient import TestClient
from test_make_export import PLATE, same

from nurb import consent, cutlist, db, engine_run, folder, owned, programs, progress, project_files, project_pages, project_plan, published, published_plan, serve, share, starters, typed, wiring_picture, wiring_steps

PLANT = pathlib.Path(__file__).parents[1] / "examples" / "electronics" / "plant"
MIXED = '''from nurb import *

@assembly
def stand():
    good = made(Pos(0, 0, 2) * Box(120, 80, 4), "ordered", "Good plate", material="mild steel")
    half = made(Pos(0, 0, 30) * (Box(60, 60, 6) - Pos(0, 0, 3) * Cylinder(5, 4)), "ordered", "Half plate", material="mild steel")
    return [good, half]
'''


@pytest.fixture(scope="module")
def shop(tmp_path_factory):
    conn = db.connect(tmp_path_factory.mktemp("files") / "nurb.db", check_same_thread=False)
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))
    project = db.create_project(conn, "Shop", folder=True)
    for name in ("step_stool", "pencil_cup", "jar_labels", "catch_all_tray"):
        for part, title, source in [*starters.placed(name), (name, starters.TITLES[name], starters.source(name))]:
            conn.execute("UPDATE parts SET title = ? WHERE id = ?", (title, db.create_part(conn, project, part, source)))
    conn.commit()
    db.create_part(conn, project, "vise_plate", PLATE)
    yield client, conn, project
    conn.close()


def publishable(files):
    """Every file as docs/people/PROTOCOL.md wants it, by the check the site has too."""
    for file in files:
        assert re.fullmatch(published.FILES[file.kind][0].replace("{name}", published.NAME), file.path), file.path
        assert 0 < len(file.note) <= 400 and len(file.label) <= 100, file.note
        published.look(file.kind, file.path, file.data)


def drawn(design):
    """The plan for a page, with every picture it names and no other, each clear round its edge and as the site takes it."""
    said, pictures = project_files.as_page(design)
    # What to buy goes into the project's own list.
    published_plan.check(json.dumps({key: value for key, value in said.items() if key != "buy"}).encode())
    named = [one["picture"] for part in (said.get("steps", ()), said.get("order", ()), said.get("prints", {}).get("rows", ()), *(cut["sheets"] for cut in said.get("cuts", ()))) for one in part]
    named += [said["wiring"][key] for key in ("picture", "closer") if key in said.get("wiring", {})]
    assert sorted(named) == sorted(said["pictures"]) and len(set(named)) == len(named)
    assert set(pictures) == {*named, *(f"{name}-dark" for name, its in said["pictures"].items() if its.get("dark"))}
    for name, data in pictures.items():
        published._png(data, f"steps/{name}.png")
        with Image.open(io.BytesIO(data)) as shot:
            assert shot.width == 3 * said["pictures"][name.removesuffix("-dark")]["size"][0]
            assert name.startswith("sheet") or shot.convert("RGBA").getpixel((shot.width - 1, 0))[3] == 0, name
    return said, sum(map(len, pictures.values()))


def built(conn, project, name):
    part = conn.execute("SELECT * FROM parts WHERE project_id = ? AND name = ?", (project, name)).fetchone()
    run_id, result = engine_run.run_build(conn, part["id"])
    assert result["error"] is None, result["error"]
    return part, conn.execute("SELECT * FROM build_runs WHERE id = ?", (run_id,)).fetchone()


def test_a_bench_with_printed_feet_has_everything_for_saw_and_printer(shop):
    client, conn, project = shop
    part, run = built(conn, project, "step_stool")
    files, lost = project_files.collect(conn, part, run)
    assert lost == []
    publishable(files)
    by = {f.path: f for f in files}
    assert list(by) == ["files/cut-list-letter.pdf", "files/cut-list-a4.pdf", "files/print.3mf", "files/step-stool-foot.stl", "files/building-steps.pdf", "files/shopping-list.pdf"]
    assert by["files/step-stool-foot.stl"].about["copies"] == 4
    assert "4 × 8 ft sheet of 3/4 in plywood, 0.719 in thick" in by["files/cut-list-letter.pdf"].note, "a sheet is sold by one number and is another"
    design = project_files.read(conn, part, run)
    groups = {group["title"]: [(row["count"], row["name"]) for row in group["rows"]] for group in project_pages.shopping(design)}
    assert groups["Material"] == [(1, "3/4 in plywood"), (0, "PLA filament")]
    assert groups["Buy"] == [(20, "#8 × 2 in flat head wood screw"), (4, "1/2 in stick-on rubber bumper"), (0, "Wood glue")]
    assert {name for _, name in groups["Tools"]} == {"Saw", "3D printer", "Tape measure", "Drill", "3/16 in drill bit", "7/64 in drill bit", "Countersink bit", "Screwdriver"}
    plan, size = drawn(design)
    assert [(r["letter"], r["size"], r["count"]) for r in plan["cuts"][0]["rows"]] == [(p["letter"], p["size"], p["count"]) for p in cutlist.shown(design.plans["cut"])["panels"]], "the sizes of the cut list and no others"
    assert [(b["count"], b["name"]) for b in plan["buy"]] == groups["Material"] + groups["Buy"]
    assert "chapters" not in plan, "ten steps are one run"
    each = int(re.search(r"roughly (\d+) g each", plan["prints"]["rows"][0]["say"])[1])
    assert plan["buy"][1]["note"].startswith(f"Roughly {4 * each} g for 4 prints"), "the list is the sum of the prints"
    assert plan["prints"]["rows"][0]["count"] == 4 and "No supports." in plan["prints"]["rows"][0]["say"]
    assert len(plan["steps"]) == sum(s["heading"].isdigit() or s["heading"] == "Done" for s in design.steps()) and plan["steps"][-1]["careful"]
    assert size < 200_000
    with Image.open(io.BytesIO(share.cutout(run["glb"]))) as png:
        shot = png.convert("RGBA")
        assert 1600 <= max(shot.size) < 1800 and shot.getpixel((0, 0))[3] == 0, "nothing behind it"
        assert shot.getchannel("A").getbbox() == (0, 0, *shot.size), "and no empty room round it"
    # The same file as the button in Make gives, for both papers.
    for paper in ("letter", "a4"):
        page = client.post(f"/api/parts/{part['id']}/sheets/pdf", json={"values": {}, "paper": paper})
        assert same(page.content) == same(by[f"files/cut-list-{paper}.pdf"].data)
    # A stranger's printer is another one: no presets of whoever made it, and no start code.
    with zipfile.ZipFile(io.BytesIO(by["files/print.3mf"].data)) as printed:
        assert not [n for n in printed.namelist() if "project_settings" in n or "gcode" in n.lower()]
    for file in files:
        told = file.told()
        if told["path"].endswith(".pdf"):
            with pypdfium2.PdfDocument(file.data) as pages:
                assert len(pages) >= 1
        assert re.fullmatch(r"files/[a-z0-9-]+\.[a-z0-9]+", told["path"]) and told["note"].endswith(".") and told["bytes"] and json.dumps(told)


@pytest.mark.parametrize("name, tool, tail", [("jar_labels", "cutter", "cutter/file"), ("catch_all_tray", "cnc", "cnc/file"), ("pencil_cup", "laser", "laser/file")])
def test_no_file_for_a_machine_nobody_named_and_the_buttons_own_one_after(shop, monkeypatch, name, tool, tail):
    client, conn, project = shop
    part, run = built(conn, project, name)
    files, lost = project_files.collect(conn, part, run)
    assert "svg" not in {f.kind for f in files} and lost[0][1].endswith(project_files.NOT_PICKED)
    machine = {"cutter": "Cricut Maker 3", "cnc": "Shapeoko 4 XL", "laser": "xTool S1"}[tool]
    have = {**owned.read(), "tools": [{"name": machine}]}
    monkeypatch.setattr(owned, "read", lambda **_: have)
    files, lost = project_files.collect(conn, part, run)
    (svg,) = [f for f in files if f.kind == "svg"]
    publishable(files)
    (cut,) = drawn(project_files.read(conn, part, run))[0]["cuts"]
    assert cut["tool"] == tool and len(cut["sheets"]) == 1
    assert lost == [] and svg.data == client.post(f"/api/parts/{part['id']}/{tail}", json={"values": {}, "sheet": 1}).content


def test_what_can_not_be_made_is_named_and_the_rest_goes_on(shop):
    _, conn, _ = shop
    project = db.create_project(conn, "Mixed")
    db.create_part(conn, project, "stand", MIXED)
    files, lost = project_files.collect(conn, *built(conn, project, "stand"))
    assert [why for what, why in lost if what == "Files for the cutting service"] and all("Half plate" in why for _, why in lost), lost
    assert {f.kind for f in files} == {"dxf", "true-size", "steps"}, "and no shopping list with nothing to shop for"
    assert [f.about["for"] for f in files if f.kind in ("dxf", "true-size")] == [["Good plate"]] * 3


def test_nothing_from_a_build_that_is_not_the_design_any_more(shop):
    _, conn, project = shop
    part, run = built(conn, project, "vise_plate")
    with pytest.raises(project_files.Refused, match="isn't built yet"):
        project_files.collect(conn, part, None)
    design = project_files.read(conn, part, run)
    assert project_files.unchanged(conn, design)
    db.add_revision(conn, part["id"], PLATE.replace("120", "130"))
    assert not project_files.unchanged(conn, design)
    now = conn.execute("SELECT * FROM parts WHERE id = ?", (part["id"],)).fetchone()
    with pytest.raises(project_files.Refused, match="changed since it was built"):
        project_files.collect(conn, now, run)


def test_nothing_at_sizes_nobody_saved(shop, monkeypatch):
    _, conn, project = shop
    monkeypatch.setattr(typed, "not_saved", lambda *_: ["width"])
    with pytest.raises(project_files.Refused, match="aren't saved"):
        project_files.read(conn, *built(conn, project, "step_stool"))


def test_a_wired_thing_goes_together_without_nurb(shop):
    _, conn, _ = shop
    project, _ = folder.import_folder(conn, PLANT)
    part, run = built(conn, project, "thirsty_plant")
    design = project_files.read(conn, part, run)
    files, lost = [], []
    project_files._code(design, lambda called, end, kind, label, note, data, **about: files.append((label, data.decode())), lost.append)
    files = dict(files)
    for name, text in files.items():
        published.look("code", f"code/{name}", text.encode())
    (board,) = design.boards
    given = consent.bundle(conn, project, board["code"], next(row["signals"] for row in project_files.circuit.told(design.stats["_circuit"], {})["programs"]))["files"]
    assert files == {"code.py": f"# Starts {board['code']}.py, which is the program.\nimport {board['code']}\n", **given}, "what nurb itself would put on"
    assert programs.WIRING_MARK in files["wiring.py"]
    wires = project_pages.wiring(design)
    assert len(wires) == len(design.stats["_circuit"]["joins"]) and [row["n"] for row in wires] == list(range(1, len(wires) + 1))
    assert "pump under water" in wires[-1]["where"], "nobody lets it run dry"
    published.look("wiring", "files/wiring.pdf", project_pages.wiring_pdf(design, wires, design.title))
    # On a page with room the boards are there twice, and one that is too small gets the larger picture on a page of its own.
    table = wiring_steps.of(design.plans["wires"]).map
    assert wiring_picture.whole(table, 470, 500)[1] is None
    assert wiring_picture.whole(table, 200, 180)[1](700, 460).size == (700, 460)
    steps = design.together.steps()
    alone = project_files.without_nurb(steps, design.boards)
    said = " ".join(" ".join(str(step.get(k, "")) for k in ("text", "more", "on_paper")) for step in alone)
    assert "nurb" not in said and "CIRCUITPY" in said and "circuitpython.org/board/clue_nrf52840_express" in said
    numbers = [int(step["heading"]) for step in alone if step["heading"].isdigit()]
    assert numbers == list(range(1, len(numbers) + 1))
    # Whoever plugs it in for the code unplugs it before the next wire, and nobody unplugs what isn't in.
    plugs = [("in" if step.get("code") else "out") for step in alone if step.get("code") or step.get("check")]
    assert plugs == ["in", "out"]
    plan, size = drawn(design)
    starts = {one["title"]: plan["steps"][one["from"] - 1] for one in plan["chapters"]}
    assert list(starts) == ["The wires", "The code", "Putting it together", "Water and power"] and plan["chapters"][0]["from"] == 1
    assert starts["The code"]["title"] == "Put the code on the board" and starts["Water and power"]["title"].startswith("Fill ")
    [know] = [step for step in plan["steps"] if "notes" in step]
    assert know["notes"][0]["title"] == "What may get wet?" and "say" not in know, "the questions stand by themselves"
    assert "nurb" not in json.dumps({**plan, "nurb": 1}).replace('"nurb": 1', "") and size < 3_000_000
    assert all(its.get("dark") for name, its in plan["pictures"].items() if name.startswith("wiring")) and plan["home"]
    assert any("open this step in nurb" in step.get("on_paper", "") for step in steps), "the ones in nurb stay as they were"


def test_magnets_that_go_in_before_the_wires_have_a_chapter():
    plan = lambda first: [{"title": "Push 4 magnets into the box"}] * first + [{"title": "Red wire", "chapter": "The wires"}] + [{"title": "Lid", "chapter": "Putting it together"}] + [{"title": "Screw"}] * 10  # noqa: E731
    assert [one["from"] for one in project_plan._chapters(plan(0))] == [1, 2]
    assert project_plan._chapters(plan(1)) == [{"title": "First", "from": 1}, {"title": "The wires", "from": 2}, {"title": "Putting it together", "from": 3}]


def test_a_step_with_too_many_names_for_a_heading_keeps_its_plan():
    long = "Put the hanging rail in " + ", ".join(f"the ridge spacer {n}" for n in range(20))
    title, rest = project_plan._headed(long, "Then add 2 hangers.")
    assert len(title) <= published_plan.NAMED and title.endswith("…") and rest == f"{long}. Then add 2 hangers."
    assert project_plan._headed("Add the lid", "Turn it.") == ("Add the lid", "Turn it.")


def test_a_step_says_once_where_a_pin_is():
    assert project_plan.once("Hold it up. Push it onto the pin next to GP4.", "GP4, between GP3 and GP5") == "Hold it up. Push it onto the GP4 pin, between GP3 and GP5."
    assert project_plan.once("Loosen the screw.", "GND, at the left end") == "Loosen the screw. GND, at the left end."
    assert project_plan.once("Loosen the screw.", "GND") == "Loosen the screw."


def test_a_page_without_one_of_its_lines_is_no_page():
    groups = [{"title": "Buy", "rows": [{"count": 2, "name": f"Screw {n}", "note": "", "link": None, "shot": None} for n in range(60)]}]
    data = project_pages.shopping_pdf(groups, "Rack")
    with pypdfium2.PdfDocument(data) as pages:
        assert len(pages) == 2
    with pytest.raises(project_files.Refused, match="without “Bolt 7”"):
        project_pages._verify(data, ["Screw 7", "Bolt 7"])


def test_a_fraction_in_a_name_is_on_the_page_as_nurb_writes_it():
    groups = [{"title": "Buy", "rows": [{"count": 58, "name": "#8 × 2½ in flat head wood screw", "note": "", "link": None, "shot": None}]}]
    with pypdfium2.PdfDocument(project_pages.shopping_pdf(groups, "Bench")) as doc:
        assert "2-1/2 in" in doc[0].get_textpage().get_text_range()


def test_work_inside_of_work_leaves_the_outer_one_heard():
    said = []
    with progress.heard(lambda what: said.append(("plan", what and what["doing"]))):
        with progress.heard(lambda what: said.append(("steps", what and what["doing"]))):
            progress.say("ordering")
        progress.say("picturing", None, 1, 2)
    progress.say("picturing", None, 2, 2)
    assert said == [("steps", "ordering"), ("steps", None), ("plan", "picturing"), ("plan", None)]


def test_a_picture_of_the_thing_has_what_the_design_colors_and_no_place(tmp_path):
    source = """from nurb import *
from nurb.assembly import obstacle

@assembly
def stand():
    return [Box(20, 20, 20), %s]
"""
    sizes = {}
    for name, shown in (("alone", ""), ("plain", "obstacle(Pos(60, 0, 0) * Box(40, 40, 40), 'Fence')"), ("desk", "obstacle(add_color(Pos(0, 0, -15) * Box(200, 200, 5), '#c9b79c'), 'Your desk')"), ("jar", "obstacle(add_color(Pos(60, 0, 0) * Box(40, 40, 40), '#9cc3dc'), 'Your jar')")):
        (tmp_path / name / "parts").mkdir(parents=True)
        (tmp_path / name / "parts" / "stand.py").write_text(source % shown)
        made = engine_run._build_in_process(tmp_path / name, "stand", {})
        assert made["error"] is None, made["error"]
        with Image.open(io.BytesIO(share.cutout(made["glb_bytes"]))) as shot:
            sizes[name] = shot.size
    assert sizes["alone"] == sizes["plain"] == sizes["desk"] != sizes["jar"]


def test_a_long_note_keeps_whole_sentences():
    note = " ".join(["For 1/8 in birch plywood, 0.118 in thick.", *["Engrave black, cut red first."] * 19])
    short = project_files._short(note)
    assert 370 < len(short) <= 400 and short.endswith("first.") and note.startswith(short)


def test_two_boards_have_files_of_their_own():
    boards = [{"device": d, "runs": "raspberry_pi_pico", "code": "lamp", "files": {"lamp.py": "import wiring\n", "wiring.py": f"# {d}\n"}} for d in ("left", "right")]
    files = {}
    design = type("Design", (), {"boards": boards})
    project_files._code(design, lambda called, end, kind, label, note, data, **about: files.update({label: (data.decode(), note)}), None)
    assert set(files) == {"lamp.py", "code_left.py", "wiring_left.py", "code_right.py", "wiring_right.py"}
    assert files["wiring_left.py"][0] == "# left\n" and "On the board it is called wiring.py." in files["wiring_left.py"][1]
    (step,) = project_files.without_nurb([{"heading": "3", "text": "Put the code on.", "code": True}], boards)
    assert step["heading"] == "1" and "Call wiring_right.py there wiring.py and code_right.py there code.py." in step["on_paper"]
