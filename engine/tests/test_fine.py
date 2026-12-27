"""Small letters on a plate of their own, for a finer nozzle."""

import json

import pytest
from build123d import Box

from nurb import checks, db, fine, machines, mcp_server, plate, slicing, text
from test_plate import BASE, call, client, conn, write  # noqa: F401
from test_slicing import vendor

TAG = """from nurb import *


@part
def tag(words="BASIL", length=36.0):
    body = Box(length, 12, 2)
    return add_text(body, words, body.faces().sort_by(Axis.Z)[-1], style="flush", size=5, depth=0.4)
"""
BODY = """from nurb import *


@part
def body(size=60.0):
    return Box(size, size, 20)
"""


@pytest.fixture
def sizes(monkeypatch):
    have = {"sizes": ["0.2", "0.4", "0.6", "0.8"]}
    monkeypatch.setattr(slicing, "nozzle_sizes", lambda *_: have["sizes"])
    return have


@pytest.fixture
def garden(conn, sizes):  # noqa: F811
    project_id = db.create_project(conn, "Seeds", 'profile = "bambu_p1s"\n', folder=True)
    write(conn, project_id, "tag", TAG)
    write(conn, project_id, "body", BODY)
    return project_id


def tag(size, length=36, thick=2):
    body = Box(length, 12, thick)
    return text.add_text(body, "BASIL", body.faces().sort_by()[-1], style="flush", size=size, depth=0.4)


def test_only_small_pieces_a_finer_nozzle_really_helps():
    assert fine.sharper(tag(5), "pla", "0.4", "0.2")
    assert not fine.sharper(tag(8), "pla", "0.4", "0.2")  # the 0.4 draws these
    assert not fine.sharper(tag(3), "pla", "0.4", "0.2")  # and nothing draws these
    assert not fine.sharper(tag(5), "tpu", "0.4", "0.2")
    assert not fine.sharper(tag(5, length=250, thick=8), "pla", "0.4", "0.2")
    assert not fine.sharper(Box(10, 10, 1), "pla", "0.4", "0.2")


@pytest.mark.parametrize("now, have, picked", [
    ("0.4", ["0.2", "0.4", "0.6"], "0.2"), ("0.4", ["0.25", "0.3", "0.4"], "0.25"), ("0.6", ["0.2", "0.4", "0.6"], "0.4"),
    ("0.4", ["0.4", "0.6"], None), ("0.2", ["0.2", "0.4"], None), ("0.4", None, None),
])
def test_the_finer_nozzle_is_one_the_slicer_has(sizes, now, have, picked):
    sizes["sizes"] = have
    assert plate.finer_nozzle({"profile": "bambu_p1s", "nozzle": now}) == picked


def test_it_is_named_first_and_split_only_after_a_yes(conn, client, garden):  # noqa: F811
    _, before = call(conn, "read_plate", {"project_id": garden})
    assert before["small_letters"] == [{"pieces": {"tag": 1}, "sharper_with_nozzle_mm": "0.2", "own_plate": False}]
    assert [p["pieces"] for p in before["plates"]] == [{"body": 1, "tag": 1}]

    failed, after = call(conn, "set_plate", {"project_id": garden, "finer_nozzle": True})
    assert not failed, after
    assert [(p["nozzle_mm"], p["pieces"]) for p in after["plates"]] == [("0.4", {"body": 1}), ("0.2", {"tag": 1})]
    laid = client.get(f"/api/projects/{garden}/plate").json()
    assert laid["arranger"] is None
    assert {i["name"]: i["finer"] for i in laid["items"]} == {"body": False, "tag": True}
    names = [client.post(f"/api/projects/{garden}/plate/export", json={"plate": i}).headers for i in (0, 1)]
    assert ["seeds_0.4mm_nozzle.3mf" in names[0]["content-disposition"], "seeds_0.2mm_nozzle.3mf" in names[1]["content-disposition"]] == [True, True]
    assert "for the 0.2 mm nozzle" in names[1]["x-nurb-print-settings"]
    refused = client.post(f"/api/projects/{garden}/plate/export", json={"plate": "all"})
    assert refused.status_code == 409 and "two nozzle sizes" in refused.json()["error"]

    _, back = call(conn, "set_plate", {"project_id": garden, "finer_nozzle": False})
    assert [p["pieces"] for p in back["plates"]] == [{"body": 1, "tag": 1}]
    assert db.get_project(conn, garden)["printer_toml"] == 'profile = "bambu_p1s"\n'


