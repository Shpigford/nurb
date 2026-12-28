"""Programs for an Arduino, by their text: what nurb finds in them, and that they stay what they are wherever they go."""

import ast
import contextlib
import json
import pathlib
import re

import pytest

from nurb import board_arduino, board_book, board_link, circuit, consent, db, engine_run, folder, guide, mcp_server, packing, programs, project_files, share, sketches, weeks

WEEK = (pathlib.Path(__file__).parent / "arduino/week.ino").read_text("utf-8")
SIGNALS = {"pump": "board.D9", "soil": "board.A0"}
UNO = "arduino_uno"


@pytest.fixture(autouse=True)
def opened(monkeypatch):
    monkeypatch.setattr(board_arduino, "OPEN", True)


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setattr(engine_run, "needs_approval", lambda conn, project: bool(db.get_project(conn, project)["needs_approval"]))
    with contextlib.closing(db.connect()) as conn:
        yield conn


def example():
    return re.search(r"```cpp\n(.*?)```", guide.topic_text("electronics-arduino"), re.S)[1]


def rules(source, signals=SIGNALS, board=UNO, motors=("pump",)):
    return [(row["severity"], row["rule"]) for row in programs.check("watering", {"watering": source}, signals, board, motors=motors)]


# ---------------------------------------------------------------- which language


def test_the_text_says_which_language_it_is():
    assert sketches.is_one(WEEK) and sketches.is_one(example())
    for python in ("import wiring\n", "#include <math.h>\nx = 1\n", 'TEXT = """\nvoid setup() {\n"""\n', "def color(value:\n", "", None):
        assert not sketches.is_one(python), python
    ready = pathlib.Path(sketches.__file__).parent / "ready"
    assert not [path for path in ready.rglob("*.py") if sketches.is_one(path.read_text("utf-8"))]


def test_closed_nurb_knows_none_of_it(conn, monkeypatch):
    monkeypatch.setattr(board_arduino, "OPEN", False)
    assert not sketches.is_one(WEEK) and UNO not in board_book.BOARDS and rules(WEEK, board=None) == [("fail", "code_broken")]
    assert "electronics-arduino" not in guide.topics() and not {"uno", "nano"} & set(guide.parts()) and "Uno" not in guide.topic_text("electronics-start") and "electronics-arduino" not in guide.text()
    with pytest.raises(mcp_server.Refused, match="does not parse"):
        mcp_server.save_code(conn, {"project_id": db.create_project(conn, "Plant"), "name": "watering", "source": WEEK}, "")


@pytest.mark.parametrize("source, board, plain", [("import wiring\n", UNO, "Arduino Uno runs nothing else"), (WEEK, "raspberry_pi_pico", "Write it in Python")])
def test_each_board_takes_its_own_language(source, board, plain):
    found = programs.check("watering", {"watering": source}, SIGNALS, board)
    assert [row["rule"] for row in found] == ["other_language"] and plain in found[0]["plain"]


# ---------------------------------------------------------------- what is wrong with one


def test_the_guides_own_program_has_nothing_wrong():
    assert rules(example()) == rules(example(), board="arduino_nano") == []


