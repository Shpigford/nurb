"""The cut list: every size somebody cuts to is the design's, however it is laid out, said and
printed, and when any two of them disagree there is no plan at all."""

import copy
import ctypes
import json
import math
import pathlib
import random
import re
import threading
import time

import plywood
import pypdfium2
import pypdfium2.raw as raw
import pytest

from nurb import cutlist, db, engine_run, instructions, making, owned, sheets
from test_making import forget

NOTHING = {"tools": [], "materials": []}
SAW = {"tools": [{"name": "Table saw", "blade": "1/8 in", "takes": "24 in"}], "materials": [{"name": "3/4 in plywood", "thickness": "0.72 in", "measured": "2026-12-01", "sheet": "4 × 8 ft"}]}
_built = {}


def build(name, tmp_path_factory, source=None, **values):
    key = name, tuple(sorted(values.items()))
    if key not in _built or source:
        root = tmp_path_factory.mktemp("wood")
        (root / "parts").mkdir()
        (root / "parts" / f"{name}.py").write_text(source or plywood.DESIGNS[name], encoding="utf-8")
        forget()
        found = engine_run._build_in_process(root, name, overrides=values or None)
        assert found["error"] is None, found["traceback"]
        if source:
            return found
        _built[key] = found
    return _built[key]


def plan_of(found, have=NOTHING):
    return sheets.made(json.loads(json.dumps(found["stats"])), found["findings"], found["glb_bytes"], have)


def rules(found):
    return {f["rule"]: f["severity"] for f in found["findings"]}


@pytest.mark.parametrize("name", plywood.DESIGNS)
@pytest.mark.parametrize("have", [NOTHING, SAW], ids=["nothing", "saw"])
def test_every_design_lays_out_and_prints(name, have, tmp_path_factory):
    plan = plan_of(build(name, tmp_path_factory), have)
    for paper in cutlist.PAPERS:
        page = cutlist.read(cutlist.pdf(plan, "Test", paper))
        assert sum(n for n, *_ in page["panels"].values()) == sum(len(p["pieces"]) for p in plan["panels"])
    shown = cutlist.shown(plan)
    for unit in ("in", "mm"):
        same = plan_of(build(name, tmp_path_factory), {**have, "units": unit})
        told = cutlist.read(cutlist.pdf(same, "Test"))
        assert [s["across"] for s in cutlist.shown(same)["sheets"]] == [s["across"] for s in told["sheets"]]
    # The page on screen and the printed one say the same words.
    assert {p["letter"]: p["size"] for p in shown["panels"]} == {k: f"{a} × {b}" for k, (_, a, b) in page["panels"].items()}


@pytest.mark.parametrize("name", plywood.DESIGNS)
def test_a_panel_marked_out_from_its_page_is_the_panel_in_the_design(name, tmp_path_factory):
    """Cut in paper: each panel made again from the words on the page, held against the solid."""
    plan = plan_of(build(name, tmp_path_factory))
    unit, off = plan["unit"], plan["step"] / 2 * math.sqrt(2) + 0.01
    page = cutlist.read(cutlist.pdf(plan, "Test"))
    for p in plan["panels"]:
        drawing = page["drawings"].get(p["letter"])
        holes = [h for h in p["holes"] if not h.get("pilot")]
        if drawing is None:
            assert not holes and not p["grooves"] and not p["openings"] and not p["slants"]
            continue
        at = {n: (sheets.heard(u, unit), sheets.heard(v, unit)) for n, (u, v) in drawing["points"].items()}
        drilled = []
        for a, b in re.findall(r"Drill (\d+)(?: (?:to|and) (\d+))?:", drawing["text"]):
            drilled += [at[n] for n in range(int(a), int(b or a) + 1)]
        # The page shows the side to drill from, and the panel can be turned half round. Turned over is only
        # right when that side is its back: any other way is the mirror image.
        length, width = p["size"]
        turn = lambda way: [way, [(length - u, width - v) for u, v in way]]  # noqa: E731
        straight, over = [tuple(h["at"]) for h in holes], [(length - h["at"][0], h["at"][1]) for h in holes]
        faces = {h["face"] for h in holes}
        ways = [*(turn(straight) if "back" not in faces or "front" in faces else []), *(turn(over) if faces != {"front"} else [])]
        assert any(len(way) == len(drilled) and all(min(math.dist(d, w) for d in drilled) <= off for w in way) for way in ways), (name, p["letter"])
        for wide in re.findall(r"groove (\S+) \w+ wide", drawing["text"]):
            assert any(abs(sheets.heard(wide, unit) if "/" not in wide else 0 - cutlist._wide(g["loop"])) < 0.02 or abs(float(wide) * (25.4 if unit == "in" else 1) - cutlist._wide(g["loop"])) < 0.02 for g in p["grooves"])


def test_two_thicknesses_go_on_sheets_of_their_own(tmp_path_factory):
    plan = plan_of(build("bookcase", tmp_path_factory))
    assert [s["material"] for s in plan["sheets"]] == ["3/4 in plywood", "1/4 in plywood"]
    assert plan["unit"] == "in" and plan_of(build("box_", tmp_path_factory))["unit"] == "mm"


def test_a_job_can_take_several_sheets(tmp_path_factory):
    assert len(plan_of(build("wall", tmp_path_factory))["sheets"]) == 5


def test_a_panel_bigger_than_the_sheet_is_refused_and_says_so(tmp_path_factory):
    found = build("table", tmp_path_factory, plywood.TOO_BIG)
    with pytest.raises(sheets.Refused, match="Tabletop is 2600 × 800 mm, and a 2440 × 1220 mm sheet is too small"):
        plan_of(found)


def test_the_joints_follow_the_plywood(tmp_path_factory):
    thin, thick = (plan_of(build("bookcase", tmp_path_factory, ply=ply)) for ply in (0.703, 0.75))
    top = lambda plan: next(p["size"][0] for p in plan["panels"] if p["name"] == "Top")  # noqa: E731
    assert top(thin) == pytest.approx((30 - 2 * 0.703) * 25.4) and top(thick) == pytest.approx(28.5 * 25.4)


# --- a number put in wrong ---


RACK = """from nurb import *

@assembly
def rack():
    screw = lambda at: at * (Pos(0, 0, 31.75) * Cylinder(2, 63.5) + Pos(0, 0, -1.5) * Cylinder(5, 3))
    joints = [Pos(sign * 254, y, z + 9.5) * Rot(0, -sign * 90, 0) for sign in (-1, 1) for y in (25, 65) for z in (0, 152.4, 304.8)]
    hold = [Pos(x, 70, 356) * Rot(-90, 0, 0) for x in (-203.2, 203.2)]
    screws = [screw(at) for at in (*joints, *hold)]
    cut = lambda piece: piece - screws
    shelves = [made(cut(Pos(0, 45, z + 9.5) * Box(470, 90, 19)), "sheet", "Shelf", material="3/4 in plywood") for z in (0, 152.4, 304.8)]
    sides = [made(cut(Pos(sign * 244.5, 45, 220) * Box(19, 90, 440)), "sheet", "Side", material="3/4 in plywood") for sign in (-1, 1)]
    rail = made(cut(Pos(0, 80.5, 356) * Box(470, 19, 64)), "sheet", "Rail", material="3/4 in plywood")
    wall = cut(Pos(0, 115, 220) * Box(900, 50, 900))
    return [*shelves, *sides, rail, *(made(s, "bought", "#8 × 2-1/2 in washer head screw") for s in screws), obstacle(wall, "Wall")]
"""


def test_the_steps_say_how_high_boards_go_and_to_find_the_studs(tmp_path_factory):
    """Somebody with three shelves and two sides in their hands had no height to mark, and nothing about the studs before the drill."""
    found = build("rack", tmp_path_factory, source=RACK)
    plan = plan_of(found)
    said = " ".join(step["text"] for step in instructions.assembly_plan(found["glb_bytes"], "Rack", str, sawn=plan) if step["heading"].isdigit())
    assert "measured up from the lower end of the two sides" in said and ": 6 in and 12 in." in said
    assert "Find two studs in the wall first" in said and "its screws 16 in apart" in said and "against the wall, level and as high as you want it" in said


BOARDS = """from nurb import *

@assembly
def low_bench(length=1066.8, thick=38.1, wide=88.9):
    screw = lambda x, y: Pos(x, y, 88.9 + thick) * Rot(180, 0, 0) * (Cylinder(2.4, 63.5, align=(Align.CENTER, Align.CENTER, Align.MIN)) + Cone(4.7, 2.4, 3, align=(Align.CENTER, Align.CENTER, Align.MIN)))
    spots = [(x, y) for x in (-400, 400) for y in (-120, 120)]
    holes = [screw(x, y) for x, y in spots]
    rails = [Pos(0, y, wide / 2) * Box(length, thick, wide) for y in (-120, 120)]
    ties = [Pos(x, 0, wide + thick / 2) * Box(wide, 278.1, thick) for x in (-400, 400)]
    seat = [Pos(0, y, wide + 1.5 * thick) * Box(1219.2, 184.15, thick) for y in (-93, 93)]
    cut = lambda piece: piece - holes
    return [*(made(cut(r), "sheet", "Rail", material="2×4 pine") for r in rails), *(made(cut(t), "sheet", "Tie", material="2×4 pine") for t in ties),
            *(made(s, "sheet", "Seat board", material="2×8 pine") for s in seat), *(made(h, "bought", "#10 × 2½ in flat head wood screw") for h in holes)]
"""


