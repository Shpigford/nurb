"""Putting code on a board, against a pretend one that makes it hard."""

import errno
import os
import pathlib
import shutil
import subprocess
import sys
import time
import types

import pytest
from pretend_board import Board, Line, again, fill, pull

from nurb import board_copy, board_drive
from nurb.board_copy import put, revision
from nurb.board_drive import Drive
from nurb.board_finding import Trouble
from nurb.board_listen import Listener

CODE = {"thirsty.py": b"import watering\n" * 100, "watering.py": b"PULSE = 2\n" * 300, "wiring.py": b"import board\nPUMP = board.P2\n"}
NEXT = {**CODE, "wiring.py": b"import board\nPUMP = board.P1\n"}  # two motors changed places: never to be mixed with the old one
ONE, TWO = f"nurb_{revision(CODE)}", f"nurb_{revision(NEXT)}"
CLUE = "clue_nrf52840_express"


def go(board, tmp_path, files=CODE, entry="thirsty", backup="kept", uid=None, **more):
    return put(board.wire(), Drive(board.folder), files, entry, CLUE, uid or board.uid, tmp_path / backup, again(board), **more)


def on(board):
    return {p.relative_to(board.folder).as_posix(): p.read_bytes() for p in board.folder.rglob("*") if p.is_file() and p.name != "boot_out.txt"}


def has(board, folder, files):
    return {n: (board.folder / folder / n).read_bytes() for n in files} == files


def said(why, board, tmp_path, **more):
    with pytest.raises(Trouble) as caught:
        go(board, tmp_path, **more)
    assert caught.value.why == why, caught.value.plain
    return caught.value.plain


def test_the_first_time_keeps_what_was_there_and_starts_the_new_code(tmp_path):
    board = Board(fill(tmp_path / "d", code="print('mine')", helper="x = 1"))
    ear, events = Listener(), []
    wire, rev, kept = go(board, tmp_path, hear=lambda data: events.extend(ear.feed(data)))
    assert kept == 2 and (tmp_path / "kept/code.py").read_text() == "print('mine')" and (tmp_path / "kept/helper.py").exists()
    assert board.ran == ["print('mine')", ONE] and f"nurb_{rev}" == ONE and has(board, ONE, CODE)
    assert (board.folder / "helper.py").read_text() == "x = 1", "nurb writes into no file of somebody else's"
    while got := wire.read(0.02):
        events += ear.feed(got)
    assert [e["is"] for e in events] == ["started", "running", "values"]


def test_a_clock_gets_the_time_with_the_code_and_nothing_else_does(tmp_path):
    board = Board(fill(tmp_path / "d"))
    go(board, tmp_path)
    assert not (board.folder / board_copy.TIME).exists()
    before = time.time()
    go(board, tmp_path, {**CODE, "clock.py": b"x = 1"}, backup="second")
    told = time.mktime(time.strptime((board.folder / board_copy.TIME).read_text().strip(), "%Y %m %d %H %M %S"))
    assert before - 1 <= told - board_copy.STARTS_IN <= time.time() + 1


READS_IT = """
exec(open({runner!r}).read().split('globals()["try_"')[0])
Module("microcontroller", nvm=bytearray(b"\\xff" * 64))
cable[0x68] = Clock()
import clock as piece
piece.PLACE = {place!r}
sleep({starts})
print(*piece.now(), piece.weekday())
sleep(100000)
print(*piece.now(), piece.weekday())
"""


