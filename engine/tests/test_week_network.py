"""The pretend week of a thing that goes online: whatever the network does, the alarm beeps just as soon and the plant drinks as before."""

import concurrent.futures
import functools
import json
import pathlib

import pytest
from test_weeks import CODE, HEAD
from test_weeks import job as plain

import nurb
from nurb import board_book, circuit, going_online, programs, weeks
from nurb.known_parts import known

READY = pathlib.Path(nurb.__file__).parent / "ready"
PIECES = {name: (READY / folder / f"{name}.py").read_text(encoding="utf-8") for folder, name in (("online", "online"), ("air", "air"), ("beeper", "beeper"), ("shared", "chain"))}
WARM = going_online.sentences("the freezer alarm", {"too_warm": "The freezer is getting warm.", "wire_loose": "The sensor's plug came loose."})
FREEZER = """import time
import microcontroller
from watchdog import WatchDogMode
import air
import beeper
import online

dog = microcontroller.watchdog
dog.timeout = 8
dog.mode = WatchDogMode.RESET
said = None
while True:
    dog.feed()
    now = air.read()
    if now is None:
        online.tell("wire_loose")
    else:
        online.fine()
        if now[0] > -12:
            if said is None or time.monotonic() - said > 600:
                said = time.monotonic()
                beeper.beep()
            online.tell("too_warm")
    print("nurb temp_c=%s" % (now and now[0]))
    online.step()
    dog.feed()
    time.sleep(7)
"""
ON = {"air": {"name": "AHT20", "air": True}, "beeper": {"name": "Buzzer", "beeper": True}}


def job(source, case="dry", days=5, tells=WARM, moves=False, **more):
    net = {"talks_to": [going_online.RELAY, "api.open-meteo.com"], "moves": moves, "tells": tells}
    files = {"main_one": source, **PIECES, "wiring": "import board\nSDA = board.GP4\nSCL = board.GP5\n"}
    return {
        "case": case, "days": days, "files": {**files, **going_online.pretended(files.values(), net)}, "main": "main_one", "board": "raspberry_pi_pico_w", **weeks.of_board("raspberry_pi_pico_w"),
        "motors": {}, "buttons": [], "chips": {"56": ON["air"], "52": ON["beeper"]}, "pins": {"GP4": {"sda": [56, 52]}, "GP5": {"scl": [56, 52]}}, **more,
    }


@functools.cache
def every(source):
    """All cases of one program, beside each other."""
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        return list(pool.map(lambda case: weeks.run(job(source, case)), ("dry", *weeks.NETS)))


def rules(ran):
    return {f["rule"] for f in weeks.tell(ran, {})["findings"]}


def test_a_freezer_alarm_beeps_just_as_soon_whatever_the_network_does():
    ran = every(FREEZER)
    assert [one["ended"] for one in ran] == ["over"] * 7 and all(one["stops"] == [] and one["restarts"] == 0 for one in ran), ran
    assert len(ran[0]["beeps"]) == 2 and rules(ran) == set()
    said = weeks.tell(ran, {})
    assert "a wrong Wi-Fi password" in said["say"] and "It beeped 2 times in that week, and just as soon in each case" in said["say"]


def test_a_program_that_waits_for_the_network_is_found():
    waits = FREEZER.replace("said = None\n", "said = None\nwhile not online.utc():\n    dog.feed()\n    online.fine()\n    online.step()\n    time.sleep(5)\n", 1)
    ran = every(waits)
    say = weeks.tell(ran, {})
    late = [f["plain"] for f in say["findings"] if f["rule"] == "net_late"]
    assert any(one.startswith("With no network in a pretend week, it never beeped") for one in late) and any("wrong Wi-Fi password" in one for one in late)
    assert say["short"].startswith("In a pretend week with ")


def test_a_watchdog_that_nobody_feeds_in_time_is_found():
    slow = weeks.run(job(FREEZER.replace("    online.step()\n    dog.feed()\n    time.sleep(7)\n", "    time.sleep(7)\n    wait_for_it()\n").replace("said = None\n", "import wifi\ndef wait_for_it():\n    if not wifi.radio.connected:\n        time.sleep(3)\nsaid = None\n", 1), "net_none", 1))
    fine = weeks.run(job(FREEZER, "dry", 1))
    assert slow["restarts"] > 10 and "net_restarts" in rules([fine, slow])


@pytest.mark.parametrize("moves", [False, True])
def test_the_watchdog_lets_a_very_slow_server_through(moves):
    """Three waits of almost three seconds each, one after the other, are more than the 8 a Pico's can count to."""
    said = weeks.run(job(FREEZER, "net_slow", 1, moves=moves))
    assert (said["restarts"] == 0) is not moves


def test_the_weather_is_there_and_goes_on_without():
    source = """import time
import online
import beeper
while True:
    now = online.get("https://api.open-meteo.com/v1/forecast?latitude=52.5&longitude=13.4&current=temperature_2m,weather_code&daily=temperature_2m_max")
    if now:
        noon = time.mktime((2026, 12, 28, 12, 0, 0, 0, -1, -1))
        assert noon == 1798459200 and time.localtime(noon + 86400).tm_mday == 29 and time.mktime(online.utc()) > noon
        assert len(now["daily"]["time"]) == 7 and now["current"]["weather_code"] == 3 and online.utc().tm_year == 2027
        beeper.beep()
        time.sleep(5000)
    time.sleep(30)
"""
    fine, none = (weeks.run(job(source, case, 1, tells=None)) for case in ("dry", "net_none"))
    assert fine["ended"] == none["ended"] == "over" and fine["stops"] == none["stops"] == [] and fine["beeps"] and not none["beeps"]
    other = weeks.run(job('import online\nonline.get("https://other.example.com/x")\n', tells=None))
    assert other["ended"] == "cant" and "other.example.com" in other["why"]


