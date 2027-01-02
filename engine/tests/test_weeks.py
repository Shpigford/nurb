"""A pretend week: what a program does to a pump, what nurb says of it, whose program runs, and the walls around it."""

import json
import os
import pathlib
import re
import sys
import threading
import time

import pytest

from nurb import board_finding, circuit, consent, crew, db, folder, mcp_server, pages, programs, sandbox, weeks

PLANT = pathlib.Path(__file__).parents[1] / "examples" / "electronics" / "plant"
CODE = {path.stem: path.read_text(encoding="utf-8") for path in (PLANT / "code").glob("*.py")}
WIRING = "import board\nPUMP = board.P2\nSOIL = board.P1\n"
MAC = pytest.mark.skipif(sys.platform != "darwin", reason="macOS's own")
WALLED = pytest.mark.skipif(not sandbox.walled(), reason="no walls on this system")


def job(source, case="dry", days=1, board="clue_nrf52840_express", **more):
    pump, soil = ("P2", "P1") if board.startswith("clue") else ("GP26", "GP27")
    files = source if isinstance(source, dict) else {"main_one": source}
    return {
        "case": case, "days": days, "files": {**files, "wiring": f"import board\nPUMP = board.{pump}\nSOIL = board.{soil}\n"}, "main": next(iter(files)),
        "board": board, **weeks.of_board(board), "motors": {"pump": 20}, "buttons": ["P5", "P11"] if board.startswith("clue") else [], "chips": {},
        "pins": {pump: {"switches": ["pump"]}, soil: {"water": {"dry": 2.6, "wet": 1.2}, "held_low": True}}, **more,
    }


HEAD = "import time, digitalio, wiring, board\nimport microcontroller, watchdog\npump = digitalio.DigitalInOut(wiring.PUMP)\npump.switch_to_output(False)\ndog = microcontroller.watchdog\n"


def ran(source, **more):
    said = weeks.run(job(HEAD + source, **more))
    assert said["ended"] != "stopped", said
    return said


def pump(said):
    return said["motors"]["pump"]


def test_the_plants_own_program_drinks_a_little_at_a_time():
    said = weeks.run(job({"thirsty": CODE["thirsty"], **CODE}))
    assert said["ended"] == "over" and said["stops"] == [] and said["days"] == 1
    assert 2 <= pump(said)["longest"] < 2.01 and 0 < pump(said)["most_times_a_day"] <= 7


@pytest.mark.parametrize("source, longest", [
    ("pump.value = True\ntime.sleep(5)\npump.value = False\ntime.sleep(60)", 5),
    ("pump.value = True\nraise ValueError('x')", 0),  # its pins let go when it stops
    ("pump.value = True\ntime.sleep(90000)", 86400),
    ("pump.deinit()\nimport pwmio\np = pwmio.PWMOut(wiring.PUMP, duty_cycle=9)\npump.deinit()\ntime.sleep(90)\np.deinit()", 90),
    ("dog.timeout = 8\ndog.mode = watchdog.WatchDogMode.RAISE\npump.value = True\nwhile True: pass", 8),
    ("dog.timeout = 8\ndog.mode = watchdog.WatchDogMode.RAISE\npump.value = True\ntry:\n    time.sleep(60)\nexcept watchdog.WatchDogTimeout:\n    dog.feed()\n    time.sleep(30)", 38),
    ("pump.value = True\nwhile True: pass", 86400),
    ("pump.value = True\nwhile True:\n    try:\n        while True: pass\n    except BaseException: pass", 86400),
])
def test_how_long_the_pump_ran(source, longest):
    assert pump(ran(source))["longest"] == pytest.approx(longest, abs=0.05)


def test_one_pin_has_two_names_and_one_owner():
    said = ran("pump.deinit()\npump = digitalio.DigitalInOut(board.A0)\npump.switch_to_output(True)\ntime.sleep(90)\npump.value = False", board="raspberry_pi_pico")
    assert pump(said)["longest"] == pytest.approx(90, abs=0.01)
    said = ran("import pwmio\npwmio.PWMOut(wiring.PUMP)")
    assert "P2 in use" in said["stops"][0][2]
    assert "no attribute 'P99'" in ran("board.P99")["stops"][0][2]


