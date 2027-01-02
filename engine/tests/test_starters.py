"""The starters New part offers: finished parts that build clean, and open as a part of the person's own."""

import json
import re
import threading

import pytest

from nurb import builder, checks, db, engine_run, making, owned, raster, serve, starters


@pytest.mark.parametrize("name", list(starters.TITLES))
def test_every_starter_builds_and_reports_clean(name):
    shape = builder.build(starters.path(name))[0]
    assert checks.run(shape, checks.from_card(starters.path(name))) == []


@pytest.mark.parametrize("name", list(starters.TITLES))
def test_every_starter_has_both_pictures(name):
    for dark in (False, True):
        assert starters.picture(name, dark=dark).startswith(b"\x89PNG")


def test_every_starter_file_is_listed():
    assert sorted(starters.TITLES) == sorted(p.stem for p in starters.FOLDER.glob("*.py"))
    prints = [part for row in starters.MAKERS.values() for part in row.get("parts", ())]
    assert sorted(prints) == sorted(p.stem for p in starters.FOLDER.glob("parts/*.py"))


def test_every_starter_can_be_named_in_a_link():
    # What starterNamed in desktop/src/starterLink.ts reads.
    assert [name for name in starters.TITLES if not re.fullmatch(r"[a-z][a-z0-9_]{0,63}", name)] == []


def test_the_tools_a_starter_takes_go_by_the_names_a_person_ticks():
    known = {starters.PRINTER, *(tool["name"] for tool in owned.COMMON)}
    for row in starters.listed(everything=True):
        assert row["needs"] and {tool for any_of in row["needs"] for tool in any_of} | set(row["nice"]) <= known


@pytest.mark.parametrize("name", [name for name, row in starters.MAKERS.items() if row["needs"][0][0] in ("Laser cutter", "Cricut", "CNC machine")])
def test_a_starter_says_the_smallest_machine_that_make_gives_a_file_for(name, tmp_path):
    from nurb import cnc, cutter, laser, sheets

    ways = {"Laser cutter": ("_laser", laser.plan), "Cricut": ("_cutter", cutter.plan), "CNC machine": ("_cnc", lambda rows, have: cnc.plan(rows, have, {}))}
    (tool, least), = starters.MAKERS[name]["area"].items()
    kind, plan = ways[tool]
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / f"{name}.py").write_text(starters.source(name), encoding="utf-8")
    rows = json.dumps(engine_run._build_in_process(tmp_path, name, {})["stats"][kind])

    def refused(**row):
        try:
            plan(json.loads(rows), {"tools": [row], "materials": []})
        except sheets.Refused:
            return True
        return False

    models = next(one["models"] for one in owned.common() if one["name"] == tool)
    for model in models:
        if "reach" not in model:
            continue  # a Shaper Origin, held in the hand
        reach = sorted(float(side) for side in model["reach"]["mm"].removesuffix(" mm").split(" × "))
        fits = all(a >= b for a, b in zip(reach, sorted(least)))
        assert refused(name=model["name"]) == (not fits), model
    assert not refused(name=tool, takes=f"{least[0]} x {least[1]} mm")
    assert refused(name=tool, takes=f"{least[0] - 3} x {least[1] - 3} mm")


