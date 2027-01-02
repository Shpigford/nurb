"""Systems: `SYSTEM` read without running it, and whether a part really goes on where it says. A mistake that stays silent
here costs somebody a print, so every rule has a design that is right and one that is wrong."""

import ast
import contextlib
import json
import pathlib

import pytest
from build123d import Box, Location, Pos, Rot

from nurb import builder, checks, db, engine_run, goes_on, plain, share, systems
from nurb.meshpart import Mesh

HERE = pathlib.Path(__file__).parent / "systems"
EXAMPLES = pathlib.Path(__file__).parents[1] / "examples"
NUMBERS = {"rail_height": 30.0, "slot_spacing": 25.4}


@pytest.fixture(autouse=True)
def opened(monkeypatch):
    monkeypatch.setattr(systems, "OPEN", True)


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    with contextlib.closing(db.connect()) as conn:
        yield conn


def folder(kind):
    return next(one for one in (HERE / kind, EXAMPLES / kind) if one.is_dir())


def built(kind, part, **sizes):
    return builder.build(folder(kind) / "parts" / f"{part}.py", overrides=sizes)[0]


def judged(shape):
    return goes_on.check(shape, systems.placed(shape))


def found(kind, part, **sizes):
    return judged(built(kind, part, **sizes))[0]


def rules(kind, part, **sizes):
    return [one.rule for one in found(kind, part, **sizes)]


# ---------------------------------------------------------------- reading


def fit(**more):
    return {"says": "Drops in.", "gives": "tab", "takes": "hole", "steps": {"x": 20, "y": 20}, **more}


def source(fits=None, **more):
    said = {"nurb": 1, "whole": "desk", "base": None, "first": [], "fits": {"edge": fit()} if fits is None else fits, **more}
    return f"PITCH = 25.4\nSYSTEM = {said!r}\ndef tab(): pass\ndef hole(): pass\n"


def read(text, **numbers):
    return systems.read({"system": text}, numbers)


def test_a_project_without_a_system_is_a_project():
    assert systems.read({}, {}) is None
    assert systems.read({"system": "WALL = 2.0\ndef slab(): pass\n"}, {}) is None
    # Several old projects have a shared file by that name, and one could use the word for something else.
    assert systems.read({"system": "SYSTEM = 'metric'\n"}, {}) is None
    assert systems.read({"system": "SYSTEM = {'left': 1}\n"}, {}) is None
    assert systems.read({"system": "SYSTEM = {'nurb': 1, 'fits'\n"}, {}) is None


def test_reading_never_runs_the_file():
    assert read(source() + "raise SystemExit\n")["fits"]["edge"]["steps"][0]["long"] == 20


def test_what_is_left_out():
    one = read(source())["fits"]["edge"]
    assert (one["turns"], one["comes"], one["goes_in"], one["stays"], one["room"], one["play"], one["up"], one["version"], one["everywhere"]) == (1, "takes", [["-z", None]], "weight", None, 0, None, 1, False)


def test_a_number_can_be_the_name_of_a_measurement_or_of_a_setting():
    text = source({"edge": fit(steps={"x": "PITCH", "y": "spacing"}, room={"start": "gap", "by": 0.05, "of": "gap"})})
    system = read(text, spacing=50.8, gap=0.25)
    assert [one["long"] for one in system["fits"]["edge"]["steps"]] == [25.4, 50.8]
    assert system["fits"]["edge"]["room"]["start"] == 0.25
    assert system["measured"] == {"spacing", "gap"}
    # A measurement goes before a setting of the same name.
    assert read(source({"edge": fit(steps={"x": "PITCH"})}), PITCH=30.0)["fits"]["edge"]["steps"][0]["long"] == 30.0


