"""A size the agent asks for, and the person's answer to it."""

import json
import threading

import pytest
from starlette.applications import Starlette
from starlette.testclient import TestClient

from nurb import db, engine_run, mcp_server, serve

HOOK = """from nurb import *


@part
def hook():
    return Box(measured("rail_width"), 10, 10)
"""


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(check_same_thread=False)
    yield conn
    conn.close()


@pytest.fixture
def project(conn):
    return db.create_project(conn, "Rail hook")


def call(conn, tool, **args):
    result = mcp_server.dispatch(conn, tool, args, "")
    assert not result.is_error, result.content[0].text
    return json.loads(result.content[0].text)


def ask(conn, project, name="rail_width", unit="mm", guess=25):
    call(
        conn, "ask_measurement", project_id=project, name=name, unit=unit, guess_mm=guess,
        measure="Across the flat face.", why="The hook slides on.",
    )
    return mcp_server._asks(conn, project)[-1][0]


def kept(conn, project):
    return {row["name"]: (row["value"], row["unit"], row["how"], bool(row["provisional"])) for row in db.measurements_of(conn, project)}


def states(conn, project):
    return [(entry["name"], entry["state"]) for _, entry, _ in mcp_server._asks(conn, project)]


def test_the_answers_go_back_together_with_the_last_one(conn, project):
    rail, lip = ask(conn, project), ask(conn, project, "lip_height", guess=8)
    assert call(conn, "read_measurements", project_id=project)["waiting_for_the_person"] == ["rail_width", "lip_height"]
    assert mcp_server.answer_ask(conn, project, rail, "a1", "1 1/4", "in", "calipers")["say"] is None
    last = mcp_server.answer_ask(conn, project, lip, "a2")
    assert last["say"] == (
        "Rail width: 1 1/4 in (31.75 mm), measured with calipers.\n"
        "Lip height: I don't know. Use 8 mm as a guess."
    )
    assert kept(conn, project) == {
        "rail_width": (31.75, "mm", "calipers, 1 1/4 in", False),
        "lip_height": (8, "mm", "a guess, nobody has measured it", True),
    }
    # Once they have been said they are not said again.
    again = ask(conn, project, "lip_height", guess=8)
    assert mcp_server.answer_ask(conn, project, again, "a3", "9,5")["say"] == "Lip height: 9.5 mm, measured."


def test_the_first_answer_wins_and_a_repeat_is_the_same_answer(conn, project):
    rail = ask(conn, project)
    first = mcp_server.answer_ask(conn, project, rail, "phone", "25.4")
    assert mcp_server.answer_ask(conn, project, rail, "phone", "25.4") == first
    with pytest.raises(LookupError, match="already answered"):
        mcp_server.answer_ask(conn, project, rail, "desktop", "99")
    assert kept(conn, project)["rail_width"][0] == 25.4


@pytest.mark.parametrize(
    "typed, unit, mm",
    [
        ("25.4", "mm", 25.4), ("25,4 mm", "mm", 25.4), (".5", "in", 12.7), ('5/16"', "in", 7.938), ("12 5/16", "in", 312.7375), ("12-5/16 in", "in", 312.7375),
        # What they wrote beside the number wins over the switch.
        ('1 1/4"', "mm", 31.75), ("2 in", "mm", 50.8), ("25 mm", "in", 25),
    ],
)
def test_a_size_is_read_the_way_people_type_one(typed, unit, mm):
    assert mcp_server._size_typed(typed, unit)[2] == pytest.approx(mm, abs=0.001)


@pytest.mark.parametrize("typed", ["", "0", "-3", "about 20", "1/0 in", "1e9", "nan", "20 30", "1.2.3"])
def test_anything_else_is_not_a_size(conn, project, typed):
    rail = ask(conn, project)
    with pytest.raises(ValueError, match="not a size"):
        mcp_server.answer_ask(conn, project, rail, "a", typed)
    assert states(conn, project) == [("rail_width", "open")] and not kept(conn, project)


def test_a_number_that_reads_two_ways_is_asked_about_again():
    with pytest.raises(ValueError, match="without the comma, like 1250 or 1.250"):
        mcp_server._size_typed("1,250", "mm")
    with pytest.raises(ValueError, match="Choose in"):
        mcp_server._size_typed("5/16", "mm")


