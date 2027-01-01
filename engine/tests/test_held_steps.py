"""Nothing is ever put into empty air, also in a design from before a piece could say that it is bought: its screws are pieces like
any other there, and are known by their shape alone."""

import re

import numpy as np
import plywood
import pytest
import trimesh

from nurb import builder, instructions, step_moves

OLD = "from nurb import *\n\ndef made(shape, *args, **how):\n    return shape\n"

# Casters whose plates lie over the heads of the screws that hold the sides.
CART = """from nurb import *

def screw(x, y, z, turn=(0, 0, 0), long=40):
    return Pos(x, y, z) * Rot(*turn) * (Pos(0, 0, -long / 2) * Cylinder(2, long) + Pos(0, 0, -1.2) * Cylinder(4, 2.4))

@assembly
def cart():
    base, sides = Pos(0, 0, 9) * Box(600, 400, 18), [Pos(x, 0, 168) * Box(18, 400, 300) for x in (-291, 291)]
    screws = [screw(x, y, 0, (180, 0, 0)) for x in (-291, 291) for y in (-160, -60, 60, 160)]
    casters, bolts = [], []
    for x in (-265, 265):
        for y in (-150, 150):
            caster = Pos(x, y, -2) * Box(60, 60, 4) + Pos(x, y, -30) * Rot(90, 0, 0) * Cylinder(25, 20)
            mine = [screw(x + dx * (-1 if x > 0 else 1), y + dy, 18, long=26) for dx in (5, 25) for dy in (-22, 22)]
            for one in mine:
                caster -= one
            casters.append(caster)
            bolts += mine
    for one in [*screws, *bolts]:
        base -= one
    return [base, *[side - screws for side in sides], *casters, *screws, *bolts]
"""


def plan(tmp_path, source):
    name = re.search(r"@assembly\s*\ndef (\w+)", source)[1]
    (tmp_path / "parts").mkdir(exist_ok=True)
    (tmp_path / "parts" / f"{name}.py").write_text(source)
    shape, *_ = builder.build(tmp_path / "parts" / f"{name}.py")
    return instructions.assembly_plan(builder.to_glb(shape), "Thing", str.capitalize)


def numbered(steps):
    return [step for step in steps if step["heading"].isdigit()]


def hanging(steps):
    return step_moves._hanging([step["puts"] for step in steps if "puts" in step], steps[-1]["whole"])


@pytest.mark.parametrize("source", [plywood.BENCH, plywood.CABINET], ids=["bench", "cabinet"])
def test_a_design_that_never_says_what_is_bought_goes_together_like_one_that_does(tmp_path, source):
    new, old = (plan(tmp_path, text) for text in (source, source.replace("from nurb import *\n", OLD, 1)))
    screws = lambda steps: [sum(count for _, count, name in step["hardware"] if "hinge" not in name) for step in numbered(steps)]  # noqa: E731
    assert sum(screws(old)) == sum(screws(new)) and screws(old)[0] == 0
    # No heap of screws in one step: as many as go in with a piece or two.
    assert max(screws(old)) <= 4 and all(step["puts"].pieces for step in numbered(old))
    assert not any(any(hang) for hang in hanging(old))
    # They keep the names that the first page has, and nobody is told to buy them.
    assert all(name.startswith("Piece ") for step in numbered(old) for _, _, name in step["hardware"])
    assert not any("uy" in step["text"] or "screw" in step["text"].lower() for step in old)
    assert sum(row["count"] for row in old[0]["needs"]["pieces"]) == sum(row["count"] for kind in new[0]["needs"].values() for row in kind)


def test_a_caster_that_covers_a_screw_goes_on_after_it(tmp_path):
    steps = numbered(plan(tmp_path, CART))
    assert [sum(count for _, count, _ in step["hardware"]) for step in steps] == [0, 8, 16], [step["text"] for step in steps]
    assert all(way[2] < -0.9 for way in steps[-1]["puts"].ways.values())


def test_the_first_piece_goes_on_the_desk_it_is_drawn_over(tmp_path):
    """A desk drawn 3 mm below a box held nothing, so its lid went on the desk and the box under the lid."""
    source = OLD + """
@assembly
def box():
    return [Pos(0, 0, 10) * Box(40, 30, 20), Pos(0, 0, 21.5) * Box(40, 30, 3), obstacle(Pos(0, 0, -5) * Box(200, 200, 4), "desk")]
"""
    base, lid = numbered(plan(tmp_path, source))
    assert lid["text"].endswith(" on Piece A.") and "desk" in base["text"]


