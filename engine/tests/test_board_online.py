"""From the app's own window onto the board: every screen in its turn, on the pretend board, and what may never happen."""

import json
import pathlib
import time
import types

import pytest
from pretend_board import Board, fill
from test_board_link import CODE, KIND, Table, desk, library, until  # noqa: F401
from test_board_update import uf2

from nurb import board_copy, board_kept, board_link, board_listen, board_online, consent, db, going_online, private_line
from nurb.board_copy import NOTHING, PRIVATE
from nurb.board_finding import Trouble
from nurb.platform_support import patiently

THING, LIST = "ab" * 16, "cd" * 16
KEY, ROOM = "k" * 43, "ef" * 32
GOOD = {"network": "Home", "password": "right horse"}


@pytest.fixture
def window(desk, library, monkeypatch):  # noqa: F811
    """The line of a real engine, with the app at its other end."""
    monkeypatch.setattr(going_online, "OPEN", True)
    conn, project, _, told = library
    told["part"] = "Freezer Alarm"
    told["programs"][0] |= {"talks_to": ["relay.nurb.app"], "tells": {"called": "the freezer alarm", "says": [["happy", "The freezer is cold again."]]}, "says": {"happy": "It is cold: {soil}."}, "numbers": {"soil": ["Cold", "V"]}}
    monkeypatch.setattr(board_link, "_circuit", lambda conn, project, device=None: (told, None))
    monkeypatch.setattr(board_link, "circuit_lines", lambda told: [])
    said, table = [], desk.table
    line = private_line.Line(board_online.Online(desk).kinds(), said.append)
    table.board.knows = KEY, ROOM

    def ask(**asked):
        said.clear()
        line.answer(json.dumps({"back": "a1", **asked}))
        return json.loads(said[0].split(" ", 2)[2])

    it = types.SimpleNamespace(ask=ask, line=line, said=None, about={"project": project, "board": "clue", "thing": THING, "list": LIST}, all=[])

    def look(kind="wifi", **about):
        it.said = ask(what="look", kind=kind, about={**it.about, **about})
        return it.said.get("shows") or it.said["no"]

    def press(act, thing=True, tested=None, **words):
        given = {"thing": {"key": KEY, "room": ROOM}} if thing and "password" in words else {"tested": tested} if tested else {}
        it.said = ask(what="do", ticket=it.said["ticket"], act=act, words=words, **given)
        it.all.append(json.dumps(it.said))
        return it.said.get("shows") or it.said.get("no")

    it.look, it.press = look, press
    it.words = lambda: (table.board.folder / PRIVATE).read_text(encoding="utf-8") if (table.board.folder / PRIVATE).exists() else None
    yield it


def test_from_the_password_to_online_and_the_next_version_without_typing(window, desk, library, capfd):  # noqa: F811
    conn, project, *_ = library
    first = window.look()
    assert first["title"] == "Connect your freezer alarm to your Wi-Fi" and first["fields"][0]["heard"]["names"] == ["Home", "Next door"]
    assert (desk.table.board.folder / "code.py").read_text() == "print('mine')", "looking changes nothing"
    assert window.press("connect", **GOOD)["title"] == "Your freezer alarm is online" and window.said["key"] is True
    assert "right horse" in window.words() and KEY in window.words()
    folder = next(p for p in desk.table.board.folder.iterdir() if p.name.startswith("nurb_") and p.is_dir())
    listed = {}
    exec((folder / "nurb_list.py").read_text(), listed)
    assert listed["LIST"] == LIST and listed["SAYS"] == ("happy",)
    assert window.press("test", tested={"came": "sent", "phones": 2})["title"] == "The test message is on its way"
    assert until(desk, project, "running")["wifi"] is True, "with its list of sentences it is still this version"
    # A newer version: a press, and nobody types.
    db.add_revision(conn, db.programs_of(conn, project)[0]["id"], CODE + "# newer\n")
    until(desk, project, "newer_here")
    again = window.look()
    assert again["title"] == "Put the code on your freezer alarm?" and "fields" not in again
    was = window.words()
    assert window.press("keep")["title"] == "Your freezer alarm is online" and window.words() == was and "key" not in window.said
    until(desk, project, "running")
    # Another thing needs another key, so it is typed anew.
    assert "fields" in window.look(thing="12" * 16)
    heard = capfd.readouterr()
    assert "right horse" not in "".join(window.all) + heard.out + heard.err and KEY not in "".join(window.all) + heard.out + heard.err
    kept = pathlib.Path(db.home())
    assert not any(word in p.read_bytes() for p in kept.rglob("*") if p.is_file() for word in (b"right horse", KEY.encode(), b"Next door"))


