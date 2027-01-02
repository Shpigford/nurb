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
    readings = board_bench.volts(ask(board_bench.feel("board.P1", 1.0))[0])
    assert len(readings) > 5 and set(readings) == {1.42}


@pytest.mark.parametrize("pin", ["board.P1)\nimport os", "os", "", "board.P1.x", None, "board.P1\n"])
def test_a_pin_is_only_a_pin(pin):
    for test in (board_bench.feel, board_bench.nudge, board_bench.pressed, lambda pin: board_bench.turn(pin, 90, 0)):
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
    monkeypatch.setattr(board_link, "_circuit", lambda conn, project, device=None: (library[3], RECORD))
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
    assert set(inspect.signature(board_link.Desk.test).parameters) == {"self", "project", "wire", "by", "step", "moving", "kind", "device"}  # these two are only compared


def test_a_switch_that_a_magnet_closes_is_told_apart_from_a_button():
    assert board_bench.magnetic("Magnetic door switch, SparkFun (COM-13247)") and board_bench.magnetic("Reed switch")
    assert not board_bench.magnetic("Big red button") and not board_bench.magnetic("Magnetometer, Adafruit LIS3MDL")
    judge = lambda said, magnetic: board_link.Desk._judge(None, "p", 1, {"test": "pressed", "magnetic": magnetic}, "pico", said, "first", None)  # noqa: E731
    assert [judge(said, True)["why"] for said in "012"] == ["same", "works", "down"]
    assert "press" not in " ".join(judge(said, True)["says"] for said in "012") and "I saw no press" in judge("0", False)["says"]


# ---------------------------------------------------------------- a servo, for its arm

SERVO = {
    "devices": {
        "clue": RECORD["devices"]["clue"],
        "lead": {"name": "Servo cable", "pins": {p: {"does": "pad"} for p in ("black plug", "red plug", "white plug", "black", "red", "white")}, "same": [[f"{c} plug", c] for c in ("black", "red", "white")]},
        "servo": {"name": "Micro servo", "arm": {"at": 145, "to": 25}, "pins": {"brown": {"does": "ground"}, "red": {"does": "need", "volts": 4.8}, "yellow": {"does": "io", "volts": 3.3}}},
    },
    "joins": [
        {"kind": "plug", "pairs": [[["lead", "black plug"], ["servo", "brown"]], [["lead", "red plug"], ["servo", "red"]], [["lead", "white plug"], ["servo", "yellow"]]]},
        {"kind": "wire", "pairs": [[["lead", "white"], ["clue", "2"]]]},
        {"kind": "wire", "pairs": [[["lead", "black"], ["clue", "GND"]]]},
    ],
    "programs": {"clue": "thirsty"},
}


@pytest.fixture
def armed(desk, library, monkeypatch):  # noqa: F811
    monkeypatch.setattr(board_link, "_circuit", lambda conn, project, device=None: (library[3], SERVO))
    return desk, library[1], desk.table.board


def test_a_servo_is_found_by_its_arm_and_is_no_test_an_agent_sees():
    assert board_bench.turns(SERVO) == {1: {"device": "clue", "pin": "board.P2", "test": "turn", "servo": "servo", "at": 145, "to": 25, "says": "nurb turns Micro servo.", "wires": [2, 3]}}
    assert board_bench.tests(SERVO) == {} and board_bench.turns(RECORD) == {}
    bare = {**SERVO, "devices": {**SERVO["devices"], "servo": {k: v for k, v in SERVO["devices"]["servo"].items() if k != "arm"}}}
    assert board_bench.turns(bare) == {}


def test_a_servo_stands_where_its_own_program_would_put_it():
    said = (board_bench.__file__.replace("board_bench.py", "ready/servo/servo.py"))
    line = next(row for row in open(said, encoding="utf-8") if row.startswith("LEFT, RIGHT = "))
    assert line.split("#")[0].split("=")[1].strip() == f"{board_bench.LEFT}, {board_bench.RIGHT}"
    for wrong in (-1, 181, float("nan")):
        with pytest.raises(ValueError):
            board_bench.turn("board.P2", wrong, 90)


def test_a_servo_turns_and_is_held_until_somebody_unplugs(armed, monkeypatch):
    desk, project, board = armed  # noqa: F811
    monkeypatch.setattr(board_link, "REST", 0.2)
    came = desk.turn(project, "servo")
    assert came["says"] == "Did it turn?" and came["wires"] == [2, 3]
    at = lambda degrees: round(700 + 1600 * degrees / 180)  # noqa: E731
    assert board.turned == [0, pytest.approx(at(105), abs=1), pytest.approx(at(145), abs=1)], "a visible way, and there"
    assert until(desk, project, "ready")["holds"] == "servo"
    assert board.motor and board.mode == "raw" and board.job, "held while the page is there"
    desk.let_go()
    assert board.motor == 0 and board.turned[-1] == 0 and board.mode == "raw", "its program would turn the arm in somebody's hand"
    assert "holds" not in desk.state(project) and desk.stopped
    desk.rest()
    assert board.mode == "running"


