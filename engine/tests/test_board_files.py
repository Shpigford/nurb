"""The files of a board of the person's own, read back: a right one passes, and every planted fault is found."""

import copy
import dataclasses
import io
import math
import zipfile

import pytest
from test_board_traces import design
from test_own_board import record

from nurb import board_files as files, board_read as reader, board_traces, footprints, own_board



@pytest.fixture(autouse=True)
def _open(monkeypatch):
    monkeypatch.setattr(own_board, "OPEN", True)


@pytest.fixture
def plant():
    one = copy.deepcopy(record(size=(60, 46)))
    return one, own_board.made(one)


def wrong(one, made=None, change=None):
    """What the reader says of the files of this board, after `change` had its hands on their texts."""
    texts = files.write(made or own_board.made(one), "Thirsty plant", 1)
    if change:
        change(texts)
    return reader.faults(files.packed(texts), one, own_board.loud(one), "Thirsty plant, board 1")


def test_the_plants_board_passes(plant):
    one, _ = plant
    data = files.saved(one, "Thirsty plant", 1)
    assert data == files.saved(one, "Thirsty plant", 1), "the same board, the same file"
    assert sorted(zipfile.ZipFile(io.BytesIO(data)).namelist()) == ["board.GBL", "board.GBO", "board.GBS", "board.GKO", "board.GTL", "board.GTO", "board.GTS", "board.drl"]


def test_the_reader_never_sees_the_plan():
    source = open(reader.__file__, encoding="utf-8").read()
    code = source.split('"""', 2)[2]
    assert not any(word in code for word in ("own_board.", "import own_board", "board_traces", "board_files", "footprints"))


def moved(made, **changes):
    return dataclasses.replace(made, **changes)


def test_a_mirrored_pico_is_found(plant, monkeypatch):
    """What came out if the board were made from the picture of the Pico from below."""
    one, _ = plant
    under = footprints.MODULES["raspberry_pi_pico"]
    over = tuple(dataclasses.replace(pad, at=(round(21 - pad.at[0], 2), pad.at[1])) for pad in under.pads)
    monkeypatch.setitem(footprints.MODULES, "raspberry_pi_pico", dataclasses.replace(under, pads=over))
    own_board._tried.cache_clear(), own_board._why_not.cache_clear()
    said = wrong(one)
    own_board._tried.cache_clear(), own_board._why_not.cache_clear()
    assert any("doesn't get to" in line for line in said) and any("joined and must not be" in line for line in said)


def test_a_missing_trace_is_found(plant):
    one, made = plant
    for n, trace in enumerate(made.traces):
        said = wrong(one, moved(made, traces=made.traces[:n] + made.traces[n + 1:]))
        assert any("doesn't get to" in line for line in said), trace


def test_a_short_is_found(plant):
    one, made = plant
    soil = [hole.at for hole in made.laid.holes if hole.part == "soil"]
    said = wrong(one, moved(made, traces=(*made.traces, board_traces.Trace("x", 1, (soil[1], soil[2]), 0.3))))
    assert any("joined and must not be" in line for line in said)


def test_two_rows_that_changed_places_are_found(plant):
    one, made = plant
    at = {(hole.part, n % 3): hole.at for n, hole in enumerate(made.laid.holes[40:])}
    other = {"soil": "cable", "cable": "soil"}
    holes = [*made.laid.holes[:40], *(dataclasses.replace(hole, at=at[other[hole.part], n % 3]) for n, hole in enumerate(made.laid.holes[40:]))]
    own = one["own_board"]
    laid = dataclasses.replace(made.laid, holes=tuple(holes))
    lines, vias = board_traces.route(laid, board_traces.links(laid, own["rows"], {"cable": 370}, "pico"))
    assert any("doesn't get to" in line for line in wrong(one, moved(made, laid=laid, traces=tuple(lines), vias=tuple(vias))))


