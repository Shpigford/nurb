"""The first try on the stand: nurb's own test goes on before any other code, and what a person saw changes only the names of the pins."""

import ast
import json

import pytest
from test_board_link import desk, library, until  # noqa: F401
from test_moving import DRIVES, SIGNALS, WHEELS

from nurb import board_copy, board_link, db, first_moves, moving, programs
from nurb.board_drive import Drive
from nurb.board_finding import Trouble
from pretend_board import Board, fill

NAMES = {**SIGNALS, "head": "board.GP0"}
LEFT, RIGHT = ("board.GP8", "board.GP9"), ("board.GP10", "board.GP11")


@pytest.fixture
def robot(desk, library, monkeypatch):  # noqa: F811
    """The desk with a design that drives. Its pretend board is still a CLUE, which nothing here looks at but the wheels' pins."""
    conn, project, _, told = library
    monkeypatch.setattr(moving, "OPEN", True)
    monkeypatch.setattr(board_link, "_wrong", lambda *_: None)
    told["programs"][0]["signals"] = dict(NAMES)
    db.add_revision(conn, db.programs_of(conn, project)[0]["id"], DRIVES)
    db.create_part(conn, project, "wheels", WHEELS, kind=db.CODE_KIND)
    return desk, conn, project, told


def on_it(desk):  # noqa: F811
    """{file: text} of the version that the board starts."""
    rev, whole = board_copy.running(Drive(desk.table.board.folder))
    assert whole
    return {p.name: p.read_text() for p in (desk.table.board.folder / f"nurb_{rev}").iterdir()}


def pins(text):
    return {line.split(" = ")[0].lower(): line.split(" = ")[1] for line in text.splitlines() if " = board." in line}


def test_the_test_comes_first_and_then_its_own_code_with_every_wheel_forward(robot):
    desk, conn, project, _ = robot  # noqa: F811
    assert until(desk, project, "ready")["first"] == {"turns": [{"motor": "left"}, {"motor": "right"}], "head": True, "passed": False}
    for by in ("person", "agent"):
        with pytest.raises(Trouble) as wrong:
            desk.load(project, by)
        assert wrong.value.why in ("stand", "press")
    with pytest.raises(Trouble, match="Put the test on the robot first"):
        desk.saw(project, "left", "left", True)
    desk.load(project, "person", test=True)
    now = until(desk, project, "testing")
    assert "back" not in now and "test is on" in now["says"]
    files = on_it(desk)
    assert set(files) == {"nurb_test.py", "wheels.py", "look.py", "wiring.py"} and files["wheels.py"] == WHEELS and pins(files["wiring.py"]) == NAMES
    with pytest.raises(Trouble) as wrong:
        desk.load(project, "person")
    assert wrong.value.why == "stand"
    said = desk.saw(project, "left", "left", False)["board"]["first"]
    assert said["turns"] == [{"motor": "left", "wheel": "left", "forward": False}, {"motor": "right"}] and not said["passed"]
    assert desk.saw(project, "right", "right", True)["board"]["first"]["passed"]
    desk.load(project, "person")
    until(desk, project, "running")
    files = on_it(desk)
    assert pins(files["wiring.py"]) == {**NAMES, "left_a": "board.GP9", "left_b": "board.GP8"} and "NEW = b" in files["wiring.py"]
    now = desk.state(project)
    assert "again" not in now["first"] and "learned" not in [it["is"] for it in now["story"]["happened"]]
    # New code needs no test, and is new to the wheels.
    db.add_revision(conn, next(r["id"] for r in db.programs_of(conn, project) if r["name"] == "thirsty"), DRIVES + "# slower\n")
    until(desk, project, "newer_here")
    desk.load(project, "agent")
    assert until(desk, project, "running")["first"]["again"] is True
    assert on_it(desk)["wiring.py"].splitlines()[-1] != files["wiring.py"].splitlines()[-1]


def ready(desk, project, *seen):  # noqa: F811
    desk.load(project, "person", test=True)
    for turn, wheel, forward in seen:
        desk.saw(project, turn, wheel, forward)


FINE = ("left", "left", True), ("right", "right", True)


def test_other_wires_or_another_board_ask_for_the_test_again(robot, tmp_path):
    desk, _, project, told = robot  # noqa: F811
    ready(desk, project, *FINE)
    told["programs"][0]["signals"] = {**NAMES, "eyes": "board.GP1"}  # a sensor more changes nothing about the wheels
    assert desk.state(project)["first"]["passed"]
    told["programs"][0]["signals"] = {**NAMES, "left_a": "board.GP12", "left_b": "board.GP13"}
    assert not desk.state(project)["first"]["passed"]
    told["programs"][0]["signals"] = dict(NAMES)
    desk._let_go()
    desk.table.board = Board(fill(tmp_path / "other", uid="BBBBBBBBBBBBBBBB", code="theirs"), uid="BBBBBBBBBBBBBBBB")
    with pytest.raises(Trouble) as wrong:
        desk.load(project, "person")
    assert wrong.value.why == "stand" and (desk.table.board.folder / "code.py").read_text() == "theirs"
    assert not until(desk, project, "ready")["first"]["passed"]


