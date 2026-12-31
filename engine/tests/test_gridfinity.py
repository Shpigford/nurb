"""Gridfinity: the spec sizes, a bin seated in a baseplate, the magnets, and checks that leave the spec alone."""

import pathlib

import pytest
from build123d import Align, Box, Pos

from nurb import builder, checks, gridfinity_baseplate, gridfinity_bin
from nurb.registry import Rejected

PARTS = pathlib.Path(__file__).parents[1] / "examples" / "gridfinity" / "parts"
SPEC_RULES = ["bed_bevel", "sliver", "min_wall"]


def built(name, **overrides):
    shape, _, _ = builder.build(PARTS / f"{name}.py", overrides=overrides or None)
    return shape


def size(shape):
    s = shape.bounding_box().size
    return round(s.X, 2), round(s.Y, 2), round(s.Z, 2)


def test_a_bin_is_the_published_size():
    # 41.5 per cell less the half millimetre between neighbours, 7mm units, a 3.8mm lip.
    assert size(gridfinity_bin(2, 1, 3)) == (83.5, 41.5, 24.8)
    assert size(gridfinity_bin(1, 1, 6, lip=False)) == (41.5, 41.5, 42.0)
    foot = (gridfinity_bin(1, 1, 3) & Box(50, 50, 0.02, align=(Align.CENTER, Align.CENTER, Align.MIN))).bounding_box().size
    assert round(foot.X, 1) == 35.6  # 41.5 less the foot's 2.95 inset on each side


def test_a_baseplate_is_the_published_size():
    assert size(gridfinity_baseplate(3, 2)) == (126.0, 84.0, 5.0)
    assert size(gridfinity_baseplate(1, 1, magnets="press")) == (42.0, 42.0, 8.6)


def test_a_bin_has_one_foot_at_every_cell():
    shape = gridfinity_bin(3, 2)
    feet = [face.center() for face in shape.faces() if face.bounding_box().max.Z < 1e-4]
    assert sorted((round(p.X), round(p.Y)) for p in feet) == [
        (x, y) for x in (-42, 0, 42) for y in (-21, 21)
    ]


@pytest.mark.parametrize("magnets", [None, "press"])
def test_a_bin_seats_in_a_baseplate_on_its_bands(magnets):
    # One cell: across a seam the bin's bridge grazes the tip of the knife ridge between
    # sockets by 0.25mm, in the reference implementation too, and no printer makes that tip.
    plate = gridfinity_baseplate(1, 1, magnets=magnets)
    floor = plate.bounding_box().max.Z - 5.0
    # The bin's upper band and the socket's are the same surface, so it rests line to line:
    # lifted 0.02mm it touches nothing.
    seated = Pos(0, 0, floor + 0.02) * gridfinity_bin(1, 1, 3)
    common = seated & plate
    assert (common.volume if common else 0.0) < 1e-3
    # A tenth lower and the bands collide: the fit is the spec's, not loose.
    lower = Pos(0, 0, floor - 0.1) * gridfinity_bin(1, 1, 3)
    assert (lower & plate).volume > 1.0


def test_a_bin_stacks_on_another_bins_lip():
    below = gridfinity_bin(1, 1, 3)
    above = Pos(0, 0, 21.0) * gridfinity_bin(1, 1, 3)
    common = below & above
    assert (common.volume if common else 0.0) < 1e-3


@pytest.mark.parametrize("name", ["bin", "baseplate"])
@pytest.mark.parametrize("magnets", ["None", "Press-fit", "Embedded"])
def test_the_examples_build_with_magnets_in_the_hardware_list(name, magnets):
    shape = built(name, magnets=magnets)
    assert shape.is_valid and len(shape.solids()) == 1
    assert shape._nurb_grid
    placed = builder.placed_hardware(shape)
    cells = 2 if name == "bin" else 6
    assert len(placed) == (0 if magnets == "None" else 4 * cells)
    assert all(spec["size"] == "6x2" for spec, _ in placed)


@pytest.mark.parametrize("name,overrides", [("bin", {}), ("bin", {"magnets": "Embedded", "lip": False}), ("baseplate", {}), ("baseplate", {"magnets": "Embedded"})])
def test_the_spec_geometry_checks_clean(name, overrides):
    found = [f for f in checks.run(built(name, **overrides), only=SPEC_RULES)]
    assert found == []


