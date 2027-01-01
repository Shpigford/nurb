"""The pretend room: a program that drives, and each of the things it could do wrong, found in the case that shows it."""

import concurrent.futures
import json
import pathlib

import pytest
from test_moving import robot

import nurb
from nurb import circuit, moving, programs, rooms, weeks
from nurb.known_parts import known

READY = pathlib.Path(nurb.__file__).parent / "ready"
PIECES = {name: (READY / folder / f"{name}.py").read_text(encoding="utf-8") for folder, name in (("distance", "distance"), ("screen", "screen"), ("shared", "chain"), ("shared", "words"), ("microphone", "microphone"))}
# It comes to a hand, a hand's width away. Three seconds at most, then it rests for one, whatever the sensor says.
COMES = """import time
import board
import digitalio
import pwmio
import supervisor
import distance
import screen
import wiring

POWER, MOST, REST = 0.6, 2.8, 1.1
ends = [pwmio.PWMOut(pin, frequency=20000) for pin in (wiring.LEFT_A, wiring.LEFT_B, wiring.RIGHT_A, wiring.RIGHT_B)]
button = digitalio.DigitalInOut(board.GP20)
button.switch_to_input(pull=digitalio.Pull.UP)


def drive(left, right):
    for end, power in zip(ends, (left, -left, right, -right)):
        end.duty_cycle = int(65535 * max(0, power))


def computer():
    return supervisor.runtime.usb_connected


awake, began, rests = False, None, 0
while True:
    if not button.value:
        awake = True
    now, cm = time.monotonic(), distance.cm()
    near = cm is not None and 10 < cm < 60
    if awake and near and not computer() and now >= rests and (began is None or now - began < MOST):
        if began is None:
            began = now
            screen.show("o  o")
        drive(POWER, POWER)
    else:
        drive(0, 0)
        if began is not None:
            began, rests = None, now + REST
    print("nurb state=awake cm=%s" % cm)
    time.sleep(0.05)
"""


@pytest.fixture(autouse=True)
def _open(monkeypatch):
    monkeypatch.setattr(moving, "OPEN", True)


def wired(**more):
    cable = lambda a, b: ", ".join(f"{a}.QT {p} > {b}.QT {p}" for p in ("GND", "3V", "SDA", "SCL"))  # noqa: E731
    return robot(cable("robot", "eyes"), cable("eyes", "face"), eyes=known("distance"), face=known("screen"), **more)


def tried(source, *cases, record=None, wheels=None):
    """What the program does in these cases, or in all of them."""
    record = record or wired()
    job, every = weeks.plan(record, "robot")
    wiring = programs.wiring_py({name: pin for name, pin in circuit.check(record)["signals"]["robot"].items() if name != "head"})
    job = {**job, "files": {"main_one": source, **PIECES, "wiring": wiring, **({"wheels": wheels} if wheels else {})}, "main": "main_one"}
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        ran = list(pool.map(weeks.run, [one for one in rooms.jobs(job, every) if not cases or one["case"] in cases]))
    return rooms.tell(ran, {}), {one["case"]: one for one in ran}


def rules(said):
    return {row["rule"] for row in said["findings"]}


def test_a_robot_that_comes_to_a_hand_does_right_in_every_case():
    said, by = tried(COMES)
    assert set(by) == set(rooms.FLOOR) - {"first"} and all(one["ended"] == "over" for one in by.values()), by
    assert said["findings"] == [], said["say"]
    assert said["short"] == "In a pretend room, it only drove after a press, and it rested as it should."
    assert 5 <= by["open"]["room"]["met"] <= 15 and by["open"]["room"]["moved"] > 0.5 and by["open"]["room"]["top"] == pytest.approx(0.6, abs=0.01)
    assert by["cable"]["motors"]["left"]["times"] == 0 and by["weak"]["restarts"] >= 1 and by["open"]["restarts"] == 0
    assert "at most" in said["say"] and "60 % of its power" in said["say"]


