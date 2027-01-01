"""made(): a piece that is cut, bought or ordered is never laid out, priced or judged as a print,
and the steps call it what it is."""

import importlib
import json
import re

import pytest
import trimesh

from nurb import built_parts, builder, checks, clashes, db, engine_run, instructions, making, next_steps, plate, requirements, share

assembly = importlib.import_module("nurb.assembly")  # `nurb.assembly` is the decorator

FOOT = """from nurb import *

@part
def foot(height=12.0):
    return Pos(0, 0, height / 2) * Box(40, 18, height)
"""

# A ceiling out in the air, which a print cannot have and plywood can.
LEDGE = """from nurb import *

@part
def ledge():
    return Pos(0, 0, 5) * Box(10, 40, 10) + Pos(0, 0, 40) * Box(120, 40, 10) + Pos(0, 0, 22) * Box(10, 40, 30)
"""

PLATE = """from nurb import *

@part
def steel_plate(thickness=4.0):
    plate = Box(80, 60, thickness)
    for x in (-30, 30):
        plate -= Pos(x, 0, 0) * Cylinder(3, 20)
    return made(plate, "ordered", "Steel plate", material="mild steel")
"""

STOOL = """from nurb import *

@assembly
def stool(ply=18.0, material="18 mm plywood", caster=False, extra=False):
    def screw():
        return Pos(0, 0, -1) * Cylinder(4, 2) + Pos(0, 0, -21) * Cylinder(2, 40)

    top = Pos(0, 0, 200 + ply / 2) * Box(400, 250, ply)
    left = Pos(-180, 0, 100) * Box(ply, 250, 200)
    right = Pos(180, 0, 100) * Box(ply, 250, 200)
    rail = Pos(0, 0, 60) * Box(360 - ply, ply, 80)
    screws = []
    def fix(at, *pieces):
        item = at * screw()
        screws.append(made(item, "bought", "#8 × 1-5/8 in wood screw"))
        return [piece - item for piece in pieces]
    for y in (-80, 80):
        top, left = fix(Pos(-180, y, 200 + ply), top, left)
        top, right = fix(Pos(180, y, 200 + ply), top, right)
    for z in (40, 80):
        left, rail = fix(Pos(-180 - ply / 2, 0, z) * Rot(0, -90, 0), left, rail)
        right, rail = fix(Pos(180 + ply / 2, 0, z) * Rot(0, 90, 0), right, rail)
    pieces = [
        made(top, "sheet", "Top", material=material),
        made(left, "sheet", "Side", material=material),
        made(right, "sheet", "Side", material=material),
        made(rail, "sheet", "Rail", material=material),
        *screws,
        *(Pos(x, y, -12) * Rot(0, 0, 90) * use("foot") for x in (-180, 180) for y in (-90, 90)),
    ]
    if caster:
        wheel = Pos(0, 0, 200) * (Pos(0, 0, -2) * Box(60, 60, 4) + Pos(0, 0, -30) * Box(20, 50, 56))
        pieces.append(made(wheel, "bought", "2 in caster"))
    if extra:
        spare = Pos(0, 100, 230) * Box(30, 30, 24)
        spare.label = "Spare block"
        pieces.append(spare)
    return pieces
"""


@pytest.fixture
def root(tmp_path):
    (tmp_path / "parts").mkdir()
    for name, source in {"foot": FOOT, "ledge": LEDGE, "steel_plate": PLATE, "stool": STOOL}.items():
        (tmp_path / "parts" / f"{name}.py").write_text(source, encoding="utf-8")
    forget()
    yield tmp_path
    forget()


def test_what_a_wooden_design_only_shows_is_never_a_step_or_on_a_list(root):
    """Not on top of it, and not under a board that goes on later either."""
    plain = build(root)
    before, needs = steps(plain), engine_run._print_in_process(root, "stool")["beside"]
    source = STOOL.replace("    return pieces\n", """    sleeves = [obstacle(add_color(Pos(x, 0, 230) * Box(4, 100, 24), "#bf5032"), "Record sleeve") for x in range(-50, 50, 10)]
    return pieces + sleeves + [obstacle(Pos(0, 60, 130) * Box(80, 50, 60), "Headphones")]
""")
    (root / "parts" / "stool.py").write_text(source, encoding="utf-8")
    forget()
    found = build(root)
    after = steps(found)
    said = lambda plan: [(s["heading"], s["text"], s["uses"], [(n, name) for _, n, name in s["hardware"]]) for s in plan]  # noqa: E731
    assert not any("sleeve" in repr(row).lower() or "headphones" in repr(row).lower() for row in said(after))
    assert after[0]["needs"] == before[0]["needs"] and len(after) == len(before)
    assert engine_run._print_in_process(root, "stool")["beside"] == needs
    assert found["stats"]["making"] == plain["stats"]["making"]


