"""The first robot of nurb's own, whole: three bodies on the same insides, its steps, and its program on a pretend floor."""

import json
import pathlib

import once
import pytest
from test_rooms import _open, rules  # noqa: F401

from nurb import circuit, engine_run, instructions, programs, reach, rooms, weeks, wiring_steps

ENGINE = pathlib.Path(__file__).parents[1]
ROOT, READY = ENGINE / "examples" / "electronics" / "robot", ENGINE / "src" / "nurb" / "ready"
PIECES = {path.stem: path.read_text(encoding="utf-8") for path in (*(READY / name / f"{name}.py" for name in ("wheels", "look", "distance")), READY / "shared" / "chain.py", ROOT / "code" / "hand_friend.py")}


def built(look):
    found = once.build(ROOT, "floor_robot", {"look": look})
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
        "Red left motor wire: into M3A.", "Put the left motor into the motor deck.", "Put the robot board into the robot base.", "Close it with the motor deck.", "Lay the face holder over the shaft of the servo.", "Put the left wheel on the left motor from the side.", "Put the distance sensor in the face holder.")]
    assert at == sorted(at) and not any("robot insides" in text for text in said), said
    # Both motors sit on top of the deck, and the battery box on its plate: looked at from below they would hide behind it.
    assert "Take the motor deck, the side for the left motor towards you." in said and "Take the battery plate, the side for the batteries towards you." in said
    plan = instructions.assembly_plan(found["glb_bytes"], "Robot", lambda name: name.replace("_", " "), hardware=hardware, wired=wiring_steps.of(record))
    looks = {step["text"].split(".")[0]: step["pictures"][0][0].eye.way.round().tolist() for step in plan if step["text"].startswith(("Put the left motor", "Put the batteries"))}
    assert looks == {"Put the left motor into the motor deck": [0, 0, 1], "Put the batteries on the battery plate": [0, 0, 1]}
    assert reach.shut(found["glb_bytes"], hardware, record)[0] == []


def test_it_behaves_on_the_pretend_floor():
    _, record = built("Cat")
    job, cases = weeks.plan(record, "robot")
    signals = circuit.check(record)["signals"]["robot"]
    job = {**job, "files": {**PIECES, "wiring": programs.wiring_py(signals)}, "main": "hand_friend"}
    said = rooms.tell([weeks.run(one) for one in rooms.jobs(job, cases)], record.get("most", {}).get("robot", {}))
    assert rules(said) == set() and said["state"] == "done", said["say"]