def test_a_fit_has_the_steps_of_the_one_it_follows():
    later = {k: v for k, v in fit().items() if k != "steps"}
    system = read(source({"c": {**later, "follows": "b"}, "b": {**later, "follows": "a"}, "a": fit(steps={"x": 25.4})}))
    assert system["fits"]["c"]["steps"] == system["fits"]["a"]["steps"] == [{"way": (1.0, 0.0), "long": 25.4}, None]


LATER = {k: v for k, v in fit().items() if k != "steps"}


@pytest.mark.parametrize("text, words", [
    (source(nurb=2), "newer nurb"),
    (source(whole="shelf"), "whole"),
    (source(colour="red"), "it knows no colour"),
    (source(fits={}), "one to 8"),
    (source({"Edge": fit()}), "small letters"),
    (source({"edge": fit(size=3)}), "it knows no size"),
    (source({"edge": fit(gives="nothing")}), "isn't there"),
    (source({"edge": LATER}), "either where it repeats"),
    (source({"edge": fit(follows="edge")}), "either where it repeats"),
    (source({"edge": {**LATER, "follows": "other"}}), "no such fit"),
    (source({"a": {**LATER, "follows": "b"}, "b": {**LATER, "follows": "a"}}), "circle"),
    (source({"edge": fit(steps={"x": "spacing"})}), "no measurement"),
    (source({"edge": fit(steps={"z": 3})}), "steps"),
    (source({"edge": fit(steps={"x": 0.4})}), "at least 1 mm"),
    (source({"edge": fit(steps=[[80, 0], [40, 0]])}), "same way"),
    (source({"edge": fit(goes_in="down")}), "goes_in"),
    (source({"edge": fit(goes_in="+z")}), "goes_in"),
    (source({"edge": fit(turns=3)}), "turns"),
    (source({"edge": fit(turns=True)}), "turns"),
    (source({"edge": fit(room={"start": 0.2})}), "room"),
    (source({"edge": fit(room={"start": 0, "by": 0.1, "of": "gap"})}), "starts between"),
    (source({"edge": fit(stays="snap")}), "bends"),
    (source({"edge": fit(room={"start": 0.6, "by": 0.1, "of": "catch"})}), "snap"),
    (source({"edge": fit(stays="snap", room={"start": 0.6, "by": 0.1, "of": "catch"})}), "can give way"),
    (source({"edge": fit(bends=0.5)}), "only for a fit"),
    (source({"base": fit(), "edge": {**LATER, "follows": "base", "everywhere": True}}), "follows no other fit"),
    (source({"edge": fit(version="2")}), "nurb writes it"),
    (source(base={"name": "Tiles", "how": "printed"}), "which \"part\""),
    (source().replace("'x': 20", "'x': 10 * 2"), "worked out"),
])
def test_what_is_wrong_is_said(text, words):
    with pytest.raises(systems.Unreadable, match=words):
        read(text)
    assert systems.find({"system": text}, {}) is None


def test_two_systems_in_a_project_are_none():
    with pytest.raises(systems.Unreadable, match="keep one"):
        systems.read({"system": source(), "other": source()}, {})


def test_a_system_on_somebody_elses_system():
    mine = source({"clip": fit()}, base={"name": "Cobble", "how": "system", "id": "k3F9xQ2mPa", "version": 4})
    system = systems.read({"system": mine, "base_cobble": source({"foot": fit(steps={"x": "wide"})})}, {"wide": 40.0})
    assert list(system["fits"]) == ["clip", "cobble.foot"] and system["measured"] == {"wide"}
    assert system["fits"]["cobble.foot"]["file"] == "base_cobble"
    with pytest.raises(systems.Unreadable, match="base_"):
        read(mine)


@pytest.mark.parametrize("kind", ["cobble", "notch", "slopes", "rail", "drawer", "boxes", "panel"])
def test_every_kind_reads(kind):
    text = (folder(kind) / "system.py").read_text(encoding="utf-8")
    numbers = {**NUMBERS, "bracket_pitch": 25.4}
    assert systems.read({"system": text}, numbers)["fits"]
    assert all(one.isascii() for one in ast.dump(ast.parse(text)).split("'")[1::2] if one.islower())