def test_a_pump_on_the_sensors_ground_is_found(plant):
    one, made = plant
    laid, own = made.laid, one["own_board"]
    links = board_traces.links(laid, own["rows"], {}, "pico")
    quiet = next(hole for hole in laid.holes if hole.quiet)
    links = [dataclasses.replace(link, end=quiet, net="G", width=1.0) if link.end.pin == "GND" else dataclasses.replace(link, width=1.0 if link.net == "VSYS" else link.width) for link in links]
    lines, vias = board_traces.route(laid, links)
    said = wrong(one, moved(made, traces=tuple(lines), vias=tuple(vias)))
    assert "the current of cable runs over the ground of soil" in said and "the current of cable runs over the quiet ground" in said


def test_a_thin_trace_is_found(plant):
    one, made = plant
    thin = tuple(dataclasses.replace(trace, width=0.25) if trace.net == "VSYS" else trace for trace in made.traces)
    one["devices"]["pump"]["pins"]["red"]["takes"] = 1500
    assert any("mm wide and needs" in line for line in reader.faults(files.packed(files.write(moved(made, traces=thin), "x", 1)), one, {"cable": 1500}, "x, board 1"))


def replaced(ending, old, new, count=-1):
    def change(texts):
        assert old in texts[ending], f"{old} is not in {ending}"
        texts[ending] = texts[ending].replace(old, new, count)

    return change


def without(ending, n):
    def change(texts):
        lines = texts[ending].splitlines()
        del lines[[i for i, line in enumerate(lines) if line.endswith("D03*") or line.startswith("X")][n]]
        texts[ending] = "\n".join([*lines, ""])

    return change


def added(ending, *rows):
    def change(texts):
        texts[ending] = texts[ending].replace("M02*", "\n".join([*rows, "M02*"]))

    return change


@pytest.mark.parametrize("change, says", [
    (replaced("board.drl", "T1C1.020", "T1C0.800"), "and a pin needs 1"),
    (replaced("board.drl", "T2C0.400", "T2C2.000"), "belongs to nothing"),
    (without("board.drl", 3), "is missing"),
    (without("board.drl", -1), "the screw hole"),
    (replaced("board.drl", "T3C2.700", "T3C1.000"), "the screw hole"),
    (without("board.GTS", 5), "the solder mask is wrong at"),
    (without("board.GBS", 5), "the solder mask is wrong at"),
    (added("board.GTS", "X30000000Y30000000D03*"), "and nothing is there"),
    (without("board.GTL", 5), "the hole"),
    (added("board.GTL", "X55000000Y20000000D02*", "X56000000Y20000000D01*"), "belong"),
    (added("board.GBL", "X200000Y20000000D02*", "X2370000Y26090000D01*"), "too close to the edge"),
    (added("board.GTL", "X2900000Y5500000D02*", "X3000000Y5500000D01*"), "under the head of a screw"),
    (replaced("board.GKO", "Y46000000", "Y45000000"), "the outline isn't the board's"),
    (lambda texts: texts.update({"board.GKO": texts["board.GKO"].replace("X60000000", "X58000000")}), "the outline isn't the board's"),
    (replaced("board.GTL", "%MOMM*%", "%MOIN*%"), "can't be read"),
    (replaced("board.GTL", "M02*", ""), "can't be read"),
    (replaced("board.GTL", "%FSLAX46Y46*%", "%FSLAX35Y35*%"), "can't be read"),
    (lambda texts: texts.pop("board.GBS"), "the ZIP has"),
    (lambda texts: texts.update({"board.GTO": texts["board.GBO"].replace("Legend,Bot", "Legend,Top")}), "doesn't say"),
    (added("board.GTO", "D10*", "X2370000Y8510000D03*"), "print lies on the pin"),
])
def test_a_fault_in_a_file_is_found(plant, change, says):
    said = wrong(plant[0], change=change)
    assert said and any(says in line for line in said), said


def line_after(ending, mark, *rows):
    def change(texts):
        assert mark in texts[ending]
        texts[ending] = texts[ending].replace(mark, "\n".join([mark, *rows]), 1)

    return change