def test_a_word_of_the_designs_own_is_asked_for_with_the_designs_question(window, desk, library):  # noqa: F811
    conn, project, _, told = library
    db.add_revision(conn, db.programs_of(conn, project)[0]["id"], CODE + "import nurb_private\nplace = nurb_private.PLACE\n")
    assert "what to ask the person for it" in window.look(), "without a question nobody knows what to type"
    told["programs"][0]["asks"] = {"PLACE": "Which town is it for?"}
    first = window.look()
    assert first["fields"][2] == {"name": "PLACE", "label": "Which town is it for?"} and "sends your answer there" in json.dumps(first["after"])
    assert window.press("connect", **GOOD, PLACE=" ") == "Something is still empty." or window.said["shows"]["fields"][2]["wrong"]
    window.look()
    # Nothing typed is kept, so all of it is asked for again.
    again = window.press("connect", network="Home", password="wrong horse", PLACE="Köln")
    assert [field["name"] for field in again["fields"]] == ["network", "password", "PLACE"] and "seem right" in again["fields"][1]["wrong"] and "Köln" not in json.dumps(again)
    assert "is online" in window.press("connect", **GOOD, PLACE='Köln "Süd"')["title"]
    words = {}
    exec(window.words(), words)
    assert words["PLACE"] == 'Köln "Süd"' and window.words().splitlines()[1].startswith("WIFI_PASSWORD") and "Köln" not in "".join(window.all)
    # Another name for the network leaves it where it is.
    window.look()
    window.press("another")
    window.press("connect", network="Home 5G", password="right horse", PLACE="Bonn")
    assert "is online" in window.press("use")["title"] and 'PLACE = "Bonn"' in window.words()


def test_what_the_board_says_of_the_internet_stays_known_and_a_wrong_password_is_not_kept(window, desk, library):  # noqa: F811
    _, project, *_ = library
    assert until(desk, project, "ready")["called"] == ("freezer alarm", "alarm")
    window.look()
    window.press("connect", **GOOD)
    until(desk, project, "running")
    board = desk.table.board
    assert "online" not in desk.state(project)

    def hears(word):
        board.out += f"nurb online {word}\r\n".encode()
        end = time.monotonic() + 5
        while desk.state(project).get("online") != word:
            assert time.monotonic() < end
            time.sleep(0.05)

    hears("yes")
    assert window.look()["title"] == "Put the code on your freezer alarm?"
    until(desk, project, "running")
    for word in ("wrong_password", "refused"):
        hears(word)
        assert "fields" in window.look(), word
        end = time.monotonic() + 5
        while "online" in until(desk, project, "running"):  # it started anew, and says it again
            assert time.monotonic() < end
            time.sleep(0.05)


def test_a_test_message_later_on(window, desk, library):  # noqa: F811
    _, project, *_ = library
    assert "on the board first" in window.look("wifi_online")
    window.look()
    window.press("connect", **GOOD)
    until(desk, project, "running")
    assert window.look("wifi_online")["title"] == "Your freezer alarm is online"
    # nurb.app hasn't heard from it for a while, so the board says hello first.
    board = desk.table.board
    board.day = None
    assert window.press("test", tested={"came": "quiet", "phones": 0})["title"] == "Your freezer alarm is online" and board.day
    assert window.press("test", tested={"came": "sent", "phones": 1})["title"] == "The test message is on its way"
    window.look("wifi_online")
    board.answers = False
    assert "not online yet" in window.press("test", tested={"came": "quiet", "phones": 0})["title"]


def test_what_the_app_asks_a_phone_about(window, desk, library):  # noqa: F811
    _, project, _, told = library
    assert desk.offers(project, "clue") == {"project": project, "board": "clue", "name": "Freezer alarm", "called": "the freezer alarm", "says": ["The freezer is cold again."]}
    told["programs"][0] |= {"talks_to": ["api.open-meteo.com"], "tells": None}
    assert desk.offers(project, None) is None


