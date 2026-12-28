"""Whether a screwdriver gets to every screw, beside the build: what is asked for last comes first, what is outdated is dropped,
and an agent's question waits for the answer."""

import functools
import json
import pathlib
import threading
import time
import types

import manifold3d
import numpy as np
import pytest
import trimesh

from nurb import circuit, db, engine_run, instructions, mcp_server, progress, reach, wiring_steps

ENGINE = pathlib.Path(__file__).parents[1]
FOUND = {"rule": "screw_shut", "severity": "warn", "where": [], "plain": "No screwdriver gets to the screw at the lid: the box is in the way when it goes in."}


@pytest.fixture
def conn(tmp_path):
    conn = db.connect(tmp_path / "nurb.db")
    yield conn
    conn.close()


@pytest.fixture
def robot(conn, monkeypatch):
    """`build(name, n)` stores the nth build of an assembly, and gives what `looked` takes."""
    monkeypatch.setattr(reach, "_kept", type(reach._kept)())
    pid = db.create_project(conn, "Robot")
    parts = {}

    def build(name, n):
        if name not in parts:
            db.create_part(conn, pid, name, "# the design")
            parts[name] = next(row for row in db.parts_of(conn, pid) if row["name"] == name)
        part = parts[name]
        stats = {"glb_hash": f"{name} {n}", "hardware": []}
        with db.transaction(conn):
            conn.execute(
                "INSERT INTO build_runs (id, revision_id, status, findings, inspect_report, params, stats, glb, started_at, finished_at) VALUES (?, ?, 'ok', '[]', '[]', '{}', ?, ?, ?, 'now')",
                (f"{name}-{n}", part["current_revision_id"], json.dumps(stats), stats["glb_hash"].encode(), f"2026-12-28T00:00:{n:02}"))
        return part, stats, {}

    yield build
    while reach._waiting:  # nothing of this may run on into the next test
        reach._waiting.clear()
    if worker := reach._worker:
        worker.join(5)


@pytest.fixture
def work(monkeypatch):
    """`shut` as steps of 10 ms: 1 for each design, or as many as `work.takes` says. What it began and what it finished."""
    said = types.SimpleNamespace(takes={}, began=[], done=[])

    def shut(glb, hardware, record):
        said.began.append(glb.decode())
        for n in range(said.takes.get(glb.decode(), 1)):
            progress.say("ordering", None, n, 100)
            time.sleep(0.01)
        said.done.append(glb.decode())
        return [FOUND], ["Drill"]

    monkeypatch.setattr(reach, "shut", shut)
    return said


def until(true):
    end = time.monotonic() + 20
    while not true():
        assert time.monotonic() < end
        time.sleep(0.005)


def test_a_design_that_changed_is_dropped_and_the_new_one_looked_at(conn, robot, work):
    work.takes["car 1"] = 100_000
    assert reach.looked(conn, *robot("car", 1)) is None
    until(lambda: work.began == ["car 1"])
    second = robot("car", 2)
    assert reach.looked(conn, *second) is None
    reach.wait(second[0]["id"])
    assert reach.looked(conn, *second) == ([FOUND], ["Drill"]) and work.done == ["car 2"]


def test_asking_again_and_again_works_it_out_once(conn, robot, work):
    work.takes["car 1"] = 30
    car = robot("car", 1)
    while reach.looked(conn, *car) is None:
        time.sleep(0.01)
    until(lambda: reach._worker is None)
    assert work.began == ["car 1"]


def test_what_was_asked_for_last_comes_first(conn, robot, work):
    work.takes["car 1"] = 40
    assert reach.looked(conn, *robot("car", 1)) is None
    until(lambda: work.began)
    for name in ("cart", "pet"):
        reach.looked(conn, *robot(name, 1))
    until(lambda: reach._worker is None)
    assert work.done == ["car 1", "pet 1", "cart 1"]


@pytest.mark.parametrize("why, says", [(instructions.Nothing("there is nothing here to put together"), []), (StopIteration(), ["not_looked"]), (ValueError("operands could not be broadcast"), ["not_looked"])])
def test_a_look_that_fails_ends_the_wait_and_is_never_silent(conn, robot, monkeypatch, why, says):
    def broken(*_):
        raise why

    monkeypatch.setattr(reach, "shut", broken)
    car = robot("car", 1)
    reach.looked(conn, *car)
    reach.wait(car[0]["id"])
    assert [one["rule"] for one in reach.looked(conn, *car)[0]] == says and set(says) <= set(circuit.WAYS_OUT)