def forget():
    for kept in (builder._facets, assembly._built, assembly._walked, clashes._pairs, checks._KEPT, engine_run._whole, engine_run._prints, engine_run._plate_shapes, engine_run._copies, built_parts._written):
        kept.clear()


def build(root, name="stool", **values):
    found = engine_run._build_in_process(root, name, overrides=values or None, defer_render=True)
    assert found["error"] is None, found["traceback"]
    return found


def steps(found, title="Stool"):
    return instructions.assembly_plan(found["glb_bytes"], title, lambda name: name.replace("_", " ").capitalize(), found["stats"].get("hardware") or ())


def write(root, name, body, kind="part"):
    (root / "parts" / f"{name}.py").write_text(f"from nurb import *\n\n@{kind}\ndef {name}():\n{body}", encoding="utf-8")


BRACKET = """from nurb import *

@part
def bracket(hole=2.4):
    body = Pos(0, 0, 3) * Box(60, 30, 6) + Pos(0, 0, 14) * Box(12, 12, 16)
    for x in (-22, 22):
        body -= Pos(x, 0, 0) * Cylinder(1.8, 30)
    return body - Pos(0, 0, 16) * Cylinder(hole / 2, 14) if hole else body
"""

CAP = """from nurb import *

@part
def cap(across=30.0):
    return Pos(0, 0, 24) * Box(across, across, 4) - Pos(0, 0, 24) * Cylinder(1.8, 10)
"""

BLOCK = """from nurb import *

@part
def block(across=200.0):
    return Pos(0, 0, -9) * Box(across, 80, 18) - [Pos(x, 0, 0) * Cylinder(1.2, 14) for x in (-22, 22)]
"""

HELD = """from nurb import *

@assembly
def held(hole=2.4, wood=True):
    def screw(x, z, name):
        return made(Pos(x, 0, z) * (Pos(0, 0, 1) * Cylinder(3, 2) + Pos(0, 0, -6) * Cylinder(1.5, 12)), "bought", name)

    shelf = made(Pos(0, 0, -9) * Box(200, 80, 18), "sheet", "Shelf", material="18 mm plywood") if wood else use("block")
    return [use("bracket", hole=hole), use("cap"), shelf, screw(0, 26, "3 × 12 mm self-tapping screw"), *(screw(x, 6, "3 × 12 mm wood screw") for x in (-22, 22))]
"""


@pytest.mark.parametrize("wood, hole, cap, foot", [
    (True, 2.4, "Screwdriver", "Drill, 2 mm bit, screwdriver"),
    (True, 0, "Drill, 2 mm bit, screwdriver", "Drill, 2 mm bit, screwdriver"),  # the design forgot it
    (False, 2.4, "Screwdriver", "Screwdriver"),
])
def test_nobody_drills_a_hole_that_the_printer_made(root, wood, hole, cap, foot):
    """A printed post has its hole, and a bit that goes in too deep comes out at the front. The same bracket on wood still needs one there."""
    for name, source in {"bracket": BRACKET, "cap": CAP, "block": BLOCK, "held": HELD}.items():
        (root / "parts" / f"{name}.py").write_text(source, encoding="utf-8")
    use = {name: step.get("use") for step in steps(build(root, "held", wood=wood, hole=hole), "Bracket") if step["heading"].isdigit() for *_, name in step["hardware"]}
    assert use == {"3 x 12 mm self-tapping screw": cap, "3 x 12 mm wood screw": foot}


# --- the mark ---


@pytest.mark.parametrize("call, said", [
    ('made(Box(9, 9, 9), "printed", "Lid")', "leave out made()"),
    ('made(Box(9, 9, 9), "glued", "Lid")', '"sheet", "cnc", "laser", "cutter", "leather", "bought" or "ordered"'),
    ('made(Box(9, 9, 9), "sheet", "Lid")', "needs its material"),
    ('made(Box(9, 9, 9), "bought", "Lid", material="steel")', "has no material"),
    ('made(Box(9, 9, 9), "bought", " ")', "needs the name"),
    ('made(use("foot"), "bought", "Foot")', "in that part's own file"),
    ('made(obstacle(Box(9, 9, 9), "a wall"), "bought", "Wall")', "only one of the two"),
    ('obstacle(made(Box(9, 9, 9), "bought", "Wall"), "a wall")', "only one of the two"),
])
def test_a_wrong_mark_is_refused_with_the_fix(root, call, said):
    write(root, "wrong", f"    return [use('foot'), {call}]\n", "assembly")
    found = engine_run._build_in_process(root, "wrong")
    assert said in found["error"]