# Everything here once got past the reader.
@pytest.mark.parametrize("change", [
    line_after("board.GTL", "G01*", "M02*"), line_after("board.GKO", "G01*", "M02*"),
    replaced("board.GTL", "Copper,L1,Top", "Copper,L2,Bot"), replaced("board.GTL", "Copper,L1,Top", "Soldermask,Top"), replaced("board.GTL", "Positive", "Negative"),
    replaced("board.drl", "MixedPlating,1,2", "NonPlated,1,2,NPTH"),
    replaced("board.GTL", "%LPD*%", "G70%LPD*%"), replaced("board.GTL", "%MOMM*%", "G91%MOMM*%"), replaced("board.GTL", "%FSLAX46Y46*%", "%FSLAX16Y16*%"),
    line_after("board.GTL", "%ADD10C,1.600*%", "%ADD10C,0.100*%"), replaced("board.drl", "T1C1.020", "T1C5.000\nT1C1.020"),
    replaced("board.drl", "\n%\n", "\n"), replaced("board.drl", "G05\nT1\n", "G05\n"),
])
def test_a_file_that_is_not_as_nurb_writes_it_is_refused(plant, change):
    assert any("can't be read" in line for line in wrong(plant[0], change=change))


def test_two_files_of_one_name_are_refused(plant):
    one, made = plant
    texts = files.write(made, "Thirsty plant", 1)
    out = io.BytesIO(files.packed(texts))
    with zipfile.ZipFile(out, "a") as pack, pytest.warns(UserWarning):
        pack.writestr("board.GTL", "")
    assert "the ZIP has" in reader.faults(out.getvalue(), one, own_board.loud(one), "Thirsty plant, board 1")[0]


@pytest.mark.parametrize("a, b", [("VBUS", "RUN"), ("VBUS", "EN"), ("VREF", "RUN")])
def test_two_pins_nobody_uses_are_not_joined_either(plant, a, b):
    """5 V on RUN breaks a Pico."""
    one, made = plant
    (x0, y), (x1, _) = (next(hole.at for hole in made.laid.holes if hole.name == name) for name in (a, b))
    short = board_traces.Trace("x", 1, ((x0, y), (x0, y - 2), (x1, y - 2), (x1, y)), 0.3)
    assert any("unused pin" in line and "must not be" in line for line in wrong(one, moved(made, traces=(*made.traces, short))))


@pytest.mark.parametrize("over", [0.0002, 0.01, 0.05])
def test_a_trace_that_only_touches_its_pin_is_found(plant, over):
    one, made = plant
    trace = made.traces[0]
    (x, y), (u, v) = trace.points[-1], trace.points[-2]
    far = math.dist((x, y), (u, v))
    back = footprints.RING / 2 + trace.width / 2 - over
    end = x + (u - x) * back / far, y + (v - y) * back / far
    short = dataclasses.replace(trace, points=(*trace.points[:-1], end))
    assert any("doesn't get to" in line for line in wrong(one, moved(made, traces=(short, *made.traces[1:]))))


def test_a_row_of_dots_is_no_trace(plant):
    assert any("has no hole" in line for line in wrong(plant[0], change=added("board.GTL", "D10*", "X56000000Y20000000D03*")))


def test_a_pumps_current_through_a_small_hole_is_found(plant):
    one, made = plant
    n, trace = next((n, trace) for n, trace in enumerate(made.traces) if trace.net == "VSYS")
    a, b = trace.points[0], trace.points[1]
    middle = tuple((p + q) / 2 for p, q in zip(a, b))
    parts = dataclasses.replace(trace, points=(a, middle), side=1 - trace.side), dataclasses.replace(trace, points=(middle, *trace.points[1:]))
    said = wrong(one, moved(made, traces=(*made.traces[:n], *parts, *made.traces[n + 1:]), vias=(*made.vias, board_traces.Via("VSYS", middle))))
    assert any("too small for it" in line for line in said)


def outline(change):
    def do(texts):
        rows = texts["board.GKO"].splitlines()
        n = next(i for i, row in enumerate(rows) if row.endswith("D02*"))
        texts["board.GKO"] = "\n".join([*rows[: n + 1], *change([row for row in rows[n + 1:] if row.endswith("D01*")]), "M02*", ""])

    return do


def test_a_cut_through_the_board_is_found(plant):
    assert "the outline isn't the board's" in wrong(plant[0], change=outline(lambda rows: [*rows[:-1], "X30000000Y0D01*", "X30000000Y44000000D01*", "X30000000Y0D01*", rows[-1]]))