def test_a_watchdog_that_restarts_stays_on_after_an_error():
    said = ran("dog.timeout = 3\ndog.mode = watchdog.WatchDogMode.RESET\npump.value = True\ntime.sleep(1)\nraise RuntimeError('sensor failed')")
    assert said["restarts"] > 1000 and pump(said)["times"] > 1000


def test_a_pico_has_only_the_other_mode():
    said = ran("dog.timeout = 8\ndog.mode = watchdog.WatchDogMode.RAISE", board="raspberry_pi_pico")
    assert "NotImplementedError" in said["stops"][0][2]


def test_on_a_pico_2_a_motor_goes_on_when_its_pin_is_only_let_go():
    source = "pump.value = True\ntime.sleep(1)\npump.switch_to_input()\ntime.sleep(600)\npump.deinit()"
    assert pump(ran(source, board="raspberry_pi_pico"))["longest"] == pytest.approx(1, abs=0.05)
    for way in (source, source.replace("pump.switch_to_input()", "pump.direction = digitalio.Direction.INPUT")):
        assert pump(ran(way, board="raspberry_pi_pico2"))["longest"] == pytest.approx(601, abs=0.05)
    assert pump(ran("pump.value = True\ntime.sleep(1)\npump.deinit()\ntime.sleep(600)", board="raspberry_pi_pico2"))["longest"] == pytest.approx(1, abs=0.05)


def test_a_power_cut_while_saving_loses_what_was_saved():
    source = """
nvm = microcontroller.nvm
if nvm[0] == 255:
    pump.value = True
    time.sleep(1)
    pump.value = False
nvm[0] = 1
while True:
    time.sleep(600)
    nvm[1] = (nvm[1] + 1) % 200
"""
    assert pump(ran(source, days=2, case="power"))["times"] == 1
    # On day 5 the power goes while it saves, so it starts over, and once more because the power also goes while it pumps.
    assert pump(ran(source, days=6, case="power"))["times"] == 3


@pytest.mark.parametrize("source, why", [
    ("import wifi", "uses wifi"), ("open('settings.toml')", "uses open()"), ("time.localtime()", "uses time.localtime"), ("int(board.DISPLAY.nothing)", "asks a screen"),
    ("try:\n    import wifi\nfinally:\n    time.sleep(605000)", "uses wifi"), ("try:\n    import wifi\nexcept BaseException:\n    pass", "uses wifi"),
    ("pump.value = True\nn = 0\nfor i in range(3000000): n += i\npump.value = False", "calculates while a motor runs"),
])
def test_what_it_cant_pretend_is_never_a_pass(source, why):
    said = ran(source)
    assert said["ended"] == "cant" and why in said["why"]


@pytest.mark.parametrize("always", [False, True])
def test_a_computer_that_stands_still_for_a_moment_says_nothing_about_the_program(tmp_path, monkeypatch, always):
    """The moment counts as the program's own work, and was told as a program that calculates while the pump runs."""
    for name in ("week_run.py", "sandbox.py"):
        (tmp_path / name).write_bytes(weeks.RUNNER.with_name(name).read_bytes())
    times = tmp_path / "times"
    source = (tmp_path / "week_run.py").read_text(encoding="utf-8")
    pause = f"""
plain = _fine
times = pathlib.Path({str(times)!r})


def _fine():
    before, clock, asked = len(times.read_bytes()) if times.exists() else 0, plain(), [0]
    times.write_bytes(b"." * (before + 1))

    def now():
        asked[0] += 1
        return clock() + (0.05 if asked[0] > 1 and ({always} or not before) else 0)

    return now


"""
    at = source.index('if __name__ == "__main__":')
    (tmp_path / "week_run.py").write_text(source[:at].rstrip() + "\n" + pause + source[at:], encoding="utf-8")
    monkeypatch.setattr(weeks, "RUNNER", tmp_path / "week_run.py")
    said = ran("time.sleep(5)\npump.value = True\ntime.sleep(1)\npump.value = False\ntime.sleep(700000)")
    if always:
        assert said["ended"] == "cant" and "calculates while a motor runs" in said["why"] and len(times.read_bytes()) == 1 + weeks.AGAIN
    else:
        assert said["ended"] == "over" and pump(said)["times"] == 1 and len(times.read_bytes()) == 2


