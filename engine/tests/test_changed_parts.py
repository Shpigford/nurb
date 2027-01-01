"""What an assembly shows and what goes on the plate (issue #1530): a part it changed after use(), and one cut for the bed."""

import json

import pytest

from nurb import builder, engine_run, instructions

BLOCK = "@part\ndef block(size=20.0):\n    return Box(size, size, size, align=(Align.CENTER, Align.CENTER, Align.MIN))\n"
BIG = "@part\ndef big(length=300.0):\n    return split_for_bed(Box(length, 60, 10, align=(Align.CENTER, Align.CENTER, Align.MIN)))\n"


def project(tmp_path, body, **parts):
    folder = tmp_path / "parts"
    folder.mkdir(parents=True)
    (tmp_path / "printer.toml").write_text("bed = [180, 180, 180]\n")
    for name, source in {"block": BLOCK, "big": BIG, **parts, "rig": "@assembly\ndef rig():\n" + "".join(f"    {line}\n" for line in body.splitlines())}.items():
        (folder / f"{name}.py").write_text("from nurb import *\n\n" + source)
    return tmp_path


def built(root, name="rig"):
    result = engine_run._build_in_process(root, name, defer_render=True)
    assert result["error"] is None, result["traceback"]
    return result


def printed(root, name="rig"):
    """[(called, size)] as the 3MF gets them."""
    _, shape, ctx = engine_run._solid(root, name, None, None, None, None)
    return [(s.label, tuple(round(v, 1) for v in s.bounding_box().size)) for s in builder.print_set(shape, ctx.bed)]


def rules(result):
    return [f["rule"] for f in result["findings"]]


CHANGES = {
    "solids": ("use('block', size=10.0).solids()[0]", (10, 10, 10)),
    "joined": ("use('block', size=10.0) + Pos(0, 0, 10) * Box(4, 4, 4)", (10, 10, 12)),
    "cut": ("use('block', size=10.0) - Pos(0, 0, 10) * Box(4, 40, 4)", (10, 10, 10)),
    "cut through every face": ("use('block', size=10.0) & Box(8, 8, 8)", (8, 8, 4)),
    "rounded": ("fillet(use('block', size=10.0).edges(), 1)", (10, 10, 10)),
    "copied": ("Compound(children=[use('block', size=10.0)])", (10, 10, 10)),
}


@pytest.mark.parametrize("change", CHANGES)
def test_a_changed_part_prints_in_its_changed_shape_on_its_own_side(tmp_path, change):
    """It stands on its side in the assembly, and still prints the way up it was drawn."""
    expression, size = CHANGES[change]
    root = project(tmp_path, f"changed = {expression}\nreturn use('block'), Pos(40, 5, 3) * Rot(90, 0, 30) * changed")
    result = built(root)
    assert result["stats"]["prints"] == 2 and rules(result) == []
    assert printed(root) == [("block", (20, 20, 20)), ("block", pytest.approx(size, abs=0.05))]


def test_a_part_changed_where_it_stands_goes_back_to_how_it_was_drawn(tmp_path):
    root = project(tmp_path, "return Pos(0, 0, 30) * Rot(0, 90, 0) * use('block', size=10.0) - Pos(5, 0, 30) * Box(30, 4, 4)")
    assert built(root)["stats"]["prints"] == 1
    assert printed(root) == [("block", (10, 10, 10))]


def test_one_part_taken_apart_prints_as_each_piece(tmp_path):
    keys = "@part\ndef keys():\n    return Compound(children=[Pos(12 * i, 0, 0) * Box(8, 4 + i, 3) for i in range(3)])\n"
    root = project(tmp_path, "return [Pos(0, 0, 9 * i) * key for i, key in enumerate(use('keys').solids())]", keys=keys)
    assert built(root)["stats"]["prints"] == 3
    assert [size for _, size in printed(root)] == [(8, 4, 3), (8, 5, 3), (8, 6, 3)]