def test_boards_are_bought_by_their_length_and_a_screw_goes_in_before_the_seat_covers_it(tmp_path_factory):
    """A 2×4 was once laid out on a sheet of 2440 × 1220 mm, and the screws under a seat went in after it."""
    found = build("low_bench", tmp_path_factory, source=BOARDS)
    plan = plan_of(found)
    assert plan["unit"] == "in" and [(s["material"], s["sheet_said"], s["thing"]) for s in plan["stocks"]] == [("2×8 pine", "10 ft", "board"), ("2×4 pine", "10 ft", "board")]
    assert [{c["kind"] for c in sheet["cuts"]} for sheet in plan["sheets"]] == [{"length"}] * 2
    said = [step["text"] for step in instructions.assembly_plan(found["glb_bytes"], "Low bench", str, sawn=plan) if step["heading"].isdigit()]
    screwed, seat = (next(n for n, text in enumerate(said) if word in text) for word in ("4 flat head wood screws", "seat boards"))
    assert screwed < seat and "screw" not in said[seat]


def test_lattice_is_a_strip_by_its_length_and_never_a_sheet():
    """Three lips of lattice moulding were to be cut from "one 4 × 8 ft sheet" of it, which nobody sells."""
    lips = {"material": "Pine lattice moulding, 1/4 in × 1-1/2 in", "panels": [{"grain": None, "size": (508.0, 38.1), "pieces": [1, 2, 3]}]}
    assert sheets._board(lips, "in", 3.2)["said"] == "8 ft"
    lips["panels"].append({"grain": None, "size": (508.0, 60.0), "pieces": [4]})
    assert sheets._board(lips, "in", 3.2) is None, "two widths are cut from something wider"
    assert instructions._plural("Front lip (from one strip)") == "Front lips (from one strip)"


def wrong_size(plan):
    plan["panels"][0]["size"][0] += 0.3


def wrong_thickness(plan):
    plan["panels"][0]["thick"] += 0.3


def wrong_hole(plan):
    next(h for p in plan["panels"] for h in p["holes"])["at"][0] += 0.5


def wrong_corner(plan):
    plan["panels"][1]["outline"][0][0] += 2


def lost_panel(plan):
    plan["panels"][0]["pieces"].pop()


def lost_hole(plan):
    p = next(p for p in plan["panels"] if p["openings"] or p["grooves"])
    p["grooves"].clear()


def wrong_cut(plan):
    plan["sheets"][0]["cuts"][1]["at"] += 0.4


def wrong_place(plan):
    plan["sheets"][0]["pieces"][0]["v"] += 1


def wrong_layout_size(plan):
    plan["sheets"][0]["pieces"][0]["along"] -= 2


def wide_blade(plan):
    plan["sheets"][0]["blade"] += 1


def turned_grain(plan):
    p = next(p for p in plan["panels"] if p["grain"] == "long")
    p["grain"] = "short"


def other_stock(plan):
    plan["sheets"][0]["material"] = "cardboard"


@pytest.mark.parametrize("spoil", [wrong_size, wrong_thickness, wrong_hole, wrong_corner, lost_panel, lost_hole, wrong_cut, wrong_place, wrong_layout_size, wide_blade, turned_grain, other_stock])
def test_a_wrong_number_stops_the_plan(spoil, tmp_path_factory):
    found = build("bookcase", tmp_path_factory)
    plan = copy.deepcopy(plan_of(found))
    spoil(plan)
    with pytest.raises(sheets.Refused, match="works every size out twice"):
        sheets.check(plan, found["glb_bytes"])


@pytest.mark.parametrize("was, now", [("36 × 11-1/4", "36 × 11-1/8"), ("Cut 1: 36-1/4", "Cut 1: 36-1/2"), ("Section 1: 11-1/4", "Section 1: 11-1/2"), ("35-5/8", "35-1/2"), ("Shelf ×2", "Shelf ×3")])
def test_a_wrong_number_on_paper_stops_the_page(was, now, tmp_path_factory, monkeypatch):
    plan = plan_of(build("bookcase", tmp_path_factory))
    real, seen = cutlist._Paper.text, []

    def typo(self, x, y, text, *args, **how):
        if was in text:
            seen.append(text)
        return real(self, x, y, text.replace(was, now), *args, **how)

    monkeypatch.setattr(cutlist._Paper, "text", typo)
    with pytest.raises(sheets.Refused, match="came out different"):
        cutlist.pdf(plan, "Test")
    assert seen


# --- the layout ---


def panel(n, along, across, count=1, grain="long"):
    return {"letter": f"P{n}", "name": f"Part {n}", "material": "18 mm plywood", "grain": grain, "size": [max(along, across), min(along, across)], "thick": 18.0, "pieces": [f"{n}.{k}" for k in range(count)]}


def test_no_random_job_overlaps_or_comes_out_short():
    rng = random.Random(3)
    for _ in range(60):
        most = rng.choice([300, 700, 1200])
        cut = [panel(n, rng.uniform(40, min(most * 1.5, 2400)), rng.uniform(30, most), rng.choice([1, 1, 2, 4]), rng.choice(["long", "long", "any"])) for n in range(rng.randint(1, 12))]
        plan = sheets.plan(cut, {}, {"tools": [{"name": "Saw", "blade": rng.choice(["1/8 in", "2 mm"])}], "materials": []})
        left = {p["letter"]: len(p["pieces"]) for p in cut}
        for sheet in plan["sheets"]:
            sheets._clear(sheet, AssertionError)
            boards = sheets.recut(sheet, AssertionError)
            for piece in sheet["pieces"]:
                boards.remove(next(b for b in boards if all(abs(b[k] - piece[key]) < 0.01 for k, key in enumerate(("u", "v", "along", "across")))))
                left[piece["letter"]] -= 1
        assert not any(left.values())


def test_the_cuts_run_across_first_then_along_then_to_length():
    plan = sheets.plan([panel(1, 700, 400, 6), panel(2, 500, 90, 3)], {}, NOTHING)
    order = [["across", "rip", "length", "trim"].index(c["kind"]) for c in plan["sheets"][0]["cuts"]]
    assert order[: len(order)] == sorted(order)


@pytest.mark.parametrize("paper", cutlist.PAPERS)
def test_a_page_with_long_steps_reads_back(paper):
    """Sentences that wrap in both columns, side by side, are still the sentences they were."""
    rng = random.Random(5)
    for _ in range(25):
        cut = [{**panel(n, rng.uniform(300, 700), rng.uniform(40, 400), rng.choice([1, 2, 3])), "letter": making.LETTERS[n], "name": "Drawer bottom " * rng.randint(1, 3),
                "outline": [], "holes": [], "openings": [], "grooves": [], "slants": [], "eased": False} for n in range(rng.randint(2, 16))]
        for p in cut:
            length, width = p["size"]
            p["outline"] = [[0, 0], [length, 0], [length, width], [0, width]]
        have = {"tools": [{"name": "Table saw", "blade": rng.choice(["1/8 in", "3 mm"]), "takes": "10 in"}], "materials": []}
        plan = sheets.plan(cut, {}, have)
        assert len(cutlist.read(cutlist.pdf(plan, "A long name for a drawer unit", paper))["sheets"]) == len(plan["sheets"])


# --- a step that goes on under itself ---


CHAIR = [
    ("A", "Left back rail", "28-1/8", "3-1/8", 1), ("B", "Right back rail", "28-1/8", "3-1/8", 1), ("C", "Left rear leg 1", "26-3/16", "3-1/8", 1), ("D", "Left rear leg 2", "26-3/16", "3-1/8", 1),
    ("E", "Right rear leg 1", "26-3/16", "3-1/8", 1), ("F", "Right rear leg 2", "26-3/16", "3-1/8", 1), ("G", "Left seat rail", "25-1/8", "3-3/4", 1), ("H", "Right seat rail", "25-1/8", "3-3/4", 1),
    ("J", "Back slat", "23-15/16", "2-3/8", 9), ("K", "Left front leg 1", "23-9/16", "3-3/8", 1), ("M", "Left front leg 2", "23-9/16", "3-3/8", 1), ("N", "Right front leg 1", "23-9/16", "3-3/8", 1),
    ("P", "Right front leg 2", "23-9/16", "3-3/8", 1), ("R", "Left arm", "23", "4-1/4", 1), ("S", "Right arm", "23", "4-1/4", 1), ("T", "Seat slat", "22-1/2", "2-3/8", 8), ("U", "Cross rail", "21-1/16", "3", 2),
]


def many_lengths(units="in", longer="", have=SAW):
    """A porch chair with eight lengths, whose lengths take three lines. `longer` goes after the longest name, which moves the columns."""
    cut = []
    for letter, name, along, across, count in CHAIR:
        length, width = sheets.heard(along, "in"), sheets.heard(across, "in")
        cut.append({**panel(0, length, width, count), "letter": letter, "name": name + longer * (letter == "E"), "outline": [[0, 0], [length, 0], [length, width], [0, width]],
                    "holes": [], "openings": [], "grooves": [], "slants": [], "eased": False})
    return sheets.plan(cut, {}, {**have, "units": units})


def printed_lines(plan, paper, monkeypatch, change=None):
    """Every line of text put on the page, in order, with the nth one changed: (n, what it says instead)."""
    real, seen = cutlist._Paper.text, []

    def text(self, x, y, said, *args, **how):
        seen.append(said)
        return real(self, x, y, change[1] if change and len(seen) - 1 == change[0] else said, *args, **how)

    with monkeypatch.context() as patch:
        patch.setattr(cutlist._Paper, "text", text)
        cutlist.pdf(plan, "Porch chair", paper)
    return seen


@pytest.mark.parametrize("paper", cutlist.PAPERS)
@pytest.mark.parametrize("units", ["in", "mm"])
def test_a_step_over_two_lines_is_read_wherever_its_column_stands(paper, units):
    """The column moves with the longest name and size, and other text on the page can start a hair from it."""
    for k in range(0, 26):
        plan = many_lengths(units, "i" * k)
        page = cutlist.read(cutlist.pdf(plan, "Porch chair", paper))
        assert {letter for letter, _ in page["sheets"][0]["to"]} == {letter for letter, *_ in CHAIR}