@pytest.mark.parametrize("was, now, found", [
    ("drinking = false;\n  }", "drinking = false;\n", "code_broken"),
    ("void setup() {", "void start() {", "code_broken"),
    ('F("nurb soil=")', 'F("nurb soil=)', "code_broken"),
    ("// when to start", "/* when to start", "code_broken"),
    ("115200", "9600", "other_speed"),
    ('#include "wiring.h"', '#include "wiring.h"\n#include <WiFi.h>', "no_wifi"),
    ('#include "wiring.h"', '#include "wiring.h"\n#include <Servo.h>', "not_on_board"),
    ('#include "wiring.h"', '#include "wiring.h"\n#include "../../secret"', "not_on_board"),
    ('#include "wiring.h"', '#include "wiring.h"\n#define WHERE <math.h>\n#include WHERE', "not_on_board"),
    ('#include "wiring.h"', '#include "wiring.h"\nconst char* password = "hunter2";', "no_wifi"),
    ('#include "wiring.h"\n', "", "not_wired"),
    ("analogRead(SOIL_PIN)", "analogRead(DAMP_PIN)", "not_wired"),
    ('#include "wiring.h"', '#include "wiring.h"\nconst int PUMP_PIN = 9;', "pin_twice"),
    ("analogRead(SOIL_PIN)", "analogRead(A0)", "pin_in_code"),
    ("analogRead(SOIL_PIN)", "0", "unused_wire"),
    ("  // when to start", "  digitalWrite(PUMP_PIN, HIGH); delay(3000); digitalWrite(PUMP_PIN, LOW);", "waits_with_motor"),
    ("  // when to start", "  analogWrite(PUMP_PIN, 200); delay(DRINK); analogWrite(PUMP_PIN, 0);", "waits_with_motor"),
    ("  // when to start", "  digitalWrite(PUMP_PIN, HIGH); delay(DRINK / 2); digitalWrite(PUMP_PIN, LOW);", "waits_with_motor"),
])
def test_a_fault_put_in_on_purpose_is_found(was, now, found):
    assert was in example()
    assert found in [rule for _, rule in rules(example().replace(was, now, 1))]


@pytest.mark.parametrize("line", [
    "digitalWrite(PUMP_PIN, HIGH); delay(500); digitalWrite(PUMP_PIN, LOW);",
    "digitalWrite(PUMP_PIN, HIGH); digitalWrite(PUMP_PIN, LOW); delay(5000);",
    "// digitalWrite(PUMP_PIN, HIGH); delay(5000);",
    'Serial.println(F("delay(5000) and { and password"));',
    "char open = '{'; char quote = '\"';",
])
def test_what_is_fine_stays_fine(line):
    assert rules(example().replace("  // when to start", f"  {line}", 1)) == []


def test_without_a_motor_a_program_may_wait():
    source = example().replace("  // when to start", "  digitalWrite(PUMP_PIN, HIGH); delay(3000); digitalWrite(PUMP_PIN, LOW);", 1)
    assert rules(source, motors=()) == []


def test_none_of_them_drives_wheels(monkeypatch):
    from nurb import moving

    monkeypatch.setattr(moving, "OPEN", True)
    signals = {f"{side}_{end}": f"board.D{n}" for n, (side, end) in enumerate([("left", "a"), ("left", "b"), ("right", "a"), ("right", "b")], 5)}
    assert moving.drives(signals) and rules(example(), signals) == [("fail", "not_for_wheels")]


def test_a_nano_gets_no_watchdog():
    source = example().replace("Serial.begin", "wdt_enable(WDTO_8S);\n  Serial.begin", 1).replace('#include "wiring.h"', '#include <avr/wdt.h>\n#include "wiring.h"', 1)
    assert rules(source) == [] and rules(source, board="arduino_nano") == [("fail", "watchdog_loop")]


@pytest.mark.parametrize("line, there", [
    ('char pass_word[] = "x";', False), ('const char PASSWORD[] = "x";', True), ('#define WIFI_PASSWORD "x"', True), ('String psk = "x";', True), ('String api_key = String("x");', True), ('WiFi.begin(name, "x");', True),
    ('const char* password = "";', False), ('Serial.print("password");', False), ('// password = "x"', False),
])
def test_a_password_is_found_and_never_said(line, there):
    assert (sketches.password_in(f"{line}\n{WEEK}") == 1) is there


# ---------------------------------------------------------------- the tools


def test_an_agent_writes_one_and_changes_it(conn):
    project = db.create_project(conn, "Plant")
    said = mcp_server.save_code(conn, {"project_id": project, "name": "watering", "source": example()}, "")
    said = json.loads(said.content[0].text)
    assert said["passed"] and said["findings"] == [] and "No built design runs this yet" in said["note"]
    with pytest.raises(mcp_server.Refused, match="has a password in it"):
        mcp_server.save_code(conn, {"project_id": project, "name": "other", "source": 'const char* password = "x";\n' + example()}, "")
    with pytest.raises(mcp_server.Refused, match="has no void loop"):
        mcp_server.save_code(conn, {"project_id": project, "name": "other", "source": "void setup() {}\n"}, "")
    db.create_part(conn, project, "helper", "import board\n", kind=db.CODE_KIND)
    row = next(row for row in db.programs_of(conn, project) if row["name"] == "helper")
    db.rename_program(conn, row["id"], "other")  # looks through every program for who imports it
    assert {row["name"] for row in db.programs_of(conn, project)} == {"watering", "other"}


