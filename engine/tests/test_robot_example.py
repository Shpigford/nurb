"""The first robot of nurb's own, whole: three bodies on the same insides, its steps, and its program on a pretend floor."""

import json
import pathlib

import pytest
from test_rooms import _open, rules  # noqa: F401

from nurb import circuit, engine_run, instructions, programs, reach, rooms, weeks, wiring_steps

ENGINE = pathlib.Path(__file__).parents[1]
ROOT, READY = ENGINE / "examples" / "electronics" / "robot", ENGINE / "src" / "nurb" / "ready"
PIECES = {path.stem: path.read_text(encoding="utf-8") for path in (*(READY / name / f"{name}.py" for name in ("wheels", "look", "distance")), READY / "shared" / "chain.py", ROOT / "code" / "hand_friend.py")}


def built(look):
    found = engine_run._build_in_process(ROOT, "floor_robot", {"look": look}, defer_render=True)
    assert found["error"] is None, found["error"]
    return found, circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))


@pytest.mark.parametrize("look", ["Cat", "Snail", "Bus"])
def test_each_body_goes_on_the_same_insides(look):
    found, record = built(look)
    assert [f for f in found["findings"] if f.get("severity") in ("fail", "warn")] == []
    assert [f["plain"] for f in circuit.told(record, PIECES)["findings"] if f["severity"] == "fail"] == [] and record["stand"]["boxes"]


def test_its_steps_start_with_the_wires_and_end_on_the_floor():
    found, record = built("Cat")
    hardware = found["stats"].get("hardware") or []
    said = [step["text"] for step in instructions.assembly_plan(found["glb_bytes"], "Robot", lambda name: name.replace("_", " "), hardware=hardware, wired=wiring_steps.of(record))]
    at = [next(n for n, text in enumerate(said) if text.startswith(words)) for words in (
        "Red left motor wire: into M3A.", "Put the left motor into the motor deck.", "Put the robot board into the robot base.", "Close it with the motor deck.", "Lay the face holder over the shaft of the servo.", "Put the left wheel on the left motor.")]
    assert at == sorted(at) and not any("robot insides" in text for text in said), said
    assert reach.shut(found["glb_bytes"], hardware, record)[0] == []


def test_it_behaves_on_the_pretend_floor():
    _, record = built("Cat")
    job, cases = weeks.plan(record, "robot")
    signals = circuit.check(record)["signals"]["robot"]
    job = {**job, "files": {**PIECES, "wiring": programs.wiring_py(signals)}, "main": "hand_friend"}
    said = rooms.tell([weeks.run(one) for one in rooms.jobs(job, cases)], record.get("most", {}).get("robot", {}))
    assert rules(said) == set() and said["state"] == "done", said["say"]
