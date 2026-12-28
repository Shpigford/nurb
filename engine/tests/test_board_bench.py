"""Testing one wire: what is run, what a reading means, and that nobody can hand a board lines of their own."""

import inspect

import pytest
from pretend_board import Board, fill
from test_board_link import desk, library, until  # noqa: F401

from nurb import board_bench, board_copy, board_link
from nurb.board_finding import Trouble

RECORD = {
    "devices": {
        "clue": {"name": "Adafruit CLUE", "runs": "clue_nrf52840_express", "pins": {
            "1": {"does": "io", "volts": 3.3, "analog": True, "code": "board.P1"}, "2": {"does": "io", "volts": 3.3, "analog": True, "code": "board.P2"},
            "0": {"does": "io", "volts": 3.3, "code": "board.P0"}, "3V": {"does": "supply", "volts": 3.3}, "GND": {"does": "ground"}}},
        "driver": {"name": "Motor board", "pins": {"2": {"does": "io", "volts": 3.3}, "M+": {"does": "supply", "volts": 3.3}, "M-": {"does": "switch", "by": "2"}, "GND": {"does": "ground"}}},
        "pump": {"name": "The pump", "motor": True, "pins": {"red": {"does": "need", "volts": 3.0}, "black": {"does": "back"}}},
        "soil": {"name": "the soil sensor", "pins": {"VCC": {"does": "need", "volts": 3.3}, "GND": {"does": "ground"}, "AOUT": {"does": "out", "volts": 3.0, "analog": True}}},
        "knob": {"name": "the button", "pins": {"a": {"does": "out", "volts": 0}, "b": {"does": "ground"}}},
    },
    "joins": [
        {"kind": "plug", "pairs": [[["clue", "2"], ["driver", "2"]], [["clue", "GND"], ["driver", "GND"]]]},
        {"kind": "wire", "pairs": [[["soil", "AOUT"], ["clue", "1"]]]},
        {"kind": "wire", "pairs": [[["soil", "VCC"], ["clue", "3V"]]]},
        {"kind": "wire", "pairs": [[["soil", "GND"], ["clue", "GND"]]]},
        {"kind": "wire", "pairs": [[["pump", "red"], ["driver", "M+"]]]},
        {"kind": "wire", "pairs": [[["pump", "black"], ["driver", "M-"]]]},
        {"kind": "wire", "pairs": [[["knob", "a"], ["clue", "0"]]]},
        {"kind": "wire", "pairs": [[["knob", "b"], ["clue", "GND"]]]},
    ],
    "programs": {"clue": "thirsty"},
}


def test_a_thing_is_tested_when_its_last_wire_is_in():
    found = board_bench.tests(RECORD)
    assert {n: (it["test"], it["pin"]) for n, it in found.items()} == {4: ("feel", "board.P1"), 6: ("nudge", "board.P2"), 8: ("pressed", "board.P0")}
    assert board_bench.tests({**RECORD, "programs": {}}) == {}


@pytest.fixture
def held(tmp_path):
    board = Board(fill(tmp_path / "d"))
    wire = board.wire()
    board_copy.quiet(wire)
    return board, lambda lines: board_copy.ask(wire, lines, 12)


@pytest.mark.parametrize("asked, ran", [(0.5, 0.5), (99, 1.0), (float("nan"), 0.1), (-3, 0.1), (float("inf"), 1.0)])
def test_a_motor_runs_a_second_at_most_and_is_off_at_the_end(held, asked, ran):
    board, ask = held
    assert ask(board_bench.nudge("board.P2", asked)) == ("", "")
    assert board.motor == 0 and board.motor_ran == pytest.approx(ran)


def test_a_motor_is_off_when_its_test_is_cut_short(tmp_path):
    board = Board(fill(tmp_path / "d"))
    wire = board.wire()
    board_copy.quiet(wire)
    board.lock, lock = board.lock, board.lock
    board.modules, real = (lambda life: _stops(real(life), board)), board.modules
    _, wrong = board_copy.ask(wire, board_bench.nudge("board.P2", 1))
    assert "KeyboardInterrupt" in wrong and board.motor == 0 and board.motor_ran < 0.5 and lock is board.lock


def _stops(made, board):
    have, opened = made
    nap, count = have["time"].sleep, {"n": 0}

    def sleep(seconds):
        count["n"] += 1
        if count["n"] == 3:
            raise KeyboardInterrupt
        nap(seconds)

    have["time"].sleep = sleep
    return have, opened


def test_a_sensor_is_read_live(held):
    board, ask = held
    readings = board_bench.volts(ask(board_bench.feel("board.P1", 0.3))[0])
    assert len(readings) > 5 and set(readings) == {1.42}


@pytest.mark.parametrize("pin", ["board.P1)\nimport os", "os", "", "board.P1.x", None, "board.P1\n"])
def test_a_pin_is_only_a_pin(pin):
    for test in (board_bench.feel, board_bench.nudge, board_bench.pressed):
        with pytest.raises(ValueError):
            test(pin)


def test_what_readings_mean():
    means = board_bench.means
    assert means([1.4, 1.41]) is None, "plain code says when it can't tell"
    assert "loose" in means([0.0, 0.02], held_low=True)["says"] and "touches ground" in means([0.0])["says"]
    assert means([3.28, 3.3])["why"] == "plus" and means([0.2, 2.9])["why"] == "jumps" and means([])["why"] == "nothing"
    assert board_bench.changed([2.6, 2.6], [1.2, 1.2])["why"] == "works" and board_bench.changed([2.6], [2.55])["why"] == "same"
    assert board_bench.jumped({2: [1.4, 1.42], 3: [1.4, 1.41], 4: [0.1, 1.4]}) == 4
    assert board_bench.jumped({2: [1.4, 1.42], 3: [1.4, 1.41]}) is None and board_bench.jumped({}) is None


