"""A password on its way to a board: no other program ever runs beside it, it is in no copy and no line, and what a board
says about its Wi-Fi is what it knows."""

import pytest
from pretend_board import Board, fill
from test_board_copy import CODE, NEXT, ONE, TWO, go, on, pull

from nurb import board_copy, board_wifi, private_line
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
    assert seen == [(NOTHING, False)] and on(board)[PRIVATE] == HOME and board.ran[-1] == ONE
    assert not any(PRIVATE_PART in name or board_copy.PART == name for name in on(board))


def test_when_the_yes_is_no_longer_to_this_nothing_private_goes_on(tmp_path):
    board = Board(fill(tmp_path / "d"))

    def last():
        raise Trouble("changed", "The program has changed since you said yes.")

    with pytest.raises(Trouble, match="Until then the board does nothing") as wrong:
        go(board, tmp_path, private=HOME, last=last)
    assert wrong.value.why == "changed" and PRIVATE not in on(board) and board_copy.running(Drive(board.folder)) is None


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


@pytest.mark.parametrize("before, new", [(None, HOME), (HOME, board_wifi.private("Home", "other horse")), (HOME, None)])
def test_a_cable_pulled_at_any_moment_never_starts_a_program_beside_a_password_that_isnt_its_own(tmp_path, monkeypatch, before, new):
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


def test_taking_it_off_leaves_a_board_that_does_nothing(tmp_path):
    board = Board(fill(tmp_path / "d"))
    go(board, tmp_path, private=HOME)
    with pytest.raises(Trouble) as wrong:
        board_copy.take_off(board.wire(), Drive(board.folder), "ANOTHER")
    assert wrong.value.why == "swapped" and PRIVATE in on(board)
    board_copy.take_off(board.wire(), Drive(board.folder), board.uid)
    assert PRIVATE not in on(board) and on(board)["code.py"] == NOTHING and board_copy.running(Drive(board.folder)) is None
    assert not board_copy.somebodys(Drive(board.folder))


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


def test_new_sentences_reach_a_board_whose_password_stays(tmp_path):
    board = Board(fill(tmp_path / "d"))
    go(board, tmp_path, {**CODE, **board_wifi.sentences("0" * 32)}, private=HOME)
    go(board, tmp_path, {**CODE, **board_wifi.sentences("f" * 32)}, backup="second", private=KEEP)
    files = on(board)
    assert files[PRIVATE] == HOME and [files[n] for n in files if n.endswith("nurb_list.py")] == [b'LIST = "' + b"f" * 32 + b'"\n']
    for wrong in ("", "x" * 32, "0" * 33, '0" + open("x")'):
        with pytest.raises(ValueError):
            board_wifi.sentences(wrong)
