"""One press back to the version that really ran on this board, in the history and on the board at once, and forward again."""

import json
import time

import pytest
from pretend_board import Board, fill
from test_board_link import CODE, Table, desk, library, until  # noqa: F401

from nurb import board_link, board_versions, consent, db
from nurb.board_copy import running
from nurb.board_drive import Drive
from nurb.board_finding import Trouble

BROKEN = CODE + "# the change\n"
ERROR = b'Traceback (most recent call last):\r\n  File "/nurb_00000000/thirsty.py", line 4, in <module>\r\nOSError: [Errno 19]\r\n'


@pytest.fixture
def shelf(desk, library, monkeypatch):  # noqa: F811
    """A board on which the first version has worked, and the second one is now."""
    conn, project, *_ = library
    monkeypatch.setattr(board_versions, "WHILE", 0.2)
    row = db.programs_of(conn, project)[0]["id"]
    first = desk.load(project, "person")["rev"]
    until(desk, project, "running")
    works(desk, first)
    db.add_revision(conn, row, BROKEN)
    second = desk.load(project, "person")["rev"]
    until(desk, project, "running")
    return desk, conn, project, row, first, second


def noted(desk, rev):  # noqa: F811
    return next(v for v in board_link._known()[desk.table.board.uid]["versions"] if v["rev"] == rev)


def works(desk, rev, seconds=8):  # noqa: F811
    end = time.monotonic() + seconds
    while not noted(desk, rev)["worked"]:
        assert time.monotonic() < end
        time.sleep(0.05)


def breaks(desk, project):  # noqa: F811
    desk.table.board.out += ERROR
    return until(desk, project, "stopped")


def source(conn, row):
    return next(it["source"] for it in db.programs_of(conn, conn.execute("SELECT project_id FROM parts WHERE id = ?", (row,)).fetchone()[0]) if it["id"] == row)


def test_when_a_change_breaks_it_one_press_brings_the_one_that_worked_back_and_forward_again(shelf):
    desk, conn, project, row, first, second = shelf  # noqa: F811
    was = breaks(desk, project)["back"]
    assert was["rev"] == first and was["worked"] and was["fits"] and not was["newer"]
    revisions = len(db.list_revisions(conn, row))
    assert desk.go_back(project, first)["rev"] == first
    assert running(Drive(desk.table.board.folder)) == (first, True) and source(conn, row) == CODE
    assert len(db.list_revisions(conn, row)) == revisions + 1 and db.list_revisions(conn, row)[0]["note"].startswith("Restored rev")
    said = conn.execute("SELECT content FROM messages WHERE project_id = ? AND role = 'event'", (project,)).fetchall()
    assert [it[0] for it in said] == ["Brought back the code that worked."]
    forward = until(desk, project, "running")["back"]
    assert forward["rev"] == second and forward["newer"] and forward["failed"]
    desk.go_back(project, second)
    assert source(conn, row) == BROKEN and until(desk, project, "running")["back"]["rev"] == first


def test_what_runs_and_does_the_wrong_thing_goes_back_to_the_one_before(shelf):
    desk, _, project, _, first, second = shelf  # noqa: F811
    works(desk, second)
    back = desk.state(project)["back"]
    assert (back["rev"], back["failed"]) == (first, False)


def test_one_that_stopped_with_an_error_is_not_one_that_worked(shelf):
    desk, conn, project, row, first, second = shelf  # noqa: F811
    works(desk, second)
    breaks(desk, project)
    assert noted(desk, second)["failed"] and not noted(desk, second)["worked"]
    db.add_revision(conn, row, BROKEN + "# and another\n")
    desk.load(project, "person")
    assert breaks(desk, project)["back"]["rev"] == first


def test_an_error_in_what_the_design_no_longer_says_offers_it_too(shelf):
    desk, conn, project, row, first, _ = shelf  # noqa: F811
    breaks(desk, project)
    db.add_revision(conn, row, BROKEN + "# a try to fix it\n")
    assert until(desk, project, "newer_here")["back"]["rev"] == first
    desk.go_back(project, first)
    assert source(conn, row) == CODE


def test_other_wires_keep_it_off_and_a_new_one_doesnt(shelf, library):  # noqa: F811
    desk, conn, project, row, first, second = shelf  # noqa: F811
    signals = library[3]["programs"][0]["signals"]
    library[3]["programs"][0]["signals"] = {**signals, "lamp": "board.P2"}
    assert until(desk, project, "newer_here")["back"]["fits"]
    library[3]["programs"][0]["signals"] = {"soil": "board.P2"}
    assert until(desk, project, "newer_here")["back"]["fits"] is False
    with pytest.raises(Trouble, match="wiring in the design has changed") as wrong:
        desk.go_back(project, first)
    assert wrong.value.why == "wiring" and source(conn, row) == BROKEN and running(Drive(desk.table.board.folder))[0] == second
    library[3]["programs"][0]["signals"] = {**signals, "lamp": "board.P2"}
    desk.go_back(project, first)
    folder = next(p for p in desk.table.board.folder.iterdir() if p.name == f"nurb_{running(Drive(desk.table.board.folder))[0]}")
    assert (folder / "thirsty.py").read_text() == CODE and "LAMP = board.P2" in (folder / "wiring.py").read_text()


