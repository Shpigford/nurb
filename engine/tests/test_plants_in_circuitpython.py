"""Both plants' programs in CircuitPython's own interpreter, as they lie in examples and with the wires of their designs, and the
ready waterer an agent can take whole. (The other ready one, thirsty, is the plant's own: test_ready_plant.py.)

Everywhere else nurb runs them in ordinary Python, which reads more than a board does. NURB_CIRCUITPYTHON says where the
interpreter is: the workflow `boards` builds it from CircuitPython's source, and without it these tests are skipped.
"""

import contextlib
import json
import os
import pathlib
import re
import subprocess

import pytest

from nurb import board_finding, circuit, db, engine_run, folder, programs
from nurb.board_listen import Listener

INTERPRETER = os.environ.get("NURB_CIRCUITPYTHON")
pytestmark = pytest.mark.skipif(not INTERPRETER, reason="NURB_CIRCUITPYTHON doesn't name CircuitPython's interpreter")
READY = pathlib.Path(programs.__file__).parent / "ready"
EXAMPLES = pathlib.Path(__file__).parents[1] / "examples" / "electronics"
RUNNER = pathlib.Path(__file__).with_name("on_a_board.py")
PLANTS = {"plant": "clue_nrf52840_express", "pico_plant": "raspberry_pi_pico"}
MINUTE, SOAK = 60, 600


class Board:
    """A program and its wires, in a folder as they lie on the board."""

    def lay(self, home, board, entry, code, signals):
        self.home, self.board, self.entry, self.code = home, board, entry, home / "code"
        self.code.mkdir()
        for stem, text in {**code, "wiring": programs.wiring_py(signals)}.items():
            (self.code / f"{stem}.py").write_text(text, encoding="utf-8")

    def run(self, kept, minutes, **job):
        """What the board did and said. `kept` is the file its memory lies in, which outlives the power."""
        job = {"board": self.board, "entry": self.entry, "seconds": minutes * MINUTE, "presses": [], "feels": [[0, 0.3]], **job}
        (self.home / "job.json").write_text(json.dumps(job))
        ran = subprocess.run([INTERPRETER, RUNNER, self.code, self.home / "job.json", kept], capture_output=True, text=True, timeout=120)
        assert ran.returncode == 0, ran.stdout[-500:] + ran.stderr[-3000:]
        *said, did = ran.stdout.splitlines()
        heard = [event for line in said for event in Listener().feed((line + "\r\n").encode()) if event["is"] == "values"]
        return {**json.loads(did), "said": [event["values"] for event in heard]}


class Plant(Board):
    def __init__(self, name, home):
        self.name = name
        code = {path.stem: path.read_text(encoding="utf-8") for path in (EXAMPLES / name / "code").glob("*.py")}
        with contextlib.closing(db.connect()) as conn:
            project, _ = folder.import_folder(conn, EXAMPLES / name)
            db.approve_project(conn, project)
            part = next(row for row in db.parts_of(conn, project) if row["name"] == "thirsty_plant")
            engine_run.run_build(conn, part["id"])
            [told] = circuit.of_project(conn, project)
        [program] = told["programs"]
        signals = program["signals"]
        # The CLUE's buttons are on the board itself, and the Pico's come with its screen.
        turned = "UPSIDE_DOWN = True" in code.get("thirsty", "")  # then its cheeks have changed sides
        self.right = signals.get("button_a", "board.P5" if turned else "board.P11").split(".")[1]
        self.left = signals.get("stick_press", "board.P11" if turned else "board.P5").split(".")[1]
        self.lay(home, PLANTS[name], program["code"], code, signals)

    def first(self):
        """A person teaches it the sensor, and then it stands in dry soil."""
        return {"presses": [[10, 0.4, [self.right]], [30, 0.4, [self.right]]], "feels": [[0, 0], [20, 1], [40, 0.3]]}


@pytest.fixture(scope="module", params=PLANTS)
def plant(request, tmp_path_factory):
    home = tmp_path_factory.mktemp("home")
    with pytest.MonkeyPatch.context() as patch:
        patch.setenv("NURB_HOME", str(home))
        yield Plant(request.param, tmp_path_factory.mktemp("board"))


