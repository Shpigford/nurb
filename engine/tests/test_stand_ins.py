"""What goes in the parts of a system is drawn for the pictures only: what somebody prints never changes by it, all of it is one change, and
one Undo takes it back."""

import json

from test_from_parts import built, call, conn, opened, rows  # noqa: F401

from nurb import db, engine_run, follow, from_parts, system_routes

SYSTEM = """from build123d import *

PITCH = 40.0
SYSTEM = {
    "nurb": 1, "whole": "wall", "first": [], "base": {"name": "Rack", "how": "bought"},
    "fits": {"rail": {"says": "Slides down over two pegs.", "gives": "peg", "takes": "slot", "steps": {"x": "PITCH"}, "goes_in": "-y", "stays": "weight", "room": {"start": 0.2, "by": 0.05, "of": "gap"}}},
}


def peg():
    return Pos(0, 5, 1) * Box(9.6, 20, 1.9)


def slot():
    return Pos(0, -5, 0) * Box(10, 40, 4)
"""
HOLDER = """from nurb import *
from nurb.systems import fit_at
from system import PITCH, slot


@part
def {name}(hole=20.0):
    body = Pos(0, 0, 4) * Box(80, 40, 8) + Pos(0, -17, 23) * Box(80, 6, 30) - Pos(0, 0, 20) * Rot(90, 0, 0) * Cylinder(hole / 2, 60)
    for n in (-1, 1):
        body -= Pos(n * PITCH / 2, 0, 0) * slot()
    return fit_at(body, "rail", "takes", (-PITCH / 2, 0, 0), count=(2, 1))
"""
SHOWN = [
    {"old_string": '    return fit_at(body, "rail", "takes", (-PITCH / 2, 0, 0), count=(2, 1))\n',
     "new_string": '    body = fit_at(body, "rail", "takes", (-PITCH / 2, 0, 0), count=(2, 1))\n    tool = Pos(0, 20, 20) * Rot(90, 0, 0) * Cylinder(hole / 2 - 1, 120)\n    tool.label = "Your torch"\n    return show_with(body, tool)\n'},
]


def rack(conn):  # noqa: F811
    project = db.create_project(conn, "Rack")
    conn.execute("UPDATE projects SET folder = 1 WHERE id = ?", (project,))
    db.create_part(conn, project, "system", SYSTEM, kind="module")
    for name in ("torch", "lamp", "bin"):
        _, made = engine_run.run_build(conn, db.create_part(conn, project, name, HOLDER.format(name=name)))
        assert made["error"] is None, made["error"]
    return project


def shown_empty(conn, project):  # noqa: F811
    names = {row["id"]: name for name, row in rows(conn, project).items()}
    return {names[id] for id in system_routes.told(conn, project)["empty"]}


def test_all_of_it_is_one_change_with_one_undo_and_prints_as_before(conn):  # noqa: F811
    project = rack(conn)
    assert shown_empty(conn, project) == {"torch", "lamp", "bin"}
    before, stats = rows(conn, project), {name: json.loads(db.latest_run(conn, row["id"])["stats"]) for name, row in rows(conn, project).items() if name != "system"}

    # One that would print differently holds all of them back.
    thicker = [*SHOWN, {"old_string": "Box(80, 6, 30)", "new_string": "Box(80, 7, 30)"}]
    wrong, said = call(conn, "draw_in_use", project, parts=[{"name": "torch", "edits": SHOWN}, {"name": "lamp", "edits": thicker}], stays_empty=["bin"])
    assert not wrong and not said["saved"] and [one["part"] for one in said["not_yet"]] == ["lamp"] and "comes out different" in said["not_yet"][0]["why"]
    assert rows(conn, project) == before and shown_empty(conn, project) == {"torch", "lamp", "bin"}
    # So does one that gets nothing to show, and one that the tool runs into.
    through = [{**SHOWN[0], "new_string": SHOWN[0]["new_string"].replace("hole / 2 - 1", "hole / 2 + 6")}]
    wrong, said = call(conn, "draw_in_use", project, parts=[{"name": "torch", "edits": [{"old_string": "hole=20.0", "new_string": "hole=20.00"}]}, {"name": "lamp", "edits": through}])
    assert not wrong and "nothing is shown" in said["not_yet"][0]["why"] and len(said["not_yet"]) == 2

    wrong, said = call(conn, "draw_in_use", project, parts=[{"name": "torch", "edits": SHOWN}, {"name": "lamp", "edits": SHOWN}], stays_empty=["bin"])
    assert not wrong and said["saved"], said
    assert shown_empty(conn, project) == set()
    for name in ("torch", "lamp"):
        now = json.loads(db.latest_run(conn, rows(conn, project)[name]["id"])["stats"])
        assert all(now[key] == stats[name][key] for key in ("bbox", "fits")) and abs(now["volume"] - stats[name]["volume"]) < 0.1
    [row] = conn.execute("SELECT * FROM messages WHERE json_extract(payload, '$.type') = 'system_made'").fetchall()
    line = from_parts.line(conn, row, json.loads(row["payload"]))
    assert line["shown"] and line["count"] == 2 and line["undo"]
    follow.undo(conn, project, row["id"])
    assert {name: row["source"] for name, row in rows(conn, project).items()} == {name: row["source"] for name, row in before.items()}


def test_a_project_that_is_no_system_is_told_so(conn):  # noqa: F811
    project = built(conn, {"box": "from nurb import *\n\n\n@part\ndef box():\n    return Box(10, 10, 10)\n"})
    wrong, said = call(conn, "draw_in_use", project, stays_empty=["box"])
    assert wrong and "no system" in said
