"""A system out of parts that exist. A part that changes its shape without anybody saying so costs a print, a lost history can't be
made again, and an offer that comes at the wrong time or twice is worse than none."""

import contextlib
import json
import time

import pytest

from nurb import db, engine_run, follow, from_parts, mcp_server, systems

HOLDER = """from nurb import *


@part
def {name}(wide={wide}, pitch={pitch}, slot={slot}, reach={reach}):
    body = Pos(0, 0, 4) * Box(wide, 40, 8)
    for n in (-1, 1):
        hole = Pos(n * pitch / 2, -5, 0) * Box(slot, 40, 4) + Pos(n * pitch / 2, -5, 3) * Box(slot + 4, 40, 3)
        body -= hole
    return body + Pos(0, -17, 8 + reach / 2) * Box(wide, 6, reach)
"""

SYSTEM = """from build123d import *
from nurb.systems import fit_at, room

PITCH = 40.0

SYSTEM = {
    "nurb": 1, "whole": "wall", "first": [], "base": {"name": "Rack", "how": "bought"},
    "fits": {"rail": {
        "says": "Slides down over two pegs.", "gives": "peg", "takes": "slot", "steps": {"x": "PITCH"}, "goes_in": "-y", "stays": "weight",
        "room": {"start": 0.2, "by": 0.05, "of": "gap"},
    }},
}


def _tee(more, high):
    return Pos(0, 0, 0) * Box(9.6 + 2 * more, high, 4) + Pos(0, 0, 3) * Box(13.6 + 2 * more, high, 3)


def peg():
    return Pos(0, 5, 0) * Pos(0, 0, 1) * Box(9.6, 20, 1.9) + Pos(0, 5, 3) * Box(13.6, 20, 2.6)


def slot(gap=None):
    return Pos(0, -5, 0) * _tee(room("rail") if gap is None else gap, 40)
"""

EDITS = [
    {"old_string": "from nurb import *\n", "new_string": "from nurb import *\nfrom nurb.systems import fit_at\nfrom system import PITCH, slot as rail_slot\n"},
    {"old_string": """        hole = Pos(n * pitch / 2, -5, 0) * Box(slot, 40, 4) + Pos(n * pitch / 2, -5, 3) * Box(slot + 4, 40, 3)
        body -= hole
    return body""", "new_string": """        body -= Pos(n * PITCH / 2, 0, 0) * rail_slot()
    body = fit_at(body, "rail", "takes", (-PITCH / 2, 0, 0), count=(2, 1))
    return body"""},
]

FIVE = {
    "cup": dict(wide=70.0, pitch=40.0, slot=10.0, reach=30.0),
    "shelf": dict(wide=90.0, pitch=40.0, slot=10.0, reach=50.0),
    "tape": dict(wide=64.0, pitch=40.0, slot=10.0, reach=25.0),
    "wire": dict(wide=70.0, pitch=39.2, slot=10.0, reach=20.0),
    "scissors": dict(wide=66.0, pitch=40.0, slot=10.3, reach=35.0),
}


@pytest.fixture(autouse=True)
def opened(systems_open):
    pass


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    with contextlib.closing(db.connect()) as conn:
        yield conn


def built(conn, sources):
    project = db.create_project(conn, "Rack")
    for name, source in sources.items():
        run_id, result = engine_run.run_build(conn, db.create_part(conn, project, name, source))
        assert result["error"] is None, result["error"]
    return project


@pytest.fixture
def five(conn):
    return built(conn, {name: HOLDER.format(name=name, **sizes) for name, sizes in FIVE.items()})


def rows(conn, project):
    return {row["name"]: dict(row) for row in db.parts_of(conn, project)}


def call(conn, tool, project, **args):
    result = mcp_server.dispatch(conn, tool, {"project_id": project, **args}, "http://x")
    text = result.content[0].text
    return result.is_error, text if result.is_error else json.loads(text)


def all_five(**more):
    return {"source": SYSTEM, "parts": [{"name": name, "edits": EDITS} for name in FIVE], **more}


def moved(conn, project):
    wrong, said = call(conn, "make_system", project, **all_five(leave_different=True))
    assert not wrong and said["saved"], said


# ---------------------------------------------------------------- the move