def test_every_way_it_can_go_wrong_has_a_way_on(window, desk):  # noqa: F811
    board = desk.table.board
    window.look()
    assert window.press("connect", network="Home", password="short")["fields"][1]["wrong"] == "A Wi-Fi password has 8 to 63 letters." and window.words() is None
    assert window.press("connect", network="é" * 17, password="right horse")["fields"][0]["wrong"].startswith("A Wi-Fi name")
    no = window.press("connect", network="Home", password="wrong horse")
    assert no["title"] == "The password doesn’t seem right" and "Home" in no["fields"][0]["label"]
    assert window.press("connect", password="short")["fields"][0]["wrong"].startswith("A Wi-Fi password")
    board.router = "Unknown failure 205"
    assert window.press("connect", password="right horse")["title"] == "Your alarm didn’t get online"
    board.router, board.answers = None, False
    assert "not online yet" in window.press("retry")["title"]
    board.answers = True
    assert "is online" in window.press("retry")["title"]


def test_a_name_is_changed_beside_the_password_that_is_there(window, desk):  # noqa: F811
    window.look()
    fast = window.press("connect", network="Home 5G", password="right horse")
    assert fast["title"] == "Your alarm can’t find “Home 5G”" and [b["act"] for b in fast["buttons"]] == ["rename", "use"]
    assert "fields" in window.press("rename")
    assert window.press("look", network="Hone")["fields"][0]["value"] == "Hone" and 'WIFI_NAME = "Hone"' in window.words()
    assert window.press("look", network="é" * 17)["fields"][0]["wrong"].startswith("A Wi-Fi name")
    assert "is online" in window.press("look", network="Home")["title"]
    window.look()
    window.press("another")
    window.press("connect", network="Home 5G", password="right horse")
    assert "is online" in window.press("use")["title"] and window.words().count("\n") == 4
    window.look()
    window.press("another")
    window.press("connect", network="Cabin", password="right horse")
    assert window.press("anyway", network='My "Cabin"') is None and r'"My \"Cabin\""' in window.words() and "right horse" in window.words()


def test_what_changed_since_the_look_is_not_what_goes_on(window, desk, library, monkeypatch):  # noqa: F811
    conn, project, *_ = library
    window.look()
    db.add_revision(conn, db.programs_of(conn, project)[0]["id"], CODE + "# newer\n")
    assert "changed since you saw this" in window.press("connect", **GOOD) and window.words() is None and window.said["key"] is False
    # And also in the last moment, when the whole new version is there already.
    window.look()
    real = consent.bundle

    def later(*given):
        if (desk.table.board.folder / "code.py").read_bytes() == NOTHING:
            return {**real(*given), "hash": "another"}
        return real(*given)

    monkeypatch.setattr(consent, "bundle", later)
    assert "has changed since you said yes" in window.press("connect", **GOOD) and window.words() is None
    assert (desk.table.board.folder / "code.py").read_bytes() == NOTHING


def test_somebody_who_stops_it_gets_no_password_on_the_board(window, desk):  # noqa: F811
    window.look()
    real = desk._put

    def put(*given):
        given[-1].stop.set()
        return real(*given)

    desk._put = put
    assert "You stopped it" in window.press("connect", **GOOD) and window.words() is None


def test_whatever_goes_wrong_the_board_runs_on_and_nurb_is_free(window, desk, monkeypatch):  # noqa: F811
    window.look()
    window.press("connect", network="Cabin", password="right horse")
    board = desk.table.board
    for wrong in (OSError(5, "right horse"), ValueError("right horse"), Trouble("busy", "It stopped answering.")):
        def fails(*given, wrong=wrong):
            raise wrong

        with monkeypatch.context() as patch:
            patch.setattr(board_copy, "reword", fails)
            said, ran = window.press("anyway", network="Barn"), len(board.ran)
        assert "horse" not in said and desk.job is None and board.mode == "running" and board.ran[-1].startswith("nurb_") and ran
        window.look()
        window.press("another")
        window.press("connect", network="Cabin", password="right horse")


def test_another_board_that_a_test_has_stopped_starts_again_first(window, desk, monkeypatch):  # noqa: F811
    desk.stopped, rested = "ANOTHER", []
    monkeypatch.setattr(desk, "rest", lambda: rested.append(desk.stopped) or setattr(desk, "stopped", None))
    window.look()
    assert rested == ["ANOTHER"]