# ---------------------------------------------------------------- the yes


def test_a_strangers_program_needs_a_yes_to_everything_that_makes_it(conn, monkeypatch):
    cube = "from nurb import *\n\n\n@part\ndef cube(size=10.0):\n    return Box(size, size, size)\n"
    source = example().replace('#include "wiring.h"', '#include <EEPROM.h>\n#include "wiring.h"', 1)
    project = share.land(conn, {"format": 3, "name": "cube", "source": cube, "programs": [{"name": "watering", "source": source}]})[0]
    db.approve_project(conn, project)
    ask = lambda signals=SIGNALS, board=UNO: consent.bundle(conn, project, "watering", signals, board)  # noqa: E731
    first = ask()
    assert first["ask"] == "code" and sorted(first["files"]) == ["watering.ino", "wiring.h"] and first["libraries"] == ["EEPROM"] and first["drivers"] == []
    assert "PUMP_PIN = 9;" in first["files"]["wiring.h"]
    consent.give(conn, project, "watering", SIGNALS, first["hash"], UNO)
    assert ask()["ask"] is None
    others = {ask(signals={**SIGNALS, "pump": "board.D8"})["hash"], ask(board="arduino_nano")["hash"]}
    monkeypatch.setattr(consent, "_made_with", lambda: ["another"])
    assert len({first["hash"], ask()["hash"], *others}) == 4, "the wires, the board and what builds it are part of the yes"


def test_a_wire_to_no_pin_of_the_board_is_no_reason_to_fall_over(conn):
    project = db.create_project(conn, "Plant")
    db.create_part(conn, project, "watering", WEEK, kind=db.CODE_KIND)
    for board in (UNO, "raspberry_pi_pico", None):
        assert consent.bundle(conn, project, "watering", {"pump": "board.GP5"}, board)["ask"] is None


def test_what_it_can_do_is_said_before_the_yes():
    devices = [{"name": "Submersible pump", "pins": [{"does": "back"}]}]
    said = programs.can({"watering": example().replace('#include "wiring.h"', '#include <EEPROM.h>', 1)}, devices)
    assert said == ["Remember something when the power is off", "Send lines of text to this computer through the cable", "Turn the submersible pump on and off"]
    for line in ("PORTB = 1;", "asm(\"nop\");", "*(volatile uint8_t *)0x25 = 1;"):
        assert "can’t see" in programs.can({"watering": example().replace("  // when to start", f"  {line}", 1)}, [])[0], line


# ---------------------------------------------------------------- a whole design