@pytest.mark.skipif(not hasattr(time, "tzset"), reason="Windows can't change the time zone of one process")
@pytest.mark.parametrize("interpreter", ["python", "circuitpython"])
@pytest.mark.parametrize("zone", ["America/Los_Angeles", "Asia/Kolkata", "Pacific/Auckland", "UTC"])
@pytest.mark.parametrize("moment", [1798416000, 1830297590, 1835395195])  # a midnight, a turn of the year, and the day before a leap day
def test_the_program_reads_the_time_that_nurb_wrote(tmp_path, monkeypatch, zone, moment, interpreter):
    """One pretend clock for both: what the computer's says as nurb writes, and what the board's says once the program runs, and a day later."""
    python = sys.executable if interpreter == "python" else os.environ.get("NURB_CIRCUITPYTHON")
    if not python:
        pytest.skip("NURB_CIRCUITPYTHON doesn't name CircuitPython's interpreter")
    monkeypatch.setenv("TZ", zone)
    time.tzset()
    try:
        board = Board(fill(tmp_path / "d"))
        with monkeypatch.context() as at:
            at.setattr(board_copy, "time", types.SimpleNamespace(**{**vars(time), "time": lambda: moment + 0.4}))
            go(board, tmp_path, {**CODE, "clock.py": b"x = 1"})
        wants = [time.localtime(moment + board_copy.STARTS_IN + later) for later in (0, 100000)]
    finally:
        monkeypatch.undo()
        time.tzset()
    here = pathlib.Path(__file__).parent
    script = tmp_path / "reads.py"
    script.write_text(READS_IT.format(runner=str(here / "parts_on_a_board.py"), place=str(board.folder / board_copy.TIME), starts=0))
    ran = subprocess.run([python, script, here.parent / "src" / "nurb" / "ready" / "clock", "clock", "raspberry_pi_pico"], capture_output=True, text=True, timeout=60)
    read = [tuple(map(int, line.split())) for line in [line for line in ran.stdout.splitlines() if not line.startswith("nurb clock ")]]
    assert read == [(*want[:6], want.tm_wday) for want in wants], ran.stderr


def test_the_next_version_replaces_the_one_before(tmp_path):
    board = Board(fill(tmp_path / "d", helper="x = 1"))
    go(board, tmp_path)
    assert go(board, tmp_path, NEXT, backup="second")[2] == 0 and not (tmp_path / "second").exists()
    assert board.ran == [ONE, TWO] and not (board.folder / ONE).exists() and has(board, TWO, NEXT)
    assert set(on(board)) == {"code.py", "helper.py", *(f"{TWO}/{n}" for n in NEXT)}


def test_what_a_person_changed_in_nurbs_folder_stays(tmp_path):
    board = Board(fill(tmp_path / "d"))
    go(board, tmp_path)
    mine = board.folder / ONE / "watering.py"
    mine.write_text("PULSE = 3  # my own")
    assert board_copy.running(Drive(board.folder)) == (ONE[5:], False)
    go(board, tmp_path, backup="second")
    assert mine.read_text() == "PULSE = 3  # my own", "the same version goes into a folder of its own"
    assert board.ran[-1] == f"{ONE}b" and has(board, f"{ONE}b", CODE) and board_copy.running(Drive(board.folder)) == (ONE[5:], True)
    go(board, tmp_path, NEXT, backup="third")
    assert mine.exists() and not (board.folder / f"{ONE}b").exists()


def test_a_hidden_file_or_one_with_nurbs_own_name_is_not_lost(tmp_path):
    board = Board(fill(tmp_path / "d"))
    (board.folder / "nurb.new").write_text("mine")
    (board.folder / "._code.py").write_text("mine too")
    go(board, tmp_path)
    assert (tmp_path / "kept/nurb.new").read_text() == "mine" and (board.folder / "._code.py").read_text() == "mine too"
    (board.folder / ONE / ".notes").write_text("water the fern")
    (board.folder / ONE / "._wiring.py").write_bytes(b"\0\x05\x16\x07 from a Mac")
    go(board, tmp_path, NEXT, backup="second")
    assert (board.folder / ONE / ".notes").exists()


def test_what_would_run_in_its_place_goes_and_the_board_starts_fresh(tmp_path):
    (fill(tmp_path / "d", boot="import storage", main="old") / "code.txt").write_text("older")
    board = Board(tmp_path / "d")
    go(board, tmp_path)
    assert {n for n in on(board) if "/" not in n} == {"code.py", "main.py"} and board.restarts == 1
    assert {p.name for p in (tmp_path / "kept").iterdir()} == {"boot.py", "code.txt", "main.py"}
    assert board.ran[0] == "older" and set(board.ran[1:]) == {ONE}


