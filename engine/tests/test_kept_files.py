"""nurb's small files on Windows, where nobody can read one while another thread or a virus scanner has it: that is no empty file,
and nothing is ever written over one that couldn't be read."""

import json
import pathlib
import threading
import types

import pytest

from nurb import board_link, consent, learned, pages, platform_support, weeks
from nurb.board_finding import Trouble

PART = {"name": "A sensor", "pins": {}, "sources": []}
BOARD = {"projects": ["p"], "project": "p", "rev": "00000000"}
# What is in each file, what it is read by, and what adds to it.
FILES = {
    "boards.json": (board_link._file, {"A": BOARD, "B": BOARD}, board_link._known, lambda: board_link._remember("C", "q", "11111111")),
    "board-consent.json": (consent._file, ["one", "two"], consent._given, lambda: consent._add(["three"])),
    "components.json": (learned._file, {"a_sensor": PART}, learned.read, lambda: learned.keep({**PART, "name": "Another sensor"})),
    "allowed.json": (lambda: pages._folder() / "allowed.json", ["one", "two"], lambda: pages._load(pages._folder() / "allowed.json", []), lambda: pages.allow("https://example.com/sheet.pdf")),
    "written-here.json": (weeks._written, ["one", "two"], weeks._marks, lambda: weeks.wrote("p", "x = 1")),
}


@pytest.fixture(params=FILES)
def kept(request, tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    where, held, reads, adds = FILES[request.param]
    file = where()
    assert tmp_path in file.parents, "never the person's own"
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text(json.dumps(held), encoding="utf-8")
    return file, held, reads, adds


def holds(monkeypatch, file, times, seconds=0.2):
    """Windows says no this often to whoever reads the file, and nurb waits `seconds` for it."""
    left, real, wait = [times], pathlib.Path.read_text, platform_support.patiently

    def read(self, *more, **how):
        if self == file and left[0]:
            left[0] -= 1
            raise PermissionError(13, "Permission denied")
        return real(self, *more, **how)

    monkeypatch.setattr(platform_support, "os", types.SimpleNamespace(name="nt", replace=platform_support.os.replace, environ=platform_support.os.environ))
    monkeypatch.setattr(platform_support, "patiently", lambda act: wait(act, seconds))
    monkeypatch.setattr(pathlib.Path, "read_text", read)
    return left


def test_one_that_is_held_for_a_moment_is_read_again_and_keeps_everything(kept, monkeypatch):
    file, held, reads, adds = kept
    before = reads()
    assert len(before) == len(held)
    left = holds(monkeypatch, file, 2, seconds=10)  # it ends with the second try, however slow the machine is
    assert reads() == before and left == [0]
    left[0] = 2
    adds()
    now = json.loads(file.read_text(encoding="utf-8"))
    assert len(now) == len(held) + 1 and all(one in now for one in held)


def test_one_that_stays_held_is_never_written_over(kept, monkeypatch):
    file, held, _, adds = kept
    left = holds(monkeypatch, file, 10**9)
    try:
        adds()
    except (OSError, Trouble) as wrong:
        assert not isinstance(wrong, Trouble) or "another program has that file open" in wrong.plain
    left[0] = 0
    assert json.loads(file.read_text(encoding="utf-8")) == held


def test_one_that_is_broken_is_put_aside_and_not_lost(kept):
    file, _, reads, adds = kept
    file.write_text('{"half', encoding="utf-8")
    assert not reads() and file.read_text(encoding="utf-8") == '{"half'
    adds()
    assert len(reads()) == 1 and file.with_name(f"{file.name}.broken").read_text(encoding="utf-8") == '{"half'


def test_one_that_isnt_there_begins_empty(kept):
    file, _, reads, adds = kept
    file.unlink()
    assert not reads()
    adds()
    assert len(reads()) == 1


def test_two_threads_that_change_boards_json_lose_nothing(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    begin = threading.Barrier(4)

    def notes(n):
        begin.wait()
        for k in range(15):
            board_link._remember(f"{n}-{k}", "p", "00000000")

    threads = [threading.Thread(target=notes, args=(n,)) for n in range(4)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    assert len(board_link._known()) == 60
