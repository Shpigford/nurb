"""CircuitPython's drivers: which a program needs, what they may do, and how they get onto a board. The bundle here is a pretend one."""

import contextlib
import io
import os
import zipfile

import pytest
from pretend_board import Board, again, fill
from test_board_copy import CLUE, CODE, ONE, has
from test_board_link import desk, library, until  # noqa: F401

from nurb import board_copy, board_drivers, board_tools, consent, guide, programs
from nurb.board_book import BOARDS
from nurb.board_drive import Drive
from nurb.board_finding import Trouble
from nurb.board_serial import Files

BME = {"thirsty.py": b"import board\nfrom adafruit_bme280 import basic\n", "wiring.py": b"import board\n"}


def bundle(major="11", more=()):
    data = io.BytesIO()
    with zipfile.ZipFile(data, "w") as z:
        at = f"adafruit-circuitpython-bundle-{major}.x-mpy-20261225"
        for name, said in {
            "lib/adafruit_bme280/__init__.py": "", "lib/adafruit_bme280/basic.mpy": f"basic for {major}" * 100, "lib/adafruit_bme280/a.mpy.license": "MIT", "lib/neopixel.mpy": "lights",
            "lib/adafruit_register/i2c_bits.mpy": "bits", "lib/adafruit_bus_device/i2c_device.mpy": "bus", "lib/adafruit_bme280_other.mpy": "no",
            "examples/bme280_normal_mode.py": "normal", "examples/bme280_simpletest.py": "import board\nprint('hello')\n", **dict(more),
        }.items():
            z.writestr(f"{at}/{name}", said)
    return data.getvalue()


@pytest.fixture(autouse=True)
def fetched(monkeypatch):
    """Which bundles were asked for."""
    asked = []
    monkeypatch.setattr(board_tools, "fetch", lambda it, folder, what: asked.append(it["url"]) or bundle("10" if "-10.x-" in it["url"] else "11"))
    return asked


def test_the_list_holds_together():
    every = board_drivers.all_of_them()
    assert len(every) > 400 and {"adafruit_bme280", "neopixel", "adafruit_ssd1306"} <= set(every)
    modules = frozenset().union(*(known["modules"] for known in BOARDS.values()))
    for name, it in every.items():
        assert it["about"] and set(it.get("needs", ())) <= set(every) - {name}, name
        assert {*it.get("uses", ()), *it.get("may", ())} <= modules, name
    assert all(len(it["sha256"]) == 64 for it in board_drivers._known()["files"].values())


def test_what_a_driver_needs_comes_along_and_what_the_board_has_doesnt():
    assert board_drivers.needed(["board", "adafruit_bme280"]) == ["adafruit_bme280", "adafruit_bus_device"]
    assert board_drivers.needed(["adafruit_bme280"], CLUE) == ["adafruit_bme280"], "a CLUE has the other one built in"
    lacks = next(kind for kind, known in BOARDS.items() if "adafruit_bus_device" not in known["modules"])
    assert board_drivers.needed(["adafruit_bus_device"], lacks) == ["adafruit_bus_device"]


def test_only_its_own_files_and_the_ones_for_this_circuitpython(fetched, tmp_path):
    got = board_drivers.files(["adafruit_bme280"], 11, tmp_path)
    assert set(got) == {"adafruit_bme280/__init__.py", "adafruit_bme280/basic.mpy"} and b"for 11" in got["adafruit_bme280/basic.mpy"]
    assert b"for 10" in board_drivers.files(["adafruit_bme280"], 10, tmp_path)["adafruit_bme280/basic.mpy"]
    assert board_drivers.files([], 11, tmp_path) == {} and len(fetched) == 2


def test_nothing_in_a_bundle_gets_out_of_its_folder(monkeypatch, tmp_path):
    monkeypatch.setattr(board_tools, "fetch", lambda *a: bundle(more=[("lib/adafruit_bme280/../../code.py", "evil"), ("lib/adafruit_bme280//x.mpy", "evil")]))
    assert set(board_drivers.files(["adafruit_bme280"], 11, tmp_path)) == {"adafruit_bme280/__init__.py", "adafruit_bme280/basic.mpy"}