# ---------------------------------------------------------------- the five kinds go on


@pytest.mark.parametrize("kind, part, sizes, covers", [
    ("cobble", "tile", {}, None),
    ("cobble", "tile", {"across": 2}, None),
    ("cobble", "pen_cup", {}, [2, 2]),
    ("cobble", "tray", {}, [4, 2]),
    ("cobble", "tray", {"across": 1, "along": 1}, [1, 1]),
    ("rail", "clip", {}, [20.0, None]),
    ("drawer", "base_plate", {}, None),
    ("drawer", "bin", {}, [3, 3]),  # one and a half of the big squares
    ("drawer", "bin", {"across": 5, "along": 2}, [5, 2]),
    ("boxes", "box", {}, [1, 1]),
    ("boxes", "box", {"units": 3}, [1, 1]),
    ("slopes", "plate", {}, None),
    ("slopes", "bin", {}, [3, 3]),
    ("slopes", "bin", {"across": 1, "along": 1}, [1, 1]),
    ("slopes", "bin", {"across": 4, "along": 3}, [4, 3]),
    ("panel", "bracket", {}, [1, 1]),
    ("panel", "holder", {}, [2, 1]),
    ("panel", "holder", {"count": 10}, [10, 1]),
    ("panel", "holder", {"count": 3, "every": 4}, [9, 1]),
])
def test_what_fits_is_left_alone(kind, part, sizes, covers):
    shape = built(kind, part, **sizes)
    wrong, rows = judged(shape)
    assert [one.message for one in wrong] == [] and len(shape.solids()) == 1
    if covers:
        assert covers in [row.get("covers") for row in rows]


@pytest.mark.parametrize("name", sorted(path.stem for path in (EXAMPLES / "notch" / "parts").glob("*.py")))
def test_every_notch_part_goes_on_its_bracket(name):
    wrong, rows = judged(built("notch", name))
    assert [one.message for one in wrong] == [] and rows[0]["fit"] == "dovetail"


# ---------------------------------------------------------------- and what doesn't is found


def test_a_channel_a_little_off_its_step():
    # The old spacing of a real panel: two hold, and the third is in the way.
    assert rules("panel", "holder", count=2, spacing=25.3) == []
    [one] = found("panel", "holder", count=3, spacing=25.16)
    assert one.rule == "fit_blocked" and one.severity == "fail" and "50.8" in one.message
    assert "in the way" in one.plain


def test_a_place_that_is_not_where_the_shape_is():
    assert rules("panel", "holder", said=1.0) == ["fit_blocked"]
    assert rules("panel", "holder", said=80.0) == ["fit_loose"]
    [one] = found("panel", "bracket", lift=3.0)
    assert one.rule == "fit_loose" and one.severity == "fail"


def test_a_holder_that_would_slide_down():
    [one] = found("panel", "holder", stop=-6.0)
    assert one.rule == "fit_loose" and "slide down" in one.plain


def test_a_clip_that_cannot_get_in():
    [one] = found("rail", "clip", mouth=3.0)
    assert one.rule == "fit_blocked" and "way in" in one.plain and "3 mm" in one.plain


def test_a_clip_that_does_not_click():
    shape = built("rail", "clip")
    at = systems.placed(shape)[0]["at"]
    straight = shape - at * Pos(0, 0, 3) * Box(30, 30.4, 8)
    straight._nurb_fits = systems.placed(shape)
    [one] = judged(straight)[0]
    assert one.rule == "fit_loose", one.message
    assert "clicks" in one.plain


