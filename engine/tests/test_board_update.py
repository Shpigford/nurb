"""Updating a board, against a pretend one whose loader behaves as its source says (ghostfat.c, main.c)."""

import hashlib
import io
import shutil
import struct
import urllib.error

import pytest
from pretend_board import UID, Board, fill

from nurb import board_update
from nurb.board_finding import Found, Port, Trouble

CLUE = "clue_nrf52840_express"


def uf2(blocks, family):
    head = lambda n: struct.pack("<8I", 0x0A324655, 0x9E5D5157, 0x2000, 0x26000 + n * 256, 256, n, blocks, family)  # noqa: E731
    return b"".join(head(n) + bytes(476) + struct.pack("<I", 0x0AB16F30) for n in range(blocks))


PYTHON, LOADER, SKETCH = uf2(40, 0xADA52840), uf2(8, 0xD663823C), uf2(5, 0xADA52840)


class Desk:
    """A board that changes between its program and its loader. `lose` copies are cut off in the middle."""

    def __init__(self, tmp_path, version="8.2.10", loader="0.9.2", lose=0, knocks=True, dog=None, sketch=False, wakes=True):
        self.root, self.loader, self.lose, self.knocks, self.wakes = tmp_path, loader, lose, knocks, wakes
        self.program = SKETCH if sketch else uf2(30, 0xADA52840)
        self.drive = None if sketch else fill(tmp_path / "CIRCUITPY", version=version, code="print('from 2023')")
        self.boot = tmp_path / "CLUEBOOT"
        self.mode, self.version, self.said, self.presses = "other" if sketch else "python", version, [], []
        self.pressed = 0
        self.board = Board(self.drive, dog=dog) if self.drive else None

    def look(self):
        if self.board:
            self.board.look()
        if self.mode == "loader":
            self._take()
        if self.mode == "dead":
            return None
        if self.mode == "loader":
            version = tuple(map(int, self.loader.split(".")))
            return Found("loader", Port("L", (0x239A, 0x0071), "OTHER"), CLUE, str(self.boot), False, version)
        if self.mode == "other":
            return Found("other", Port("A", (0x239A, 0x8071), UID), CLUE)
        return Found("python", Port("P", (0x239A, 0x8072), UID), CLUE, str(self.drive), False, tuple(map(int, self.version.split("."))))

    def enter(self, device=None):
        if device and not self.knocks:
            return
        self.mode = "loader"
        shutil.rmtree(self.boot, ignore_errors=True)
        self.boot.mkdir()
        (self.boot / "CURRENT.UF2").write_bytes(self.program)

    def _take(self):
        """What the loader does with a file that was copied to it."""
        new = self.boot / "nurb.uf2"
        if not new.exists():
            return
        data = new.read_bytes()
        new.unlink()
        if self.lose:
            self.lose -= 1  # not every block came: it goes on waiting
            return
        old = tuple(map(int, self.loader.split(".")))
        if data == LOADER:
            assert old >= (0, 4, 0)
            self.loader, self.mode = "0.11.0", "other" if self.wakes else "dead"
        else:
            assert data == PYTHON and old >= (0, 6, 1), "an old loader loses such a big file"
            self.program, self.mode, self.version = data, "python", "11.0.1"
            self.drive = fill(self.root / "CIRCUITPY", version="11.0.1")
            self.board = Board(self.drive)

    def say(self, words, press=None, done=None):
        self.said.append(words)
        if press:
            self.presses.append(press)
            self.enter()

    def update(self, **more):
        return board_update.update(CLUE, self.look, lambda port: self.board.wire(), self.root / "kept", self.root / "files", self.say, **{"seconds": 2, "patience": 2, **more})


@pytest.fixture(autouse=True)
def pretend_files(monkeypatch):
    monkeypatch.setattr(board_update, "SETTLES", 0.5)
    known = board_update.BOARDS[CLUE]
    monkeypatch.setitem(known, "python", {**known["python"], "size": len(PYTHON), "sha256": hashlib.sha256(PYTHON).hexdigest(), "url": "http://x/python"})
    monkeypatch.setitem(known, "loader_file", {**known["loader_file"], "size": len(LOADER), "sha256": hashlib.sha256(LOADER).hexdigest(), "url": "http://x/loader"})
    monkeypatch.setattr(board_update.urllib.request, "urlopen", lambda request, timeout: io.BytesIO({"python": PYTHON, "loader": LOADER}[request.full_url.rpartition("/")[2]]))


def desk(monkeypatch, tmp_path, **how):
    it = Desk(tmp_path, **how)
    monkeypatch.setattr(board_update, "knock", it.enter)
    return it