@pytest.mark.parametrize("after", [
    "Pos(5, 0, 0) * panel", "Rot(0, 90, 0) * panel", "add_color(panel, '#aa7744')", "hinge(panel, Axis.X, through=(0, 90))",
])
def test_the_mark_stays_on_through_what_an_agent_does_next(root, after):
    write(root, "wrong", f'    panel = made(Box(90, 60, 12), "sheet", "Panel", material="plywood")\n    return [use("foot"), Pos(0, 0, 90) * Box(1, 1, 1), {after}]\n', "assembly")
    stats = build(root, "wrong")["stats"]
    [row] = [r for r in stats["making"]["rows"] if r["how"] == "sheet"]
    # Its size is something to cut to, which only the checked plan says.
    assert row["name"] == "Panel" and "size" not in row and round(stats["_cut"][0]["thick"], 3) == 12


@pytest.mark.parametrize("after", ["panel - Cylinder(3, 50)", "chamfer(panel.edges(), 1)", "offset(panel, 3) - panel"])
def test_a_piece_changed_after_its_mark_is_refused_and_never_guessed_at(root, after):
    """The kernel keeps the name through a cut, and a cap shaped round a panel has it as well."""
    panel = '    panel = made(Box(90, 60, 12), "sheet", "Panel", material="plywood")\n'
    for kind, given in (("part", after), ("assembly", f"[use('foot'), {after}]")):
        write(root, "wrong", f"{panel}    return {given}\n", kind)
        assert "Call made() last" in engine_run._build_in_process(root, "wrong")["error"]
    # With a name of its own, the cap is a print, and is judged as one.
    write(root, "cap", f"{panel}    cap = offset(panel, 3) - panel - Pos(0, 0, -10) * Box(200, 200, 20)\n    cap.label = 'Cap'\n    return cap\n")
    found = build(root, "cap")
    assert "making" not in found["stats"] and "overhang" in {f["rule"] for f in found["findings"]}
    assert len(engine_run._print_in_process(root, "cap")["pieces"]) == 1


def test_a_print_cut_after_use_prints_with_its_hole(root):
    write(root, "cut", """    screw = Cylinder(2, 60)
    return [use("foot") - screw, made(screw, "bought", "M4 screw"), Pos(0, 0, 40) * use("ledge")]
""", "assembly")
    found = build(root, "cut")
    assert found["stats"]["making"]["printed"] == 2 == len(engine_run._print_in_process(root, "cut")["pieces"])
    assert [(r["how"], r["name"]) for r in found["stats"]["making"]["rows"]] == [("bought", "M4 screw")]
    assert not {"how_made", "not_printed"} & {f["rule"] for f in found["findings"]}


def test_a_mesh_can_be_ordered(root):
    trimesh.creation.icosphere(radius=20).export(root / "ball.stl")
    write(root, "ball", '    return made(load_mesh("ball.stl", units="mm"), "ordered", "Ball", material="steel")\n')
    assert build(root, "ball")["stats"]["making"]["rows"][0]["size"] == [40, 40, 40]


def test_a_requirement_about_a_print_rule_is_not_met_by_plywood(root):
    write(root, "shelf", f'    return made({LEDGE.split("return ")[1].strip()}, "sheet", "Shelf", material="plywood")\n')
    assert "overhang" not in requirements.measure(builder.build(root / "parts" / "shelf.py")[0])["rules"]


def test_a_panel_and_a_print_with_one_name_are_told_apart(root):
    write(root, "pair", '    return [use("foot"), Pos(0, 0, 60) * made(Box(90, 60, 12), "sheet", "Foot", material="plywood")]\n', "assembly")
    assert [p["name"] for p in steps(build(root, "pair"))[0]["needs"]["pieces"]] == ["Foot", "Foot (printed)"]