def test_the_interpreter_is_the_version_nurb_puts_on_a_board():
    said = subprocess.run([INTERPRETER, "-c", "import sys; print('%d.%d.%d' % sys.implementation.version[:3], 16777217.0 == 16777216.0)"], capture_output=True, text=True).stdout.split()
    assert said[1] == "True"                                # and it counts as coarsely as a board
    for board in PLANTS.values():
        assert f"{board}-en_US-{said[0]}.uf2" in board_finding.BOARDS[board]["python"]["url"]


def states(did):
    return [line["state"] for line in did["said"]]


def knows(did):
    return bool(states(did)) and not [state for state in states(did) if "learning" in state]


def test_it_reads_the_programs_that_an_agent_takes_ready():
    """Their brain is the plants' own, and the one for a Pico without a screen is only there."""
    for path in sorted(READY.rglob("*.py")):
        said = subprocess.run([INTERPRETER, "-c", f"compile(open({str(path)!r}).read(), 'x', 'exec')"], capture_output=True, text=True, timeout=30)
        assert said.returncode == 0 and "Error" not in said.stdout + said.stderr, (path.name, said.stdout, said.stderr)


def test_it_learns_drinks_when_it_is_dry_and_is_happy(plant, tmp_path):
    did = plant.run(tmp_path / "nvm", 45, wetter=0.04, **plant.first())
    assert did["ended"] == "over" and did["screens"] >= 4
    assert len(did["runs"]) == 2 and all(at > SOAK and 1.9 < long < 2.2 for at, long in did["runs"]), did["runs"]
    said = states(did)
    assert "learning" in said[0] and "drinking" in said and said[-1] == "happy"
    assert float(did["said"][-1]["drinks"]) == 2


def test_after_a_power_cut_it_knows_everything(plant, tmp_path):
    first = plant.run(tmp_path / "nvm", 15, **plant.first())
    again = plant.run(tmp_path / "nvm", 15)
    assert knows(again) and len(first["runs"]) == len(again["runs"]) == 1 and again["runs"][0][0] > SOAK
    assert float(again["said"][-1]["drinks"]) == 2
    assert [again["said"][0][key] for key in ("air", "wet", "thirsty")] == [first["said"][-1][key] for key in ("air", "wet", "thirsty")]


@pytest.mark.parametrize("far", [0, 0.5, 0.95])
def test_the_power_goes_in_the_middle_of_any_saving(plant, tmp_path, far):
    saves = plant.run(tmp_path / "nvm", 30, **plant.first())["saves"]
    learned = 2 if plant.name == "pico_plant" else 1        # the Pico forgets first, also when there is nothing to forget
    assert len(saves) >= learned + 4                        # and two for each drink: before it, and once it is over
    for n in range(1, len(saves) + 1):
        kept = tmp_path / f"nvm{n}"
        assert plant.run(kept, 30, cut=[n, far], **plant.first())["ended"] == "power"
        again = plant.run(kept, 1)
        assert again["ended"] == "over" and again["runs"] == [], n
        assert knows(again) == (n > learned), n
        if knows(again):
            assert float(again["said"][-1]["drinks"]) == (n - learned - 1) // 2, n


@pytest.mark.parametrize("far", [0, 0.5, 0.95])
def test_the_power_goes_at_the_first_saving_after_every_start(plant, tmp_path, far):
    """So each time only the last good copy is left, and the next one must not go where that is."""
    plant.run(tmp_path / "nvm", 15, **plant.first())
    for _ in range(4):
        did = plant.run(tmp_path / "nvm", 15, cut=[1, far])
        assert did["ended"] == "power" and did["runs"] == [] and knows(did)
    again = plant.run(tmp_path / "nvm", 1)
    assert knows(again) and float(again["said"][-1]["drinks"]) == 1


def test_a_full_page_is_erased_once_and_loses_nothing(plant, tmp_path):
    kept = tmp_path / "nvm"
    first = plant.run(kept, 15, **plant.first())
    if plant.name == "plant":
        assert set(first["saves"]) == {"erased"}            # the CLUE's chip always erases, so it has two pages in turn
        return
    assert set(first["saves"]) == {"added"}
    # Months of drinks, written with the plant's own memory, until one more copy fits.
    memory = {}
    exec((plant.code / "memory.py").read_text(encoding="utf-8"), memory)
    held = bytearray(kept.read_bytes())
    full = memory["Memory"](held, re.search(r'Memory\(microcontroller\.nvm, "(\w+)"\)', (plant.code / f"{plant.entry}.py").read_text(encoding="utf-8"))[1])
    while full.free + 2 * full.size <= memory["PAGE"]:
        full.write(*full.said[:4], full.said[4] + 1)
    kept.write_bytes(held)
    did = plant.run(kept, 15)
    assert knows(did) and did["saves"] == ["added", "erased"] and float(did["said"][0]["drinks"]) == full.said[4] > 100
    again = plant.run(kept, 1)
    assert knows(again) and float(again["said"][-1]["drinks"]) == full.said[4] + 1


