"""The files of a board of the person's own, read back: a right one passes, and every planted fault is found."""

import copy
import dataclasses
import io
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
    return reader.faults(files.packed(texts), one, own_board.loud(one))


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
    assert any("mm wide and needs" in line for line in reader.faults(files.packed(files.write(moved(made, traces=thin), "x", 1)), one, {"cable": 1500}))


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
    (without("board.GTS", 5), "the solder mask is wrong at the pin"),
    (without("board.GBS", 5), "the solder mask is wrong at the pin"),
    (added("board.GTS", "X30000000Y30000000D03*"), "and nothing is there"),
    (without("board.GTL", 5), "the hole"),
    (added("board.GTL", "X55000000Y20000000D02*", "X56000000Y20000000D01*"), "belong to nothing"),
    (added("board.GBL", "X200000Y20000000D02*", "X2370000Y26090000D01*"), "too close to the edge"),
    (added("board.GTL", "X4000000Y4000000D02*", "X4000000Y5000000D01*"), "under the head of a screw"),
    (replaced("board.GKO", "Y46000000", "Y45000000"), "the outline isn't the board's"),
    (lambda texts: texts.update({"board.GKO": texts["board.GKO"].replace("X60000000", "X58000000")}), "the outline isn't the board's"),
    (replaced("board.GTL", "%MOMM*%", "%MOIN*%"), "can't be read"),
    (replaced("board.GTL", "M02*", ""), "can't be read"),
    (replaced("board.GTL", "%FSLAX46Y46*%", "%FSLAX35Y35*%"), ""),
    (lambda texts: texts.pop("board.GBS"), "the ZIP has"),
    (lambda texts: texts.update({"board.GTO": texts["board.GBO"]}), "doesn't say"),
    (added("board.GTO", "D10*", "X2370000Y8310000D03*"), "print lies on the pin"),
])
def test_a_fault_in_a_file_is_found(plant, change, says):
    said = wrong(plant[0], change=change)
    assert said and any(says in line for line in said), said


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