def test_the_numbers_that_differ_are_found(conn, five):
    wrong, said = call(conn, "make_system", five)
    assert not wrong
    [most] = [one for one in said["drawn_alike"] if len(one["parts"]) == 5]
    sizes = {one["size"]: {name: value for name, value in one.items() if name != "size"} for one in most["numbers"]}
    assert sizes["pitch"] == {name: sizes_["pitch"] for name, sizes_ in FIVE.items()} and sizes["slot"]["scissors"] == 10.3


def test_nothing_is_saved_while_a_part_would_change(conn, five):
    before = rows(conn, five)
    wrong, said = call(conn, "make_system", five, **all_five())
    assert not wrong and said["saved"] is False
    assert {one["part"] for one in said["not_the_same"]} == {"wire", "scissors"}
    assert rows(conn, five) == before


def test_those_that_stay_the_same_move_and_one_undo_brings_all_back(conn, five):
    before, runs = rows(conn, five), {name: json.loads(db.latest_run(conn, row["id"])["stats"]) for name, row in rows(conn, five).items()}
    wrong, said = call(conn, "make_system", five, **all_five(leave_different=True))
    assert not wrong and said["saved"] and sorted(said["parts"]) == ["cup", "shelf", "tape"]
    left = {one["part"]: one for one in said["left_as_they_were"]}
    # 0.8 mm is more than the pegs give, and a slot that is 0.3 mm wider still goes on.
    assert left["wire"]["goes_on"] is False and left["scissors"]["goes_on"] is True and left["scissors"]["mm"] == pytest.approx(0.15, abs=0.03)
    after = rows(conn, five)
    assert {name: row["id"] for name, row in before.items()} == {name: row["id"] for name, row in after.items() if name != "system"}
    assert after["wire"]["source"] == before["wire"]["source"] and "fit_at" in after["cup"]["source"]
    for name in ("cup", "shelf", "tape"):
        stats = json.loads(db.latest_run(conn, after[name]["id"])["stats"])
        assert stats["volume"] == pytest.approx(runs[name]["volume"], abs=0.1) and stats["bbox"] == runs[name]["bbox"] and stats["fits"]
    row = conn.execute("SELECT * FROM messages WHERE json_extract(payload, '$.type') = 'system_made'").fetchone()
    line = from_parts.line(conn, row, json.loads(row["payload"]))
    assert line["count"] == 3 and line["undo"] and {one["name"] for one in line["left"]} == {"Wire", "Scissors"}
    follow.undo(conn, five, row["id"])
    back = rows(conn, five)
    assert {name: row["source"] for name, row in back.items()} == {name: row["source"] for name, row in before.items()}
    assert from_parts.line(conn, *(lambda row: (row, json.loads(row["payload"])))(conn.execute("SELECT * FROM messages WHERE id = ?", (row["id"],)).fetchone()))["undone"]


def test_the_line_with_undo_is_in_a_chat_that_is_still_open(conn, five):
    def chat_of_the_line(asked_in):
        db.add_message(conn, five, "user", "Make these a system", {"scoped": True}, part=asked_in)
        assert call(conn, "make_system", five, **all_five(leave_different=True))[1]["saved"]
        row = conn.execute("SELECT id, part FROM messages WHERE json_extract(payload, '$.type') = 'system_made' ORDER BY sequence_number DESC LIMIT 1").fetchone()
        follow.undo(conn, five, row["id"])
        return row["part"]

    assert chat_of_the_line("wire") == "wire"
    assert chat_of_the_line("new_part_123456") is None, "a draft that never became a part has no chat any more, so it's in the project's own"


def test_one_that_differs_moves_only_after_a_yes(conn, five):
    moved(conn, five)
    wrong, said = call(conn, "make_system", five, edits=[], parts=[{"name": "wire", "edits": EDITS}], new_shape=["wire"])
    assert not wrong and said["saved"] and said["parts"] == ["wire"]


def test_an_undo_stops_once_a_part_changed_again(conn, five):
    moved(conn, five)
    cup = rows(conn, five)["cup"]
    db.add_revision(conn, cup["id"], cup["source"] + "\n# more\n")
    row = conn.execute("SELECT * FROM messages WHERE json_extract(payload, '$.type') = 'system_made'").fetchone()
    with pytest.raises(ValueError, match="changed again"):
        follow.undo(conn, five, row["id"])