# Thinner and thicker sheet than the design starts from, and other sizes a person might want.
OTHERS = {
    "step_stool": [{"printed_feet": False}, {"plywood": 18.0}, {"plywood": 15.0, "printed_feet": False}, {"width": 500.0, "depth": 300.0, "height": 300.0}],
    "bolt_box": [{"thickness": 3.2}, {"thickness": 5.0}, {"length": 254.0, "depth": 152.4, "height": 101.6}, {"text": "WOOD SCREWS"}],
    "planter": [{"thickness": 18.0}, {"thickness": 17.5}, {"length": 914.4, "depth": 304.8, "height": 304.8}, {"length": 457.2, "depth": 228.6, "height": 203.2}],
    "catch_all_tray": [{"length": 355.6, "width": 228.6}, {"length": 203.2, "width": 127.0}, {"wood_thickness": 25.4, "pocket_depth": 19.05}],
    "gift_box": [{"width": 88.9, "depth": 88.9, "height": 38.1}, {"width": 63.5, "depth": 63.5, "height": 63.5}, {"width": 101.6, "depth": 63.5, "height": 38.1}],
    "tool_tote": [{"plywood": 18.0}, {"plywood": 15.0}, {"length": 609.6, "width": 254.0, "height": 330.2}, {"length": 355.6, "width": 203.2, "height": 254.0}],
    "birdhouse": [{"plywood": 18.0}, {"plywood": 15.0}, {"floor_size": 127.0, "entrance": 38.1}, {"floor_size": 88.9}],
    "pencil_cup": [{"thickness": 3.2}, {"thickness": 5.0}, {"width": 76.2, "depth": 76.2, "height": 88.9}, {"width": 127.0, "depth": 88.9, "height": 114.3}],
    "slatted_crate": [{"end_thickness": 18.0, "slat_thickness": 12.0}, {"inside_width": 254.0, "inside_length": 304.8, "inside_height": 203.2}, {"inside_width": 381.0, "inside_length": 508.0, "inside_height": 304.8}],
    "jar_labels": [{"width": 63.5, "height": 31.75}, {"width": 101.6, "height": 50.8}, {"word_1": "BROWN SUGAR"}],
    "coasters": [{"thickness": 3.2}, {"coaster_size": 101.6}, {"coaster_size": 88.9}],
}


# The first and the last of each: its next sheet, and its largest or its oddest.
@pytest.mark.parametrize("name,values", [(name, values) for name, rows in OTHERS.items() for values in (rows[0], rows[-1])[: len(rows)]])
def test_a_starter_for_other_tools_stays_clean_at_other_sizes(name, values):
    shape = builder.build(starters.path(name), values)[0]
    assert checks.run(shape, checks.from_card(starters.path(name))) == []


# Its strut, seat and foot depend on each other, so both ends of the angle count, and a back long enough for a tablet.
@pytest.mark.parametrize("values", [{"cable_slot": False}, {"angle": 50.0}, {"angle": 80.0, "cable_slot": False}, {"thickness": 8.0}, {"back_height": 180.0}], ids=str)
def test_the_phone_stand_stays_clean_at_other_sizes(values):
    shape = builder.build(starters.path("phone_stand"), values)[0]
    assert checks.run(shape, checks.from_card(starters.path("phone_stand"))) == []


@pytest.mark.parametrize("name", list(starters.MAKERS))
def test_a_starter_for_other_tools_prints_only_with_a_printer(name, tmp_path):
    row = starters.MAKERS[name]
    file = tmp_path / "parts" / f"{name}.py"
    file.parent.mkdir()
    # With no printed part beside it, the way somebody without a printer gets it.
    file.write_text(starters.source(name, without=[starters.PRINTER]), encoding="utf-8")
    shape = builder.build(file)[0]
    scene = getattr(shape, "_nurb_scene", None)
    assert builder.printing(scene) == [] if scene else making.of(shape)
    assert starters.placed(name, without=[starters.PRINTER]) == []
    assert [part for part, _, _ in starters.placed(name)] == list(row.get("parts", ()))


def test_a_starter_fills_the_new_part_and_a_second_one_gets_its_own_name(tmp_path, monkeypatch):
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect(check_same_thread=False)
    project_id = db.create_project(conn, "folder", folder=True)
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=routes))

    listed = client.get("/api/starters").json()["starters"]
    assert [s["name"] for s in listed] == list(starters.STARTERS)
    assert client.get(listed[0]["picture_url"]).headers["content-type"] == "image/png"

    url = f"/api/projects/{project_id}/starters"
    assert client.post(url, json={"name": "name_tag"}).json() == {"part": "name_tag"}
    assert client.post(url, json={"name": "name_tag"}).json() == {"part": "name_tag_2"}
    assert client.post(url, json={"name": "nope"}).status_code == 400

    parts = {p["name"]: p for p in client.get(f"/api/projects/{project_id}").json()["parts"]}
    assert parts["name_tag"]["title"] == "Name keychain"
    assert parts["name_tag"]["build"]["status"] == "ok"
    # The person picked it, so nothing in the conversation says the agent did.
    assert client.get(f"/api/projects/{project_id}").json()["messages"] == []
    while engine_run.take_rebuild():
        pass