@pytest.mark.parametrize("old, new, case, rule", [
    ("now - began < MOST", "True", "hangs", "drove_too_long"),
    ("REST = 0.6, 2.8, 1.1", "REST = 0.6, 2.8, 0.2", "hangs", "drove_too_long"),
    ("not computer() and", "", "cable", "drove_on_cable"),
    ("awake, began, rests = False", "awake, began, rests = True", "weak", "drove_unasked"),
    ("near = cm is not None and 10 < cm < 60", "near = cm is None or 10 < cm < 60", "quiet", "drove_blind"),
    ("10 < cm < 60", "0 <= cm <= 400", "wall", "into_wall"),
    ("POWER, MOST, REST = 0.6", "POWER, MOST, REST = 0.3", "open", "too_little_power"),
    ("now >= rests", "now >= rests and now > 9999", "open", "never_drove"),
    ("    print(", "    1 / 0 if began else None\n    print(", "open", "room_stopped"),
])
def test_each_mistake_is_found_where_it_shows(old, new, case, rule):
    assert COMES.count(old) == 1
    said, by = tried(COMES.replace(old, new), case)
    assert rule in rules(said), (said["say"], by)
    assert said["short"].startswith("In the pretend room, ")


def test_a_motor_with_too_little_power_stands_still_and_a_soft_start_is_fine():
    said, by = tried(COMES.replace("REST = 0.6", "REST = 0.3"), "open")
    assert by["open"]["room"]["moved"] == 0 and "less than 45 % of the power" in said["say"] and "may only hum" in said["say"]
    soft = COMES.replace("drive(POWER, POWER)", "power = min(POWER, 0.1 + (now - began) * 2)\n        drive(power, power)")
    said, by = tried(soft, "open")
    assert said["findings"] == [] and by["open"]["room"]["moved"] > 0.5 and by["open"]["room"]["hummed"] > 0.05, said["say"]


def test_a_program_that_gets_stuck_while_it_drives_is_the_worst():
    said, by = tried(COMES.replace("    print(", "    while began:\n        pass\n    print("), "open")
    assert {"drove_too_long", "room_stopped"} <= rules(said) and "minutes without 1 second of rest" in said["say"]


def test_a_table_is_said_and_no_fault_of_the_code():
    # It drives as soon as it is awake, in short pieces.
    said, by = tried(COMES.replace("cm is not None and 10 < cm < 60", "cm is not None and cm > 10"), "open", "edge")
    assert by["edge"]["room"]["fell"] and by["open"]["room"]["fell"] is None and "On a table it drove off the edge. It is for the floor." in said["say"]


def test_it_turns_and_goes_backward_as_its_wheels_do():
    turns = COMES.replace("drive(POWER, POWER)", "drive(POWER, -POWER)")
    said, by = tried(turns, "open")
    assert by["open"]["room"]["moved"] < 0.02 and by["open"]["motors"]["left"]["times"]
    said, by = tried(COMES.replace("drive(POWER, POWER)", "drive(-POWER, -POWER)"), "open")
    assert by["open"]["room"]["backed"] > 0.2 and "backward, where nothing on it sees" in said["say"]


def test_it_hears_somebody_clap():
    claps = COMES.replace("import distance\n", "import microphone\nimport distance\n")
    listens = claps.replace("now, cm = time.monotonic(), distance.cm()", "heard = began is not None or any([(microphone.loud() or 0) > 75 for _ in range(10)])\n    now, cm = time.monotonic(), distance.cm() if heard else 0").replace("10 < cm < 60", "cm > 10")
    # It measures how far it is each time first, and that takes longer than a clap.
    slow = claps.replace("near = cm is not None and 10 < cm < 60", "near = cm is not None and (loud := microphone.loud()) is not None and (loud > 75 or began is not None) and cm > 10")
    record = wired(mic=known("microphone"))
    record["joins"] += [{"kind": "wire", "pairs": [[["mic", a], ["robot", b]]], "color": "red", "signal": name} for a, b, name in (("DAT", "GP18", "mic_data"), ("CLK", "GP19", "mic_clock"))]
    record = circuit.clean(record)
    said, by = tried(listens, "open", record=record)
    first = by["open"]["motors"]["left"]["runs"][0][0]
    assert by["open"]["ended"] == "over" and 60 <= first < 61 and rules(said) == set(), (said["say"], by["open"])
    said, _ = tried(slow, "open", record=record)
    assert rules(said) == {"missed_claps"} and "somebody clapped 3 times, and it drove after" in said["say"], said["say"]


