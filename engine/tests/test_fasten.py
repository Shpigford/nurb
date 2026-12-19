"""fasten(): the hole cut where it says, the hardware recorded, drawn and counted."""

import io

from build123d import Align, Box, Pos, Rot, Vector
import pytest
import trimesh

from nurb import builder, fasten
from nurb.holes import HARDWARE, bill, hardware_name


def block():
    return Box(40, 20, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))


def test_an_insert_from_the_top_is_a_pocket_its_length_plus_one_deep():
    part = block() - fasten(Pos(0, 0, 10) * Rot(180, 0, 0), "M3", "insert")
    # 5.7 long + 1: the pocket ends 6.7 down from the top, and solid below that.
    assert not part.is_inside(Vector(0, 0, 3.5))
    assert part.is_inside(Vector(0, 0, 3.0))


@pytest.mark.parametrize("at", [Pos(0, 0, 10) * Rot(180, 0, 0), Pos(20, 0, 5) * Rot(0, -90, 0)])
def test_the_mouth_is_relieved_past_the_insert_in_the_bag(at):
    # A 5.4 wide insert, wider than the common M3: the cone follows it, up or sideways.
    from nurb import holes

    part = block() - fasten(at, "M3", "insert", insert_dia=5.0, insert_length=4)
    reach = 5.4 / 2 + holes.INSERT_RELIEF
    assert not part.is_inside((at * Pos(0, reach - 0.1, 0.05)).position)
    assert part.is_inside((at * Pos(0, reach + 0.1, 0.05)).position)


def test_an_insert_set_from_the_bed_side_is_not_called_a_bevel(tmp_path):
    from nurb.checks import run

    (tmp_path / "parts").mkdir()
    path = tmp_path / "parts" / "foot.py"
    path.write_text(
        "from nurb import *\n\n@part\ndef foot(polished=False, draft=False):\n"
        "    body = Box(40, 20, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))\n"
        "    body = body - fasten((8, 0, 0), 'M3', 'insert')\n"
        "    return body.chamfer(1.0, None, body.edges().group_by(Axis.Y)[0].group_by(Axis.Z)[0]) if polished else body\n"
    )
    assert run(builder.build(path)[0]) == []
    # A real bevel on the bed beside it still is one.
    assert [f.rule for f in run(builder.build(path, overrides={"polished": True})[0])] == ["bed_bevel"]


def test_a_small_sideways_hole_stays_round():
    # A 4mm insert hole into the +x end face: no roof, the crown is the circle's.
    # Up to 16mm a sideways hole is round; bigger ones are covered in test_bearings.
    part = block() - fasten(Pos(20, 0, 5) * Rot(0, -90, 0), "M3", "insert")
    r = 4.0 / 2
    assert not part.is_inside(Vector(18, 0, 5 + r - 0.1))
    assert part.is_inside(Vector(18, 0, 5 + r + 0.1))
    assert part.is_inside(Vector(18, 0.38 * r, 5 + 0.975 * r))  # where a roof would have cut


def test_a_screw_hole_needs_the_screw_length():
    with pytest.raises(ValueError, match="screw=<length in mm>"):
        fasten((0, 0, 0), "M3", "counterbore", depth=10)
    with pytest.raises(ValueError, match="no size"):
        fasten((0, 0, 0), "M7", "insert")


def test_the_hardware_is_recorded_only_inside_a_build():
    fasten((0, 0, 0), "M3", "insert")  # outside a build: nowhere to record, no error
    token = HARDWARE.set([])
    try:
        fasten((0, 0, 0), "M3", "insert")
        fasten((5, 0, 0), "M3", "insert")
        fasten((0, 0, 0), "M4", "countersink", depth=6, screw=12)
        rows = bill(HARDWARE.get())
    finally:
        HARDWARE.reset(token)
    assert [(r["name"], r["count"]) for r in rows] == [
        ("M4 × 12 mm flat-head screw", 1),
        ("M3 × 5.7 mm heat-set insert", 2),
    ]


def test_the_bag_numbers_size_the_insert():
    token = HARDWARE.set([])
    try:
        part = block() - fasten(Pos(0, 0, 10) * Rot(180, 0, 0), "M4", "insert", insert_dia=5.6, insert_length=6)
        (spec, _), = HARDWARE.get()
    finally:
        HARDWARE.reset(token)
    assert spec["length"] == 6 and spec["od"] >= 6.0
    assert not part.is_inside(Vector(2.7, 0, 9))  # 5.6 across
    assert part.is_inside(Vector(0, 0, 2.5))  # 7 deep, not 9.1


def test_names_are_built_from_the_numbers():
    assert hardware_name(dict(kind="screw", size="M3", length=10.0, head="socket")) == "M3 × 10 mm socket-head screw"
    assert hardware_name(dict(kind="nut", size="M5")) == "M5 hex nut"


