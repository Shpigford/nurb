"""The ready program pieces for the parts on nurb's own pages, against pretend parts, in Python and in CircuitPython itself."""

import os
import pathlib
import subprocess
import sys

import pytest

import nurb
from nurb import moving, programs

READY = pathlib.Path(nurb.__file__).parent / "ready"
PIECES = sorted(folder.name for folder in READY.iterdir() if (folder / f"{folder.name}.py").is_file() and folder.name not in ("online", "thirsty", "waterer", "nearby", "tag", "finder"))  # those have tests of their own
RUNNER = pathlib.Path(__file__).with_name("parts_on_a_board.py")
CLUE, PICO = "clue_nrf52840_express", "raspberry_pi_pico"
CIRCUITPYTHON = os.environ.get("NURB_CIRCUITPYTHON")


@pytest.mark.parametrize("interpreter", ["python", "circuitpython"])
@pytest.mark.parametrize("board", [PICO, CLUE])
@pytest.mark.parametrize("piece", PIECES)
def test_it_does_what_its_page_says(piece, board, interpreter):
    if board == CLUE and piece in moving.READY:
        pytest.skip("nothing on a CLUE drives")
    if (piece == "clue_own" and board != CLUE) or (piece == "microphone" and board == CLUE):
        pytest.skip("a CLUE has its own")
    if interpreter == "circuitpython" and not CIRCUITPYTHON:
        pytest.skip("NURB_CIRCUITPYTHON doesn't name CircuitPython's interpreter")
    command = [CIRCUITPYTHON] if interpreter == "circuitpython" else [sys.executable, "-B"]
    ran = subprocess.run([*command, RUNNER, READY / piece, piece, board], capture_output=True, text=True, timeout=60)
    said = [line for line in ran.stdout.splitlines() if not line.startswith("nurb clock ")]  # its time, for the last step
    assert said == ["good"], ran.stdout[-2000:] + ran.stderr[-2000:]


@pytest.mark.parametrize("piece", PIECES)
def test_nurb_has_nothing_to_say_about_it(piece, monkeypatch):
    monkeypatch.setattr(moving, "OPEN", True)
    code = {path.stem: path.read_text(encoding="utf-8") for folder in (READY / piece, READY / "shared", *([READY / "wheels"] if piece == "look" else [])) for path in folder.glob("*.py")}
    wired = {name: signal for name, signal in (("scl", "board.GP5"), ("sda", "board.GP4"), ("door", "board.GP14"), ("servo", "board.GP16"), ("fan", "board.GP15"), ("mic_data", "board.GP20"), ("mic_clock", "board.GP21"), ("head", "board.GP0")) if f"wiring.{name.upper()}" in "".join(code[one] for one in programs.group(piece, code))}
    if "wheels" in code:
        wired |= {"left_a": "board.GP8", "left_b": "board.GP9", "right_a": "board.GP10", "right_b": "board.GP11"}
    assert not programs.name_problem(piece)
    assert programs.check(piece, code, wired, CLUE if piece == "clue_own" else PICO) == []