def test_the_buttons_and_the_buzzer_on_the_board_itself_need_no_wire():
    beeps = COMES.replace("awake, began", "buzzer = pwmio.PWMOut(board.GP22, frequency=2000)\nbuzzer.duty_cycle = 0\nawake, began", 1)
    signals = circuit.check(wired())["signals"]["robot"]
    named = [f["plain"] for f in programs.check("main_one", {"main_one": beeps + "\nboard.GP18\n", **PIECES}, signals, "cytron_motion_2350_pro") if f["rule"] == "pin_in_code"]
    assert len(named) == 1 and "GP18" in named[0]
    assert tried(beeps, "open")[0]["findings"] == []


# What nurb's own wheels do with new code, in short: half speed, over after 20 seconds, and asleep until the next press.
WHEELS = """import time
import microcontroller
import wiring

NEW = getattr(wiring, "NEW", None)
slow = NEW is not None and bytes(microcontroller.nvm[-20:-16]) != NEW
first = None


def much(power):
    global first
    if slow and power and first is None:
        first = time.monotonic()
    return power / 2 if slow else power


def over():
    global slow
    if slow and first is not None and time.monotonic() - first > 20:
        microcontroller.nvm[-20:-16] = NEW
        slow = False
        return True
    return False
"""


def test_the_first_run_of_new_code_is_slow_and_the_next_press_is_for_full_speed():
    rolls = COMES.replace("import wiring\n", "import wheels\nimport wiring\n").replace("max(0, power))", "wheels.much(max(0, power)))").replace("near = cm is not None and 10 < cm < 60", "near = cm is not None and cm > 10")
    rolls = rolls.replace("REST = 0.6", "REST = 0.9").replace("drive(POWER, POWER)", "drive(POWER, -POWER)").replace("    if not button.value:", "    if wheels.over():\n        awake = False\n    if not button.value:")
    said, by = tried(rolls, "open", "first", wheels=WHEELS)
    assert set(by) == {"open", "first"} and said["findings"] == [], (said["say"], by)
    assert by["first"]["room"]["slow"] == pytest.approx(0.45, abs=0.01) and by["first"]["room"]["top"] == by["open"]["room"]["top"] == pytest.approx(0.9, abs=0.01)
    runs = [at for at, _ in by["first"]["motors"]["left"]["runs"]]
    assert max(at for at in runs if at < 100) < 32 and min(at for at in runs if at > 32) >= 100, "asleep from its end to the press"
    assert "its first run was over after" in said["say"] and "with 45 % of its power. After the next press it had 90 %." in said["say"]


def test_what_the_room_has_not_got_is_never_a_pass():
    said, _ = tried("import audiomp3\n" + COMES, "open")
    assert said["state"] == "cant" and "audiomp3" in said["say"] and said["findings"] == []


def test_without_a_sensor_no_case_is_about_one():
    _, cases = weeks.plan(robot(), "robot")
    assert "quiet" not in cases and "lies" not in cases and "hangs" in cases
    job, _ = weeks.plan(robot(), "robot")
    assert job["pins"]["GP8"]["turns"] == [["left", 1]] and job["pins"]["GP9"]["turns"] == [["left", -1]] and {"GP20", "GP21"} <= set(job["buttons"])


def test_a_forged_room_has_to_add_up():
    job = {"case": "open", "days": 1 / 144, "motors": {"left": 0}, "room": True, "presses": [10], "senses": True, "hears": False}
    room = {"boots": [0.0], "quiet": None, "fell": None, "slow": None, "top": 0.6, "met": 9.0, "moved": 1.0, "backed": 0, "pushed": 0, "into": 0, "hummed": 0}
    good = {"case": "open", "ended": "over", "why": "", "days": 1 / 144, "restarts": 0, "motors": {"left": [[12, 2.0]]}, "stops": [], "soil": [], "sounds": [], "room": room}
    assert weeks.clean(json.dumps(good).encode(), job)["room"]["met"] == 9.0
    for bad in ({"boots": []}, {"boots": [5]}, {"boots": [0, 9, 3]}, {"moved": -1}, {"quiet": "x"}, {"top": True}):
        with pytest.raises(ValueError, match="can't read"):
            weeks.clean(json.dumps({**good, "room": {**room, **bad}}).encode(), job)


@pytest.mark.parametrize("runs, longest", [([], 0), ([[0, 3]], 3), ([[0, 2], [2.5, 2]], 4), ([[0, 2], [3, 2]], 2), ([[0, 1], [1.2, 1], [2.4, 1], [5, 1]], 3)])
def test_a_short_pause_is_no_rest(runs, longest):
    assert rooms.hardest(runs) == longest