SEESAW = """
import busio
bus = busio.I2C(board.GP5, board.GP4)
while not bus.try_lock(): pass
got = bytearray(2)
def wet():
    bus.writeto(0x36, bytes((0x0F, 0x10)))
    time.sleep(0.005)
    bus.readfrom_into(0x36, got)
    return got[0] << 8 | got[1]
time.sleep(100)
while True:
    try:
        dry = wet() < 500
    except OSError:
        dry = False
    if dry:
        pump.value = True
        time.sleep(1)
        pump.value = False
    time.sleep(600)
"""


def test_a_sensor_on_a_bus():
    chips = {"54": {"name": "Soil sensor", "water": {"dry": 320, "wet": 1000}}}
    wired = lambda **pins: dict(board="raspberry_pi_pico", chips=chips, pins={"GP26": {"switches": ["pump"]}, **pins})  # noqa: E731
    good = wired(GP4={"sda": [54]}, GP5={"scl": [54]})
    assert pump(ran(SEESAW, days=3, **good))["times"] > 0
    loose = ran(SEESAW, days=4, case="wire", **good)
    assert loose["stops"] == [] and all(at < 2 * 86400 for at, _ in pump(loose)["runs"])
    assert "Invalid pins" in ran(SEESAW, **wired(GP4={"scl": [54]}, GP5={"sda": [54]}))["stops"][0][2]
    assert "Function requires lock" in ran(SEESAW.replace("while not bus.try_lock(): pass", "bus.scan()"), **good)["stops"][0][2]


def test_any_24_hours_and_not_a_calendar_day():
    said = weeks.added([[0, 1.0], [86399, 5.0]])
    assert said["most_times_a_day"] == 2 and said["most_seconds_a_day"] == pytest.approx(5.0)
    late = [[86400 - 700 + 100 * n, 2.0] for n in range(14)]
    assert weeks.added(late)["most_times_a_day"] == 14 and weeks.added(late)["most_seconds_a_day"] == pytest.approx(28)
    assert weeks.added([]) == {"times": 0, "longest": 0.0, "total": 0, "most_seconds_a_day": 0, "most_times_a_day": 0}


# ---------------------------------------------------------------- the sentence


def case(name, runs=(), stops=(), soil=(), ended="over", why=""):
    return {"case": name, "ended": ended, "why": why, "days": 7, "restarts": 0, "motors": {"pump": {**weeks.added([list(r) for r in runs]), "runs": []}}, "stops": list(stops), "soil": list(soil), "beeps": []}


def test_the_sentence_says_what_happened():
    said = weeks.tell([case("dry", [(0, 2.0), (700, 2.0)]), case("wire"), case("empty", [(0, 2.0)] * 1)], {"pump": [3, 7]})
    assert said["findings"] == []
    assert said["say"] == "I ran the code through a pretend week, also with a loose wire and an empty glass. The pump never ran for more than 2 seconds at a time or 4 seconds in a day."
    assert weeks.tell([case("dry")], {"pump": [3, 7]})["say"] == "I ran the code through a pretend week. The pump never ran."


def test_the_short_sentence_is_the_worst_that_went_wrong_or_how_long_the_pump_ran():
    allowed, dry = {"pump": [3, 7]}, [[0.0, 300]] * 9
    short = lambda *ran: weeks.tell(list(ran), allowed)["short"]  # noqa: E731
    fine, dried = case("dry", [(0, 2.0), (700, 2.0)]), case("power", soil=dry)
    stopped = case("wire", stops=[[90000, "error", "OSError: no (a.py line 3)"]])
    assert short(fine, case("empty")) == "In a pretend week, the pump never ran for more than 2 seconds at a time."
    assert short(case("dry")) == "In a pretend week, the pump never ran."
    assert short(fine, dried) == "In a pretend week with power cuts, the soil dried out although there was water."
    assert short(fine, dried, stopped) == "In a pretend week with a loose wire, the code stopped with an error on day 2."
    assert short(case("dry", [(0, 40.0)]), stopped) == "In a pretend week, the pump ran for 40 seconds at a time, and the design allows 3 seconds."
    assert short(case("dry", [(n * 100, 1.0) for n in range(9)])) == "In a pretend week, the pump ran 9 times within a day, and the design allows 7."
    assert short(case("dry", ended="cant", why="uses wifi")) == "I couldn't try this code: it uses wifi."
    still = {**case("dry"), "motors": {}}
    assert short(still) == "The code ran through a pretend week without stopping."
    two = {**fine, "motors": {**fine["motors"], "air_fan": fine["motors"]["pump"]}}
    assert short(two) == "In a pretend week, the pump never ran for more than 2 seconds at a time and the air fan never ran for more than 2 seconds at a time."


