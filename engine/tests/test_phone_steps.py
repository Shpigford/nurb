"""The steps on a phone: their names stay, their pictures never mean other bytes, and whoever moved last is right."""

import json
import pathlib

import once
import pytest

from nurb import circuit, db, instructions, phone_steps, places, wiring_steps

PLANT = pathlib.Path(__file__).parents[1] / "examples" / "electronics" / "plant"


@pytest.fixture
def part(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect()
    project = db.create_project(conn, "clock")
    yield conn, project, db.create_part(conn, project, "clock", "x = 1")
    conn.close()


def test_a_step_keeps_its_name_when_one_comes_before_it():
    step = lambda text, heading="1", **more: {"text": text, "heading": heading, **more}  # noqa: E731
    before = [step("Get these ready.", "Parts"), step("Glue it.", "1"), step("Blue wire", "2", wire=4), step("Put it on.", "3", code=True), step("Unplug USB.", "4"), step("Unplug USB.", "5")]
    after = [before[0], step("Drill it.", "1"), step("Glue it.", "2"), step("My wire is green", "3", wire=4), *before[3:]]
    was, now = places.ids(before), places.ids(after)
    assert len(set(was)) == 6 and was[2:4] == ["wire-4", "code"]
    assert [name for name in now if name in was] == was


def test_whoever_moved_last_is_right(part, monkeypatch):
    conn, project, clock = part
    now = [1_000_000]
    monkeypatch.setattr(places, "_now", lambda: now[0])
    assert places.move(conn, clock, {"step": "parts", "end": "first"}) == (None, False)  # looking at it begins nothing
    here, _ = places.move(conn, clock, {"step": "a", "n": 3, "of": 9})
    assert places.begun(here)
    now[0] += 5000
    # A phone without a signal went there before the computer did, and says so only now.
    assert places.move(conn, clock, {"step": "b", "n": 2, "of": 9}, ago=6000) == (here, False)
    later, moved = places.move(conn, clock, {"step": "b", "n": 2, "of": 9}, ago=1000)
    assert moved and later["moved"] > here["moved"]
    assert not places.begun(places.move(conn, clock, {"step": "done", "end": "last"})[0])


def test_a_place_goes_along_when_alike_steps_became_one(part):
    conn, project, clock = part
    steps = [{"heading": "1", "text": "Start with the floor."}, {"heading": "2", "text": "Glue the four sides.", "was": 4}, {"heading": "3", "text": "Add the lid."}]
    places.move(conn, clock, {"step": "gone", "n": 4, "of": 6})
    now = places.carried(conn, clock, steps)
    assert (now["step"], now["n"], now["of"]) == (places.ids(steps)[1], 2, 3) and places.of(conn, clock) == now
    places.move(conn, clock, {"step": "another design", "n": 4, "of": 9})
    assert places.carried(conn, clock, steps)["step"] == "another design"


def test_somebody_at_the_bench_hears_that_the_code_is_on(part):
    conn, project, clock = part
    places.move(conn, clock, {"step": "code", "n": 5, "of": 9})
    assert project in places.WAITING
    places.coded(conn, project)
    assert places.of(conn, clock)["coded"] and project not in places.WAITING
    assert "coded" not in places.move(conn, clock, {"step": "next", "n": 6, "of": 9})[0]
    assert places.on_it({"state": "running"}) and not places.on_it({"state": "running", "last": {"why": "gone"}}) and not places.on_it({"state": "running", "connects": True, "online": "no"})


def test_the_same_steps_have_the_same_name_and_the_computer_its_own():
    found = once.build(PLANT, "thirsty_plant")

    wired = wiring_steps.of(circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"]))))
    steps = instructions.assembly_plan(found["glb_bytes"], "Plant", str.capitalize, hardware=found["stats"].get("hardware") or [], wired=wired)

    def told(title):
        return phone_steps.told(steps, title, found["glb_bytes"], ("green", title, 1))

    (said, draws), (again, _), (other, _) = told("Plant"), told("Plant"), told("Basil")
    assert said["set"] == again["set"] != other["set"]
    where = {step["title"]: step["where"] for step in said["steps"]}
    assert where["Take the boards to your computer."] == "code" and where["Plug in USB and let the sensor feel."] == "computer" and where["Unplug USB."] == "here"
    named = json.dumps(said)
    assert draws and all(f'"{name}"' in named for name in draws)
    assert phone_steps.drawn(draws[said["steps"][2]["pictures"][0]["name"]], True).startswith(b"\x89PNG")