def test_a_bin_with_no_room_for_every_stud_under_it():
    # Its one hole is right, and the base has a stud at every step.
    [one] = found("drawer", "bin", holes=1)
    assert one.rule == "fit_blocked" and "covers" in one.message and "overhangs=True" in one.message
    # On the edge of its base it stands on what it names, and that is still checked.
    assert rules("drawer", "bin", holes=1, overhangs=True) == []
    over = changed(built("drawer", "bin", holes=1, overhangs=True), add=Pos(3.7, 0, 1.8) * Box(1.2, 1, 3))
    assert [one.rule for one in judged(over)[0]] == ["fit_blocked"]


def test_a_bin_that_is_a_little_too_wide_for_a_neighbor():
    [one] = found("drawer", "bin", gap=-0.5)
    assert one.rule == "fit_crowds" and one.severity == "warn" and "45 mm" in one.message
    assert rules("boxes", "box", wide=2.0) == ["fit_crowds"]


def test_a_foot_lies_on_what_carries_it_and_not_in_it():
    assert rules("slopes", "plate") == []
    assert rules("slopes", "plate", deeper=0.2) == ["fit_blocked"]  # the square is that much too shallow
    # Something small in the way counts beside large faces that touch.
    [one] = judged(changed(built("slopes", "plate"), add=Pos(12, 0, -2.5) * Box(1.2, 1, 3)))[0]
    assert one.rule == "fit_blocked"


def test_a_rim_round_the_whole_has_nothing_in_its_middle():
    shape = built("slopes", "bin", across=4, along=4)
    assert judged(shape)[0] == []
    # At its edge a rim has to be there.
    [one] = judged(changed(shape, cut=Pos(0, 0, 30) * Box(41, 41, 20)))[0][:1]
    assert one.rule == "fit_loose" and one.severity == "fail"


def test_one_foot_for_two_fits():
    rows = judged(built("slopes", "bin"))[1]
    assert [(row["fit"], row["side"], row["count"]) for row in rows] == [("square", "gives", 9), ("stack", "gives", 9), ("stack", "takes", 9)]


def test_a_base_that_takes_everywhere():
    # A square without a foot is no mistake. One that is filled lies on the plate, or in it.
    assert rules("slopes", "bin", feet=2) == []
    [one] = found("slopes", "bin", feet=2, low=True)
    assert one.rule == "fit_blocked" and "Add foot() there too" in one.message


def test_equal_places_are_looked_at_once(monkeypatch):
    """A plate of 12 by 8 costs little more than one of 3 by 3: corners, edges and one in the middle."""
    looked = []
    monkeypatch.setattr(goes_on, "_missing", lambda spot, one, was=goes_on._missing: looked.append(spot) or was(spot, one))
    assert rules("slopes", "plate", across=12, along=8) == [] and len(looked) <= 9


def test_a_box_of_odd_height():
    [one] = found("boxes", "box", extra=7.0)
    assert one.rule == "fit_height" and "40 or 60 mm" in one.plain


def recorded(shape, *said):
    """A shape with its notes, as a build leaves it."""
    token = systems.FITS.set([])
    try:
        for one in said:
            shape = systems.fit_at(shape, *one[:3], **(one[3] if len(one) > 3 else {}))
        shape._nurb_fits = systems.settled(shape, systems.FITS.get())
    finally:
        systems.FITS.reset(token)
    return shape


@pytest.fixture
def cobble():
    with builder.recording(EXAMPLES / "cobble" / "parts" / "tile.py"):
        yield


def test_a_tile_that_came_out_a_millimeter_wide(cobble):
    [one] = judged(recorded(Box(1, 1, 1), ("edge", "takes", (0, 20, 0)), ("edge", "gives", (81, 20, 0))))[0][:1]
    assert one.rule == "fit_off_step" and "81 mm" in one.message and "1 mm" in one.plain


def test_places_turned_another_way_are_counted_for_themselves(cobble):
    held = goes_on.sides(systems.placed(recorded(Box(1, 1, 1), ("edge", "takes", (0, 20, 0)), ("edge", "takes", Pos(33, 0, 0) * Rot(0, 0, 90)))))
    assert len(held) == 2 and goes_on._off(held) == []