def test_a_corner_cut_off_is_found(plant):
    # Past the upper right corner in one straight line, 3.9 mm from it.
    far = lambda row: (min(int(row[1:].split("Y")[0]), 56_100_000), min(int(row.split("Y")[1][:-4]), 46_000_000))  # noqa: E731
    assert "the outline isn't the board's" in wrong(plant[0], change=outline(lambda rows: [row if far(row)[1] < 40_000_000 or int(row[1:].split("Y")[0]) < 50_000_000 else f"X{far(row)[0]}Y{far(row)[1]}D01*" for row in rows]))


def test_a_mask_open_round_a_screw_is_found(plant):
    assert any("the solder mask is wrong" in line for line in wrong(plant[0], change=replaced("board.GBS", "C,4.200", "C,40.000")))


@pytest.mark.parametrize("says, there", [("USB here", None), ("USB here", (45, 17)), ("Pico", "Pico 2 W"), ("Soil", "Soil 2")])
def test_a_wrong_or_missing_word_is_found(plant, says, there):
    one, made = plant
    words = [word if word.says != says else dataclasses.replace(word, **({"says": there} if isinstance(there, str) else {"at": there})) for word in made.laid.words if word.says != says or there]
    assert wrong(one, moved(made, laid=dataclasses.replace(made.laid, words=tuple(words))))


def test_an_arrow_the_other_way_is_found(plant, monkeypatch):
    monkeypatch.setattr(own_board, "ARROW", own_board.ARROW[::-1])
    assert "the arrow doesn't point at the USB plug" in wrong(plant[0])


@pytest.mark.parametrize("change, says", [
    (lambda texts: texts.update({"board.GBO": texts["board.GTO"].replace("Legend,Top", "Legend,Bot")}), "the back doesn't say"),
    (added("board.GTO", "D10*", "X12000000Y34000000D02*", "X30000000Y34000000D01*"), "runs through a word"),
    (added("board.GTO", "D10*", "X58000000Y20000000D02*", "X62000000Y20000000D01*"), "goes over the edge"),
])
def test_print_that_does_not_belong_is_found(plant, change, says):
    assert any(says in line for line in wrong(plant[0], change=change))


def test_the_back_in_mirror_writing_is_found(plant, monkeypatch):
    real = files._write
    monkeypatch.setattr(files, "_write", lambda gerber, word, mirrored=False: real(gerber, word))
    assert any("the back doesn't say" in line for line in wrong(plant[0]))


def test_another_project_or_number_is_found(plant):
    one, made = plant
    data = files.packed(files.write(made, "Thirsty plant", 1))
    assert reader.faults(data, one, own_board.loud(one), "Thirsty plant, board 2") == ["the print below the Pico doesn't say Thirsty plant, board 2"]


def test_a_second_ground_of_a_motor_counts_too():
    """A thing with two ground wires has a pump's current on both."""
    one = design(("air", 5, ["GP4"]), ("fan", 300, ["GP15"]), size=(60, 46))
    one = copy.deepcopy(one)
    one["devices"]["fan"]["pins"]["S0"]["does"] = "ground"
    one["own_board"]["wires"] = [[a, ["pico", "GND"]] if a == ["fan", "S0"] else [a, b] for a, b in one["own_board"]["wires"]]
    grounds = [a for a, b in one["own_board"]["wires"] if b == ["pico", "GND"]]
    assert ["fan", "-"] in grounds and ["fan", "S0"] in grounds
    made = own_board.made(design(("air", 5, ["GP4"]), ("fan", 300, ["GP15"]), size=(60, 46)))
    fan, air = (next(hole.at for hole in made.laid.holes if (hole.part, hole.pin) == (part, "-")) for part in ("fan", "air"))
    joined = moved(made, traces=(*made.traces, board_traces.Trace("x", 0, (fan, air), 0.3)))
    assert "the current of fan runs over the ground of air" in wrong(one, joined)


