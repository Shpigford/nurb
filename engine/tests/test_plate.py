"""A folder's print plate: its parts laid out in rows, split across plates when asked."""

import collections
import io
import json
import threading
import zipfile

import pytest
import trimesh

from nurb import builder, db, mcp_server

BASE = "http://127.0.0.1:7373"

TILE = """from nurb import *


@part
def tile(size=40.0):
    return Box(size, size, 3)
"""

SLAB = """from nurb import *


@part
def slab():
    return Box(300, 20, 3)
"""


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    conn.close()


def write(conn, project_id, name, source):
    result = mcp_server.dispatch(
        conn, "write_part_source", {"project_id": project_id, "part_name": name, "source": source}, BASE
    )
    assert result.is_error is False, result.content[0].text


@pytest.fixture
def client(conn):
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import serve

    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    return TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))


def a_folder(conn, bed=(100, 100, 100)):
    project_id = db.create_project(conn, "Tiles", folder=True)
    db.set_printer(conn, project_id, f"bed = [{bed[0]}, {bed[1]}, {bed[2]}]\n")
    write(conn, project_id, "tile", TILE)
    return project_id


def boxes(n, size=40):
    from build123d import Box

    return [(f"b{i}", Box(size, size, 3)) for i in range(n)]


def test_rows_leave_the_band_a_printer_keeps_clear_along_its_front():
    bed = (100, 100, 100)
    # A 20 mm band leaves 80 of the 100: two 40 mm rows no longer fit one plate.
    split = builder.plates(boxes(8), bed, split=True, front=20)
    assert [len(p) for p in split] == [2, 2, 2, 2]
    for plate in split:
        assert min(s.bounding_box().min.Y for _, s in plate) >= -bed[1] / 2 + 20 - 1e-6
        assert all(builder.on_plate(s, bed) for _, s in plate)
    # Unsplit, the set starts at the band and what does not fit hangs off the back.
    (one,) = builder.plates(boxes(8), bed, front=20)
    assert min(s.bounding_box().min.Y for _, s in one) == pytest.approx(-bed[1] / 2 + 20)
    assert sum(builder.on_plate(s, bed) for _, s in one) == 2
    # A piece the band leaves too little room for still fits the bed, so it stays on it.
    (deep,) = builder.plates(boxes(1, size=90), bed, split=True, front=20)
    ((_, piece),) = deep
    assert builder.on_plate(piece, bed)
    assert piece.bounding_box().max.Y == pytest.approx(bed[1] / 2)
    # Two rows that only fit by reaching into the band need another plate instead.
    (rows,) = builder.plates(boxes(4), bed, front=20)
    assert not all(builder.on_plate(s, bed) for _, s in rows)


def test_rows_wrap_at_the_width_and_split_at_the_depth():
    bed = (100, 100, 100)
    # Two 40mm boxes to a row on a 100mm bed, two rows deep: eight is two plates.
    (one,) = builder.plates(boxes(8), bed)
    assert sum(builder.on_plate(s, bed) for _, s in one) == 4
    split = builder.plates(boxes(8), bed, split=True)
    assert [len(p) for p in split] == [4, 4]
    assert all(builder.on_plate(s, bed) for plate in split for _, s in plate)


def test_a_plate_is_centred_on_the_origin():
    (plate,) = builder.plates(boxes(2), (100, 100, 100))
    lo = min(s.bounding_box().min.X for _, s in plate)
    hi = max(s.bounding_box().max.X for _, s in plate)
    assert round(lo + hi, 6) == 0


def test_the_plate_lists_the_folder_parts_once_each_by_default(conn, client):
    project_id = a_folder(conn)
    laid = client.get(f"/api/projects/{project_id}/plate").json()
    assert [(i["name"], i["count"], i["on"]) for i in laid["items"]] == [("tile", 1, True)]
    assert laid["bed"] == [100, 100] and laid["needed"] == 1
    [plate] = laid["plates"]
    assert plate["pieces"] == [{"name": "tile", "on": True}]
    glb = client.get(plate["glb_url"])
    assert glb.status_code == 200
    assert set(trimesh.load(io.BytesIO(glb.content), file_type="glb").geometry) == {"part"}