def test_bodies_that_print_together_and_are_posed_one_by_one_are_one_print(tmp_path):
    box = "@part\ndef box():\n    return print_in_place(Box(20, 20, 5), Pos(30, 0, 0) * Box(20, 20, 5), Pos(60, 0, 0) * Box(20, 20, 5))\n"
    root = project(tmp_path, "a, b, c = use('box').solids()\nreturn a, Rot(0, 90, 0) * b, Pos(0, 0, 40) * c", box=box)
    result = built(root)
    assert result["stats"]["prints"] == 1 and "only_drawn" not in result["stats"]
    assert printed(root) == [("box", (80, 20, 5))]


NOT_PRINTS = {
    "a stand-in": "Pos(60, 0, 0) * Box(9, 9, 9)",
    "what fills a part": "Box(40, 40, 60) - use('block')",
    "a pad drawn off a face": "extrude(use('block').faces().sort_by(Axis.Z)[-1], 2)",
    "a pad drawn into a part": "extrude(use('block').faces().sort_by(Axis.Z)[-1], -2)",
    "a wall that is there": "obstacle(use('block') - Box(4, 4, 90), 'the wall')",
    "something bought": "made(use('block') - Box(4, 4, 90), 'bought', 'Caster')",
}


def test_a_bolt_drawn_with_the_same_thread_as_a_part_is_not_that_part(tmp_path):
    knob = "@part\ndef knob():\n    return Cylinder(15, 8) + thread(12, 20)[0]\n"
    root = project(tmp_path, "return use('knob'), Pos(60, 0, 0) * thread(12, 20)[0], Pos(90, 0, 0) * (Cylinder(12, 10) - thread(12, 20)[1])", knob=knob)
    assert built(root)["stats"]["prints"] == 1


@pytest.mark.parametrize("what", NOT_PRINTS)
def test_what_nobody_prints_is_not_printed(tmp_path, what):
    """The opposite mistake, #527. Nobody is warned about what the design says: it is there already, or bought."""
    result = built(project(tmp_path, f"return Pos(0, 90, 0) * use('block'), {NOT_PRINTS[what]}"))
    assert result["stats"]["prints"] == 1
    said = "obstacle(" in NOT_PRINTS[what] or "made(" in NOT_PRINTS[what]
    assert [r for r in rules(result) if r in ("not_printed", "how_made")] == ([] if said else ["not_printed"])


LOST = {
    "mirrored": ("mirror(use('block'), Plane.YZ)", "Block"),
    "scaled": ("scale(use('block'), 2)", "Block"),
    "two parts in one": ("use('block') + Pos(0, 0, 15) * use('peg')", "Block and Peg"),
    "in a desk": ("Box(400, 400, 20) + use('block')", "Block"),
}


@pytest.mark.parametrize("how", LOST)
def test_a_part_that_can_not_be_followed_is_named(tmp_path, how):
    expression, name = LOST[how]
    result = built(project(tmp_path, f"return Pos(0, 300, 0) * use('block'), {expression}", peg="@part\ndef peg():\n    return Cylinder(4, 30)\n"))
    (found,) = [f for f in result["findings"] if f["rule"] == "not_printed"]
    assert result["stats"]["prints"] == 1
    assert found["message"] == f"{name} won't print, because the assembly changed it too much. Ask to make it a part of its own" and "obstacle()" in "\n".join(result["inspect"])