@pytest.mark.parametrize("here, there", [("GND", "3V3"), ("Soil", "Pump"), ("SIG", "AOUT")])
def test_a_wrong_word_is_found(plant, here, there):
    one, made = plant
    words = tuple(dataclasses.replace(word, says=there) if word.says == here else word for word in made.laid.words)
    assert any(f"doesn't say {here}" in line for line in wrong(one, moved(made, laid=dataclasses.replace(made.laid, words=words))))


def test_words_in_mirror_writing_are_found(plant, monkeypatch):
    real = files._write
    monkeypatch.setattr(files, "_write", lambda gerber, word, mirrored=False: real(gerber, word, True))
    assert sum("doesn't say" in line for line in wrong(plant[0])) >= 6


def test_wires_that_changed_after_the_check_are_found(plant):
    one, _ = plant
    wire = next(pair for pair in one["own_board"]["wires"] if pair[1] == ["pico", "GP26"])
    wire[1][1] = "GP27"
    assert "the wires are not the ones nurb checked" in wrong(one)


def test_a_file_with_a_fault_is_never_saved(plant, monkeypatch):
    one, _ = plant
    real = files.write
    monkeypatch.setattr(files, "write", lambda *a: {**(texts := real(*a)), "board.GTL": texts["board.GTL"].replace("D01*", "D02*", 1)})
    with pytest.raises(files.Faulty, match="there is no file"):
        files.saved(one, "Thirsty plant", 1)


@pytest.mark.parametrize("rows, size", [
    ([("air", 5, ["GP4", "GP5"]), ("fan", 200, ["GP15"])], (60, 46)),
    ([("one", 30, ["GP2"]), ("two", 200, ["GP7"]), ("three", 20, ["GP22"]), ("four", 150, ["GP16"])], (80, 50)),
    ([("trigger", 5, ["GP5"])], (60, 46)),
    ([("a", 5, ["GP26"]), ("b", 5, ["GP27"]), ("c", 400, ["GP28"]), ("d", 5, ["GP0", "GP1"])], (90, 46)),
])
def test_other_boards_pass_too(rows, size):
    one = design(*rows, size=size)
    assert wrong(one) == []


def test_the_name_fits_whatever_it_is():
    laid = own_board.made(record(size=(60, 46))).laid
    for name in ("Plant", "The basil waterer for my grandmother's kitchen window", "Ω", "🌱", "x" * 90, "Überraschung für Zoë"):
        word = files.name_of(laid, name, 12)
        half = files.canvas.wide(word.says, word.size) / 2
        assert word.says.endswith("oard 12") and word.size >= 1.6 - 1e-9
        assert 6.7 - 1e-6 <= word.at[0] - half and word.at[0] + half <= 53.3 + 1e-6
        assert 1 <= word.at[1] - word.size * 0.6 and word.at[1] + word.size * 0.6 <= laid.module[1], name
    assert files.called("Zoë's thirsty Plant!", 2) == "zoe-s-thirsty-plant-board-2.zip"
    assert files.called("🌱", 1) == "board-1.zip"


@pytest.mark.parametrize("pin", ["GP13", "GP14", "GP15", "GP16"])
def test_a_trace_that_passes_an_antenna_on_a_slant_is_right(pin):
    assert wrong(copy.deepcopy(design(("one", 5, [pin]), module="pico_w"))) == []


@pytest.mark.parametrize("label", ["TRIGGER", "MOISTURE", "SDA/DATA", "l"])
def test_long_and_odd_pin_names_are_read(label):
    one = copy.deepcopy(design(("one", 5, ["GP5"]), size=(60, 52)))
    one["own_board"]["rows"][0]["pins"][2][1] = label
    assert wrong(one) == []


def test_rows_of_one_and_of_twenty_pins_are_no_pico():
    one = copy.deepcopy(design(("many", 5, [f"GP{n}" for n in range(18)]), size=(70, 46)))
    assert len(one["own_board"]["rows"][0]["pins"]) == 20
    assert not [line for line in wrong(one) if "joined" in line or "get to" in line or "missing" in line]
    pins, *_ = reader._pins(one)
    assert len(pins["many", "S3"]) == 1 and len(pins["pico", "GND"]) == 8