def rules(source, board=CLUE):
    return [(row["rule"], row["plain"]) for row in programs.check("one", {"one": source}, None, board) if row["severity"] == "fail"]


def test_the_check_looks_into_a_driver():
    assert rules("import adafruit_bme280, neopixel\n") == []
    assert rules("import adafruit_bme999\n")[0][0] == "not_on_board"
    assert "acts_as_keyboard" in [rule for rule, _ in rules("from adafruit_hid.keyboard import Keyboard\n")]
    assert "own_network" in [rule for rule, _ in rules("import adafruit_portalbase\n")], "it goes online by itself"
    (rule, plain), = rules("import adafruit_ili9341\n", next(kind for kind, known in BOARDS.items() if "displayio" not in known["modules"] and "busdisplay" not in known["modules"]))
    assert rule == "not_on_board" and "needs" in plain


def test_the_question_names_the_drivers():
    said = programs.can({"one": "import adafruit_bme280\nfrom adafruit_hid.mouse import Mouse\n"}, [])
    assert said[0].startswith("Type and click") and said[-1] == "Use 2 of CircuitPython’s own drivers: adafruit_bme280, adafruit_hid"
    assert programs.can({"one": "import board\n"}, []) == []


@pytest.mark.parametrize("serial", [False, True])
def test_drivers_go_first_stay_for_the_next_version_and_go_with_the_last(tmp_path, serial):
    board = Board(fill(tmp_path / "d"), serial=serial)
    lib = {"adafruit_bme280/__init__.py": b"", "adafruit_bme280/basic.mpy": b"basic" * 300}

    def go(files, drivers, n):
        wire = board.wire()
        board_copy.put(wire, Files(wire) if serial else Drive(board.folder), files, "thirsty", CLUE, board.uid, tmp_path / f"kept{n}", again(board), drivers=drivers)
        return sorted(p.name for p in board.folder.glob("nurb_*"))

    first = f"nurb_lib_{board_copy.revision(lib)}"
    assert go(BME, lib, 1) == [f"nurb_{board_copy.revision(BME)}", first] and has(board, first, lib)
    assert f"sys.path.insert(1, '/{first}')" in (board.folder / "code.py").read_text()
    steps = board.steps
    newer = {**BME, "wiring.py": b"import board\nX = 1\n"}
    assert go(newer, lib, 2) == [f"nurb_{board_copy.revision(newer)}", first] and has(board, first, lib)
    assert not serial or board.steps - steps < 16, "they aren't sent again"
    (board.folder / first / "adafruit_bme280" / "mine.txt").write_text("my notes")
    assert go(BME, lib, 3) == sorted([f"nurb_{board_copy.revision(BME)}", first, f"{first}b"]), "a folder that somebody changed stays"
    assert go(CODE, None, 4) == [ONE, first] and not (tmp_path / "kept4").exists()


def test_the_power_gone_at_any_moment_never_leaves_a_program_without_its_drivers(tmp_path, monkeypatch):
    monkeypatch.setattr(board_copy, "HEARS", 0.05)  # dozens of times
    lib = {"adafruit_bme280/__init__.py": b"", "adafruit_bme280/basic.mpy": b"basic" * 300}
    name = f"nurb_lib_{board_copy.revision(lib)}"
    for cut in range(1, 99):
        board = Board(fill(tmp_path / f"d{cut}"), serial=True)
        board.cut = cut
        with contextlib.suppress(Trouble):
            wire = board.wire()
            board_copy.put(wire, Files(wire), BME, "thirsty", CLUE, board.uid, tmp_path / f"k{cut}", again(board), drivers=lib)
            break
        starts = (board.folder / "code.py").read_text() if (board.folder / "code.py").exists() else ""
        assert "nurb_lib_" not in starts or has(board, name, lib), cut
        board = Board(board.folder, serial=True)
        if cut % 3 == 0:
            wire = board.wire()
            board_copy.put(wire, Files(wire), BME, "thirsty", CLUE, board.uid, tmp_path / f"again{cut}", again(board), drivers=lib)
            assert any(has(board, p.name, lib) and p.name in (board.folder / "code.py").read_text() for p in board.folder.glob("nurb_lib_*"))
    assert 10 < cut < 98


