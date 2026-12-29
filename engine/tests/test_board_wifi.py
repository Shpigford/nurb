"""A password on its way to a board: no other program ever runs beside it, it is in no copy and no line, and what a board
says about its Wi-Fi is what it knows."""

import contextlib
import shutil

import pytest
from pretend_board import Board, fill
from test_board_copy import CODE, NEXT, ONE, TWO, go, on, pull
from test_board_serial import bare
from test_board_serial import go as over_the_line

from nurb import board_copy, board_wifi, going_online, private_line
from nurb.board_copy import KEEP, NOTHING, PRIVATE, PRIVATE_PART
from nurb.board_drive import Drive
from nurb.board_finding import Trouble

HOME = board_wifi.private("Home", "right horse")
ODD = 'a"b\\c é😀{0}'


@pytest.fixture
def held(tmp_path):
    board = Board(fill(tmp_path / "d"))
    wire = board.wire()
    board_copy.quiet(wire)
    return board, wire


def typed(board, name="Home", password="right horse"):
    (board.folder / PRIVATE).write_bytes(board_wifi.private(name, password))


# ---------------------------------------------------------------- onto the board


def test_the_password_comes_last_and_after_the_last_look(tmp_path):
    board = Board(fill(tmp_path / "d", code="print('theirs')"))
    seen = []

    def last():
        seen.append((on(board)["code.py"], PRIVATE in on(board)))

    go(board, tmp_path, private=HOME, last=last)
    assert seen == [(b"print('theirs')", False), (NOTHING, False)] and on(board)[PRIVATE] == HOME and board.ran[-1] == ONE
    assert not any(PRIVATE_PART in name or board_copy.PART == name for name in on(board))


def test_when_the_yes_is_no_longer_to_this_nothing_private_goes_on(tmp_path):
    board = Board(fill(tmp_path / "d"))

    go(board, tmp_path)
    looks = []

    def last():
        looks.append(1)
        if len(looks) != 1:
            raise Trouble("changed", "The program has changed since you said yes.")

    with pytest.raises(Trouble, match="Until then the board does nothing") as wrong:
        go(board, tmp_path, NEXT, private=HOME, last=last)
    assert wrong.value.why == "changed" and PRIVATE not in on(board) and board_copy.running(Drive(board.folder)) is None
    # The first look comes before anything of the old version is touched.
    go(board, tmp_path, backup="again")
    with pytest.raises(Trouble) as wrong:
        go(board, tmp_path, NEXT, backup="third", private=HOME, last=last)
    assert "does nothing" not in wrong.value.plain and board.ran[-1] == ONE and board_copy.running(Drive(board.folder)) == (ONE[5:], True)


def test_the_same_projects_next_program_keeps_it_and_another_ones_takes_it_away(tmp_path):
    board = Board(fill(tmp_path / "d"))
    go(board, tmp_path, private=HOME)
    go(board, tmp_path, NEXT, backup="second", private=KEEP)
    assert on(board)[PRIVATE] == HOME and board.ran[-1] == TWO and not (tmp_path / "second").exists()
    go(board, tmp_path, CODE, backup="third")
    assert PRIVATE not in on(board) and board.ran[-1] == ONE
    with pytest.raises(Trouble, match="Type it once more"):
        go(board, tmp_path, NEXT, backup="fourth", private=KEEP)
    assert board.ran[-1] == ONE, "the one before runs on"


def test_nobodys_password_is_in_a_copy(tmp_path):
    board = Board(fill(tmp_path / "d", code="print('theirs')"))
    for name in (PRIVATE, PRIVATE_PART):
        (board.folder / name).write_bytes(HOME)
    go(board, tmp_path)
    assert {p.name for p in (tmp_path / "kept").iterdir()} == {"code.py"} and not {PRIVATE, PRIVATE_PART} & set(on(board))


