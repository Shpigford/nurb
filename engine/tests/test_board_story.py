"""What a board told lately, and the plant's own program saying it on a pretend CLUE."""

import builtins
import pathlib
import sys
import types

import pytest

from nurb import board_story, programs
from nurb.board_listen import Listener
from nurb.board_story import FIRST, LOOSE, Story

CODE = pathlib.Path(__file__).parents[1] / "examples" / "electronics" / "plant" / "code"
HOUR = 3600


def line(**values):
    return {"is": "values", "values": {k: str(v) for k, v in values.items()}}


def test_a_drink_is_told_only_when_the_count_was_heard_going_up():
    s = Story("p")
    assert s.feed(1000, line(soil=2.0, state="thirsty", drinks=0)) is None
    assert s.feed(1010, line(soil=2.0, state="drinking", drinks=1, drank=2.0)) == FIRST
    assert s.feed(1020, line(soil=1.6, state="happy", drinks=1, drank=2.0)) is None
    # The cable was out for an hour. It drank meanwhile, and nobody knows when.
    s.feed(1020 + HOUR, line(soil=1.5, state="happy", drinks=2, drank=2.0))
    told = s.told(1020 + HOUR)
    assert [it["is"] for it in told["happened"]] == ["drink"] and told["drinks"] == [1010]
    assert [1020 + HOUR, None] in told["points"], "no line is drawn over what nobody heard"


def test_a_program_that_says_little_has_a_short_story():
    s = Story("p")
    s.feed(0, {"is": "started", "file": "code.py"})
    s.feed(1, {"is": "running", "rev": "12345678"})
    s.feed(2, {"is": "said", "line": "hello"})
    assert s.told(3) == {"since": None, "name": None, "points": [], "happened": [{"at": 0, "is": "woke"}], "drinks": []}
    for n in range(20):
        s.feed(10 + 10 * n, line(state="happy", soil="nan"))
    assert s.told(300)["points"] == [] and s.told(300)["drinks"] == []


def test_a_long_day_stays_small():
    s = Story("p")
    for t in range(0, 24 * HOUR, 10):
        s.feed(t, line(soil=1.4 + (t % HOUR) / 7200, state="happy"))
    told = s.told(24 * HOUR)
    assert 80 <= len(told["points"]) <= board_story.POINTS + 1 and told["since"] >= 12 * HOUR


def test_a_new_version_says_what_it_learned():
    s = Story("p")
    s.loaded(True)
    s.feed(0, {"is": "started", "file": "code.py"})
    s.feed(1, line(soil=1, each=2.0))
    s.loaded(True)
    s.feed(20, {"is": "started", "file": "code.py"})
    s.feed(21, line(soil=1, each=1.0))
    s.loaded(False)
    s.feed(40, line(soil=1, each=1.0))
    assert [(it["is"], it.get("was"), it.get("now")) for it in s.told(41)["happened"]] == [("woke", None, None), ("learned", 2.0, 1.0), ("woke", None, None)]


def test_only_a_box_with_a_screen_smiles():
    said = [board_story.words(board_story.FIRST, {}, {"devices": [{"name": "Pump"}, more], "joins": [{"kind": "wire", "signal": "soil"}, {"kind": "plug", "signal": None}]}, "8:00") for more in ({"name": "Screen", "screen": [1, 1]}, {"name": "Pico"})]
    assert ["smiled" in words for words in said] == [True, False]


def test_a_loose_wire_is_said_once_and_again_when_it_was_fine_for_long():
    s, loose = Story("p"), line(soil="0.00", state="can't feel: is the sensor's wire loose?")
    assert [s.feed(t, e) for t, e in [(1, loose), (2, loose), (3, line(soil=1.4, state="happy")), (4, loose), (5, line(soil=1.4, state="happy")), (2 * HOUR, loose)]] == [LOOSE, None, None, None, None, LOOSE]
    told = {"devices": [{"name": "Submersible pump, 3 V"}], "joins": [{"n": 2, "kind": "wire", "color": "red"}, {"n": 4, "kind": "wire", "color": "yellow", "signal": "soil"}]}
    said = board_story.words(LOOSE, {"soil": "0.00", "pump": "off"}, told, "15:04")
    assert said.startswith("The sensor went quiet at 15:04. I read 0 V, so the yellow wire is probably loose") and "pump is off" in said and "pump" not in board_story.words(LOOSE, {"soil": "0.00"}, told, "15:04")
    assert "0 V" not in board_story.words(LOOSE, {"soil": "0.72"}, told, "15:04")
    assert board_story.words(LOOSE, {}, {"devices": [], "joins": []}, "15:04") is None