def test_an_undo_puts_the_test_print_away_and_stops_at_a_new_part(conn, five):
    moved(conn, five)
    row = conn.execute("SELECT * FROM messages WHERE json_extract(payload, '$.type') = 'system_made'").fetchone()
    head = "from nurb import *\nfrom nurb.systems import fit_at, room_steps\nfrom system import slot\n\n\n@part\ndef {name}():\n    return Box(30, 30, 9) - {cut}\n"
    test = db.create_part(conn, five, "fit_test", head.format(name="fit_test", cut="slot(room_steps('rail')[0])"))
    more = db.create_part(conn, five, "hook", head.format(name="hook", cut="slot()").replace(", room_steps", ""))
    with pytest.raises(ValueError, match="Another part uses the system"):
        follow.undo(conn, five, row["id"])
    db.archive_part(conn, more)
    db.delete_part(conn, more)
    # The shared file changes for the test print, and that doesn't take the way back away.
    system = rows(conn, five)["system"]
    db.add_revision(conn, system["id"], system["source"] + "\n# smaller, for the test\n")
    assert from_parts.line(conn, row, json.loads(row["payload"]))["undo"]
    follow.undo(conn, five, row["id"])
    now = rows(conn, five)
    assert now["fit_test"]["archived"] and now["fit_test"]["id"] == test and not now["cup"]["archived"] and "fit_at" not in now["cup"]["source"]
    assert "def slot" in now["system"]["source"] and not from_parts.is_one(conn, five)


def test_a_new_part_and_a_title_belong_to_the_same_change(conn, five):
    before = rows(conn, five)
    sign = db.create_part(conn, five, "sign", "from nurb import *\n\n\n@part\ndef sign():\n    return Box(20, 20, 2)\n")
    engine_run.run_build(conn, sign)
    label = "from nurb import *\nfrom nurb.systems import fit_at\nfrom system import slot\n\n\n@part\ndef label():\n    return fit_at(Pos(0, 0, 4) * Box(30, 40, 8) - slot(), 'rail', 'takes', (0, 0, 0))\n"
    parts = [*all_five()["parts"], {"name": "label", "source": label}, {"name": "sign", "edits": [{"old_string": "@part", "new_string": "TITLE = \"Rack sign\"\n\n\n@part"}]}]
    assert "send its source" in call(conn, "make_system", five, **all_five(parts=[{"name": "label"}]))[1]
    wrong, said = call(conn, "make_system", five, **all_five(parts=parts, leave_different=True))
    assert not wrong and {"label", "sign"} <= set(said["parts"])
    row = conn.execute("SELECT * FROM messages WHERE json_extract(payload, '$.type') = 'system_made'").fetchone()
    line = from_parts.line(conn, row, json.loads(row["payload"]))
    assert line["count"] == 3 and line["new"] == ["Label"]
    assert rows(conn, five)["sign"]["title"] == "Rack sign"
    follow.undo(conn, five, row["id"])
    now = rows(conn, five)
    assert now["label"]["archived"] and "TITLE" not in now["sign"]["source"] and all(now[name]["source"] == row["source"] for name, row in before.items())


def test_a_card_and_its_saved_sizes_stay(conn, five):
    from nurb import checks

    cup = rows(conn, five)["cup"]
    card = f"```{checks.CARD_SETTINGS}\n[variants.Tall.params]\nreach = 60.0\n```\n"
    db.add_revision(conn, cup["id"], cup["source"], card)
    engine_run.run_build(conn, cup["id"])
    wrong, said = call(conn, "make_system", five, **all_five(leave_different=True))
    assert "cup" in said["parts"] and rows(conn, five)["cup"]["card_md"] == card


# ---------------------------------------------------------------- the offer


BOX = """from nurb import *


@part
def {name}(high={high}):
    body = Pos(0, 0, high / 2) * Box(60, 60, high) - Pos(0, 0, high / 2 + 2) * Box(56, 56, high)
    return body + Pos(0, 0, 1.5) * Box({foot}, {foot}, 3)
"""


def places(*names, half=31):
    return [{"part": name, "low": [-half, -half, 0], "high": [half, half, 1.9]} for name in names]