def test_too_many_hang_off_until_split_and_export_waits_for_the_choice(conn, client):
    project_id = a_folder(conn)
    part_id = db.parts_of(conn, project_id)[0]["id"]
    laid = client.post(f"/api/projects/{project_id}/plate", json={"parts": {part_id: {"count": 6}}}).json()
    [plate] = laid["plates"]
    assert [p["on"] for p in plate["pieces"]].count(False) == 2
    assert laid["needed"] == 2
    # What hangs off is drawn as a stand-in, never as the part.
    shown = trimesh.load(io.BytesIO(client.get(plate["glb_url"]).content), file_type="glb")
    assert set(shown.geometry) == {"part", "context"}
    refused = client.post(f"/api/projects/{project_id}/plate/export", json={"plate": 0})
    assert refused.status_code == 409 and "Split them" in refused.json()["error"]

    laid = client.post(f"/api/projects/{project_id}/plate", json={"split": True}).json()
    assert [len(p["pieces"]) for p in laid["plates"]] == [4, 2]
    second = client.post(f"/api/projects/{project_id}/plate/export", json={"plate": 1})
    assert second.status_code == 200
    assert second.headers["content-disposition"] == 'attachment; filename="tiles_plate_2.3mf"'
    assert second.headers["x-nurb-print-settings"].startswith("2 parts on this plate")
    model = zipfile.ZipFile(io.BytesIO(second.content)).read("3D/3dmodel.model").decode()
    assert model.count("<item ") == 2


def test_a_part_left_off_or_set_to_none_is_not_on_the_plate(conn, client):
    project_id = a_folder(conn)
    write(conn, project_id, "lid", TILE.replace("tile", "lid"))
    tile, lid = sorted(db.parts_of(conn, project_id), key=lambda r: r["name"] != "tile")
    laid = client.post(f"/api/projects/{project_id}/plate", json={"parts": {lid["id"]: {"on": False}, tile["id"]: {"count": 2}}}).json()
    assert [p["name"] for p in laid["plates"][0]["pieces"]] == ["tile", "tile"]
    # Left off keeps its count for when it goes back on.
    assert {i["name"]: (i["count"], i["on"]) for i in laid["items"]} == {"tile": (2, True), "lid": (1, False)}
    laid = client.post(f"/api/projects/{project_id}/plate", json={"parts": {tile["id"]: {"count": 0}}}).json()
    assert laid["plates"] == []
    assert client.post(f"/api/projects/{project_id}/plate/export", json={"plate": 0}).status_code == 409


def test_a_part_bigger_than_the_bed_stays_off_and_says_so(conn, client):
    project_id = a_folder(conn)
    write(conn, project_id, "slab", SLAB)
    laid = client.get(f"/api/projects/{project_id}/plate").json()
    assert {i["name"]: i["too_big"] for i in laid["items"]} == {"tile": False, "slab": True}
    assert [p["name"] for p in laid["plates"][0]["pieces"]] == ["tile"]


def test_a_plate_survives_a_rename_of_its_part(conn, client):
    project_id = a_folder(conn)
    part_id = db.parts_of(conn, project_id)[0]["id"]
    client.post(f"/api/projects/{project_id}/plate", json={"parts": {part_id: {"count": 3}}})
    db.rename_part(conn, part_id, "square")
    [item] = client.get(f"/api/projects/{project_id}/plate").json()["items"]
    assert (item["name"], item["count"]) == ("square", 3)


def test_a_bad_count_is_refused_with_a_sentence(conn, client):
    project_id = a_folder(conn)
    part_id = db.parts_of(conn, project_id)[0]["id"]
    refused = client.post(f"/api/projects/{project_id}/plate", json={"parts": {part_id: {"count": -1}}})
    assert refused.status_code == 400 and "whole number" in refused.json()["error"]
    assert json.loads(conn.execute("SELECT plate FROM projects WHERE id = ?", (project_id,)).fetchone()[0] or "{}") == {}