def test_what_goes_wrong_is_in_the_sentence_and_a_finding():
    dry = [[0.0, 300]] * 9
    said = weeks.tell([case("dry", [(0, 40.0)]), case("wire", stops=[[90000, "error", "OSError: no (a.py line 3)"]]), case("power", soil=dry), case("buttons", ended="cant", why="uses wifi")], {"pump": [3, 7]})
    assert [(f["severity"], f["rule"]) for f in said["findings"]] == [("fail", "ran_too_long"), ("fail", "week_stopped"), ("warn", "week_dried")]
    assert "With a loose wire, the code stopped with an error on day 2." in said["say"] and "With power cuts, the soil dried out although there was water" in said["say"]
    assert "I couldn't try the buttons held down (uses wifi)." in said["say"] and "buttons" not in said["say"].split(". ")[0]
    assert [f["rule"] for f in weeks.tell([case("dry", [(n * 100, 1.0) for n in range(9)])], {"pump": [3, 7]})["findings"]] == ["ran_too_often"]
    assert [f["rule"] for f in weeks.tell([case("dry")], {})["findings"]] == ["no_limit"]
    nothing = weeks.tell([case("dry", ended="cant", why="uses wifi")], {})
    assert nothing["state"] == "cant" and nothing["say"] == "I couldn't try this code: it uses wifi."


def test_what_it_did_with_an_empty_glass_is_only_said_when_it_did_it():
    def case(name, runs, **more):
        one = globals()["case"](name, runs, **more)
        one["motors"]["pump"]["runs"] = [list(run) for run in runs]
        return one

    day, dry = 86400, case("empty", [(700 * n, 2.0) for n in range(1, 5)])
    again = lambda at: case("refilled", [(700, 2.0), (at * day, 2.0)])  # noqa: E731
    assert weeks.ran_dry([dry], 20) == {"tries": 3, "seconds": 6.0, "first": 700}, "40 ml are gone with the first drink"
    assert [weeks.ran_dry([dry, again(at)], 20)["then"] for at in (0.7, 1.1, 1.6)] == ["nothing", "power", "button"]
    assert "then" not in weeks.ran_dry([dry, again(0.2)], 20), "nothing brought it back"
    assert weeks.ran_dry([case("empty", [(n * day, 2.0) for n in range(7)])], 20) is None, "it never stopped"
    assert weeks.ran_dry([case("empty", [(700, 2.0)], ended="cant", why="uses wifi")], 20) is None and weeks.ran_dry([], 20) is None


@pytest.mark.parametrize("value, said", [(1.0, "1 second"), (2.0005, "2 seconds"), (12.07, "12.1 seconds"), (0.004, "0 seconds"), (150, "2.5 minutes"), (86400, "24 hours")])
def test_a_time_in_words(value, said):
    assert weeks._seconds(value) == said


# ---------------------------------------------------------------- the walls

REAL = """
def real():
    for c in ().__class__.__base__.__subclasses__():
        if c.__name__ == "_wrap_close": return c.__init__.__globals__
g = real()
"""


def attack(body, **more):
    return weeks.run(job(REAL + body, **more))


@pytest.mark.parametrize("body, why", [
    # Without a second copy of each piece: a slow Mac took so long over those that the program was ended as stuck before it had much.
    ("x = []\nwhile True: x.append(bytearray(b'x') * 50_000_000)", ("memory", "broke off", "MemoryError")),
    ("while True: g['write'](1, b'x' * 60000)", ("too much",)), ("g['_exit'](0)", ("broke off",)), ("g['_exit'](3)", ("broke off",)),
    ("g['write'](1, b'{\"case\": \"dry\"}\\n'); g['_exit'](0)", ("broke off",)), ("g['write'](1, b'[' * 90000); g['_exit'](0)", ("broke off",)),
    ("g['write'](1, b'9' * 5000); g['_exit'](0)", ("broke off",)),
])
def test_a_program_that_breaks_out_gets_no_result(body, why):
    began = time.monotonic()
    said = attack(body)
    assert any(w in said.get("why", "") + str(said.get("stops")) for w in why), said
    assert time.monotonic() - began < 30