def test_places_on_two_depths_cannot_both_sit(cobble):
    held = goes_on.sides(systems.placed(recorded(Box(1, 1, 1), ("foot", "gives", (0, 0, 0)), ("foot", "gives", (20, 0, 2)))))
    assert [one.rule for one in goes_on._off(held)] == ["fit_off_step"]


def test_a_rail_has_no_steps():
    along = {"steps": [{"way": (1.0, 0.0), "long": 0.0}, None]}
    assert goes_on._on_steps(along, (13.7, 0)).tolist() == [0, 0]
    assert goes_on._on_steps(along, (13.7, 2)).tolist() == [0, 2]


def test_slanted_steps():
    six = {"steps": systems._steps([[80, 0], [40, 69.282]], lambda n, field: float(n), None)}
    assert abs(goes_on._on_steps(six, (120, 69.282))).max() < 1e-9
    assert abs(goes_on._on_steps(six, (120, 68.282))).max() == pytest.approx(1, abs=0.01)


def changed(shape, cut=None, add=None):
    """The part with something more or less, in its fit's own axes, and with its notes."""
    at = systems.placed(shape)[0]["at"]
    out = shape - at * cut if cut else shape + at * add
    out._nurb_fits = systems.placed(shape)
    return out


def test_one_blocked_hole_is_not_averaged_away():
    # 3 mm³ in one of nine holes.
    [one] = judged(changed(built("drawer", "bin"), add=Pos(3.7, 0, 1.8) * Box(1.2, 1, 3)))[0]
    assert one.rule == "fit_blocked"


def test_a_channel_that_is_closed_at_its_far_end():
    long = built("panel", "holder", count=1, tall=54.0)
    assert judged(long)[0] == []
    [one] = judged(changed(long, add=Pos(0, -36, 2) * Box(22, 2, 4)))[0]
    assert one.rule == "fit_blocked" and "get there" in one.message


def test_a_rail_goes_on_past_the_piece_that_is_drawn():
    wide = built("rail", "clip", width=80.0)
    assert judged(wide)[0] == []
    [one] = judged(changed(wide, add=Pos(35, 0, 7.5) * Box(2, 31, 4)))[0]
    assert one.rule == "fit_blocked"


def test_a_peg_turned_by_a_quarter_has_to_be_on_the_steps_too(cobble):
    turned = lambda x: goes_on._off(goes_on.sides(systems.placed(recorded(Box(1, 1, 1), ("foot", "gives", (0, 0, 0)), ("foot", "gives", Pos(x, 0, 0) * Rot(0, 0, 90))))))  # noqa: E731
    assert turned(20) == [] and [one.rule for one in turned(19)] == ["fit_off_step"]


def test_two_rims_of_different_height():
    with builder.recording(HERE / "boxes" / "parts" / "box.py"):
        held = lambda high: goes_on.sides(systems.placed(recorded(Box(1, 1, 1), ("stack", "gives", (0, 0, 0)), ("stack", "takes", (0, 0, 40)), ("stack", "takes", (60, 0, high)))))  # noqa: E731
        assert goes_on._heights(held(60)) == []
        assert [one.rule for one in goes_on._heights(held(42))] == ["fit_height"]


def test_a_fit_stands_where_the_one_it_follows_stands():
    with builder.recording(HERE / "panel" / "parts" / "bracket.py"):
        off = lambda x: goes_on._off(goes_on.sides(systems.placed(recorded(Box(1, 1, 1), ("slot", "gives", (0, 0, 0)), ("slide", "gives", (x, 0, 0))))))  # noqa: E731
        assert off(0) == [] and off(25.4) == []
        [one] = off(5)
    assert one.rule == "fit_off_step" and "slide follows slot" in one.message


