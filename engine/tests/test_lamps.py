"""Lamps: the socket's pipe hole, the bulb drawn and kept clear of, shades, and the puck pocket."""

import pathlib

from build123d import Align, Box, Cylinder, Pos, Vector
import pytest

from nurb import builder, lamp_bulb, lamp_puck, lamp_shade, lamp_socket
from nurb.builder import placed_hardware
from nurb.checks import from_card, run
from nurb.holes import HARDWARE, bill, hardware_solid
from nurb.lamps import BULBS, bulb_findings, shade_fitter

PARTS = pathlib.Path(__file__).parents[1] / "examples" / "lamps" / "parts"
SEATED = (Align.CENTER, Align.CENTER, Align.MIN)


def solid_at(mesh, point):
    """True when a Mesh has plastic at `point`: a speck there keeps some volume."""
    return (mesh & Pos(*point) * Box(0.2, 0.2, 0.2)).volume > 1e-4


def block():
    return Box(60, 60, 20, align=SEATED)


@pytest.mark.parametrize("socket,bulb,across", [("E26", "A19", 10.29), ("E12", "B10", 10.29), ("E27", "A60", 10.0), ("B22", "A60", 10.0), ("GU10", "MR16", 10.0)])
def test_the_pipe_hole_is_the_socket_standard_pipe_plus_the_clearance(socket, bulb, across):
    part = block() - lamp_socket(Pos(0, 0, 20), bulb, socket=socket, depth=8, clearance=0.4)
    edge = (across + 0.4) / 2
    assert not part.is_inside(Vector(edge - 0.02, 0, 19))
    assert part.is_inside(Vector(edge + 0.02, 0, 19))
    assert not part.is_inside(Vector(0, 0, 12.5))  # 8 deep
    assert part.is_inside(Vector(0, 0, 11.5))


def test_a_bulb_and_socket_that_do_not_go_together_are_refused_with_what_does():
    with pytest.raises(ValueError, match="E14 socket takes C35"):
        lamp_socket((0, 0, 0), "A19", socket="E14")
    with pytest.raises(ValueError, match="A19"):
        lamp_socket((0, 0, 0), "PAR38")


def test_the_list_names_the_socket_pipe_and_bulb_and_says_how_to_stay_safe():
    token = HARDWARE.set([])
    try:
        block() - lamp_socket(Pos(0, 0, 20), "A60", socket="B22")
        rows = bill(HARDWARE.get())
    finally:
        HARDWARE.reset(token)
    assert [r["name"] for r in rows] == ["B22 lamp socket and cord set, on M10x1 pipe", "A60 LED bulb"]
    assert "UL listed or CE marked" in rows[0]["note"]
    assert "LED only" in rows[1]["note"] and "PLA" in rows[1]["note"]


@pytest.mark.parametrize("bulb", sorted(BULBS))
def test_every_bulb_draws_as_one_solid_its_named_size(bulb):
    solid = hardware_solid(dict(kind="bulb", size=bulb))
    box = solid.bounding_box()
    assert solid.is_valid and len(solid.solids()) == 1
    assert box.size.X == pytest.approx(BULBS[bulb]["dia"], abs=0.5)
    assert box.size.Z == pytest.approx(BULBS[bulb]["length"], abs=0.5)


def test_plastic_near_the_bulb_warns_and_plastic_well_clear_does_not():
    def findings(across):
        token = HARDWARE.set([])
        try:
            tube = Cylinder(across / 2, 120, align=SEATED) - Cylinder(across / 2 - 2, 120, align=SEATED)
            lamp_bulb(Pos(0, 0, 0), "A19")
            return bulb_findings(tube, HARDWARE.get())
        finally:
            HARDWARE.reset(token)

    close = findings(90)  # 43 mm from the middle, 13 from the 30 mm bulb
    assert [f.rule for f in close] == ["bulb_clearance"] and "13mm" in close[0].message
    assert findings(110) == []  # 23 mm of air


def test_a_ring_fitter_will_not_guess_its_hole():
    with pytest.raises(ValueError, match="measured"):
        shade_fitter(80, "ring")
    spider = shade_fitter(80, "spider")
    assert not spider.is_inside(Vector(3.3, 0, 1.5))  # the 6.8 mm hole over the harp's 1/4-27 stud
    assert spider.is_inside(Vector(3.6, 0, 1.5))


def test_a_plain_shade_is_one_solid_with_its_fitter_on_the_bed():
    shade = lamp_shade(100, 120, 80, count=12, hole=38.5)
    assert len(shade.solids()) == 1 and shade.is_valid
    assert shade.bounding_box().min.Z == pytest.approx(0, abs=1e-3)
    assert shade.is_inside(Vector(22, 0, 1.5))  # the hub round the 38.5 hole, and a spoke
    assert not shade.is_inside(Vector(19, 0, 1.5))
    assert shade.is_inside(Vector(40, 0, 1.5))


