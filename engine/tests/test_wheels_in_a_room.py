"""nurb's own piece for the wheels, in the pretend room: whatever a program asks of it, each of the room's rules holds."""

import concurrent.futures

import pytest
from test_rooms import PIECES, READY, _open, rules, wired  # noqa: F401

from nurb import circuit, first_moves, programs, rooms, weeks

COMES = '''import time
import distance
import look
import wheels

cheered = False
while True:
    cm = distance.cm()
    if not wheels.awake():
        cheered = False
    elif cm is not None and 10 < cm < 60:
        if not cheered:
            look.to(70)
            look.to(90)
            look.rest()
            cheered = True
        wheels.go(1, 1)
    else:
        wheels.stop()
    print("nurb cm=%s" % cm)
    time.sleep(0.05)
'''
OWN = {name: (READY / name / f"{name}.py").read_text(encoding="utf-8") for name in ("wheels", "look")}


def tried(source, *cases, new="", presses=None, files=None):
    record = wired()
    job, every = weeks.plan(record, "robot")
    signals = {**circuit.check(record)["signals"]["robot"], "head": "board.GP0"}
    job = {**job, "files": files or {"main_one": source, **PIECES, **OWN, "wiring": programs.wiring_py(signals) + new}, "main": "main_one" if files is None else first_moves.NAME}
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        ran = list(pool.map(lambda case: weeks.run({**job, "case": case, "presses": presses or rooms.PRESSES.get(case, [10])}), cases or every))
    return rooms.tell(ran, {}), {one["case"]: one for one in ran}


def test_a_robot_that_comes_to_a_hand_does_right_in_every_case():
    said, by = tried(COMES)
    assert set(by) == set(rooms.FLOOR) - {"first"} and all(one["ended"] == "over" for one in by.values()), by
    assert said["findings"] == [], said["say"]
    assert by["open"]["room"]["moved"] > 0.5 and by["open"]["room"]["top"] == pytest.approx(0.9, abs=0.01)


def test_a_program_that_only_ever_drives_is_held_by_the_piece():
    said, by = tried("import wheels\nwhile True:\n    if not wheels.go(1, 1, 60):\n        wheels.time.sleep(0.02)\n", "hangs", "cable", "weak")
    assert rules(said) == set(), said["say"]
    assert by["hangs"]["motors"]["left"]["times"] > 50 and by["cable"]["motors"]["left"]["times"] == 0 and by["weak"]["restarts"]


def test_one_that_gets_stuck_stands_still_within_a_second():
    said, by = tried(COMES.replace("    print(", "    while wheels._on:\n        pass\n    print("), "open")
    assert rules(said) == {"room_stopped"} and by["open"]["motors"]["left"]["longest"] <= 1.1, said["say"]


def test_the_first_run_is_slow_and_over_after_20_seconds():
    goes = "import time\nimport wheels\nwhile True:\n    wheels.awake()\n    wheels.go(1, -1)\n    time.sleep(0.02)\n"  # on the spot, so no wall ends it
    _, by = tried(goes, "open", new="NEW = b'abcd'\n", presses=[10])
    assert by["open"]["room"]["top"] == pytest.approx(0.7, abs=0.01)
    runs = by["open"]["motors"]["left"]["runs"]
    assert runs and runs[-1][0] + runs[-1][1] - runs[0][0] <= 20.2
    _, by = tried(goes, "open", new="NEW = b'abcd'\n", presses=[10, 100])
    assert by["open"]["room"]["top"] == pytest.approx(0.9, abs=0.01) and any(at > 100 for at, _ in by["open"]["motors"]["left"]["runs"])


def test_many_short_drives_are_as_long_as_one():
    """It waits half a second before it says stop, and starts again at once."""
    _, by = tried("import time\nimport wheels\nwhile True:\n    wheels.awake()\n    wheels.go(1, -1)\n    time.sleep(0.5)\n    wheels.stop()\n    time.sleep(0.001)\n", "open", presses=[10])
    runs = by["open"]["motors"]["left"]["runs"]
    since = runs[0][0]
    for (at, long), (then, _) in zip(runs, runs[1:]):
        assert at + long - since <= 3
        if then - at - long >= 1:
            since = then
    assert len(runs) > 5


def test_nurbs_test_turns_one_wheel_after_the_other_at_each_press():
    out = first_moves.test({"wired": {"left_a": "board.GP8", "left_b": "board.GP9", "right_a": "board.GP10", "right_b": "board.GP11", "head": "board.GP0"}})
    files = {path.removesuffix(".py"): text.decode() for path, text in out["files"].items()}
    said, by = tried("", "open", "cable", "weak", files=files, presses=[10, 40])
    left, right = (by["open"]["motors"][side]["runs"] for side in ("left", "right"))
    assert len(left) == len(right) == 2 and all(0.9 < long < 1.2 for _, long in left + right)
    assert all(a + long + 1 < b for (a, long), (b, _) in zip(left, right))
    assert by["cable"]["motors"]["left"]["times"] == 0 and rules(said) == set(), said["say"]
    assert by["open"]["room"]["top"] == pytest.approx(0.7, abs=0.01), "the least there is, so what turns now always turns"
