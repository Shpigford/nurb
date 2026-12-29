"""An Arduino's program onto a pretend one: from the cable to the running program, and what happens when it goes wrong halfway."""

import contextlib
import json
import pathlib
import re
import shutil
import threading
import time

import pytest
from pretend_uno import PAGE, Uno
from test_board_arduino import KIT
from test_board_link import until
from test_sketches import DESIGN, UNO, built

from nurb import board_arduino, board_link, board_tools, board_uno, circuit, db, weeks
from nurb.board_finding import Port, Trouble

PORT = Port("/dev/pretend", (0x2341, 0x0043), "", "Arduino Uno")
IMAGE = bytes(range(1, 251)) * 9
PUMPS = DESIGN.replace("BOARD", "uno").replace('"AOUT": out(5.0, analog=True)}', '"AOUT": out(5.0, analog=True)}, feels=("water", 3.0, 1.2)')

GOOD = """#include <EEPROM.h>
#include "wiring.h"
const unsigned long DRINK = 3000, REST = 15000000UL, DAY = 86400000UL;
unsigned long since = 0, last = 0, day = 0, said = 0;
bool drinking = false;
byte today;
void setup() {
  digitalWrite(PUMP_PIN, LOW); pinMode(PUMP_PIN, OUTPUT);
  Serial.begin(115200);
  today = EEPROM.read(0); if (today == 255) today = 0;
}
void loop() {
  unsigned long now = millis();
  int soil = analogRead(SOIL_PIN);
  if (drinking && now - since >= DRINK) { digitalWrite(PUMP_PIN, LOW); drinking = false; last = now; }
  if (now - day >= DAY) { day = now; today = 0; EEPROM.update(0, 0); }
  if (!drinking && soil > 520 && today < 6 && now - last >= REST) {
    today++; EEPROM.update(0, today);
    digitalWrite(PUMP_PIN, HIGH); drinking = true; since = now;
  }
  if (now - said >= 10000) { said = now; Serial.print(F("nurb soil=")); Serial.println(soil); }
}
"""


@pytest.fixture(autouse=True)
def opened(monkeypatch):
    monkeypatch.setattr(board_arduino, "OPEN", True)


@pytest.mark.parametrize("speed", board_uno.SPEEDS)
def test_a_program_goes_on_and_is_known_again(speed):
    uno = Uno(speed)
    uno.flash[:4] = b"mine"
    board, (has, theirs), held = board_uno.meet(uno, PORT, UNO)
    assert (has, theirs, held) == (None, True, b"mine") and board.uid and board.mode == "arduino"
    board_uno.put(uno, UNO, IMAGE, "0123abcd", board.uid)
    assert uno.flash[:len(IMAGE)] == IMAGE and uno.runs() == "program" and uno.baud == 115200
    again, has, _ = board_uno.meet(uno, PORT, UNO)
    assert again.uid == board.uid and has == (("0123abcd", True), False)
    uno.flash[300] ^= 1  # another tool put something else there
    again, has, _ = board_uno.meet(uno, PORT, UNO)
    assert again.uid == board.uid and has == (None, True)


def test_a_cable_that_comes_out_leaves_a_chip_that_does_nothing():
    many = len(IMAGE) // PAGE + 3  # the first page twice, the others and nurb's note
    for at in (2, 3, many - 1, many):
        uno = Uno()
        board_uno.put(uno, UNO, b"\x0c" * 5000, "0" * 8, "AA" * 6)
        uno.pages, uno.pull_at = 0, at
        with pytest.raises(Trouble, match="went away"):
            board_uno.put(uno, UNO, IMAGE, "0123abcd", "AA" * 6)
        assert uno.runs() == "nothing", at
        uno.plugged, uno.pull_at = True, None
        assert board_uno.meet(uno, PORT, UNO)[1] == (None, False)
        board_uno.put(uno, UNO, IMAGE, "0123abcd", "AA" * 6)
        assert uno.runs() == "program"
    uno.forgets = PAGE
    with pytest.raises(Trouble, match="didn't keep"):
        board_uno.put(uno, UNO, IMAGE, "0123abcd", "AA" * 6)
    assert uno.runs() == "nothing"


def test_nothing_is_written_on_another_chip():
    for other in (Uno(chip=b"\x1e\x97\x05"), Uno(speed=9600)):  # a printer's, and one that says nothing
        with pytest.raises(Trouble, match="nurb changed nothing"):
            board_uno.meet(other, PORT, UNO)
        with pytest.raises(Trouble, match="nurb changed nothing"):
            board_uno.put(other, UNO, IMAGE, "0123abcd", "AA" * 6)
        assert other.pages == 0