@pytest.mark.parametrize("before, new", [(None, HOME), (HOME, board_wifi.private("Home", "other horse")), (HOME, None)], ids=["first", "other", "gone"])
def test_a_cable_pulled_at_any_moment_never_starts_a_program_beside_a_password_that_isnt_its_own(tmp_path, monkeypatch, before, new):
    monkeypatch.setattr(board_copy, "HEARS", 0.05)  # dozens of times
    for after in range(1, 90):
        board = Board(fill(tmp_path / f"d{after}"))
        go(board, tmp_path, private=before)
        with monkeypatch.context() as patch:
            pull(patch, board, after)
            try:
                go(board, tmp_path, NEXT, backup=f"k{after}", private=new)
                gone = False
            except Trouble:
                gone = True
        # Plugged in again: a program with its own words, or nothing.
        board = Board(board.folder)
        runs, words = board_copy.running(Drive(board.folder)), on(board).get(PRIVATE)
        if runs is None:
            assert on(board).get("code.py", NOTHING) == NOTHING, after
        else:
            assert (runs[0], words) in ((ONE[5:], before), (TWO[5:], new)), after
        go(board, tmp_path, NEXT, backup=f"again{after}", private=new)
        assert board.ran[-1][:13] == TWO and on(board).get(PRIVATE) == new and PRIVATE_PART not in on(board)
        if not gone:
            break
    assert 6 < after < 89


@pytest.mark.parametrize("part", range(4))
@pytest.mark.parametrize("before, new", [(None, HOME), (HOME, KEEP), (HOME, None)], ids=["first", "keeps", "gone"])
def test_the_power_gone_at_any_change_never_starts_somebodys_other_program_beside_a_password(tmp_path, monkeypatch, before, new, part):
    """Without a code.py a board starts main.py, and while it gets a new code.py over the line there is none for a moment."""
    monkeypatch.setattr(board_copy, "HEARS", 0.05)  # dozens of times
    over_the_line(bare(fill(tmp_path / "first")), tmp_path, private=before)
    (tmp_path / "first" / "main.py").write_text("print('theirs')")
    ended = False
    for cut in range(1 + part, 140, 4):
        board = bare(shutil.copytree(tmp_path / "first", tmp_path / f"d{cut}"))
        board.cut = cut
        with contextlib.suppress(Trouble):
            over_the_line(board, tmp_path, NEXT, backup=f"k{cut}", private=new)
            ended = True
        board, words = bare(board.folder), on(board).get(PRIVATE)
        ran, after = board.ran[-1] if board.ran else None, HOME if new is KEEP else new
        if ran == "print('theirs')":
            assert words is None, cut
        elif ran and ran != NOTHING.decode():
            assert (ran, words) in ((ONE, before), (TWO, after)), cut
        if "main.py" not in on(board):
            assert (tmp_path / f"k{cut}" / "main.py").read_text() == "print('theirs')"
        if ended:
            break
    assert ended and cut > 15


def test_a_program_may_ask_for_the_password_before_it_is_there(tmp_path):
    wants = {**CODE, "watering.py": b"import nurb_private\n"}
    board = Board(fill(tmp_path / "d"))
    with pytest.raises(Trouble, match="needs nurb_private"):
        go(board, tmp_path, wants)
    go(board, tmp_path, wants, private=HOME)
    assert on(board)[PRIVATE] == HOME and board_copy.running(Drive(board.folder))[1]


def test_nothing_is_said_of_a_board_that_nurb_didnt_see(tmp_path, monkeypatch):
    board = Board(fill(tmp_path / "d"))
    go(board, tmp_path)
    write = Drive.write

    def full(self, name, data):
        if data == NOTHING:
            raise OSError(28, "full")
        write(self, name, data)

    monkeypatch.setattr(Drive, "write", full)
    with pytest.raises(Trouble) as wrong:
        go(board, tmp_path, NEXT, private=HOME)
    assert "does nothing" not in wrong.value.plain and board.ran[-1] == ONE and PRIVATE not in on(board)


def test_taking_it_off_leaves_a_board_that_does_nothing(tmp_path):
    board = Board(fill(tmp_path / "d"))
    go(board, tmp_path, private=HOME)
    (board.folder / "main.py").write_text("print('mine')")
    other = Board(fill(tmp_path / "e", uid="0011223344556677", code="print('theirs')"), uid="0011223344556677")
    for wire, drive, uid, why in ((board, board, "ANOTHER", "swapped"), (board, other, board.uid, "two_boards")):
        had = on(drive)
        with pytest.raises(Trouble) as wrong:
            board_copy.take_off(wire.wire(), Drive(drive.folder), uid, tmp_path / "no")
        assert wrong.value.why == why and on(drive) == had and PRIVATE in on(board) and not (tmp_path / "no").exists()
    board_copy.take_off(board.wire(), Drive(board.folder), board.uid, tmp_path / "off")
    assert PRIVATE not in on(board) and on(board)["code.py"] == NOTHING and board_copy.running(Drive(board.folder)) is None
    assert not board_copy.somebodys(Drive(board.folder)) and (tmp_path / "off" / "main.py").read_text() == "print('mine')" and not (tmp_path / "off" / PRIVATE).exists()