@pytest.mark.parametrize("paper", cutlist.PAPERS)
@pytest.mark.parametrize("units", ["in", "mm"])
def test_a_wrong_size_in_any_line_of_a_step_stops_the_page(paper, units, monkeypatch):
    plan = many_lengths(units)
    lines = printed_lines(plan, paper, monkeypatch)
    wrapped = 0
    start, end = lines.index("Cut across the sheet" if "Cut across the sheet" in lines else next(s for s in lines if s.startswith("Cut the sheet in"))), next(n for n, s in enumerate(lines) if s.startswith("If your thickness"))
    for n in range(start, end):
        for found in re.finditer(cutlist.SIZE, lines[n]):
            before = lines[n][: found.start()]
            if re.search(r"(Cut|Section|^) $|^$", before) and re.match(r":|$", lines[n][found.end():]):
                continue  # "Cut 1:" and the number of a step are names, not sizes
            size = found[0]
            wrong = f"{before}{size.replace(size[0], '9' if size[0] != '9' else '8', 1)}{lines[n][found.end():]}"
            with pytest.raises(sheets.Refused, match="came out different"):
                printed_lines(plan, paper, monkeypatch, (n, wrong))
            wrapped += not re.match(r"Cut \d|Section|Square", lines[n])
    assert wrapped > 5  # sizes in a second or third line


def test_a_letter_lost_or_changed_in_a_second_line_stops_the_page(monkeypatch):
    plan = many_lengths()
    lines = printed_lines(plan, "letter", monkeypatch)
    n = next(n for n, line in enumerate(lines) if line.startswith("M, N and P to 23-9/16."))
    assert lines[n - 1].endswith(" K,")
    for wrong in (lines[n].replace("M, ", ""), lines[n].replace("M,", "L,"), lines[n].replace(" to ", " or "), ""):
        with pytest.raises(sheets.Refused, match="a length to cut to is wrong"):
            printed_lines(plan, "letter", monkeypatch, (n, wrong))


def test_a_first_rip_that_only_ends_like_the_right_one_stops_the_page(monkeypatch):
    plan = sheets.plan([{**p, "outline": [[0, 0], [700, 0], [700, p["size"][1]], [0, p["size"][1]]], "holes": [], "openings": [], "grooves": [], "slants": [], "eased": False} for p in [{**panel(1, 2400, 76.2, 2), "letter": "A"}]], {}, {**SAW, "units": "in"})
    lines = printed_lines(plan, "letter", monkeypatch)
    n = lines.index("3, 3.")
    with pytest.raises(sheets.Refused, match="a width to rip is wrong"):
        printed_lines(plan, "letter", monkeypatch, (n, "13, 3."))


@pytest.mark.parametrize("title", ["TV · Stand", "Sheet 1 of 2", "A · B: cut list"])
def test_a_name_that_looks_like_the_page_s_own_words_still_prints(title, tmp_path_factory):
    plan = plan_of(build("bookcase", tmp_path_factory))
    assert any(cutlist.marked(p) for p in plan["panels"])
    for paper in cutlist.PAPERS:
        assert len(cutlist.read(cutlist.pdf(plan, title, paper))["sheets"]) == len(plan["sheets"])


def drawn(data):
    """Everything on each page: what it is, where it is and what it says."""
    out = []
    with pypdfium2.PdfDocument(data) as doc:
        for page in doc:
            text, here = page.get_textpage(), []
            for obj in page.get_objects():
                words = None
                if obj.type == raw.FPDF_PAGEOBJ_TEXT:
                    size = raw.FPDFTextObj_GetText(obj, text, None, 0)
                    buffer = ctypes.create_string_buffer(size)
                    raw.FPDFTextObj_GetText(obj, text, ctypes.cast(buffer, ctypes.POINTER(raw.FPDF_WCHAR)), size)
                    words = buffer.raw.decode("utf-16-le").rstrip("\0")
                here.append((obj.type, tuple(round(v, 3) for v in obj.get_bounds()), words))
            out.append(here)
    return out


@pytest.mark.parametrize("paper", ["letter", "a4"])
@pytest.mark.parametrize("name", [*plywood.DESIGNS, "tote"])
def test_the_place_for_a_mug_moves_nothing_and_touches_nothing(name, paper, tmp_path_factory, monkeypatch):
    source = (pathlib.Path(cutlist.__file__).parent / "starter_parts" / "tool_tote.py").read_text(encoding="utf-8") if name == "tote" else None
    plan = plan_of(build("tool_tote" if source else name, tmp_path_factory, source))
    after = drawn(cutlist.pdf(plan, "Thing", paper))
    monkeypatch.setattr(cutlist, "_coffee", lambda *_: None)
    before = drawn(cutlist.pdf(plan, "Thing", paper))
    assert after[1:] == before[1:]
    more = [one for one in after[0] if one not in before[0]]
    assert [one for one in after[0] if one in before[0]] == before[0]
    if name == "tote":
        assert more, "the page it was drawn for has no room for it"
    if not more:
        return
    (_, (x0, y0, x1, y1), _), (_, _, said) = more
    assert said == "Set your coffee here." and 190 < x1 - x0 < 200 and 190 < y1 - y0 < 200
    assert not plan["sheets"][0]["notes"]
    for _, (a0, b0, a1, b1), words in before[0]:
        assert a1 < x0 - 5 or a0 > x1 + 5 or b1 < y0 - 5 or b0 > y1 + 5, words


SHEET = {"tools": [{"name": "Table saw", "blade": "1/8 in"}], "materials": [{"name": "3/4 in plywood", "thickness": "0.75 in", "sheet": "4 × 8 ft"}]}


def flat(letter, along, across, count=1):
    """A plain panel of 3/4 in plywood, its size in inches."""
    a, b = along * 25.4, across * 25.4
    return {"letter": letter, "name": f"Panel {letter}", "material": "3/4 in plywood", "grain": "long", "size": [a, b], "thick": 19.05, "pieces": [f"{letter}.{k}" for k in range(count)],
            "outline": [[0, 0], [a, 0], [a, b], [0, b]], "holes": [], "openings": [], "grooves": [], "slants": [], "eased": False}


def test_the_mug_stays_away_from_a_warning():
    pages = lambda cut, have: " ".join(sheet["text"] for sheet in cutlist.read(cutlist.pdf(sheets.plan(cut, {}, have), "Box"))["sheets"])  # noqa: E731
    thinner = {**SHEET, "materials": [{**SHEET["materials"][0], "thickness": "0.7 in"}]}
    assert "Set your coffee here." in pages([flat("A", 16, 8)], SHEET)
    assert "Set your coffee here." not in pages([flat("A", 16, 8)], thinner)  # change the design before you cut
    assert "Set your coffee here." not in pages([flat("A", 16, 8), flat("B", 16, 1.5)], SHEET)  # too narrow to hold by hand


def test_the_last_strip_is_as_many_paint_stirrers_as_it_says():
    bench = [flat("A", 36, 15.75), flat("B", 36, 15.75, 2), flat("C", 36, 23.5), flat("D", 36, 11.25, 2), flat("E", 22.125, 15.75, 2), flat("F", 22.125, 15.75)]
    [sheet] = cutlist.shown(sheets.plan(bench, {}, SHEET))["sheets"]
    assert sheet["strip"] == {"size": "36-1/4 × 1-5/8 in", "stirrers": 3}
    assert sheet["left"] is None and not sheet["notes"]
    # A sheet with room on it says nothing about its strips.
    assert cutlist.shown(sheets.plan([flat("A", 36, 15.75)], {}, SHEET))["sheets"][0]["strip"] is None

    rng, found = random.Random(9), 0
    for _ in range(120):
        end = rng.uniform(0.5, 2.5)
        cut = [flat("A", 47.5, 47.8), flat("B", 48 - end, 47.8)] if rng.random() < 0.7 else [flat("A", 47.8, 48 - end), flat("B", 47.8, 48 - end)]
        plan = sheets.plan(cut, {}, SHEET)
        for real, sheet in zip(plan["sheets"], cutlist.shown(plan)["sheets"]):
            if not (strip := sheet["strip"]):
                continue
            found += 1
            many, _, size = strip["size"].rpartition(" strips, each ")
            along, across = (sheets.heard(one, "in") for one in size.removesuffix(" in").split(" × "))
            free = [b for b in sheets.recut(real) if not any(abs(b[0] - p["u"]) < 0.1 and abs(b[1] - p["v"]) < 0.1 for p in real["pieces"])]
            many = int(many or 1)
            assert sum(along <= b[2] + 1e-3 and across <= b[3] + 1e-3 for b in free) >= many, "less is left than it says"
            n, over = divmod(strip["stirrers"], many)
            assert not over
            assert n > 0 and n * 11.5 * 25.4 + (n - 1) * real["blade"] <= max(along, across) + 1.6 and min(along, across) >= 0.74 * 25.4
    assert found > 20


def test_a_narrow_strip_a_short_piece_and_a_wide_cut_are_named_once():
    have = {"tools": [{"name": "Table saw", "blade": "1/8 in", "takes": "24 in"}], "materials": []}
    plan = sheets.plan([panel(1, 900, 700), panel(2, 800, 40, 3), panel(3, 100, 90, 2)], {}, have)
    notes = [n["text"] for s in plan["sheets"] for n in s["notes"]]
    assert sum("too narrow" in n for n in notes) == 1 and sum("too short" in n for n in notes) == 1 and sum("wider than your table saw" in n for n in notes) == 1


# --- how a size is said ---