def test_editing_one_part_rebuilds_only_that_part_for_the_plate(tmp_path, monkeypatch):
    from nurb import engine_run

    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "tile.py").write_text(TILE)
    (tmp_path / "parts" / "lid.py").write_text(TILE.replace("tile", "lid"))
    built = []
    solid = engine_run._solid
    monkeypatch.setattr(engine_run, "_solid", lambda root, name, *rest, **more: built.append(name) or solid(root, name, *rest, **more))
    monkeypatch.setattr(engine_run, "_plate_shapes", {})
    items, names = [("tile", 1), ("lid", 1)], ["tile", "lid"]
    engine_run._plate_in_process(tmp_path, items, names)
    engine_run._plate_in_process(tmp_path, [("tile", 3), ("lid", 1)], names)
    assert built == ["tile", "lid"]
    (tmp_path / "parts" / "lid.py").write_text(TILE.replace("tile", "lid").replace("40.0", "30.0"))
    engine_run._plate_in_process(tmp_path, items, names)
    assert built == ["tile", "lid", "lid"]


def test_split_plates_keep_parts_in_one_color_together(tmp_path):
    from nurb import engine_run

    (tmp_path / "parts").mkdir()
    for name, color in (("red_a", "#ff0000"), ("blue", "#0000ff"), ("red_b", "#ff0000")):
        source = TILE.replace("tile", name).replace("return Box(size, size, 3)", f'return add_color(Box(size, size, 3), "{color}")')
        (tmp_path / "parts" / f"{name}.py").write_text(source)
    (tmp_path / "printer.toml").write_text("bed = [100, 100, 100]\n")
    # Four 40 mm tiles to a 100 mm plate. In name order the first plate would hold
    # both colors; grouped, each plate prints in one.
    items = [("red_a", 2), ("blue", 2), ("red_b", 2)]
    laid = engine_run._plate_in_process(tmp_path, items, [n for n, _ in items], split=True)
    names = [[p["name"] for p in plate["pieces"]] for plate in laid["plates"]]
    assert names == [["red_a", "red_a", "red_b", "red_b"], ["blue", "blue"]]


def test_the_plate_lists_parts_in_the_order_people_read_numbers(conn, client):
    project_id = a_folder(conn)
    write(conn, project_id, "bin_100", TILE.replace("tile", "bin_100"))
    write(conn, project_id, "bin_30", TILE.replace("tile", "bin_30"))
    items = client.get(f"/api/projects/{project_id}/plate").json()["items"]
    assert [i["name"] for i in items] == ["bin_30", "bin_100", "tile"]


def call(conn, name, args, deadline=None):
    result = mcp_server.dispatch(conn, name, args, BASE, deadline=deadline)
    return result.is_error, json.loads(result.content[0].text) if not result.is_error else result.content[0].text


def test_the_agent_sets_counts_by_name_and_reads_the_plate_back(conn):
    project_id = a_folder(conn)
    failed, laid = call(conn, "set_plate", {"project_id": project_id, "parts": [{"part_name": "tile", "count": 3}]})
    assert not failed
    assert laid["parts"] == [{"part_name": "tile", "count": 3, "on": True}]
    assert laid["plates"] == [{"plate": 1, "pieces": {"tile": 3}}] and laid["bed_mm"] == [100, 100]
    # The page reads what the agent set.
    assert db.plate_of(conn, project_id)["parts"][db.parts_of(conn, project_id)[0]["id"]]["count"] == 3
    failed, read = call(conn, "read_plate", {"project_id": project_id})
    assert (failed, read["plates"]) == (False, laid["plates"])


def test_the_agent_is_told_when_the_set_does_not_fit_and_to_ask(conn):
    project_id = a_folder(conn)
    _, laid = call(conn, "set_plate", {"project_id": project_id, "parts": [{"part_name": "tile", "count": 6}]})
    assert laid["plates"][0]["past_edge"] == 2
    assert "splitting would take 2 plates" in laid["fits"] and "Ask the person" in laid["fits"]
    _, split = call(conn, "set_plate", {"project_id": project_id, "split": True})
    assert [p["pieces"] for p in split["plates"]] == [{"tile": 4}, {"tile": 2}] and "fits" not in split