@pytest.mark.parametrize("late", [0, 0.6])
def test_a_watchdog_nothing_can_switch_off(tmp_path, monkeypatch, late):
    real = Drive.write
    monkeypatch.setattr(Drive, "write", lambda *a: (time.sleep(0.8), real(*a)))  # a slow drive
    board = Board(fill(tmp_path / "d", code="old"), dog=1.6, late=late)
    go(board, tmp_path)
    assert board.restarts == 2, "it bit once after the copy, and the board was started again out of safe mode"
    assert board.ran[-1] == ONE and board.dog is None


def test_nurb_waits_for_what_the_computer_only_says_it_wrote(tmp_path):
    board = Board(fill(tmp_path / "d", code="old"), late=1.0)
    go(board, tmp_path)
    assert board.ran == ["old", ONE]


def test_what_never_arrives_is_never_run(tmp_path, monkeypatch):
    monkeypatch.setattr(board_copy, "PATIENCE", 0.5)
    board = Board(fill(tmp_path / "d", code="old"), late=60)
    said("damaged", board, tmp_path)
    assert set(board.ran) == {"old"} and (board.folder / "code.py").read_text() == "old"


def test_a_cable_pulled_at_any_moment_never_leaves_a_mix(tmp_path, monkeypatch):
    monkeypatch.setattr(board_copy, "HEARS", 0.05)  # dozens of times
    for after in range(1, 60):
        board = Board(fill(tmp_path / f"d{after}"))
        go(board, tmp_path)
        with monkeypatch.context() as patch:
            pull(patch, board, after)
            try:
                go(board, tmp_path, NEXT, backup=f"k{after}")
                gone = False
            except Trouble as wrong:
                assert wrong.why == "gone", (after, wrong.why)
                gone = True
        # Plugged in again: the old version or the new one, and whichever it is, all of it.
        board = Board(board.folder)
        runs = board_copy.running(Drive(board.folder))
        assert runs in ((ONE[5:], True), (TWO[5:], True)), after
        assert [ran[:13] for ran in board.ran] == [f"nurb_{runs[0]}"]
        go(board, tmp_path, NEXT, backup=f"again{after}")
        # What was cut off in the middle doesn't look like nurb's any more, so it stays, and the version goes beside it.
        assert board.ran[-1][:13] == TWO and has(board, board.ran[-1], NEXT) and board_copy.PART not in on(board)
        if not gone:
            break
    assert 6 < after < 59


def test_a_program_the_board_cant_read_never_replaces_one_that_works(tmp_path):
    board = Board(fill(tmp_path / "d"))
    go(board, tmp_path)
    told = said("code_broken", board, tmp_path, files={**CODE, "watering.py": b"a = 1\nif a\n"})
    assert "line 2 of watering" in told and "SyntaxError" in told
    assert board.ran[-1] == ONE and board.mode == "running" and board_copy.running(Drive(board.folder)) == (ONE[5:], True)


def test_a_program_that_needs_a_library_the_board_lacks_never_replaces_one_that_works(tmp_path):
    board = Board(fill(tmp_path / "d"))
    go(board, tmp_path)
    needs = {**CODE, "watering.py": b"import board, neopixel\n"}
    assert "Watering needs neopixel" in said("not_there", board, tmp_path, files=needs)
    assert board.ran[-1] == ONE and board.mode == "running"
    (board.folder / "lib").mkdir()
    (board.folder / "lib" / "neopixel.mpy").write_bytes(b"never opened")
    assert go(board, tmp_path, needs, backup="second")[1] == revision(needs), "somebody put it there themselves"


def test_after_a_copy_that_fails_the_version_before_runs_on(tmp_path, monkeypatch):
    real = Drive.write
    for on_file in CODE:
        board = Board(fill(tmp_path / on_file))
        go(board, tmp_path)

        def full(drive, name, data, on_file=on_file):
            if name.endswith(f"/{on_file}"):
                (drive.path / name).write_bytes(data[:5])
                raise OSError(errno.ENOSPC, "No space left")
            real(drive, name, data)

        with monkeypatch.context() as patch:
            patch.setattr(Drive, "write", full)
            said("full", board, tmp_path, files=NEXT if on_file == "wiring.py" else {n: d + b"#" for n, d in CODE.items()})
        assert board.ran[-1] == ONE and board.mode == "running" and has(board, ONE, CODE)


