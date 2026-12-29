"""Alike pieces told once: every piece and all hardware appear exactly as often as when each had a step of its own, and
nothing is joined that has to wait for something."""

import collections
import re

import pytest

from nurb import alike, builder, instructions

RACK = """
def screw(x, y, z, turn):
    return made(Pos(x, y, z) * Rot(*turn) * (Pos(0, 0, -20) * Cylinder(2, 40) + Pos(0, 0, 1) * Cylinder(3.6, 2)), "bought", "#8 x 40 mm wood screw")

def panel(size, at, name):
    return made(Pos(*at) * Box(*size), "sheet", name, material="18 mm plywood")

@assembly
def rack():
    out = [panel((400, 18, 500), (0, 109, 250), "Back")]
    for name, z in (("Low shelf", 60), ("Shelf", 240), ("High shelf", 420)):
        out.append(panel((400, 200, 18), (0, 0, z), name))
        # The screws go through the back into each shelf.
        out += [screw(x, 118, z, (-90, 0, 0)) for x in (-120, 120)]
    out += [Pos(x, 0, 429) * use("crate", of=of) for of, x in (("Nails", -150), ("Bolts", -50), ("Tape", 50), ("Glue", 150))]
    return out
"""
CRATE = """
@assembly
def crate(of="Nails"):
    sides = [made(Pos(*at) * Box(*size), "sheet", f"{of} {name}", material="6 mm plywood") for name, size, at in (
        ("bottom", (90, 150, 6), (0, 0, 3)), ("left", (6, 150, 60), (-42, 0, 36)), ("right", (6, 150, 60), (42, 0, 36)))]
    glued(*sides, glue="wood glue")
    return sides
"""


@pytest.fixture
def plan(tmp_path):
    (tmp_path / "parts").mkdir()
    for name, source in {"rack": RACK, "crate": CRATE}.items():
        (tmp_path / "parts" / f"{name}.py").write_text("from nurb import *\n" + source)
    shape, *_ = builder.build(tmp_path / "parts" / "rack.py")
    glb = builder.to_glb(shape)
    return lambda: [step for step in instructions.assembly_plan(glb, "Rack", str.capitalize) if step["heading"].isdigit() or step["heading"] == "Done"]


def test_every_piece_and_all_hardware_appear_as_often_as_before(plan, monkeypatch):
    seen, joined = [], alike.joined

    def watched(blocks, steps, place, joins):
        out = joined(blocks, steps, place, joins)
        seen.append((sorted(i for step in steps for i in step["ids"]), sorted(i for step in out for i in step["ids"])))
        return out

    monkeypatch.setattr(alike, "joined", watched)
    now = plan()
    assert seen and all(before == after and len(set(after)) == len(after) for before, after in seen)
    monkeypatch.setattr(alike, "joined", lambda blocks, steps, place, joins: steps)
    monkeypatch.setattr(alike, "twin", lambda *_: None)
    before = plan()

    def hardware(steps):
        return collections.Counter({name: sum(count for step in steps for _, count, one in step["hardware"] if one == name) for step in steps for *_, name in step["hardware"]})

    assert hardware(now) == hardware(before) == {"#8 x 40 mm wood screw": 6}
    # Every panel has a name of its own here. One of a crate is there when the crate is built, and when it goes in its place.
    names = lambda steps: collections.Counter(name for step in steps for name in step["uses"] if name.lower() not in ("wood glue", "#8 x 40 mm wood screw"))  # noqa: E731
    assert names(now) == names(before) and sorted(names(now).values()) == [1] * 4 + [2] * 12
    # The number each had before goes with it, so nobody who is building loses their place.
    assert sum(step.get("was", 1) for step in now[:-1]) == len(before) - 1 == 20 and len(now) - 1 == 6
    text = [step["text"] for step in now]
    assert re.fullmatch(r"Glue the nails left \(\w+\) and the nails right \(\w+\) to the nails bottom with wood glue\.", text[1])
    assert text[2].startswith("Build the crates B, C and D the same way as crate A. Crate B takes the bolts bottom (")
    assert "with 6 wood screws, 2 for each." in text[4]
    assert "The picture shows which goes where." in text[5]