def test_a_part_the_project_does_not_have_is_refused_by_name(conn):
    project_id = a_folder(conn)
    failed, said = call(conn, "set_plate", {"project_id": project_id, "parts": [{"part_name": "lid", "count": 2}]})
    assert failed and "no part called lid" in said


def test_a_part_inside_an_assembly_is_refused_in_words(conn):
    project_id = a_folder(conn)
    write(conn, project_id, "pair", "from nurb import *\n\n\n@part\ndef pair():\n    return use(\"tile\") + Pos(50, 0, 0) * use(\"tile\")\n")
    failed, said = call(conn, "set_plate", {"project_id": project_id, "parts": [{"part_name": "tile", "count": 2}]})
    assert failed and "inside an assembly" in said


def test_a_slow_first_layout_answers_in_time_and_keeps_going(conn, monkeypatch):
    import threading
    import time

    from nurb import engine_run

    project_id = a_folder(conn)
    release = threading.Event()
    real = engine_run.plate_geometry

    def slow(*args, **kwargs):
        release.wait(10)
        return real(*args, **kwargs)

    monkeypatch.setattr(engine_run, "plate_geometry", slow)
    monkeypatch.setattr(mcp_server, "PLATE_MARGIN_SECONDS", 0)
    failed, said = call(conn, "read_plate", {"project_id": project_id}, deadline=time.monotonic() + 1)
    assert not failed and "read_plate again" in said["laying_out"]
    assert said["parts"] == [{"part_name": "tile", "count": 1, "on": True}]
    release.set()
    _, laid = call(conn, "read_plate", {"project_id": project_id})
    assert laid["plates"] == [{"plate": 1, "pieces": {"tile": 1}}]


def test_the_whole_set_goes_to_a_slicer_only_when_one_can_arrange_it(conn, client):
    # A bed with no printer named has no slicer to embed settings, so no arranger.
    project_id = a_folder(conn)
    laid = client.get(f"/api/projects/{project_id}/plate").json()
    assert laid["arranger"] is None
    refused = client.post(f"/api/projects/{project_id}/plate/export", json={"plate": "all"})
    assert refused.status_code == 409 and "Export the plates one at a time" in refused.json()["error"]


def test_a_project_file_says_how_many_plates_the_slicer_made():
    from nurb import engine_run

    plain = io.BytesIO()
    with zipfile.ZipFile(plain, "w") as bundle:
        bundle.writestr("3D/3dmodel.model", "<model/>")
    assert engine_run._plates_in(plain.getvalue()) is None
    project = io.BytesIO()
    with zipfile.ZipFile(project, "w") as bundle:
        bundle.writestr("Metadata/model_settings.config", "<config><plate></plate><plate></plate></config>")
    assert engine_run._plates_in(project.getvalue()) == 2


def test_one_plate_says_when_the_slicer_needed_more(monkeypatch):
    # The rows know the bed's size but not the corner a printer keeps clear, so the
    # slicer can split what fit on screen, and the person should hear it.
    from nurb import engine_run

    def project(plates):
        out = io.BytesIO()
        with zipfile.ZipFile(out, "w") as bundle:
            bundle.writestr("Metadata/model_settings.config", "<config>" + "<plate></plate>" * plates + "</config>")
        return out.getvalue()

    for plates, said in ((2, "3 parts on this plate, the slicer needed 2 plates for it"), (1, "3 parts on this plate")):
        monkeypatch.setattr(engine_run, "_on_worker", lambda *_: {"bytes": project(plates), "note": "3 parts on this plate", "finish": None, "filename": "x.3mf"})
        _, _, note = engine_run.plate_geometry("db", "p", [], [], split=True, fmt="3mf", plate=1)
        assert note == said