def test_what_a_strangers_program_can_do():
    devices = [{"name": "Adafruit CLUE (4500)", "runs": "clue", "pins": [{"does": "supply"}]}, {"name": "Submersible pump, 3 V (4546)", "pins": [{"does": "need"}, {"does": "back"}]}, {"name": "Capacitive soil sensor", "pins": [{"does": "out"}]}]
    code = {p.stem: p.read_text() for p in CODE.glob("*.py")}
    assert programs.can(code, devices) == ["Draw on its screen", "Turn the submersible pump on and off", "Read the capacitive soil sensor"]
    assert programs.can({"a": "import usb_hid, _bleio"}, []) == ["Type and click on this computer, as if it were a keyboard and a mouse", "Talk over Bluetooth"]
    assert "can’t see" in programs.can({"a": "__import__('usb' + '_hid')"}, [])[0]


# ---- the plant's own program, as it is


class Stop(BaseException):
    pass


class Shape:
    def __init__(self, *_, **more):
        self.__dict__.update(more)

    def append(self, it):
        pass

    def __setitem__(self, k, v):
        pass


@pytest.fixture
def plant(monkeypatch):
    pins, at = {"soil": 1.5, "pump": False, "A": True, "B": True}, types.SimpleNamespace(now=0.0, ran=0.0, plan=None, until=0)

    class Pin:
        def __init__(self, pin):
            self.pin = pin

        value = property(lambda self: pins[self.pin])

        def switch_to_input(self, pull):
            pass

    class Analog:
        reference_voltage = 3.3
        value = property(lambda self: int(pins["soil"] / 3.3 * 65535))

        def __init__(self, pin):
            pass

    class Pwm:
        def __init__(self, pin, frequency, duty_cycle):
            self.duty_cycle = duty_cycle

        def __setattr__(self, k, v):
            pins["pump"] = v > 0

    def sleep(s):
        at.ran += s if pins["pump"] else 0
        at.now += s
        pins.update(at.plan(at.now))
        if at.now > at.until:
            raise Stop

    def reset():
        raise Stop

    font = types.SimpleNamespace(bitmap=None, get_bounding_box=lambda: (6, 12), get_glyph=lambda n: types.SimpleNamespace(tile_index=n))
    nvm = bytearray(8192)
    for name, has in {
        "time": dict(sleep=sleep, monotonic=lambda: at.now),
        "analogio": dict(AnalogIn=Analog), "digitalio": dict(DigitalInOut=Pin, Pull=types.SimpleNamespace(UP=1)), "pwmio": dict(PWMOut=Pwm),
        "board": dict(BUTTON_A="A", BUTTON_B="B", P1="soil", P2="pump", DISPLAY=types.SimpleNamespace(root_group=None, rotation=90)),
        "displayio": dict(Group=Shape, Palette=lambda n: [0] * n, TileGrid=Shape), "vectorio": dict(Circle=Shape, Rectangle=Shape), "terminalio": dict(FONT=font),
        "watchdog": dict(WatchDogMode=types.SimpleNamespace(RAISE=1), WatchDogTimeout=type("WatchDogTimeout", (Exception,), {})),
        "microcontroller": dict(nvm=nvm, watchdog=types.SimpleNamespace(feed=lambda: None), reset=reset),
        "wiring": dict(SOIL="soil", PUMP="pump"),
    }.items():
        module = types.ModuleType(name)
        module.__dict__.update(has)
        monkeypatch.setitem(sys.modules, name, module)
    for name in ("watering", "memory"):
        module = types.ModuleType(name)
        exec((CODE / f"{name}.py").read_text(), module.__dict__)
        monkeypatch.setitem(sys.modules, name, module)
    learned = bytearray(b"\xff" * 8192)
    module.Memory(learned, "ffB6sH").write(2.6, 1.2, 0, b"\xff" * 6, 0)

    def go(until, plan, kept=bytes(learned)):
        at.now, at.ran, at.plan, at.until, lines = 0.0, 0.0, lambda t: {"A": True, "B": True, **plan(t)}, until, []
        nvm[:] = kept
        pins.update(plan(0))
        said = lambda *words: lines.append((at.now, " ".join(map(str, words))))  # noqa: E731
        try:
            exec(compile((CODE / "thirsty.py").read_text(), "thirsty.py", "exec"), {"__name__": "thirsty", "__builtins__": {**vars(builtins), "print": said}})
        except Stop:
            pass
        story, ear, news = Story("p"), Listener(), []
        for when, text in lines:
            for event in ear.feed(text.encode() + b"\r\n"):
                news.append(story.feed(when, event))
        return types.SimpleNamespace(ran=at.ran, story=story, news=[n for n in news if n], told=story.told(at.now), facts=story.facts, kept=bytes(nvm))

    return go