def test_what_has_to_wait_is_not_joined():
    """A piece glued onto the one before it, or one that lies on it, is a step of its own."""
    import numpy as np
    import trimesh

    def block(label, at, size, to=()):
        mesh = trimesh.creation.box(size)
        mesh.apply_translation(at)
        leaf = {"label": label, "meshes": [("x", mesh)], "how": "sheet", "material": "plywood", "glued": [{"to": list(to), "glue": "Glue", "named": ""}] if to else []}
        return {"leaves": {label: leaf}, "label": label, "thing": False, "meshes": leaf["meshes"]}

    def steps(*blocks):
        blocks = {b["label"]: b for b in blocks}
        up = np.array([0, 0, 1.0])
        return [step["ids"] for step in alike.joined(blocks, [{"ids": [i], "ways": {i: up}, "tilt": False} for i in blocks], [], [])]

    floor = block("Floor", (0, 0, 0), (400, 200, 10))
    left, right = block("Left", (-100, 0, 30), (10, 200, 50), ["Floor"]), block("Right", (100, 0, 30), (10, 200, 50), ["Floor"])
    assert steps(floor, left, right) == [["Floor"], ["Left", "Right"]]
    assert steps(floor, left, block("Right", (-90, 0, 30), (10, 200, 50), ["Left"])) == [["Floor"], ["Left"], ["Right"]]  # the glue has to hold first
    assert steps(floor, block("Low", (0, 0, 10), (100, 100, 10)), block("High", (0, 0, 20), (100, 100, 10))) == [["Floor"], ["Low"], ["High"]]
    # What comes between needs nothing of it, so the second one can go on with the first.
    post = block("Post", (0, 0, 45), (20, 20, 80), ["Floor"])
    assert steps(floor, left, post, right) == [["Floor"], ["Left", "Right"], ["Post"]]
    # A leg that holds something is never put off until the other one can go on.
    rail = block("Rail", (100, 0, 10), (20, 200, 10), ["Floor"])
    assert steps(floor, left, rail, block("Right", (100, 0, 40), (10, 200, 50), ["Rail"])) == [["Floor"], ["Left"], ["Rail"], ["Right"]]
    # A lid that covers both of them comes after both, and one glued on before the second one stops it.
    lid = block("Lid", (0, 0, 60), (300, 200, 10), ["Left", "Right"])
    assert steps(floor, left, right, lid) == [["Floor"], ["Left", "Right"], ["Lid"]]
    assert steps(floor, left, block("Lid", (0, 0, 60), (300, 200, 10), ["Left"]), right) == [["Floor"], ["Left"], ["Lid"], ["Right"]]
    # Small pieces that go on the same one needn't be alike, but what is glued on by itself can have an angle of its own.
    caps = [block(f"Key cap {n}", (n * 30 - 90, 0, 8), (20 + n, 20, 6)) for n in range(6)]
    knobs = [block("Volume knob", (0, 60, 10), (30, 30, 10)), block("Tone knob", (50, 60, 9), (20, 20, 8))]
    assert steps(floor, caps[0], knobs[0], *caps[1:], knobs[1]) == [["Floor"], [cap["label"] for cap in caps] + ["Volume knob", "Tone knob"]]
    assert steps(floor, block("Cam", (0, 0, 10), (30, 30, 10), ["Floor"]), block("Journal", (60, 0, 9), (12, 12, 8), ["Floor"])) == [["Floor"], ["Cam"], ["Journal"]]
    many = [block(f"Label {n}", (n * 14 - 190, 0, 8), (10, 10, 6)) for n in range(27)]
    assert [len(ids) for ids in steps(floor, *many)] == [1, 12, 12, 3]


def test_a_picture_has_the_name_of_each_piece():
    """And a name never lies on another one."""
    import trimesh

    from nurb import raster

    def at(x):
        mesh = trimesh.creation.box((8, 8, 8))
        mesh.apply_translation((x, 0, 0))
        return ("color-ff5230-0", mesh)

    pieces = [at(0), at(9), at(18)]
    plain = alike.Tagged(raster.Shot(pieces), (0.7, -0.75, 0.6), []).drawn(400, 300)
    named = alike.Tagged(raster.Shot(pieces), (0.7, -0.75, 0.6), [("Esc", [pieces[0]]), ("Tab", [pieces[1]]), ("Lock", [pieces[2]])]).drawn(400, 300)
    assert plain.shape == named.shape == (300, 400, 4) and (plain != named).any(axis=2).sum() > 1000


def test_hundreds_of_pieces_are_put_in_order_in_seconds():
    """Each step used to ask every pair again, and 500 pieces took more than ten minutes."""
    import time

    import trimesh

    blocks = {}
    for n in range(300):
        mesh = trimesh.creation.box((60 + n % 8, 40 + n % 7, 4))
        mesh.apply_translation((n % 3 * 9, n % 4 * 5, n * 4))
        leaf = {"label": f"Slab {n}", "meshes": [("x", mesh)], "how": "sheet", "mixed": True}
        blocks[str(n)] = {"leaves": {str(n): leaf}, "label": leaf["label"], "thing": False, "meshes": leaf["meshes"]}
    start = time.process_time()
    steps = alike.joined(blocks, instructions._order(blocks, [], []), [], [])
    assert [i for step in steps for i in step["ids"]] == [str(n) for n in range(300)]
    assert time.process_time() - start < 30  # it takes about 3, and took 67


HALF = """from nurb import *

def unit(s, names=""):
    floor, side = Pos(s * 50, 0, 6) * Box(100, 80, 12), Pos(s * 94, 0, 52) * Box(12, 80, 80)
    back = Pos(s * 60, HIGH, 32) * Box(56, 12, 40) - Pos(s * 40, HIGH, 32) * Rot(90, 0, 0) * Cylinder(3, 20)
    out = [made(one, "sheet", names + name, material="1/2 in plywood") for one, name in ((floor, "Floor"), (side, "Side"), (back, "Back"))]
    glued(*out)
    return out
"""