# ---------------------------------------------------------------- what it hears, and whether it gets online


def test_the_strongest_network_comes_first_and_one_without_a_name_not_at_all(held):
    board, wire = held
    board.air = {"Home": "x", "Café 5G": "y"}
    assert board_wifi.hear(wire) == ["Home", "Café 5G"]


@pytest.mark.parametrize("name, password, router, answers, comes", [
    ("Home", "right horse", None, True, "online"), ("Home", "right horse", None, False, "joined"), ("Home", "wrong horse", None, True, "refused"),
    ("Hone", "right horse", None, True, "missing"), ("Home", "right horse", "Unknown failure 205", True, "other"), ("Home", "right horse", "Échec", True, "other"),
])
def test_a_board_says_what_it_knows(held, name, password, router, answers, comes):
    board, wire = held
    board.router, board.answers = router, answers
    typed(board, name, password)
    assert board_wifi.join(wire) == comes


def test_a_board_that_is_on_the_wifi_still_has_the_password_looked_at(held):
    board, wire = held
    typed(board)
    assert board_wifi.join(wire) == "online"
    typed(board, password="wrong horse")
    assert board.joined == "Home" and board_wifi.join(wire) == "refused"


def test_no_line_and_no_answer_has_the_password(held, monkeypatch):
    board, wire = held
    typed(board)
    ran, ask = [], board_copy.ask
    monkeypatch.setattr(board_copy, "ask", lambda wire, code, seconds=5: ran.append((code, came := ask(wire, code, seconds))) or came)
    board_wifi.join(wire)
    board.router = "right horse"  # a router can say anything
    assert board_wifi.join(wire) == "other" and len(ran) == 2 and "right horse" not in str(ran)


@pytest.mark.parametrize("name, password", [(ODD, ODD + "x" * 8), ("Open", ""), ("Hex", "ab" * 32)])
def test_what_somebody_typed_arrives_as_it_was(name, password):
    words = {}
    exec(board_wifi.private(name, password).decode(), {}, words)
    assert words == {"WIFI_NAME": name, "WIFI_PASSWORD": password}


@pytest.mark.parametrize("name, password", [("", "long enough"), ("é" * 17, "long enough"), ("Home", "short"), ("Home", "x" * 64), ("Home", "a line\nbreak"), ("Ho\0me", "long enough")])
def test_what_no_wifi_has_is_said_without_repeating_it(name, password):
    with pytest.raises(ValueError) as wrong:
        board_wifi.private(name, password)
    assert not password or password not in str(wrong.value)


def test_a_thing_with_messages_is_online_once_nurb_knows_it(held):
    board, wire = held
    thing = private_line.Thing("k" * 43, "ab" * 32)
    (board.folder / PRIVATE).write_bytes(board_wifi.private("Home", "right horse", thing))
    assert board_wifi.join(wire, messages=True) == "joined", "an answer that says no is none"
    board.knows = thing.key, thing.room
    assert board_wifi.join(wire, messages=True) == "online"
    words = {}
    exec((board.folder / PRIVATE).read_text(), {}, words)
    assert words == {"WIFI_NAME": "Home", "WIFI_PASSWORD": "right horse", "THING_KEY": thing.key, "THING_ROOM": thing.room}


WARM = going_online.sentences("the freezer alarm", {"too_warm": "The freezer is getting warm."})


def test_new_sentences_reach_a_board_whose_password_stays(tmp_path):
    board = Board(fill(tmp_path / "d"))
    go(board, tmp_path, {**CODE, **board_wifi.sentences("0" * 32, WARM)}, private=HOME)
    go(board, tmp_path, {**CODE, **board_wifi.sentences("f" * 32, WARM)}, backup="second", private=KEEP)
    files = on(board)
    assert files[PRIVATE] == HOME and [files[n] for n in files if n.endswith("nurb_list.py")] == [going_online.list_py("f" * 32, WARM).encode()]
    for wrong in ("", "x" * 32, "0" * 33, '0" + open("x")'):
        with pytest.raises(ValueError):
            board_wifi.sentences(wrong, WARM)