def test_a_board_from_2023_is_updated_and_all_of_it_kept(tmp_path, monkeypatch):
    it = desk(monkeypatch, tmp_path)
    found, kept = it.update()
    assert found.version == (11, 0, 1) and not it.presses
    assert kept == 2 and (tmp_path / "kept/code.py").read_text() == "print('from 2023')"
    assert (tmp_path / "kept/program.uf2").read_bytes() == uf2(30, 0xADA52840)


@pytest.mark.parametrize("wakes", [True, False])
def test_an_old_loader_goes_first(tmp_path, monkeypatch, wakes):
    it = desk(monkeypatch, tmp_path, loader="0.4.1", wakes=wakes)
    assert it.update()[0].version == (11, 0, 1) and it.loader == "0.11.0"
    assert it.presses == ([] if wakes else ["Press the small button on the back of the CLUE twice, quickly."])


def test_the_first_loaders_cant_be_updated_and_nothing_is_changed(tmp_path, monkeypatch):
    it = desk(monkeypatch, tmp_path, loader="0.3.2")
    with pytest.raises(Trouble) as wrong:
        it.update()
    assert wrong.value.why == "old_loader" and "https://" in wrong.value.plain
    assert it.mode == "loader" and (it.drive / "code.py").read_text() == "print('from 2023')"


def test_a_copy_that_was_cut_off_is_done_again(tmp_path, monkeypatch):
    assert desk(monkeypatch, tmp_path, lose=2).update(seconds=1)[0].version == (11, 0, 1)
    (tmp_path / "never").mkdir()
    with pytest.raises(Trouble) as wrong:
        desk(monkeypatch, tmp_path / "never", lose=99).update(seconds=0.3)
    assert wrong.value.why == "not_updated"


def test_a_board_that_doesnt_go_by_itself_needs_one_press(tmp_path, monkeypatch):
    real = board_update._loader
    monkeypatch.setattr(board_update, "_loader", lambda now, wait, *more: real(now, lambda ok, s, twice=False: wait(ok, min(s, 0.5), twice), *more))
    it = desk(monkeypatch, tmp_path, knocks=False)
    assert it.update()[0].version == (11, 0, 1)
    assert it.presses == ["Press the small button on the back of the CLUE twice, quickly."]


def test_a_program_from_arduino_is_kept_too(tmp_path, monkeypatch):
    it = desk(monkeypatch, tmp_path, sketch=True)
    assert it.update()[1] == 1 and (tmp_path / "kept/program.uf2").read_bytes() == SKETCH


def test_a_drive_that_shows_up_late_is_waited_for_and_one_that_never_does_stops_it(tmp_path, monkeypatch):
    import dataclasses

    it = desk(monkeypatch, tmp_path)
    real, looks = it.look, {"n": 0}

    def late():
        looks["n"] += 1
        found = real()
        return dataclasses.replace(found, drive=None) if looks["n"] < 4 and found.mode == "python" else found

    it.look = late
    assert it.update()[1] == 2 and (tmp_path / "kept/code.py").exists()
    (tmp_path / "never").mkdir()
    it = desk(monkeypatch, tmp_path / "never")
    never = it.look
    it.look = lambda: dataclasses.replace(never(), drive=None)
    monkeypatch.setattr(board_update.time, "monotonic", (lambda real: lambda: real() * 20)(board_update.time.monotonic))
    with pytest.raises(Trouble) as wrong:
        it.update()
    assert wrong.value.why == "no_drive" and it.mode == "python"


def test_only_the_makers_own_file_is_taken(tmp_path, monkeypatch):
    it = board_update.BOARDS[CLUE]["python"]
    assert board_update.fetch(it, tmp_path) == PYTHON
    monkeypatch.setattr(board_update.urllib.request, "urlopen", lambda *a, **k: pytest.fail("fetched twice"))
    assert board_update.fetch(it, tmp_path) == PYTHON
    next(tmp_path.glob("*.uf2")).write_bytes(b"broken")
    monkeypatch.setattr(board_update.urllib.request, "urlopen", lambda *a, **k: io.BytesIO(LOADER))
    with pytest.raises(Trouble, match="isn't the file nurb knows"):
        board_update.fetch(it, tmp_path)

    def nothing(*a, **k):
        raise urllib.error.URLError("no net")

    monkeypatch.setattr(board_update.urllib.request, "urlopen", nothing)
    desk_ = desk(monkeypatch, tmp_path)
    with pytest.raises(Trouble) as wrong:
        desk_.update()
    assert wrong.value.why == "offline" and desk_.mode == "python", "asked for before anything is touched"


