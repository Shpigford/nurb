"""Two pieces of an assembly in one place are named, and what goes together on purpose never is."""

import pytest

from nurb import builder, checks, clashes, engine_run, guide

PARTS = {
    "tub": """    body = Pos(0, 0, 15) * Box(80, 60, 30) - Pos(0, 0, 17) * Box(76, 56, 30)
    for x in (-34, 34):
        for y in (-24, 24):
            body += Pos(x, y, 13.5) * Cylinder(4, 27) - Pos(x, y, 20) * Cylinder(1.25, 20)
    return body""",
    # `deep` more of a lip than there is room for over the posts.
    "cover": """    body = Pos(0, 0, 31) * Box(80, 60, 2) + Pos(0, 0, (57 - deep) / 2) * Box(75.4, 55.4, 3 + deep)
    for x in (-34, 34):
        for y in (-24, 24):
            body -= fasten(Pos(x, y, 32) * Rot(180, 0, 0), "M3", "clearance", depth=5, screw=12)
    return body""",
    "hub": "    return Cylinder(15, 10) - Cylinder(5, 30)",
    "peg": "    return Cylinder(5 + deep, 20)",
    "block": "    return Box(30, 30, 10)",
    "bolt": "    ridge, _ = thread(20, 15)\n    return Pos(0, 0, -5) * Cylinder(14, 10) + ridge",
    "ring": "    _, hole = thread(20, 12)\n    return Pos(0, 0, 6) * Cylinder(15, 12) - hole",
    "pot": "    bead, _ = snap_ring(60, at=Plane((0, 0, 34)))\n    return Pos(0, 0, 20) * Cylinder(30, 40) - Pos(0, 0, 23) * Cylinder(27, 40) + bead",
    "cap": "    _, groove = snap_ring(60, at=Plane((0, 0, 34)), on_this_part=False)\n    return Pos(0, 0, 32) * Cylinder(34, 20) - Pos(0, 0, 30) * Cylinder(30.2, 20) - groove",
    "cog": "    return gear(teeth=20, module=2, thickness=6, bore=5)",
}


@pytest.fixture
def made(tmp_path):
    (tmp_path / "parts").mkdir()
    for name, body in PARTS.items():
        (tmp_path / "parts" / f"{name}.py").write_text(f"from nurb import *\n\n@part\ndef {name}(deep=0.0):\n{body}\n")

    def build(source, card="", **values):
        (tmp_path / "parts" / "whole.py").write_text(f"from nurb import *\n\n@assembly\ndef whole(sink=0.0):\n    return {source}\n")
        (tmp_path / "parts" / "whole.md").write_text(card)
        shape, *_ = builder.build(tmp_path / "parts" / "whole.py", overrides=values or None)
        return [f for f in checks.run(shape, checks.card_or_default(tmp_path / "parts" / "whole.py"), ("pieces_overlap",)) if f.rule == "pieces_overlap"]

    build.root = tmp_path
    return build


BOX = """[use("tub"), use("cover", deep=0.7), made(Pos(0, 0, 11) * Box(50, 40, 1.6), "bought", "Display board"),
    made(Pos(0, 0, 18.3 - sink) * Box(40, 25, 13), "bought", "Battery box")]"""


def test_a_back_that_cuts_into_the_screw_posts_is_named(made):
    [found] = made(BOX)
    assert found.severity == checks.FAIL and found.value == pytest.approx(0.7, abs=0.02)
    assert found.plain == "Cover cuts 0.7 mm into Tub at all 4 screws, so they won't go together"
    assert "0.70 mm further along +Z" in found.message
    assert made(BOX.replace("0.7", "0.0")) == []


def test_a_battery_pushed_through_a_board_is_named(made):
    [found] = made(BOX.replace("0.7", "0.0"), sink=4.0)
    assert found.plain.startswith("Display board cuts 4.0 mm into Battery box")