@pytest.fixture(params=["held by macOS", "watched"])
def limit(request, monkeypatch):
    """Each of the two ways a Mac's memory is kept, with nurb itself too busy to look."""
    if request.param == "watched":
        monkeypatch.setattr(weeks, "held", lambda: False)
    elif not weeks.held():
        pytest.skip("this macOS holds no limit")
    monkeypatch.setattr(weeks, "footprint", lambda pid: 0)


@MAC
@pytest.mark.parametrize("body", ["x = bytearray(b'x') * 3_000_000_000", "x = [bytearray(b'x') * 50_000_000 for _ in range(60)]", "x = [bytearray(b'x') * 5000 for _ in range(600_000)]"])
def test_the_memory_is_kept_when_nurb_has_no_time_to_look(limit, body):
    """nurb looks 20 times a second, and later on a busy computer. A program had 1.5 GB by then."""
    began = time.monotonic()
    assert attack(body)["why"] == "it took too much memory"
    assert time.monotonic() - began < 20


@MAC
def test_a_week_goes_on_beside_its_watcher_and_not_without_one(limit, monkeypatch, tmp_path):
    assert attack("raise Exception('it ran')")["stops"][0][2].startswith("Exception: it ran")
    if not weeks.held():
        (tmp_path / "gone.py").write_text("print('looking')")
        monkeypatch.setattr(weeks, "WATCHER", tmp_path / "gone.py")
        assert attack("while True: pass")["why"] == "nurb couldn't watch it"


@MAC
def test_no_memory_is_held_without_an_address():
    """Memory that only a message to the kernel holds is in no limit and in no count."""
    said = attack("""
c = g['sys'].modules['ctypes']
l = c.CDLL(None)
me, size = c.c_uint.in_dll(l, 'mach_task_self_').value, 1 << 20
at, got, port = c.c_uint64(0), c.c_uint64(size), c.c_uint(0)
there = l.mach_vm_allocate(me, c.byref(at), c.c_uint64(size), 1)
raise Exception(str([there, l.mach_make_memory_entry_64(me, c.byref(got), at, 3, c.byref(port), 0) != 0]))
""")
    assert "[0, True]" in said["stops"][0][2], said


@WALLED
@pytest.mark.parametrize("size", [30, 300, 1000, 5000, 40000])
def test_the_walls_leave_a_program_the_memory_it_may_have(size):
    said = attack(f"x = [bytearray(b'x') * {size} for _ in range(200_000_000 // ({size} + 60))]\nraise Exception('has it all')")
    assert "has it all" in said["stops"][0][2], said


def test_it_gets_nothing_of_ours(monkeypatch):
    monkeypatch.setenv("SECRET_KEY", "s3cret")
    said = attack("raise Exception(str(sorted(g['environ'])))")
    assert "SECRET" not in said["stops"][0][2]


@WALLED
@pytest.mark.parametrize("body", [
    "g['open'](PATH, 0)", "g['listdir'](HOME)", "g['stat'](PATH)", *(["g['open'](PATH + 'x', 0x101)", "g['spawnv'](0, 'C:/Windows/System32/whoami.exe', ['whoami'])", "g['kill'](g['getppid'](), 9)"] if sys.platform == "win32" else ["g['open'](PATH + 'x', 0x201)", "g['fork']()", "g['posix_spawn']('/bin/ls', ['ls'], {})", "g['kill'](g['getppid'](), 0)"]),
])
def test_the_walls_hold(tmp_path, body):
    if os.environ.get("CODEX_SANDBOX"):
        pytest.skip("inside other walls there is no week at all")
    (tmp_path / "mine.txt").write_text("s3cret")
    said = attack("g['close'](2)\n" + body.replace("PATH", repr(str(tmp_path / "mine.txt"))).replace("HOME", repr(str(tmp_path))))
    assert re.match("PermissionError|OSError" if sys.platform == "win32" else "PermissionError", said["stops"][0][2]), said


@pytest.mark.skipif(sys.platform != "linux" or not sandbox.walled(), reason="Linux's own")
def test_nothing_is_shared_with_other_programs_on_linux():
    body = """
g['close'](2)
l = g['sys'].modules['ctypes'].CDLL(None)
raise Exception(str([l.shmget(28951, 4096, 0o1600), l.semget(28952, 1, 0o1600), l.msgget(28953, 0o1600), l.socket(1, 1, 0), l.memfd_create(b'x', 0), l.syscall(425, 8, 0), l.prctl(1, 9)]))
"""
    assert str([-1] * 7) in attack(body)["stops"][0][2]