@pytest.mark.parametrize("installed_slicer", [{"printer": "Bambu Lab P1S"}], indirect=True)
def test_a_slicer_arranges_an_overflowing_set_onto_its_own_plates(installed_slicer, conn, client):
    project_id = db.create_project(conn, "Bins", folder=True)
    db.set_printer(conn, project_id, 'profile = "bambu_p1s"\n')
    write(conn, project_id, "tile", TILE.replace("size=40.0", "size=120.0"))
    part_id = db.parts_of(conn, project_id)[0]["id"]
    laid = client.post(f"/api/projects/{project_id}/plate", json={"parts": {part_id: {"count": 5}}}).json()
    assert laid["arranger"] in ("BambuStudio", "OrcaSlicer")
    sent = client.post(f"/api/projects/{project_id}/plate/export", json={"plate": "all"})
    assert sent.status_code == 200, sent.text
    assert sent.headers["content-disposition"] == 'attachment; filename="bins.3mf"'
    assert "arranged onto 2 plates" in sent.headers["x-nurb-print-settings"]


def test_parts_in_different_materials_get_their_own_filament_slots(conn, client):
    # The bracket in ASA, the tile in the project's PETG: one 3MF, a filament each.
    project_id = db.create_project(conn, "Mixed", folder=True)
    db.set_printer(conn, project_id, 'bed = [200, 200, 100]\nmaterial = "petg"\n')
    write(conn, project_id, "tile", TILE)
    write(conn, project_id, "bracket", TILE.replace("def tile", "def bracket"))
    mcp_server.dispatch(conn, "set_printer", {"project_id": project_id, "part_name": "bracket", "material": "asa"}, BASE)
    sent = client.post(f"/api/projects/{project_id}/plate/export", json={"plate": 0})
    assert sent.status_code == 200, sent.text
    with zipfile.ZipFile(io.BytesIO(sent.content)) as bundle:
        assignments = bundle.read("Metadata/model_settings.config").decode()
    # On the object itself: Bambu Studio drops a lone part's own slot.
    assert '">\n    <metadata key="extruder" value="2"/>' in assignments
    assert "on their own filaments" in sent.headers["x-nurb-print-settings"]


def test_by_material_gives_each_material_slots_after_the_last():
    from build123d import Box

    plain, other = Box(10, 10, 3), Box(10, 10, 3)
    plain.label, other.label = "tile", "bracket"
    entries, colors, kinds = builder.by_material([plain, other], ["petg", "asa"])
    assert colors == [None, None] and kinds == ["petg", "asa"]
    assert [[slot for slot, _, _ in e] for e in entries] == [[1], [2]]


def test_a_card_material_the_checks_do_not_know_falls_to_the_project_s(tmp_path):
    from nurb import checks, engine_run

    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "knob.md").write_text('```toml\n[printer]\nmaterial = "unknown"\n```\n')
    assert engine_run._part_material(tmp_path, "knob", checks.Context(material="petg")) == "petg"


def workshop_plate(conn):
    from nurb import machines, workshop

    workshop.add_workshop_printer("bambu_x1c")
    workshop.add_workshop_printer("bambu_a1_mini")
    big, small = [m["id"] for m in machines.listed()]
    workshop.edit_machine(small, {"nozzle": "0.6"})
    pid = db.create_project(conn, "Tiles", 'profile = "bambu_x1c"\n', folder=True)
    write(conn, pid, "tile", TILE)
    write(conn, pid, "lid", TILE.replace("def tile", "def lid"))
    return pid, big, small


