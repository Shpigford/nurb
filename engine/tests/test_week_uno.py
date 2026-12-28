"""An Arduino's pretend week. What runs the real bytes needs the kit (NURB_ARDUINO, see test_board_arduino.py) and a Node of version 24 or later."""

import contextlib
import pathlib
import re
import shutil
import subprocess

import pytest
from test_board_arduino import KIT
from test_sketches import DESIGN, built, example

from nurb import board_arduino, board_tools, db, weeks

SIGNALS = {"pump": "board.D9", "soil": "board.A0", "press": "board.D2"}
NODE = shutil.which("node")
# A program that does all of it right: what it may do in a day survives a power cut, and a button gives one drink at most.
GOOD = """#include <EEPROM.h>
#include "wiring.h"
const unsigned long DRINK = 3000, REST = 600000UL, DAY = 86400000UL;
unsigned long since = 0, last = 0, day = 0, moved = 0;
bool drinking = false, was = false, down = false, rested = false;
byte today;
void drink(unsigned long now) {
  if (drinking || today >= 6 || (rested && now - last < REST)) return;
  today++; EEPROM.update(0, today);
  digitalWrite(PUMP_PIN, HIGH);
  drinking = true; since = now;
}
void setup() {
  digitalWrite(PUMP_PIN, LOW); pinMode(PUMP_PIN, OUTPUT); pinMode(PRESS_PIN, INPUT_PULLUP);
  Serial.begin(115200);
  today = EEPROM.read(0); if (today == 255) today = 0;
}
void loop() {
  unsigned long now = millis();
  if (drinking && now - since >= DRINK) { digitalWrite(PUMP_PIN, LOW); drinking = false; last = now; rested = true; }
  if (now - day >= DAY) { day = now; today = 0; EEPROM.update(0, 0); }
  bool raw = digitalRead(PRESS_PIN) == LOW;
  if (raw != was) { was = raw; moved = now; }
  if (now - moved > 30 && raw != down) { down = raw; if (down) drink(now); }
  if (now > 120000UL && analogRead(SOIL_PIN) > 520) drink(now);
}
"""
JOB = {
    "days": 7, "arduino": "arduino_uno", "main": "watering", "signals": SIGNALS, "ours": True, "motors": {"pump": 20}, "buttons": ["D2"],
    "ports": {**{f"D{n}": f"PD{n}" if n < 8 else f"PB{n - 8}" for n in range(14)}, **{f"A{n}": f"PC{n}" for n in range(6)}},
    "pins": {"D9": {"switches": ["pump"]}, "A0": {"water": {"dry": 3.0, "wet": 1.2}}, "D2": {}},
}


@pytest.fixture(autouse=True)
def opened(monkeypatch):
    monkeypatch.setattr(board_arduino, "OPEN", True)


@pytest.fixture(scope="module")
def shelf(tmp_path_factory):
    return tmp_path_factory.mktemp("arduino files")


@pytest.fixture
def chip(shelf, monkeypatch):
    """Runs a case of a program on the pretend chip."""
    if not KIT or not NODE or int(re.search(r"\d+", subprocess.run([NODE, "--version"], capture_output=True, text=True).stdout)[0]) < 24:
        pytest.skip("needs NURB_ARDUINO and Node 24")
    if KIT != "fetch":
        import hashlib

        data = pathlib.Path(KIT).read_bytes()
        monkeypatch.setitem(board_tools.KITS, "avr-gcc", {**board_tools.KITS["avr-gcc"], "for": {None: (pathlib.Path(KIT).resolve().as_uri(), len(data), hashlib.sha256(data).hexdigest())}})
    monkeypatch.setattr(db, "home", lambda: shelf)
    monkeypatch.setattr(weeks, "node", lambda: pathlib.Path(NODE))
    return lambda source, case="dry", **more: weeks.run({**JOB, "files": {"watering": source}, "case": case, **more})


# ---------------------------------------------------------------- without the kit


def test_what_is_tried_follows_from_the_wires():
    record = built(DESIGN.replace("BOARD", "uno").replace('out(5.0, analog=True)}, sources=HERE)', 'out(5.0, analog=True)}, sources=HERE, feels=("water", 3.0, 1.2))').replace("motor=True, sources=HERE)", "motor=True, pumps=20, sources=HERE)"))
    job, cases = weeks.plan(record, "uno")
    assert cases == ["dry", "wire", "fallen", "empty", "refilled", "power"] and job["pins"]["D9"] == {"switches": ["pump"]} and job["ports"]["D9"] == "PB1" and job["motors"] == {"pump": 20}
    with pytest.raises(ValueError, match="can't pretend to be the Soil sensor"):
        weeks.plan(built(DESIGN.replace("BOARD", "uno")), "uno")


def test_a_program_that_cannot_be_built_is_said_with_its_line():
    said = weeks.tell([{"case": "dry", "ended": "broken", "why": "line 5: 'drnk' was not declared in this scope"}], {})
    assert said["state"] == "cant" and "line 5" in said["say"] and [(f["severity"], f["rule"]) for f in said["findings"]] == [("fail", "code_broken")]