def test_both_cheeks_make_it_forget_what_it_learned_and_not_what_it_drank(plant, tmp_path):
    plant.run(tmp_path / "nvm", 15, **plant.first())
    did = plant.run(tmp_path / "nvm", 5, presses=[[60, 6, [plant.right, plant.left]]])
    assert did["ended"] == "reset" and 62 <= did["at"] <= 65
    learns = plant.run(tmp_path / "nvm", 15, **plant.first())
    assert "learning" in states(learns)[0] and float(learns["said"][-1]["drinks"]) >= 2


def test_a_loose_wire_and_a_sensor_out_of_the_soil_never_start_the_pump(plant, tmp_path):
    plant.run(tmp_path / "nvm", 2, **plant.first())
    did = plant.run(tmp_path / "nvm", 90, feels=[[0, None], [2400, 0], [4800, 0.9]], presses=[[1200, 0.4, [plant.right]]])
    assert did["ended"] == "over" and did["runs"] == []
    said = " ".join(states(did))
    assert "can't" in said or "no" in said
    assert states(did)[-1] == "happy"


def test_a_press_is_a_small_drink_also_on_a_board_that_was_on_for_a_month(plant, tmp_path):
    """Its clock moves in steps of half a second by then."""
    plant.run(tmp_path / "nvm", 2, **plant.first())
    did = plant.run(tmp_path / "nvm", 15, up=30 * 86400, presses=[[60, 0.5, [plant.right]]])
    assert did["ended"] == "over" and len(did["runs"]) == 2
    (pressed, small), (alone, whole) = did["runs"]
    assert 60 <= pressed < 62 and 0.9 < small < 1.2 and alone > pressed + SOAK - 2 and 1.9 < whole < 2.2


@pytest.fixture(params=PLANTS.values())
def waterer(request, tmp_path):
    """The one without a screen and without buttons. It knows its sensor's volts, so nobody teaches it."""
    it = Board()
    code = {path.stem: path.read_text(encoding="utf-8") for path in (READY / "waterer").glob("*.py")}
    pins = {"pump": "board.GP22", "soil": "board.GP27"} if "pico" in request.param else {"pump": "board.P2", "soil": "board.P1"}
    it.lay(tmp_path, request.param, "waterer", code, pins)
    return it


def test_the_ready_waterer_drinks_when_it_is_dry_and_stops_when_it_is_wet(waterer, tmp_path):
    did = waterer.run(tmp_path / "nvm", 60, wetter=0.06, volts=[2.6, 1.2], feels=[[0, 0.2]])
    assert did["ended"] == "over" and len(did["runs"]) == 2 and all(at > SOAK and 1.9 < long < 2.2 for at, long in did["runs"]), did["runs"]
    assert states(did)[-1] == "happy" and float(did["said"][-1]["drinks"]) == 2


@pytest.mark.parametrize("far", [0, 0.5, 0.95])
def test_the_ready_waterer_keeps_count_through_power_cuts(waterer, tmp_path, far):
    first = waterer.run(tmp_path / "nvm", 15, volts=[2.6, 1.2], feels=[[0, 0.2]])
    assert len(first["runs"]) == 1
    for _ in range(3):
        did = waterer.run(tmp_path / "nvm", 15, volts=[2.6, 1.2], feels=[[0, 0.2]], cut=[1, far])
        assert did["ended"] == "power" and did["runs"] == []
    again = waterer.run(tmp_path / "nvm", 1, volts=[2.6, 1.2])
    assert float(again["said"][-1]["drinks"]) == 1


def test_the_ready_waterer_never_waters_blind(waterer, tmp_path):
    did = waterer.run(tmp_path / "nvm", 90, volts=[2.6, 1.2], feels=[[0, None], [2700, 0]])
    assert did["ended"] == "over" and did["runs"] == []
    said = states(did)
    assert said[0].startswith("no") and said[-1].startswith("can't"), said      # "no answer: is the sensor's wire loose?"