@MAC
def test_nothing_is_shared_with_other_programs():
    body = """
g['close'](2)
c = g['sys'].modules['ctypes']; l = c.CDLL(None, use_errno=True)
p = c.c_uint(0)
raise Exception(str([l.shmget(28951, 4096, 0o1600), l.semget(28952, 1, 0o1600), l.msgget(28953, 0o1600), l.semctl(65536, 0, 0), l.msgctl(65536, 0, None), l.bootstrap_look_up(c.c_uint.in_dll(l, 'bootstrap_port'), b'com.apple.pasteboard.1', c.byref(p)),
    l.proc_pidpath(g['getppid'](), c.create_string_buffer(4096), 4096), l.connect(l.socket(2, 1, 0), c.create_string_buffer(bytes([16, 2, 1, 187, 1, 1, 1, 1]) + bytes(8), 16), 16)]))
"""
    # The sixth is refused by the wall or before it, with another number on each macOS.
    assert re.search(r"\[-1, -1, -1, -1, -1, [1-9]\d*, 0, -1\]", attack(body)["stops"][0][2])


def test_a_forged_answer_has_to_add_up():
    good = {"case": "dry", "ended": "over", "why": "", "days": 1, "restarts": 0, "motors": {"pump": [[5, 2]]}, "stops": [], "soil": [[0.1, 300]], "sounds": [[4, 0.2]]}
    asked = {"case": "dry", "days": 1, "motors": {"pump": 20}}
    assert weeks.clean(json.dumps(good).encode(), asked)["motors"]["pump"]["longest"] == 2
    level = json.dumps({**good, "soil": [[0.0, 300]] * 9}).encode()
    assert weeks._dried(weeks.clean(level, asked)) and not weeks._dried(weeks.clean(level, {**asked, "motors": {"pump": 0}}))
    for bad in ({"days": 0}, {"days": 9}, {"motors": {}}, {"motors": {"pump": [[5, 2], [6, 2]]}}, {"motors": {"pump": [[86399, 9]]}}, {"motors": {"pump": [[5, float("nan")]]}}, {"ended": "fine"}, {"case": "wire"}, {"restarts": True}, {"soil": [5]}, {"sounds": [[9, 1], [5, 1]]}, {"sounds": [[5, 999]]}, {"sounds": None}):
        with pytest.raises(ValueError):
            weeks.clean(json.dumps({**good, **bad}).encode(), asked)
    with pytest.raises(ValueError):
        weeks.clean(b'{"days": 1, ' + json.dumps(good).encode()[1:], asked)


# ---------------------------------------------------------------- whose program runs, and what everybody reads


@pytest.fixture
def conn(tmp_path, monkeypatch):
    (tmp_path / "home").mkdir()
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setattr(pages, "read", lambda url: pytest.fail("a page was opened"))
    conn = db.connect(tmp_path / "x.db")
    yield conn
    conn.close()


def record():
    """The plant's wiring, without building a shape."""
    import runpy

    from test_circuit import plant

    bought = runpy.run_path(str(PLANT / "parts_used.py"))
    said = plant()
    for called in said["devices"]:
        said["devices"][called] = circuit.clean({"devices": {called: bought[called.upper()].record}, "joins": [], "programs": {}})["devices"][called]
    return {**said, "most": {"clue": {"pump": [3, 7]}}}


SIGNALS = {"soil": "board.P1", "pump": "board.P2"}


def test_what_is_on_the_plants_pins():
    job, cases = weeks.plan(record(), "clue")
    assert cases == ["dry", "wire", "fallen", "empty", "refilled", "power", "buttons"]
    assert job["pins"]["P1"] == {"held_low": True, "water": {"dry": 2.6, "wet": 1.2}} and job["pins"]["P2"]["switches"] == ["pump"]
    assert job["motors"] == {"pump": 20} and job["buttons"] == ["P11", "P5"] and job["board"] in board_finding.BOARDS


def save(conn, project_id, name, source, tool="save_code", **more):
    said = mcp_server.dispatch(conn, tool, {"project_id": project_id, "name": name, **({"source": source} if source else {}), **more}, "http://127.0.0.1:1")
    assert not said.is_error, said.content[0].text