def test_a_board_that_is_slow_to_stop_isnt_asked_what_it_hears(window, desk, monkeypatch):  # noqa: F811
    """The app waits 20 seconds for the first screen, and it is worth more than the list."""
    asked = []
    monkeypatch.setattr(board_link.board_wifi, "hear", lambda wire, seconds: asked.append(seconds) or ["Home"])
    program = desk.goes(window.about["project"], "clue")
    assert desk.hears(window.about["project"], program["board"], desk.table.board.uid, 0) == [] and asked == []
    assert desk.hears(window.about["project"], program["board"], desk.table.board.uid) == ["Home"] and asked == [8]


def test_a_board_with_a_password_gets_nothing_from_an_agent_and_nothing_but_the_window_gives_it_one(window, desk, library):  # noqa: F811
    _, project, _, told = library
    for by in ("person", "agent"):
        with pytest.raises(Trouble) as wrong:
            desk.load(project, by)
        assert wrong.value.why == "private"
    window.look()
    window.press("connect", **GOOD)
    told["programs"][0]["talks_to"] = []
    with pytest.raises(Trouble) as wrong:
        desk.load(project, "agent")
    assert wrong.value.why == "press" and "right horse" in window.words()
    desk.load(project, "person")
    assert window.words() is None and "private" not in board_link._known()[desk.table.board.uid]
    desk.load(project, "agent")


def test_only_what_the_design_names_is_heard_of_a_board_with_a_password(window, desk, library):  # noqa: F811
    _, project, *_ = library
    window.look()
    window.press("connect", **GOOD)
    until(desk, project, "running")
    board = desk.table.board
    board.out += b"right horse\r\nnurb soil=1.50 state=happy pass=1234\r\nnurb soil=right state=horse\r\nnurb clock 12:34\r\n"
    board.out += b'Traceback (most recent call last):\r\n  File "/right/horse.py", line 3, in horse\r\nRightHorse: right horse\r\n'
    until(desk, project, "stopped")
    seen = json.dumps([desk.log(), desk.look(project), desk.state(project)])
    assert '"1.50"' in seen and not any(word in seen for word in ("horse", "right", "1234", "12:34"))
    # The same board on a computer that knows nothing of it.
    desk._let_go()
    patiently((pathlib.Path(db.home()) / "boards.json").unlink)  # the desk may just be reading it, and then Windows says no
    assert desk._may(board.uid) == {}


def test_what_may_be_told_is_a_number_or_a_word_of_the_design():
    may = {"rev": "0" * 8, "files": ["alarm.py"], "numbers": ["t"], "says": ["too warm"]}
    only = lambda event: board_listen.only(event, may)  # noqa: E731
    assert only({"is": "values", "values": {"t": "-3.5", "state": "too_warm?"}}) == {"is": "values", "values": {"t": "-3.5", "state": "too warm"}}
    for value in ("nan", "1e5", "12345678", "1.23456", "٣", "1 2"):
        assert only({"is": "values", "values": {"t": value}})["values"] == {}
    assert only({"is": "running", "rev": "1" * 8}) == {"is": "running"} and only({"is": "running", "rev": "0" * 8})["rev"] == "0" * 8
    at = {"file": "alarm.py", "line": 3, "in": "secret"}
    assert only({"is": "error", "kind": "OSError", "said": "x", "at": at, "frames": [at]}) == {"is": "error", "kind": "OSError", "said": "", "at": {**at, "in": None}, "frames": []}
    assert only({"is": "online", "how": "no_wifi"}) == {"is": "online", "how": "no_wifi"}
    assert only({"is": "said", "line": "x"}) is None and only({"is": "clock", "time": "12:34"}) is None
    assert only({"is": "safe_mode", "why": "hang", "said": "x"}) == {"is": "safe_mode", "why": "hang", "said": ""}


def test_taking_it_off(window, desk, library):  # noqa: F811
    _, project, *_ = library
    assert "There is no Wi-Fi password" in window.look("wifi_off")
    window.look()
    window.press("connect", **GOOD)
    assert "Take your Wi-Fi off the alarm?" == window.look("wifi_off")["title"]
    assert window.press("off")["title"] == "Your Wi-Fi is off the alarm" and window.words() is None
    assert (desk.table.board.folder / "code.py").read_bytes() == NOTHING and "private" not in board_link._known()[desk.table.board.uid]
    assert until(desk, project, "ready")["wifi"] is False and "fields" in window.look()