@pytest.fixture
def wired(desk, library, monkeypatch):  # noqa: F811
    monkeypatch.setattr(board_link, "_circuit", lambda conn, project: (library[3], RECORD))
    return desk, library[1], desk.table.board


def test_the_plant_wire_by_wire(wired):
    desk, project, board = wired  # noqa: F811
    board.volts = lambda: 0.0
    assert desk.test(project, 4, "person")["why"] == "zero"
    board.volts = lambda: 2.6
    first = desk.test(project, 4, "person")
    assert first["why"] is None and first["volts"]["middle"] == 2.6 and first["says"] == "I read 2.6 V."
    board.volts = lambda: 1.2
    assert desk.test(project, 4, "person", step="changed")["says"] == "2.6 V before and 1.2 V now. The sensor works."
    assert desk.test(project, 4, "person", step="moving", moving=2)["loose"] is None
    flips = iter(range(10**9))
    board.volts = lambda: 1.2 if next(flips) % 2 else 0.4
    assert desk.test(project, 4, "person", step="moving", moving=3)["loose"] == 3
    board.volts = lambda: 0.0
    assert desk.test(project, 8, "person")["why"] == "down", "pressed before anybody touched it"
    presses = iter([3.3] * 20)
    board.volts = lambda: next(presses, 0.0)
    assert desk.test(project, 8, "person")["why"] == "works"
    assert (board.folder / "code.py").read_text() == "print('mine')", "a test writes no file"


def test_an_agent_tests_only_after_a_person_pressed_and_never_keeps_a_motor_running(wired):
    desk, project, board = wired  # noqa: F811
    with pytest.raises(Trouble) as wrong:
        desk.test(project, 6, "agent")
    assert wrong.value.why == "press" and board.motor_ran == 0
    desk.load(project, "person")
    assert desk.test(project, 6, "agent")["says"] == "Did you hear it?"
    with pytest.raises(Trouble) as wrong:
        desk.test(project, 6, "agent")
    assert wrong.value.why == "wait" and board.motor_ran == pytest.approx(0.5)


def test_a_button_on_a_motors_pin_is_never_read():
    joins = [*RECORD["joins"][:-2], {"kind": "wire", "pairs": [[["knob", "a"], ["clue", "2"]]]}, RECORD["joins"][-1]]
    assert {it["test"] for it in board_bench.tests({**RECORD, "joins": joins}).values()} == {"feel", "nudge"}


def test_a_jump_at_every_wire_is_not_called_steady(wired):
    desk, project, board = wired  # noqa: F811
    flips = iter(range(10**9))
    board.volts = lambda: 1.2 if next(flips) % 2 else 1.8
    for wire in (2, 3):
        assert desk.test(project, 4, "person", step="moving", moving=wire)["why"] == "jumps"


def test_without_a_page_the_program_still_starts_again_and_the_line_is_freed(wired, monkeypatch):
    desk, project, board = wired  # noqa: F811
    monkeypatch.setattr(board_link, "LEASE", 0.3)
    desk.test(project, 4, "person")
    desk.thread.join(10)
    assert board.mode == "running" and desk.wire is None and desk.stopped is None


def test_a_test_that_breaks_off_still_starts_the_program_again(wired, monkeypatch):
    desk, project, board = wired  # noqa: F811
    real = board_copy.ask

    def silent(wire, code, seconds=5):
        if "AnalogIn" in code:
            raise Trouble("busy", "The board stopped answering.")
        return real(wire, code, seconds)

    monkeypatch.setattr(board_copy, "ask", silent)
    with pytest.raises(Trouble):
        desk.test(project, 4, "person")
    assert desk.wire is None and board.mode == "raw"
    desk.rest()
    assert board.mode == "running"


def test_a_wrong_design_or_a_wire_without_a_test_runs_nothing(wired, library):  # noqa: F811
    desk, project, _ = wired  # noqa: F811
    with pytest.raises(Trouble) as wrong:
        desk.test(project, 2, "person")
    assert wrong.value.why == "no_test"
    library[3]["findings"].append({"rule": "short", "severity": "fail", "plain": "That is a short circuit.", "where": []})
    with pytest.raises(Trouble, match="short circuit"):
        desk.test(project, 6, "person")


def test_the_program_runs_again_after_the_tests(wired):
    desk, project, board = wired  # noqa: F811
    desk.load(project, "person")
    desk.test(project, 4, "person")
    assert board.mode == "raw"
    desk.rest()
    assert until(desk, project, "running")["values"]["soil"] == "1.42"


def test_nobody_can_hand_the_board_lines():
    assert set(inspect.signature(board_link.Desk.test).parameters) == {"self", "project", "wire", "by", "step", "moving", "kind"}  # kind is only compared


def test_a_switch_that_a_magnet_closes_is_told_apart_from_a_button():
    assert board_bench.magnetic("Magnetic door switch, SparkFun (COM-13247)") and board_bench.magnetic("Reed switch")
    assert not board_bench.magnetic("Big red button") and not board_bench.magnetic("Magnetometer, Adafruit LIS3MDL")
    judge = lambda said, magnetic: board_link.Desk._judge(None, "p", 1, {"test": "pressed", "magnetic": magnetic}, "pico", said, "first", None)  # noqa: E731
    assert [judge(said, True)["why"] for said in "012"] == ["same", "works", "down"]
    assert "press" not in " ".join(judge(said, True)["says"] for said in "012") and "I saw no press" in judge("0", False)["says"]