PART = '''
from nurb import *

@part
def bracket(draft=False):
    body = Box(40, 20, 8, align=(Align.CENTER, Align.CENTER, Align.MIN))
    for x in (-12, 12):
        body = body - fasten(Pos(x, 0, 8) * Rot(180, 0, 0), "M3", "insert")
    return body.fillet(0.5, body.edges().group_by()[-1]) if not draft else body
'''

ASSEMBLY = '''
from nurb import *

@assembly
def pair():
    return Pos(100, 0, 0) * use("bracket"), Pos(-100, 0, 0) * use("bracket")
'''


def test_a_part_draws_its_hardware_and_an_assembly_carries_it(tmp_path):
    parts = tmp_path / "parts"
    parts.mkdir()
    (parts / "bracket.py").write_text(PART)
    (parts / "pair.py").write_text(ASSEMBLY)

    # A fillet after the cuts rebuilds the shape, and the hardware survives it.
    shape, *_ = builder.build(parts / "bracket.py")
    scene = trimesh.load(io.BytesIO(builder.to_glb(shape)), file_type="glb")
    assert "hardware-brass" in scene.geometry
    assert bill(builder.placed_hardware(shape))[0]["count"] == 2

    pair, *_ = builder.build(parts / "pair.py")
    placed = builder.placed_hardware(pair)
    assert len(placed) == 4
    xs = sorted(round(at.position.X) for _, at in placed)
    assert xs == [-112, -88, 88, 112]


def test_hardware_follows_a_part_that_moves_its_finished_body(tmp_path):
    from nurb.checks import run

    parts = tmp_path / "parts"
    parts.mkdir()
    (parts / "moved.py").write_text(
        "from nurb import *\n\n@part\ndef moved(draft=False):\n"
        "    body = Box(12, 12, 10) - fasten(Pos(0, 0, 5) * Rot(180, 0, 0), 'M3', 'insert')\n"
        "    return Pos(30, 0, 0) * body\n"
    )
    shape, *_ = builder.build(parts / "moved.py")
    ((_, at),) = builder.placed_hardware(shape)
    assert round(at.position.X) == 30
    assert not [f for f in run(shape) if f.rule == "insert_wall"]


def test_a_saved_insert_sizes_the_pocket(tmp_path, monkeypatch):
    from nurb import workshop

    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    workshop.save_hardware({"kind": "insert", "size": "M4", "length": 6, "od": 6})
    token = HARDWARE.set([])
    try:
        part = block() - fasten(Pos(0, 0, 10) * Rot(180, 0, 0), "M4", "insert")
        (spec, _), = HARDWARE.get()
    finally:
        HARDWARE.reset(token)
    assert (spec["length"], spec["od"]) == (6.0, 6.0)
    assert not part.is_inside(Vector(2.7, 0, 9))  # 5.6 across, 0.4 under the 6
    assert part.is_inside(Vector(2.9, 0, 9))
    # Kept out of config.toml, where an older engine would read it as a check setting.
    from nurb.checks import global_file

    assert not global_file().exists()


def test_a_screw_that_bottoms_out_in_its_insert_is_found(tmp_path):
    from nurb.checks import run

    parts = tmp_path / "parts"
    parts.mkdir()
    (parts / "post.py").write_text(
        "from nurb import *\n\n@part\ndef post(draft=False):\n"
        "    body = Box(12, 12, 20, align=(Align.CENTER, Align.CENTER, Align.MIN))\n"
        "    return body - fasten(Pos(0, 0, 20) * Rot(180, 0, 0), 'M3', 'insert', insert_length=4, insert_dia=4.6)\n"
    )
    (parts / "lid.py").write_text(
        "from nurb import *\n\n@part\ndef lid(screw=10.0, draft=False):\n"
        "    body = Box(12, 12, 4, align=(Align.CENTER, Align.CENTER, Align.MIN))\n"
        "    return body - fasten(Pos(0, 0, 4) * Rot(180, 0, 0), 'M3', 'countersink', depth=5, screw=screw)\n"
    )
    (parts / "pair.py").write_text(
        "from nurb import *\n\n@assembly\ndef pair(screw=10.0):\n"
        "    return use('post'), Pos(0, 0, 20) * use('lid', screw=screw)\n"
    )
    long, *_ = builder.build(parts / "pair.py")
    (found,) = [f for f in run(long) if f.rule == "screw_fit"]
    assert "bottoms out" in found.message and "M3 × 8 mm screw fits" in found.message
    short, *_ = builder.build(parts / "pair.py", overrides={"screw": 5.0})
    (found,) = [f for f in run(short) if f.rule == "screw_fit"]
    assert "reaches only 1.0mm" in found.message and "M3 × 8 mm screw reaches" in found.message
    right, *_ = builder.build(parts / "pair.py", overrides={"screw": 8.0})
    assert not [f for f in run(right) if f.rule == "screw_fit"]
    # Two of the same pair: one finding that says how many, not the same line twice.
    (parts / "two.py").write_text(
        "from nurb import *\n\n@assembly\ndef two():\n"
        "    return use('post'), Pos(0, 0, 20) * use('lid'), Pos(30, 0, 0) * use('post'), Pos(30, 0, 20) * use('lid')\n"
    )
    two, *_ = builder.build(parts / "two.py")
    (found,) = [f for f in run(two) if f.rule == "screw_fit"]
    assert found.message.endswith("2 screws have the same problem.")