@pytest.mark.parametrize("source, calls", [
    ('from nurb import *\ndef a():\n    return made(b, "bought", "c")', True), ('"""A hook made (mostly) for rails."""', False), ("# made (by hand)", False),
    ("def made(x):\n    return x\nmade(1)", False), ("from system import made\nmade(1)", False), ("made = 3", False), (None, False),
])
def test_only_a_real_call_makes_a_part_mixed(source, calls):
    assert making.says_so(source) is calls


def test_a_mark_never_reaches_the_solid_it_was_made_from(root):
    """That solid can go on to be a print, whose overhang and wall checks have to run."""
    write(root, "blank", '    blank = Box(60, 40, 12)\n    made(blank, "sheet", "Blank", material="plywood")\n    return blank\n')
    assert "making" not in build(root, "blank")["stats"]
    assert len(engine_run._print_in_process(root, "blank")["pieces"]) == 1


# --- printing ---


def test_only_prints_are_laid_out_and_exported(root):
    bed = engine_run._print_in_process(root, "stool")
    assert [p["name"] for p in bed["pieces"]] == ["foot"] * 4
    assert bed["beside"] == [{"name": "#8 × 1-5/8 in wood screw", "count": 8}]
    file = engine_run._export_in_process(root, "stool", "3mf")
    assert file["piece_count"] == 4
    whole = engine_run._export_in_process(root, "stool", "step")["bytes"]
    assert whole.count(b"MANIFOLD_SOLID_BREP") == 13  # the whole design, four panels, eight screws and a foot placed four times


def test_a_marked_part_among_prints_never_takes_a_print_s_place(root):
    """The names and the shapes come from two lists, which have to leave out the same ones."""
    write(root, "mix", '    return [Pos(0, 0, 90) * use("steel_plate"), use("foot"), Pos(0, 0, 40) * use("steel_plate"), Pos(90, 0, 0) * use("ledge")]\n', "assembly")
    bed = engine_run._print_in_process(root, "mix")
    assert [(p["name"], p["size"]) for p in bed["pieces"]] == [("foot", [40, 18, 12]), ("ledge", [120, 40, 45])]
    names = [s.label for s in builder.print_set(builder.build(root / "parts" / "mix.py")[0])]
    assert names == ["foot", "ledge"]


def test_an_ordered_part_has_no_print_file_and_says_why(root):
    assert build(root, "steel_plate")["stats"]["making"] == {
        "printed": 0, "rows": [{"how": "ordered", "material": "mild steel", "size": [80, 60], "thick": 4, "name": "Steel plate", "count": 1}],
    }
    bed = engine_run._print_in_process(root, "steel_plate")
    assert (bed["pieces"], bed["plates"]) == ([], [])
    for fmt in ("3mf", "stl"):
        with pytest.raises(ValueError, match="Steel plate is ordered, not printed"):
            engine_run._export_in_process(root, "steel_plate", fmt)
    with pytest.raises(ValueError, match="not printed"):
        engine_run._copies_in_process(root, "steel_plate")
    assert engine_run._export_in_process(root, "steel_plate", "step")["bytes"]


def test_print_checks_judge_prints_and_nothing_else(root):
    rules = {f["rule"] for f in build(root, "ledge")["findings"]}
    assert "overhang" in rules
    body = LEDGE.split("return ")[1].strip()
    write(root, "shelf", f'    return made({body}, "sheet", "Shelf", material="plywood")\n')
    assert not {f["rule"] for f in build(root, "shelf")["findings"]} & set(checks.RULES)
    # Side by side, the print still answers for itself.
    write(root, "both", '    return [use("ledge"), Pos(0, 0, 200) * use("shelf")]\n', "assembly")
    found = build(root, "both")["findings"]
    assert all(f["message"].startswith("ledge: ") for f in found if f["rule"] in checks.PRINTS) and "overhang" in {f["rule"] for f in found}


def test_a_drawn_piece_nobody_makes_is_a_finding(root):
    assert not [f for f in build(root)["findings"] if f["rule"] == "how_made"]
    [found] = [f for f in build(root, extra=True)["findings"] if f["rule"] == "how_made"]
    assert "Spare block" in found["message"]


# --- what the page is told ---


def test_a_piece_s_size_is_its_own_whichever_way_it_stands(root):
    write(root, "tilted", '''    clipped = extrude(Plane.XY * Polygon((0, 0), (300, 0), (300, 100), (120, 200), (0, 200), align=None), amount=12)
    return [use("foot"), Rot(0, 30, 45) * Pos(9, 9, 9) * made(clipped, "sheet", "End", material="plywood"),
            Pos(0, 0, 500) * made(Sphere(20), "ordered", "Ball", material="steel")]
''', "assembly")
    stats = build(root, "tilted")["stats"]
    ball = stats["making"]["rows"][1]
    [end] = stats["_cut"]
    assert (end["size"], end["thick"]) == (pytest.approx([300, 200]), pytest.approx(12))
    assert "thick" not in ball and ball["size"] == [40, 40, 40]