def test_a_starter_fills_a_waiting_draft_in_place(tmp_path, monkeypatch):
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect(check_same_thread=False)
    project_id = db.create_project(conn, "new part")
    draft, _ = db.create_draft_part(conn, project_id)
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=routes))

    assert client.post(f"/api/projects/{project_id}/starters", json={"name": "phone_stand"}).json() == {"part": "phone_stand"}
    project = client.get(f"/api/projects/{project_id}").json()
    assert [(p["id"], p["name"], p["title"]) for p in project["parts"]] == [(draft, "phone_stand", "Phone stand")]
    assert not [m for m in project["messages"] if m["role"] == "assistant"]
    while engine_run.take_rebuild():
        pass


@pytest.mark.parametrize("without,parts", [([], {"step_stool", "step_stool_foot"}), (["3D printer"], {"step_stool"})])
def test_the_step_stool_opens_with_its_feet_or_without_a_printer(tmp_path, monkeypatch, without, parts):
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect(check_same_thread=False)
    project_id = db.create_project(conn, "new part")
    db.create_draft_part(conn, project_id)
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=routes))

    # The card shows what this person gets: red feet, or none.
    shown = client.get("/starters/step_stool.png", params={"without": without}).content
    assert shown == starters.picture("step_stool", without=without)
    assert (shown == starters.picture("step_stool")) == (not without)
    assert client.get("/starters/step_stool.png", params={"without": without, "theme": "dark"}).content == starters.picture("step_stool", dark=True, without=without)
    sent = {"name": "step_stool", "without": without}
    assert client.post(f"/api/projects/{project_id}/starters", json=sent).json() == {"part": "step_stool"}
    project = client.get(f"/api/projects/{project_id}").json()
    assert {p["name"] for p in project["parts"]} == parts
    build = next(p for p in project["parts"] if p["name"] == "step_stool")["build"]
    assert build["status"] == "ok" and build["findings"] == []
    assert build["stats"]["making"]["printed"] == (0 if without else 4)
    while engine_run.take_rebuild():
        pass


def test_only_a_print_is_outlined_in_the_print_s_red():
    import io

    import numpy as np
    from PIL import Image

    def red(name, without=()):
        pixels = np.asarray(Image.open(io.BytesIO(starters.picture(name, without=without))).convert("RGBA")).reshape(-1, 4)
        return int((pixels == (*raster.EDGE, 255)).all(axis=1).sum())

    # Wood and card have a darker shade of their own color, and the feet are still a print.
    assert red("step_stool") and red("slide_lid_box")
    assert not red("step_stool", without=[starters.PRINTER])
    assert not any(red(name) for name in starters.MAKERS if name != "step_stool")


@pytest.mark.parametrize("name", list(starters.MAKERS))
def test_every_size_of_a_starter_for_other_tools_can_be_said_in_inches(name):
    from nurb import units

    sizes = [p["name"] for p in builder.build(starters.path(name))[1] if type(p["default"]) is float]
    assert sizes and set(units.written(starters.source(name))) == set(sizes)


GLUED = {"step_stool": "Wood glue", "bolt_box": "Wood glue", "planter": "Waterproof wood glue", "gift_box": "Glue", "tool_tote": "Wood glue", "pencil_cup": "Wood glue", "slatted_crate": "Wood glue", "coasters": "Wood glue"}


@pytest.mark.parametrize("name", list(starters.MAKERS))
def test_a_starter_lists_the_glue_it_needs_and_one_kind_of_screw_at_most(name, tmp_path):
    (tmp_path / "parts").mkdir()
    for part, source in [(name, starters.source(name)), *((part, source) for part, _, source in starters.placed(name))]:
        (tmp_path / "parts" / f"{part}.py").write_text(source, encoding="utf-8")
    rows = engine_run._build_in_process(tmp_path, name, {})["stats"]["making"]["rows"]
    assert [row["name"] for row in rows if "glue" in row["name"].lower()] == ([GLUED[name]] if name in GLUED else [])
    assert len([row for row in rows if row["how"] == "bought" and "screw" in row["name"]]) <= 1


@pytest.mark.parametrize("name", list(starters.MAKERS))
def test_a_starter_in_inches_says_no_size_in_mm(name):
    assert not re.search(r"\d ?mm\b", starters.source(name))