def test_only_an_enclosed_profile_can_skip_wall_probes(monkeypatch):
    measured = []
    monkeypatch.setitem(checks.RULES, "min_wall", lambda shape, ctx, **kw: measured.append(shape) or [])
    plate = built("baseplate", grid_x=1, grid_y=1)
    checks.run(plate, only=["min_wall"])
    assert not measured
    # Both ends of the bin are exempt, but the walls between them are not.
    bin_part = built("bin", grid_x=1, grid_y=1)
    floor = built("baseplate", grid_x=1, grid_y=1, magnets="Press-fit")
    for shape in (bin_part, floor):
        checks.run(shape, only=["min_wall"])
    assert measured == [bin_part, floor]


def test_embedded_hardware_is_filled_once_for_both_checks_and_the_probes(monkeypatch):
    from nurb import magnets

    part = built("bin", magnets="Embedded")
    fills, walls, ceilings = [], [], []
    fill = magnets.filled

    def record(shape, placed):
        fills.append(fill(shape, placed))
        return fills[-1]

    monkeypatch.setattr(magnets, "filled", record)
    monkeypatch.setitem(checks.RULES, "min_wall", lambda shape, ctx, probe_shape: walls.append((shape, probe_shape)) or [])
    monkeypatch.setitem(checks.RULES, "hole_ceiling", lambda shape, ctx: ceilings.append(shape) or [])
    checks.run(part, only=["min_wall", "hole_ceiling"])
    solid, = fills
    assert solid.volume == pytest.approx(built("bin").volume)
    assert walls == [(solid, solid)]
    assert ceilings == [solid]


def test_a_thin_wall_outside_the_spec_still_warns():
    # A 0.5mm divider standing on the bin's floor is the person's own, and too thin.
    path = PARTS.parent / "thin.py"
    path.write_text(
        "from nurb import *\n\n@part\ndef thin():\n"
        "    return gridfinity_bin(1, 1, 4, lip=False) + Pos(0, 0, 7) * Box(30, 0.5, 15, align=(Align.CENTER, Align.CENTER, Align.MIN))\n"
    )
    try:
        shape, _, _ = builder.build(path)
    finally:
        path.unlink()
    walls = [f for f in checks.run(shape, only=["min_wall"])]
    assert walls and walls[0].value < 0.6


@pytest.mark.parametrize(
    "call,param",
    [
        (lambda: gridfinity_bin(1.5, 1), "grid_x"),
        (lambda: gridfinity_bin(1, 0), "grid_y"),
        (lambda: gridfinity_bin(1, 1, 1), "height_units"),
        (lambda: gridfinity_baseplate(2, 0.5), "grid_y"),
    ],
)
def test_sizes_off_the_grid_are_refused(call, param):
    with pytest.raises(Rejected) as caught:
        call()
    assert caught.value.param == param


def test_an_unknown_magnet_method_is_refused():
    with pytest.raises(ValueError, match="press"):
        gridfinity_bin(1, 1, magnets="glue")


def test_a_foot_and_a_plate_side_by_side_are_still_the_standard(tmp_path):
    """A test print is one square of a plate and a foot to try in it, on one bed. Each was judged without its published
    regions, and got a warning for every slope of its own foot."""
    (tmp_path / "parts").mkdir()
    path = tmp_path / "parts" / "fit_test.py"
    path.write_text(
        "from nurb import *\n\n@part\ndef fit_test(across=84.0):\n"
        "    return print_in_place(gridfinity_bin(1, 1, 2, lip=False), Pos(across, 0, 0) * gridfinity_baseplate(1, 1))\n"
    )
    assert checks.run(builder.build(path)[0]) == []
    # What isn't the standard is still judged: here a slope on the bed that nobody published.
    path.write_text(
        "from nurb import *\nfrom build123d import loft\n\n@part\ndef fit_test():\n"
        "    block = loft([Rectangle(30, 30), Pos(0, 0, 2) * Rectangle(34, 34)]) + Pos(0, 0, 6) * Box(34, 34, 8)\n"
        "    return print_in_place(gridfinity_bin(1, 1, 2, lip=False), Pos(84, 0, 0) * block)\n"
    )
    assert "bed_bevel" in {one.rule for one in checks.run(builder.build(path)[0])}