def test_two_pieces_are_one_row_only_when_they_are_the_same(root):
    write(root, "pair", '''    ply = dict(material="plywood")
    return [use("foot"), made(Pos(0, 0, 50) * Box(90, 60, 12), "sheet", "Shelf", **ply), made(Pos(0, 0, 90) * Rot(0, 0, 90) * Box(90, 60, 12), "sheet", "Shelf", **ply),
            made(Pos(0, 0, 130) * Box(80, 60, 12), "sheet", "Shelf", **ply)]
''', "assembly")
    found = build(root, "pair")
    assert [(r["name"], r["count"]) for r in found["stats"]["making"]["rows"]] == [("Shelf A", 2), ("Shelf B", 1)]
    assert [(r["name"], r["count"]) for r in steps(found)[0]["needs"]["pieces"][:2]] == [("Shelf A", 2), ("Shelf B", 1)]


@pytest.mark.parametrize("changed, now", [
    ({"ply": 15.0}, ("18 mm plywood", 15)), ({"material": "birch"}, ("birch", 18)),
])
def test_a_new_material_or_thickness_is_never_the_old_answer(root, tmp_path_factory, monkeypatch, changed, now):
    monkeypatch.setattr(built_parts, "folder", tmp_path_factory.mktemp("scratch") / ".built")
    build(root)
    engine_run._print_in_process(root, "stool")
    built_parts.keep(assembly._built)
    warm = build(root, **changed)
    row = warm["stats"]["_cut"][0]
    assert (row["material"], round(row["thick"], 3)) == now
    forget()
    cold = build(root, **changed)
    assert cold["glb_bytes"] == warm["glb_bytes"] and cold["stats"]["making"] == warm["stats"]["making"]


def test_a_part_that_becomes_plywood_leaves_the_bed(root, tmp_path_factory, monkeypatch):
    """Its solid is the same. Only what was said about it changed."""
    monkeypatch.setattr(built_parts, "folder", tmp_path_factory.mktemp("scratch") / ".built")
    write(root, "pair", '    return [use("foot"), Pos(90, 0, 0) * use("ledge")]\n', "assembly")
    build(root, "pair")
    assert len(engine_run._print_in_process(root, "pair")["pieces"]) == 2
    built_parts.keep(assembly._built)
    for how, material in (("sheet", "plywood"), ("ordered", "plywood"), ("ordered", "steel")):
        (root / "parts" / "foot.py").write_text(FOOT.replace("return ", "return made(").rstrip() + f', "{how}", "Foot", material="{material}")\n')
        [row] = build(root, "pair")["stats"]["making"]["rows"]
        assert (row["how"], row["material"]) == (how, material)
        assert [p["name"] for p in engine_run._print_in_process(root, "pair")["pieces"]] == ["ledge"]
        built_parts.keep(assembly._built)
        forget()  # and read back from the disk, the mark comes too
        assert build(root, "pair")["stats"]["making"]["rows"] == [row]
    (root / "parts" / "foot.py").write_text(FOOT)
    assert "making" not in build(root, "pair")["stats"]


# --- the steps ---


@pytest.mark.parametrize("values", [{}, {"caster": True}])
def test_every_screw_waits_for_both_its_pieces_and_the_steps_add_up(root, values):
    found = build(root, **values)
    plan = steps(found)
    first, numbered = plan[0], [s for s in plan if s["heading"].isdigit()]
    assert first["text"] == "Get these ready."
    assert [g["title"] for g in first["groups"]] == ["Cut 4 panels", "Print 4 parts", "Buy these"]
    assert first["groups"][0]["text"] == "From 18 mm plywood."
    # None of the words that were wrong before anything could say how it is made.
    assert not re.search(r"Print these first|Piece [A-Z]\b", " ".join(s["text"] for s in plan))

    there, used = [], {}
    for step in numbered:
        for name in step["uses"]:
            there.append(name)
        for _, count, name in step["hardware"]:
            used[name] = used.get(name, 0) + count
    needs = first["needs"]
    assert used == {instructions.plain(t["name"]): t["count"] for t in needs["things"]}
    assert set(there) == {row["name"] for row in needs["pieces"] + needs["things"]}
    # The first step has one piece of wood, so there is nothing to screw together yet.
    assert not any("screw" in name for _, _, name in numbered[0]["hardware"])
    assert sum("screw" in s["text"] for s in numbered) == 2, [s["text"] for s in numbered]
    if values:
        [on] = [s for s in numbered if any("caster" in name for *_, name in s["hardware"])]
        assert "Top" in on["uses"]


