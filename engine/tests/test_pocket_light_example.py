"""The example on a lithium battery, whole: nobody has power under their screwdriver, and the battery comes out again."""

import json
import pathlib

import once

from nurb import circuit, instructions, reach, wiring_steps

ROOT = pathlib.Path(__file__).parents[1] / "examples" / "electronics" / "pocket_light"


def test_the_battery_goes_in_last_and_nothing_is_wrong_with_it():
    found = once.build(ROOT, "pocket_light", {})
    assert found["error"] is None, found["error"]
    assert [f for f in found["findings"] if f.get("severity") in ("fail", "warn")] == []
    record, hardware = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"]))), found["stats"].get("hardware") or []
    assert [f["plain"] for f in circuit.told(record, {"glow": (ROOT / "code" / "glow.py").read_text(encoding="utf-8")})["findings"] if f["severity"] == "fail"] == []
    assert reach.shut(found["glb_bytes"], hardware, record)[0] == []
    said = [step["text"] for step in instructions.assembly_plan(found["glb_bytes"], "Pocket light", str, hardware=hardware, wired=wiring_steps.of(record))]
    at = [next(n for n, text in enumerate(said) if text.startswith(words)) for words in ("Put the code on the board.", "Unplug USB.", "Put the Adafruit Feather RP2040 into the tray.", "Put the battery into the tray.", "Push the battery’s plug into", "Close it with the lid.", "Try it.", "When it is empty: charge it.")]
    assert at == sorted(at), said
