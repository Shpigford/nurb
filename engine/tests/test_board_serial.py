"""Files over the serial line, onto a pretend board without a drive, and through CircuitPython's own REPL and FAT code."""

import contextlib
import itertools
import os
import shutil
import types

import pretend_board
import pytest
from pretend_board import UID, Board, again, fill
from test_board_copy import CODE, NEXT, ONE, TWO, has, on

from nurb import board_copy, board_serial
from nurb.board_copy import put
from nurb.board_finding import Trouble
from nurb.board_serial import Files

CLUE = "clue_nrf52840_express"  # which kind it is makes no difference here


def bare(folder, **more):
    return Board(folder, serial=True, **more)


def go(board, tmp_path, files=CODE, backup="kept", **more):
    wire = board.wire()
    return put(wire, Files(wire), files, "thirsty", CLUE, UID, tmp_path / backup, again(board), **more)


def said(why, board, tmp_path, **more):
    with pytest.raises(Trouble) as caught:
        go(board, tmp_path, **more)
    assert caught.value.why == why, caught.value.plain
    return caught.value.plain


def test_the_same_steps_as_on_a_drive(tmp_path):
    folder = fill(tmp_path / "d", code="print('mine')", boot="x = 1")
    (folder / "lib" / "sounds").mkdir(parents=True)
    (folder / "lib" / "sounds" / "it's ä 🌱.wav").write_bytes(bytes(range(256)) * 40)
    (folder / "empty.txt").write_bytes(b"")
    board = bare(folder, card=True)
    _, rev, kept = go(board, tmp_path)
    assert kept == 4 and (tmp_path / "kept/lib/sounds/it's ä 🌱.wav").read_bytes() == bytes(range(256)) * 40, "folders too, and never a card"
    assert (tmp_path / "kept/code.py").read_text() == "print('mine')" and (tmp_path / "kept/empty.txt").read_bytes() == b""
    assert f"nurb_{rev}" == ONE == board.ran[-1] and has(board, ONE, CODE) and board.restarts == 1 and "boot.py" not in on(board)
    (board.folder / ONE / "watering.py").write_text("PULSE = 3  # my own")
    go(board, tmp_path, backup="second")
    assert board.ran[-1] == f"{ONE}b" and (board.folder / ONE / "watering.py").read_text() == "PULSE = 3  # my own"
    go(board, tmp_path, NEXT, backup="third")
    assert board.ran[-1] == TWO and {p.name for p in board.folder.glob("nurb*")} == {ONE, TWO} and not (tmp_path / "third").exists()


def test_free_space_that_changes_makes_no_folder_look_like_a_card(tmp_path, monkeypatch):
    """On GitHub the free space of the pretend board is the computer's, and other tests write at the same time."""
    asked = itertools.count(1)
    monkeypatch.setattr(pretend_board.shutil, "disk_usage", lambda path: types.SimpleNamespace(total=10**9, free=10**8 + next(asked)))
    folder = fill(tmp_path / "d", code="print('mine')")
    (folder / "sounds").mkdir()
    (folder / "sounds" / "bark.wav").write_bytes(b"woof")
    board = bare(folder, card=True)
    go(board, tmp_path)
    assert (tmp_path / "kept/sounds/bark.wav").read_bytes() == b"woof" and not (tmp_path / "kept/sd").exists()
    go(board, tmp_path, NEXT, backup="second")
    assert {p.name for p in board.folder.glob("nurb*")} == {TWO}, "the version before is gone when the copy says that it's done"


@pytest.mark.parametrize("long", [1, 64])  # one byte, or all that a board has room for: base64 without 64 letters is still base64
def test_bytes_that_get_lost_are_sent_again(tmp_path, long):
    board = bare(fill(tmp_path / "d"))
    go(board, tmp_path)
    sent = board.came
    board = bare(fill(tmp_path / "e"), lost={at + n for at in range(4000, sent, 2503) for n in range(long)})
    go(board, tmp_path)
    assert board.came > sent and board.ran[-1] == ONE and has(board, ONE, CODE)


def test_the_power_gone_at_any_moment_never_leaves_a_mix(tmp_path, monkeypatch):
    monkeypatch.setattr(board_copy, "HEARS", 0.05)  # dozens of times
    empty = 0
    go(bare(fill(tmp_path / "first")), tmp_path)
    for cut in range(1, 99):
        board = bare(shutil.copytree(tmp_path / "first", tmp_path / f"d{cut}"))
        board.cut = cut
        gone = False
        try:
            go(board, tmp_path, NEXT, backup=f"k{cut}")
        except Trouble as wrong:
            assert wrong.why == "gone", (cut, wrong.why)
            gone = True
        board = bare(board.folder)
        # The old version or the new one, all of it, and for the one moment between them nothing.
        ran = board.ran[-1] if board.ran else None
        assert ran in (ONE, TWO, None), (cut, ran)
        assert ran is None or has(board, ran, CODE if ran == ONE else NEXT), cut
        empty += ran is None
        if ran is None or cut % 4 == 0:
            go(board, tmp_path, NEXT, backup=f"again{cut}")
            assert board.ran[-1][:13] == TWO and has(board, board.ran[-1], NEXT) and board_copy.PART not in on(board)
        if not gone:
            break
    assert empty == 1 and 15 < cut < 98


