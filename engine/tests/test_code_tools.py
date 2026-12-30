"""How an agent reads and changes a program for a board, and what nurb says about one without running it."""

import json
import pathlib

import pytest

from nurb import circuit, db, engine_run, folder, going_online, mcp_server, programs

PLANT = pathlib.Path(__file__).parents[1] / "examples" / "electronics" / "plant" / "code"
CODE = {path.stem: path.read_text(encoding="utf-8") for path in PLANT.glob("*.py")}
SIGNALS = {"soil": "board.P1", "pump": "board.P2"}
CLUE = "clue_nrf52840_express"
CUBE = "from nurb import *\n\n\n@part\ndef cube(size=10.0):\n    return Box(size, size, size)\n"


BUILD = engine_run.run_build


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    # A program is only ever read: a build would be a mistake too.
    monkeypatch.setattr(engine_run, "run_build", lambda *_, **__: pytest.fail("a program was built"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    conn.close()


@pytest.fixture
def wired(monkeypatch):
    """The plant's board, as its stored build would tell it."""
    monkeypatch.setattr(circuit, "of_project", lambda conn, project: [{"part": "thirsty_plant", "devices": [{"called": "clue", "runs": "clue_nrf52840_express"}], "programs": [{"device": "clue", "code": "thirsty", "signals": SIGNALS}]}])


@pytest.fixture
def project(conn):
    project = db.create_project(conn, "Plant", folder=True)
    db.create_part(conn, project, "cube", CUBE)
    return project


def call(conn, tool, project, **args):
    result = mcp_server.dispatch(conn, tool, {"project_id": project, **args}, "http://127.0.0.1:1")
    text = result.content[0].text
    return text if result.is_error else json.loads(text)


def rules(rows):
    return [(row["severity"], row["rule"]) for row in rows]


def test_the_plant_fits_its_wires():
    assert programs.check("thirsty", CODE, SIGNALS, CLUE) == []
    names = {}
    exec(programs.wiring_py(SIGNALS).replace("import board", "class board: P1, P2 = 1, 2"), names)  # nurb's own text
    assert (names["SOIL"], names["PUMP"]) == (1, 2)


@pytest.mark.parametrize("was, now, found", [
    ("wiring.PUMP", "wiring.WATER", [("fail", "not_wired"), ("warn", "unused_wire")]),
    ("analogio.AnalogIn(wiring.SOIL)", "None", [("warn", "unused_wire")]),
    ("wiring.SOIL", "board.P1", [("warn", "pin_in_code"), ("warn", "unused_wire")]),
    ("def color(value):", "def color(value:", [("fail", "code_broken")]),
    ("import wiring", "import usb_hid\nimport wiring", [("fail", "acts_as_keyboard")]),
    ("import wiring", "import storage, wiring", [("warn", "touches_drive")]),
    ("import wiring", "import supervisor, wiring\nplugged = supervisor.runtime.usb_connected", []),
    ("import wiring", "from supervisor import runtime\nimport wiring\nplugged = runtime.usb_connected", []),
    ("import wiring", "import supervisor, wiring\nplugged = supervisor.runtime.usb_connected\nsupervisor.reload()", [("warn", "touches_drive")]),
    ("import wiring", "import supervisor, wiring\nother = supervisor.runtime", [("warn", "touches_drive")]),
    ("import wiring", "from supervisor import reload\nimport wiring", [("warn", "touches_drive")]),
    ("import wiring", "import supervisor as s, wiring\ns.reload()", [("warn", "touches_drive")]),
    ("WatchDogMode.RAISE", "WatchDogMode.RESET", [("fail", "watchdog_reset")]),
    ("import wiring", "from wiring import *", [("fail", "not_wired")]),
])
def test_a_fault_put_in_on_purpose_is_found(was, now, found):
    assert was in CODE["thirsty"]
    code = {**CODE, "thirsty": CODE["thirsty"].replace(was, now, 1)}
    if "*" in now:  # everything at once can't be followed, and is said
        assert rules(programs.check("thirsty", code, SIGNALS)) == [("warn", "all_of_wiring")]
    else:
        assert rules(programs.check("thirsty", code, SIGNALS, "clue_nrf52840_express")) == found


@pytest.mark.parametrize("board, mode, found", [
    (CLUE, "RAISE", []), (CLUE, "RESET", ["watchdog_reset"]),
    ("raspberry_pi_pico", "RESET", []), ("raspberry_pi_pico", "RAISE", ["watchdog_raise"]), ("raspberry_pi_pico2_w", "RAISE", ["watchdog_raise"]),
    ("another_board", "RESET", []), (None, "RAISE", []),
])
def test_the_watchdog_a_board_has(board, mode, found):
    code = {name: source.replace("WatchDogMode.RAISE", f"WatchDogMode.{mode}") for name, source in CODE.items()}
    assert [row["rule"] for row in programs.check("thirsty", code, SIGNALS, board)] == found


@pytest.mark.parametrize("signals", [{"soil": "board.P1\nimport os"}, {"soil": "print(1)"}, {"so il": "board.P1"}, {"soil\n": "board.P1"}])
def test_only_a_pin_gets_into_the_file_with_the_pins(signals):
    with pytest.raises(ValueError, match="not a pin"):
        programs.wiring_py(signals)


def test_a_fault_in_a_helper_is_found_with_the_program():
    assert rules(programs.check("thirsty", {**CODE, "watering": CODE["watering"] + "import usb_hid\n"}, SIGNALS)) == [("fail", "acts_as_keyboard")]


@pytest.mark.parametrize("line, fine", [
    ("x = (*y, 0)", False), ("x = [*y]", False), ("x = {*y}", False), ("return_ = lambda: (*y, 0)", False),
    ("def f():\n    return 1, *x", False), ('x = {**a, "b": 1}', False), ("match x:\n    case 1:\n        pass", False), ("def f(a, /):\n    pass", False),
    ("with (a as b, c as d):\n    pass", False), ("with (\n    a as b,\n    c as d,\n):\n    pass", False), ("try:\n    pass\nexcept* E:\n    pass", False),
    ("type X = int", False), ("def f[T](x):\n    pass", False), ("class A[T]:\n    pass", False),
    ("with (a) as b, (c) as d:\n    pass", True), ("with a() as b:\n    (c)", True), ("with (a, b):\n    pass", True), ("x = {} | y", True), ("f(**a)", True),
    ("def f(a, *, b):\n    pass", True), ("print(f\"{x=}\", (n := 1_000))", True), ("print(*y)", True), ("a, *b = y", True), ("[a, *b] = y", True), ("for a, *b in y: pass", True),
])
def test_what_the_boards_python_cannot_read(line, fine):
    found = programs.check("one", {"one": line + "\n"})
    assert found == [] if fine else rules(found) == [("fail", "code_broken")] and "a board's Python has no" in found[0]["plain"]


@pytest.mark.parametrize("line, lacks", [
    ("from adafruit_clue import clue", None), ("import neopixel", None), ("import adafruit_display_text.label", None), ("import adafruit_bme999", "adafruit_bme999"),
    ("import dataclasses", "dataclasses"), ("from itertools import chain", "itertools"), ("import asyncio", None), ("import helper", "helper"), ("import machine", "machine"),
    ("import time, board, displayio, vectorio, terminalio, analogio, pwmio, watchdog, microcontroller", None), ("import json, math, random, re, struct, os, sys", None), ("from micropython import const", None),
    ("from adafruit_bus_device.i2c_device import I2CDevice", None), ("import adafruit_pixelbuf, neopixel_write", None), ("import wiring", None), ("import mine", None),
])
def test_what_a_board_does_not_have(line, lacks):
    found = programs.check("one", {"one": line + "\n", "mine": "x = 1\n"})
    assert rules(found) == ([("fail", "not_on_board")] if lacks else [])
    assert not lacks or f"imports {lacks}." in found[0]["plain"]


@pytest.mark.parametrize("board, mode, seconds, rule", [
    ("clue_nrf52840_express", "RESET", 8, "watchdog_reset"), ("clue_nrf52840_express", "RAISE", 20, None),
    ("raspberry_pi_pico", "RAISE", 8, "watchdog_raise"), ("raspberry_pi_pico_w", "RAISE", 8, "watchdog_raise"), ("raspberry_pi_pico", "RESET", 8, None),
    ("raspberry_pi_pico", "RESET", 10, "watchdog_long"), (None, "RESET", 10, None), ("some_other_board", "RAISE", 10, None),
])
def test_a_watchdog_fits_its_board(board, mode, seconds, rule):
    code = f"import microcontroller\nimport watchdog\nmicrocontroller.watchdog.timeout = {seconds}\nmicrocontroller.watchdog.mode = watchdog.WatchDogMode.{mode}\n"
    assert rules(programs.check("one", {"one": code}, {}, board)) == ([("fail", rule)] if rule else [])


def test_only_a_watchdogs_own_time_counts():
    pico = lambda line: rules(programs.check("one", {"one": f"import microcontroller\nclient = object()\n{line}\n"}, {}, "raspberry_pi_pico"))  # noqa: E731
    assert pico("microcontroller.watchdog.timeout = 5\nclient.timeout = 30") == []
    assert pico("dog = microcontroller.watchdog\ndog.timeout = 30") == [("fail", "watchdog_long")]


def test_what_the_guide_shows_is_heard():
    import re

    from nurb import guide
    from nurb.board_listen import Listener

    line = re.search(r'`print\("(nurb [^"]+)"\)`', guide.topic_text("electronics"))[1]
    assert Listener().feed(line.encode() + b"\r\n") == [{"is": "values", "values": {"soil": "1.42", "state": "happy"}}]


def test_the_plant_asks_about_the_glass_before_the_sensor():
    """An empty glass leaves the soil as dry as air, which feels like a sensor that fell out."""
    names = {}
    exec(CODE["watering"], names)  # nurb's own example
    plant, now, said = names["Plant"](2.6, 1.2, 2.04), 0, []
    for volts in [2.3] * 60 + [2.59] * 60:
        said.append(plant.step(now, volts))
        now += 60
    assert sum(seconds for seconds, _ in said) == 6.0
    assert {state for _, state in said[60:]} == {"stopped: is the glass empty?"}
    # A loose wire can't be dry soil, so that is still said. And a sensor that fell out before any of this is.
    assert "wire" in plant.step(now, 0.0)[1]
    assert "out of the soil" in names["Plant"](2.6, 1.2, 2.04).step(0, 2.59)[1]


def test_the_other_ways_to_take_a_name_from_wiring():
    for text in ("import wiring as w\nw.SOIL, w.PUMP\n", "from wiring import SOIL, PUMP as P\n", "import helper\nimport wiring\nwiring.SOIL\n"):
        assert programs.check("one", {"one": text, "helper": "import wiring\nwiring.PUMP\n"}, SIGNALS) == []


def test_a_ready_piece_brings_what_it_shares_with_others(conn, project):
    said = call(conn, "save_code", project, name="screen", source="ready")
    assert said["passed"] and said["findings"] == []
    assert {row["name"] for row in db.programs_of(conn, project)} == {"chain", "screen", "words"}
    call(conn, "save_code", project, name="motion", source="ready")
    assert {row["name"] for row in db.programs_of(conn, project)} == {"chain", "motion", "screen", "words"}
    lost = call(conn, "save_code", project, name="shared", source="ready")
    assert "no ready program shared" in lost and "clue_own" in lost


def test_writing_reading_and_a_small_edit(conn, project, wired):
    for name in ("memory", "watering", "thirsty"):
        said = call(conn, "save_code", project, name=name, source=CODE[name])
    assert said["changed"] and said["passed"] and said["findings"] == []
    assert said["runs_on"] == [{"design": "thirsty_plant", "board": "clue", "program": "thirsty", "wiring": ["PUMP", "SOIL"]}]

    whole = call(conn, "get_project", project)
    assert whole["programs"] == [{"name": n, "characters": len(CODE[n])} for n in ("memory", "thirsty", "watering")]
    assert [part["name"] for part in whole["parts"]] == ["cube"]
    one = call(conn, "get_project", project, part_name="thirsty")["parts"][0]
    assert (one["kind"], one["source"]) == ("code", CODE["thirsty"]) and "last_build" not in one

    said = call(conn, "edit_code", project, name="thirsty", old_string="wiring.PUMP", new_string="wiring.MOTOR", note="Call it a motor")
    assert not said["passed"] and rules(said["findings"]) == [("fail", "not_wired"), ("warn", "unused_wire")]
    assert call(conn, "edit_code", project, name="thirsty", old_string="time", new_string="x").startswith("old_string matches")
    assert "not found" in call(conn, "edit_code", project, name="thirsty", old_string="nowhere", new_string="x")


def test_a_helper_is_checked_with_the_program_that_imports_it(conn, project, wired):
    call(conn, "save_code", project, name="memory", source=CODE["memory"])
    call(conn, "save_code", project, name="watering", source=CODE["watering"])
    call(conn, "save_code", project, name="thirsty", source=CODE["thirsty"])
    said = call(conn, "save_code", project, name="watering", source=CODE["watering"] + "\nimport wiring\nwiring.LAMP\n")
    assert said["runs_on"][0]["program"] == "thirsty" and rules(said["findings"]) == [("fail", "not_wired")]


def test_a_program_goes_back_to_an_earlier_revision(conn, project):
    call(conn, "save_code", project, name="watering", source="PULSE = 2.0\n")
    call(conn, "edit_code", project, name="watering", old_string="2.0", new_string="9.0", note="More water")
    history = call(conn, "list_revisions", project, part_name="watering", revision=1)
    assert [(r["revision"], r["note"], r["current"]) for r in history["revisions"]] == [(2, "More water", True), (1, None, False)]
    assert history["source"] == "PULSE = 2.0\n" and "status" not in history["revisions"][0]
    assert call(conn, "restore_revision", project, part_name="watering", revision=1)["restored"] == 1
    assert [row["source"] for row in db.programs_of(conn, project)] == ["PULSE = 2.0\n"]
    assert "already says" in call(conn, "restore_revision", project, part_name="watering", revision=1)
    assert "has none" in call(conn, "list_revisions", project, part_name="watering", revision=1, compare_to=2)


@pytest.mark.parametrize("line", [
    'PASSWORD = "hunter22"', 'wifi_password: str = "hunter22"', 'ssid, password = "Home", "hunter22"', 'x = {"password": "hunter22"}', 'secrets["psk"] = b"hunter22"',
    'def join(name, passwd="hunter22"): pass', 'wifi.radio.connect("Home", "hunter22")', 'radio.connect(ssid="Home", password="hunter" + "22")', 'self.api_key = f"hunter22"',
])
def test_a_password_in_a_program_is_never_saved_or_repeated(conn, project, line):
    said = call(conn, "save_code", project, name="thirsty", source="import time\n" + line + "\n")
    assert "Line 2 has a password in it" in said and "the person types it in a window of the app" in said and "hunter" not in said
    assert db.programs_of(conn, project) == []
    # One that came in with a folder or by sync can't go on a board.
    [found] = [row for row in programs.check("x", {"x": line}) if row["rule"] == "no_wifi"]
    assert found["severity"] == "fail" and "hunter" not in found["plain"]


@pytest.mark.parametrize("line, asks", [
    ("import wifi", True), ("from adafruit_requests import Session", True), ('import os\nos.getenv("CIRCUITPY_WIFI_SSID")', True), ('import os\nos.getenv("MY_PASSWORD")', True),
    ('token = "ready"', False), ('key = "left"', False), ('password = ""', False), ("password = typed()", False), ('os.getenv("BRIGHTNESS")', False), ('ssid = "x"', False), ('print("password")', False), ("passed = 'yes'", False),
])
def test_a_program_goes_online_only_through_nurbs_own_piece(line, asks, monkeypatch):
    assert rules(programs.check("x", {"x": line})) == ([("fail", "own_network")] if asks else [])
    monkeypatch.setattr(going_online, "OPEN", False)
    assert rules(programs.check("x", {"x": line})) == ([("fail", "no_wifi")] if asks else [])


def test_what_is_refused_saves_nothing(conn, project):
    db.add_project_file(conn, project, "code/pump.py", b"")
    for name, source, why in (
        ("wiring", "X = 1\n", "from the wires"), ("boot", "X = 1\n", "Call it boot_program"), ("class", "X = 1\n", "a word of Python itself, so no other program could import it. Call it class_program"), ("cube", "X = 1\n", "is a part"),
        ("pump", "X = 1\n", "already keeps a file"), ("thirsty", "def x(:\n", "line 1"),
    ):
        assert why in call(conn, "save_code", project, name=name, source=source)
    assert "call save_code first" in call(conn, "edit_code", project, name="thirsty", old_string="a", new_string="b")
    assert db.programs_of(conn, project) == []
    call(conn, "save_code", project, name="thirsty", source="X = 1\n")
    assert "is a program" in call(conn, "write_part_source", project, part_name="thirsty", source=CUBE)


def test_nothing_runs(conn, project, tmp_path):
    ran = tmp_path / "ran"
    said = call(conn, "save_code", project, name="thirsty", source=f"open({str(ran)!r}, 'w').write('x')\n")
    assert said["passed"] and "only read it" in said["note"] and not ran.exists()


def test_the_whole_plant(conn, tmp_path, monkeypatch):
    """Its wires, its programs and one step back, as a real project: built once, and never again for a program."""
    project, _ = folder.import_folder(conn, PLANT.parent)
    design = next(row for row in db.parts_of(conn, project) if row["name"] == "thirsty_plant")
    assert BUILD(conn, design["id"])[1]["error"] is None
    [told] = circuit.of_project(conn, project)
    assert told["programs"][0].pop("week")["state"] == "waiting"  # somebody else's, so nurb doesn't try it before the yes
    assert told["programs"][0].pop("own") is False
    assert told["programs"][0].pop("says")["thirsty"] == "The plant would like a drink."
    assert told["programs"] == [{"device": "clue", "runs": CLUE, "code": "thirsty", "signals": SIGNALS}] and not [f for f in told["findings"] if f["severity"] == "fail"]
    assert (folder.checkout(conn, project, tmp_path / "out") / "code" / "wiring.py").read_text(encoding="utf-8") == programs.wiring_py(SIGNALS)

    message = db.add_message(conn, project, "user", "call the pump a motor", {})
    said = call(conn, "edit_code", project, name="thirsty", old_string="wiring.PUMP", new_string="wiring.MOTOR")
    assert not said["passed"] and said["runs_on"][0]["board"] == "clue"
    # The design's own answer says it at once, from the build it already had.
    build = call(conn, "get_project", project, part_name="thirsty_plant")["parts"][0]["last_build"]
    assert {"not_wired", "unused_wire"} <= {row["rule"] for row in build["circuit"]["findings"]}
    db.add_revision(conn, design["id"], design["source"].replace('signal="soil"', 'signal="wet"'))

    monkeypatch.setattr(mcp_server, "guard_files", lambda *_: None)
    assert mcp_server.rewind(conn, project, message, 1)["restored"] == ["thirsty", "thirsty_plant"]
    [told] = circuit.of_project(conn, project)
    assert not {"not_wired", "unused_wire"} & {row["rule"] for row in told["findings"]}


def test_a_program_not_written_yet_is_missing_and_no_fault(conn):
    project, _ = folder.import_folder(conn, PLANT.parent)
    conn.execute("DELETE FROM parts WHERE kind = 'code'")
    design = next(row for row in db.parts_of(conn, project) if row["name"] == "thirsty_plant")
    BUILD(conn, design["id"])
    [told] = circuit.of_project(conn, project)
    assert told["programs"][0]["missing"] and not {row["rule"] for row in told["findings"]} & {"not_wired", "code_broken"}


@pytest.mark.parametrize("lines, rule", [
    ("b = digitalio.DigitalInOut(board.GP14)\nb.switch_to_input(digitalio.Pull.UP)", None),
    ("b = digitalio.DigitalInOut(board.GP14)\nb.switch_to_input(digitalio.Pull.DOWN)", "pull_down"),
    ("from digitalio import Pull\nb = digitalio.DigitalInOut(board.GP14)\nb.pull = Pull.DOWN", "pull_down"),
    ("import keypad\nk = keypad.Keys((board.GP14,), value_when_pressed=False)", None), ("import keypad\nk = keypad.Keys((board.GP14,), False)", None),
    ("import keypad\nk = keypad.Keys((board.GP14,), value_when_pressed=True)", "pull_down"), ("import keypad\nk = keypad.Keys((board.GP14,), True, pull=False)", None),
    ("import keypad\nk = keypad.KeyMatrix((board.GP1,), (board.GP2,))", None), ("import keypad\nk = keypad.KeyMatrix((board.GP1,), (board.GP2,), columns_to_anodes=False)", "pull_down"),
    ("import touchio\nt = touchio.TouchIn(board.GP14)", "pull_down"),
    ("p = digitalio.DigitalInOut(board.GP15)\np.switch_to_output(True)\np.value = False\np.deinit()", None),
    ("p = digitalio.DigitalInOut(board.GP15)\np.switch_to_output(True)\np.switch_to_input()", "lets_go"),
    ("p = digitalio.DigitalInOut(board.GP15)\np.switch_to_output(True, digitalio.DriveMode.OPEN_DRAIN)", "lets_go"),
    ("import pwmio\np = pwmio.PWMOut(board.GP15, frequency=20000)\np.duty_cycle = 0", None),
])
def test_a_pico_2_must_not_be_left_to_hold_a_pin_down_by_itself(lines, rule):
    """Its first edition has a fault, E9, and nurb can't see which edition it is."""
    fails = lambda board: [f["rule"] for f in programs.check("main", {"main": f"import board\nimport digitalio\n{lines}\n"}, None, board) if f["severity"] == "fail"]  # noqa: E731
    assert fails("raspberry_pi_pico2") == fails("raspberry_pi_pico2_w") == ([rule] if rule else [])
    assert fails("raspberry_pi_pico") == []


ALARM = """import time

import online

while True:
    online.fine()
    online.tell("too_warm")
    print(online.get("https://api.open-meteo.com/v1/forecast"))
    online.step()
    time.sleep(1)
"""


def test_a_program_that_goes_online_is_right_when_the_design_has_its_words(conn, project, monkeypatch):
    monkeypatch.setattr(going_online, "OPEN", True)
    call(conn, "save_code", project, name="online", source="ready")
    # Written before the design: what that still needs is said, and nothing is wrong yet.
    said = call(conn, "save_code", project, name="freezer", source=ALARM)
    assert said["passed"] and {(row["rule"], row["severity"]) for row in said["findings"]} == {("not_named", "warn"), ("no_sentence", "warn")}
    program = {"device": "pico", "code": "freezer", "signals": {}, "moves": False, "talks_to": ["api.open-meteo.com"], "tells": {"called": "the freezer alarm", "says": [["too warm", "The freezer is getting warm."]]}}
    told = {"part": "alarm", "devices": [{"called": "pico", "runs": "raspberry_pi_pico_w"}], "programs": [program]}
    monkeypatch.setattr(circuit, "of_project", lambda conn, project: [told])
    said = call(conn, "save_code", project, name="freezer", source=ALARM + "# built\n")
    assert said["passed"] and said["findings"] == [], "the design has every word"
    program["tells"], program["talks_to"] = None, []
    said = call(conn, "save_code", project, name="freezer", source=ALARM)
    assert not said["passed"] and {row["rule"] for row in said["findings"]} == {"not_named", "no_sentence"}


def test_another_text_in_the_place_of_the_piece_that_goes_online_gives_way_to_it(conn, project, monkeypatch):
    monkeypatch.setattr(going_online, "OPEN", True)
    call(conn, "save_code", project, name="online", source="import wifi\n")
    said = call(conn, "save_code", project, name="online", source="ready")
    assert said["changed"] and said["passed"]
    row = next(row for row in db.programs_of(conn, project) if row["name"] == "online")
    assert going_online.is_piece("online", row["source"])
    # Every other ready piece is somebody's own once it was changed.
    call(conn, "save_code", project, name="motion", source="import time\n")
    assert "doesn't write over it" in call(conn, "save_code", project, name="motion", source="ready")
