"""The board on the desk, from the page's side: what state it is in, and who may put what on it."""

import ast
import contextlib
import inspect
import pathlib
import threading
import time

import pytest
from pretend_board import UID, Board, fill

import nurb
from nurb import board_copy, board_link, circuit, consent, db
from nurb.board_copy import running
from nurb.board_drive import Drive
from nurb.board_finding import Found, Port, Trouble

KIND = "clue_nrf52840_express"
CODE = "import time\nimport wiring\nprint('nurb soil=1.42')\nwhile wiring.SOIL:\n    time.sleep(1)\n"


@pytest.fixture
def library(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    (tmp_path / "home").mkdir()
    conn, lock = db.connect(), threading.RLock()
    project = db.create_project(conn, "Plant", folder=True)
    db.create_part(conn, project, "thirsty", CODE, kind=db.CODE_KIND)
    told = {
        "devices": [{"called": "clue", "name": "CLUE", "runs": KIND}],
        "programs": [{"device": "clue", "code": "thirsty", "signals": {"soil": "board.P1"}}],
        "findings": [],
    }
    monkeypatch.setattr(circuit, "of_project", lambda conn, project: [told])

    @contextlib.contextmanager
    def read():
        with lock:
            yield conn

    yield conn, project, read, told
    conn.close()


class Table:
    """What is plugged in."""

    def __init__(self, tmp_path):
        self.board, self.more, self.version = Board(fill(tmp_path / "CIRCUITPY", code="print('mine')")), [], (11, 0, 1)

    def look(self):
        if self.board is None:
            return list(self.more)
        self.board.look()
        return [Found("python", Port("/dev/pretend", (0x239A, 0x8072), self.board.uid), KIND, str(self.board.folder), False, self.version), *self.more]


@pytest.fixture
def desk(library, tmp_path):
    table = Table(tmp_path)
    it = board_link.Desk(library[2], look=table.look, wire=lambda port: table.board.wire())
    it.table = table
    yield it
    it.close()


def until(desk, project, state, seconds=8):
    end = time.monotonic() + seconds
    while (now := desk.state(project))["state"] != state:
        assert time.monotonic() < end, now
        time.sleep(0.05)
    return now


def test_from_the_first_look_to_live_values(desk, library):
    conn, project, *_ = library
    now = until(desk, project, "ready")
    assert now["pressed"] is False and "CLUE is ready" in now["says"]
    done = desk.load(project, "person")
    assert done["stopped"] is None and (pathlib.Path(done["copy"]) / "code.py").read_text() == "print('mine')"
    now = until(desk, project, "running")
    assert now["values"] == {"soil": "1.42", "state": "happy"} and now["pressed"]
    folder = next(p for p in desk.table.board.folder.iterdir() if p.name.startswith("nurb_"))
    assert {p.name for p in folder.iterdir()} == {"thirsty.py", "wiring.py"} and "SOIL = board.P1" in (folder / "wiring.py").read_text()
    db.add_revision(conn, db.programs_of(conn, project)[0]["id"], CODE + "# newer\n")
    until(desk, project, "newer_here")


def test_code_that_was_changed_on_the_board_is_not_called_yours(desk, library):
    _, project, *_ = library
    desk.load(project, "person")
    until(desk, project, "running")
    folder = next(p for p in desk.table.board.folder.iterdir() if p.name.startswith("nurb_"))
    (folder / "thirsty.py").write_text("print('mine now')")
    assert "changed the code" in until(desk, project, "changed_there")["says"]
    desk.load(project, "person")
    until(desk, project, "running")
    assert (folder / "thirsty.py").read_text() == "print('mine now')"


def test_the_drive_is_read_once_a_second_however_much_the_board_says(desk, library, monkeypatch):
    from nurb import board_copy

    _, project, *_ = library
    desk.load(project, "person")
    until(desk, project, "running")
    real, reads = board_copy.running, []
    monkeypatch.setattr(board_copy, "running", lambda drive: reads.append(1) or real(drive))
    end = time.monotonic() + 2
    while time.monotonic() < end:
        desk.table.board.out += b"nurb soil=1.50\r\n"
        desk.state(project)
        time.sleep(0.02)
    assert 1 <= len(reads) <= 4 and desk.state(project)["values"] == {"soil": "1.50"}


def test_a_person_presses_first_and_then_the_agent_may(desk, library):
    conn, project, *_ = library
    with pytest.raises(Trouble) as wrong:
        desk.load(project, "agent")
    assert wrong.value.why == "press" and (desk.table.board.folder / "code.py").read_text() == "print('mine')"
    desk.load(project, "person")
    db.add_revision(conn, db.programs_of(conn, project)[0]["id"], CODE + "# newer\n")
    rev = desk.load(project, "agent")["rev"]
    assert running(Drive(desk.table.board.folder)) == (rev, True)
    # Another board of the same kind is another board.
    folder = fill(desk.table.board.folder.parent / "other", uid="BBBBBBBBBBBBBBBB")
    desk.table.board = Board(folder, uid="BBBBBBBBBBBBBBBB")
    with pytest.raises(Trouble) as wrong:
        desk.load(project, "agent")
    assert wrong.value.why == "press"


def test_what_changed_during_an_update_is_asked_about_again(desk, library, monkeypatch):
    _, project, *_ = library
    desk.table.version, real = (8, 2, 10), consent.bundle

    def update(kind, look, wire_to, backup, files, say):
        desk.table.version = (11, 0, 1)
        monkeypatch.setattr(consent, "bundle", lambda *a: {**real(*a), "ask": "code"})
        return look(), 1

    monkeypatch.setattr(board_link.board_update, "update", update)
    with pytest.raises(Trouble) as wrong:
        desk.load(project, "person")
    assert wrong.value.why == "ask" and (desk.table.board.folder / "code.py").read_text() == "print('mine')"


def test_a_board_that_takes_anothers_place_gets_nothing(desk, library):
    _, project, *_ = library
    first = desk.table.board
    desk.load(project, "person")
    desk._let_go()
    other = Board(fill(first.folder.parent / "swapped", uid="BBBBBBBBBBBBBBBB", code="theirs"), uid="BBBBBBBBBBBBBBBB")
    seen = Found("python", first.port, KIND, str(other.folder), False, (11, 0, 1))
    desk.find, desk.wire_to = lambda: [seen], lambda port: other.wire()
    with pytest.raises(Trouble) as wrong:
        desk.load(project, "agent")
    assert wrong.value.why == "swapped" and (other.folder / "code.py").read_text() == "theirs"


@pytest.mark.parametrize("ask", ["project", "code", "keyboard"])
def test_nothing_goes_while_consent_still_asks(desk, library, monkeypatch, ask):
    real = consent.bundle
    monkeypatch.setattr(consent, "bundle", lambda *a: {**real(*a), "ask": ask})
    for by in ("person", "agent"):
        with pytest.raises(Trouble) as wrong:
            desk.load(library[1], by)
        assert wrong.value.why == "ask"
    assert (desk.table.board.folder / "code.py").read_text() == "print('mine')"
    assert until(desk, library[1], "ready")["ask"] == ask


def test_exactly_what_consent_gives_goes_on_the_board(desk, library, monkeypatch):
    real = consent.bundle
    monkeypatch.setattr(consent, "bundle", lambda *a: {**real(*a), "files": {"thirsty.py": "only = 1\n"}})
    desk.load(library[1], "person")
    folder = next(p for p in desk.table.board.folder.iterdir() if p.name.startswith("nurb_"))
    assert {p.name: p.read_text() for p in folder.iterdir()} == {"thirsty.py": "only = 1\n"}


def test_there_is_no_other_way_onto_a_board():
    """`put` is called in one place, for `Desk.load` alone. Its files come from `wants`, and `wants` has them from consent."""
    calls = {}
    for path in pathlib.Path(nurb.__file__).parent.glob("*.py"):
        for fn in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
            if isinstance(fn, ast.FunctionDef):
                for call in ast.walk(fn):
                    if isinstance(call, ast.Call) and ast.unparse(call.func) in ("board_copy.put", "board_uno.put", "consent.bundle", "self._put", "self.goes", "self._goes", "_send", "_write_all", "on.write", "on.rename", "wants"):
                        calls.setdefault(ast.unparse(call.func), set()).add((path.name, fn.name))
    assert calls["board_copy.put"] == calls["board_uno.put"] == {("board_link.py", "_put")} and {who for who in calls["self._put"] if who[0].startswith("board_")} == {("board_link.py", "load")}
    assert ("board_link.py", "goes") in calls["wants"] and ("board_link.py", "_goes") in calls["self.goes"] and calls["self._goes"] == {("board_link.py", "load"), ("board_link.py", "_put"), ("board_link.py", "last")} and ("board_link.py", "wants") in calls["consent.bundle"]
    calls = {name: {(file, fn) for file, fn in who if name in ("wants", "consent.bundle", "board_copy.put") or file.startswith("board_")} for name, who in calls.items()}
    assert calls["_send"] == {("board_update.py", "update")}
    assert calls["_write_all"] == {("board_copy.py", "put")} and calls["on.rename"] == {("board_copy.py", "put"), ("board_copy.py", "_empty"), ("board_copy.py", "reword")}
    assert calls["on.write"] == {("board_copy.py", "put"), ("board_copy.py", "_write_all"), ("board_copy.py", "_empty"), ("board_copy.py", "reword")}
    # These can only have a board start nothing, and change the words of a person that are there already.
    writes = [ast.unparse(call) for call in ast.walk(ast.parse(inspect.getsource(board_copy._empty))) if isinstance(call, ast.Call) and ast.unparse(call.func) in ("on.write", "on.rename")]
    assert writes == ["on.write(PART, NOTHING)", "on.rename(PART, 'code.py')"]
    writes = [ast.unparse(call) for call in ast.walk(ast.parse(inspect.getsource(board_copy.reword))) if isinstance(call, ast.Call) and ast.unparse(call.func) in ("on.write", "on.rename")]
    assert writes == ["on.write(PRIVATE_PART, new)", "on.rename(PRIVATE_PART, PRIVATE)"]
    assert not {"files", "source", "code"} & set(board_link.Desk.load.__code__.co_varnames[: board_link.Desk.load.__code__.co_argcount])


def test_a_failed_check_blocks_the_board(desk, library):
    library[3]["findings"].append({"rule": "short", "severity": "fail", "plain": "That is a short circuit.", "where": []})
    with pytest.raises(Trouble, match="short circuit") as wrong:
        desk.load(library[1], "person")
    assert wrong.value.why == "blocked"


def test_a_makers_page_that_changed_keeps_nobody_from_their_board(desk, library):
    library[3]["findings"].append({"rule": "not_in_source", "severity": "fail", "plain": "The page doesn't say so.", "where": []})
    assert "blocked" not in until(desk, library[1], "ready")
    desk.load(library[1], "person")
    until(desk, library[1], "running")


def test_what_nurb_says_when_the_board_isnt_right(desk, library, monkeypatch, tmp_path):
    _, project, *_ = library
    table, board = desk.table, desk.table.board
    table.version = (9, 2, 1)
    assert "old version" in until(desk, project, "old_python")["says"]
    table.version = (11, 0, 1)
    second = Found("python", Port("/dev/2", (0x239A, 0x8072), "B"), KIND, str(tmp_path), False, (11, 0, 1))
    table.more = [second]
    until(desk, project, "two_boards")
    with pytest.raises(Trouble) as wrong:
        desk.load(project, "person")
    assert wrong.value.why == "two_boards"
    table.board, table.more = None, [Found("python", Port("/dev/3", (0x239A, 0x80F4), "C", "Pico"), "raspberry_pi_pico")]
    assert until(desk, project, "other_board")["says"] == "This is a Pico. The design is for a CLUE."
    table.more = []
    assert "USB cable" in until(desk, project, "no_board")["says"]
    monkeypatch.setattr(board_link, "PATIENT", 0)
    assert "only charges" in desk.state(project)["says"]
    table.board = board
    until(desk, project, "ready")
    # Somebody who just pulled the cable, because nurb said so, hasn't waited for anything.
    monkeypatch.setattr(board_link, "PATIENT", 3)
    desk.wanted[project] = (*desk.wanted[project][:2], time.monotonic() - 100)
    table.board = None
    assert "USB cable" in until(desk, project, "no_board")["says"]


def test_an_error_on_the_board_is_said_with_its_line(desk, library):
    _, project, *_ = library
    desk.table.board.speaks = b'Traceback (most recent call last):\r\n  File "code.py", line 5, in <module>\r\n  File "/nurb_1a2b3c4d/thirsty.py", line 4, in run\r\nNameError: x\r\n\r\nCode done running.\r\n'
    assert "line 4" in desk.load(project, "person")["stopped"]
    now = until(desk, project, "stopped")
    assert now["says"] == "The program on the CLUE stopped in line 4 of thirsty." and now["trouble"]["kind"] == "NameError"
    assert any(event["is"] == "error" for _, event in desk.log())


def test_a_board_pulled_out_during_the_copy_is_said_and_can_be_tried_again(desk, library, monkeypatch):
    _, project, *_ = library
    real = Drive.write

    def pulled(*a):
        desk.table.board.plugged = False
        raise OSError(5, "gone")

    monkeypatch.setattr(Drive, "write", pulled)
    with pytest.raises(Trouble) as wrong:
        desk.load(project, "person")
    assert wrong.value.why == "gone" and desk.job is None
    assert desk.state(project)["last"]["why"] == "gone"
    monkeypatch.setattr(Drive, "write", real)
    desk.table.board = Board(desk.table.board.folder)
    desk.load(project, "person")
    assert "last" not in until(desk, project, "running")


def test_it_lets_go_when_nobody_looks(desk, library, monkeypatch):
    monkeypatch.setattr(board_link, "LEASE", 0.3)
    _, project, *_ = library
    desk.state(project)
    end = time.monotonic() + 5
    while desk.thread is not None and time.monotonic() < end:
        time.sleep(0.05)
    assert desk.thread is None and desk.wire is None
    desk.state(project)
    assert desk.thread is not None


def test_a_file_that_cant_be_read_asks_for_the_press_again(library):
    for junk in ("{", "[]", '{"a": 1, "b": {"projects": 3}}'):
        board_link._file().write_text(junk)
        assert board_link._known() == {}
    board_link._remember(UID, "p", "12345678")
    assert board_link._known()[UID] == {"projects": ["p"], "project": "p", "rev": "12345678"}


def test_one_press_updates_an_old_board_and_puts_the_code_on(desk, library, monkeypatch):
    _, project, *_ = library
    desk.table.version = (8, 2, 10)
    said = []

    def update(kind, look, wire_to, backup, files, say):
        assert look().version == (8, 2, 10)
        said.append(kind)
        desk.table.version = (11, 0, 1)
        return look(), 1

    monkeypatch.setattr(board_link.board_update, "update", update)
    board_link._remember(UID, project, "12345678")
    with pytest.raises(Trouble) as wrong:
        desk.load(project, "agent")
    assert wrong.value.why == "old" and not said, "an agent never updates a board"
    rev = desk.load(project, "person")["rev"]
    assert said == [KIND] and running(Drive(desk.table.board.folder)) == (rev, True)


def test_a_board_that_restarts_before_nurb_holds_it_gets_a_second_try(desk, library):
    _, project, *_ = library
    board = desk.table.board = Board(fill(desk.table.board.folder.parent / "quick", code="print('mine')"), dog=0.2)
    assert board.dog
    time.sleep(0.25)
    desk.load(project, "person")
    assert until(desk, project, "running")["values"]


def test_nothing_a_board_does_ends_the_listening(desk, library, monkeypatch):
    _, project, *_ = library
    desk.load(project, "person")
    until(desk, project, "running")
    thread, real, left = desk.thread, desk.table.board.wire, [3]

    def odd():
        if left[0]:
            left[0] -= 1
            raise RuntimeError("what nobody thought of")
        return real()

    desk.wire_to = lambda port: odd()
    desk._let_go()
    end = time.monotonic() + 8
    while left[0] or desk.wire is None:
        assert time.monotonic() < end
        desk.state(project)
        time.sleep(0.05)
    assert desk.thread is thread and thread.is_alive()


def test_a_chat_that_cant_be_written_never_ends_the_listening(library, tmp_path):
    def full(*_):
        raise OSError(28, "no space left")

    table = Table(tmp_path)
    it = board_link.Desk(library[2], look=table.look, wire=lambda port: table.board.wire(), news=full)
    try:
        it.table = table
        it.load(library[1], "person")
        thread = it.thread
        for n in range(3):
            table.board.out += b"nurb soil=0.00 state=a wire is loose\r\nnurb soil=1.40 state=happy\r\n"
            until(it, library[1], "running")
        end = time.monotonic() + 5
        while it.state(library[1]).get("values", {}).get("soil") != "1.40":
            assert time.monotonic() < end
            time.sleep(0.05)
        assert it.thread is thread and thread.is_alive()
    finally:
        it.close()


def test_running_is_said_only_after_the_programs_own_first_line(desk, library):
    _, project, *_ = library
    desk.table.board.speaks = b""
    desk.load(project, "person")
    now = until(desk, project, "starting")
    assert "hasn't heard from it" in now["says"] and "running" not in now["says"]
    desk.table.board.out += b'Traceback (most recent call last):\r\n  File "/nurb_1a2b3c4d/thirsty.py", line 4, in run\r\nOSError: 5\r\n\r\nCode done running.\r\n'
    assert "line 4" in until(desk, project, "stopped")["says"]
    desk.table.board.speaks = b"nurb soil=1.42\r\n"
    desk.load(project, "person")
    assert until(desk, project, "running")["values"] == {"soil": "1.42"}


def test_how_far_it_is_only_goes_up(desk, library, monkeypatch):
    _, project, *_ = library
    seen = []
    desk.tell = lambda p: seen.append(board_link.SENT.get(p) or {})
    desk.state(project)
    desk.load(project, "person")
    parts = [s["progress"] for s in seen if s.get("state") == "working" and "progress" in s]
    assert parts == sorted(parts) and parts[0] == 0 and 0.9 < parts[-1] < 1 and len(set(parts)) > 4

    def update(kind, look, wire_to, backup, files, say):
        for done in (0, 0.5, 0.95):
            say("Updating", done=done)
        desk.table.version = (11, 0, 1)
        return look(), 0

    monkeypatch.setattr(board_link.board_update, "update", update)
    desk.table.version = (8, 2, 10)
    seen.clear()
    desk.load(project, "person")
    parts = [s["progress"] for s in seen if s.get("state") == "working" and "progress" in s]
    assert parts == sorted(parts) and parts[:3] == [0, 0.4, 0.76] and parts[-1] > 0.95


def test_a_copy_of_somebodys_board_is_theirs_alone(desk, library):
    import os
    import subprocess
    import sys

    from nurb import board_kept

    conn, project, *_ = library
    secret = "CIRCUITPY_WIFI_PASSWORD = 'hunter2hunter2'"
    (desk.table.board.folder / "settings.toml").write_text(secret)
    copy = pathlib.Path(desk.load(project, "person")["copy"])
    assert (copy / "settings.toml").read_text() == secret and copy.parent == board_kept.folder()
    if os.name != "nt":
        for path in [copy.parent, copy, *copy.rglob("*")]:
            assert path.stat().st_mode & 0o077 == 0, path
    if sys.platform == "darwin":
        assert "com_apple_backup_excludeItem" in subprocess.run(["/usr/bin/xattr", str(copy.parent)], capture_output=True, text=True).stdout
    assert (copy.parent / "CACHEDIR.TAG").read_text().startswith("Signature: 8a477f597d28d172789f06886806bc55")
    # Everything that goes out is made from the library, and the library has none of it.
    dump = "\n".join(conn.iterdump())
    assert "hunter2" not in dump and copy.parent.name not in dump


def test_nothing_that_goes_out_knows_of_the_copies():
    """A share, a sync, an export, a crash report and the agent's tools: none of them may even name the folder."""
    where = {p.name for p in pathlib.Path(nurb.__file__).parent.rglob("*") if p.suffix in (".py", ".json", ".md") and any(w in p.read_text(encoding="utf-8") for w in ("board_kept", "board-copies"))}
    assert where == {"board_kept.py", "board_copy.py", "board_esp.py", "board_update.py", "board_link.py"}


def test_what_nurb_says_of_a_pico(desk, library):
    conn, project, *_ = library
    library[3]["devices"][0].update(name="Pico", runs="raspberry_pi_pico")
    table = desk.table
    table.board, table.more = None, [Found("loader", Port("", (0x2E8A, 3), ""), "raspberry_pi_pico", "/x", False, (3, 0, 0))]
    now = until(desk, project, "needs_python")
    assert now["loses"] and "will be gone" in now["says"] and "keeps a copy" not in now["says"]
    table.more = [Found("loader", Port("", (0x2E8A, 15), ""), "raspberry_pi_pico2", "/x", False, (1, 0, 0))]
    now = until(desk, project, "other_board")
    assert now["says"] == "This is a Pico 2. The design is for a Pico."
    table.more = [Found("python", Port("x", (0x239A, 0x8120), "W"), "raspberry_pi_pico_w", None, True, (11, 0, 1))]
    assert "Pico W" in until(desk, project, "no_drive")["says"]


def test_a_design_for_a_pico_w_finds_its_board_in_the_loader_too(desk, library):
    _, project, *_ = library
    library[3]["devices"][0].update(name="Pico W", runs="raspberry_pi_pico_w")
    desk.table.board, desk.table.more = None, [Found("loader", Port("", (0x2E8A, 3), ""), "raspberry_pi_pico", "/x", False, (3, 0, 0))]
    assert "make sure that it is a Pico W" in until(desk, project, "needs_python")["says"]


def test_no_copy_is_made_when_backups_cant_be_kept_out(desk, library, monkeypatch):
    import sys

    from nurb import board_kept

    if sys.platform != "darwin":
        pytest.skip("Time Machine is the Mac's")
    monkeypatch.setattr(board_kept, "_left_out", lambda kept: False)
    with pytest.raises(Trouble) as wrong:
        desk.load(library[1], "person")
    assert wrong.value.why == "no_copy" and (desk.table.board.folder / "code.py").read_text() == "print('mine')"


def test_a_program_too_big_for_the_board_says_so():
    from nurb.board_listen import Listener, plain

    error, = Listener().feed(b'Traceback (most recent call last):\r\n  File "code.py", line 5, in <module>\r\nMemoryError: memory allocation failed, allocating 1024 bytes\r\n')
    assert plain(error, "Pico") == "The program needs more memory than the Pico has."


@pytest.mark.parametrize("mode", ["loader", "python"])
def test_a_pico_from_the_cable_to_running_code_in_one_press(desk, library, monkeypatch, tmp_path, mode):
    from test_board_update import PYTHON, PicoDesk

    from nurb import board_update

    _, project, *_ = library
    library[3]["devices"][0].update(name="Pico", runs="raspberry_pi_pico")
    pico = PicoDesk(tmp_path / "p" if (tmp_path / "p").mkdir() is None else None, monkeypatch, mode)
    monkeypatch.setattr(board_update, "fetch", lambda it, folder, what: PYTHON)

    def look():
        found = pico.look()
        if found.mode == "python" and (pico.board is None or pico.version == "11.0.1" and pico.board.lates != "new"):
            pico.board = Board(pico.drive, board="raspberry_pi_pico")
            pico.board.lates = "new"
        if pico.board:
            pico.board.look()
        return [found]

    if pico.board:
        pico.board.lates = "old"
    desk.find, desk.wire_to = look, lambda port: pico.board.wire()
    before = until(desk, project, "needs_python" if mode == "loader" else "old_python")
    assert ("loses" in before) == (mode == "loader")
    done = desk.load(project, "person")
    now = until(desk, project, "running")
    assert now["board"] == "Pico" and now["version"] == "11.0.1" and pico.presses == []
    assert (done["copy"] is not None) == (mode == "python")


def test_two_versions_of_one_program_wait_for_the_chat(desk, library):
    conn, project, *_ = library
    db.create_part(conn, project, "thirsty_0a1b2c3d", CODE + "\n# the other one\n", kind=db.CODE_KIND)
    now = until(desk, project, "ready")
    assert "Say in the chat which one counts first." in now["blocked"] and "ask" not in now
    with pytest.raises(Trouble) as wrong:
        desk.load(project, "person")
    assert wrong.value.why == "blocked" and (desk.table.board.folder / "code.py").read_text() == "print('mine')"


def test_nobody_waits_for_the_board_while_a_chat_message_waits_for_the_library(library, tmp_path):
    held, seen = threading.Event(), threading.Event()

    def slow(*_):
        seen.set()
        held.wait(5)

    table = Table(tmp_path)
    it = board_link.Desk(library[2], look=table.look, wire=lambda port: table.board.wire(), news=slow)
    try:
        it.load(library[1], "person")
        end = time.monotonic() + 5
        while not seen.is_set():
            assert time.monotonic() < end
            table.board.out += b"nurb soil=0.00 state=a wire is loose\r\n"
            time.sleep(0.05)
        assert it.hands.acquire(timeout=1)
        it.hands.release()
    finally:
        held.set()
        it.close()


def test_two_designs_of_one_project_each_get_their_own_board(desk, library):
    """A tag and the box that calls it: both boards are of one kind, and both designs call theirs the same."""
    conn, project, _, tag = library
    box = {**tag, "part": "box", "programs": [{"device": "clue", "code": "calls", "signals": {"knob": "board.P2"}}]}
    tag["part"] = "tag"
    circuit.of_project = lambda conn, project: [tag, box]  # the fixture puts the real one back
    db.create_part(conn, project, "calls", CODE.replace("SOIL", "KNOB"), kind=db.CODE_KIND)
    assert board_link.boards(conn, project) == ["tag.clue", "box.clue"]
    look = lambda which: desk.state(project, which)  # noqa: E731
    desk.load(project, "person", "box.clue")
    on = next(p for p in desk.table.board.folder.iterdir() if p.name.startswith("nurb_"))
    assert {p.name for p in on.iterdir()} == {"calls.py", "wiring.py"} and "KNOB = board.P2" in (on / "wiring.py").read_text()
    end = time.monotonic() + 8
    while look("box.clue")["state"] != "running":
        assert time.monotonic() < end
        time.sleep(0.05)
    now = look("tag.clue")
    assert now["state"] == "other_design" and now["other"] == "box" and "code of their box" in now["says"]
    desk.load(project, "person", "tag.clue")
    while look("tag.clue")["state"] != "running":
        assert time.monotonic() < end + 8
        time.sleep(0.05)
    assert look("box.clue")["other"] == "tag"


def test_a_design_from_before_with_two_boards_still_loads(desk, library):
    library[3]["findings"] = [{"rule": "one_board_each", "severity": "fail", "plain": "Two boards."}]
    assert desk.load(library[1], "person")["stopped"] is None