def test_read_findings_waits_and_lets_the_others_work_meanwhile(conn, robot, work, monkeypatch):
    """An agent asked 13 times, got "still looking" each time, and never heard of its screws."""
    work.takes["car 1"] = 30
    part, stats, record = robot("car", 1)

    def wiring(conn, part, stats):
        seen = reach.looked(conn, part, stats, record)
        return {"looking": True} if seen is None else {"findings": seen[0]}

    monkeypatch.setattr(mcp_server, "_wiring", wiring)
    ask = lambda: json.loads(mcp_server.dispatch(conn, "read_findings", {"project_id": part["project_id"], "part_name": "car"}, "http://x").content[0].text)  # noqa: E731
    lock, free = threading.Lock(), []
    wait = reach.wait
    monkeypatch.setattr(reach, "wait", lambda part_id: (free.append(not lock.locked()), wait(part_id)))
    with lock, engine_run.holding(lock):
        said = ask()
    assert said["circuit"] == {"findings": [FOUND]} and free == [True]

    monkeypatch.setattr(reach, "WAIT", 0.05)
    work.takes["car 2"] = 100_000
    robot("car", 2)
    assert ask()["circuit"] == {"looking": True}, "and it says so when that takes too long"


def test_what_an_agent_hears_meanwhile_promises_no_seconds():
    record = {"devices": [], "joins": [], "findings": [], "programs": [], "budget": {}, "looking": True}
    said = " ".join(circuit.brief(record)["not_ready"])
    assert "can take a minute" in said and "it waits for the answer" in said and "seconds" not in said


# ---- the same answer with less work


@functools.cache
def built(folder, name):
    found = engine_run._build_in_process(ENGINE / folder, name, {}, defer_render=True)
    assert found["error"] is None, found["error"]
    return found["glb_bytes"], found["stats"].get("hardware") or [], circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))


@pytest.mark.parametrize("folder, name", [("examples/electronics/plant", "thirsty_plant"), ("tests/wired/street", "street_light")])
def test_without_the_pictures_it_finds_the_same(folder, name, monkeypatch):
    glb, hardware, record = built(folder, name)
    quick, table = reach.shut(glb, hardware, record), wiring_steps.Table
    monkeypatch.setattr(wiring_steps, "Table", lambda record, drawn=True: table(record))
    assert reach.shut(glb, hardware, record) == quick


def cube(at):
    solid = manifold3d.Manifold.cube((10, 10, 10), True).translate(at).to_mesh()
    return [("box", trimesh.Trimesh(np.asarray(solid.vert_properties), np.asarray(solid.tri_verts), process=False))]


def test_only_a_piece_that_changed_is_measured_again(monkeypatch):
    measured, gap = [], instructions._gap
    monkeypatch.setattr(instructions, "_measured", {})
    monkeypatch.setattr(instructions, "_gap", lambda one, other: measured.append(1) or gap(one, other))
    near = lambda x: instructions._gap_between(cube((0, 0, 0)), cube((x, 0, 0)))  # noqa: E731
    first = near(10.5)
    assert abs(first - 0.5) < 1e-3 and near(10.5) == first and len(measured) == 1
    assert near(10.1) < first and len(measured) == 2, "it moved"


@pytest.mark.parametrize("over", [True, False])
def test_a_case_that_a_servo_turns_is_closed_on_the_table_and_then_goes_onto_the_shaft(over):
    """A robot's head with its eyes in it. Assemble answered with an error, and the check said nothing."""
    found = engine_run._build_in_process(ENGINE / "tests" / "wired" / "turned", "lookout", {"over": over}, defer_render=True)
    assert found["error"] is None, found["error"]
    record = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))
    plan = instructions.assembly_plan(found["glb_bytes"], "Lookout", lambda name: name.replace("_", " "), hardware=[], wired=wiring_steps.of(record))
    said = [step["text"] for step in plan]
    at = [next(n for n, text in enumerate(said) if text.startswith(words)) for words in (
        "Take the lookout head, its open side", "Put the distance sensor into the lookout head", "Close it with the lookout back. Fasten it with 2", "Take the lookout lid",
        *(("Lay the lookout head over the shaft", "Press the arm") if over else ("Press the arm", "Fasten the arm", "Unplug USB", "Put the lookout head over the arm")))]
    hat = said.index("Put the lookout hat on the lookout head.")
    unplugged = [n for n, text in enumerate(said) if text == "Unplug USB."][-1]
    if not over:
        at[-2] = unplugged  # the first one is on the table, with the wires
    assert at == sorted(at) and hat > max(*at, unplugged), said
    assert "Nothing holds the distance sensor in the lookout head: it can slide about or fall out." in [one["plain"] for one in reach.shut(found["glb_bytes"], [], record)[0]]


def test_a_clip_that_is_a_small_case_goes_onto_the_box_closed():
    found = engine_run._build_in_process(ENGINE / "tests" / "wired" / "clipcase", "desk_button", {}, defer_render=True)
    assert found["error"] is None, found["error"]
    record = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))
    said = [step["text"] for step in instructions.assembly_plan(found["glb_bytes"], "Desk button", lambda name: name.replace("_", " "), hardware=[], wired=wiring_steps.of(record))]
    at = [said.index(text) for text in ("Put the button board into the clip case.", "Close it with the clip cover. Fasten it with 2 Phillips pan-head self-tapping screws.", "Close it with the lid.", "Fasten the clip case to the box.", "Clip the box onto the edge of your desk.")]
    assert at == sorted(at), said