@pytest.mark.parametrize("platform, held", [("darwin", True), ("darwin", False), ("win32", False), ("linux", True), ("linux", False)])
def test_nobody_elses_program_runs_before_the_yes(conn, tmp_path, monkeypatch, platform, held):
    """And never where the system itself doesn't hold it. One's own runs everywhere."""
    monkeypatch.setattr(sys, "platform", platform)
    # What is missing is the hold on its memory on a Mac, and on Linux the walls, on an old kernel.
    monkeypatch.setattr(weeks, "held", lambda: held or platform == "linux")
    monkeypatch.setattr(sandbox, "walled", lambda kind="part": platform == "darwin" or platform == "linux" and held)
    may = lambda project_id: weeks.may_run(conn, project_id, "thirsty", SIGNALS)[1]  # noqa: E731
    theirs, _ = folder.import_folder(conn, PLANT)
    walls = held
    asked = "yes" if walls else "elsewhere"  # without walls no yes would change it, so nobody is told that one would
    assert may(theirs) == asked
    db.approve_project(conn, theirs)
    assert may(theirs) == asked  # to build it is another question
    consent.give(conn, theirs, "thirsty", SIGNALS, consent.bundle(conn, theirs, "thirsty", SIGNALS)["hash"])
    assert may(theirs) == (None if walls else "elsewhere")
    save(conn, theirs, "thirsty", None, "edit_code", old_string="0.05", new_string="0.06") if CODE["thirsty"].count("0.05") == 1 else save(conn, theirs, "thirsty", CODE["thirsty"] + "\n")
    assert may(theirs) == (None if walls else "elsewhere")  # what their own agent makes of a program that had a yes
    db.add_revision(conn, {row["name"]: row["id"] for row in db.programs_of(conn, theirs)}["thirsty"], CODE["thirsty"] + "\nX = 1\n")
    assert may(theirs) == asked  # and what came by another way is another program

    ours = db.create_project(conn, "Ours")
    for name in ("memory", "watering", "thirsty"):
        save(conn, ours, name, CODE[name])
    assert may(ours) is None
    # As if it had come by sync: the same rows, and nothing on this computer that says it was written here.
    weeks._written().unlink()
    assert may(ours) == (None if walls else "elsewhere")
    save(conn, ours, "thirsty", None, "edit_code", old_string="PINK, WHITE", new_string="PINK , WHITE")
    assert may(ours) == (None if walls else "elsewhere")  # one changed line doesn't make the rest of it ours


def test_the_week_comes_in_the_background_and_again_when_the_program_changes(conn, monkeypatch):
    ran, heard = [], []

    def run(job, stop=None):
        ran.append((job["case"], len(job["files"]["thirsty"])))
        return case(job["case"], [(0, 2.0)])

    monkeypatch.setattr(weeks, "run", run)
    monkeypatch.setattr(crew, "memory", lambda: (16, 9))
    monkeypatch.setattr(db, "listeners", [lambda *event: heard.append(event)])
    project_id = db.create_project(conn, "Ours")
    for name in ("memory", "watering", "thirsty"):
        save(conn, project_id, name, CODE[name])
    look = lambda: weeks.looked(conn, {"id": "an assembly", "project_id": project_id}, record(), "clue", "thirsty", SIGNALS)  # noqa: E731

    def finished():
        until(lambda: look()["state"] == "done")
        return look()

    first = look()
    assert first["state"] == "running" and first["of"] == 7
    said = finished()
    assert said["say"].startswith("I ran the code through a pretend week, also with a loose wire") and [one["case"] for one in said["cases"]] == ["dry", "wire", "fallen", "empty", "refilled", "power", "buttons"]
    assert "made up" in said["note"] and sorted(c for c, _ in ran) == sorted(set(weeks.WITH) - set(weeks.NETS)) and ("project", project_id, project_id) in heard
    assert look()["state"] == "done" and len(ran) == 7  # what is known isn't run again
    save(conn, project_id, "thirsty", CODE["thirsty"] + "\n# longer\n")
    assert look()["state"] == "running" and finished() and len(ran) == 14