def test_a_driver_that_needs_what_this_very_board_lacks_never_replaces_what_runs(tmp_path):
    board = Board(fill(tmp_path / "d", code="old"))
    with pytest.raises(Trouble, match="needs busdisplay"):
        board_copy.put(board.wire(), Drive(board.folder), {"thirsty.py": b"import adafruit_st7789\n"}, "thirsty", CLUE, board.uid, tmp_path / "k", again(board), drivers={"adafruit_st7789.mpy": b"x"})
    assert (board.folder / "code.py").read_text() == "old"


def test_from_the_import_to_the_board(desk, library, monkeypatch, fetched):  # noqa: F811
    from nurb import db

    conn, project, _, _ = library
    db.add_revision(conn, db.programs_of(conn, project)[0]["id"], "import wiring\nimport neopixel\nprint(wiring.SOIL)\n")
    assert consent.bundle(conn, project, "thirsty", {"soil": "board.P1"})["drivers"] == ["neopixel"]
    monkeypatch.setattr("pretend_board.BUILT_IN", {"struct", "neopixel_write", "digitalio", "adafruit_pixelbuf"})

    def offline(*a):
        raise Trouble("offline", "no net")

    with monkeypatch.context() as patch:
        patch.setattr(board_tools, "fetch", offline)
        with pytest.raises(Trouble):
            desk.load(project, "person")
    assert (desk.table.board.folder / "code.py").read_text() == "print('mine')" and desk.table.board.mode == "running"
    desk.load(project, "person")
    lib, = desk.table.board.folder.glob("nurb_lib_*")
    assert {p.name for p in lib.iterdir()} == {"neopixel.mpy"} and fetched
    until(desk, project, "running")


def test_a_yes_to_somebody_elses_program_names_its_drivers(library):  # noqa: F811
    from nurb import db

    conn, project, _, _ = library
    row = db.programs_of(conn, project)[0]["id"]
    before = consent.bundle(conn, project, "thirsty", {})["hash"]
    db.add_revision(conn, row, db.programs_of(conn, project)[0]["source"] + "import neopixel\n")
    assert consent.bundle(conn, project, "thirsty", {})["hash"] != before


def test_an_agent_finds_a_driver_and_its_example():
    page = guide.topic_text("electronics-drivers/bme280")
    assert "`adafruit_bme280`" in page and len(page) < 3000
    page = guide.topic_text("electronics-drivers/adafruit_bme280")
    assert "print('hello')" in page and "adafruit_bus_device with it" in page and "simpletest" in page
    with pytest.raises(LookupError):
        guide.topic_text("electronics-drivers/hamster")


@pytest.mark.skipif(not os.environ.get("NURB_CIRCUITPYTHON"), reason="NURB_CIRCUITPYTHON doesn't name CircuitPython's interpreter")
def test_circuitpython_finds_a_driver_where_nurb_puts_it(tmp_path):
    import subprocess

    lib = tmp_path / "nurb_lib_12345678" / "adafruit_thing"
    lib.mkdir(parents=True)
    (lib / "__init__.py").write_text("")
    (lib / "basic.py").write_text("from . import other\nfrom adafruit_more import X\nSAYS = other.WORD + X\n")
    (lib / "other.py").write_text("WORD = 'found'\n")
    (lib.parent / "adafruit_more.py").write_text("X = ' it'\n")
    (tmp_path / "nurb_12345678").mkdir()
    (tmp_path / "nurb_12345678" / "one.py").write_text("from adafruit_thing import basic\nprint(basic.SAYS)\n")
    paths = [line.replace("'/", f"'{tmp_path}/") for line in board_copy.STARTER.format("nurb_12345678", "12345678", "one", board_copy.LIB.format("nurb_lib_12345678")).splitlines() if line.startswith("sys.path") or line.startswith("import one")]
    (tmp_path / "go.py").write_text("import sys\n" + "\n".join(paths) + "\n")
    ran = subprocess.run([os.environ["NURB_CIRCUITPYTHON"], str(tmp_path / "go.py")], capture_output=True, text=True, timeout=30)
    assert ran.stdout == "found it\n", ran.stderr