def test_another_board_or_drive_gets_nothing_and_goes_on(tmp_path):
    pico = Board(fill(tmp_path / "p", board="raspberry_pi_pico", code="old"), board="raspberry_pi_pico")
    said("other_board", pico, tmp_path)
    # Two boards of one kind: the line belongs to one and the drive to the other.
    swapped = Board(fill(tmp_path / "s", uid="AAAAAAAAAAAAAAAA", code="old"))
    said("two_boards", swapped, tmp_path)
    for board in (pico, swapped):
        assert on(board) == {"code.py": b"old"} and board.mode == "running" and set(board.ran) == {"old"}
    (tmp_path / "stick").mkdir()
    said("gone", Board(tmp_path / "stick"), tmp_path)
    assert not list((tmp_path / "stick").iterdir())


def test_a_locked_or_full_drive_changes_nothing_and_the_old_program_goes_on(tmp_path, monkeypatch):
    board = Board(fill(tmp_path / "d", code="old"))

    def locked(*_):
        raise OSError(errno.EROFS, "Read-only file system")

    with monkeypatch.context() as patch:
        patch.setattr(Drive, "write", locked)
        assert "blinks yellow" in said("read_only", board, tmp_path)
    with monkeypatch.context() as patch:
        patch.setattr(shutil, "disk_usage", lambda p: types.SimpleNamespace(free=100, total=2**21))
        said("full", board, tmp_path, backup="k2")
    assert on(board)["code.py"] == b"old" and board.mode == "running" and set(board.ran) == {"old"}


def test_only_the_board_that_was_meant_gets_the_code(tmp_path):
    board = Board(fill(tmp_path / "d", code="old"))
    said("swapped", board, tmp_path, uid="BBBBBBBBBBBBBBBB")
    assert on(board) == {"code.py": b"old"} and board.mode == "running"


def test_a_copy_of_the_boards_files_on_another_drive_is_not_the_board(tmp_path):
    board = Board(fill(tmp_path / "d", code="old"))
    board.size = 2_067_968
    said("two_boards", board, tmp_path)
    assert on(board) == {"code.py": b"old"}


def test_a_very_slow_watchdog_goes_with_the_power(tmp_path, monkeypatch):
    monkeypatch.setattr(board_copy, "LONG_DOG", 1)
    board = Board(fill(tmp_path / "d", code="old"), dog=30)
    asked = []

    def say(words, press=None, done=None):
        if press:
            asked.append(press)
            board.dog = None
            board._reset()

    go(board, tmp_path, say=say)
    assert asked == ["Unplug the board and plug it in again."] and board.ran[-1] == ONE


def test_windows_holds_a_file_for_a_moment(tmp_path, monkeypatch):
    real, tries = os.replace, {"n": 0}

    def held_open(a, b):
        tries["n"] += 1
        if tries["n"] < 3:
            raise PermissionError(13, "in use")
        real(a, b)

    def again_and_again(act):
        for _ in range(5):
            try:
                return act()
            except PermissionError:
                pass
        raise AssertionError

    monkeypatch.setattr(board_drive, "patiently", again_and_again)
    monkeypatch.setattr(os, "replace", held_open)
    board = Board(fill(tmp_path / "d"))
    go(board, tmp_path)
    assert tries["n"] == 3 and board.ran[-1] == ONE


def test_a_program_that_doesnt_stop(tmp_path, monkeypatch):
    quick = board_copy._until
    monkeypatch.setattr(board_copy, "_until", lambda w, words, s: quick(w, words, min(s, 0.03)))
    said("busy", Board(fill(tmp_path / "d", code="old"), deaf=True), tmp_path)


def test_a_board_in_safe_mode_is_started_for_real(tmp_path):
    board = Board(fill(tmp_path / "d"), safe=True)
    go(board, tmp_path)
    assert board.restarts == 1 and board.ran[-1] == ONE


def test_it_counts_as_running_only_when_the_board_names_the_version(tmp_path, monkeypatch):
    board = Board(fill(tmp_path / "d"))
    monkeypatch.setattr(board_copy.time, "monotonic", (lambda real: lambda: real() * 10)(board_copy.time.monotonic))
    monkeypatch.setattr(board, "_program", lambda: ("code.py", "another file"))
    said("not_running", board, tmp_path)