def boxes(conn, foot=62):
    return built(conn, {"screws": BOX.format(name="screws", high=40.0, foot=62), "clips": BOX.format(name="clips", high=25.0, foot=foot)})


ASKED = {"shared": "The same foot, 62 × 62 mm", "next_one": "a taller box for pens"}


def test_nurb_asks_once_and_a_no_is_for_good(conn):
    project = boxes(conn)
    assert "offer_system" in from_parts.note(conn, project, "clips")
    wrong, _ = call(conn, "offer_system", project, places=places("screws", "clips"), **ASKED)
    assert not wrong
    part = rows(conn, project)["clips"]
    assert [one["say"] for one in from_parts.answers(conn, part)] == [from_parts.YES, from_parts.NO]
    offer = from_parts.of(conn, part)
    assert from_parts.shown(conn, offer["picture"].split("/")[-1][:-4], True).startswith(b"\x89PNG")
    db.add_message(conn, project, "user", from_parts.NO, None)
    assert from_parts.answers(conn, part) is None and from_parts.of(conn, part) is None and from_parts.note(conn, project, "clips") is None
    assert "Never bring it up again" in from_parts.told(conn, project)["system_offer"]
    wrong, said = call(conn, "offer_system", project, places=places("screws", "clips"), **ASKED)
    assert wrong and "asks only once" in said


def test_a_place_that_differs_is_not_offered(conn):
    project = boxes(conn, foot=66)
    wrong, said = call(conn, "offer_system", project, places=[places("screws")[0], places("clips", half=33)[0]], **ASKED)
    assert wrong and "isn't the same" in said and from_parts.may(conn, project)


def test_the_pieces_of_one_thing_are_not_offered(conn):
    project = boxes(conn)
    db.create_part(conn, project, "both", "from nurb import *\n\n\n@assembly\ndef both():\n    return [use('screws'), Pos(0, 0, 40) * use('clips')]\n")
    wrong, said = call(conn, "offer_system", project, places=places("screws", "clips"), **ASKED)
    assert wrong and "pieces of one thing" in said


def test_nothing_of_it_is_there_while_systems_are_closed(conn, monkeypatch):
    project = boxes(conn)
    monkeypatch.setattr(systems, "OPEN", False)
    assert from_parts.note(conn, project, "clips") is None and from_parts.told(conn, project) == {}
    assert call(conn, "offer_system", project, places=places("screws", "clips"), **ASKED) == (True, "unknown tool offer_system")
    assert not {"offer_system", "make_system"} & {tool.name for tool in mcp_server.offered()}


def test_two_parts_that_only_have_a_width_in_common_are_no_hint(conn):
    project = built(conn, {
        "coaster": "from nurb import *\n\n\n@part\ndef coaster(wide=60.0):\n    return Pos(0, 0, 2) * Cylinder(wide / 2, 4)\n",
        "stand": "from nurb import *\n\n\n@part\ndef stand(wide=60.0, high=50.0):\n    leg = Box(wide, 5, high)\n    return leg + Pos(0, 20, -high / 2 + 3) * Box(wide, 45, 6)\n",
    })
    assert from_parts.note(conn, project, "stand") is None


def test_the_same_lip_is_the_same_on_a_part_that_lies_down(conn):
    lip = "Pos(0, 5, 0) * Box({wide}, 10, 4) + Pos(0, 8.5, -9) * Box({wide}, 3, 18)"
    project = built(conn, {
        "pens": f"from nurb import *\n\n\n@part\ndef pens():\n    return Pos(0, -20, -30) * Box(60, 40, 70) + {lip.format(wide=60)}\n",
        "knife": f"from nurb import *\n\n\n@part\ndef knife():\n    return Rot(0, 90, 0) * (Pos(0, -6, -40) * Box(20, 12, 90) + {lip.format(wide=20)})\n",
    })
    knife = {"part": "knife", "low": [-19, 0.1, -10], "high": [3, 11, 10]}
    wrong, said = call(conn, "offer_system", project, places=[{"part": "pens", "low": [-30, 0.1, -19], "high": [30, 11, 3]}, knife], **ASKED)
    assert wrong and "a piece of the same length" in said
    assert not call(conn, "offer_system", project, places=[{"part": "pens", "low": [-10, 0.1, -19], "high": [10, 11, 3]}, knife], **ASKED)[0]