RAILS = "@assembly\ndef rails(wide=20.0):\n    return print_in_place(Box(wide, 20, 5), Pos(30, 0, 0) * Box(20, 20, 5))\n"
CUBE = "@assembly\ndef cube():\n    return [Box(20, 20, 20)]\n"
INLINE = {  # issue #1610: what it returns, and what goes on the plate
    "one solid": ("Box(20, 20, 20)", ["rig"]),
    "one solid in another": ("use('block'), Pos(0, 60, 0) * use('cube')", ["block", "cube"]),
    "in place": ("print_in_place(Box(20, 20, 5), Pos(30, 0, 0) * Box(20, 20, 5))", ["rig"]),
    "in place in another": ("use('block'), Pos(0, 60, 0) * use('rails')", ["block", "rails"]),
    "in place from use()": ("use('block'), Pos(0, 60, 0) * use('used')", ["block", "used"]),
    "nested twice, and placed several times": ("use('pair'), Pos(0, 200, 0) * use('pair'), Pos(0, 400, 0) * use('rails', wide=22.0), Pos(0, 500, 0) * use('cube')", ["cube"] + ["rails"] * 5),
    "beside something bought": ("use('rails'), use('cube'), made(Pos(0, 0, 60) * Box(9, 9, 9), 'bought', 'Caster')", ["cube", "rails"]),
    "with its stand-in": ("Box(20, 20, 20), obstacle(Pos(0, 0, 30) * Box(9, 9, 9), 'Your phone')", ["rig"]),
    "only a stand-in": ("[obstacle(Box(9, 9, 9), 'Your phone')]", []),
    "only bought": ("[made(Box(9, 9, 9), 'bought', 'Caster')]", []),
    "only wood": ("[made(Box(300, 90, 18), 'sheet', 'Shelf', material='18 mm plywood')]", []),
}


@pytest.mark.parametrize("what", INLINE)
def test_what_an_assembly_draws_itself_prints_the_same_alone_and_in_another(tmp_path, what):
    body, plate = INLINE[what]
    result = built(project(tmp_path, f"return {body}", rails=RAILS, cube=CUBE, pair="@assembly\ndef pair():\n    return use('rails'), Pos(0, 60, 0) * use('rails')\n",
                           used="@assembly\ndef used():\n    return print_in_place(use('block'), Pos(30, 0, 0) * use('block'))\n"))
    stats = result["stats"]
    assert sorted(name for name, _ in printed(tmp_path)) == plate and "only_drawn" not in stats
    assert stats["prints"] == stats.get("making", stats).get("printed", stats["prints"]) == len(plate)
    assert sorted(p["name"] for p in engine_run._print_in_process(tmp_path, "rig")["pieces"]) == plate
    assert not {"not_printed", "how_made"} & set(rules(result))


def test_what_is_only_drawn_is_named_by_the_assembly_it_is_from(tmp_path):
    desk = "@assembly\ndef desk():\n    lamp = Pos(60, 0, 0) * Box(9, 9, 9)\n    lamp.label = 'lamp'\n    return Box(20, 20, 5), Pos(30, 0, 0) * Box(9, 9, 9), lamp\n"
    root = project(tmp_path, "key = Box(30, 5, 5)\nkey.label = 'long_key'\nreturn use('block'), Pos(60, 0, 0) * key, Pos(0, 90, 0) * use('desk')", desk=desk)
    result = built(root)
    (found,) = result["findings"]
    assert result["stats"]["prints"] == 1 and result["stats"]["only_drawn"] == ["Long key", "2 pieces of Desk", "Lamp in Desk"]
    assert found["rule"] == "not_printed" and found["message"].startswith("Only shown, not printed: Long key, 2 pieces of Desk, Lamp in Desk.")
    assert {"name": "Long key", "count": 1} in engine_run._print_in_process(root, "rig")["beside"]


def test_the_steps_print_what_the_plate_has_and_call_it_the_same(tmp_path):
    root = project(tmp_path, "return use('rails'), Pos(0, 60, 0) * use('rails'), Pos(0, 120, 0) * use('cube'), Pos(0, 200, 0) * Box(9, 9, 9)", rails=RAILS, cube=CUBE)
    shape = engine_run._solid(root, "rig", None, None, None, None)[1]
    pieces = instructions.assembly_plan(builder.to_glb(shape), "Rig", str.capitalize)[0]["needs"]["pieces"]
    assert [name for name, _ in printed(root)] == ["rails", "rails", "cube"]
    assert [(p["name"], p["count"]) for p in pieces] == [("Rails", 2), ("Cube", 1)]
    makes = [p["make"] for p in engine_run._print_in_process(root, "rig")["pieces"]]
    assert makes[0] == makes[1] < makes[2]  # the letters both pages give go by this