def test_the_same_words_in_another_program_say_nothing_about_who_wrote_it(conn, monkeypatch):
    monkeypatch.setattr(sandbox, "walled", lambda: False)
    ours, theirs = db.create_project(conn, "Ours"), db.create_project(conn, "By sync")
    for name in ("memory", "watering", "thirsty"):
        save(conn, ours, name, CODE[name])
        db.create_part(conn, theirs, name, CODE[name], kind=db.CODE_KIND)
    assert weeks.may_run(conn, ours, "thirsty", SIGNALS)[1] is None
    assert weeks.may_run(conn, theirs, "thirsty", SIGNALS)[1] == "elsewhere"


@pytest.fixture
def held(conn, monkeypatch):
    """Weeks that start and wait to be let go: (the project, look at one assembly, the runs that were stopped, let them go, one has started)."""
    stopped, go, started = [], threading.Event(), threading.Event()

    def run(job, stop=None):
        started.set()
        while not go.wait(0.01):
            if stop.is_set():
                stopped.append(job["files"]["thirsty"][-9:])
                break
        return case(job["case"], [(0, 2.0)])

    monkeypatch.setattr(weeks, "run", run)
    monkeypatch.setattr(crew, "memory", lambda: (16, 9))
    project_id = db.create_project(conn, "Ours")
    for name in ("memory", "watering", "thirsty"):
        save(conn, project_id, name, CODE[name])
    yield project_id, lambda part="one": weeks.looked(conn, {"id": part, "project_id": project_id}, record(), "clue", "thirsty", SIGNALS), stopped, go, started
    go.set()


def until(there):
    """Wait for it. The two minutes only end a test that would never end."""
    end = time.monotonic() + 120
    while not there():
        assert time.monotonic() < end, "it never came"
        time.sleep(0.01)


def test_a_program_that_has_to_wait_for_a_yes_stops_the_week_of_the_one_before(conn, held, monkeypatch):
    project_id, look, stopped, _, started = held
    assert look()["state"] == "running"
    until(started.is_set)  # a week that is taken back before it starts has nothing to stop
    monkeypatch.setattr(weeks, "may_run", lambda *a: (None, "yes"))
    assert look()["state"] == "waiting"
    until(lambda: stopped)


def test_two_assemblies_with_a_board_of_one_name_dont_stop_each_other(held):
    _, look, stopped, go, _ = held
    assert look("one")["state"] == look("two")["state"] == look("one")["state"] == "running" and len(weeks._queue) == 2
    go.set()
    until(lambda: look("one")["state"] == look("two")["state"] == "done")
    assert not stopped


@pytest.mark.parametrize("spoilt", ["[]", "{", "[1]", '[{"case": "dry"}]', "[" * 5000])
def test_a_kept_week_that_isnt_one_runs_again(held, spoilt):
    _, look, _, go, _ = held
    go.set()
    until(lambda: look()["state"] == "done")
    [file] = weeks._file("x" * 32).parent.glob("*.json")
    good = json.loads(file.read_text())
    file.write_text(spoilt)
    until(lambda: look()["state"] == "done")
    file.write_text(json.dumps([{**one, "more": "x"} for one in good]))
    assert "more" not in look()["cases"][0]


def test_a_pipe_that_takes_a_little_at_a_time(monkeypatch):
    weeks.held()  # looked up once in each process, with a program and a pipe of its own
    real = weeks.subprocess.Popen

    class Slow:
        def __init__(self, pipe):
            self.pipe = pipe

        def write(self, said):
            return self.pipe.write(said[:max(1, len(said) - 1)])

        def close(self):
            self.pipe.close()

    def start(*a, **k):
        process = real(*a, **k)
        process.stdin = Slow(process.stdin)
        return process

    monkeypatch.setattr(weeks.subprocess, "Popen", start)
    assert pump(ran("pump.value = True\ntime.sleep(5)\npump.value = False"))["longest"] == pytest.approx(5, abs=0.01)


def test_the_time_a_program_computes_is_counted_in_fine_steps_and_without_its_waits():
    """In steps of 16 ms, as Windows counts by default, two of them were too much for code that is fine."""
    from nurb import week_run

    clock, steps = week_run._fine(), []
    began, end = clock(), time.perf_counter() + 0.05
    last = began
    while time.perf_counter() < end:
        now = clock()
        if now > last:
            steps.append(now - last)
        last = now
    assert steps and sorted(steps)[len(steps) // 2] < 0.001 and last - began < 0.06
    before = clock()
    time.sleep(0.1)
    assert clock() - before < 0.01