@pytest.mark.parametrize("mm, unit, step, text", [(800.1, "in", 25.4 / 16, "31-1/2"), (12.7, "in", 25.4 / 16, "1/2"), (609.6, "in", 25.4 / 16, "24"), (764.2, "mm", 0.5, "764"), (17.4, "mm", 0.5, "17.5")])
def test_a_size_reads_the_way_a_tape_does(mm, unit, step, text):
    assert sheets.said(mm, unit, step) == text and abs(sheets.heard(text, unit) - mm) <= step / 2


def test_rounding_never_adds_up_to_a_part_that_does_not_fit():
    """Two dividers and three shelves that round up, side by side in a case that rounds down."""
    j = 25.4 / 16
    small, wide = 10 * 25.4 + 0.55 * j, None
    wide = 3 * small + 2 * 18
    ident = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]
    edge = [[0, 0, 1, 0], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1]]  # its thickness runs along x
    cut = [
        {**panel(1, wide, 200), "pieces": ["long"], "at": [ident]}, {**panel(2, small, 200, 3), "pieces": ["a", "b", "c"], "at": [ident] * 3},
        {**panel(3, 300, 200, 4), "pieces": ["l", "m", "n", "r"], "at": [edge] * 4},
    ]
    row = ["l", "a", "m", "b", "n", "c", "r"]
    meets = [{"a": a, "b": b, "way": [1, 0, 0], "gap": 0.0} for a, b in zip(row, row[1:])] + [{"a": "l", "b": "long", "way": [1, 0, 0], "gap": 0.0}, {"a": "long", "b": "r", "way": [1, 0, 0], "gap": 0.0}]
    for p in cut:
        p["material"] = "3/4 in plywood"
    plan = sheets.plan(cut, {"meets": meets}, NOTHING)
    assert plan["step"] < j  # sixteenths would have opened a joint by a millimeter
    assert plan["opens"] <= sheets.OPENS / 2


@pytest.mark.parametrize("have, materials, unit", [
    (NOTHING, ["3/4 in plywood"], "in"), (NOTHING, ["18 mm plywood"], "mm"), ({**NOTHING, "units": "mm"}, ["3/4 in plywood"], "mm"), (SAW, ["18 mm plywood"], "in"),
    ({"tools": [{"name": "Table saw", "blade": "3 mm"}], "materials": []}, ["birch"], "mm"),
])
def test_sizes_are_in_what_the_person_writes_in(have, materials, unit):
    assert sheets.unit_of(have, materials) == unit


# --- what is wrong with the wood ---

TWO = plywood.START + """
@assembly
def two():
    job = Job("18 mm plywood")
    job.panel("Base", box(0, 0, 0, 400, 300, 18))
    job.panel("Side", box({x}, 0, {z}, 18, 300, 200))
    {more}
    return job.all(){extra}
"""


def two(**fields):
    source = TWO
    for key, value in fields.items():
        source = source.replace("{%s}" % key, str(value))
    return source


SCREW = 'job.fix(Pos({}, 100, 0) * UP, "Base", "Side")'


@pytest.mark.parametrize("change, rule, severity", [
    ({}, None, None),
    ({"z": 10}, "panel_overlap", "fail"),
    ({"z": 20}, "panels_meet", "fail"),
    ({"more": SCREW.format(60)}, "screw_hold", "fail"),
    ({"more": SCREW.format(2.0)}, "screw_hold", "fail"),
    ({"more": SCREW.format(3.5)}, "screw_side", "warn"),
    ({"more": 'job.fix(Pos(9, 6, 0) * UP, "Base", "Side")'}, "screw_split", "warn"),
    ({"more": 'job.fix(Pos(9, 100, 0) * UP, "Base", "Side", length=70.0)'}, "screw_size", "fail"),
    ({"more": 'job.fix(Pos(9, 100, 0) * UP, "Base", "Side"); job.fix(Pos(0, 100, 40) * EAST, "Side", "Base")'}, "screws_meet", "fail"),
    ({"more": 'job.fix(Pos(9, 100, 218) * DOWN, "Side", length=30.0, called="4 × 30 mm wood screw"); job.fix(Pos(200, 100, 0) * UP, "Base", length=17.0, called="4 × 17 mm wood screw")'}, "screw_hold", "fail"),
    ({"more": SCREW.format(9), "extra": ' + [made(box(-10, 90, -5, 60, 60, 5), "bought", "3 in caster")]'}, "screw_hidden", "warn"),
])
def test_what_is_wrong_with_the_wood_is_found(change, rule, severity, tmp_path_factory):
    fields = {"x": 0, "z": 18, "more": SCREW.format(9), "extra": "", **change}
    found = build("two", tmp_path_factory, two(**fields))
    if rule is None:
        assert not rules(found) and plan_of(found)
        return
    assert rules(found).get(rule) == severity, found["findings"]
    if severity == "fail":
        with pytest.raises(sheets.Refused):
            plan_of(found)


@pytest.mark.parametrize("material, warned", [
    ("3/4 in plywood", False), ("3/4 plywood", False), ("18 mm birch plywood", False), ("1 in pine board", False), ("plywood, 24 in wide", False),
    ("1/2 in plywood", True), ("1/2 plywood", True), ("1 in plywood", True), ("12 mm MDF", True),
])
def test_a_material_that_names_another_thickness_is_told(material, warned, tmp_path_factory):
    found = build("two", tmp_path_factory, two(x=0, z=18, more=SCREW.format(9), extra="").replace("18 mm plywood", material))
    assert rules(found) == ({"panel_thickness": "warn"} if warned else {})


def test_a_screw_through_a_panel_without_a_hole_is_told(tmp_path_factory):
    found = build("two", tmp_path_factory, two(x=0, z=18, more=SCREW.format(9).replace('"Base", ', ""), extra=""))
    assert rules(found) == {"screw_hole": "warn"}
    assert sheets.worth_knowing(found["findings"]) == ["A #8 × 2 in wood screw goes through Base (A), but there is no hole for it on the cut list."]


def test_a_panel_that_only_stands_there_is_named(tmp_path_factory):
    found = build("two", tmp_path_factory, two(x=0, z=18, more="", extra=""))
    assert rules(found)["panel_loose"] == "warn" and plan_of(found)
    assert "panel_loose" not in rules(build("bookcase", tmp_path_factory))  # its shelves are in grooves


@pytest.mark.parametrize("at,said", [
    ("box(500, 0, 0, 95, 95, 18)", False),  # flat on the ground beside the box, like a coaster by its holder
    ("box(500, 0, 60, 95, 95, 18)", True),  # in the air
    ("box(500, 0, 0, 18, 95, 95)", True),  # on its edge
    ("box(150, 100, 0, 95, 95, 18)", True),  # inside the frame, where it should have met something
])
def test_a_piece_that_lies_beside_the_rest_needs_nothing_to_hold_it(at, said, tmp_path_factory):
    frame = ["box(0, 0, 0, 400, 18, 120)", "box(0, 282, 0, 400, 18, 120)", "box(0, 18, 0, 18, 264, 120)", "box(382, 18, 0, 18, 264, 120)"]
    source = "\n    ".join(f'job.panel("Side|{n}", {panel})' for n, panel in enumerate(frame)) + f'\n    job.panel("Lid", {at})'
    found = build("one", tmp_path_factory, ONE.replace("BODY", source))
    assert ("touches nothing" in " ".join(f["message"] for f in found["findings"])) == said


def test_a_screw_without_a_head_is_named(tmp_path_factory):
    bare = 'pin = Pos(9, 100, 25.4) * Cylinder(2.1, 50.8); job.panels["Base"][0] -= pin; job.panels["Side"][0] -= pin; job.metal.append(made(pin, "bought", "#8 × 2 in flat head wood screw"))'
    assert rules(build("two", tmp_path_factory, two(x=0, z=18, more=bare, extra="")))["screw_size"] == "warn"


def test_the_page_says_which_edge_is_up(tmp_path_factory):
    plan = plan_of(build("bookcase", tmp_path_factory))
    side = cutlist._front(next(p for p in plan["panels"] if p["name"] == "Left side"))
    # Its two screws hold the top, 35.6 in up, so they are at the end that is up.
    along = [h["at"][0] for h in side["holes"]]
    assert side["up"] == ([1, 0] if min(along) > 450 else [-1, 0])
    page = cutlist.read(cutlist.pdf(plan, "Test"))
    assert "This edge is up" in page["drawings"]["B"]["text"]


def test_a_drawer_s_screws_never_hold_it_to_its_case(tmp_path):
    (tmp_path / "parts").mkdir()
    for name, source in (("drawer", plywood.DRAWER), ("unit", plywood.UNIT)):
        (tmp_path / "parts" / f"{name}.py").write_text(source, encoding="utf-8")
    forget()
    found = engine_run._build_in_process(tmp_path, "unit")
    assert found["error"] is None, found["traceback"]
    assert not {"screw_through", "screw_hold"} & set(rules(found)), found["findings"]
    steps = [s for s in instructions.assembly_plan(found["glb_bytes"], "Unit", str) if s["heading"].isdigit()]
    [on] = [s for s in steps if re.match(r"Add the (D|d)rawer( from|\.|,)", s["text"])]
    assert not on["hardware"], [s["text"] for s in steps]
    assert sum(n for s in steps for _, n, _ in s["hardware"]) == 14


@pytest.mark.parametrize("title, sits", [("Hallway bench", True), ("Kitchen step", True), ("Bench with a shelf", True), ("Bench drawers", False), ("Step drill rack", False)])
def test_only_what_people_sit_or_stand_on_gets_the_warning(title, sits, tmp_path_factory):
    plan = instructions.assembly_plan(build("box_", tmp_path_factory)["glb_bytes"], title, str)
    assert ("put your weight on it a little at a time" in plan[-1]["text"]) is sits
    # The app keeps that page as it is, and never puts its closing line beside it.
    assert ("careful" in plan[-1]) is sits