DESIGN = '''from nurb import *
from nurb.electronics import *

HERE = [("made up", "printed on it")]
CHARGER = component("USB charger, 2 A or more, and a USB-B data cable", pins={"USB": supply(5.0, gives=2000, end="usb-b"), "GND": ground(end="usb-b")}, sources=[("5 V, 2 A or more", "printed on the charger")])
SOIL = component("Soil sensor", pins={"VCC": need(5.0, takes=5), "GND": ground(), "AOUT": out(5.0, analog=True)}, sources=HERE)
DRIVER = component("Driver", pins={"IN": io(5.0, reads=2.0), "VIN": need(5.0), "GND": ground(), "OUT": switch(1500, by="IN", rests_off=True)}, diode=True, sources=HERE)
BREADBOARD = component("Small breadboard, 170 holes", pins={"row 1": pad(end="socket", count=5), "row 2": pad(end="socket", count=5)}, sources=[("Five holes in a row are one piece of metal", "seen on every breadboard")])
PUMP = component("Pump", pins={"red": need(5.0, takes=200, peak=300), "black": back()}, motor=True, sources=HERE)


@assembly
def plant(size=10.0):
    uno = device(known("BOARD"), called="uno")
    soil, driver, pump, charger = (device(kind, called=name) for kind, name in ((SOIL, "soil"), (DRIVER, "driver"), (PUMP, "pump"), (CHARGER, "charger")))
    rows = device(BREADBOARD, called="rows")
    wire((uno, "5V"), (rows, "row 1"), "red")
    wire((soil, "VCC"), (rows, "row 1"), "red")
    wire((soil, "GND"), (uno, "GND"), "black")
    wire((soil, "AOUT"), (uno, "A0"), "yellow", signal="soil")
    wire((driver, "IN"), (uno, "D9"), "white")
    wire((driver, "VIN"), (rows, "row 1"), "red")
    wire((driver, "GND"), (uno, "GND"), "black")
    wire((pump, "red"), (rows, "row 1"), "red")
    wire((pump, "black"), (driver, "OUT"), "black")
    plug(charger, uno, {"USB": "USB", "GND": "USB GND"})
    runs(uno, "watering", most={"pump": (3, 6)})
    return [Box(size, size, size)]
'''


def built(source):
    space = {}
    exec(source, space)  # noqa: S102
    return circuit.clean(json.loads(json.dumps(space["plant"]()._nurb_scene.circuit)))


@pytest.mark.parametrize("board", ["uno", "nano"])
def test_a_design_with_one_is_checked_with_its_program(board):
    record = built(DESIGN.replace("BOARD", board).replace("usb-b", "usb-b" if board == "uno" else "usb-mini"))
    said = circuit.told(record, {"watering": example()})
    assert [(row["rule"], row["plain"]) for row in said["findings"] if row["severity"] == "fail"] == []
    [program] = said["programs"]
    assert program["signals"] == SIGNALS and program["motors"] == ["pump"]
    bad = example().replace("  // when to start", "  digitalWrite(PUMP_PIN, HIGH); delay(3000); digitalWrite(PUMP_PIN, LOW);", 1)
    assert "waits_with_motor" in [row["rule"] for row in circuit.told(record, {"watering": bad})["findings"]]
    with pytest.raises(ValueError, match="can't pretend to be"):
        weeks.plan(record, "uno")
    assert "can't put a program on" in board_link._wrong({"findings": []}, program, {"watering": example()}, f"arduino_{board}")


@pytest.mark.parametrize("was, now, rule", [
    ('(uno, "D9")', '(uno, "D13")', "motor_pin"), ("rests_off=True", "rests_off=False", "not_held_off"), ('out(5.0, analog=True)', "io(3.3, analog=True)", "too_many_volts"), ('"A0")', '"D2")', "not_analog"),
])
def test_what_an_uno_cannot_take_is_refused(was, now, rule):
    assert was in DESIGN
    assert rule in [row["rule"] for row in circuit.told(built(DESIGN.replace("BOARD", "uno").replace(was, now, 1)), {})["findings"] if row["severity"] == "fail"]


def test_nothing_on_the_small_plug_goes_on_an_uno():
    source = DESIGN.replace("BOARD", "uno").replace("    runs(", '    chain(uno, device(known("air"), called="air"))\n    runs(')
    assert "too_many_volts" in [row["rule"] for row in circuit.told(built(source), {})["findings"] if row["severity"] == "fail"]


# ---------------------------------------------------------------- where it goes


