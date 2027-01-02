"""zip_tie_slot(), zip_tie_anchor() and cable_clip(): sized by the tie, counted, and checked."""

import io

from build123d import Align, Box, Cylinder, Pos, Rot, Vector
import pytest
import trimesh

from nurb import builder, cable_clip, ties, zip_tie_anchor, zip_tie_slot
from nurb.checks import run
from nurb.holes import HARDWARE, bill


def plate(width=30, length=60, thick=3):
    return Box(width, length, thick, align=(Align.CENTER, Align.CENTER, Align.MIN))


def placed(make):
    token = HARDWARE.set([])
    try:
        shape = make()
        return shape, list(HARDWARE.get())
    finally:
        HARDWARE.reset(token)


def test_a_slot_goes_through_and_fits_the_strap_with_room():
    part = plate() - zip_tie_slot(Pos(0, 0, 3) * Rot(180, 0, 0), 3, width=3.6)
    # 3.6 wide plus 1 along y, 1.2 thick plus 1 across x, all the way through.
    assert not part.is_inside(Vector(0, 2.25, 1.5)) and part.is_inside(Vector(0, 2.35, 1.5))
    assert not part.is_inside(Vector(1.05, 0, 0.1)) and part.is_inside(Vector(1.15, 0, 1.5))


def test_a_pair_sits_either_side_of_the_cable_and_counts_one_tie():
    part, ties = placed(lambda: plate() - zip_tie_slot(Pos(0, 0, 3) * Rot(180, 0, 0), 3, width="4.8", cable=8))
    assert part.is_inside(Vector(0, 0, 1.5))  # under the cable stays solid
    assert not part.is_inside(Vector(5.7, 0, 1.5)) and not part.is_inside(Vector(-5.7, 0, 1.5))
    assert [(r["name"], r["count"]) for r in bill(ties)] == [("4.8 mm zip tie", 1)]


def test_an_anchor_bridges_a_tunnel_the_strap_runs_through():
    part, ties = placed(lambda: plate() + zip_tie_anchor(Pos(0, 0, 3), width=2.5))
    assert not part.is_inside(Vector(0, 0, 3.5))  # the tunnel, 2mm tall over the face
    assert part.is_inside(Vector(0, 0, 5.5))  # the roof over it
    assert part.is_inside(Vector(0, 2.7, 3.5))  # a leg beside it
    assert bill(ties)[0]["name"] == "2.5 mm zip tie"
    assert not [f for f in run(part) if f.rule in ("overhang", "min_wall")]


def test_an_anchor_on_a_side_wall_stands_out_of_it():
    wall = Box(10, 30, 40, align=(Align.MIN, Align.CENTER, Align.MIN))
    part = wall + zip_tie_anchor(Pos(0, 0, 20) * Rot(0, -90, 0))
    assert part.volume > wall.volume + 50
    assert part.bounding_box().min.X < -3
    assert not [f for f in run(part) if f.rule in ("overhang", "min_wall")]


def test_a_thick_ring_keeps_the_wall_face_flat():
    assert cable_clip(6, wall=3.0, base="adhesive").bounding_box().min.Y == pytest.approx(0)


def test_widths_that_are_not_sold_are_refused_with_the_ones_that_are():
    with pytest.raises(ValueError, match="2.5, 3.6, 4.8, 7.6"):
        zip_tie_slot((0, 0, 0), 3, width=3)
    with pytest.raises(ValueError, match="depth"):
        zip_tie_slot((0, 0, 0), 0)


def test_a_slot_near_the_edge_warns_the_tie_tears_out():
    near = Pos(13.5, 0, 3) * Rot(180, 0, 0)
    part, ties = placed(lambda: plate() - zip_tie_slot(near, 3))
    part._nurb_hardware = builder.Hardware(ties)
    (found,) = [f for f in run(part) if f.rule == "zip_tie_wall"]
    assert "tear it out" in found.message


def test_a_slot_with_room_around_it_does_not_warn():
    part, ties = placed(lambda: plate() - zip_tie_slot(Pos(0, 0, 3) * Rot(180, 0, 0), 3, cable=6))
    part._nurb_hardware = builder.Hardware(ties)
    assert not [f for f in run(part) if f.rule == "zip_tie_wall"]


def test_a_clip_opens_narrower_than_its_cable_so_it_snaps_on():
    clip = cable_clip(6, base="adhesive")
    middle = 2.4 + 3
    assert not clip.is_inside(Vector(0, middle, 4))  # the cable's place
    assert not clip.is_inside(Vector(0, middle + 3.5, 4))  # the opening, 4.5 wide
    assert clip.is_inside(Vector(2.6, middle + 3.6, 4))  # an arm past the opening's edge
    assert clip.bounding_box().min.Y == pytest.approx(0)


