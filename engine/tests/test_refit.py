"""One change of a fit for all parts, and which prints still go on: a wall of slots with holders that reach over 1 to 9 of them."""

import contextlib
import json

import pytest

from nurb import db, engine_run, finished, follow, refit, systems


@pytest.fixture
def notch(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    monkeypatch.setattr(systems, "OPEN", True)
    monkeypatch.setenv("NURB_SYSTEMS", "1")
    # A build worker of its own: a spare one from another test was started while it was closed.
    monkeypatch.setattr(engine_run, "_WORKER", engine_run._EngineWorker())
    monkeypatch.setattr(engine_run, "_PARKED", type(engine_run._PARKED)())
    monkeypatch.setattr(engine_run, "_REBUILD", [])
    with contextlib.closing(db.connect()) as conn:
        project = db.create_project(conn, "Notch", folder=True)
        for name, value, how in (("bracket_pitch", 25.16, "between two hung brackets"),):
            db.set_measurement(conn, project, name, value, how)
        yield conn, project
    for one in (engine_run._WORKER, *engine_run._PARKED.values()):
        one._stop()


SYSTEM = '''from nurb import *
from nurb.systems import fit_at, room

SYSTEM = {
    "nurb": 1, "whole": "wall", "base": {"name": "Panel", "how": "bought"},
    "fits": {"peg": {"says": "Goes over a square peg.", "gives": "peg", "takes": "hole", "steps": {"x": "bracket_pitch"}, "goes_in": "-z",
                     "room": {"start": 0.25, "by": 0.05, "of": "gap"}, "play": 0.35}},
}
WIDE = 10.0


def peg():
    return Pos(0, 0, 4) * Box(WIDE, WIDE, 8)


def hole():
    return Pos(0, 0, 4) * Box(WIDE + 2 * room("peg"), WIDE + 2 * room("peg"), 8.5)


def rail(steps, *slots):
    pitch = measured("bracket_pitch")
    body = Pos(pitch * steps / 2, 0, 6) * Box(pitch * (steps + 1), 24, 12)
    for n in slots:
        body -= Pos(pitch * n, 0, 0) * hole()
    return fit_at(body, "peg", "takes", (0, 0, 0), count=(len(slots), 1), every=(slots[1] if len(slots) > 1 else 1, 1))
'''
PART = "from nurb import *\nfrom system import rail\n@part\ndef {0}():\n    return rail({1})\n"
WALL = {"single": "0, 0", "five": "5, 0, 5", "eight": "8, 0, 8", "ten": "10, 0, 5, 10", "never": "10, 0, 10"}


@pytest.fixture
def wall(notch):
    conn, project = notch
    db.create_part(conn, project, "system", SYSTEM, kind="module")
    ids = {name: db.create_part(conn, project, name, PART.format(name, said)) for name, said in WALL.items()}
    for name, part in ids.items():
        run, told = engine_run.run_build(conn, part)
        assert told["error"] is None and not [f for f in told["findings"] if f["severity"] == "fail"], (name, told["error"], told["findings"])
    return conn, project, ids


def printed(conn, project, ids, *names):
    refit.handed(conn, project, "wall.3mf", [(ids[name], None) for name in names])
    refit.ended(conn, ("wall_plate_1.gcode.3mf", ""))


def verdicts(conn, project, ids):
    told, names = refit.of(conn, project), {part: name for name, part in ids.items()}
    return told and {names[one["id"]]: (one["verdict"], one.get("says")) for one in told["parts"]}


def spacing(conn, project, value):
    return refit.tool(conn, project, {"measurements": [{"name": "bracket_pitch", "value_mm": value, "how": "over ten slots"}]}, None)


def test_wide_prints_have_to_be_made_again_and_narrow_ones_stay(wall):
    conn, project, ids = wall
    printed(conn, project, ids, "single", "five", "eight", "ten")
    assert refit.of(conn, project) is None
    told = spacing(conn, project, 25.4)
    assert told["rebuilt"] == 5
    assert verdicts(conn, project, ids) == {
        "single": ("still", None), "five": ("still", None), "eight": ("again", "1.9 mm too short"), "ten": ("again", "2.4 mm too short"), "never": ("not_yet", None)}
    assert [one["part"] for one in told["print_again"]] == ["eight", "ten"] and told["no_print_known"] == [{"part": "never"}]

    # Measurement, builds and the answer go back together.
    row = refit._last(conn, project)
    follow.undo(conn, project, row["id"])
    assert db.measurements_of(conn, project)[0]["value"] == 25.16 and refit.of(conn, project) is None
    assert json.loads(db.latest_run(conn, ids["ten"])["stats"])["bbox"][0] == pytest.approx(25.16 * 11, abs=0.01)
    row = conn.execute("SELECT * FROM messages WHERE id = ?", (row["id"],)).fetchone()
    told = follow.told(conn, row, json.loads(row["payload"]))
    assert told["undone"] and not told["undo"]


def test_a_changed_shape_is_held_against_the_print(wall):
    conn, project, ids = wall
    printed(conn, project, ids, "single", "five")
    told = refit.tool(conn, project, {"settings": [{"name": "WIDE", "value": 11.0}], "printed": ["ten"]}, None)
    assert {one["part"] for one in told["print_again"]} == {"single", "five", "ten"} and told["print_again"][0]["why"] == "Too tight for the new fit"
    # A smaller peg still goes into the holes there are.
    conn.execute("DELETE FROM messages")
    refit.tool(conn, project, {"settings": [{"name": "WIDE", "value": 9.8}]}, None)
    assert verdicts(conn, project, ids)["single"] == ("still", None)


def test_both_kinds_of_numbers_are_one_change(wall):
    conn, project, ids = wall
    before = {name: db.latest_run(conn, part)["id"] for name, part in ids.items()}
    refit.tool(conn, project, {"measurements": [{"name": "bracket_pitch", "value_mm": 25.4, "how": "calipers"}], "settings": [{"name": "WIDE", "value": 9.0}]}, None)
    rows = [row for row in conn.execute("SELECT * FROM messages") if json.loads(row["payload"] or "{}").get("type") == follow.KIND]
    told = follow.told(conn, rows[0], json.loads(rows[0]["payload"]))
    assert len(rows) == 1 and [(one["name"], one["from"], one["to"]) for one in told["changes"]] == [("bracket_pitch", 25.16, 25.4), ("wide", 10.0, 9.0)] and told["undo"]
    follow.undo(conn, project, rows[0]["id"])
    module = next(row for row in db.parts_of(conn, project) if row["name"] == "system")
    assert module["source"] == SYSTEM and db.measurements_of(conn, project)[0]["value"] == 25.16
    assert all(db.latest_run(conn, part)["id"] != before[name] for name, part in ids.items())
    with pytest.raises(ValueError, match="changed again"):
        follow.undo(conn, project, rows[0]["id"])


def test_the_line_is_not_in_the_chat_of_a_part_that_is_gone(wall):
    conn, project, ids = wall
    here = next(iter(ids))
    for value, asked_in in ((25.2, here), (25.3, "new_part_123456")):
        db.add_message(conn, project, "user", "The slots are further apart", {"scoped": True}, part=asked_in)
        spacing(conn, project, value)
    rows = conn.execute("SELECT part FROM messages WHERE json_extract(payload, '$.type') = 'followed' ORDER BY sequence_number").fetchall()
    assert [row["part"] for row in rows] == [here, None]


def test_nothing_is_saved_when_a_part_does_not_work(wall):
    conn, project, ids = wall
    db.add_revision(conn, ids["five"], PART.format("five", "5, 0, 5").replace("    return", "    if measured('bracket_pitch') > 25.3:\n        raise ValueError('too wide for the bed')\n    return"))
    engine_run.run_build(conn, ids["five"])
    with pytest.raises(ValueError, match="too wide for the bed"):
        spacing(conn, project, 25.4)
    assert db.measurements_of(conn, project)[0]["value"] == 25.16


def test_what_nurb_does_not_know_is_said(wall):
    conn, project, ids = wall
    finished._keep(ids["single"], printed="2026-01-01")
    # Two files of one name went out, so nobody can say which was printed.
    refit.handed(conn, project, "wall.3mf", [(ids["five"], None)])
    refit.handed(conn, project, "wall.3mf", [(ids["ten"], None)])
    refit.ended(conn, ("wall.3mf", ""))
    printed(conn, project, {}, )
    spacing(conn, project, 25.4)
    found = verdicts(conn, project, ids)
    assert found["single"][0] == "unknown" and found["five"][0] == found["ten"][0] == "not_yet"
    refit.has_printed(conn, project, [ids["ten"]])
    assert verdicts(conn, project, ids)["ten"][0] == "again", "as it was before the change"


def test_a_measurement_by_itself_leads_there_too(wall):
    from nurb import mcp_server

    conn, project, ids = wall
    printed(conn, project, ids, "ten")
    mcp_server.record_measurement(conn, {"project_id": project, "name": "bracket_pitch", "value_mm": 25.4, "how": "calipers", "provisional": False}, "")
    assert refit.of(conn, project)["waiting"]
    while part := engine_run.take_rebuild():
        engine_run.run_build(conn, part)
    assert verdicts(conn, project, ids)["ten"][0] == "again"


def test_the_switch_keeps_all_of_it_away(wall, monkeypatch):
    from nurb import mcp_server

    conn, project, ids = wall
    assert "change_fit" in {tool.name for tool in mcp_server.offered()}
    monkeypatch.setattr(systems, "OPEN", False)
    assert "change_fit" not in {tool.name for tool in mcp_server.offered()}
    printed(conn, project, ids, "ten")
    assert not conn.execute("SELECT 1 FROM printed_fits").fetchone() and refit.of(conn, project) is None and refit.before(conn, project) == {}


def test_a_print_with_more_room_reaches_further(wall):
    from nurb import system_tools

    conn, project, ids = wall
    system = system_tools.of(conn, project)
    system["fits"]["peg"]["steps"][0]["long"] = 25.4
    rows = refit._fits(conn, ids["eight"])[2]
    assert rows[0]["room"] == 0.25 and refit._numbers(system, {}, {"peg": rows[0]["form"]}, rows)[0] == "again"
    assert refit._numbers(system, {}, {"peg": rows[0]["form"]}, [{**rows[0], "room": 0.65}])[0] == "still"