def test_a_board_nurb_has_no_file_for():
    with pytest.raises(Trouble) as wrong:
        board_update.update("a_board_nobody_knows", None, None, None, None)
    assert wrong.value.why == "unknown_board"


PICO = "raspberry_pi_pico"


class PicoDesk:
    """A Pico, as its boot program's source says: a drive and no line, no copy of what was on it, and it takes a program of its own kind."""

    def __init__(self, tmp_path, monkeypatch, mode, version="9.2.1", knocks=True, kind=PICO):
        self.root, self.mode, self.version, self.knocks, self.kind = tmp_path, mode, version, knocks, kind
        self.first = kind.removesuffix("_w")  # in its loader a Pico with a radio looks like one without
        self.drive = fill(tmp_path / "CIRCUITPY", version=version, board=kind, code="print('mine')") if mode == "python" else None
        self.boot, self.presses, self.said = tmp_path / "RPI-RP2", [], []
        self.board = Board(self.drive, board=kind) if self.drive else None
        if mode == "loader":
            self.enter()
        monkeypatch.setattr(board_update, "knock", lambda device: self.enter() if self.knocks else None)
        for which in (PICO, "raspberry_pi_pico_w", "raspberry_pi_pico2", "raspberry_pi_pico2_w"):
            known = board_update.BOARDS[which]
            monkeypatch.setitem(known, "python", {**known["python"], "size": len(PYTHON), "sha256": hashlib.sha256(PYTHON).hexdigest(), "url": "http://x/python"})

    def enter(self):
        self.mode = "loader"
        self.boot.mkdir(exist_ok=True)
        (self.boot / "INFO_UF2.TXT").write_text("UF2 Bootloader v3.0")

    def look(self):
        if self.mode == "loader" and (new := self.boot / "nurb.uf2").exists():
            assert new.read_bytes() == PYTHON
            new.unlink()
            self.mode, self.version = "python", "11.0.1"
            self.drive = fill(self.root / "CIRCUITPY", version="11.0.1", board=self.first)
        if self.mode == "loader":
            return Found("loader", Port("", board_update.BOARDS[self.first]["loader"][0], ""), self.first, str(self.boot), False, (3, 0, 0))
        if self.mode == "other":
            return Found("other", Port("A", board_update.BOARDS[self.first]["sketch"][0], UID), self.first)
        return Found("python", Port("P", board_update.BOARDS[self.kind]["runs"][0], UID), self.kind, str(self.drive), False, tuple(map(int, self.version.split("."))))

    def say(self, words, press=None, done=None):
        self.said.append(done)
        if press:
            self.presses.append(press)
            self.enter()

    def update(self):
        return board_update.update(self.kind, self.look, lambda port: self.board.wire(), self.root / "kept", self.root / "files", self.say, seconds=2, patience=2)


@pytest.mark.parametrize("kind", [PICO, "raspberry_pi_pico2"])
def test_a_new_pico_needs_nothing_but_the_cable(tmp_path, monkeypatch, kind):
    it = PicoDesk(tmp_path, monkeypatch, "loader", kind=kind)
    found, kept = it.update()
    assert found.version == (11, 0, 1) and kept == 0 and it.presses == []


def test_an_old_pico_keeps_its_files_and_goes_by_itself(tmp_path, monkeypatch):
    it = PicoDesk(tmp_path, monkeypatch, "python", kind="raspberry_pi_pico_w")
    assert it.update()[1] == 1 and it.presses == []
    assert (tmp_path / "kept/code.py").read_text() == "print('mine')" and not (tmp_path / "kept/program.uf2").exists()


def test_a_pico_with_another_program_needs_its_white_button_when_it_doesnt_go_by_itself(tmp_path, monkeypatch):
    real = board_update._loader
    monkeypatch.setattr(board_update, "_loader", lambda now, wait, *more: real(now, lambda ok, s, twice=False: wait(ok, min(s, 0.5), twice), *more))
    it = PicoDesk(tmp_path, monkeypatch, "other", knocks=False)
    assert it.update()[0].version == (11, 0, 1)
    assert it.presses == ["Unplug the Pico. Hold the white button on it down, plug it in again, then let go."]


def test_a_board_that_takes_the_others_place_during_the_download_is_left_alone(tmp_path, monkeypatch):
    it = PicoDesk(tmp_path, monkeypatch, "python")
    real = board_update.fetch

    def slow(*a):
        it.enter()  # somebody plugs in another one that waits in its loader
        return real(*a)

    monkeypatch.setattr(board_update, "fetch", slow)
    with pytest.raises(Trouble) as wrong:
        it.update()
    assert wrong.value.why == "swapped" and not (it.boot / "nurb.uf2").exists()
