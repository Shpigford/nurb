"""Which port is it? A 3D printer hangs on the same kind of USB chip, and nobody may ever open its port."""

import time

import pytest
from pretend_board import Board, fill
from test_board_link import CODE, library  # noqa: F401

from nurb import board_link, db
from nurb.board_finding import Port, Trouble
from nurb.board_which import GAP, Which

KIND = "doit_esp32_devkit_v1"
CHIP = (0x1A86, 0x7523)
ESP, THING = Port("/dev/a", CHIP, ""), Port("/dev/b", CHIP, "")
PRUSA = Port("/dev/c", (0x2C99, 0x0002), "X1", "Original Prusa MK3")
CLUE = Port("/dev/d", (0x239A, 0x8072), "4C5E")


def after(*looks):
    which = Which()
    for ports in looks:
        which.look(ports)
    return which


def step(*looks):
    return (after(*looks).told() or {}).get("step")


def test_the_cable_that_goes_and_comes_back_is_asked_about():
    assert step([]) is None and step([CLUE]) is None, "a board with a number of its own is none of this"
    assert after([ESP, THING]).told() == {"step": "pull", "which": 0, "things": 2, "printer": False}
    assert after([ESP, THING], [THING]).told() == {"step": "push", "which": 0, "things": 2, "printer": False}
    which = after([ESP, THING], [THING], [ESP, THING])
    assert which.told() == {"step": "yes", "which": 1, "things": 2, "printer": False}
    assert which.yes(1) == ESP and which.mine == ESP
    # Linux gives the next free name.
    assert after([ESP, THING], [THING], [THING, Port("/dev/e", CHIP, "")]).yes(1).device == "/dev/e"


def test_one_that_is_plugged_in_while_nurb_looks_needs_no_second_time():
    which = after([THING], [THING, ESP])
    assert which.told() == {"step": "yes", "which": 1, "things": 2, "printer": False, "new": True} and which.yes(1) == ESP


def test_the_yes_ends_with_the_cable_and_is_only_to_what_was_asked():
    which = after([ESP, THING], [THING], [ESP, THING])
    which.yes(1)
    which.look([THING])
    assert which.mine is None and which.told()["step"] == "push"
    which.look([ESP, THING])
    assert which.told()["which"] == 2
    with pytest.raises(Trouble):
        which.yes(1)
    which.look([THING])
    with pytest.raises(Trouble):
        which.yes(2)
    assert which.mine is None


def test_what_says_nothing_about_one_cable():
    assert step([ESP, THING], [], [ESP, THING]) == "pull", "a hub, or a computer that slept"
    assert step([ESP, THING], [THING], [THING, Port("/dev/f", (0x10C4, 0xEA60), "")]) == "push", "something else was switched on meanwhile"
    which = after([ESP, THING], [THING], [ESP, THING])
    which.at -= GAP + 1
    which.look([ESP, THING])
    assert which.told()["step"] == "pull", "nobody looked for a while"
    which = after([ESP, THING], [THING], [ESP, THING])
    which.again()
    assert which.told()["step"] == "pull"


def test_a_printer_that_says_so_is_never_offered():
    assert after([ESP, PRUSA]).told() == {"step": "pull", "which": 0, "things": 1, "printer": True}
    assert step([PRUSA]) is None
    which = after([ESP, PRUSA], [ESP])
    assert which.told()["step"] == "printer"
    which.look([ESP, PRUSA])
    assert which.told()["step"] == "pull"


class Bench:
    """What is plugged in, and which ports were opened."""

    def __init__(self, tmp_path, **more):
        self.board = Board(fill(tmp_path / "esp", code="print('mine')", board=KIND), board=KIND, serial=True, **more)
        self.ports, self.opened = [ESP, THING], []

    def wire(self, port):
        self.opened.append((port.device, port.still))
        assert port.device == ESP.device, "that was the printer"
        return self.board.wire()


@pytest.fixture
def desk(library, tmp_path, monkeypatch):  # noqa: F811
    monkeypatch.setattr(board_link, "_circuit", lambda conn, project: (None, {"devices": {"clue": {"face": {"color": "black"}}}}))
    library[3]["devices"][0].update(name="ESP32", runs=KIND)
    bench = Bench(tmp_path)
    it = board_link.Desk(library[2], look=lambda: [], wire=bench.wire, ports=lambda: list(bench.ports))
    it.bench, it.project, it.conn = bench, library[1], library[0]
    yield it
    it.close()


