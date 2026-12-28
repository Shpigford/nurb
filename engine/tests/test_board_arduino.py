"""Programs for the Uno and Nano. What needs the real kit runs with NURB_ARDUINO: "fetch" for Arduino's own (about 50 MB), or the path of a packed kit."""

import hashlib
import io
import os
import pathlib
import subprocess
import sys
import tarfile

import pytest

from nurb import board_arduino, board_book, board_tools, sandbox
from nurb.board_arduino import BOARDS, Mistake
from nurb.board_finding import Trouble

WEEK = (pathlib.Path(__file__).parent / "arduino/week.ino").read_text("utf-8")
SIGNALS = {"pump": "board.D9", "soil": "board.A0"}
SAME = (  # the image of tests/arduino/week.ino for the Uno and the Nano
    "3414451ff526a58ec06ffc7688156b99aacdaadbad4ee892e8d33d282c096e34",
    "3414451ff526a58ec06ffc7688156b99aacdaadbad4ee892e8d33d282c096e34",
)
KIT = os.environ.get("NURB_ARDUINO")


def packed(files, mode="w:bz2"):
    out = io.BytesIO()
    with tarfile.open(fileobj=out, mode=mode) as tar:
        for name, it in files.items():
            info = tarfile.TarInfo(name)
            if isinstance(it, tuple):
                info.type, info.linkname = it
            else:
                info.size, info.mode = len(it), 0o755
            tar.addfile(info, None if isinstance(it, tuple) else io.BytesIO(it))
    return out.getvalue()


def pretend(monkeypatch, tmp_path, data, takes=None):
    """The kit is this packed file, and nothing has been held against it yet."""
    file = tmp_path / "kit.tar.bz2"
    file.write_bytes(data)
    its = (file.as_uri(), len(data), hashlib.sha256(data).hexdigest())
    monkeypatch.setitem(board_tools.KITS, "avr-gcc", {**board_tools.KITS["avr-gcc"], "for": {None: its}, **({"takes": takes} if takes else {})})
    monkeypatch.setattr(board_tools, "_whole", {})


@pytest.fixture(scope="session")
def fetched(tmp_path_factory):
    if not KIT:
        pytest.skip("NURB_ARDUINO isn't set")
    return tmp_path_factory.mktemp("arduino files")


@pytest.fixture
def folder(fetched, monkeypatch):
    if KIT != "fetch":
        data = pathlib.Path(KIT).read_bytes()
        monkeypatch.setitem(board_tools.KITS, "avr-gcc", {**board_tools.KITS["avr-gcc"], "for": {None: (pathlib.Path(KIT).resolve().as_uri(), len(data), hashlib.sha256(data).hexdigest())}})
    return fetched


def build(folder, source=WEEK, board="arduino_uno", signals=SIGNALS, ours=True):
    return board_arduino.build(board, "watering", source, signals, folder, ours)


# ---------------------------------------------------------------- the boards


def test_the_boards_say_what_their_pins_can_do():
    for kind, known in BOARDS.items():
        its = {pins[0] for pins in known["pins"].values()}
        assert set(known["motor_ok"]) <= its and not set(known["only_in"]) & set(known["motor_ok"]) and all(board_book.CODE.fullmatch(f"board.{pin}") for pin in known["pins"]), kind
        assert not {"PD0", "PD1", "PB5"} & set(known["motor_ok"]), "the cable's two pins, and the light that blinks before the program starts"
    assert "A6" in BOARDS["arduino_nano"]["pins"] and "A6" not in BOARDS["arduino_uno"]["pins"]


def test_nobody_is_offered_them_yet():
    assert not board_arduino.OPEN and not set(BOARDS) & set(board_book.BOARDS)


def test_the_wires_become_names_that_mean_nothing_else():
    said = board_arduino.wiring_h({"pump": "board.D9", "high": "board.A0"})
    assert "const uint8_t PUMP_PIN = 9;\n" in said and "const uint8_t HIGH_PIN = A0;\n" in said, "Arduino has a HIGH of its own"
    for signals in ({"pump": "board.D14"}, {"pump": "board.D9; evil()"}, {"a b": "board.D9"}, {"pump\n": "board.D9"}):
        with pytest.raises(ValueError):
            board_arduino.wiring_h(signals)


# ---------------------------------------------------------------- what nurb fetches


