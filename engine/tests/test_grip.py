"""Grip textures: a knurl or a patch of ribs is a closed mesh, too fine refuses, draft skips it."""

import math
import pathlib

import numpy as np
import pytest
import trimesh

from nurb import Align, Box, Cylinder, Mesh, Pos, builder, checks, grip_pattern, knurl
from nurb.grip import DRAFT
from nurb.meshpart import ROOT
from nurb.registry import Rejected

PARTS = pathlib.Path(__file__).parents[1] / "examples" / "grips" / "parts"


def radii(mesh):
    v = mesh.trimesh.vertices
    return np.round(np.hypot(v[:, 0], v[:, 1]), 6)


@pytest.mark.parametrize("pattern", ["diamond", "straight"])
def test_a_knurl_is_closed_and_the_size_asked_for(pattern):
    k = knurl(30, 20, pattern=pattern, pitch=2.0, depth=0.6)
    assert k.trimesh.is_watertight and k.volume > 0
    low, high = k.trimesh.bounds
    assert (low[2], high[2]) == pytest.approx((0, 20))
    # Ridges on the diameter asked for, valleys `depth` inside it, and the two cap centres.
    assert set(radii(k)) == {15.0, 14.4, 0.0}


def test_straight_ridges_are_pitch_apart_and_diamonds_cross():
    straight = knurl(30, 20, pattern="straight", pitch=2.0)
    ridges = round(math.pi * 30 / 2.0)
    # Straight ridges run the whole height, so each is one top and one bottom vertex.
    assert (radii(straight) == 15.0).sum() == 2 * ridges
    diamond = knurl(30, 20, pattern="diamond", pitch=2.0)
    tops = diamond.trimesh.vertices[radii(diamond) == 15.0]
    # Diamond tops stagger: each height carries ridges at alternate columns.
    assert len(set(np.round(tops[:, 2], 6))) > 10


@pytest.mark.parametrize("pattern", ["ribs", "hex"])
def test_a_grip_pattern_lays_whole_features_inside_the_patch(pattern):
    g = grip_pattern(40, 30, pattern=pattern, pitch=3.0, depth=0.6)
    low, high = g.trimesh.bounds
    assert low[0] >= -20 - 1e-6 and high[0] <= 20 + 1e-6 and low[1] >= -15 - 1e-6 and high[1] <= 15 + 1e-6
    assert high[2] == pytest.approx(0.6)
    # Whole features are all one size, so a clipped one shows as an odd volume out.
    pieces = g.bodies()
    assert len(pieces) > 1 and len({round(p.volume, 6) for p in pieces}) == 1


def test_a_grip_pattern_fuses_into_the_face_it_sits_on():
    plate = Box(50, 40, 5)
    grown = Mesh(plate) + Pos(0, 0, 2.5) * grip_pattern(40, 30, pattern="hex")
    assert len(grown.bodies()) == 1 and grown.volume > plate.volume


@pytest.mark.parametrize("make", [lambda p: knurl(30, 20, pitch=p), lambda p: grip_pattern(40, 30, pitch=p)])
def test_a_pitch_the_nozzle_cannot_print_is_refused(make):
    assert make(1.6).triangles  # four widths of a 0.4 nozzle prints
    with pytest.raises(Rejected, match="1.6mm or more"):
        make(1.2)


def test_the_finest_pitch_follows_the_project_nozzle(tmp_path):
    (tmp_path / "printer.toml").write_text('nozzle = "0.6"\n')
    token = ROOT.set(tmp_path)
    try:
        with pytest.raises(Rejected, match="2.4mm or more"):
            knurl(30, 20, pitch=2.0)
    finally:
        ROOT.reset(token)


def test_a_small_knurl_is_judged_by_the_pitch_it_builds():
    # Three ridges round a 1mm cylinder are 1.05mm apart, whatever pitch was asked for.
    with pytest.raises(Rejected, match="1.05mm pitch"):
        knurl(1.0, 5, pattern="straight", pitch=2.0, depth=0.2)


def test_an_empty_mesh_on_either_side_is_nothing():
    plate, empty = Mesh(Box(10, 10, 10)), Mesh(trimesh.Trimesh())
    assert (empty + plate).volume == pytest.approx(1000) and (plate - empty).volume == pytest.approx(1000)
    assert (empty - plate).triangles == 0 and (plate & empty).triangles == 0 and (empty & plate).triangles == 0


def test_a_patch_too_small_for_one_feature_is_refused():
    with pytest.raises(Rejected, match="no whole hex"):
        grip_pattern(2, 2, pattern="hex", pitch=3.0)


def test_draft_skips_the_texture():
    token = DRAFT.set(True)
    try:
        smooth = knurl(30, 20)
        # One smooth wall at the knurl's mid depth: 15mm less half of the 2/3mm default.
        assert set(radii(smooth)) == {0.0, round(15 - 1 / 3, 6)}
        assert grip_pattern(40, 30).triangles == 0
        # Adding nothing leaves the part as it was.
        plate = Mesh(Box(10, 10, 10))
        assert (plate + grip_pattern(40, 30)).volume == pytest.approx(1000)
    finally:
        DRAFT.reset(token)


@pytest.mark.parametrize(
    "name,overrides",
    [("knob", {}), ("knob", {"pattern": "straight"}), ("pull_plate", {}), ("pull_plate", {"pattern": "hex"})],
)
def test_the_examples_build_one_clean_piece_and_draft_is_lighter(name, overrides):
    path = PARTS / f"{name}.py"
    full = builder.build(path, overrides or None)[0]
    assert isinstance(full, Mesh) and len(full.bodies()) == 1
    assert checks.run(full, checks.from_card(path)) == []
    draft = builder.build(path, overrides or None, draft=True)[0]
    # Only the texture reaches the knurl's 15mm ridges, or above the plate's 5mm top.
    if name == "knob":
        assert (radii(full) == 15.0).any() and not (radii(draft) == 15.0).any()
    else:
        assert full.trimesh.bounds[1][2] == pytest.approx(5.6)
        assert draft.trimesh.bounds[1][2] == pytest.approx(5.0)


def test_the_knob_keeps_its_shaft_bore():
    full = builder.build(PARTS / "knob.py")[0]
    # Filling the bore back in adds most of a 3mm rod 10mm long, 283mm3: a knurl added
    # after the cut would already have filled it and leave nothing to add.
    filled = full + Pos(0, 0, 1) * Cylinder(3, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))
    assert filled.volume - full.volume > 150