def test_a_motor_whose_two_wires_changed_places_is_looked_at_again(robot):
    desk, _, project, told = robot  # noqa: F811
    told["programs"][0]["hangs"] = [["robot.M1A", "left.red"], ["robot.M1B", "left.white"]]
    ready(desk, project, *FINE)
    assert desk.state(project)["first"]["passed"]
    told["programs"][0]["hangs"] = [["robot.M1A", "left.white"], ["robot.M1B", "left.red"]]
    assert not desk.state(project)["first"]["passed"]
    with pytest.raises(Trouble) as wrong:
        desk.load(project, "person")
    assert wrong.value.why == "stand"


def test_answers_are_only_for_the_board_that_had_the_test_last(robot, tmp_path):
    desk, _, project, _ = robot  # noqa: F811
    first = desk.table.board
    desk.load(project, "person", test=True)
    until(desk, project, "testing")
    desk._let_go()
    desk.table.board = Board(fill(tmp_path / "other", uid="BBBBBBBBBBBBBBBB", code="theirs"), uid="BBBBBBBBBBBBBBBB")
    until(desk, project, "ready")
    desk.load(project, "person", test=True)
    until(desk, project, "testing")
    desk._let_go()
    desk.table.board = first
    assert until(desk, project, "newer_here")["state"] != "testing"


def test_nobody_answers_while_code_is_on_its_way(robot):
    desk, _, project, _ = robot  # noqa: F811
    ready(desk, project, *FINE)
    with desk._working(project, "Copying"), pytest.raises(Trouble) as wrong:
        desk.saw(project, "left", "left", False)
    assert wrong.value.why == "busy_here" and desk.state(project)["first"]["passed"]


def test_somebody_elses_code_waits_for_a_yes_and_nurbs_test_doesnt(robot, monkeypatch):
    desk, _, project, _ = robot  # noqa: F811
    wants = board_link.wants
    monkeypatch.setattr(board_link, "wants", lambda *a: {**wants(*a), "ask": "code"})
    ready(desk, project, *FINE)
    with pytest.raises(Trouble) as wrong:
        desk.load(project, "person")
    assert wrong.value.why == "ask"


def test_putting_the_test_on_again_forgets_what_was_seen(robot):
    desk, _, project, _ = robot  # noqa: F811
    ready(desk, project, *FINE)
    desk.load(project, "person", test=True)
    assert not desk.state(project)["first"]["passed"]


@pytest.mark.parametrize("seen, left, right", [
    (FINE, LEFT, RIGHT),
    ((("left", "left", False), ("right", "right", False)), LEFT[::-1], RIGHT[::-1]),
    ((("left", "right", True), ("right", "left", True)), RIGHT, LEFT),
    ((("left", "right", False), ("right", "left", True)), RIGHT, LEFT[::-1]),
])
def test_what_they_saw_names_the_pins(seen, left, right):
    held = {"board": "A", "seen": {turn: [wheel, forward] for turn, wheel, forward in seen}}
    out = first_moves.turned(held, NAMES)
    assert (out["left_a"], out["left_b"]) == left and (out["right_a"], out["right_b"]) == right and out["head"] == NAMES["head"]
    assert first_moves.turned({"board": "A", "seen": {}}, NAMES) == NAMES


def test_one_wheel_cant_have_turned_twice_and_going_back_asks_again(robot):
    desk, _, project, _ = robot  # noqa: F811
    ready(desk, project, FINE[0])
    with pytest.raises(Trouble, match="left wheel has turned already"):
        desk.saw(project, "right", "left", True)
    desk.saw(project, *FINE[1])
    assert not desk.saw(project, "left", "right", True)["board"]["first"]["passed"]
    for wrong in (("up", "left", True), ("left", "up", True), ("left", "left", "yes")):
        with pytest.raises(Trouble):
            desk.saw(project, *wrong)


@pytest.mark.parametrize("held", ["", "[]", '{"P clue": 3}', '{"P clue": {"wires": WIRES, "board": "A", "seen": {"left": ["left", 1]}}}', '{"P clue": {"wires": WIRES, "board": "A", "seen": {"left": ["left", true], "right": ["left", true]}}}'])
def test_a_file_that_somebody_broke_is_no_answer(tmp_path, monkeypatch, held):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    first_moves._file().write_text(held.replace("WIRES", json.dumps(first_moves.wires("clue", NAMES, []))))
    assert first_moves.held("P", "clue", "clue", NAMES, []) is None


@pytest.mark.parametrize("signals", [NAMES, {**SIGNALS, "button": "board.GP18"}])
def test_nurbs_own_test_keeps_what_every_program_that_drives_keeps(signals, monkeypatch):
    monkeypatch.setattr(moving, "OPEN", True)
    out = first_moves.test({"wired": {**signals, "eyes": "board.GP1"}, "name": "drive"})
    code = {path.removesuffix(".py"): text.decode() for path, text in out["files"].items()}
    wiring = code.pop("wiring")
    ast.parse(wiring)
    assert "EYES" not in wiring and "NEW" not in wiring
    assert programs.check(out["name"], code, signals, "cytron_motion_2350_pro") == []


def test_a_design_that_drives_nothing_has_no_test(desk, library):  # noqa: F811
    with pytest.raises(Trouble) as wrong:
        desk.load(library[1], "person", test=True)
    assert wrong.value.why == "no_wheels"
    assert "first" not in until(desk, library[1], "ready")