def test_assignments_survive_count_changes_and_can_follow_the_project_again(conn, client):
    pid, big, small = workshop_plate(conn)
    args = {"project_id": pid}
    failed, result = call(conn, "set_plate", {**args, "parts": [
        {"part_name": "tile", "machine_id": small}, {"part_name": "lid", "machine_id": big},
    ]})
    assert not failed, result
    assert [(p["machine_id"], p["bed_mm"], p["pieces"]) for p in result["plates"]] == [
        (big, [256, 256], {"lid": 1}), (small, [180, 180], {"tile": 1}),
    ]
    _, changed = call(conn, "set_plate", {**args, "parts": [{"part_name": "tile", "count": 2}]})
    assert changed["plates"][1]["pieces"] == {"tile": 2}
    _, filtered = call(conn, "read_plate", {**args, "machine_id": small})
    assert [p["part_name"] for p in filtered["parts"]] == ["tile"]
    assert filtered["plates"] == [{**changed["plates"][1], "plate": 1}]
    path = f"/api/projects/{pid}/plate"
    scoped = client.get(path, params={"machine_id": small}).json()
    assert [row["name"] for row in scoped["items"]] == ["tile"]
    first, second = client.get(path).json()["plates"]
    assert first["glb_url"] != second["glb_url"]
    assert all(client.get(p["glb_url"]).status_code == 200 for p in (first, second))
    legacy = client.post(path + "/export", json={"plate": 0})
    assert legacy.status_code == 409 and "Update nurb" in legacy.json()["error"]
    before = db.plate_of(conn, pid)
    failed, _ = call(conn, "set_plate", {**args, "machine_id": "gone", "parts": [{"part_name": "tile"}]})
    assert failed and db.plate_of(conn, pid) == before
    _, reset = call(conn, "set_plate", {**args, "machine_id": None, "parts": [{"part_name": "tile"}]})
    assert reset["plates"][0]["pieces"] == {"lid": 1, "tile": 2}


@pytest.mark.parametrize("dimensions", ["220, 10, 3", "10, 10, 220"])
def test_oversize_names_only_printers_with_room(conn, dimensions):
    pid, big, small = workshop_plate(conn)
    write(conn, pid, "slab", SLAB.replace("300, 20, 3", dimensions))
    args = {"project_id": pid, "parts": [{"part_name": "slab"}]}
    _, result = call(conn, "set_plate", {**args, "machine_id": small})
    slab = next(p for p in result["parts"] if p["part_name"] == "slab")
    assert slab["left_off"] == "bigger than the bed" and slab["fits"] == ["X1C"]
    _, moved = call(conn, "set_plate", {**args, "machine_id": big})
    assert moved["plates"][0]["pieces"]["slab"] == 1


@pytest.mark.parametrize("installed_slicer", [{"printer": "Bambu Lab A1 mini"}], indirect=True)
def test_each_export_carries_its_printer_and_nozzle(installed_slicer, conn, client):
    pid, big, small = workshop_plate(conn)
    path = f"/api/projects/{pid}/plate"
    tile = next(r["id"] for r in db.parts_of(conn, pid) if r["name"] == "tile")
    client.post(path, json={"parts": {tile: {"machine_id": small}}})
    for mid, name, model, nozzle in [
        (big, "tiles_x1c", "Bambu Lab X1 Carbon", "0.4"),
        (small, "tiles_a1_mini", "Bambu Lab A1 mini", "0.6"),
    ]:
        sent = client.post(path + "/export", json={"plate": 0, "machine_id": mid})
        assert sent.status_code == 200, sent.text
        assert f'"{name}.3mf"' in sent.headers["content-disposition"]
        with zipfile.ZipFile(io.BytesIO(sent.content)) as bundle:
            settings = json.loads(bundle.read("Metadata/project_settings.config"))
        assert settings["printer_model"] == model
        assert settings["nozzle_diameter"] == [nozzle]


def test_fit_suggestions_use_the_project_bed_override(conn):
    pid, _, small = workshop_plate(conn)
    db.set_printer(conn, pid, 'profile = "bambu_x1c"\nbed = [150,150,150]\n')
    write(conn, pid, "slab", SLAB.replace("300, 20, 3", "220, 10, 3"))
    _, result = call(conn, "set_plate", {"project_id": pid, "machine_id": small, "parts": [{"part_name": "slab"}]})
    assert next(p for p in result["parts"] if p["part_name"] == "slab")["fits"] == []


def test_similar_legacy_names_get_distinct_filenames(conn):
    from nurb import checks, plate, workshop

    checks.global_file().parent.mkdir(parents=True, exist_ok=True)
    checks.global_file().write_text('printers = ["bambu_x1c", "bambu_a1_mini"]\n')
    workshop.edit_machine("bambu_x1c", {"name": "Desk Mini"})
    workshop.edit_machine("bambu_a1_mini", {"name": "Desk-Mini"})
    plan = plate.inputs(conn, db.create_project(conn, "Tiles", folder=True))
    assert [plan.filename("Tiles", mid, 0) for mid in plan.printers] == ["tiles_desk_mini", "tiles_desk_mini_2"]