@pytest.mark.parametrize("material, thick, said", [
    ("18 mm plywood", 18.0, "18 mm plywood"), ("3/4 in plywood", 17.9, "3/4 in plywood, 17.9 mm thick"),
    ("Birch plywood", 8.0, "birch plywood, 8 mm thick"), ("18 mm plywood", 8.0, "18 mm plywood, 8 mm thick"), ("MDF", None, "MDF"),
])
def test_a_thickness_the_material_says_is_said_once(material, thick, said):
    assert instructions._stock({"material": material, **({"thick": thick} if thick else {})}) == said


def test_a_nut_comes_off_the_end_of_its_bolt(root):
    write(root, "bolted", '''    a, b = Pos(0, 0, 6) * Box(90, 60, 12), Pos(0, 0, 18) * Box(90, 60, 12)
    bolt = Pos(20, 0, 26) * Cylinder(6, 4) + Pos(20, 0, 9) * Cylinder(3, 30)
    nut = Pos(20, 0, -3) * (Cylinder(6, 5) - Cylinder(3, 5))
    ply = dict(material="plywood")
    return [use("foot").moved(Location((0, 0, 100))), made(a - bolt, "sheet", "Under", **ply), made(b - bolt, "sheet", "Over", **ply), made(bolt, "bought", "M6 bolt"), made(nut, "bought", "M6 nut")]
''', "assembly")
    glb = build(root, "bolted")["glb_bytes"]
    leaves, _ = instructions._leaves(glb)
    instructions._called(leaves.values(), str, "Bolted")
    items = {item["name"]: item for item in instructions._in_reach(leaves).values()}
    assert items["M6 bolt"]["way"].round(3).tolist() == [0, 0, -1] and items["M6 nut"]["way"].round(3).tolist() == [0, 0, 1]
    assert all(len(item["through"]) == 2 for item in items.values())


@pytest.mark.parametrize("name, one", [
    ("3 V submersible pump", "submersible pump"), ("12 V fan", "fan"), ("12V fan", "fan"), ("608 bearing", "bearing"), ("608 ball bearing", "ball bearing"),
    ("3 x AAA battery box", "battery box"), ("3 AAA battery box", "battery box"), ("Battery box for 3 AAA, with a plug", "Battery box"),
    ("2020 extrusion", "extrusion"), ("20 tooth pulley", "pulley"), ("8 pin connector", "connector"), ("4 AAA batteries", "set of 4 AAA batteries"),
    ("#8 × 2 in wood screw", "wood screw"), ("#10 × 2½ in flat head wood screw", "flat head wood screw"), ("#8 × 1-1/4 in wood screw", "wood screw"), ("M3 × 12 mm screw", "screw"), ("1/4 × 3 in lag screw", "lag screw"), ("3 in swivel caster", "swivel caster"),
])
def test_a_number_in_a_name_is_never_read_as_a_count(name, one):
    said = instructions._many([{"kind": "bought", "name": name}])
    assert said == f"1 {one}"
    assert instructions._many([{"kind": "bought", "name": name}] * 2).startswith("2 ")


@pytest.mark.parametrize("name, fastens", [
    ("#8 wood screw", True), ("Screw, M3 x 8", True), ("M3 screw with washer", True), ("Zip tie", True), ("Lag screw into the stud", True),
    ("Screw terminal board", False), ("Board with screw holes", False), ("Nut driver", False), ("Clip-on lamp", False), ("Picture frame", False),
])
def test_only_what_holds_things_together_is_a_fastener(name, fastens):
    assert bool(instructions.FASTENS.search(name.lower())) == fastens