def test_a_folder_keeps_it_in_its_own_language(conn, tmp_path, monkeypatch):
    project = db.create_project(conn, "Plant", folder=True)
    db.create_part(conn, project, "watering", WEEK, kind=db.CODE_KIND)
    db.create_part(conn, project, "thirsty", "import wiring\n", kind=db.CODE_KIND)
    monkeypatch.setattr(circuit, "of_project", lambda conn, project: [{"part": "plant", "programs": [{"code": "watering", "device": "uno", "signals": SIGNALS}, {"code": "thirsty", "device": "pico", "signals": {"soil": "board.GP26"}}]}])
    out = folder.checkout(conn, project, tmp_path / "out")
    assert sorted(path.name for path in (out / "code").iterdir()) == ["thirsty.py", "watering.ino", "wiring.h", "wiring.py"]
    (out / "parts").mkdir(exist_ok=True)
    (out / "parts/cube.py").write_text("from nurb import *\n\n\n@part\ndef cube(size=10.0):\n    return Box(size, size, size)\n")
    back, _ = folder.import_folder(conn, out)
    assert {row["name"]: row["source"] for row in db.programs_of(conn, back)} == {"watering": WEEK, "thirsty": "import wiring\n"}
    assert not [row for row in db.project_files_of(conn, back) if row["path"].startswith("code/")]


def test_its_files_say_how_it_gets_on_without_nurb():
    files = []
    boards = [{"device": name, "runs": UNO, "code": "watering", "files": {"watering.ino": WEEK, "wiring.h": board_arduino.wiring_h(SIGNALS)}, "drivers": []} for name in ("uno", "other")]
    add = lambda called, end, kind, label, note, data, **about: files.append((f"{called}.{end}", label, note))  # noqa: E731
    project_files._code(type("Design", (), {"boards": boards[:1]}), add, None)
    assert [name for name, *_ in files] == ["watering.ino", "wiring.h"] and all("Arduino IDE" in note and "CIRCUITPY" not in note for *_, note in files)
    files.clear()
    project_files._code(type("Design", (), {"boards": boards}), add, None)
    assert [name for name, *_ in files] == ["watering.ino", "wiring_uno.h", "watering.ino", "wiring_other.h"] and "call wiring_uno.h there wiring.h" in files[0][2]


def test_it_is_not_published_yet(monkeypatch):
    monkeypatch.setattr(project_files, "read", lambda *a: type("Design", (), {"values": {}}))
    monkeypatch.setattr(db, "parts_of", lambda *a: [{"id": 1}])
    monkeypatch.setattr(share, "bundle", lambda *a: {"programs": [{"name": "watering", "source": WEEK}]})
    with pytest.raises(packing.Refused, match="program for an Arduino yet"):
        packing.gather(None, {"project_id": 1, "id": 1}, {"glb": b""})


# ---------------------------------------------------------------- the guide


def test_the_guide_says_first_what_it_cannot_do(monkeypatch):
    text = guide.topic_text("electronics-arduino")
    assert text.index("What an Uno and a Nano can't do") < text.index("The program") and len(text) < 9000
    assert "electronics-arduino" in guide.topic_text("electronics-start") and 'known("uno")' in guide.topic_text("electronics-parts/arduino uno")
    from nurb import going_online

    monkeypatch.setattr(going_online, "OPEN", False)
    assert "nurb can't put that online yet" in guide.topic_text("electronics-arduino")
    monkeypatch.setattr(going_online, "OPEN", True)
    assert "A Pico W does." in (text := guide.topic_text("electronics-arduino")) and "online yet" not in text


def test_the_guides_program_is_one_arduinos_tools_build(tmp_path):
    from test_board_arduino import KIT

    if not KIT:
        pytest.skip("NURB_ARDUINO isn't set")
    import hashlib

    from nurb import board_tools
    if KIT != "fetch":
        data = pathlib.Path(KIT).read_bytes()
        board_tools.KITS["avr-gcc"]["for"][None] = (pathlib.Path(KIT).resolve().as_uri(), len(data), hashlib.sha256(data).hexdigest())
    try:
        made = board_arduino.build(UNO, "watering", example(), SIGNALS, tmp_path, True)
    finally:
        board_tools.KITS["avr-gcc"]["for"].pop(None, None)
    assert 1000 < len(made.image) < 8000 and made.memory < 400


def test_nothing_here_runs_a_program():
    tree = ast.parse(pathlib.Path(sketches.__file__).read_text("utf-8"))
    assert not {getattr(node.func, "id", None) for node in ast.walk(tree) if isinstance(node, ast.Call)} & {"exec", "eval", "compile"} and "subprocess" not in ast.dump(tree)
