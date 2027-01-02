"""nurb's ready programs that talk over Bluetooth, several pretend boards against each other, in Python and in CircuitPython."""

import os
import pathlib
import re
import subprocess
import sys

import pytest

import nurb
from nurb import board_book, guide, programs

READY = pathlib.Path(nurb.__file__).parent / "ready"
RUNNER = pathlib.Path(__file__).with_name("nearby_on_a_board.py")
CASES = ["finds", "noisy", "many", "silent_tag", "box_off", "radio_trouble", "other_group"]
CODE = {path.stem: path.read_text(encoding="utf-8") for one in ("nearby", "tag", "finder", "knob", "screen", "shared") for path in (READY / one).glob("*.py")}
SMALL, WIRED = "seeed_xiao_esp32c3", {"scl": "board.D5", "sda": "board.D4"}


@pytest.mark.parametrize("interpreter", ["python", "circuitpython"])
@pytest.mark.parametrize("case", CASES)
def test_they_find_each_other(case, interpreter):
    python = sys.executable if interpreter == "python" else os.environ.get("NURB_CIRCUITPYTHON")
    if not python:
        pytest.skip("NURB_CIRCUITPYTHON doesn't name CircuitPython's interpreter")
    ran = subprocess.run([python, *(["-B"] if interpreter == "python" else []), str(RUNNER), str(READY), case], capture_output=True, text=True, timeout=60)
    assert ran.stdout == "good\n", ran.stdout[-1500:] + ran.stderr[-1500:]


def test_both_programs_pass_on_a_board_with_bluetooth():
    assert programs.check("tag", CODE, {"light": "board.D3"}, SMALL) == []
    assert programs.check("finder", CODE, WIRED, SMALL) == []


def test_a_board_without_bluetooth_is_refused():
    """CircuitPython has _bleio on a Pico too, and there it only talks to a second chip."""
    for board in ("raspberry_pi_pico", "raspberry_pi_pico_w", "raspberry_pi_pico2_w"):
        [wrong] = [row for row in programs.check("tag", CODE, {"light": "board.GP3"}, board) if row["severity"] == "fail"]
        assert wrong["rule"] == "no_radio" and "electronics-radio" in wrong["plain"]
    assert {known["chip"] for known in board_book.BOARDS.values() if "_bleio" in known["modules"]} >= {"nrf52840", "esp32", "esp32c3", "esp32c6", "esp32s3"}


def test_what_comes_through_the_air_starts_no_motor():
    hears = 'import nearby\nnearby.join("a", "b")\nwhile True:\n    nearby.step()\n    if nearby.heard("c") == "go":\n        print("nurb state=go")\n'
    says = hears.replace('    if nearby.heard("c") == "go":\n        print("nurb state=go")\n', '    nearby.say("dry")\n')
    assert [row["rule"] for row in programs.check("main", {**CODE, "main": hears}, None, SMALL, moves=True)] == ["motor_listens"]
    assert programs.check("main", {**CODE, "main": says}, None, SMALL, moves=True) == [] == programs.check("main", {**CODE, "main": hears}, None, SMALL)


def test_what_the_guide_shows_passes_the_rules():
    text = guide.topic_text("electronics-radio")
    for program in re.findall(r"```python\n(import .*?)```", text, re.S):
        assert programs.check("one", {**CODE, "one": program}, None, SMALL) == []