def test_a_kit_is_unpacked_once_and_only_what_nurb_needs(monkeypatch, tmp_path):
    pretend(monkeypatch, tmp_path, packed({"avr/bin/avr-gcc": b"one", "avr/bin/avr-as": b"two", "avr/avr/bin/as": (tarfile.LNKTYPE, "avr/bin/avr-as"), "avr/lib/other.a": b"no", "avr/licenses/gcc/COPYING3": b"text"}))
    kit = board_tools.kit("avr-gcc", tmp_path / "files")
    assert sorted(p.relative_to(kit).as_posix() for p in kit.rglob("*") if p.is_file()) == ["avr/bin/as", "bin/avr-as", "bin/avr-gcc", "licenses/gcc/COPYING3"]
    assert (kit / "avr/bin/as").read_bytes() == b"two" and (sys.platform == "win32" or os.access(kit / "bin/avr-gcc", os.X_OK))
    monkeypatch.setattr(board_tools, "fetch", lambda *a: pytest.fail("it is all there"))
    assert board_tools.kit("avr-gcc", tmp_path / "files") == kit


def test_a_program_somebody_changed_never_runs(monkeypatch, tmp_path):
    pretend(monkeypatch, tmp_path, packed({"avr/bin/avr-gcc": b"right"}))
    kit = board_tools.kit("avr-gcc", tmp_path / "files")
    (kit / "bin/avr-gcc").write_bytes(b"wrong")
    assert (board_tools.kit("avr-gcc", tmp_path / "files") / "bin/avr-gcc").read_bytes() == b"right"


def test_a_file_nurb_doesnt_know_is_never_unpacked(monkeypatch, tmp_path):
    pretend(monkeypatch, tmp_path, packed({"avr/bin/avr-gcc": b"right"}))
    (tmp_path / "kit.tar.bz2").write_bytes(packed({"avr/bin/avr-gcc": b"another"}))
    with pytest.raises(Trouble, match="isn't the file nurb knows"):
        board_tools.kit("avr-gcc", tmp_path / "files")
    assert not list((tmp_path / "files").rglob("*gcc*")) if (tmp_path / "files").exists() else True


def test_nothing_lands_outside_the_kits_folder(monkeypatch, tmp_path):
    import re

    pretend(monkeypatch, tmp_path, packed({"avr/../../out": b"x", "avr//out": b"x", "avr/a/../../../out": b"x", "avr/bin/fine": b"x"}), re.compile(".*"))
    kit = board_tools.kit("avr-gcc", tmp_path / "files")
    assert [p.relative_to(tmp_path / "files").as_posix() for p in (tmp_path / "files").rglob("*") if p.is_file() and kit in p.parents] == [f"{kit.name}/bin/fine"]
    assert not list(tmp_path.rglob("out"))


def test_a_mac_with_an_apple_chip_has_no_kit_yet(monkeypatch, tmp_path):
    monkeypatch.setattr(board_tools, "_here", lambda: ("darwin", "arm64"))
    with pytest.raises(Trouble, match="can't write programs for this board on this computer yet"):
        board_tools.kit("avr-gcc", tmp_path)


# ---------------------------------------------------------------- what a program may do


def test_somebody_elses_program_is_built_only_inside_walls(monkeypatch, tmp_path):
    monkeypatch.setattr(board_tools, "kit", lambda *a: pytest.fail("nothing is fetched for it"))
    monkeypatch.setattr(board_arduino, "walled", lambda: False)
    with pytest.raises(PermissionError):
        build(tmp_path, ours=False)


def test_the_walls_go_with_the_ones_around_a_part(monkeypatch):
    assert board_arduino.walled() == (sys.platform == "darwin")
    monkeypatch.setattr(sandbox, "walled", lambda: False)
    assert not board_arduino.walled()
    # Walls around a part alone aren't enough: this has to start programs, inside walls of its own.
    monkeypatch.setattr(sandbox, "walled", lambda: True)
    monkeypatch.setattr(sys, "platform", "linux")
    assert not board_arduino.walled()


def test_mistakes_come_with_their_line_and_without_a_path():
    said = "/Users/ann/x/watering.cpp: In function 'void loop()':\nwatering.ino:7:3: error: 'pmup' was not declared in this scope\nwatering.ino:9:10: fatal error: /Users/ann/secret/other.h: No such file or directory\n/Users/ann/y.c:3:1: error: not theirs\n"
    assert board_arduino._mistakes(said, "watering") == [(7, "'pmup' was not declared in this scope"), (9, "other.h: No such file or directory")]
    assert board_arduino._mistakes("x.o: In function `loop':\n(.text+0x2): undefined reference to `splash()'\n", "watering") == [(None, "nothing here is called splash()")]
    assert board_arduino._mistakes("Segmentation fault in /Users/ann", "watering") == [(None, "it can't be built, and nothing says which line is wrong")]


