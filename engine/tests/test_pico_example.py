"""The plant for a Raspberry Pi Pico, as it lies in examples: it builds, its wires and its programs fit each other, and it never floods."""

import contextlib
import json
import math
import pathlib
import re
import sys
import types

import pytest
from test_weeks import job

from nurb import circuit, db, engine_run, folder, programs, quotes, weeks

pytestmark = pytest.mark.xdist_group("pico_example")  # one process, because `built` takes long to make
ROOT = pathlib.Path(__file__).parents[1] / "examples" / "electronics" / "pico_plant"
CODE = {path.stem: path.read_text(encoding="utf-8") for path in (ROOT / "code").glob("*.py")}


@pytest.fixture(scope="module")
def built(tmp_path_factory):
    home = tmp_path_factory.mktemp("home")
    with pytest.MonkeyPatch.context() as patch:
        patch.setenv("NURB_HOME", str(home))
        with contextlib.closing(db.connect()) as conn:
            project, _ = folder.import_folder(conn, ROOT)
            db.approve_project(conn, project)
            part = next(row for row in db.parts_of(conn, project) if row["name"] == "thirsty_plant")
            run_id, _ = engine_run.run_build(conn, part["id"])
            run = dict(conn.execute("SELECT * FROM build_runs WHERE id = ?", (run_id,)).fetchone())
            [told] = circuit.of_project(conn, project)
    return run, told


def test_it_builds_and_nothing_is_in_the_way(built):
    run, _ = built
    assert run["status"] == "ok", run["error"]
    assert not [f for f in json.loads(run["findings"]) if f["severity"] == "fail"]


def test_its_wires_and_its_program_fit_and_nothing_is_soldered(built):
    _, told = built
    assert told["findings"] == []  # also no number without somebody's words for it, and no pin that has to be soldered
    [program] = told["programs"]
    signals = program["signals"]
    assert (signals["pump"], signals["soil_data"], signals["soil_clock"]) == ("board.GP22", "board.GP4", "board.GP5")
    assert programs.check("thirsty", CODE, signals, "raspberry_pi_pico") == []
    # 370 mA for the pump, 40 for the screen, 250 kept free for the board, 20 for the sensor through a converter.
    assert told["budget"]["charger.USB"]["draws"] < 700 and told["budget"]["charger.USB"]["peak"] < 2500


def test_every_quote_is_one_that_can_be_looked_up(built):
    _, told = built
    said = [source for device in told["devices"] for source in device["sources"]]
    assert sum(len(source) == 3 for source in said) >= 15
    assert not [source for source in said if len(source) == 3 and quotes.problem(source[2])]


def plant(**more):
    names = types.SimpleNamespace(__dict__={})
    exec(CODE["watering"], names.__dict__)  # nurb's own example
    return names, names.Plant(**more)


def days(one, wet, hours, start=0):
    """The seconds of pump and the faces, asked once a minute. `wet` is a function of the hour."""
    said = [one.step(start + 60 * n, wet(n / 60)) for n in range(int(hours * 60))]
    return sum(seconds for seconds, _ in said), [state for _, state in said]


def test_it_drinks_when_dry_and_no_more_than_six_times_a_day():
    _, one = plant()
    drunk, faces = days(one, lambda h: 0.2 + 0.03 * (int(h * 6) % 2 == 0) + h * 0.02 if h < 5 else 0.3, 24)
    assert 0 < drunk <= 10 and faces[0] == "thirsty"
    assert days(plant()[1], lambda h: 0.7, 48)[0] == 0


@pytest.mark.parametrize("wet, face", [(None, "wire"), (0.01, "out of the soil")])
def test_without_a_feeling_it_never_drinks(wet, face):
    drunk, faces = days(plant()[1], lambda h: wet, 48)
    assert drunk == 0 and all(face in said for said in faces)


def test_an_empty_glass_stops_it_and_stays_its_question():
    _, one = plant()
    drunk, faces = days(one, lambda h: 0.2 if h < 3 else 0.01, 72)
    assert drunk == 6.0 and faces[-1] == "stopped: is the glass empty?" and not any("out of the soil" in said for said in faces)
    # One press: a small drink, and it tries again.
    assert one.press(72 * 3600) == 1.0 and one.stuck is None


def test_neither_a_held_button_nor_a_power_cut_gives_more_water():
    kept = []
    _, one = plant(keep=lambda ago, stopped: kept.append((ago, stopped)))
    assert sum(one.press(n) for n in range(100)) == 6.0
    _, again = plant(ago=kept[-1][0], stopped=kept[-1][1])
    assert again.press(0) == 0 and days(again, lambda h: 0.2, 23)[0] == 0