def test_an_insert_near_the_edge_wants_more_wall():
    from nurb.checks import run

    token = HARDWARE.set([])
    try:
        thin = Box(7, 7, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))
        thin = thin - fasten(Pos(0, 0, 10) * Rot(180, 0, 0), "M3", "insert")
        thin._nurb_hardware = builder.Hardware(HARDWARE.get())
    finally:
        HARDWARE.reset(token)
    assert [f.rule for f in run(thin, only=["insert_wall"])] == ["insert_wall"]
    token = HARDWARE.set([])
    try:
        boss = Box(9, 9, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))
        boss = boss - fasten(Pos(0, 0, 10) * Rot(180, 0, 0), "M3", "insert")
        boss._nurb_hardware = builder.Hardware(HARDWARE.get())
    finally:
        HARDWARE.reset(token)
    assert run(boss, only=["insert_wall"]) == []


def test_saving_hardware_rebuilds_the_parts_that_placed_some(tmp_path, monkeypatch):
    from nurb import db, engine_run, workshop

    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    conn = db.connect()
    project = db.create_project(conn, "posts")
    post = db.create_part(conn, project, "post", (
        "from nurb import *\n\n@part\ndef post(draft=False):\n"
        "    return Box(12, 12, 20) - fasten(Pos(0, 0, 10) * Rot(180, 0, 0), 'M3', 'insert')\n"
    ))
    plain = db.create_part(conn, project, "plain", "from nurb import *\n\n@part\ndef plain(draft=False):\n    return Box(5, 5, 5)\n")
    engine_run.run_build(conn, post)
    engine_run.run_build(conn, plain)
    while engine_run.take_rebuild():
        pass
    workshop.save_hardware({"kind": "insert", "size": "M3", "length": 4, "od": 5})
    engine_run.rebuild_fastened(conn)
    assert engine_run.take_rebuild() == post
    assert engine_run.take_rebuild() is None


def test_a_rim_chamfer_and_a_sideways_roof_are_not_missing_wall(tmp_path):
    from nurb.checks import run

    parts = tmp_path / "parts"
    parts.mkdir()
    (parts / "polished.py").write_text(
        "from nurb import *\n\n@part\ndef polished(draft=False):\n"
        "    body = Box(30, 30, 15, align=(Align.CENTER, Align.CENTER, Align.MIN))\n"
        "    body = body - fasten(Pos(0, 0, 15) * Rot(180, 0, 0), 'M3', 'insert')\n"
        "    keep = body.edges().filter_by(lambda e: e.bounding_box().min.Z > 0)\n"
        "    return polish(body, keep, 1.0)\n"
    )
    (parts / "side.py").write_text(
        "from nurb import *\n\n@part\ndef side(draft=False):\n"
        "    body = Box(40, 60, 30, align=(Align.CENTER, Align.CENTER, Align.MIN))\n"
        "    for y, size in ((-18, 'M3'), (0, 'M4'), (18, 'M5')):\n"
        "        body = body - fasten(Pos(20, y, 15) * Rot(0, -90, 0), size, 'insert')\n"
        "    return body\n"
    )
    for name in ("polished", "side"):
        shape, *_ = builder.build(parts / f"{name}.py")
        assert not [f.message for f in run(shape) if f.rule == "insert_wall"], name


def test_a_nested_assembly_and_a_split_part_keep_their_hardware_in_place(tmp_path):
    from nurb import pieces

    parts = tmp_path / "parts"
    parts.mkdir()
    (parts / "bracket.py").write_text(PART)
    (parts / "pair.py").write_text(ASSEMBLY)
    (parts / "outer.py").write_text("from nurb import *\n\n@assembly\ndef outer():\n    return Pos(0, 50, 0) * use('pair')\n")
    outer, *_ = builder.build(parts / "outer.py")
    assert {round(at.position.Y) for _, at in builder.placed_hardware(outer)} == {50}

    (parts / "long.py").write_text(
        "from nurb import *\n\n@part\ndef long(draft=False):\n"
        "    body = Box(300, 20, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))\n"
        "    return Pos(0, 0, 5) * (body - fasten(Pos(140, 0, 10) * Rot(180, 0, 0), 'M3', 'insert'))\n"
    )
    shape, *_ = builder.build(parts / "long.py")
    before = [at.position.Z for _, at in builder.placed_hardware(shape)]
    split = pieces.apply(shape, (180, 180, 180))
    assert [at.position.Z for _, at in builder.placed_hardware(split)] == before == [15]