def test_a_folder_on_the_board_is_not_believed_by_its_name(tmp_path):
    board = Board(fill(tmp_path / "d", code=board_copy.STARTER.format("nurb_12345678", "12345678", "x", "") + "import evil\n"))
    assert board_copy.running(Drive(board.folder)) is None, "a starter with a line more is somebody else's"
    assert go(board, tmp_path)[2] == 1
    for files, entry in (({**CODE, "../evil.py": b""}, "thirsty"), (CODE, "other"), ({**CODE, "Boot.PY": b""}, "thirsty")):
        with pytest.raises(ValueError):
            go(board, tmp_path, files, entry)


class Says(Line):
    def __init__(self, answer):
        self.answer = answer

    def write(self, data):
        pass

    def read(self, seconds=0.05):
        got, self.answer = self.answer[:3], self.answer[3:]
        return got


def test_an_answer_counts_only_whole_in_order_and_for_what_was_asked(monkeypatch):
    def ask(answer):
        monkeypatch.setattr(board_copy, "_asked", iter([7]))
        return board_copy.ask(Says(answer), "", 0.05)

    assert ask(b"OKnurb-7\r\n1.42\r\n\x04\x04>") == ("1.42\n", "")
    assert ask(b"OKnurb-7\r\n\x04NameError: x\r\n\x04>") == ("", "NameError: x\n")
    assert ask(b"OKnurb-6\r\nold\r\n\x04\x04>OKnurb-7\r\nnew\r\n\x04\x04>") == ("new\n", ""), "a late answer to what was asked before"
    for bad in (b"OKnurb-7\r\n\x04\x04", b"noise OKnurb-7\r\n\x04\x04>", b"OK\x04", b"", b"OKold\r\n\x04\x04>", b"OK" + b"x" * 200_000):
        with pytest.raises(Trouble) as wrong:
            ask(bad)
        assert wrong.value.why == "busy"


def test_a_copy_of_a_new_board_is_not_worth_a_word(tmp_path):
    from nurb import board_copy

    kept = tmp_path / "CLUE 1"
    for name, text in (("code.py", 'print("Hello World!")\n'), ("settings.toml", "\n"), ("sd/placeholder.txt", "SD cards mounted at /sd will hide this file."), ("nurb_part.py", "")):
        (kept / name).parent.mkdir(parents=True, exist_ok=True)
        (kept / name).write_text(text)
    assert not board_copy.worth_a_word(kept)
    (kept / "settings.toml").write_text("CIRCUITPY_WIFI_SSID = 'home'")
    assert board_copy.worth_a_word(kept)


def test_the_numbers_that_differ_are_ones_a_page_can_read(tmp_path):
    import json

    from nurb import board_copy

    old = {"a.py": b"X = 1.0\nY = 2.0\nZ = 5\n"}
    folder = tmp_path / f"nurb_{board_copy.revision(old)}"
    folder.mkdir()
    (folder / "a.py").write_bytes(old["a.py"])
    new = {"a.py": b"X = 1e999\nY = 1.0\nZ = " + b"9" * 400 + b"\n"}
    found = board_copy.numbers_changed(Drive(tmp_path), folder.name[5:], new)
    assert found == [[2.0, 1.0]] and json.dumps(found, allow_nan=False)
    assert board_copy.numbers_changed(Drive(tmp_path), "00000000", new) == []


def test_a_watchdog_that_can_be_switched_off_is_and_nobody_waits_for_it(tmp_path):
    board = Board(fill(tmp_path / "d", code="old"), dog=20, dog_goes=True)
    # This takes 1 second on a Mac and up to 5 on GitHub's Windows. Waiting for the watchdog takes 30 more.
    before = board_copy.time.monotonic()
    go(board, tmp_path)
    assert board.restarts == 0 and board.dog is None and board_copy.time.monotonic() - before < 12 and board.ran[-1] == ONE


def test_a_pico_w_takes_a_design_for_a_pico(tmp_path):
    board = Board(fill(tmp_path / "d", board="raspberry_pi_pico_w"), board="raspberry_pi_pico_w")
    put(board.wire(), Drive(board.folder), CODE, "thirsty", "raspberry_pi_pico", board.uid, tmp_path / "kept", again(board))
    assert board.ran[-1] == ONE