def test_not_knowing_keeps_what_somebody_measured(conn, project):
    db.set_measurement(conn, project, "rail_width", 26, "calipers")
    again = ask(conn, project, guess=25)
    assert mcp_server._asks(conn, project)[-1][1]["guess_mm"] == 26
    assert mcp_server.answer_ask(conn, project, again, "a")["say"] == "Rail width: I don't know. Keep the 26 mm on file."
    assert kept(conn, project)["rail_width"] == (26, "mm", "calipers", False)


def test_skipping_says_nothing_by_itself_and_lets_the_rest_go(conn, project):
    assert mcp_server.answer_ask(conn, project, ask(conn, project), "a", skip=True)["say"] is None
    rail, lip = ask(conn, project), ask(conn, project, "lip_height")
    mcp_server.answer_ask(conn, project, rail, "b", "25")
    assert mcp_server.answer_ask(conn, project, lip, "c", skip=True)["say"] == "Rail width: 25 mm, measured."
    assert list(kept(conn, project)) == ["rail_width"]


def test_an_answer_that_was_overtaken_is_not_told_later(conn, project):
    rail = ask(conn, project)
    ask(conn, project, "lip_height")
    mcp_server.answer_ask(conn, project, rail, "a", "25")
    db.add_message(conn, project, "user", "skip the lip, and the rail is 26", {})
    call(conn, "record_measurement", project_id=project, name="rail_width", value_mm=26, how="they said so", provisional=False)
    call(conn, "write_part_source", project_id=project, part_name="hook", source=HOOK)
    hole = ask(conn, project, "hole")
    assert mcp_server.answer_ask(conn, project, hole, "b", "5")["say"] == "Hole: 5 mm, measured."


def test_a_question_closes_when_it_was_settled_another_way(conn, project):
    ask(conn, project)
    ask(conn, project)
    assert states(conn, project) == [("rail_width", "dropped"), ("rail_width", "open")]
    call(conn, "record_measurement", project_id=project, name="rail_width", value_mm=25, how="they said so", provisional=False)
    assert states(conn, project)[-1] == ("rail_width", "dropped")

    ask(conn, project, "lip_height")
    # The agent may still save something in the turn that asked.
    source = HOOK.replace('measured("rail_width")', "20")
    call(conn, "write_part_source", project_id=project, part_name="hook", source=source)
    assert states(conn, project)[-1] == ("lip_height", "open")
    db.add_message(conn, project, "user", "never mind the lip", {})
    ask_id = mcp_server._asks(conn, project)[-1][0]
    built = call(conn, "write_part_source", project_id=project, part_name="hook", source=HOOK)
    assert states(conn, project)[-1] == ("lip_height", "dropped") and built["questions_closed"] == ["lip_height"]
    with pytest.raises(LookupError, match="no longer needed"):
        mcp_server.answer_ask(conn, project, ask_id, "a", "8")

    # One the part reads and nobody has given is still needed.
    ask(conn, project, "depth")
    db.add_message(conn, project, "user", "and wider", {})
    call(conn, "write_part_source", project_id=project, part_name="hook", source=HOOK.replace("rail_width", "depth"))
    assert states(conn, project)[-1] == ("depth", "open")


def test_a_build_says_which_of_its_sizes_nobody_measured(conn, project):
    mcp_server.answer_ask(conn, project, ask(conn, project), "a")
    built = call(conn, "write_part_source", project_id=project, part_name="hook", source=HOOK)
    assert built["unmeasured"] == [{"name": "rail_width", "value_mm": 25, "how": "a guess, nobody has measured it"}]
    mcp_server.answer_ask(conn, project, ask(conn, project), "b", "26")
    assert "unmeasured" not in call(conn, "run_build", project_id=project, part_name="hook")