TOMORROW = """import time
import microcontroller
import nurb_private
from watchdog import WatchDogMode
import online
import screen

SEARCH = "https://geocoding-api.open-meteo.com/v1/search?count=1&name="
WEATHER = "https://api.open-meteo.com/v1/forecast?daily=weather_code,temperature_2m_max,precipitation_probability_max&forecast_days=2&timezone=auto&latitude="
dog = microcontroller.watchdog
dog.timeout = 8
dog.mode = WatchDogMode.RESET
while True:
    dog.feed()
    found = online.get(SEARCH + nurb_private.PLACE, every=86400)
    day = None
    if found and found.get("results"):
        there = found["results"][0]
        day = online.get(WEATHER + "%.1f&longitude=%.1f" % (there["latitude"], there["longitude"]), every=3600)
    if day:
        shown = screen.show("Tomorrow", "%d C" % round(day["daily"]["temperature_2m_max"][1]))
    else:
        shown = screen.show("No weather", "yet")
    print("nurb state=%s" % ("fine" if day and shown else "no_weather"))
    online.step()
    dog.feed()
    time.sleep(5)
"""


def test_tomorrows_weather_on_the_small_screen_goes_through_every_network():
    pieces = {name: (READY / folder / f"{name}.py").read_text(encoding="utf-8") for folder, name in (("screen", "screen"), ("shared", "words"))}
    net = {"talks_to": ["geocoding-api.open-meteo.com", "api.open-meteo.com"], "moves": False, "tells": None, "asks": {"PLACE": "Which town is the weather for?"}}
    files = {"main_one": TOMORROW, "online": PIECES["online"], "chain": PIECES["chain"], **pieces, "wiring": "import board\nSDA = board.GP4\nSCL = board.GP5\n"}
    look = job(TOMORROW, days=2, tells=None, chips={"61": {"name": "OLED", "shows": True}}, pins={"GP4": {"sda": [61]}, "GP5": {"scl": [61]}})
    look["files"] = {**files, **going_online.pretended(files.values(), net)}
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        ran = list(pool.map(lambda case: weeks.run({**look, "case": case}), ("dry", *weeks.NETS)))
    assert [(one["ended"], one["stops"], one["restarts"], one["why"]) for one in ran] == [("over", [], 0, "")] * 7
    assert rules(ran) == set() and "without stopping" in weeks.tell(ran, {})["short"]


def test_a_pump_that_runs_twice_because_of_the_network_is_found():
    source = HEAD + """import online
last = -90000
while True:
    if time.monotonic() - last > 40000:
        last = time.monotonic()
        while True:
            pump.value = True
            time.sleep(1)
            pump.value = False
            online.fine()
            online.step()
            if ONCE or online.utc():
                break
            time.sleep(60)
    online.fine()
    online.step()
    time.sleep(20)
"""
    def ran(once, case):
        base = plain(source.replace("ONCE", str(once)), case, 1, "raspberry_pi_pico_w")
        return weeks.run({**base, "files": {**base["files"], "online": PIECES["online"], **going_online.pretended([], {"talks_to": [going_online.RELAY], "moves": True, "tells": WARM})}})

    first, bad, good = ran(False, "dry"), ran(False, "net_none"), ran(True, "net_none")
    assert "net_twice" in rules([first, bad]) and "net_twice" not in rules([ran(True, "dry"), good])


def test_what_the_design_of_a_freezer_alarm_brings(monkeypatch):
    device = lambda name: circuit.clean({"devices": {"it": known(name).record}, "joins": [], "programs": {}})["devices"]["it"]  # noqa: E731
    pico, air, beeper = device("pico"), device("air"), device("beeper")
    assert any(says in air["name"] and is_ == "air" for says, is_ in weeks.KNOWN.items()) and any(says in beeper["name"] and is_ == "beeper" for says, is_ in weeks.KNOWN.items())
    record = {"devices": {"pico": pico}, "joins": [], "programs": {"pico": "freezer"}, "talks": {"pico": [going_online.RELAY]}, "tells": {"pico": WARM}}
    monkeypatch.setattr(going_online, "OPEN", False)
    assert weeks.plan(record, "pico") is None, "closed"
    monkeypatch.setattr(going_online, "OPEN", True)
    planned, cases = weeks.plan(record, "pico")
    assert cases[0] == "dry" and tuple(cases[-6:]) == weeks.NETS and planned["motors"] == {}
    for kind in ("adafruit_feather_esp32_v2", "raspberry_pi_pico_w", "lolin_s2_mini"):
        assert json.dumps(weeks.of_board(kind)) and kind in board_book.BOARDS


def test_the_two_files_beside_a_program():
    files = going_online.pretended(["import nurb_private\nx = nurb_private.PLACE\n"], {"talks_to": ["api.open-meteo.com"], "moves": False})
    space = {}
    exec(files["nurb_list"], space)
    assert space["LIST"] is None and space["SAYS"] == () and space["MOVES"] is False and "PLACE" in files["nurb_private"] and "THING" not in files["nurb_private"]
    with pytest.raises(ValueError):
        going_online.list_py("0" * 32, None)
    with pytest.raises(ValueError):
        going_online.list_py(None, WARM)
    assert programs.WIRING not in files and CODE
