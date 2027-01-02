"""CircuitPython onto a pretend ESP32, whose memory a pretend `espflash` reads and writes."""

import hashlib
import pathlib
import random
import time
import types

import pytest
from pretend_board import Board, fill
from test_board_link import library  # noqa: F401
from test_board_which import CHIP, ESP, THING, Bench, show, until

from nurb import board_esp, board_link, board_tools
from nurb.board_book import BOARDS
from nurb.board_finding import Port, Trouble

ESP32, C3 = "doit_esp32_devkit_v1", "makergo_esp32c3_supermini"
OPEN = "\nSecurity Information:\n=====================\nFlags: 0x00000000 (0)\nSecure Boot: Disabled\nFlash Encryption: Disabled\n"


def image(chip, said=b"\x11", size=1 << 20):
    data = bytearray(b"\xff" * size)
    data[board_esp.START.get(chip, 0)] = 0xE9
    data[0x8000:0x8002] = b"\xaa\x50"
    data[0x10000:] = said * (size - 0x10000)
    return bytes(data)


class Tool:
    """`board_tools.run` for one board. `stops` is the time it runs at which the cable comes out, with half of the work done."""

    def __init__(self, kind=ESP32, holds=None, memory=4, says=None, chip=None, buttons=0, fastest=10**7, stops=None):
        self.chip, self.memory, self.buttons, self.fastest, self.stops = chip or BOARDS[kind]["chip"], memory, buttons, fastest, stops
        self.says = says if says is not None else "Security features: None\n" if self.chip == "esp32" else OPEN
        self.flash = bytearray((holds if holds is not None else image(self.chip, b"\x22")).ljust(memory << 20, b"\xff"))
        self.ran, self.wrote, self.pulled = [], 0, False

    def __call__(self, name, words, folder, seconds):
        command, *rest = words
        given = dict(zip(rest, rest[1:]))
        assert name == "espflash" and given["--port"] == "/dev/a" and "--non-interactive" in rest and "--no-stub" not in rest
        last = rest[rest.index("--after") + 2:]
        self.ran.append(command)
        if len(self.ran) == self.stops:
            self.pulled = True
            if command == "write-bin":
                self._write(int(last[0], 16), pathlib.Path(last[1]).read_bytes(), half=True)
            return False, "Error: Broken pipe"
        if self.buttons or int(given["--baud"]) > self.fastest:
            self.buttons -= bool(self.buttons)
            return False, "Error while connecting to device"
        if command == "board-info":
            return True, f"Chip type:         {self.chip} (revision v3.1)\nCrystal frequency: 40 MHz\nFlash size:        {self.memory}MB\nMAC address:       aa:bb\n{self.says}"
        if command == "read-flash":
            at, size = int(last[0]), int(last[1])
            pathlib.Path(last[2]).write_bytes(self.flash[at:at + size])
        elif command == "write-bin":
            self._write(int(last[0], 16), pathlib.Path(last[1]).read_bytes())
        else:
            return True, f"0x{hashlib.md5(self.flash[int(last[0]):int(last[0]) + int(last[1])]).hexdigest()}\n"
        return True, ""

    def _write(self, at, data, half=False):
        self.wrote += 1
        self.flash[at:at + len(data)] = b"\xff" * len(data)
        data = data[: len(data) // 2 if half is True else len(data)]
        self.flash[at:at + len(data)] = data


@pytest.fixture(autouse=True)
def new(monkeypatch):
    """Today's CircuitPython for both, and nothing from the internet."""
    monkeypatch.setattr(board_tools, "fetch", lambda it, folder, what: image("esp32c3" if "esp32c3" in it["url"] else "esp32"))
    # Only for board_esp: `time` is everybody's, and whatever else runs would no longer wait either.
    monkeypatch.setattr(board_esp, "time", types.SimpleNamespace(monotonic=time.monotonic, sleep=lambda s: None))


REALLY = time.sleep


def test_nobody_else_stops_waiting():
    assert time.sleep is REALLY and board_esp.time.sleep(5) is None


def go(tool, tmp_path, kind=ESP32, name="kept", **more):
    def port():
        if tool.pulled:
            raise Trouble("gone", "pulled out")
        return "/dev/a"

    return board_esp.install(kind, port, tmp_path / name, tmp_path / "files", run=tool, **more)


def refused(tool, tmp_path, **more):
    was = bytes(tool.flash)
    with pytest.raises(Trouble) as wrong:
        go(tool, tmp_path, **more)
    assert bytes(tool.flash) == was and not tool.wrote, "nothing was written"
    return wrong.value.why


@pytest.mark.parametrize("kind", [ESP32, C3])
def test_all_of_the_memory_is_kept_and_then_it_has_circuitpython(tmp_path, kind):
    tool, done = Tool(kind), []
    was = bytes(tool.flash)
    assert go(tool, tmp_path, kind, say=lambda words, press=None, done_=None, **k: done.append(k.get("done"))) == 1
    assert (tmp_path / "kept/program.bin").read_bytes() == was and [p.name for p in (tmp_path / "kept").iterdir()] == ["program.bin"]
    assert tool.flash[: 1 << 20] == image(BOARDS[kind]["chip"]) and tool.flash[1 << 20 :] == was[1 << 20 :]
    assert done == sorted(done) and tool.ran.index("write-bin") > max(n for n, c in enumerate(tool.ran) if c == "read-flash") and tool.ran[-1] == "checksum-md5"


def test_a_new_board_with_nothing_on_it(tmp_path):
    tool = Tool(holds=b"", memory=16)
    assert go(tool, tmp_path) == 0 and not list((tmp_path / "kept").iterdir())


def test_another_board_or_a_locked_one_gets_nothing(tmp_path):
    assert refused(Tool(chip="esp32s3"), tmp_path) == "other_board"
    assert refused(Tool(memory=2), tmp_path) == "other_board"
    for says in ("", OPEN.replace("Secure Boot: Disabled", "Secure Boot: Enabled"), OPEN.replace("Encryption: Disabled", "Encryption: Enabled")):
        assert refused(Tool(C3, says=says), tmp_path, kind=C3) == "locked_chip"


def test_a_plain_esp32_that_is_locked_shows_in_its_memory(tmp_path):
    whole = image("esp32")
    scrambled = random.Random(4).randbytes(1 << 20)
    digest = scrambled[:192] + whole[192:]  # what the first way of signing leaves at the start
    signed = whole[:0x7000] + b"\xe7\x02\0\0" + whole[0x7004:]  # and the second behind the first program
    for n, holds in enumerate((scrambled, digest, signed)):
        assert refused(Tool(holds=holds), tmp_path, name=f"k{n}") == "locked_chip"


def test_a_line_that_is_too_fast_and_a_board_that_wants_its_buttons(tmp_path):
    assert go(Tool(fastest=115200), tmp_path) == 1
    said = []
    assert go(Tool(buttons=5), tmp_path, name="b", say=lambda words, press=None, done=None: said.append(press)) == 1
    assert any(p and "BOOT" in p for p in said)
    assert refused(Tool(buttons=999), tmp_path, name="c", seconds=0) == "no_loader"


def test_a_cable_pulled_at_any_moment_can_be_done_again(tmp_path):
    for stops in range(1, 99):
        tool = Tool(stops=stops)
        was = bytes(tool.flash)
        try:
            go(tool, tmp_path, name=f"a{stops}")
            break
        except Trouble as wrong:
            assert wrong.why == "gone"
        assert tool.wrote or bytes(tool.flash) == was
        kept = tmp_path / f"a{stops}" / "program.bin"
        assert not kept.exists() or kept.read_bytes() == was, "a whole copy or none"
        assert not tool.wrote or kept.exists()
        tool.stops, tool.pulled = None, False
        go(tool, tmp_path, name=f"b{stops}")
        assert tool.flash[: 1 << 20] == image("esp32"), stops
    assert 7 < stops < 20


# ---------------------------------------------------------------- with the desk


@pytest.fixture
def desk(library, tmp_path, monkeypatch):  # noqa: F811
    library[3]["devices"][0].update(name="ESP32", runs=ESP32)
    monkeypatch.setattr(board_link, "_circuit", lambda conn, project, device=None: (None, None))
    bench = Bench(tmp_path)
    tool = Tool()
    monkeypatch.setattr(board_tools, "run", tool)
    monkeypatch.setattr(board_esp.install, "__defaults__", (*board_esp.install.__defaults__[:-1], tool))
    old, bench.board.deaf = bench.board, True

    def wire(port):
        # It answers to CircuitPython's keys once it has it.
        if tool.wrote and bench.board is old:
            bench.board = Board(fill(tmp_path / "after", board=ESP32, code='print("Hello World!")'), board=ESP32, serial=True)
        return bench.wire(port)

    it = board_link.Desk(library[2], look=lambda: [], wire=wire, ports=lambda: [] if tool.pulled else list(bench.ports))
    it.bench, it.project, it.conn, it.tool = bench, library[1], library[0], tool
    yield it
    it.close()


@pytest.fixture
def quick(monkeypatch):
    from nurb import board_copy

    real = board_copy._until
    monkeypatch.setattr(board_copy, "_until", lambda w, words, s: real(w, words, min(s, 0.03) if w.board.deaf else s))


def test_from_an_unknown_program_to_running_code_in_one_press(desk, quick):
    show(desk)
    now = until(desk, lambda now: now["state"] == "needs_python")
    assert "keeps a copy" in now["says"] and "loses" not in now
    with pytest.raises(Trouble) as wrong:
        desk.load(desk.project, "agent")
    assert wrong.value.why == "press" and not desk.tool.ran
    done = desk.load(desk.project, "person")
    assert done["stopped"] is None and pathlib.Path(done["copy"], "program.bin").stat().st_size == 4 << 20
    assert until(desk, lambda now: now["state"] == "running")["values"] == {"soil": "1.42", "state": "happy"}
    assert all(device == ESP.device for device, _ in desk.bench.opened)


def test_a_new_board_gets_it_before_the_first_check_of_a_wire(desk, quick):
    show(desk)
    until(desk, lambda now: now["state"] == "needs_python")
    desk.update(desk.project)
    now = until(desk, lambda now: now["state"] == "ready")
    assert now["version"] == "11.0.1" and "theirs" not in now and desk.wire is not None


def test_a_cable_pulled_during_the_update_ends_the_yes(desk, quick):
    show(desk)
    until(desk, lambda now: now["state"] == "needs_python")
    desk.tool.stops = 7
    with pytest.raises(Trouble) as wrong:
        desk.load(desk.project, "person")
    assert wrong.value.why == "gone" and desk.met is None and desk.which.mine is None and desk.wire is None
    opened, ran = len(desk.bench.opened), len(desk.tool.ran)
    desk.tool.pulled = False
    until(desk, lambda now: now["state"] == "which")
    assert (len(desk.bench.opened), len(desk.tool.ran)) == (opened, ran), "nothing is touched before the next yes"


def test_a_board_that_is_its_own_usb_chip_may_come_back_under_another_name(desk):
    own = Port("/dev/a", (0x303A, 0x1001), "AABB")
    desk.which.look([own, THING])
    desk.which.look([THING])
    desk.which.look([own, THING])
    desk.which.yes(1)
    moved = Port("/dev/z", own.usb, own.serial)
    desk.ports = lambda: [moved, THING]
    assert desk._port() == moved and desk.which.mine == moved
    desk.ports = lambda: [Port("/dev/z", CHIP, "")]
    with pytest.raises(Trouble):
        desk._port(0)