@pytest.mark.parametrize("pattern", ["ribs", "waves", "holes"])
def test_a_patterned_shade_is_one_closed_mesh_with_its_fitter(pattern):
    shade = lamp_shade(100, 120, 80, pattern=pattern, count=12, hole=38.5)
    plain = lamp_shade(100, 120, 80, count=12, hole=38.5)
    assert type(shade).__name__ == "Mesh" and shade.trimesh.is_watertight and len(shade.bodies()) == 1
    assert solid_at(shade, (22, 0, 1.5)) and solid_at(shade, (40, 0, 1.5))
    assert not solid_at(shade, (19, 0, 1.5))
    # Ribs add plastic over the plain wall and holes take it away.
    assert (shade.volume > plain.volume) == (pattern != "holes")


def test_twisting_the_ribs_keeps_the_wall_as_thick():
    ribs = lamp_shade(100, 120, 80, pattern="ribs", fitter="none")
    waves = lamp_shade(100, 120, 80, pattern="waves", fitter="none")
    assert waves.volume == pytest.approx(ribs.volume, rel=0.01)


def test_a_vase_shade_is_one_solid_and_refuses_a_fitter():
    with pytest.raises(ValueError, match="vase"):
        lamp_shade(100, 80, 80, vase=True)
    assert lamp_shade(100, 80, 80, fitter="none", vase=True).volume > 0
    assert lamp_shade(100, 80, 80, pattern="waves", fitter="none", vase=True).trimesh.is_watertight


def test_the_puck_pocket_is_the_kit_listed_size_plus_slack():
    part = Cylinder(45, 16, align=SEATED) - lamp_puck(Pos(0, 0, 16))
    assert not part.is_inside(Vector(0, 29.6, 10))  # 59.4 across
    assert part.is_inside(Vector(0, 29.8, 10))
    assert part.is_inside(Vector(0, 20, 7.7))  # 8.2 deep: the floor


def test_a_mesh_shade_too_close_to_its_bulb_warns():
    shape = builder.build(PARTS / "table_lamp_shade.py", overrides={"bottom": 110.0, "top": 90.0})[0]
    assert [f.rule for f in run(shape)] == ["bulb_clearance"]


@pytest.mark.parametrize("name", ["table_lamp_base", "table_lamp_shade", "table_lamp_base_fit_test", "night_light_base", "night_light_shade"])
def test_every_lamp_example_builds_and_reports_clean(name):
    shape = builder.build(PARTS / f"{name}.py")[0]
    assert run(shape, from_card(PARTS / f"{name}.py")) == []


def test_the_base_draws_its_socket_and_bulb_above_the_pipe_hole():
    shape = builder.build(PARTS / "table_lamp_base.py")[0]
    kinds = {spec["kind"]: at.position for spec, at in placed_hardware(shape)}
    assert kinds["lamp_socket"].Z == pytest.approx(90)
    assert kinds["bulb"].Z == pytest.approx(90 + 58 - 22)
    assert not shape.is_inside(Vector(0, 0, 88))  # the pipe goes through the top


def test_the_fit_test_is_the_base_own_pipe_hole():
    base = builder.build(PARTS / "table_lamp_base.py")[0]
    coupon = builder.build(PARTS / "table_lamp_base_fit_test.py")[0]
    for x in (5.3, 5.4, 6.0):
        assert coupon.is_inside(Vector(x, 0, 86)) == base.is_inside(Vector(x, 0, 86))


def test_a_bulb_drawn_in_a_shade_is_not_listed_again():
    token = HARDWARE.set([])
    try:
        lamp_bulb(Pos(0, 0, 0), "A19")
        assert bill(HARDWARE.get()) == []
    finally:
        HARDWARE.reset(token)


def test_an_a60_on_b22_is_drawn_from_the_b22_cap():
    e27 = hardware_solid(dict(kind="bulb", size="A60", socket="E27")).bounding_box()
    b22 = hardware_solid(dict(kind="bulb", size="A60", socket="B22")).bounding_box()
    assert e27.size.Z == pytest.approx(b22.size.Z)  # the same bulb, on a different neck


def test_a_mesh_shade_moved_after_its_bulb_carries_the_bulb_with_it(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "moved.py").write_text(
        "from nurb import *\n\n\n@part\ndef moved(pattern='ribs'):\n"
        "    shade = lamp_shade(170, 180, 120, pattern=pattern, fitter='spider')\n"
        "    lamp_bulb(Pos(0, 0, -12))\n"
        "    return Pos(0, 0, 100) * shade\n"
    )
    for pattern in ("plain", "ribs"):
        shape = builder.build(tmp_path / "parts" / "moved.py", overrides={"pattern": pattern})[0]
        assert [round(at.position.Z, 3) for _, at in placed_hardware(shape)] == [88.0]
        assert run(shape) == []
