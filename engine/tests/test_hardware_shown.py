"""Bolts that hold a part together, drawn as scenery: a holder for three heavy drills was to hang on the wall with its six steel
bolts still on the bench, because no step put them in and nothing said so."""

from nurb import builder, checks, instructions

ARM = """from nurb import *

def bolt(at):
    return at * (Pos(0, 0, 3) * Cylinder(6.5, 5.3) + Pos(0, 0, 40) * Cylinder(4, 74))

@part
def {name}():
    body = Pos(0, 0, 5) * Box(120, 60, 10) + Pos(0, 0, 35) * Box(30, 30, 60)
    body -= Pos(0, 0, 3) * Cylinder(7, 6.1) + Pos(0, 0, 40) * Cylinder(4.5, 90)
    for x in (-45, 45):
        body -= wall_screw_hole(Pos(x, 0, 10) * Rot(180, 0, 0), depth=10)
    {end}
"""
HOLDER = """from nurb import *

@assembly
def holder():
    bolt = Pos(0, 0, 3) * Cylinder(6.5, 5.3) + Pos(0, 0, 40) * Cylinder(4, 74)
    nut = Pos(0, 0, 68.4) * (Cylinder(6.5, 6.8) - Cylinder(4.1, 7))
    return [use("arm"), made(bolt, "bought", "M8 × 80 mm hex bolt"), made(nut, "bought", "M8 nut")]
"""


def shown(tmp_path, end):
    file = tmp_path / "arm.py"
    file.write_text(ARM.format(name="arm", end=end))
    return checks.run(builder.build(file)[0], checks.Context(), only=["hardware_shown"])


def test_a_bolt_through_the_part_is_never_scenery(tmp_path):
    (found,) = shown(tmp_path, 'steel = bolt(Pos(0, 0, 0)); steel.label = "M8 × 80 mm hex bolt"; return show_with(body, steel)')
    assert found.severity == "fail" and '"bought"' in found.message and found.said == "Nothing says how to put in: M8 × 80 mm hex bolt. The steps leave it out."


def test_what_lies_beside_it_or_is_in_the_wall_already_is(tmp_path):
    for end in ('steel = bolt(Pos(200, 0, 0)); steel.label = "M8 bolt"', 'steel = bolt(Pos(0, 0, 0)); steel.label = "Existing wall screw"', 'steel = bolt(Pos(0, 0, 0)); steel.label = "Drill"'):
        assert not shown(tmp_path, end + "; return show_with(body, steel)")


def test_the_bolts_go_in_before_the_thing_hangs_on_the_wall(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "arm.py").write_text(ARM.format(name="arm", end="return body"))
    (tmp_path / "parts" / "holder.py").write_text(HOLDER)
    shape = builder.build(tmp_path / "parts" / "holder.py")[0]
    assert not checks.run(shape, checks.Context(), only=["hardware_shown"])
    plan = instructions.assembly_plan(builder.to_glb(shape), "Holder", str)
    bolts, wall = [step for step in plan if step["heading"].isdigit()]
    assert bolts["text"] == "Fasten the Holder with 1 hex bolt and 1 nut." and any("from below" in label for *_, label in bolts["pictures"])
    assert wall["text"].startswith("Hold the Holder against the wall, level and as high as you want it, and mark the 2 holes.") and wall["text"].endswith("fasten it there with 2 wall screws.")


def test_an_agent_is_told_before_it_answers(tmp_path, monkeypatch):
    import time

    from nurb import db, mcp_server

    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    (tmp_path / "home").mkdir()
    scenery = ARM.format(name="arm", end='steel = bolt(Pos(0, 0, 0)); steel.label = "M8 bolt"; return show_with(body, steel)')
    with db.connect() as conn:
        project = db.create_project(conn, "Holder")
        db.create_part(conn, project, "arm", scenery)
        db.create_part(conn, project, "bare", ARM.format(name="bare", end="return body"))
        told = {row["name"]: mcp_server._build(conn, project, row, "http://127.0.0.1", time.monotonic() + 60)[1].get("before_you_answer") for row in db.parts_of(conn, project)}
    assert told == {"arm": mcp_server.NO_STEP, "bare": None}


def test_a_size_and_a_standard_alone_are_a_bolt():
    from build123d import Box

    from nurb import made

    names = {name: made(Box(1, 1, 1), "bought", name).label for name in ("M8 x 150 DIN 931", "M3 × 8 mm", "M8 × 80 mm hex bolt", "M8 x 1000 DIN 975", "M8 nut")}
    assert names == {"M8 x 150 DIN 931": "M8 x 150 DIN 931 bolt", "M3 × 8 mm": "M3 × 8 mm bolt", **{same: same for same in ("M8 × 80 mm hex bolt", "M8 x 1000 DIN 975", "M8 nut")}}
    assert instructions._noun("M8 x 150 DIN 931 bolt") == "bolt"
    assert instructions._noun("Smooth steel rod 3 mm x 60 mm") == "Smooth steel rod"  # and never "2 rod mms"