@pytest.mark.parametrize("second, high, same", [
    ("Pos(-300, 0, 0) * use('right')", 34, True), ("Pos(-300, 0, 0) * Rot(0, 0, 180) * use('right')", 34, True), ("Pos(-300, 0, 0) * Rot(0, 0, 37) * use('right')", 34, True),
    ("Pos(-300, 0, 0) * use('half', s=-1)", 34, False),  # its pieces are as far apart
    ("Pos(-300, 0, 0) * use('left')", 34, False),
    ("Pos(-300, 0, 0) * use('left')", 0, True),  # its own mirror image, so somebody only has to turn it
])
def test_a_left_half_is_never_built_the_same_way_as_a_right_one(tmp_path, second, high, same):
    (tmp_path / "parts").mkdir()
    first = "half', s=1" if "half" in second else "right'"
    for name, source in {"half": "def half(s=1):\n    return unit(s)", "right": "def right():\n    return unit(1)", "left": "def left():\n    return unit(-1, 'Left ')",
                         "pair": f"def pair():\n    return [use('{first}), {second}]"}.items():
        (tmp_path / "parts" / f"{name}.py").write_text(HALF.replace("HIGH", str(high)) + "\n@assembly\n" + source + "\n")
    shape, *_ = builder.build(tmp_path / "parts" / "pair.py")
    said = " ".join(step["text"] for step in instructions.assembly_plan(builder.to_glb(shape), "Pair", str.capitalize))
    assert ("the same way" in said) == same, said


FRAME = """from nurb import *

@assembly
def frame():
    def panel(size, at, name):
        return made(Pos(*at) * Box(*size), "sheet", name, material="3/4 in pine")
    parts = [panel((300, 200, 18), (0, 0, 9), "Base"), *(panel((18, 200, 200), (x, 0, 118), "Side") for x in (-141, 141)), MORE]
    glued(*parts)
    return parts
"""
STAND = """from nurb import *

@assembly
def stand():
    return [use("frame"), made(Pos(0, 0, 28) * Box(200, 120, 20), "bought", "Plastic tray")]
"""


@pytest.mark.parametrize("more, last", [("", True), ("panel((300, 200, 18), (0, 0, 227), 'Lid'), *(panel((264, 18, 200), (0, y, 118), 'Wall') for y in (-91, 91))", False)])
def test_what_is_added_to_a_finished_assembly_comes_after_it(tmp_path, more, last):
    """The tray of a stand slides in when the stand is built. One that the walls and the lid shut in can't wait for them."""
    (tmp_path / "parts").mkdir()
    for name, source in (("frame", FRAME.replace("MORE", more)), ("stand", STAND)):
        (tmp_path / "parts" / f"{name}.py").write_text(source)
    shape, *_ = builder.build(tmp_path / "parts" / "stand.py")
    steps = [step for step in instructions.assembly_plan(builder.to_glb(shape), "Stand", str.capitalize) if step["heading"].isdigit()]
    tray = [n for n, step in enumerate(steps) if "Plastic tray" in step["uses"]]
    assert tray == [len(steps) - 1 if last else 0], [step["text"] for step in steps]


CHEST = """from nurb import *

def panel(size, at, name):
    return made(Pos(*at) * Box(*size), "laser", name, material="3 mm plywood")

@assembly
def chest():
    parts = [panel((160, 100, 3), (0, 0, 1.5), "Bottom"), *(panel((3, 100, 117), (x, 0, 61.5), "Side") for x in (-78.5, 78.5)), *(panel((154, 3, 117), (0, y, 61.5), "Wall") for y in (-48.5, 48.5))]
    glued(*parts)
    return parts
"""
LID = """from nurb import *

@assembly
def lid():
    parts = [made(Pos(0, 0, z) * Box(*size), "laser", name, material="3 mm plywood") for name, size, z in (("Lid liner", (153, 93, 3), -1.5), ("Lid top", (172, 112, 3), 1.5))]
    glued(*parts)
    return parts
"""


@pytest.mark.parametrize("lid, says", [("Pos(0, 0, 120) * use('lid')", "Put the lid on the chest."), ("made(Pos(0, 53, 60) * Box(160, 6, 80), 'laser', 'Lid', material='6 mm plywood')", "against the chest.")])
def test_a_lid_with_a_lower_layer_goes_on_its_box(tmp_path, lid, says):
    """Its lower layer reaches into the box, and it still goes on it, at a height nobody has to measure. A panel on the side of the box goes against it."""
    (tmp_path / "parts").mkdir()
    for name, source in (("chest", CHEST), ("lid", LID), ("whole", f"from nurb import *\n\n@assembly\ndef whole():\n    return [use('chest'), {lid}]\n")):
        (tmp_path / "parts" / f"{name}.py").write_text(source)
    shape, *_ = builder.build(tmp_path / "parts" / "whole.py")
    texts = [step["text"] for step in instructions.assembly_plan(builder.to_glb(shape), "Whole", str.capitalize) if step["heading"].isdigit()]
    assert says in texts[-1] and "measured up" not in texts[-1], texts