def test_its_face_does_not_change_its_mind_at_the_border():
    _, one = plant()
    one.next = 1e9  # no drink, only the face
    faces = days(one, lambda h: 0.4 + (0.015 if int(h * 60) % 2 else -0.015), 5)[1]
    assert sum(a != b for a, b in zip(faces, faces[1:])) <= 1


def both(which, **more):
    """Either plant, and its dry soil as its own sensor says it."""
    names = {}
    exec((ROOT.parent / which / "code" / "watering.py").read_text(encoding="utf-8"), names)
    return (names["Plant"](2.6, 1.2, 2.04, **more), lambda n: 2.3 - 0.05 * (n % 2)) if which == "plant" else (names["Plant"](**more), lambda n: 0.2 + 0.05 * (n % 2))


@pytest.mark.parametrize("which", ["plant", "pico_plant"])
@pytest.mark.parametrize("minutes", [15, 25, 66, 300, 1441])
def test_power_cuts_bring_neither_a_flood_nor_a_day_of_thirst(which, minutes):
    """The power is gone for a moment every so often, for ten days, and the soil stays dry."""
    kept, drinks, saved = [(), False], [], 0

    def keep(ago, stopped):
        nonlocal saved
        kept[:], saved = [ago, stopped], saved + 1

    for began in range(0, 10 * 1440, minutes):
        one, soil = both(which, ago=kept[0], stopped=kept[1], keep=keep)
        for now in range(min(minutes, 10 * 1440 - began)):
            seconds, _ = one.step(now * 60, soil(now // 10))
            drinks += [(began + now, seconds)] if seconds else []
    for at, _ in drinks:
        assert sum(at <= t < at + 1440 for t, _ in drinks) <= 6
    # The day goes on even when the power never holds for half an hour, and the board's memory isn't written all the time.
    assert max(b - a for (a, _), (b, _) in zip(drinks, drinks[1:])) < 1.6 * 1440
    assert saved / 10 < 15 + 1440 / minutes * (1 + math.log2(minutes / 10))  # 10, 20, 40 minutes after each start, and at each drink


@pytest.mark.parametrize("which", ["plant", "pico_plant"])
def test_after_days_without_power_it_takes_a_small_drink_at_once(which):
    one, soil = both(which, ago=[60, 50, 40, 30, 20])
    said = [one.step(60 * n, soil(n // 10))[0] for n in range(60)]
    assert [s for s in said if s] == [1.0]
    full, soil = both(which, ago=[60, 50, 40, 30, 20, 10])  # what it surely had today counts
    assert not any(full.step(60 * n, soil(n // 10))[0] for n in range(60 * 13))


@pytest.mark.parametrize("which", ["plant", "pico_plant"])
def test_a_dry_day_after_the_last_drink_is_no_empty_glass(which):
    """It asks many times whether to drink while it waits for the next day, and the soil only gets drier."""
    one, _ = both(which)
    wet, said, drinks = 0.2, [], 0
    for n in range(3 * 1440):
        seconds, face = one.step(n * 60, 2.6 - 1.4 * wet if which == "plant" else wet)
        wet, drinks = wet + 0.025 * seconds / 2 * 1.2 - 0.12 / 1440, drinks + bool(seconds)
        said.append(face)
    assert drinks >= 12 and not any("glass" in face for face in said)


class Flash:
    """A board's memory. `cut` is how many of its steps still happen before the power goes: an erase, or one byte written."""

    def __init__(self, pages):
        self.held, self.cut, self.erased = bytearray(b"\xff" * 4096 * pages), None, 0

    def __len__(self):
        return len(self.held)

    def __getitem__(self, at):
        return self.held[at]

    def _step(self):
        if self.cut is not None:
            if not self.cut:
                raise EOFError
            self.cut -= 1

    def __setitem__(self, at, said):
        after = bytearray(self.held)
        after[at] = said
        page = at.start // 4096 * 4096
        if len(self.held) > 4096 or any(byte != 255 for byte in self.held[at]):  # the CLUE's always erases, the Pico's only what isn't empty
            self._step()
            self.held[page:page + 4096] = b"\xff" * 4096
            self.erased += 1
        for n in range(page, page + 4096):
            if self.held[n] != after[n]:
                self._step()
                self.held[n] = after[n]


@pytest.mark.parametrize("pages", [2, 1])
def test_a_power_cut_while_it_saves_leaves_the_copy_before(pages):
    assert CODE["memory"] == (ROOT.parent / "plant" / "code" / "memory.py").read_text(encoding="utf-8")
    names = {}
    exec(CODE["memory"], names)
    ago = b"\x05\x04\x03" + b"\xff" * 3
    for cut in range(20):
        flash = Flash(pages)
        assert names["Memory"](flash, "HHB6s").said is None
        for n in range(1, 40):
            memory = names["Memory"](flash, "HHB6s")  # as after each start
            memory.write(330, 1900, 0, bytes([n]) + ago[1:])
            flash.cut = cut
            with contextlib.suppress(EOFError):
                memory.write(330, 1900, 1, bytes([n]) + ago[1:])
            flash.cut = None
            air, water, _, said = names["Memory"](flash, "HHB6s").said
            assert (air, water, said[0]) == (330, 1900, n)


def test_a_full_page_is_erased_seldom_and_the_newest_copy_counts():
    names = {}
    exec(CODE["memory"], names)
    flash = Flash(1)
    flash.held[:] = bytes(range(256)) * 16  # what another program left there
    memory = names["Memory"](flash, "HHB6s")
    assert memory.said is None
    for n in range(1, 2001):
        memory.write(330, 1900, n % 2, bytes([n % 250] * 6))
        if n % 97 == 0:
            memory = names["Memory"](flash, "HHB6s")
        assert memory.said == [330, 1900, n % 2, bytes([n % 250] * 6)]
    assert flash.erased < 2000 / 100


def test_all_drinks_ever_are_counted_through_power_cuts():
    """The one that the power cut stopped was none, and learning the sensor again doesn't start the count again."""
    folder_ = ROOT.parent / "plant" / "code"
    code = {name: (folder_ / f"{name}.py").read_text(encoding="utf-8") for name in ("thirsty", "watering", "memory")}
    line = "        if now - said > 10 or"
    assert line in code["thirsty"]
    code["thirsty"] = code["thirsty"].replace(line, "        if drinks() == 7:\n            forget()\n            raise ValueError('counted %d %s' % (drinks(), kept()))\n" + line)
    said = weeks.run(job(code, case="power", days=2))
    assert "counted 7 None" in said["stops"][0][2] and said["restarts"] >= 1
    runs = [long for at, long in said["motors"]["pump"]["runs"] if at <= said["stops"][0][0]]
    assert sum(long > 0.9 for long in runs) == 7 and len(runs) == 8


def test_both_plants_tell_nurb_the_same_things():
    """What the page draws from comes by these names, in this order: the first is the curve's."""
    lines = [re.search(r'print\("nurb (soil=[^"]+)"', (ROOT.parent / which / "code" / "thirsty.py").read_text(encoding="utf-8"))[1] for which in ("plant", "pico_plant")]
    names = [[pair.split("=")[0] for pair in line.split()] for line in lines]
    assert names[0] == names[1] and names[0][:5] == ["soil", "state", "air", "wet", "thirsty"]


def shape(name, root=ROOT):
    """One of its parts as a solid, as it prints. The CLUE's plant has a `system` too, so this one is gone again afterwards."""
    before, there = sys.modules.pop("system", None), {}
    sys.path.insert(0, str(root))
    try:
        exec((root / "parts" / f"{name}.py").read_text(encoding="utf-8"), there)
        return there[name](), there
    finally:
        sys.path.remove(str(root))
        sys.modules.pop("system", None)
        if before is not None:
            sys.modules["system"] = before


def test_a_usb_plug_reaches_the_port_of_the_closed_box():
    """USB goes in last, when everything is closed. A common micro USB plug is 10.8 x 6.4 mm, and nothing may be in its way from
    outside to the port."""
    face, size = shape("face")
    back, little_pot = shape("back")[0], shape("little_pot")[0]
    pos, rot = size["Pos"], size["Rot"]
    port = size["FRONT"] - 13.3
    plug = size["block"](26.9, 90, size["MIDDLE"] - 5.4, size["MIDDLE"] + 5.4, port - 3.2, port + 3.2)
    box = [face, pos(0, 0, size["D"]) * rot(0, 180, 0) * back, pos(0, 0, -size["POT_D"]) * little_pot, size["expander"](), size["pico"](), size["screen"]()]
    met = [plug & piece for piece in box]
    assert [round(sum(solid.volume for solid in one.solids()) if one else 0, 2) for one in met] == [0] * 6
    # The same plug one centimeter further up meets the wall, so this does look.
    assert sum(solid.volume for solid in (pos(0, 10, 0) * plug & face).solids()) > 10