def test_a_page_reads_the_card_and_answers_it(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(check_same_thread=False)
    project = db.create_project(conn, "Rail hook")
    ask_id = ask(conn, project, unit="in")
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if "/api/projects" in getattr(r, "path", "")]))
    [row] = client.get(f"/api/projects/{project}").json()["messages"]
    assert row["payload"] == {
        "type": "ask",
        "tool": "ask_measurement",
        "ask": {
            "name": "rail_width", "measure": "Across the flat face.", "why": "The hook slides on.",
            "unit": "in", "guess_mm": 25, "state": "open", "value_mm": None, "told": False,
        },
    }
    url = f"/api/projects/{project}/asks/{ask_id}"
    for bad in ({}, {"id": "a"}, {"id": "a", "size": "2", "guess": True}, {"id": "a", "guess": True, "skip": True}, {"id": "a", "size": "2", "unit": "cm"}, {"id": "a", "size": "2", "how": "eye"}):
        assert client.post(url, json=bad).status_code == 400, bad
    said = client.post(url, json={"id": "a", "size": "two", "unit": "in"})
    assert (said.status_code, said.json()["error"]) == (400, "That is not a size. Type a number, like 25.4 or 5/16.")
    assert client.post(url, json={"id": "a", "size": "2", "unit": "in", "how": "ruler"}).json()["say"] == "Rail width: 2 in (50.8 mm), measured with a ruler."
    assert client.post(url, json={"id": "b", "guess": True}).status_code == 409
    ask(conn, project, "lip_height")
    assert client.post(f"/api/projects/{project}/asks", json={}).json() == {"closed": ["lip_height"]}
    row = client.get(f"/api/projects/{project}").json()["messages"][0]
    assert (row["payload"]["ask"]["state"], row["payload"]["ask"]["value_mm"], row["payload"]["ask"]["told"]) == ("measured", 50.8, True)


def test_a_size_from_the_camera_is_provisional_and_says_so(conn, project):
    ask_id = ask(conn, project)
    said = mcp_server.answer_ask(conn, project, ask_id, "a", size="86.6", unit="mm", how="camera")
    assert said["say"] == "Rail width: 86.6 mm, measured with the phone's camera, so give or take 2 mm."
    assert kept(conn, project)["rail_width"] == (86.6, "mm", "the phone's camera, give or take 2 mm", True)


def test_a_part_gets_its_answers_without_waiting_for_a_sibling(conn):
    project = db.create_project(conn, "Hardware", folder=True)
    db.add_message(conn, project, "user", "a hook", {"scoped": True}, part="hook")
    hook = ask(conn, project)
    db.add_message(conn, project, "user", "a bin", {"scoped": True}, part="bin")
    bin_ = ask(conn, project, "lip_height")
    assert mcp_server._retire_old_asks(conn, project) == []
    assert mcp_server.answer_ask(conn, project, hook, "a1", "12")["say"] == "Rail width: 12 mm, measured."
    assert mcp_server.answer_ask(conn, project, bin_, "a2", "8")["say"] == "Lip height: 8 mm, measured."


def test_old_unassigned_questions_do_not_block_project_chat(conn):
    project = db.create_project(conn, "Workshop", folder=True)
    ask(conn, project, "lip_height")
    db.add_message(conn, project, "user", "mounts", {"scoped": True})
    width = ask(conn, project)
    assert call(conn, "read_measurements", project_id=project)["waiting_for_the_person"] == ["rail_width"]
    assert mcp_server.answer_ask(conn, project, width, "a1", "12")["say"] == "Rail width: 12 mm, measured."


