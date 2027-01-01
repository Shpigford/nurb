"""A put-together view that says where it hangs is one part of its system, and its pieces are made for it."""

import json

import pytest
from test_print_view import conn  # noqa: F401
from test_systems import HERE
from test_wholes import opened  # noqa: F401

from nurb import db, engine_run, folder, goes_with, plate, project_files, project_pages, system_desk, wholes

# Two arms hang on a bracket each, and a board lies on them.
ARM = (HERE / "panel/parts/holder.py").read_text().replace("def holder(count=2", "def arm(count=1")
BOARD = "from nurb import *\n\n\n@part\ndef board(wide=100.0):\n    return Pos(0, 0, 2) * Box(wide, 30, 4)\n"
SHELF = '''from nurb import *
from nurb.systems import fit_at

TITLE = "Large shelf"


@assembly
def shelf():
    whole = [use("arm"), Pos(76.2, 0, 0) * use("arm"), Pos(38.1, -20, 20) * use("board")]
    return fit_at(whole, "slide", "takes", (0, 0, 0), count=(2, 1), every=(3, 1)) if HANGS else whole
'''
SCENE = "from nurb import *\n\n\n@assembly\ndef scene():\n    return [use('holder'), Pos(0, 200, 0) * use('shelf')]\n"


@pytest.fixture
def panel(conn):  # noqa: F811
    project, _ = folder.import_folder(conn, HERE / "panel")
    conn.execute("UPDATE projects SET needs_approval = 0")
    for name, source in {"arm": ARM, "board": BOARD, "shelf": SHELF.replace(" if HANGS else whole", ""), "scene": SCENE}.items():
        db.create_part(conn, project, name, source)
    build(conn, project)
    return project


def build(conn, project):  # noqa: F811
    for row in db.parts_of(conn, project):
        if row["kind"] == "part":
            assert engine_run.run_build(conn, row["id"])[1]["error"] is None, row["name"]


def ids(conn, project):  # noqa: F811
    return {row["name"]: row["id"] for row in db.parts_of(conn, project)}


def on(conn, project):  # noqa: F811
    settings, rows, _ = plate.items(conn, project)
    return {row["name"]: count for row in rows for _, count, yes in plate.choices(settings, row) if yes}


def test_it_is_one_part_with_its_own_brackets(conn, panel):  # noqa: F811
    its = ids(conn, panel)
    told = wholes.told(conn, panel)
    assert set(told["parts"]) == {its["bracket"], its["holder"], its["shelf"]} and set(told["pieces"]) == {its["arm"], its["board"]}
    assert told["parts"][its["shelf"]]["needs"] == {"bracket": 2}
    assert wholes.rest(conn, panel) == {its["bracket"]: 4, its["holder"]: 1, its["shelf"]: 1}
    assert on(conn, panel) == {"bracket": 4, "holder": 1, "shelf": 1}
    assert wholes.put_on_plate(conn, panel) == wholes.rest(conn, panel) and on(conn, panel) == {"bracket": 4, "holder": 1, "shelf": 1}
    parts, first = system_desk.parts_of(conn, panel, wholes.of(conn, panel))
    assert [one.row["name"] for one in parts] == ["holder", "shelf"] and [one.row["name"] for one in first] == ["bracket"]
    assert {wholes.where(conn, panel)["parts"][n] for n in range(3)} == {its["bracket"], its["holder"], its["shelf"]}


def test_its_print_file_has_its_brackets_beside_it(conn, panel):  # noqa: F811
    told = system_desk.ready(conn, panel, ids(conn, panel)["shelf"])
    assert [need["parts"] for need in told["needs"]] == [[{"name": "Bracket", "count": 2}]] and told["needs"][0]["files"]
    had = system_desk._ready[panel][ids(conn, panel)["shelf"]]
    assert {one["name"]: one["count"] for one in had.pieces} == {"Arm": 2, "Board": 1}