def test_a_printer_without_one_is_told_so(conn, garden, sizes):  # noqa: F811
    sizes["sizes"] = ["0.4", "0.6"]
    failed, said = call(conn, "set_plate", {"project_id": garden, "finer_nozzle": True})
    assert failed and "finer than 0.4 mm" in str(said)
    _, laid = call(conn, "read_plate", {"project_id": garden})
    assert "small_letters" not in laid


def test_another_printer_or_nozzle_lets_the_choice_go(conn, garden):  # noqa: F811
    call(conn, "set_plate", {"project_id": garden, "finer_nozzle": True})
    assert machines.project_settings(db.get_project(conn, garden)["printer_toml"])["finer_nozzle"] == 0.2
    mcp_server.choose_printer(conn, garden, {"material": "petg"})
    assert "finer_nozzle" in machines.project_settings(db.get_project(conn, garden)["printer_toml"])
    mcp_server.choose_printer(conn, garden, {"nozzle": "0.6"})
    assert "finer_nozzle" not in machines.project_settings(db.get_project(conn, garden)["printer_toml"])


def test_the_text_check_goes_by_the_nozzle_the_letters_print_with():
    assert checks.run(tag(5), checks.Context(), only={"text"})
    assert not checks.run(tag(5), checks.Context(finer_nozzle=0.2), only={"text"})
    assert checks.run(tag(3), checks.Context(finer_nozzle=0.2), only={"text"})
    # A big part never goes on that plate, so its letters still need the size.
    assert checks.run(tag(5, length=250, thick=8), checks.Context(finer_nozzle=0.2), only={"text"})


def test_a_fine_nozzle_slices_with_what_its_maker_opens_it_with(tmp_path):
    """By name alone the first "Standard" is 0.06 mm layers, and five times as long."""
    name = "Bambu Lab P1S 0.2 nozzle"
    profiles = vendor(tmp_path, machines=(name,), processes=[(f"{h}mm Standard", [name]) for h in ("0.06", "0.10", "0.14")], filaments=[("Bambu PLA Basic", [name])])
    machine = profiles / "BBL" / "machine" / f"{name}.json"
    machine.write_text(json.dumps({**json.loads(machine.read_text()), "default_print_profile": "0.10mm Standard"}))
    assert slicing.profiles_for(machine)[0].stem == "0.10mm Standard"


def test_a_spool_its_maker_keeps_out_of_a_fine_nozzle_is_refused(tmp_path, monkeypatch):
    fine_one, usual = "Bambu Lab P1S 0.2 nozzle", "Bambu Lab P1S 0.4 nozzle"
    profiles = vendor(tmp_path, machines=(fine_one, usual), filaments=[
        ("Bambu PLA Matte @P1S", [usual]), ("Bambu PLA Matte @P1S 0.2 nozzle", [fine_one]), ("Bambu PLA Wood @P1S", [usual]),
    ])
    saved = {}
    for spool in ("Matte", "Wood"):
        saved[f"My {spool}"] = tmp_path / f"{spool}.json"
        saved[f"My {spool}"].write_text(json.dumps({"inherits": f"Bambu PLA {spool} @P1S"}))
    monkeypatch.setattr(slicing, "user_presets", lambda exe, kind, machine_path=None: {} if machine_path else saved)
    machine = profiles / "BBL" / "machine" / f"{fine_one}.json"
    assert slicing.finer_filament("x/BambuStudio", "My Matte", machine).stem == "Bambu PLA Matte @P1S 0.2 nozzle"
    with pytest.raises(slicing.Unavailable, match="no preset for Bambu PLA Wood"):
        slicing.finer_filament("x/BambuStudio", "My Wood", machine)