def test_starting_over_only_closes_questions_in_that_chat(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(check_same_thread=False)
    project = db.create_project(conn, "Workshop", folder=True)
    part = db.create_part(conn, project, "hook", HOOK)
    db.add_message(conn, project, "user", "mounts", {"scoped": True})
    ask(conn, project)
    db.add_message(conn, project, "user", "a hook", {"scoped": True}, part="hook")
    ask(conn, project, "lip_height")
    assert call(conn, "read_measurements", project_id=project)["waiting_for_the_person"] == ["lip_height"]
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    with TestClient(Starlette(routes=routes)) as client:
        url = f"/api/projects/{project}/asks"
        assert client.post(url, json={"chat_id": part}).json() == {"closed": ["lip_height"]}
        assert client.post(url, json={"chat_id": None}).json() == {"closed": ["rail_width"]}
    conn.close()


@pytest.mark.parametrize("last", ["size", "skip"])
def test_single_part_waits_for_both_generated_and_manual_cards(conn, project, monkeypatch, last):
    part_id = db.create_part(conn, project, "hook", HOOK)
    spans = [
        dict(name=f"hook_max_{axis}", question="Measure the opening.", estimate_mm=40, state="unconfirmed")
        for axis in ("y", "z")
    ]
    part = mcp_server._part(conn, project, "hook")
    mcp_server._pocket_questions(conn, project, part, {"stats": {"object_fit": {"spans": spans}}})
    first, second = [q[0] for q in mcp_server._open_asks(conn, project)]
    third, fourth = ask(conn, project, "rail_width"), ask(conn, project, "rail_height")
    queued = []
    monkeypatch.setattr(mcp_server.engine_run, "want_rebuild", lambda ids, pid: queued.extend(ids))
    for index, key in enumerate((first, second, third)):
        assert mcp_server.answer_ask(conn, project, key, str(index), str(40 + index))["say"] is None
        assert len(kept(conn, project)) == index + 1
    assert not queued
    reply = mcp_server.answer_ask(conn, project, fourth, "last", "43", skip=last == "skip")
    assert len(reply["say"].splitlines()) == (4 if last == "size" else 3)
    assert "40 mm" in reply["say"] and "42 mm" in reply["say"]
    assert mcp_server.answer_ask(conn, project, fourth, "last") == reply
    assert queued == [part_id]


def test_switching_agents_rebuilds_saved_sizes_in_the_closed_chat(conn, monkeypatch):
    monkeypatch.setattr(engine_run, "_REBUILD", [])
    project = db.create_project(conn, "Workshop", folder=True)
    part = db.create_part(conn, project, "hook", HOOK)
    db.set_measurement(conn, project, "rail_width", 20, "calipers")
    engine_run.run_build(conn, part)
    db.add_message(conn, project, "user", "a bin", {"scoped": True}, part="bin")
    ask(conn, project, "bin_height")
    db.add_message(conn, project, "user", "a hook", {"scoped": True}, part="hook")
    width = ask(conn, project)
    ask(conn, project, "lip_height")
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    with TestClient(Starlette(routes=routes)) as client:
        url = f"/api/projects/{project}"
        assert client.post(f"{url}/asks/{width}", json={"id": "first", "size": "35"}).json() == {"say": None}
        assert engine_run.take_rebuild() is None
        assert client.post(f"{url}/asks", json={"chat_id": part}).json() == {"closed": ["lip_height"]}
        assert engine_run.take_rebuild() == part
        before = client.get(url).json()["parts"][0]["build"]
        assert before["stats"]["bbox"][0] == 20 and before["stale"]
        assert client.post(f"{url}/asks", json={"chat_id": part}).json() == {"closed": []}
        assert engine_run.take_rebuild() is None
        engine_run.run_build(conn, part)
        after = client.get(url).json()["parts"][0]["build"]
        assert after["stats"]["bbox"][0] == 35 and not after["stale"]
        assert states(conn, project) == [("bin_height", "open"), ("rail_width", "measured"), ("lip_height", "dropped")]
        assert mcp_server.answer_ask(conn, project, width, "first") == {"say": None}
        assert engine_run.take_rebuild() is None


@pytest.mark.parametrize("focused", [True, False])
def test_switch_on_a_standalone_part_closes_mixed_cards_once(conn, project, monkeypatch, focused):
    part = db.create_part(conn, project, "hook", HOOK)
    span = dict(name="hook_max_y", question="Measure the opening.", estimate_mm=40, state="unconfirmed")
    stats = {"object_fit": {"spans": [span]}}
    mcp_server._pocket_questions(conn, project, mcp_server._part(conn, project, "hook"), {"stats": stats})
    first = mcp_server._open_asks(conn, project)[0][0]
    ask(conn, project, "lip_height")
    monkeypatch.setattr(engine_run, "_REBUILD", [])
    assert mcp_server.answer_ask(conn, project, first, "one", "42") == {"say": None}
    assert engine_run.take_rebuild() is None
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    with TestClient(Starlette(routes=routes)) as client:
        response = client.post(f"/api/projects/{project}/asks", json={"chat_id": part if focused else None})
        assert response.json() == {"closed": ["lip_height"]}
    assert engine_run.take_rebuild() == part
    assert engine_run.take_rebuild() is None