def test_nobody_starts_with_a_disk_that_leans_in_its_stand(tmp_path):
    """It reaches down to the table and has a wide foot, so it only fits in from below. By itself it falls over."""
    steps = plan(tmp_path, '''from nurb import *

@assembly
def thing():
    lean = Pos(0, 0, 0.7) * Rot(-20, 0, 0)
    stand = Pos(0, 10, 14) * Box(150, 100, 28) - lean * Box(101, 4.6, 120) - lean * Pos(0, 0, 2) * Box(121, 4.6, 26)
    return [lean * made(Pos(0, 0, 60) * Box(100, 4, 120) + Pos(0, 0, 7) * Box(120, 4, 14), "sheet", "Disk", material="wood"), made(stand, "sheet", "Stand", material="wood")]
''')
    said = [step["text"] for step in steps if step["heading"].isdigit()]
    assert "stand" in said[0].lower() and "disk" in said[1].lower() and "from below" in said[1]


def test_boards_between_boards_wait_for_the_ones_below(tmp_path):
    for source in (plywood.BIG, plywood.BIG.replace("from nurb import *\n", OLD, 1)):
        assert not any(any(hang) for hang in hanging(plan(tmp_path, source)))


def test_a_step_keeps_its_picture_while_something_in_it_hangs_in_the_air(tmp_path):
    steps = plan(tmp_path, plywood.BENCH)
    first, last = steps[-2]["puts"], steps[-1]["whole"]
    # The seat and its screws alone, with nothing under them but a rail on the table.
    seat = {i: meshes for i, meshes in first.pieces.items()}
    rail = {"rail": [("part", trimesh.creation.box((800, 18, 10), transform=trimesh.transformations.translation_matrix((500, 150, 5))))]}
    alone = step_moves.Puts(rail["rail"], pieces=seat, ways=first.ways, hold=rail, items=first.items)
    assert step_moves._hanging([alone], last)[0] == {id(mesh) for _, mesh in [*next(iter(seat.values())), *instructions._of(first.items)]}


@pytest.mark.parametrize("shape, round_", [
    (trimesh.creation.cylinder(2, 30), True), (trimesh.creation.cylinder(5, 8, sections=6), True),
    (trimesh.creation.box((4, 4, 30)), False), (trimesh.creation.box((12, 3, 30)), False),
], ids=["dowel", "nut", "square peg", "strip"])
def test_what_is_round(shape, round_):
    shape.apply_transform(trimesh.transformations.rotation_matrix(0.7, (1, 2, 0.5), (3, 4, 5)))
    assert bool(instructions._round([("part", shape)])) == round_


def test_the_rung_of_a_ladder_is_no_screw():
    rails = [trimesh.creation.box((30, 60, 900), transform=trimesh.transformations.translation_matrix((x, 0, 450))) for x in (-200, 200)]
    lay = trimesh.transformations.rotation_matrix(np.pi / 2, (0, 1, 0))
    rungs = [trimesh.creation.cylinder(8, 420).apply_transform(lay).apply_translation((0, 0, z)) for z in (150, 350, 550, 750)]
    pins = [trimesh.creation.cylinder(2, 30).apply_transform(lay).apply_translation((x, 0, z)) for x in (-200, 200) for z in (150, 350)]
    leaves = {str(n): {"meshes": [("part", mesh)]} for n, mesh in enumerate([*rails, *rungs, *pins])}
    instructions._holds_by_shape(leaves)
    # The dowels through rail and rung hold them together.
    assert [n for n, leaf in leaves.items() if "holds" in leaf] == ["6", "7", "8", "9"] and leaves["6"]["holds"] == "pin"


def test_only_a_piece_that_really_tilts_is_said_to(tmp_path):
    from test_step_moves import DESIGNS

    said = {name: numbered(plan(tmp_path, "from nurb import *\n" + DESIGNS[name]))[-1]["text"] for name in ("tilt", "corner")}
    assert "turn or tilt" in said["tilt"]
    assert "tilt" not in said["corner"] and "slide it along" in said["corner"]