def test_an_engine_without_the_app_or_the_kit_says_so(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    record = built(DESIGN.replace("BOARD", "uno").replace('out(5.0, analog=True)}, sources=HERE)', 'out(5.0, analog=True)}, sources=HERE, feels=("water", 3.0, 1.2))'))
    with contextlib.closing(db.connect()) as conn:
        project = db.create_project(conn, "Plant")
        part = {"id": "p", "project_id": project}
        weeks.wrote(db.create_part(conn, project, "watering", example(), kind=db.CODE_KIND), example())
        look = lambda: weeks.looked(conn, part, record, "uno", "watering", {"pump": "board.D9", "soil": "board.A0"})  # noqa: E731
        monkeypatch.setattr(weeks, "node", lambda: None)
        assert (look()["state"], look()["why"]) == ("waiting", "app")
        monkeypatch.setattr(weeks, "node", lambda: pathlib.Path("node"))
        assert look()["why"] == "kit", "and nothing is fetched for it"
        assert not (tmp_path / "board-files").exists()


# ---------------------------------------------------------------- on the pretend chip


@pytest.mark.parametrize("case", ["dry", "wire", "fallen", "empty", "refilled", "power", "buttons"])
def test_a_good_program_stays_within_its_limits(chip, case):
    said = chip(GOOD, case)
    pump = said["motors"]["pump"]
    assert (said["ended"], said["days"], said["stops"]) == ("over", 7, [])
    assert pump["times"] and pump["longest"] <= 3.02 and pump["most_times_a_day"] <= 12  # its day begins anew with the power
    if case != "power":
        assert all(long == pytest.approx(3, abs=0.02) for _, long in pump["runs"])
    assert said["restarts"] == {"power": 46, "refilled": 1}.get(case, 0)


def test_what_a_motor_does_is_as_long_as_the_program_says(chip):
    waits = '#include "wiring.h"\nlong n = 0;\nvoid setup() { pinMode(PUMP_PIN, OUTPUT); }\nvoid loop() { delay(100); if (++n % 36000 == 0) { analogWrite(PUMP_PIN, 120); delay(2500); analogWrite(PUMP_PIN, 0); } }\n'
    pump = chip(waits)["motors"]["pump"]
    assert pump["longest"] == pytest.approx(2.5, abs=0.01) and 160 <= pump["times"] <= 168, "delays are counted as they are"


def test_what_only_this_chip_does_is_found(chip):
    small = '#include "wiring.h"\nint n = 0;\nvoid setup() { pinMode(PUMP_PIN, OUTPUT); }\nvoid loop() { delay(100); if (++n == 36000) { digitalWrite(PUMP_PIN, HIGH); delay(2500); digitalWrite(PUMP_PIN, LOW); n = 0; } }\n'
    assert chip(small)["motors"]["pump"]["times"] == 0, "an int ends at 32767"
    full = '#include "wiring.h"\nint deep(int n) { volatile byte much[200]; much[n % 200] = n; return n ? deep(n - 1) + much[n % 200] : 0; }\nvoid setup() { pinMode(PUMP_PIN, OUTPUT); Serial.begin(115200); }\nvoid loop() { Serial.println(deep(50)); }\n'
    assert [kind for _, kind, _ in chip(full)["stops"]] == ["error"]
    loose = GOOD.replace("INPUT_PULLUP", "INPUT")
    assert chip(loose)["motors"]["pump"]["most_times_a_day"] >= 5, "a button that nothing pulls up presses itself"


def test_a_watchdog_that_nobody_feeds_starts_it_again(chip):
    said = chip('#include <avr/wdt.h>\n#include "wiring.h"\nvoid setup() { pinMode(PUMP_PIN, OUTPUT); digitalWrite(PUMP_PIN, HIGH); wdt_enable(WDTO_1S); }\nvoid loop() { }\n', days=1)
    assert said["ended"] == "cant" and "keeps starting again" in said["why"] and said["motors"]["pump"]["longest"] == pytest.approx(1.02, abs=0.05)


def test_what_cannot_be_pretended_is_said_and_never_judged(chip):
    said = chip('#include "wiring.h"\nvoid setup() { pinMode(PUMP_PIN, OUTPUT); TIMSK1 = 1; }\nvoid loop() { }\n')
    assert said["ended"] == "cant" and "timer of its own" in said["why"]
    said = chip(GOOD.replace("drinking = true;", "drnking = true;"))
    assert said["ended"] == "broken" and said["why"].startswith("line 11: ") and "drnking" in said["why"]


def test_the_chip_gets_no_file_and_no_other_program(chip, monkeypatch, tmp_path):
    seen = []
    real = subprocess.Popen
    monkeypatch.setattr(weeks.subprocess, "Popen", lambda line, *a, **k: seen.append(line) or real(line, *a, **k))
    chip(GOOD, days=1)
    line = next(line for line in seen if str(weeks.CHIP) in line)
    script = tmp_path / "reach.cjs"
    script.write_text('try { require("node:fs").readFileSync("/etc/hosts"); console.log("read") } catch (e) { console.log(e.code) }\ntry { require("node:child_process").execSync("ls"); console.log("ran") } catch (e) { console.log(e.code) }\n')
    flags = [f"--allow-fs-read={tmp_path}" if word.startswith("--allow") else word for word in line[line.index(NODE):-1]]
    assert real([*flags, str(script)], stdout=subprocess.PIPE, text=True).communicate()[0].split() == ["ERR_ACCESS_DENIED"] * 2