def test_what_goes_into_a_part_needs_room_for_itself(cobble):
    # A foot right behind the edge, where a neighbor's tab ends up.
    records = systems.placed(recorded(Box(1, 1, 1), ("edge", "takes", (0, 20, 0)), ("foot", "takes", (2, 20, 8))))
    assert [one.rule for one in goes_on._same_room(goes_on.sides(records))] == ["fit_crowds"]


def test_places_along_y_alone():
    text = source({"edge": fit(steps={"y": 60})})
    steps = read(text)["fits"]["edge"]["steps"]
    assert steps == [None, {"way": (0.0, 1.0), "long": 60.0}]


def test_a_mirrored_key_has_another_mark():
    # Two bosses that are mirrored: the same volume, area, box and center.
    keyed = lambda s: f"Box(10, 10, 4) + Pos(4, {s}3, 3) * Box(2, 2, 2) + Pos(-4, {'-' if not s else ''}3, 3) * Box(2, 2, 2)"  # noqa: E731
    text = "from build123d import Box, Pos\n" + source().replace("def tab(): pass", f"def tab():\n    return {keyed('')}").replace("def hole(): pass", "def hole():\n    return Box(12, 12, 9)")
    assert mark(text) != mark(text.replace(keyed(""), keyed("-")))


@pytest.mark.parametrize("copied", [False, True])
def test_a_corrected_shared_file_counts_in_the_same_process(tmp_path, monkeypatch, copied):
    """The build worker stays, and what it once read of a project may not outlive a change, in the same folder or in a new copy."""
    monkeypatch.setattr("sys.dont_write_bytecode", True)  # as in the worker
    shared = "from sizes import LIFT\n" + (HERE / "drawer" / "system.py").read_text(encoding="utf-8")

    def together(name, here, there):
        folder = tmp_path / (name if copied else "same")
        folder.mkdir(exist_ok=True)
        (folder / "sizes.py").write_text(f"LIFT = {there}\n", encoding="utf-8")
        (folder / "system.py").write_text(shared.replace("def stud():\n    return ", f"def stud():\n    return Pos(0, 0, {here} + LIFT) * "), encoding="utf-8")
        return goes_on.together(folder)["fits"]["stud"]

    assert together("one", 0, 0) == []
    assert "doesn't go on" in together("two", 2, 0)[0]
    assert together("three", 0, 0) == []
    # `_pairs` knows a fit by the project's files, so a change of the one that SYSTEM's file imports counts as well.
    assert "doesn't go on" in together("four", 0, 2)[0]


def test_nurb_asks_what_a_part_goes_into():
    shape = built("panel", "bracket")
    for spec in shape._nurb_fits:
        spec["pair"] = {**spec["pair"], "around": None}
    [one] = [one for one in checks.run(shape) if one.rule.startswith("fit_")]
    assert one.rule == "fit_unclear" and '"around"' in one.message and "can't tell" in one.plain


# ---------------------------------------------------------------- the note rides along


@pytest.mark.parametrize("move", [Location(), Pos(5, 6, 7), Pos(1, 2, 3) * Rot(0, 90, 0)])
def test_a_note_follows_the_part(cobble, move):
    where = lambda shape: [round(v, 6) for v in goes_on._matrix(systems.placed(shape)[0]["at"]).ravel()]  # noqa: E731
    want = [round(v, 6) for v in goes_on._matrix(move * Pos(10, 0, 0)).ravel()]
    plain = recorded(Box(4, 4, 4), ("foot", "gives", (10, 0, 0)))
    assert where(move * plain) == want
    # It was moved before the note, and stays that shape or becomes another one.
    before = recorded(move * Box(4, 4, 4), ("foot", "gives", move * Pos(10, 0, 0)))
    assert where(before) == want
    token = systems.FITS.set([])
    shape = systems.fit_at(move * Box(4, 4, 4), "foot", "gives", move * Pos(10, 0, 0)) + move * Pos(3, 0, 0) * Box(4, 4, 4)
    shape._nurb_fits = systems.settled(shape, systems.FITS.get())
    systems.FITS.reset(token)
    assert where(shape) == want
    mesh = move * systems.fit_at(Mesh(Box(4, 4, 4)), "foot", "gives", (10, 0, 0))
    assert where(mesh - Box(1, 1, 1)) == want