@pytest.mark.parametrize("name", plywood.DESIGNS)
def test_the_list_beside_the_steps_has_every_screw_they_use(name, tmp_path_factory):
    # The last page counts the screws from that list, and says none should be left.
    plan = instructions.assembly_plan(build(name, tmp_path_factory)["glb_bytes"], "Thing", str)
    listed = {row["name"].replace("×", "x"): row["count"] for row in plan[0]["needs"]["things"] if "screw" in row["name"]}
    used = {}
    for step in plan:
        if step["heading"].isdigit():
            for _, count, called in step["hardware"]:
                if "screw" in called:
                    used[called] = used.get(called, 0) + count
    assert used == listed


def test_a_screw_that_comes_out_the_far_side_is_found(tmp_path_factory):
    found = build("two", tmp_path_factory, two(x=0, z=18, more='job.panel("Lid", box(0, 0, 218, 400, 300, 18)); job.fix(Pos(200, 100, 236) * DOWN, "Lid"); job.panel("Cleat", box(180, 0, 200, 60, 300, 18)); job.fix(Pos(200, 200, 236) * DOWN, "Lid", "Cleat")', extra=""))
    assert rules(found)["screw_through"] == "fail"


@pytest.mark.parametrize("body, said", [
    ("extrude(Plane.XZ * (Circle(300) - Circle(282)), amount=300) & Pos(0, 0, 300) * Box(200, 900, 200)", "isn't flat"),
    ("Cylinder(100, 300) - Cylinder(90, 300)", "isn't flat"),
    ("Pos(0, 0, 0) * Box(90, 60, 12) + Pos(200, 0, 0) * Box(90, 60, 12)", "2 separate pieces"),
    ("Box(200, 200, 18) - Pos(0, 0, 9) * Rot(0, 20, 0) * Box(40, 40, 10)", "slanted cut|can't describe"),
    ("extrude(make_face([Spline((0, 0), (100, 20), (200, 0)), Polyline((200, 0), (200, 150), (0, 150), (0, 0))]), amount=12)", "free curve"),
])
def test_a_piece_nurb_can_not_describe_is_refused_with_why(body, said, tmp_path_factory):
    found = build("odd", tmp_path_factory, f'from nurb import *\n\n@part\ndef odd():\n    return made({body}, "sheet", "Odd", material="plywood")\n')
    [why] = [f["message"] for f in found["findings"] if f["rule"] == "panel_flat"]
    assert re.search(said, why)
    with pytest.raises(sheets.Refused, match="Odd"):
        plan_of(found)


def test_a_cart_with_a_short_base_can_tip(tmp_path_factory):
    cart = plywood.START + """
@assembly
def cart(depth=600.0):
    job = Job("18 mm plywood")
    job.panel("Base", box(0, 0, 0, 800, depth, 18))
    job.panel("End|1", box(0, 0, 18, 18, 600, 800))
    job.panel("End|2", box(782, 0, 18, 18, 600, 800))
    wheels = [made(box(x - 30, y - 30, -5, 60, 60, 5) + box(x - 12, y + 5, -80, 24, 40, 75), "bought", "3 in swivel caster") for x in (60, 740) for y in (50, depth - 50)]
    return [*job.all(), *wheels]
"""
    short = build("cart", tmp_path_factory, cart.replace("depth=600.0", "depth=450.0"))
    assert rules(short)["tipping"] == "warn" and "estimate" in next(f["message"] for f in short["findings"] if f["rule"] == "tipping")
    assert "tipping" not in rules(build("cart", tmp_path_factory, cart.replace("depth=600.0", "depth=750.0")))


def test_what_hangs_on_a_wall_does_not_tip(tmp_path_factory):
    board = plywood.START + """
@assembly
def board():
    job = Job("18 mm plywood")
    job.panel("Board", box(0, 0, 0, 900, 18, 900))
    return job.all(){wall}
"""
    assert "tipping" in rules(build("board", tmp_path_factory, board.replace("{wall}", "")))
    assert "tipping" not in rules(build("board", tmp_path_factory, board.replace("{wall}", ' + [obstacle(box(0, 18, 0, 40, 90, 900), "Wall stud")]')))


SHELF = plywood.START + """
@assembly
def shelf():
    job = Job("18 mm plywood")
    job.panel("Rail", box(0, 0, 0, 600, 18, 80))
    job.panel("Shelf", box(0, -200, 80, 600, 218, 18))
    for x in (100, 500):
        job.fix(Pos(x, 9, 98) * DOWN, "Shelf", "Rail")
    wall = []
    for x in (150, 450):
        item = Pos(x, 0, 40) * Rot(90, 0, 0) * screw(76.2, 3.0)
        job.panels["Rail"][0] -= item
        wall.append(item)
    return job.all() + {wall}
"""
STUDS = '[obstacle(box(130, 30, -100, 40, 90, 400), "Wall stud"), obstacle(box(430, 30, -100, 40, 90, 400), "Wall stud")]'


def bought(found):
    return {row["name"]: row["count"] for row in found["stats"]["making"]["rows"] if row["how"] == "bought"}


@pytest.mark.parametrize("wall, called", [
    ('[made(s, "bought", "1/4 × 3 in lag screw") for s in wall] + ' + STUDS, "1/4 × 3 in lag screw"),
    ('[made(s, "bought", "1/4 × 3 in lag screw") for s in wall] + ' + STUDS.replace("Wall stud", "Fence post"), "1/4 × 3 in lag screw"),
    # Its name is enough when no wall is drawn.
    ('[made(s, "bought", "1/4 × 3 in wall screw") for s in wall]', "1/4 × 3 in wall screw"),
    # Drawn with the wall, and still something to go and buy.
    ('[obstacle(s, "1/4 × 3 in lag screw") for s in wall] + ' + STUDS, "1/4 × 3 in lag screw"),
    ('[obstacle(s, "1/4 × 3 in screw, into the stud") for s in wall]', "1/4 × 3 in screw, into the stud"),
])
def test_a_screw_into_the_wall_is_something_to_buy(wall, called, tmp_path_factory):
    found = build("shelf", tmp_path_factory, SHELF.replace("{wall}", wall))
    assert not [f for f in found["findings"] if f["severity"] == "fail"], found["findings"]
    assert bought(found) == {"#8 × 2 in wood screw": 2, called: 2} and plan_of(found)
    steps = instructions.assembly_plan(found["glb_bytes"], "Shelf", str, ())
    assert {"name": called, "count": 2, "how": "bought"} in steps[0]["needs"]["things"]
    # It goes in last, when the shelf is held up to the wall.
    assert steps[-2]["uses"] == [called] and "Hold the Shelf " in steps[-2]["text"] and "fasten it there" in steps[-2]["text"]
    assert ("in the wall first" in steps[-2]["text"]) != ("Fence post" in wall), "a post has no studs in it"
    assert "hardware_shown" not in rules(found), "drawn with the wall, it is on the list and has its step"


def test_a_screw_that_holds_nothing_is_still_found_and_none_is_made_up(tmp_path_factory):
    lost = build("shelf", tmp_path_factory, SHELF.replace("{wall}", '[made(s, "bought", "1/4 × 3 in lag screw") for s in wall]'))
    assert rules(lost)["screw_hold"] == "fail"
    # Not one in the wall already, one that only lies on the shelf, or a thing with a screw's word in its name.
    for thing in (
        'obstacle(Pos(300, 60, 300) * Rot(90, 0, 0) * screw(76.2, 3.0), "Old lag screw")',
        'obstacle(Pos(150, -20, 101.7) * Rot(90, 0, 0) * screw(120, 3.0), "Old lag screw")',
        'obstacle(Pos(150, 0, 40) * Rot(90, 0, 0) * screw(76.2, 3.0), "Nail polish bottle")',
    ):
        found = build("shelf", tmp_path_factory, SHELF.replace("{wall}", f"[{thing}] + {STUDS}"))
        assert bought(found) == {"#8 × 2 in wood screw": 2}, thing


@pytest.mark.parametrize("change, rule", [
    # Too short to hold in the wall, and down behind the shelf beside the wall and not into it.
    ({"screw(76.2, 3.0)": "screw(35.0, 3.0)"}, "screw_hold"),
    ({"Pos(x, 0, 40) * Rot(90, 0, 0)": "Pos(x, 9, 40)", 'Rail", box(0, 0, 0, 600, 18, 80)': 'Rail", box(0, 0, 0, 600, 29, 80)'}, "screw_hold"),
    # A cabinet on the wall is not the wall.
    ({"Wall stud": "Wall cabinet"}, "screw_hold"),
])
def test_only_a_screw_well_into_the_wall_holds(change, rule, tmp_path_factory):
    source = SHELF.replace("{wall}", '[made(s, "bought", "lag screw") for s in wall] + ' + STUDS)
    for was, now in change.items():
        assert was in source
        source = source.replace(was, now)
    assert rules(build("shelf", tmp_path_factory, source)).get(rule) == "fail"


def test_a_shelf_brings_its_wall_into_a_bigger_assembly(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "shelf.py").write_text(SHELF.replace("{wall}", '[made(s, "bought", "1/4 × 3 in lag screw") for s in wall] + ' + STUDS), encoding="utf-8")
    (tmp_path / "parts" / "room.py").write_text('from nurb import *\n\n@assembly\ndef room():\n    return Pos(0, 0, 300) * Rot(0, 0, 90) * use("shelf")\n', encoding="utf-8")
    forget()
    found = engine_run._build_in_process(tmp_path, "room")
    assert found["error"] is None and "screw_hold" not in rules(found) and bought(found)["1/4 × 3 in lag screw"] == 2