@pytest.mark.parametrize("about", [None, [], {}, {"project": 5}, {"thing": "x"}, {"list": LIST + "0"}, {"thing": None}, {"project": "none"}, {"board": "other"}])
def test_nonsense_is_refused_in_words(window, about):
    said = window.ask(what="look", kind="wifi", about={**window.about, **about} if isinstance(about, dict) and about else about)
    assert "shows" not in said and said["no"].endswith(".")


def test_somebody_elses_program_is_called_that(window, library):  # noqa: F811
    conn, project, *_ = library
    row = db.programs_of(conn, project)[0]["id"]
    conn.execute("UPDATE part_revisions SET note = ? WHERE part_id = ?", (db.CAME_IN, row))
    assert "needs your yes" in window.look()
    given = consent.bundle(conn, project, "thirsty", {"soil": "board.P1"})
    consent.give(conn, project, "thirsty", {"soil": "board.P1"}, given["hash"])
    assert "Somebody else wrote its program." in json.dumps(window.look())


def test_all_of_it_is_closed_until_going_online_is(window, desk, library, monkeypatch):  # noqa: F811
    monkeypatch.setattr(going_online, "OPEN", False)
    assert "nothing to type" in window.look()
    desk.load(library[1], "person")


def test_no_copy_of_a_whole_memory_has_a_password():
    words = b'WIFI_NAME = "Home"\nWIFI_PASSWORD = "right horse"\n'
    blocks = bytearray(uf2(4, 0xADA52840))
    assert not board_kept.holds_words(bytes(blocks)) and board_kept.holds_words(b"\xff" * 5000 + words) and not board_kept.holds_words(b"")
    assert not board_kept.holds_words(b'an example: WIFI_PASSWORD = "yours"')
    flash = (b"\0" * 230 + words).ljust(1024, b"\0")  # it starts in one block and ends in the next
    for n in range(4):
        blocks[n * 512 + 32:n * 512 + 288] = flash[n * 256:n * 256 + 256]
    assert board_kept.holds_words(bytes(blocks))


def test_a_board_that_is_online_keeps_its_buttons_when_going_online_is_closed_again(window, desk, library, monkeypatch):  # noqa: F811
    _, project, _, told = library
    window.look()
    window.press("connect", **GOOD)
    assert until(desk, project, "running")["connects"] is True
    monkeypatch.setattr(going_online, "OPEN", False)
    # What nurb says then of every program that goes online.
    told["findings"] = [{"severity": "fail", "rule": "no_wifi", "plain": "nurb can't take a board online yet."}]
    # The same code runs on it as before, and nothing says that it changed.
    now = until(desk, project, "running")
    assert now["wifi"] is True and "connects" not in now and now["called"] == ("freezer alarm", "alarm")
    assert desk.offers(project, "clue")["name"] == "Freezer alarm"
    assert window.look("wifi_online")["title"] == "Your freezer alarm is online"
    assert window.press("test", tested={"came": "sent", "phones": 1})["title"] == "The test message is on its way"
    window.look("wifi_online")
    assert window.press("test", tested={"came": "quiet", "phones": 0})["title"] == "Your freezer alarm is online", "it says hello once more"
    # Nothing new is connected.
    assert window.look("wifi") == "nurb can't take a board online yet."
    assert window.look("wifi_off")["title"] == "Take your Wi-Fi off the alarm?"
    assert window.press("off")["title"] == "Your Wi-Fi is off the alarm" and window.words() is None
    end = time.monotonic() + 10
    while "wifi" in (now := desk.state(project)):
        assert time.monotonic() < end, now
        time.sleep(0.05)
    with pytest.raises(Trouble):
        desk.offers(project, "clue")


def test_when_it_is_closed_a_refused_board_asks_for_no_new_password(window, desk, library, monkeypatch):  # noqa: F811
    window.look()
    window.press("connect", **GOOD)
    until(desk, library[1], "running")
    monkeypatch.setattr(going_online, "OPEN", False)
    desk.table.board.air["Home"] = "another by now"
    window.look("wifi_online")
    said = window.press("test", tested={"came": "quiet", "phones": 0})
    assert said["title"] == "Your alarm didn’t get online" and "fields" not in said