def test_a_servo_is_not_called_held_once_the_cable_was_out(armed):
    desk, project, board = armed  # noqa: F811
    desk.turn(project, "servo")
    assert until(desk, project, "ready")["holds"] == "servo"
    desk.table.board = None
    assert "holds" not in until(desk, project, "no_board")
    with pytest.raises(Trouble) as wrong:
        desk.turn(project, "clue")
    assert wrong.value.why == "no_test"


def test_a_servo_is_let_go_when_nobody_is_there_any_more(armed, monkeypatch):
    desk, project, board = armed  # noqa: F811
    monkeypatch.setattr(board_link, "LEASE", 0.3)
    desk.test(project, 1, "person", kind="turn")
    desk.thread.join(10)
    assert board.motor == 0 and board.mode == "running" and desk.wire is None


def test_a_held_servo_can_be_turned_once_more_and_lets_go_by_itself(armed, monkeypatch):
    desk, project, board = armed  # noqa: F811
    desk.test(project, 1, "person", kind="turn")
    monkeypatch.setattr(board_bench, "MOST_HOLD", 0.2)
    desk.test(project, 1, "person", kind="turn")
    board.job and board.job.join(5)
    assert board.motor == 0 and board.mode == "raw", "its gears keep it, and its program still waits"


def test_only_a_person_turns_a_servo(armed):
    desk, project, board = armed  # noqa: F811
    desk.load(project, "person")
    with pytest.raises(Trouble) as wrong:
        desk.test(project, 1, "agent", kind="turn")
    assert wrong.value.why == "press" and board.turned == []
    with pytest.raises(Trouble) as wrong:
        desk.test(project, 1, "person")
    assert wrong.value.why == "no_test"


# ---------------------------------------------------------------- when a test comes to nothing


def only(*names, **more):
    """RECORD with these parts and their joins, and nothing else."""
    return {**RECORD, "devices": {d: {**RECORD["devices"][d], **more.get(d, {})} for d in names}, "joins": [j for j in RECORD["joins"] if all(e[0] in names for pair in j["pairs"] for e in pair)]}


def test_going_on_without_a_part_is_for_designs_that_can_do_no_harm():
    assert board_bench.drives(RECORD) and board_bench.drives(SERVO)
    assert not board_bench.drives(only("clue", "soil", "knob"))
    assert not board_bench.drives(only("clue", "driver", "knob")), "a driver that switches nothing"
    load = lambda name: only("clue", "driver", "pump", pump={"motor": False, "name": name})  # noqa: E731
    assert not board_bench.drives(load("LED strip")) and not board_bench.drives(load("Loud buzzer"))
    assert board_bench.drives(load("Heating pad")) and board_bench.drives(load("Something else")), "what nurb can't place counts"


def test_the_steps_of_a_part_are_its_own_and_its_cables():
    assert board_bench.joins_of(RECORD, "soil") == [2, 3, 4] and board_bench.joins_of(RECORD, "knob") == [7, 8]
    assert board_bench.joins_of(SERVO, "servo") == [1, 2, 3], "with the wires of its cable"
    # A board that only passes pins on takes several plugs, and what hangs on it isn't the screen's.
    record = {"devices": {"base": {"pins": {"1": {"does": "pad"}}}, "pico": {"pins": {"1": {"does": "io"}}}, "hat": {"pins": {"1": {"does": "out"}}}, "soil": {"pins": {"1": {"does": "out"}}}},
              "joins": [{"kind": kind, "pairs": [[[a, "1"], ["base", "1"]]]} for kind, a in (("plug", "pico"), ("plug", "hat"), ("wire", "soil"))]}
    assert board_bench.joins_of(record, "hat") == [2]


def test_what_is_pushed_on_has_no_loose_wire():
    judge = lambda said, wired: board_link.Desk._judge(None, "p", 1, {"test": "pressed", "magnetic": False, "wired": wired}, "pico", said, "first", None)["says"]  # noqa: E731
    assert "One of its wires is loose" in judge("0", True) and "wire" not in judge("0", False) + judge("2", False)
    assert board_bench.tests(RECORD)[8]["wired"]