def test_a_screw_drawn_once_for_every_pose_builds(tmp_path_factory):
    source = SHELF.replace("@assembly", "LAG = Pos(300, 0, 40) * Rot(90, 0, 0) * screw(76.2, 3.0)\n\n@assembly").replace("def shelf():", 'def shelf(turn=0.0):\n    drive("turn", (0, 20), step=10)')
    wall = '[obstacle(LAG, "1/4 × 3 in lag screw"), obstacle(box(280, 30, -100, 40, 90, 400), "Wall stud"), Pos(0, -900, turn) * made(Box(40, 40, 40), "bought", "Weight")]'
    source = source.replace("    return job.all()", '    job.panels["Rail"][0] -= LAG\n    return job.all()').replace("{wall}", wall)
    found = build("shelf", tmp_path_factory, source)
    assert not [f for f in found["findings"] if f["severity"] == "fail"], found["findings"]
    assert bought(found)["1/4 × 3 in lag screw"] == 1


def test_the_size_is_the_design_s_without_its_wall(tmp_path):
    (tmp_path / "parts").mkdir()
    write = lambda name, source: (tmp_path / "parts" / f"{name}.py").write_text(source, encoding="utf-8")  # noqa: E731
    wall = '[made(s, "bought", "1/4 × 3 in lag screw") for s in wall] + ' + STUDS
    write("shelf", SHELF.replace("{wall}", wall))
    write("bare", SHELF.replace("{wall}", "[]").replace("def shelf", "def bare"))
    write("room", 'from nurb import *\n\n@assembly\ndef room():\n    return Pos(0, 0, 300) * use("shelf"), obstacle(Pos(0, 0, -50) * Box(3000, 3000, 10), "floor")\n')
    # A screw that only starts in the wall is as little of the size, and one that no wall is drawn for counts as it did.
    write("short", SHELF.replace("{wall}", wall).replace("screw(76.2, 3.0)", "screw(33.0, 3.0)").replace("def shelf", "def short"))
    write("named", SHELF.replace("{wall}", '[made(s, "bought", "1/4 × 3 in wall screw") for s in wall]').replace("def shelf", "def named"))
    # One that turns moves nothing the size counts.
    write("turned", SHELF.replace("{wall}", '[hinge(made(wall[0], "bought", "lag screw"), Axis((150, 0, 40), (0, 1, 0)), through=(0, 90)), made(wall[1], "bought", "lag screw")] + ' + STUDS.replace("400), \"Wall", "400) - wall[0] - wall[1], \"Wall")).replace("def shelf", "def turned"))
    # A grip that changes shape as it opens, with what it holds drawn far above.
    write("jaw", "from nurb import *\n\n@part\ndef jaw(gap=0.0):\n    return Box(40 + gap, 10, 60)\n")
    write("grip", 'from nurb import *\n\n@assembly\ndef grip(gap=0.0):\n    return use("jaw", gap=gap), obstacle(Pos(0, 0, 300) * Box(20, 20, 20), "pipe")\n')
    write("press", 'from nurb import *\n\n@assembly\ndef press(gap=0.0):\n    drive("gap", through=(0, 30), step=10)\n    return use("grip", gap=gap), Pos(0, 50, gap) * use("lid")\n')
    # A printed lid that swings, beside a wall as tall as a person.
    write("lid", "from nurb import *\n\n@part\ndef lid():\n    return Pos(0, 30, 0) * Box(60, 60, 4)\n")
    write("box", """from nurb import *

@assembly
def box(open_deg=0.0):
    lid = hinge(use("lid"), Axis((0, 0, 0), (1, 0, 0)), through=(0, 90), at=open_deg)
    return lid, obstacle(Pos(0, 200, 0) * Box(900, 10, 1800), "wall")
""")
    forget()
    stats = {}
    for name in ("shelf", "bare", "room", "box", "short", "named", "turned", "press"):
        found = engine_run._build_in_process(tmp_path, name)
        assert found["error"] is None, found["traceback"]
        stats[name] = found["stats"]
    # Neither the studs nor the screws that end up in them, which the page still cuts through.
    assert stats["shelf"]["bbox"] == stats["bare"]["bbox"] == stats["room"]["bbox"] == [600, 218, 98]
    assert stats["shelf"]["drawn_bbox"] == [600, 276.2, 98] and "drawn_bbox" not in stats["bare"]
    assert stats["short"]["bbox"] == stats["turned"]["bbox"] == [600, 218, 98]
    assert stats["named"]["bbox"] == [600, 276.2, 98] and "drawn_bbox" not in stats["named"]
    assert {tuple(size) for size in stats["turned"]["_motion"][0]["sizes"]} == {(600, 218, 98)}
    assert max(size[2] for size in stats["press"]["_motion"][0]["sizes"]) < 70
    assert stats["box"]["bbox"] == [60, 60, 4]
    track, = stats["box"]["_motion"]
    # What Move says is the same thing: the wall is not room the lid needs.
    assert track["sizes"][0] == [60, 60, 4] and track["room"][2] == pytest.approx(62, abs=0.1)


def test_a_screw_returned_twice_is_built_and_counted_as_it_is_drawn(tmp_path_factory):
    wall = f'[obstacle(s, "1/4 × 3 in lag screw") for s in wall] * 2 + {STUDS}'
    found = build("shelf", tmp_path_factory, SHELF.replace("{wall}", wall))
    # Each one is on the list as often as the design returns it.
    assert bought(found) == {"#8 × 2 in wood screw": 2, "1/4 × 3 in lag screw": 4}


def test_a_mirrored_panel_is_not_the_same_panel(tmp_path_factory):
    found = build("pair", tmp_path_factory, """from nurb import *

@assembly
def pair():
    a = Box(300, 200, 18) - Pos(100, 60, 0) * Cylinder(4, 30) - Pos(100, 60, 8) * Box(30, 20, 6)
    return [made(a, "sheet", "Side", material="plywood"), made(Pos(0, 0, 40) * Rot(0, 0, 180) * a, "sheet", "Side", material="plywood"), made(Pos(0, 0, 90) * mirror(a, Plane.YZ), "sheet", "Side", material="plywood")]
""")
    rows = [(r["name"], r["letter"], r["count"]) for r in found["stats"]["making"]["rows"]]
    assert sorted(count for *_, count in rows) == [1, 2] and {name for name, *_ in rows} == {"Side A", "Side B"}


# --- the page's own routes ---