def test_what_goes_wrong_leaves_the_version_before_running(tmp_path):
    board = bare(fill(tmp_path / "d"))
    go(board, tmp_path)
    board.locked = True
    assert "locked its files" in said("read_only", board, tmp_path, files=NEXT)
    board.locked, board.room = False, 100
    said("full", board, tmp_path, files=NEXT)
    board.room = None
    said("code_broken", board, tmp_path, files={**CODE, "watering.py": b"a = 1\nif a\n"})
    board.uid = "BBBBBBBBBBBBBBBB"
    said("swapped", board, tmp_path, files=NEXT)
    assert board.ran[-1] == ONE and board.mode == "running" and has(board, ONE, CODE)


def test_a_line_that_loses_nearly_everything_ends_with_a_word(tmp_path, monkeypatch):
    monkeypatch.setattr(board_serial, "ask", lambda wire, code, seconds: (_ for _ in ()).throw(Trouble("busy", "quiet")))
    with pytest.raises(Trouble) as wrong:
        Files(bare(fill(tmp_path / "d")).wire()).free()
    assert wrong.value.why == "busy"


# ---------------------------------------------------------------- CircuitPython's own

# A small FAT drive in its memory, and of a board only what nurb's lines ask for.
SETUP = """
import os, sys
class Ram:
 def __init__(s):
  s.d = bytearray(512 * 400)
 def readblocks(s, n, b, o=0):
  b[:] = s.d[n * 512 + o:n * 512 + o + len(b)]
 def writeblocks(s, n, b, o=0):
  s.d[n * 512 + o:n * 512 + o + len(b)] = b
 def ioctl(s, op, a):
  return {4: 400, 5: 512}.get(op, 0)
r = Ram()
real = os
real.VfsFat.mkfs(r)
real.mount(real.VfsFat(r), '/pretend')
card = Ram()
real.VfsFat.mkfs(card)
real.mkdir('/pretend/sd')
def at(p):
 return '/pretend' + p.rstrip('/')
def vfs(p):
 return (512, 512, 9, 9) if p == '/sd' else real.statvfs(at(p))
class O:
 pass
o = O()
o.stat = lambda p: real.stat(at(p))
o.statvfs = vfs
o.listdir = lambda p: real.listdir(at(p))
o.mkdir = lambda p: real.mkdir(at(p))
o.remove = lambda p: real.remove(at(p))
o.rmdir = lambda p: real.rmdir(at(p))
o.rename = lambda a, b: real.rename(at(a), at(b))
o.sync = lambda: None
sys.modules['os'] = o
sys.modules['microcontroller'] = O()
was = open
def open(p, m='r'):
 return was(at(p), m)
"""


class Tty:
    """A `board_wire.Wire` to CircuitPython's interpreter on this computer."""

    def __init__(self, program):
        import pty
        import subprocess
        import tty

        self.fd, theirs = pty.openpty()
        tty.setraw(theirs)
        self.process = subprocess.Popen([program], stdin=theirs, stdout=theirs, stderr=theirs)
        os.close(theirs)

    def read(self, seconds=0.05):
        import select

        return os.read(self.fd, 4096) if select.select([self.fd], [], [], seconds)[0] else b""

    def write(self, data):
        while data:
            data = data[os.write(self.fd, data[:200]):]

    def close(self):
        self.process.kill()
        self.process.wait()
        os.close(self.fd)


@pytest.mark.skipif(not os.environ.get("NURB_CIRCUITPYTHON"), reason="NURB_CIRCUITPYTHON doesn't name CircuitPython's interpreter")
def test_circuitpython_itself_understands_every_step(tmp_path):
    with contextlib.closing(Tty(os.environ["NURB_CIRCUITPYTHON"])) as wire:
        board_copy.quiet(wire)
        assert board_copy.ask(wire, SETUP) == ("", "")
        files = Files(wire)
        assert files.list() == {} and files.free() > 100_000, "the card in /sd isn't the board's own"
        files.make("nurb_1")
        files.make("nurb_1")
        whole = bytes(range(256)) * 30
        for name, data in {"nurb_1/a.py": whole, "nurb_1/it's ä.txt": b"", "code.py": b"old"}.items():
            files.write(name, data)
        files.write("nurb.new", b"import board\n")
        assert files.read("nurb_1/a.py") == whole and files.read("nurb_1/it's ä.txt") == b"" and files.read("no") is None and files.read("nurb_1") is None
        assert files.list("nurb_1") == {"a.py": len(whole), "it's ä.txt": 0}
        files.rename("nurb.new", "code.py")
        files.rename("nurb.new", "code.py")
        assert files.list() == {"nurb_1": None, "code.py": 13}
        board_copy.arrived(wire, {"nurb_1/a.py": whole, "code.py": b"import board\n", "nurb.new": None})
        board_copy.readable(wire, "nurb_1", {"../code.py": b""})
        with pytest.raises(Trouble) as wrong:
            files.write("big", b"x" * 300_000)
        assert wrong.value.why == "full"
        files.remove("big")
        files.remove("big")
        assert board_copy.keep(files, tmp_path / "kept") == 3 and (tmp_path / "kept/nurb_1/a.py").read_bytes() == whole
        files.drop("nurb_1")
        files.drop("nurb_1")
        assert files.list() == {"code.py": 13}