@pytest.mark.parametrize("said, words", [
    (("nothing", "gives", (0, 0, 0)), "no fit called"),
    (("foot", "holds", (0, 0, 0)), "side is"),
    (("foot", "gives", "here"), "at is"),
    (("foot", "gives", (0, 0, 0), {"count": 3}), "count is"),
    (("foot", "gives", (0, 0, 0), {"count": (1.5, 1)}), "count is"),
])
def test_a_note_nurb_cannot_use_is_refused(cobble, said, words):
    with pytest.raises(ValueError, match=words):
        recorded(Box(1, 1, 1), said)


def test_the_room_and_its_steps(cobble):
    assert systems.room("edge") == 0.3
    assert systems.room_steps("edge") == [0.1, 0.2, 0.3, 0.4, 0.5]
    assert systems.room_steps("edge", 7) == [0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65]  # never under the least


# ---------------------------------------------------------------- the mark


def mark(text, name="edge", numbers=None):
    fit = systems.read({"system": text}, numbers or {})["fits"][name]
    module = {}
    exec(text, module)
    return goes_on._mark(fit, module[fit["gives"]](), module[fit["takes"]]())


def test_the_mark_changes_with_what_fits_and_with_nothing_else():
    text = "from build123d import Box, Pos\n" + source({"edge": fit(room={"start": 0.3, "by": 0.1, "of": "gap"})}).replace("def tab(): pass", "def tab():\n    return Box(4, 5, 6)").replace("def hole(): pass", "def hole():\n    return Box(5, 6, 7)")
    was = mark(text)
    assert mark(text) == was
    for same in (text.replace("Drops in.", "Drops in from above."), text + "# a word\n", text.replace("'by': 0.1", "'by': 0.05"), text.replace("PITCH = 25.4", "PITCH = 26")):
        assert mark(same) == was
    for other in (text.replace("'x': 20", "'x': 20.1"), text.replace("Box(4, 5, 6)", "Box(4, 5, 6.01)"), text.replace("Box(4, 5, 6)", "Pos(1, 0, 0) * Box(4, 5, 6)"), text.replace("'steps'", "'turns': 2, 'steps'"), text.replace("'steps'", "'goes_in': '-y', 'steps'")):
        assert other != text and mark(other) != was


# ---------------------------------------------------------------- what goes out, and the switch


def test_an_older_nurb_is_told_to_update():
    words = "from nurb import *\nfrom nurb.systems import fit_at\n"
    assert systems.used_in(words) and systems.used_in("import nurb.systems\n") and not systems.used_in('"""Two systems."""\nfrom nurb import *\n')
    assert share.FITTED == 6 and share.FITTED in share.WITH_MESHES


def test_a_link_to_a_part_of_a_system(conn, monkeypatch):
    project = db.create_project(conn, "Cobble", folder=True)
    folder = EXAMPLES / "cobble"
    db.create_part(conn, project, "system", (folder / "system.py").read_text(encoding="utf-8"), kind="module")
    part = db.create_part(conn, project, "pen_cup", (folder / "parts" / "pen_cup.py").read_text(encoding="utf-8"))
    run, told = engine_run.run_build(conn, part)
    assert told["error"] is None, told["error"]
    run = conn.execute("SELECT * FROM build_runs WHERE id = ?", (run,)).fetchone()
    row = next(one for one in db.parts_of(conn, project) if one["id"] == part)
    sent = json.loads(json.dumps(share.bundle(conn, row, run, {})))
    assert sent["format"] == 6
    copy, name = share.land(conn, sent)
    assert name == "pen_cup" and {one["name"] for one in db.parts_of(conn, copy)} == {"pen_cup", "system"}
    # What a nurb from before says to it: it knows five formats.
    monkeypatch.setattr(share, "FITTED", 99)
    with pytest.raises(share.ShareError, match="Update nurb"):
        share.land(conn, sent)