@pytest.fixture
def bench(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import serve

    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    project = db.create_project(conn, "Shop")
    db.create_part(conn, project, "bookcase", plywood.BOOKCASE)
    part = db.parts_of(conn, project)[0]["id"]
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    yield TestClient(Starlette(routes=[r for r in routes if "/api/" in getattr(r, "path", "")])), part, conn
    conn.close()


def test_the_sheet_follows_the_thickness_and_the_blade(bench):
    client, part, conn = bench
    ask = lambda tail, **sent: client.post(f"/api/parts/{part}/{tail}", json={"values": {}, **sent})  # noqa: E731
    plan = ask("sheets").json()["plan"]
    assert plan["stocks"][0]["said"] == "0.72" and plan["stocks"][0]["measured"] is None and plan["blade"]["guess"]
    size = {p["name"]: p["size"] for p in plan["panels"]}["Top"]
    # The thickness goes on the person's list, and the answer names the one size in the design that every joint follows.
    now = ask("sheets/size", kind="thickness", size="0.703 in", material="3/4 in plywood").json()
    assert (now["param"], now["value"]) == ("ply", 0.703)
    assert owned.read()["materials"][0]["thickness"] == "0.703 in"
    assert ask("sheets").json()["plan"]["stocks"][0]["differs"]
    assert client.post(f"/api/parts/{part}/apply", json={"values": {"ply": 0.703}}).status_code == 200
    plan = ask("sheets").json()["plan"]
    assert plan["stocks"][0]["said"] == "0.703" and not plan["stocks"][0]["differs"]
    assert {p["name"]: p["size"] for p in plan["panels"]}["Top"] != size
    assert ask("sheets/size", kind="blade", size="0.09 in").json()["saved"] and ask("sheets").json()["plan"]["blade"]["said"] == "0.09"
    assert ask("sheets/size", kind="blade", size="10 in").status_code == 400
    got = ask("sheets/pdf", paper="a4")
    assert got.status_code == 200 and cutlist.read(got.content)["panels"]["A"][1:] == ("36", "30")


def test_the_saw_somebody_picks_keeps_the_blade_they_typed_first(bench):
    client, part, _ = bench
    ask = lambda tail, **sent: client.post(f"/api/parts/{part}/{tail}", json={"values": {}, **sent})  # noqa: E731
    assert ask("sheets").json()["plan"]["saw"] == {"name": None, "kind": "other", "takes": None}
    ask("sheets/size", kind="blade", size="0.09 in")
    assert ask("sheets").json()["plan"]["saw"]["name"] is None
    assert ask("sheets/size", kind="saw", size="Chainsaw").status_code == 400
    ask("sheets/size", kind="saw", size="Table saw")
    ask("sheets/size", kind="rip", size="24 in")
    assert ask("sheets/size", kind="rip", size="4 x 8 ft").status_code == 400
    plan = ask("sheets").json()["plan"]
    assert plan["saw"] == {"name": "Table saw", "kind": "table-saw", "takes": "24 in"} and plan["blade"]["said"] == "0.09"
    assert owned.read()["tools"] == [{"name": "Table saw", "blade": "0.09 in", "takes": "24 in"}]


def test_the_card_says_its_size_in_what_make_says_it_in(bench):
    client, part, conn = bench
    project = conn.execute("SELECT project_id FROM parts WHERE id = ?", (part,)).fetchone()[0]
    db.create_part(conn, project, "clip", "from nurb import *\n\n@part\ndef clip():\n    return Box(20, 10, 5)\n")

    def units():
        whole = {p["name"]: p.get("unit") for p in client.get(f"/api/projects/{project}").json()["parts"]}
        cards = {p["name"]: p.get("unit") for p in client.get("/api/parts?view=cards").json()["parts"]}
        assert whole == cards
        return whole

    assert units() == {"bookcase": None, "clip": None}
    for row in db.parts_of(conn, project):
        engine_run.run_build(conn, row["id"])
    assert units() == {"bookcase": "in", "clip": None}
    assert client.post(f"/api/parts/{part}/sheets", json={"values": {}}).json()["plan"]["unit"] == "in"
    # What the person chose in Settings counts here as it does in Make.
    owned.set_units("mm")
    assert units() == {"bookcase": None, "clip": None}


def test_a_design_that_mixes_wood_and_prints_says_its_size_as_its_wood_is_said(bench):
    client, part, conn = bench
    project = conn.execute("SELECT project_id FROM parts WHERE id = ?", (part,)).fetchone()[0]
    foot = "Pos(0, 0, -20) * use('foot')"
    for name, kind, shape in [
        ("foot", "part", "Box(20, 20, 20)"),
        ("stool", "assembly", f"[made(Box(300, 200, 18), 'sheet', 'Seat', material='3/4 in plywood'), {foot}]"),
        # Something to buy has a name in inches, and nobody cuts it.
        ("knob", "assembly", f"[{foot}, made(Pos(0, 0, 10) * Cylinder(4, 40), 'bought', '1/4 in steel rod')]"),
    ]:
        engine_run.run_build(conn, db.create_part(conn, project, name, f"from nurb import *\n\n@{kind}\ndef {name}(width=20.0):\n    return {shape}\n"))
    parts = {p["name"]: p for p in client.get(f"/api/projects/{project}").json()["parts"]}
    assert parts["stool"]["build"]["stats"]["making"]["printed"] == parts["knob"]["build"]["stats"]["making"]["printed"] == 1
    assert {name: parts[name].get("unit") for name in ("stool", "foot", "knob")} == {"stool": "in", "foot": None, "knob": None}
    # A size can shape the print, so its box reads as it did.
    assert "unit" not in parts["stool"]["params"][0]
    # One the design counts in inches is no number of mm.
    engine_run.run_build(conn, db.create_part(conn, project, "bench", "from nurb import *\n\n@assembly\ndef bench(width=30.0, tall=18.0):\n"
        "    return [made(Box(width * IN, 200, tall), 'sheet', 'Seat', material='3/4 in plywood'), Pos(0, 0, -20) * use('foot')]\n"))
    rows = next(p for p in client.get(f"/api/projects/{project}").json()["parts"] if p["name"] == "bench")["params"]
    assert [(r["name"], r.get("unit"), r.get("mm")) for r in rows] == [("width", "in", 25.4), ("tall", "in", 1.0)]


def test_a_print_reads_in_inches_for_somebody_who_writes_in_them_and_is_built_in_mm(bench):
    client, _, conn = bench
    project = db.create_project(conn, "Tray")
    tray = db.create_part(conn, project, "tray", "from nurb import *\n\n@part\ndef tray(width=100.0, wall=1.2):\n    return Box(width, 50, wall)\n")
    db.add_message(conn, project, "user", "a tray 4 inches wide", {})
    engine_run.run_build(conn, tray)
    before = conn.execute("SELECT stats, overrides FROM build_runs").fetchall()[-1]["stats"]
    entry = client.get(f"/api/projects/{project}").json()
    assert entry["unit"] == entry["parts"][0]["unit"] == "in"
    # What is saved and built stays the exact mm, and only what is said about it is rounded.
    assert [p["default"] for p in entry["parts"][0]["params"]] == [100.0, 1.2] and entry["parts"][0]["build"]["stats"]["bbox"] == json.loads(before)["bbox"]
    refused = client.post(f"/api/parts/{tray}/size", json={"name": "width", "value": 88.9, "was": 100.0})
    assert refused.status_code == 200 and "88.9" in db.parts_of(conn, project)[0]["source"], refused.text
    assert client.get(f"/api/parts/{tray}/revisions").json()["revisions"][0]["change"] == "Width 3-15/16 to 3-1/2 in"
    db.add_message(conn, project, "user", "in mm please", {})
    assert "unit" not in client.get(f"/api/projects/{project}").json()


def test_each_size_comes_with_the_unit_it_is_said_in(bench):
    from nurb import mcp_server

    client, part, conn = bench
    project = conn.execute("SELECT project_id FROM parts WHERE id = ?", (part,)).fetchone()[0]
    shelf = db.create_part(conn, project, "shelf", "from nurb import *\n\n@part\ndef shelf(width=762.0, ply=18.0, holes=2):\n    return made(Box(width, 200, ply), 'sheet', 'Shelf', material='3/4 in plywood')\n")
    clip = db.create_part(conn, project, "clip", "from nurb import *\n\n@part\ndef clip(width=20.0, reach_in=2.0):\n    return Box(width, reach_in * IN, 5)\n")
    for one in (part, shelf, clip):
        engine_run.run_build(conn, one)

    def sizes(name):
        entry = next(p for p in client.get(f"/api/projects/{project}").json()["parts"] if p["name"] == name)
        return {p["name"]: (p["default"], p.get("unit"), p.get("mm")) for p in entry["params"]}

    assert sizes("bookcase")["width"] == (30.0, "in", 25.4) and sizes("bookcase")["shelves"] == (2, None, None)
    assert sizes("shelf") == {"width": (762.0, "in", 1.0), "ply": (18.0, "in", 1.0), "holes": (2, None, None)}
    # A print reads in mm until somebody writes in inches, also a size its source counts in inches.
    assert sizes("clip") == {"width": (20.0, None, None), "reach_in": (2.0, "mm", 25.4)}
    row = next(p for p in db.parts_of(conn, project) if p["id"] == shelf)
    run = engine_run._result_of(db.latest_run(conn, shelf))
    assert mcp_server._controls(conn, project, row, run["params"], run["stats"])["person_sees"] == {"width": "30 in", "ply": "0.709 in"}
    old = client.get(f"/api/parts/{shelf}/revisions/{row['current_revision_id']}").json()
    # A revision that waits for its build, or doesn't parse, leaves the sizes on screen as they were said.
    db.add_revision(conn, part, "def broken(")
    assert sizes("bookcase")["width"] == (30.0, "in", 25.4)
    assert {p["name"]: p.get("unit") for p in old["params"]} == {"width": "in", "ply": "in", "holes": None}
    # For somebody who works in mm, the source's inches are said in mm and its mm as they are.
    owned.set_units("mm")
    assert sizes("bookcase")["width"] == (30.0, "mm", 25.4) and sizes("shelf")["width"] == (762.0, None, None)


def test_a_first_build_that_fails_still_says_some_of_it_is_not_printed(bench):
    client, part, conn = bench
    project = conn.execute("SELECT project_id FROM parts WHERE id = ?", (part,)).fetchone()[0]
    wood = 'from nurb import *\n{}\n@part\ndef {}():\n    raise ValueError("no")\n'
    db.create_part(conn, project, "helper", "from nurb import made\n\ndef board(solid):\n    return cut(solid)\n\ndef cut(solid):\n    return made(solid, 'sheet', 'Board', material='plywood')\n\ndef slab():\n    return 1\n", kind="module")
    for name, source in {
        "clip": wood.format("", "clip"),
        "seat": wood.format("", "seat").replace("raise", "made(Box(9, 9, 9), 'sheet', 'Seat', material='plywood'); raise"),
        "bench": wood.format("from helper import board", "bench").replace("raise", "board(Box(9, 9, 9)); raise"),
        # A print that uses the same file for something else.
        "tray": wood.format("from helper import slab", "tray").replace("raise", "slab(); raise"),
        "typo": "from nurb import *\n\n@part\ndef typo(:\n    return made(Box(9, 9, 9), 'sheet', 'Seat', material='plywood')\n",
    }.items():
        engine_run.run_build(conn, db.create_part(conn, project, name, source))
    makes = lambda: {p["name"]: p.get("makes") for p in client.get(f"/api/projects/{project}").json()["parts"]}  # noqa: E731
    assert makes() == {"bookcase": None, "clip": None, "seat": True, "bench": True, "tray": None, "typo": True}
    # Once it has built, the build says it.
    seat = next(p for p in db.parts_of(conn, project) if p["name"] == "seat")
    db.add_revision(conn, seat["id"], "from nurb import *\n\n@part\ndef seat():\n    return made(Box(90, 90, 9), 'sheet', 'Seat', material='plywood')\n")
    engine_run.run_build(conn, seat["id"])
    assert makes()["seat"] is None


def test_a_thickness_the_design_can_not_take_leaves_it_as_it_was(bench):
    client, part, conn = bench
    stiff = plywood.BOOKCASE.replace('    job = Job("3/4 in plywood")', '    if ply > 0.73:\n        raise ValueError("too thick")\n    job = Job("3/4 in plywood")')
    db.add_revision(conn, part, stiff)
    now = client.post(f"/api/parts/{part}/sheets/size", json={"values": {}, "kind": "thickness", "size": "0.75 in", "material": "3/4 in plywood"}).json()
    assert now["param"] is None and now["broke"]
    assert db.latest_run(conn, part)["status"] == "ok"
    assert client.post(f"/api/parts/{part}/sheets", json={"values": {}}).json()["plan"]["stocks"][0]["differs"]


def test_a_sheet_that_is_too_small_says_so_and_keeps_its_size_to_change(bench):
    client, part, _ = bench
    client.post("/api/tools", json={"kind": "materials", "name": None, "row": {"name": "3/4 in plywood", "sheet": "2 × 2 ft"}})
    said = client.post(f"/api/parts/{part}/sheets", json={"values": {}}).json()
    assert "too small" in said["refused"][0] and said["stocks"][0]["sheet"] == "2 × 2 ft"
    assert client.post(f"/api/parts/{part}/sheets/pdf", json={"values": {}}).status_code == 409


def test_the_steps_use_the_letters_and_the_right_drill(bench):
    client, part, _ = bench
    told = client.post(f"/api/parts/{part}/steps", json={"values": {}}).json()
    assert "Write each letter on its panel" in told["steps"][0]["groups"][0]["text"]
    assert any(re.search(r"the (left|right) side \([A-Z]\)", step["text"]) for step in told["steps"])
    assert any(step.get("use") == "Drill, 7/64 in bit, screwdriver" for step in told["steps"])
    assert [row["letter"] for row in told["needs"]["pieces"]] == list("ABCDEF")


def test_a_wide_hole_s_line_never_runs_through_its_number():
    for r in (2, 4, 6, 7, 9, 14, 30):
        for x, y in ((100, 100), (r + 1, r + 1), (199 - r, 100), (100, 199 - r)):
            [spot] = cutlist._beside([(x, y)], [4.2], (0, 0, 200, 200), [(x, y, r)])
            assert not cutlist._crosses(spot, 4.2, (x, y, r)), (r, x, y)
    # Where no circle is in the way, a number stays where it always was.
    marks = [(20, 20), (60, 24), (61, 80)]
    assert cutlist._beside(marks, [4.2] * 3, (0, 0, 200, 200), [(*m, 1.6) for m in marks]) == cutlist._beside(marks, [4.2] * 3, (0, 0, 200, 200))


@pytest.mark.parametrize("tools, name, kind, takes", [
    ([], None, "other", None),
    (["Saw"], None, "other", None),
    (["Hand saw", "Jigsaw", "Circular saw"], "Circular saw", "circular-saw", None),
    (["Circular saw", "DeWalt table saw"], "DeWalt table saw", "table-saw", "24 in"),
    (["Miter saw"], "Miter saw", "other", None),
    (["Hole saw", "Chainsaw", "Sawhorse"], None, "other", None),
    (["Handsaw", "Hole saw"], "Handsaw", "hand-saw", None),
])
def test_the_saw_in_make_is_the_one_that_does_the_most(tools, name, kind, takes):
    mine = sheets.saw_of({"tools": [{"name": t, "takes": "24 in"} for t in tools]})
    assert (mine or {"name": None, "kind": "other", "takes": None}) == {"name": name, "kind": kind, "takes": takes}


def test_a_number_is_nearest_its_own_hole():
    """The scrap cart's base had 24 printed beside hole 42, and 42 beside 24."""
    luck = random.Random(3)
    sets = [[(1629.0, 566.0), (1609.0, 561.0), (1578.0, 561.0), (1578.0, 611.0), (1609.0, 611.0)]]
    for _ in range(200):
        points = []
        while len(points) < 30:
            at = (luck.uniform(5, 445), luck.uniform(5, 295))
            if all(math.dist(at, other) > 14 for other in points):
                points.append(at)
        sets.append(points)
    for points in sets:
        for own, spot in zip(points, cutlist._beside(points, [8.4] * len(points), (0, 0, 2000, 2000))):
            assert min(points, key=lambda m: cutlist._away(spot, 8.4, m)) == own


ONE = plywood.START + """
@assembly
def one():
    job = Job("18 mm plywood")
    BODY
    return job.all()
"""


@pytest.mark.parametrize("body", [
    # Four slanted edges and no square one.
    'b = box(0, 0, 0, 600, 400, 18)\n    for at, r in ((Pos(0, 200, 18), (0, 45, 0)), (Pos(600, 200, 18), (0, 45, 0)), (Pos(300, 0, 18), (45, 0, 0)), (Pos(300, 400, 18), (45, 0, 0))):\n        b -= at * Rot(*r) * Box(*((25.456, 900, 25.456) if r[1] else (900, 25.456, 25.456)))\n    job.panel("Lid", b)',
    # Round sides, which the model draws in flat facets that fall short of them.
    'job.panel("Top", Pos(550, 550, 9) * Cylinder(550, 18))',
    'job.panel("Top", extrude(Plane.XY * SlotOverall(1000, 500), amount=18))',
    # A ledge around an opening, a pocket in a pocket, and two that cross.
    'job.panel("Top", box(0, 0, 0, 800, 500, 18) - box(250, 125, -1, 300, 250, 30) - box(230, 105, 12, 340, 290, 10))',
    'job.panel("Top", box(0, 0, 0, 800, 500, 18) - box(200, 100, 12, 400, 300, 10) - box(300, 150, 6, 100, 100, 20))',
    'job.panel("Top", box(0, 0, 0, 800, 500, 18) - box(200, -1, 12, 20, 502, 10) - box(-1, 200, 9, 802, 20, 10))',
    # Countersinks, thousands of slivers each: the biggest triangle of this board is on its long edge.
    'b = box(0, 0, 0, 530, 100, 18)\n    for x in range(25, 520, 30):\n        for y in (10, 90):\n            b -= Pos(x, y, 9) * Cylinder(2.25, 30) + Pos(x, y, 17) * Cone(2.1, 4.15, 2.05)\n    job.panel("Board", b)',
    # Names the page has no letters for, or that read as a count.
    'job.panel("棚板", box(0, 0, 0, 600, 300, 18))',
    'job.panel("Shelf ×2", box(0, 0, 0, 600, 300, 18))',
])
def test_a_good_panel_is_not_refused(tmp_path_factory, body):
    found = build("one", tmp_path_factory, ONE.replace("BODY", body))
    plan = sheets.made(found["stats"], found["findings"], found["glb_bytes"], {"tools": [], "materials": []})
    assert cutlist.pdf(plan, "本棚").startswith(b"%PDF")


def test_a_round_top_that_is_the_wrong_size_is_still_caught(tmp_path_factory):
    found = build("one", tmp_path_factory, ONE.replace("BODY", 'job.panel("Top", Pos(550, 550, 9) * Cylinder(550, 18))'))
    for off in (0.3, -0.3, 5.0):
        cut = copy.deepcopy(found["stats"]["_cut"])
        cut[0]["size"] = [side + off for side in cut[0]["size"]]
        cut[0]["outline"] = [[c[0] + off, c[1] + off / 2, c[2] + off / 2, c[3] + off / 2, c[4] + off / 2, c[5]] for c in cut[0]["outline"]]
        with pytest.raises(sheets.Refused, match="the length of Top is"):
            sheets.check(sheets.plan(cut, {}, {"tools": [], "materials": []}), found["glb_bytes"])


def test_a_panel_in_a_part_file_of_its_own_gets_a_cut_list(tmp_path_factory):
    found = build("shelf", tmp_path_factory, 'from nurb import *\n\n\n@part\ndef shelf(ply=18.0):\n    return made(Box(400, 300, ply), "sheet", "Shelf", "18 mm plywood")\n')
    plan = sheets.made(found["stats"], found["findings"], found["glb_bytes"], {"tools": [], "materials": []})
    assert list(plan["panels"][0]["size"]) == pytest.approx([400, 300])


def test_a_page_with_many_drawn_panels_is_read_back_at_once():
    letters = ", ".join(f"{a}{b}" for a in "ABCD" for b in "ABCDEFGHJK")
    began = time.monotonic()
    assert not re.findall(cutlist.ENDS, f"{letters} and Z have their own drawing on the next pages.")
    assert time.monotonic() - began < 1
    assert re.findall(cutlist.ENDS, "A, B and AC to 30-1/16. D to 7.") == [("A, B and AC", "30-1/16"), ("D", "7")]


def test_one_measured_sheet_is_not_two_thicknesses():
    cut = [{"material": "plywood", "thick": thick, "size": [600, 500], "pieces": [str(n)]} for n, thick in enumerate((18.0, 6.0))]
    stocks = sheets.stocks_of(cut, {"tools": [], "materials": [{"name": "Plywood", "thickness": "18.4 mm"}]})[-1]
    assert [(s["thick"], s["measured"]) for s in stocks] == [(18.0, 18.4), (6.0, None)]
    assert sheets.owned_sheet({"materials": [{"name": "3/4 in plywood"}]}, {"material": "3/4-inch plywood"})


def test_a_material_named_in_another_script_is_only_itself():
    have = {"materials": [{"name": "Фанера 18 мм"}, {"name": "ДУБ"}]}
    assert sheets.owned_sheet(have, {"material": "фанера, 18 мм"}) == {"name": "Фанера 18 мм"}
    assert sheets.owned_sheet(have, {"material": "Дуб"}) == {"name": "ДУБ"}
    assert sheets.owned_sheet(have, {"material": "МДФ 18 мм"}) is None


def test_a_download_can_be_named_in_any_script():
    from nurb import serve

    assert serve._named("Shop cart cut list.pdf") == 'attachment; filename="Shop cart cut list.pdf"'
    serve._named("本棚 cut list.pdf").encode("latin-1")


def test_a_circle_is_called_one_and_its_middle_is_marked(tmp_path_factory):
    found = build("one", tmp_path_factory, ONE.replace("BODY", 'job.panel("Top", Pos(300, 300, 9) * (Cylinder(300, 18) - Pos(100, 0, 0) * Cylinder(80, 30)))'))
    plan = plan_of(found)
    rows, does = cutlist.points(plan, plan["panels"][0])
    assert does[0] == "Outline: a circle, 300 mm radius. Its middle is at 1."
    assert does[1] == "Cut a round hole at 2: 160 mm wide, right through."
    assert rows[0][1:] == pytest.approx((300, 300))
    assert cutlist.pdf(plan, "Top")