def test_export_checks_all_selected_beds_before_writing(conn, tmp_path):
    pid, big, small = workshop_plate(conn)
    _, result = call(conn, "set_plate", {
        "project_id": pid, "parts": [{"part_name": "tile", "machine_id": small, "count": 20}],
    })
    assert result["plates"][1]["past_edge"] == 4
    folder = tmp_path / "out"
    folder.mkdir()
    args = {"project_id": pid, "folder": str(folder)}
    lent = {"export_plate": lambda pid, index, mid: (b"plate", f"{mid}.3mf", None)}
    rejected = mcp_server.dispatch(conn, "export_plate", args, BASE, lent=lent)
    assert rejected.is_error and "Split them" in rejected.content[0].text
    assert not list(folder.iterdir())
    accepted = mcp_server.dispatch(conn, "export_plate", {**args, "machine_id": big}, BASE, lent=lent)
    assert not accepted.is_error and (folder / f"{big}.3mf").read_bytes() == b"plate"


def test_a_variant_can_print_on_a_different_machine_from_its_defaults(conn):
    pid, big, small = workshop_plate(conn)
    args = {"project_id": pid, "part_name": "tile"}
    failed, _ = call(conn, "save_variant", {**args, "name": "Narrow", "values": {"size": 30}})
    assert not failed
    _, laid = call(conn, "set_plate", {
        "project_id": pid, "machine_id": small,
        "parts": [{"part_name": "tile", "variant": "Narrow", "count": 2}],
    })
    assert [(p["machine_id"], p["pieces"]) for p in laid["plates"]] == [
        (big, {"lid": 1, "tile": 1}), (small, {"tile (Narrow)": 2}),
    ]


def test_grille_uses_assigned_nozzle_and_rebuilds_after_machine_edit(tmp_path, monkeypatch):
    from nurb import engine_run, machines, threemf, workshop

    root = tmp_path / "project"
    (root / "parts").mkdir(parents=True)
    (root / "parts/vent.py").write_text(
        "from nurb import *\n@part\ndef vent(): return Box(40, 30, 2) - grille(40, 30, 4, cell=5)\n"
    )
    monkeypatch.setattr(engine_run, "_plate_shapes", {})
    workshop.add_workshop_printer("bambu_a1")
    workshop.add_workshop_printer("bambu_a1")
    first, second = machines.listed()
    workshop.edit_machine(second["id"], {"nozzle": "0.8"})

    def volume(target=None):
        result = engine_run._plate_in_process(root, [("vent", 1)], fmt="3mf", plate=0, target=target)
        path = tmp_path / "vent.3mf"
        path.write_bytes(result["bytes"])
        return threemf.items(path)[0][1].volume

    assigned = volume(machines.listed()[1])
    original = volume()
    assert assigned > original
    workshop.edit_machine(first["id"], {"nozzle": "0.8"})
    assert volume() == pytest.approx(assigned)
    workshop.edit_machine(first["id"], {"nozzle": "0.4"})
    assert volume() == pytest.approx(original)


def test_read_plate_names_the_pieces_on_each_plate(conn):
    project_id = db.create_project(conn, "Set", folder=True)
    db.set_printer(conn, project_id, "bed = [100, 100, 100]\n")
    for name, source in {
        "rail": "@part\ndef rail():\n    return split_for_bed(Box(150, 70, 10))\n",
        "key": "@part\ndef key():\n    return Box(20, 5, 5)\n",
        "both": "@assembly\ndef both():\n    return use('rail'), Pos(0, 80, 0) * use('key').solids()[0]\n",
    }.items():
        write(conn, project_id, name, f"from nurb import *\n\n\n{source}")
    call(conn, "set_plate", {"project_id": project_id, "split": True})
    _, laid = call(conn, "read_plate", {"project_id": project_id})
    named = sum((collections.Counter(p["made_of"]["both"]) for p in laid["plates"] if "both" in p.get("made_of", {})), collections.Counter())
    assert named == {"rail piece 1": 1, "rail piece 2": 1, "key": 1}