def test_a_design_with_a_fit_is_plain():
    cup = (EXAMPLES / "cobble" / "parts" / "pen_cup.py").read_text(encoding="utf-8")
    shared = (EXAMPLES / "cobble" / "system.py").read_text(encoding="utf-8")
    assert plain.problems({"name": "pen_cup", "source": cup, "modules": [{"name": "system", "source": shared}]}) == []


def test_closed_it_builds_the_same_and_says_nothing(monkeypatch):
    monkeypatch.setattr(systems, "OPEN", False)
    shape = built("panel", "holder", count=3, spacing=25.16)
    assert "pair" not in shape._nurb_fits[0]
    assert not [one for one in checks.run(shape) if one.rule.startswith("fit_")]
    assert not hasattr(shape, "_nurb_fit_rows")


def test_open_the_findings_come_with_the_others():
    shape = built("panel", "holder", count=3, spacing=25.16)
    assert "fit_blocked" in [one.rule for one in checks.run(shape)]
    assert checks.run(shape, only={"solids"}) == []


def test_what_the_other_side_notes_is_not_the_parts(tmp_path):
    """Drawn in the middle of a part's first build, a socket would leave that part with regions no print rule looks at."""
    (tmp_path / "parts").mkdir()
    (tmp_path / "system.py").write_text(
        "from build123d import Box, Pos\nfrom nurb import gridfinity_baseplate, gridfinity_bin\n"
        "SYSTEM = {'nurb': 1, 'whole': 'drawer', 'base': None, 'fits': {'grid': {'says': 'Drops in.', 'gives': 'foot', 'takes': 'socket',"
        " 'around': 'square', 'comes': 'gives', 'steps': {'x': 42, 'y': 42}}}}\n"
        "def foot(): return gridfinity_bin(1, 1, 2, lip=False, hollow=False)\n"
        "def square(): return Pos(0, 0, 2.5) * Box(42, 42, 5)\n"
        "def socket(): return square() - gridfinity_baseplate(1, 1)\n"
    )
    part = tmp_path / "parts" / "block.py"
    part.write_text(
        "from nurb import *\nfrom nurb.systems import fit_at\n\n@part\ndef block():\n"
        "    return fit_at(gridfinity_bin(1, 1, 3, lip=False), 'grid', 'gives', (0, 0, 0))\n"
    )
    first, again = (builder.build(part)[0]._nurb_grid for _ in range(2))
    assert first == again and len(first) == 1


def test_whose_idea_it_was_is_kept_and_what_is_wrong_with_it_said():
    system = (EXAMPLES / "cobble/system.py").read_text(encoding="utf-8")
    said = lambda idea: systems.read({"system": system.replace('"nurb": 1,', f'"nurb": 1, "invented": {idea!r},', 1)}, {})["invented"]  # noqa: E731
    idea = {"by": "Ada Hoyt", "link": "https://example.com/hexnest", "label": "The video", "license": "Hexnest has the MIT license, © 2023 Ada Hoyt"}
    assert said(idea) == idea and said({"by": "Ada Hoyt"}) == {"by": "Ada Hoyt"} and systems.read({"system": system}, {})["invented"] is None
    for wrong, why in (({"link": idea["link"], "label": "It"}, "by"), ({"by": "A", "link": idea["link"]}, "go together"), ({"by": "A", "link": "http://example.com", "label": "It"}, "https"), ({"by": "A" * 101}, "100"), ({"by": "A", "year": "2023"}, "year")):
        with pytest.raises(systems.Unreadable, match=why):
            said(wrong)
