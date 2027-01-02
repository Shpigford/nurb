"""Hold BOOT, press RST, let go: a pretend board that goes and comes back as somebody presses, and what nurb makes of it."""

import pathlib
import threading
import time

import pytest
from pretend_board import Board, fill
from test_board_esp import OPEN, Tool, image
from test_board_link import library  # noqa: F401
from test_board_which import PRUSA, THING, until

from nurb import board_esp, board_link, board_tools, known_parts
from nurb.board_book import BOARDS
from nurb.board_finding import Found, Port, Trouble
from nurb.board_press import JTAG, Press, by_press

S2, S3 = "lolin_s2_mini", "espressif_esp32s3_devkitc_1_n8r8"
OTG = Port("/dev/rom", (0x303A, 0x0002), "0")
ROM = Port("/dev/jtag", JTAG, "AA:BB")
MINE = Port("/dev/mine", (0x1234, 0x0001), "77")


def after(*looks):
    press = Press()
    for ports in looks:
        press.look(ports)
    return press


def test_which_boards_need_it():
    kinds = [kind for kind in BOARDS if by_press(kind)]
    assert len(kinds) == 126 and {BOARDS[kind]["chip"] for kind in kinds} == {"esp32s2", "esp32s3"} and S2 in kinds and S3 in kinds


def test_only_a_port_that_came_while_somebody_pressed_is_opened():
    assert after([MINE], [], [OTG]).found == OTG and after([], [ROM]).found == ROM
    assert after([ROM]).found is None, "it was there before, so it can be anything"
    assert after([ROM], [], [ROM]).found == ROM
    assert after([], [OTG, ROM]).found is None, "two at once"
    assert after([THING], [THING, PRUSA]).told() == {"step": "hold", "again": 0}


def test_what_the_page_says_when_it_doesnt_work():
    press = after([MINE], [], [MINE])
    assert press.told() == {"step": "hold", "again": 1, "hint": "order"}, "only RST was pressed"
    for _ in range(2):
        press.look([])
        press.look([MINE])
    assert press.told()["hint"] == "one"
    late = after([MINE])
    for seconds, hint in ((20, None), (31, "normal"), (121, "one"), (241, "chat")):
        late.since = time.monotonic() - seconds
        assert late.told().get("hint") == hint


@pytest.fixture
def desk(library, tmp_path, monkeypatch):  # noqa: F811
    library[3]["devices"][0].update(name="S2 Mini", runs=S2)
    monkeypatch.setattr(board_link, "PATIENT", 0.2)
    monkeypatch.setattr(board_link, "_circuit", lambda conn, project, device=None: (None, None))
    monkeypatch.setattr(board_tools, "fetch", lambda it, folder, what: image("esp32s2"))
    tool = Tool(S2, memory=BOARDS[S2]["flash"], says=OPEN)
    board = Board(fill(tmp_path / "after", board=S2, code='print("Hello World!")'), board=S2)
    ports, words = [MINE], []

    def look():
        if not it.runs:
            return []
        board.look()
        return [Found("python", Port("/dev/py", BOARDS[S2]["runs"][0], board.uid), S2, str(board.folder), False, (11, 0, 1))]

    def run(name, given, folder, seconds):
        words.append(given)
        at = given.index("--port") + 1
        assert given[at] == OTG.device, "nurb opened another port"
        worked = tool(name, [*given[:at], "/dev/a", *given[at + 1:]], folder, seconds)
        it.runs = it.runs or "watchdog-reset" in given and it.wakes
        return worked

    monkeypatch.setattr(board_esp.install, "__defaults__", (*board_esp.install.__defaults__[:-1], run))
    it = board_link.Desk(library[2], look=look, wire=lambda port: board.wire(), ports=lambda: list(ports))
    it.project, it.tool, it.plugged, it.words, it.runs, it.wakes = library[1], tool, ports, words, False, True
    yield it
    it.close()


class Person(threading.Thread):
    """Reads what the page would show, and does one thing after the other."""

    def __init__(self, desk, *does):
        super().__init__(daemon=True)
        self.desk, self.does, self.saw = desk, does, []
        self.start()

    def run(self):
        for wants, act in self.does:
            while not wants((self.desk.job or {}).get("buttons") or {}):
                time.sleep(0.02)
            self.saw.append(dict(self.desk.job["buttons"]))
            act()


def plug(desk, *steps):
    def act():
        for ports in steps:
            time.sleep(0.4)
            desk.plugged[:] = ports

    return act


def test_from_the_buttons_to_running_code(desk):
    now = until(desk, lambda now: now["state"] == "press")
    assert "BOOT" in now["says"] and now["board"] == BOARDS[S2]["name"]
    with pytest.raises(Trouble) as wrong:
        desk.load(desk.project, "agent")
    assert wrong.value.why == "press"
    opened = []
    person = Person(
        desk, (lambda b: b.get("step") == "hold", plug(desk, [], [MINE])),
        (lambda b: b.get("again") == 1, lambda: (opened.extend(desk.words), plug(desk, [], [OTG])())),
    )
    done = desk.load(desk.project, "person")
    assert not opened, "nothing is opened while it only started again"
    assert person.saw == [{"step": "hold", "again": 0}, {"step": "hold", "again": 1, "hint": "order"}]
    assert done["stopped"] is None and pathlib.Path(done["copy"], "program.bin").stat().st_size == BOARDS[S2]["flash"] << 20
    assert all(given[given.index("--before") + 1] == "no-reset" for given in desk.words) and "watchdog-reset" in desk.words[-1]
    assert until(desk, lambda now: now["state"] == "running")


def test_a_board_that_waits_for_one_more_press(desk, monkeypatch):
    monkeypatch.setattr(board_link, "STARTS", 0.3)
    desk.wakes = False
    until(desk, lambda now: now["state"] == "press")
    person = Person(desk, (lambda b: b.get("step") == "hold", plug(desk, [OTG])), (lambda b: b.get("step") == "start", lambda: setattr(desk, "runs", True)))
    assert desk.load(desk.project, "person")["rev"] and person.saw[-1] == {"step": "start"}


def test_going_back_ends_the_waiting(desk):
    until(desk, lambda now: now["state"] == "press")
    Person(desk, (lambda b: b, lambda: (desk.leave("another project"), time.sleep(0.5), desk.plugged.append(THING), desk.leave(desk.project))))
    with pytest.raises(Trouble) as wrong:
        desk.load(desk.project, "person")
    assert wrong.value.why == "left" and not desk.words and THING in desk.plugged, "only its own page ends it"
    assert "last" not in until(desk, lambda now: now["state"] == "press")


def test_an_s3_whose_number_says_nothing_yet(desk):
    """The S3 has this number with any program. When the tool gets no answer, it was only started again."""
    desk.tool.buttons = float("inf")
    until(desk, lambda now: now["state"] == "press")
    Person(desk, (lambda b: b.get("step") == "hold", plug(desk, [OTG])), (lambda b: b.get("again") == 1, lambda: desk.leave(desk.project)))
    with pytest.raises(Trouble) as wrong:
        desk.load(desk.project, "person")
    assert wrong.value.why == "left" and not desk.tool.wrote


def test_an_agent_hears_that_somebody_presses_it_once():
    said = known_parts.board_page(S2)
    assert "holds its BOOT button" in said and "website" not in said