def test_a_part_cut_for_the_bed_prints_as_its_pieces_in_an_assembly_too(tmp_path):
    root = project(tmp_path, "return use('big'), Pos(0, 100, 0) * use('block')")
    result = built(root)
    assert result["stats"]["prints"] == 3 and rules(result) == []
    assert result["stats"]["bbox"][0] == 300  # shown whole
    assert printed(root) == [("big piece 1", (150, 60, 10)), ("big piece 2", (150, 60, 10)), ("block", (20, 20, 20))]
    bed = engine_run._print_in_process(root, "rig")
    assert [(p["name"], p.get("piece"), p["too_big"]) for p in bed["pieces"]] == [("big", "1", False), ("big", "2", False), ("block", None, False)]
    assert {"1.75 mm filament", "Glue"} <= {row["name"] for row in bed["beside"]}


def test_beside_something_bought_its_pieces_count_as_prints_too(tmp_path):
    result = built(project(tmp_path, "return use('big'), made(Pos(0, 0, 40) * Cylinder(2, 20), 'bought', 'M4 screw')"))
    assert result["stats"]["making"]["printed"] == result["stats"]["prints"] == 2


def test_one_assembly_inside_another_and_a_changed_part_are_cut_too(tmp_path):
    inner = "@assembly\ndef inner():\n    return use('big')\n"
    root = project(tmp_path, "return use('inner'), Pos(0, 100, 0) * use('big') - Pos(0, 100, 0) * Box(20, 20, 90)", inner=inner)
    assert built(root)["stats"]["prints"] == 4
    assert {size[0] for _, size in printed(root)} == {150}


def test_the_bed_of_another_printer_makes_other_pieces(tmp_path):
    root = project(tmp_path, "return use('big')")
    for bed, count in ((180, 2), (120, 3), (400, 1)):
        _, shape, ctx = engine_run._solid(root, "rig", None, None, None, None, (bed, bed, bed))
        assert len(builder.print_set(shape, (bed, bed, bed))) == count


def test_a_part_too_big_for_the_bed_is_named_in_the_assembly(tmp_path):
    result = built(project(tmp_path, "return use('block'), Pos(0, 200, 0) * use('plank')", plank="@part\ndef plank():\n    return Box(300, 40, 5)\n"))
    (found,) = result["findings"]
    assert found["rule"] == "build_volume" and found["message"].startswith("plank:"), found


def test_holes_for_inserts_and_the_slicer_settings_stay_with_a_changed_part(tmp_path):
    plate = "@part\ndef plate():\n    body = Box(60, 30, 8, align=(Align.CENTER, Align.CENTER, Align.MIN))\n    print_settings(supports=True)\n    for x in (-20, 20):\n        body -= fasten(Pos(x, 0, 8) * Rot(180, 0, 0), 'M3')\n    return body\n"
    root = project(tmp_path, "return use('block'), Pos(0, 80, 40) * Rot(0, 90, 0) * use('plate') - Pos(0, 80, 60) * Box(40, 40, 20)", plate=plate)
    result = built(root)
    assert sum(row["count"] for row in result["stats"]["hardware"]) == 1  # the other one was cut away
    _, shape, ctx = engine_run._solid(root, "rig", None, None, None, None)
    changed = builder.print_set(shape, ctx.bed)[1]
    assert changed._nurb_print.supports and len(builder.placed_hardware(changed)) == 1


def test_the_plate_says_which_pieces_are_on_it(tmp_path):
    root = project(tmp_path, "return use('big'), Pos(0, 100, 0) * use('block')")
    laid = engine_run._plate_in_process(root, [("rig", 1)], ["big", "block", "rig"], split=True)
    json.dumps([p["pieces"] for p in laid["plates"]])
    assert sorted(piece["piece"] for p in laid["plates"] for piece in p["pieces"]) == ["big piece 1", "big piece 2", "block"]
    assert not laid["oversize"]