@pytest.mark.parametrize("name", ["Acme Picture Frame", "Acme Display Board"])
def test_a_bought_thing_shut_in_a_box_is_put_in_and_never_fastens_it(root, name):
    write(root, "tub", "    return Pos(0, 0, 15) * Box(80, 60, 30) - Pos(0, 0, 17) * Box(76, 56, 30)\n")
    write(root, "cover", "    return Pos(0, 0, 31) * Box(80, 60, 2) + Pos(0, 0, 21) * Box(20, 20, 19)\n")
    write(root, "shut", f'''    screws = [made(Pos(x, 27, 0) * (Pos(0, 0, 33) * Cylinder(3, 2) + Pos(0, 0, 26) * Cylinder(1.4, 12)), "bought", "M3 × 12 mm screw") for x in (-38, 38)]
    return [use("tub"), use("cover"), made(Pos(0, 0, 6.6) * Box(70, 50, 9), "bought", "{name}"), *screws]
''', "assembly")
    plan = steps(build(root, "shut"), "Shut")
    said = [s["text"] for s in plan if s["heading"].isdigit()]
    assert said == ["Start with the tub.", f"Put the {name} in the tub.", f"Screw the cover to the tub with 2 screws. That holds the {name} in place."]
    assert {row["name"]: row["count"] for row in plan[0]["needs"]["things"]} == {name: 1, "M3 × 12 mm screw": 2}


def test_the_pdf_has_every_piece_with_its_size(root):
    plan = steps(build(root))
    paper = [s for s in plan if s.get("paper")]
    assert [s["heading"] for s in paper] == ["Cut", "Print", "Buy"]
    assert "2 x Side, 250 x 200 mm" in [label for *_, label in paper[0]["pictures"]]
    assert len(list(instructions.drawn(plan[:4], "Stool"))) == 4


def test_something_all_printed_says_what_it_always_did(root):
    write(root, "pair", '    return [use("foot"), Pos(0, 0, 60) * use("ledge")]\n', "assembly")
    found = build(root, "pair")
    first = steps(found)[0]
    assert "making" not in found["stats"] and "groups" not in first
    assert first["text"] == "Print these first."
    assert first["needs"] == {"pieces": [{"name": "Foot", "count": 1}, {"name": "Ledge", "count": 1}], "things": []}


# --- the library ---