def until(desk, ok, seconds=10):
    end = time.monotonic() + seconds
    while not ok(now := desk.state(desk.project)):
        assert time.monotonic() < end, now
        time.sleep(0.05)
    return now


def show(desk):
    """The person pulls the cable, pushes it in again, and says yes."""
    until(desk, lambda now: now.get("step") == "pull")
    desk.bench.ports.remove(ESP)
    until(desk, lambda now: now.get("step") == "push")
    desk.bench.ports.append(ESP)
    n = until(desk, lambda now: now.get("step") == "yes")["which"]
    assert not desk.bench.opened, "nothing is opened before the yes"
    assert desk.connect(desk.project, n) == {"ok": True}


def test_from_two_cables_to_live_values(desk):
    with pytest.raises(Trouble) as wrong:
        desk.load(desk.project, "person")
    assert wrong.value.why == "which"
    assert (now := until(desk, lambda now: now["state"] == "which"))["board"] == "ESP32 Devkit V1" and now["color"] == "black"
    show(desk)
    now = until(desk, lambda now: now["state"] == "ready")
    assert now["theirs"] and now["pressed"] is False and now["version"] == "11.0.1"
    with pytest.raises(Trouble) as wrong:
        desk.load(desk.project, "agent")
    assert wrong.value.why == "press"
    done = desk.load(desk.project, "person")
    assert done["stopped"] is None and done["copy"]
    assert until(desk, lambda now: now["state"] == "running")["values"] == {"soil": "1.42", "state": "happy"}
    db.add_revision(desk.conn, db.programs_of(desk.conn, desk.project)[0]["id"], CODE + "# newer\n")
    until(desk, lambda now: now["state"] == "newer_here")
    desk.load(desk.project, "agent")
    until(desk, lambda now: now["state"] == "running")
    assert desk.bench.opened == [(ESP.device, True)], "one line for all of it, and never the other port"
    # Out and in again: it still has the code, and still needs a yes.
    desk.bench.ports.remove(ESP)
    desk.bench.board.plugged = False
    until(desk, lambda now: now.get("step") == "push")
    desk.bench.board = Board(desk.bench.board.folder, board=KIND, serial=True)
    desk.bench.ports.append(ESP)
    n = until(desk, lambda now: now.get("step") == "yes")["which"]
    assert len(desk.bench.opened) == 1
    desk.connect(desk.project, n)
    assert until(desk, lambda now: now["state"] == "running")["pressed"]


def test_a_no_starts_over_and_opens_nothing(desk):
    until(desk, lambda now: now.get("step") == "pull")
    desk.bench.ports.remove(THING)
    until(desk, lambda now: now.get("step") == "push")
    desk.bench.ports.append(THING)
    until(desk, lambda now: now.get("step") == "yes")
    desk.not_that(desk.project)
    until(desk, lambda now: now.get("step") == "pull")
    assert not desk.bench.opened


def test_a_cable_pulled_during_the_copy_ends_the_yes(desk):
    show(desk)
    until(desk, lambda now: now["state"] == "ready")
    desk.bench.board.steps, desk.bench.board.cut = 0, 5
    with pytest.raises(Trouble) as wrong:
        desk.load(desk.project, "person")
    assert wrong.value.why == "gone" and desk.which.mine is None and desk.met is None
    desk.bench.ports.remove(ESP)
    assert "last" not in until(desk, lambda now: now.get("step") == "push")


def test_one_that_doesnt_speak_circuitpython_gets_nothing(desk, monkeypatch):
    from nurb import board_copy

    quick = board_copy._until
    monkeypatch.setattr(board_copy, "_until", lambda w, words, s: quick(w, words, min(s, 0.03)))
    desk.bench.board.deaf = True
    show(desk)
    assert until(desk, lambda now: now["state"] != "working")["state"] == "needs_python"
    with pytest.raises(Trouble, match="can't put that on it yet"):
        desk.load(desk.project, "person")


def test_it_is_let_go_of_later_than_others_and_then_it_is_asked_again(desk, monkeypatch):
    monkeypatch.setattr(board_link, "LEASE", 0.3)
    monkeypatch.setattr(board_link, "HOLDS", 2)
    show(desk)
    time.sleep(1.5)
    assert desk.met
    end = time.monotonic() + 6
    while desk.met:
        assert time.monotonic() < end
        time.sleep(0.05)
    assert desk.which.mine is None and desk.wire is None