@pytest.mark.parametrize("week, plain", [
    ({"state": "cant", "short": "I couldn't try this code: nurb can't pretend to be the Lamp yet."}, "pretend to be the Lamp"),
    ({"state": "done", "short": "", "findings": [{"severity": "fail", "rule": "ran_too_long", "plain": "The pump ran for 9 seconds."}], "cases": []}, "9 seconds"),
    ({"state": "done", "short": "", "findings": [{"severity": "warn", "rule": "no_limit", "plain": "The design doesn't say how long."}], "cases": []}, "how long"),
    ({"state": "done", "short": "", "findings": [], "cases": [{"ended": "over"}, {"ended": "stopped"}]}, "couldn't try all"),
    ({"state": "done", "short": "", "findings": [{"severity": "warn", "rule": "week_dried", "plain": "Dry."}], "cases": [{"ended": "over"}]}, None),
])
def test_a_motor_needs_a_whole_week(week, plain):
    said = board_link.unfinished(week)
    assert said is None if plain is None else plain in said


@pytest.fixture
def plant(tmp_path, monkeypatch):
    """A project with a pump on an Uno, and its desk with a pretend one on it."""
    node = shutil.which("node")
    if not KIT or not node:
        pytest.skip("needs NURB_ARDUINO and Node 24")
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    (tmp_path / "home").mkdir()
    if KIT != "fetch":
        import hashlib

        data = pathlib.Path(KIT).read_bytes()
        monkeypatch.setitem(board_tools.KITS, "avr-gcc", {**board_tools.KITS["avr-gcc"], "for": {None: (pathlib.Path(KIT).resolve().as_uri(), len(data), hashlib.sha256(data).hexdigest())}})
    monkeypatch.setattr(weeks, "node", lambda: pathlib.Path(node))
    record, lock = built(PUMPS), threading.RLock()
    with contextlib.closing(db.connect()) as conn:
        project = db.create_project(conn, "Plant", folder=True)
        part = db.create_part(conn, project, "plant", PUMPS)
        program = db.create_part(conn, project, "watering", GOOD, kind=db.CODE_KIND)
        weeks.wrote(program, GOOD)
        stats = json.dumps({"_circuit": record})
        monkeypatch.setattr(db, "latest_ok_run", lambda conn, one, **_: {"stats": stats})
        code = lambda conn: {row["name"]: row["source"] for row in db.programs_of(conn, project)}  # noqa: E731
        monkeypatch.setattr(circuit, "of_project", lambda conn, project: [{**circuit.told(record, code(conn)), "part": "plant"}])

        @contextlib.contextmanager
        def read():
            with lock:
                yield conn

        uno, plugged = Uno(), []
        desk = board_link.Desk(read, look=lambda: [], wire=uno.wire, ports=lambda: list(plugged))
        yield desk, project, uno, plugged, conn, program, part
        desk.close()


def shown(desk, project, plugged):
    """The person pulls the cable, pushes it in again and says yes."""
    if not plugged:
        plugged[:] = [PORT]
        assert until(desk, project, "which")["step"] == "pull"
    for step, now in (("push", []), ("yes", [PORT])):
        plugged[:], end = now, time.monotonic() + 5
        while (asks := desk.state(project)).get("step") != step:
            assert time.monotonic() < end, asks
            time.sleep(0.05)
    desk.connect(project, asks["which"])


def test_from_the_cable_to_the_running_program(plant):
    desk, project, uno, plugged, conn, program, _ = plant
    uno.flash[:4] = b"mine"
    shown(desk, project, plugged)
    now = until(desk, project, "ready")
    assert now["theirs"] and now["fetches"] > 5 and not now["pressed"] and desk.tests(project) == {} and not now.get("blocked"), now.get("blocked")
    with pytest.raises(Trouble, match="a person presses the button"):
        desk.load(project, "agent")
    heard, tell = [], desk.tell
    desk.tell = lambda one: (heard.append((desk.job or {}).get("step")), tell(one))
    done = desk.load(project, "person")
    assert any("pretend week" in step for step in heard if step) and bytes.fromhex(re.match(r":04000000(\w{8})", (pathlib.Path(done["copy"]) / "Arduino Uno.hex").read_text())[1]) == b"mine"
    now = until(desk, project, "running")
    assert now["values"] == {"soil": "512", "state": "happy"} and now["pressed"]
    # The cable comes out and goes in again: nurb knows its own code.
    shown(desk, project, plugged)
    until(desk, project, "running")
    # A change that keeps the pump on goes nowhere near it, and neither does one that can't be built.
    held = bytes(uno.flash)
    for bad, plain in ((GOOD.replace("DRINK = 3000", "DRINK = 9000"), "the design allows"), (GOOD.replace("millis()", "milis()", 1), "can't be built")):
        db.add_revision(conn, program, bad)
        weeks.wrote(program, bad)
        with pytest.raises(Trouble, match=plain):
            desk.load(project, "person")
        assert uno.flash == held and desk.state(project)["last"]["why"] == "code_broken"
    db.add_revision(conn, program, GOOD + "// newer\n")
    weeks.wrote(program, GOOD + "// newer\n")
    until(desk, project, "newer_here")
    desk.load(project, "agent")
    assert until(desk, project, "running")["back"]["fits"]