@pytest.mark.parametrize("material", ["pla", "petg"])
@pytest.mark.parametrize("cable", [2, 3, 6, 10, 15, 25])
def test_a_clip_for_its_plastic_takes_a_cable_that_doesnt_give(cable, material):
    """Its arms stay within what the plastic takes again and again, and the cable lies between them with room, under both lips."""
    from nurb import checks
    from nurb.snaps import SNAPS, strain, strain_limit

    token = SNAPS.set([])
    try:
        clip = cable_clip(float(cable), base="adhesive", material=material)
        clip._nurb_snaps = list(SNAPS.get())
    finally:
        SNAPS.reset(token)
    limit = strain_limit(material, often=True)[0]
    assert [strain(spec) <= limit + 1e-9 for spec, _ in clip._nurb_snaps] == [True, True]
    assert len(clip.solids()) == 1 and clip.bounding_box().min.Y == pytest.approx(0)
    assert [f for f in checks.run(clip, checks.Context(material=material)) if f.rule.startswith("snap")] == []
    lip, _, middle = ties._arms(cable, material)
    wire = lambda up: Pos(0, 2.4 + middle + up, 0) * Cylinder(cable / 2, 30, align=(Align.CENTER, Align.CENTER, Align.CENTER))  # noqa: E731
    assert (getattr(clip & wire(0.01), "volume", 0) or 0) < 1e-3
    assert (clip & wire(2 * ties.ROOM + 0.3)).volume > 0, "it would fall out"
    # The marks that the page points at are the tops of the two lips.
    for spec, at in clip._nurb_snaps:
        x, y, _ = (at * Pos(*spec["mark"])).position
        assert abs(x) == pytest.approx(cable / 2 - lip) and clip.is_inside(Vector(x * 1.02 + (0.05 if x > 0 else -0.05), y, 4))


def test_a_clip_in_another_plastic_than_it_was_made_for_says_what_to_do():
    from nurb import checks
    from nurb.snaps import SNAPS

    token = SNAPS.set([])
    try:
        clip = cable_clip(6, base="adhesive", material="petg")
        clip._nurb_snaps = list(SNAPS.get())
    finally:
        SNAPS.reset(token)
    found = [f for f in checks.run(clip, checks.Context(material="pla")) if f.rule == "snap_strain"]
    assert len(found) == 2 and "give cable_clip() the material" in found[0].message


def test_a_clip_from_before_1_62_is_the_ring_it_was():
    """The numbers are 1.61's own."""
    assert cable_clip(6, base="adhesive").volume == pytest.approx(550.3466623151157, abs=1e-3)
    assert cable_clip(6).volume == pytest.approx(538.1565756698166, abs=1e-3)


def test_a_screwed_clip_counts_its_screw_and_refuses_a_head_too_wide():
    clip, held = placed(lambda: cable_clip(5, base="screw", screw="M3"))
    assert [r["name"] for r in bill(held)] == ["M3 × 12 mm socket-head screw"]
    with pytest.raises(ValueError, match="width at least"):
        cable_clip(5, width=6, screw="M4")
    with pytest.raises(ValueError, match="adhesive"):
        cable_clip(5, base="glue")


def test_a_built_part_draws_its_ties(tmp_path):
    parts = tmp_path / "parts"
    parts.mkdir()
    (parts / "strap.py").write_text(
        "from nurb import *\n\n@part\ndef strap(draft=False):\n"
        "    body = Box(30, 40, 3, align=(Align.CENTER, Align.CENTER, Align.MIN))\n"
        "    body -= zip_tie_slot(Pos(0, 0, 3) * Rot(180, 0, 0), 3, cable=6)\n"
        "    return body + zip_tie_anchor(Pos(0, 12, 3))\n"
    )
    shape, *_ = builder.build(parts / "strap.py")
    scene = trimesh.load(io.BytesIO(builder.to_glb(shape)), file_type="glb")
    assert "hardware-steel" in scene.geometry
    assert [(r["name"], r["count"]) for r in bill(builder.placed_hardware(shape))] == [("3.6 mm zip tie", 2)]


def test_a_zip_tie_is_saved_by_its_width(tmp_path, monkeypatch):
    from nurb import workshop

    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    (saved,) = workshop.save_hardware({"kind": "zip_tie", "size": "3.6mm", "length": 150})
    assert saved == {"kind": "zip_tie", "size": "3.6", "name": "3.6 mm zip tie", "count": 0}
    with pytest.raises(ValueError, match="no zip tie"):
        workshop.save_hardware({"kind": "zip_tie", "size": "M3"})


@pytest.mark.parametrize(
    "name, overrides",
    [("desk_clip", {}), ("desk_clip", {"base": "Adhesive"}), ("tie_down_plate", {}), ("tie_down_plate", {"tie": "4.8"})],
)
def test_the_examples_build_clean(name, overrides):
    import pathlib

    shape, *_ = builder.build(pathlib.Path(__file__).parents[1] / "examples" / "cables" / "parts" / f"{name}.py", overrides=overrides or None)
    assert [f.rule for f in run(shape) if f.severity == "fail"] == []