def test_the_plant_tells_its_first_drink_and_its_own_numbers(plant):
    # Dry until it has drunk for the first time.
    got = plant(20 * 60, lambda t: {"soil": 1.4 if t > 610 else 2.3})
    assert got.news == [FIRST] and got.ran == pytest.approx(2, abs=0.1)
    assert [(it["is"], it["first"], it["seconds"]) for it in got.told["happened"]] == [("drink", True, 2.0)]
    assert {k: got.facts[k] for k in ("state", "each", "wait", "most", "drinks", "air", "wet")} == {"state": "happy", "each": "2.0", "wait": "600", "most": "6", "drinks": "1", "air": "2.60", "wet": "1.20"}
    again = plant(20 * 60, lambda t: {"soil": 1.4 if t > 610 else 2.3}, got.kept)
    assert again.news == [] and again.facts["drinks"] == "2", "the first one is once, also after a power cut"


def test_the_plant_tells_a_loose_wire_and_what_it_waits_for(plant):
    got = plant(120, lambda t: {"soil": 0.0})
    assert got.news == [LOOSE] and got.ran == 0
    new = plant(60, lambda t: {"soil": 2.7}, b"\xff" * 8192)
    assert new.facts == {"state": "learning air"} and new.ran == 0
    done = plant(200, lambda t: {"soil": 2.7 if t < 5 else 1.1 if t < 12 else 1.3, "A": not (3 < t < 3.5 or 9 < t < 9.5)}, b"\xff" * 8192)
    assert done.facts["state"] == "happy" and done.facts["drinks"] == "0"


def test_a_power_cut_makes_no_drink_and_no_press_waters_blind(plant):
    dry = lambda t: {"soil": 2.3}  # noqa: E731
    cut = plant(600.05, dry)
    assert cut.news == [] and cut.facts["drinks"] == "0", "it stopped before the pump had done its two seconds"
    blind = plant(60, lambda t: {"soil": 0.0, "A": int(t) % 4 < 2})
    assert blind.ran == 0 and blind.facts["pump"] == "off"


def test_the_curve_stays_with_its_sensor_while_that_says_none():
    s = Story("p")
    for t, cm in ((1, "none"), (10, 61), (50, 60), (90, "none"), (130, 58)):
        s.feed(t, line(state="sitting", cm=cm, sat=4))
    told = s.told(140)
    assert told["name"] == "cm" and [v for _, v in told["points"]] == [61, 60, None, 58]


def test_only_a_plant_gets_a_plants_words_in_the_chat():
    mailbox = {"devices": [{"name": "Raspberry Pi Pico H"}, {"name": "Magnetic door switch"}], "joins": [{"n": 3, "kind": "wire", "signal": "door"}]}
    assert board_story.words(LOOSE, {"door": "open"}, mailbox, "15:04") is None and board_story.words(FIRST, {"drinks": "1"}, mailbox, "15:04") is None