@pytest.mark.parametrize("name, source", [
    ("a screw in its hole", '[use("block"), Pos(0, 0, 10) * use("block"), made(Pos(0, 0, 3) * Cylinder(2, 16) + Pos(0, 0, 11) * Cylinder(4, 2), "bought", "M4 x 16 mm screw")]'),
    ("a press fit", '[use("hub"), use("peg", deep=0.2)]'),
    ("a snap", '[use("pot"), use("cap")]'),
    ("a thread, turned", '[use("bolt"), Pos(0, 0, 2) * Rot(0, 0, 40) * use("ring")]'),
    ("gears in mesh", '[use("cog"), Pos(40, 0, 0) * use("cog")]'),
    ("an insert and a magnet", '[use("block"), made(Pos(0, 0, 2) * Cylinder(2.8, 6), "bought", "M3 heat-set insert"), made(Pos(10, 0, 4) * Cylinder(3, 2), "bought", "6 x 2 mm magnet")]'),
    ("a plug in its socket", '[made(Box(30, 20, 10), "bought", "Dev board"), made(Pos(18, 0, 0) * Box(20, 8, 6), "bought", "USB-C cable")]'),
    ("cells in a holder drawn as a block", '[made(Box(60, 32, 16), "bought", "Battery holder"), made(Rot(0, 90, 0) * Cylinder(7, 50), "bought", "AA battery")]'),
    ("a tube through a wall", '[use("block"), made(Cylinder(4, 40), "bought", "Soft tube, 6 mm inside")]'),
    ("faces that touch", '[use("block"), Pos(0, 0, 10) * use("block")]'),
    ("something only shown", '[use("block"), obstacle(Box(20, 20, 40), "Shelf")]'),
])
def test_what_goes_together_on_purpose_stays_quiet(made, name, source):
    assert made(source) == []


def test_glue_is_no_excuse_and_soft_pieces_stay_quiet(made):
    pair = '[a, b, made(Pos(0, 80, 0) * Box(9, 9, 9), "bought", "Weight")]'
    assert len(made(pair.replace("a, b", 'use("block"), Pos(0, 0, 8) * use("block")'))) == 1
    whole = made.root / "parts" / "whole.py"
    for deep, found in ((2, ["Block cuts 2.0 mm into another Block"]), (0, [])):  # glued face to face they only touch
        whole.write_text(f'from nurb import *\n\n@assembly\ndef whole():\n    a, b = use("block"), Pos(0, 0, {10 - deep}) * use("block")\n    glued(a, b)\n    return {pair}\n')
        assert [f.plain.partition(" at the")[0] for f in clashes.findings(builder.build(whole)[0])] == found
    (made.root / "parts" / "peg.md").write_text('```toml\n[part]\nmaterial = "tpu"\n```\n')
    assert made('[use("hub"), use("peg", deep=0.9)]') == []


def test_pieces_with_one_name_are_said_once_and_a_pair_can_be_accepted(made):
    two = '[Pos(x, 0, z) * use("block") for x in (0, 60) for z in (0, 9)]'
    [found] = made(two)
    assert found.plain.startswith("Block cuts 1.0 mm into another Block in 2 places")
    assert made(two, card="```toml\n[accepted]\npieces_overlap = 1\n```\n") == []


def test_a_hinge_that_starts_in_something_is_said_once(made):
    source = '[use("block"), hinge(Pos(0, 0, 5) * use("cog"), Axis((0, 0, 0), (0, 0, 1)), through=(0, 90))]'
    assert made(source) == []  # the motion check has it


def test_a_change_asks_only_about_the_pairs_it_touched(made, monkeypatch):
    asked = []
    monkeypatch.setattr(clashes, "_shared", lambda a, b, key, was=clashes._shared: (asked.append((a.name, b.name)) if key not in clashes._pairs else None, was(a, b, key))[1])
    clashes._pairs.clear()
    made(BOX)
    assert len(asked) >= 3
    asked.clear()
    made(BOX)
    assert asked == []
    made(BOX, sink=9.0)
    assert asked and all("Battery box" in pair for pair in asked)


def test_an_agent_gets_it_with_the_guide_that_answers_it(made):
    made(BOX)
    found = engine_run._build_in_process(made.root, "whole", defer_render=True)
    [row] = [f for f in found["findings"] if f["rule"] == "pieces_overlap"]
    assert row["message"].startswith("Cover cuts 0.7 mm into Tub") and row["severity"] == "fail"
    assert "0.70 mm further along +Z" in "\n".join(found["inspect"])
    assert "assemblies" in str(guide.for_findings(found["findings"]))