def test_a_program_that_starts_again_and_again_is_broken(shelf):
    desk, _, project, _, first, second = shelf  # noqa: F811
    for _ in range(3):
        desk.table.board.out += b"code.py output:\r\nnurb rev=" + second.encode() + b"\r\nnurb soil=1.4\r\n"
    now = until(desk, project, "stopped")
    assert "keeps starting again" in now["says"] and now["trouble"]["is"] == "again" and now["back"]["rev"] == first and now["back"]["worked"]
    desk.go_back(project, first)
    assert until(desk, project, "running")


@pytest.mark.parametrize("why, broken", [("hang", True), ("memory", True), ("crash", True), ("power", False), ("button", False), ("drive", False)])
def test_too_little_power_is_not_the_programs_fault(why, broken):
    assert board_link._broken({"is": "safe_mode", "why": why}) is broken


def test_a_yes_counts_for_the_version_it_was_given_to(shelf):
    desk, conn, project, row, first, second = shelf  # noqa: F811
    conn.execute("UPDATE part_revisions SET note = ? WHERE part_id = ? AND parent_id IS NULL", (db.CAME_IN, row))
    revisions = len(db.list_revisions(conn, row))
    with pytest.raises(Trouble) as wrong:
        desk.go_back(project, first)
    assert wrong.value.why == "ask" and "nothing has changed" in wrong.value.plain, "nobody has said yes to it yet"
    assert len(db.list_revisions(conn, row)) == revisions and running(Drive(desk.table.board.folder))[0] == second
    assert not conn.execute("SELECT 1 FROM messages WHERE project_id = ? AND role = 'event'", (project,)).fetchone()
    db.restore_program(conn, row, db.list_revisions(conn, row)[-1]["id"])
    given = consent.bundle(conn, project, "thirsty", {"soil": "board.P1"})
    consent.give(conn, project, "thirsty", {"soil": "board.P1"}, given["hash"])
    desk.load(project, "person")
    db.add_revision(conn, row, BROKEN)
    given = consent.bundle(conn, project, "thirsty", {"soil": "board.P1"})
    consent.give(conn, project, "thirsty", {"soil": "board.P1"}, given["hash"])
    desk.load(project, "person")
    assert desk.go_back(project, first)["rev"] == first


def test_a_board_that_takes_the_others_place_gets_nothing(shelf, monkeypatch):
    desk, _, project, _, first, _ = shelf  # noqa: F811
    mine, real = desk.table.board, desk._restore

    def swapped(*given):
        desk.table.board = Board(fill(mine.folder.parent / "other", uid="BBBBBBBBBBBBBBBB", code="theirs"), uid="BBBBBBBBBBBBBBBB")
        return real(*given)

    monkeypatch.setattr(desk, "_restore", swapped)
    with pytest.raises(Trouble) as wrong:
        desk.go_back(project, first)
    assert wrong.value.why == "swapped" and (desk.table.board.folder / "code.py").read_text() == "theirs"


def test_a_minute_counts_from_its_first_word_and_a_crash_counts_when_it_starts_again_at_once():
    heard = board_link._Heard()
    heard.feed(b"code.py output:\r\nnurb rev=00000000\r\n")
    assert heard.since is None
    heard.feed(b"nurb soil=1\r\n")
    assert heard.since and not heard.broke
    heard.feed(ERROR + b"code.py output:\r\nnurb rev=00000000\r\n")
    assert heard.broke and heard.trouble is None and heard.since is None


@pytest.mark.parametrize("versions", [None, 5, "x", [None], [{"rev": "1"}], {"a": 1}])
def test_a_file_that_somebody_broke_is_no_trouble(shelf, versions):
    desk, _, project, *_ = shelf  # noqa: F811
    with desk.hands:
        known = board_link._known()
        known[desk.table.board.uid]["versions"] = versions
        board_link._save(known)
    assert "back" not in desk.state(project) and board_link._known()[desk.table.board.uid]["versions"] == []


def test_another_project_or_an_unknown_version_goes_nowhere(shelf):
    desk, conn, project, row, *_ = shelf  # noqa: F811
    with pytest.raises(Trouble) as wrong:
        desk.go_back(project, "00000000")
    assert wrong.value.why == "no_version" and source(conn, row) == BROKEN


def test_a_board_from_before_nurb_kept_versions_gets_its_first_one(shelf):
    desk, conn, project, _, _, second = shelf  # noqa: F811
    with desk.hands:  # as nurb does: the watcher writes this file too
        known = board_link._known()
        del known[desk.table.board.uid]["versions"]
        board_link._save(known)
    end = time.monotonic() + 8
    while "versions" not in board_link._known()[desk.table.board.uid]:
        assert desk.state(project) and time.monotonic() < end
        time.sleep(0.05)
    assert noted(desk, second)["rev"] == second


def test_the_last_one_that_worked_is_never_pushed_out():
    program = {"device": "clue", "board": "b", "code": {"p": "r"}, "signals": {}}
    versions = []
    for n in range(40):
        versions = board_versions.noted(versions, board_versions.of(program, "one", str(n)), n)
        if n == 3:
            versions[-1]["worked"] = True
    assert len(versions) == board_versions.MOST + 1 and board_versions.back(versions, program, "one", "39", True)["rev"] == "3"
    assert board_versions.back(versions, program, "one", "39", False)["rev"] == "38"
    assert board_versions.back(versions, program, "two", "39", True) is None and board_versions.back(versions, program, "one", "gone", True) is None
    assert json.loads(json.dumps(versions)) == versions