def test_an_image_is_read_exactly():
    assert board_arduino._image(":02000000AABB99\n:010004000CEF\n:00000001FF\n") == b"\xaa\xbb\xff\xff\x0c"
    for wrong in (":02000000AABB98\n", ":0200\n", "02000000AABB99\n"):
        with pytest.raises(ValueError):
            board_arduino._image(wrong)


# ---------------------------------------------------------------- with the real kit


def test_the_same_bytes_as_arduinos_own_tools(folder):
    """What arduino-cli 1.6.1 makes of the same program, measured once on GitHub's Linux, Windows and Macs."""
    uno, nano = build(folder), build(folder, board="arduino_nano")
    assert (hashlib.sha256(uno.image).hexdigest(), hashlib.sha256(nano.image).hexdigest()) == SAME
    assert uno.room == 32256 and nano.room == 30720 and 100 < uno.memory < 400


def test_it_uses_what_arduino_brings_along(folder):
    source = "#include <Wire.h>\n#include <SPI.h>\n#include <EEPROM.h>\n#include <SoftwareSerial.h>\nSoftwareSerial other(2, 3);\nvoid setup() { Wire.begin(); SPI.begin(); other.begin(9600); EEPROM.update(0, 1); }\nvoid loop() { other.println(sin(millis()), 3); }\n"
    assert 3000 < len(build(folder, source).image) < 12000


@pytest.mark.parametrize("source, line, says", [
    ("void setup() {}\nvoid loop() { pmup(); }\n", 2, "pmup"),
    ("#include <Adafruit_SSD1306.h>\nvoid setup() {}\nvoid loop() {}\n", 1, "Adafruit_SSD1306.h: No such file"),
    ("void setup() {}\n", None, "loop"),
    ("char big[3000];\nvoid setup() { Serial.begin(9600); }\nvoid loop() { big[millis() % 3000]++; Serial.println(big); }\n", None, "3... bytes in memory, and an Arduino Uno has 2048"),
    ("#include <avr/pgmspace.h>\nconst char big[32000] PROGMEM = {1};\nvoid setup() { Serial.begin(9600); }\nvoid loop() { Serial.println(pgm_read_byte(&big[millis() % 32000])); }\n", None, "has room for 32256|too big"),
])
def test_what_is_wrong_is_said_with_its_line(folder, source, line, says):
    with pytest.raises(Mistake, match=says) as said:
        build(folder, source)
    assert said.value.says[0][0] == line and str(folder) not in str(said.value)


@pytest.mark.skipif(sys.platform != "darwin", reason="only a Mac has these walls yet")
def test_a_program_cant_read_the_persons_files(folder, tmp_path, monkeypatch):
    secret, rest = tmp_path / "secret.h", "\nvoid setup() {}\nvoid loop() {}\n"
    secret.write_text("// hunter2\n")
    ways = [f'#include "{secret}"', f'asm(".incbin \\"{secret}\\"");', f'asm(".include \\"{secret}\\"");']
    for how in ways:
        with pytest.raises(Mistake) as said:
            build(folder, how + rest, ours=False)
        assert "hunter2" not in str(said.value) and str(tmp_path) not in str(said.value)
    # It is the walls that stop it, and nothing else that is wrong with these programs.
    monkeypatch.setattr(board_arduino, "walled", lambda: False)
    assert build(folder, ways[0] + rest).image and build(folder, ways[1] + rest).image


@pytest.mark.skipif(sys.platform != "darwin", reason="only a Mac has these walls yet")
def test_the_kit_starts_nothing_else_and_writes_nowhere_else(folder, tmp_path):
    kit, core = board_tools.kit("avr-gcc", folder), board_tools.kit("arduino-core", folder)
    work = tmp_path / "kept/work"
    work.mkdir(parents=True)
    walls = ["/usr/bin/sandbox-exec", "-p", board_arduino._walls(kit, core, work)]
    (work / "a.c").write_text("int main(){}\n")
    run = lambda *words: subprocess.run([*walls, *map(str, words)], cwd=work, capture_output=True, env={"TMPDIR": str(work)}).returncode  # noqa: E731
    assert run(kit / "bin/avr-gcc", "-mmcu=atmega328p", "-c", "a.c", "-o", work / "a.o") == 0 and (work / "a.o").exists()
    assert run(kit / "bin/avr-gcc", "-mmcu=atmega328p", "-c", "a.c", "-o", tmp_path / "b.o") and not (tmp_path / "b.o").exists()
    assert run("/bin/ls", "/") and run(kit / "bin/avr-objcopy", "-I", "binary", "-O", "ihex", "/etc/hosts", work / "hosts.hex")