def test_its_steps_on_paper_name_the_brackets(conn, panel):  # noqa: F811
    part = next(row for row in db.parts_of(conn, panel) if row["name"] == "shelf")
    first, *others = project_files.together(conn, part, db.latest_ok_run(conn, part["id"])).steps()
    assert first["on_paper"] == "Print these too: 2 brackets. It can’t be used without them." and not any("on_paper" in step for step in others)


def test_a_view_that_does_not_say_so_is_only_a_scene(conn, panel):  # noqa: F811
    its = ids(conn, panel)
    db.add_revision(conn, its["shelf"], SHELF.replace("HANGS", "False"))
    assert engine_run.run_build(conn, its["shelf"])[1]["error"] is None
    told = wholes.told(conn, panel)
    assert set(told["parts"]) == {its["bracket"], its["holder"], its["arm"], its["board"]} and not told["pieces"]
    assert on(conn, panel) == {"arm": 1, "board": 1, "bracket": 3, "holder": 1}


def test_nothing_is_left_out_without_a_word(conn, panel):  # noqa: F811
    """A box and its lid hang nowhere. The plate has them as what they make together, in the number that takes."""
    for name in ("foot", "lid"):
        db.create_part(conn, panel, name, BOARD.replace("board", name))
    db.create_part(conn, panel, "case", "from nurb import *\n\n\n@assembly\ndef case():\n    return [use('lid'), Pos(0, 0, 9) * use('foot'), Pos(0, 60, 9) * use('foot')]\n")
    build(conn, panel)
    assert {"case", "shelf", "holder", "bracket"} == set(on(conn, panel))
    put, its = wholes.put_on_plate(conn, panel), ids(conn, panel)
    assert put == {its["bracket"]: 4, its["holder"]: 1, its["shelf"]: 1, its["case"]: 1}


def test_a_bracket_drawn_into_the_view_stays_a_part(conn, panel):  # noqa: F811
    its = ids(conn, panel)
    db.add_revision(conn, its["shelf"], SHELF.replace(" if HANGS else whole", "").replace("whole = [", "whole = [Pos(0, 0, -60) * use('bracket'), "))
    assert engine_run.run_build(conn, its["shelf"])[1]["error"] is None
    assert its["bracket"] in wholes.told(conn, panel)["parts"]
    assert goes_with.Needs(conn, panel).of("holder") == {"bracket": 2}


def test_what_hangs_in_it_takes_no_holes_and_is_in_nobodys_way(conn, panel):  # noqa: F811
    """A roll that reaches far below its arms, and behind them to where the wall is."""
    its = ids(conn, panel)

    def covers():
        run = db.latest_ok_run(conn, its["shelf"])
        return [one["message"] for one in json.loads(run["findings"]) if one["rule"].startswith("fit_")], [row["covers"] for row in json.loads(run["stats"])["fits"]]

    before = covers()
    db.add_revision(conn, its["shelf"], SHELF.replace(" if HANGS else whole", "").replace("    return fit_at", "    whole.append(obstacle(Pos(38, -20, 30) * Box(20, 200, 15), 'Roll of paper towels'))\n    return fit_at"))
    assert engine_run.run_build(conn, its["shelf"])[1]["error"] is None
    assert covers() == before


def test_what_it_is_for_is_on_no_list_to_buy(conn, panel):  # noqa: F811
    its = ids(conn, panel)
    db.add_revision(conn, its["shelf"], SHELF.replace(" if HANGS else whole", "").replace("    return fit_at", "    whole.append(obstacle(Pos(38, -20, 30) * Box(20, 20, 15), 'Roll of paper towels'))\n    return fit_at"))
    assert engine_run.run_build(conn, its["shelf"])[1]["error"] is None
    row = next(row for row in db.parts_of(conn, panel) if row["name"] == "shelf")
    design = project_files.for_anybody(project_files.read(conn, row, db.latest_ok_run(conn, row["id"])))
    assert "towels" in str(design.steps()[0]["needs"]) and "towels" not in str([group["rows"] for group in project_pages.shopping(design)])
