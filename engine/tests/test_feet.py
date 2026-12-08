"""rubber_feet(): bumper recesses counted as hardware, TPU pads as their own body, and the refusals."""

import io
import pathlib

from build123d import Align, Box, Cylinder, Vector
import pytest
import trimesh

from nurb import builder, rubber_feet
from nurb.checks import run
from nurb.color import bodies
from nurb.holes import HARDWARE, bill

TRAY = pathlib.Path(__file__).parents[1] / "examples" / "feet" / "parts" / "desk_tray.py"


def block():
    return Box(60, 40, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))


def test_bumpers_sit_in_corner_recesses_and_are_counted():
    token = HARDWARE.set([])
    try:
        part = rubber_feet(block(), "12.7x3.6")
        rows = bill(HARDWARE.get())
    finally:
        HARDWARE.reset(token)
    # 2mm in from the edge plus the radius: centered 8.35 in from each side.
    x, y = 30 - 8.35, 20 - 8.35
    assert not part.is_inside(Vector(x, y, 1.3))  # 13.2 across, 1.4 deep
    assert part.is_inside(Vector(x, y, 1.5))
    assert not part.is_inside(Vector(x + 6.5, y, 0.5))
    assert part.is_inside(Vector(x + 6.7, y, 0.5))
    assert part.is_inside(Vector(0, 0, 0.5))
    assert rows == [{"kind": "bumper", "size": "12.7x3.6", "name": "12.7 × 3.6 mm rubber bumper", "count": 4}]


def test_tpu_pads_are_their_own_body_level_with_the_bottom():
    part = rubber_feet(block(), "8x2.8", kind="tpu", color="#2B2B2B")
    found = bodies(part)
    assert [c for c, _ in found] == [None, "#2b2b2b"]
    pads = found[1][1]
    assert len(pads.solids()) == 4
    assert pads.bounding_box().min.Z == pytest.approx(0)
    assert pads.bounding_box().max.Z == pytest.approx(1.2)
    assert part.bounding_box().min.Z == pytest.approx(0)


def test_a_foot_off_the_bottom_face_is_refused_and_one_on_it_is_not():
    disc = Cylinder(30, 5, align=(Align.CENTER, Align.CENTER, Align.MIN))
    with pytest.raises(ValueError, match="does not sit wholly on the bottom face"):
        rubber_feet(disc, "12.7x3.6")
    rubber_feet(disc, "12.7x3.6", at=[(20, 0), (-10, 17), (-10, -17)])


def test_a_floor_too_thin_over_the_recess_is_refused_and_a_thick_one_is_not():
    thin = Box(60, 40, 2.2, align=(Align.CENTER, Align.CENTER, Align.MIN))
    with pytest.raises(ValueError, match="floor"):
        rubber_feet(thin, "12.7x3.6")  # 1.4 deep leaves 0.8
    rubber_feet(Box(60, 40, 2.4, align=(Align.CENTER, Align.CENTER, Align.MIN)), "12.7x3.6")


def test_bumper_recesses_keep_the_colors_the_part_already_has():
    from nurb import add_color

    two_tone = add_color(block(), "#ff0000", Box(10, 10, 20, align=(Align.CENTER, Align.CENTER, Align.MIN)))
    found = bodies(rubber_feet(two_tone, "8x2.8"))
    assert [c for c, _ in found] == [None, "#ff0000"]


def test_feet_the_part_would_tip_off_are_refused():
    with pytest.raises(ValueError, match="tip off"):
        rubber_feet(block(), "8x2.8", at=[(20, 10), (25, -10), (15, -10)])
    with pytest.raises(ValueError, match="three or more"):
        rubber_feet(block(), "8x2.8", at=[(20, 10), (-20, 10)])


def test_sizes_and_kinds_are_refused_with_what_to_write():
    with pytest.raises(ValueError, match='"12.7x3.6"'):
        rubber_feet(block(), "M3")
    with pytest.raises(ValueError, match="bumper"):
        rubber_feet(block(), "8x2.8", kind="felt")
    with pytest.raises(ValueError, match="too small"):
        rubber_feet(Box(10, 10, 5), "12.7x3.6")


@pytest.mark.parametrize("feet", ["Stick-on bumpers", "Printed TPU", "None"])
def test_the_example_tray_builds_clean_with_every_kind_of_foot(feet):
    shape, *_ = builder.build(TRAY, overrides={"feet": feet})
    assert len(shape.solids()) == 1
    assert [f for f in run(shape) if f.severity == "fail"] == []
    scene = trimesh.load(io.BytesIO(builder.to_glb(shape)), file_type="glb")
    names = set(scene.geometry)
    assert ("hardware-steel" in names) == (feet == "Stick-on bumpers")
    assert any(n.startswith("color-2b2b2b") for n in names) == (feet == "Printed TPU")


def test_a_bumper_is_saved_by_its_size(tmp_path, monkeypatch):
    from nurb import workshop

    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    (saved,) = workshop.save_hardware({"kind": "bumper", "size": "12.7 x 3.6mm"})
    assert saved == {"kind": "bumper", "size": "12.7x3.6", "name": "12.7 × 3.6 mm rubber bumper", "count": 0}
    with pytest.raises(ValueError, match="no bumper size"):
        workshop.save_hardware({"kind": "bumper", "size": "big"})