@pytest.fixture
def library(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    project = db.create_project(conn, "Shop")
    for name, source in {"foot": FOOT, "steel_plate": PLATE, "stool": STOOL}.items():
        db.create_part(conn, project, name, source)
    yield conn, project
    conn.close()


def part_of(conn, project, name):
    return next(r for r in db.parts_of(conn, project) if r["name"] == name)


def test_a_steel_plate_is_not_on_the_print_plate(library):
    conn, project = library
    assert [r["name"] for r in plate.items(conn, project)[1]] == ["steel_plate", "stool"]
    engine_run.run_build(conn, part_of(conn, project, "steel_plate")["id"])
    assert [r["name"] for r in plate.items(conn, project)[1]] == ["stool"]


def test_a_shared_mixed_part_tells_an_older_nurb_to_update(library, monkeypatch):
    conn, project = library
    row = part_of(conn, project, "stool")
    run_id, _ = engine_run.run_build(conn, row["id"])
    run = conn.execute("SELECT * FROM build_runs WHERE id = ?", (run_id,)).fetchone()
    shared = json.loads(json.dumps(share.bundle(conn, row, run, {})))
    assert shared["format"] == 2 and shared["making"]["printed"] == 4
    opened, name = share.land(conn, shared)
    assert engine_run.run_build(conn, part_of(conn, opened, name)["id"])[1]["error"] is None
    # 1.43 opens format 1 alone, and this is what it says to any other.
    monkeypatch.setattr(share, "MIXED", 1)
    with pytest.raises(share.ShareError, match="Update nurb"):
        share.land(conn, shared)

    foot = part_of(conn, project, "foot")
    run_id, _ = engine_run.run_build(conn, foot["id"])
    run = conn.execute("SELECT * FROM build_runs WHERE id = ?", (run_id,)).fetchone()
    alone = share.bundle(conn, foot, run, {})
    assert alone["format"] == 1 and "making" not in alone


def test_the_next_step_is_make_only_when_something_is_not_printed():
    part = {"source": "x", "archived": 0, "title": None, "name": "stool"}
    built = {"finished_at": "now", "status": "ok", "findings": [], "stale": False}
    first = lambda making: next_steps.offered(part, 1, built, [], making=making)[0]  # noqa: E731
    assert first(None) == {"id": "print_file", "label": "Print this part"}
    assert first({"printed": 4, "rows": []}) == {"id": "print_file", "label": "Make this"}
    # No print file, so not the step a phone turns into one.
    assert first({"printed": 0, "rows": []}) == {"id": "make", "label": "Make this"}


def test_an_assembly_says_how_many_prints_it_places(library):
    """The overview counts them, and an assembly of prints alone has no `making` to say it."""
    conn, _ = library
    project = db.create_project(conn, "Pair")
    db.create_part(conn, project, "foot", FOOT)
    pair = db.create_part(conn, project, "pair", 'from nurb import *\n\n@assembly\ndef pair():\n    return [Pos(0, 0, 0) * use("foot"), Pos(60, 0, 0) * use("foot"), Pos(120, 0, 0) * use("foot")]\n')
    run, _ = engine_run.run_build(conn, pair)
    stats = json.loads(conn.execute("SELECT stats FROM build_runs WHERE id = ?", (run,)).fetchone()["stats"])
    assert stats["prints"] == 3 and "making" not in stats


UNSAID = {
    "a plywood shelf": ('@part\ndef thing(length=600.0, plywood=18.0):\n    return Box(length, 200, plywood)\n', "Thing"),
    "a short one, as thick as its plywood": ('@part\ndef thing(ply=18.0):\n    return Box(200, 150, ply)\n', "Thing"),
    "a stool": ('@assembly\ndef thing(ply=18.0):\n    top = Pos(0, 0, 100) * Box(200, 200, ply)\n    top.label = "Top"\n    screw = Pos(0, 0, 140) * Cylinder(2, 40)\n    screw.label = "wood screw"\n    return [top, screw]\n', "Top, Wood screw"),
    "a thick one that only says it in words": ('@part\ndef thing():\n    """A small shelf made of 3/4 in plywood."""\n    return Box(200, 150, 18)\n', "Thing"),
    "one inline board": ('@assembly\ndef thing(plywood=18.0):\n    board = Box(200, 150, plywood)\n    board.label = "Seat"\n    return board\n', "Seat"),
    "a drilling guide": ('@part\ndef thing(plywood=18.0):\n    """A drilling guide for plywood, 3/4 in thick."""\n    return Box(150, 60, 12)\n', None),
    "a clip for plywood": ('@part\ndef thing(plywood=18.0):\n    """With wood screws under a plywood desk."""\n    return Box(30, plywood + 6, 20) - Pos(5, 0, 0) * Box(30, plywood, 20)\n', None),
    "a spacer": ('@part\ndef thing(plywood=18.0):\n    return Box(60, 30, plywood)\n', None),
    "an ornament": ('@part\ndef thing():\n    """A maple leaf with wood grain, for the pine tree."""\n    return Box(180, 70, 3)\n', None),
    "a key": ('@assembly\ndef thing():\n    key = Box(30, 5, 5)\n    key.label = "key"\n    return [key, Pos(0, 0, 50) * Box(20, 20, 20)]\n', None),
}


@pytest.mark.parametrize("what", UNSAID)
def test_wood_and_screws_without_made_are_named_and_prints_hear_nothing(tmp_path, what):
    source, named = UNSAID[what]
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "thing.py").write_text("from nurb import *\n\n" + source)
    found = [f["message"] for f in engine_run._build_in_process(tmp_path, "thing", defer_render=True)["findings"] if f["rule"] == "how_made"]
    assert found == ([f"nurb doesn't know how these are made yet: {named}"] if named else [])


def test_a_loose_screw_is_one_thing_to_do_for_an_agent_and_still_told_above_the_plate(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "base.py").write_text("from nurb import *\n\n@part\ndef base():\n    return Box(40, 40, 10) - Cylinder(2.2, 20)\n")
    (tmp_path / "parts" / "rig.py").write_text(
        'from nurb import *\n\n@assembly\ndef rig():\n    bolt = Cylinder(2, 20)\n    bolt.label = "M4 x 20 bolt"\n    phone = Pos(60, 0, 0) * Box(30, 30, 8)\n    phone.label = "Phone"\n    return [use("base"), bolt, phone]\n')
    found = engine_run._build_in_process(tmp_path, "rig", defer_render=True)
    said = [(f["message"].split(".")[0], f.get("for_person", False)) for f in found["findings"] if f["rule"] == "not_printed"]
    assert said == [("Only shown, not printed: M4 x 20 bolt", True), ("Only shown, not printed: Phone", False)]
    told = "\n".join(found["inspect"])
    assert told.count("drawn in the assembly itself") == 1 and "M4 x 20 bolt: this is on no list" in told and "Phone: drawn in the assembly itself" in told
