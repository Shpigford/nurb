"""The vent cutter: whole cells inside the margin, the web the printer can lay, one cut."""

import math
import pathlib

import pytest

from nurb import Box, grille
from nurb import builder, checks
from nurb.meshpart import ROOT
from nurb.registry import Rejected

LID = pathlib.Path(__file__).parents[1] / "examples" / "vents" / "parts" / "vented_lid.py"


def inside(cutter, width, height, margin):
    bb = cutter.bounding_box()
    return (
        bb.min.X >= -width / 2 + margin - 1e-6
        and bb.max.X <= width / 2 - margin + 1e-6
        and bb.min.Y >= -height / 2 + margin - 1e-6
        and bb.max.Y <= height / 2 - margin + 1e-6
    )


@pytest.mark.parametrize("shape", ["hex", "round", "slot"])
def test_every_cell_is_whole_and_inside_the_margin(shape):
    cutter = grille(50, 30, 4, shape=shape, cell=5, wall=1.2, margin=2)
    assert inside(cutter, 50, 30, 2)
    # Whole cells are all the same size, so a partial one shows as an odd volume out.
    if shape != "slot":
        volumes = {round(s.volume, 6) for s in cutter.solids()}
        assert len(volumes) == 1


def test_the_web_between_hexes_is_the_wall():
    cutter = grille(40, 40, 4, cell=6, wall=1.5, margin=0)
    centres = sorted((s.center().X, s.center().Y) for s in cutter.solids())
    nearest = min(math.dist(a, b) for i, a in enumerate(centres) for b in centres[i + 1 :])
    assert nearest == pytest.approx(6 + 1.5)


def test_a_circle_keeps_its_cells_inside_the_circle():
    for shape in ("hex", "round", "slot"):
        cutter = grille(40, 40, 4, shape=shape, cell=5, wall=1, margin=2, outline="circle")
        for vertex in cutter.vertices():
            assert math.hypot(vertex.X, vertex.Y) <= 18 + 1e-6


def test_a_region_too_small_for_one_cell_is_refused_not_empty():
    with pytest.raises(Rejected, match="no whole hex cell"):
        grille(8, 8, 3, cell=6, wall=1)


def test_bad_arguments_say_what_is_wrong():
    with pytest.raises(ValueError, match="not one of"):
        grille(40, 40, 3, shape="star")
    with pytest.raises(ValueError, match="diameter as both"):
        grille(40, 30, 3, outline="circle")


def test_the_default_wall_follows_the_project(tmp_path):
    assert grille(30, 30, 3, cell=5, margin=0).solids()  # stock: 1.0, no project
    (tmp_path / "printer.toml").write_text('nozzle = "0.8"\n')
    token = ROOT.set(tmp_path)
    try:
        cutter = grille(60, 60, 3, cell=6, margin=0)
    finally:
        ROOT.reset(token)
    centres = [(s.center().X, s.center().Y) for s in cutter.solids()]
    nearest = min(math.dist(a, b) for i, a in enumerate(centres) for b in centres[i + 1 :])
    assert nearest == pytest.approx(6 + 2.0)  # the 0.8 nozzle's min_wall


def test_every_cell_cuts_through_the_panel():
    panel = Box(60, 40, 2)
    cutter = grille(60, 40, 4, cell=5, wall=1)
    cells = len(cutter.solids())
    vented = panel - cutter
    assert vented.volume == pytest.approx(panel.volume - cells * cutter.solids()[0].volume / 2, rel=1e-6)


@pytest.mark.parametrize("vent", ["hex", "round", "slot"])
def test_the_vented_lid_prints_clean(vent):
    shape, _, _ = builder.build(LID, overrides={"vent": vent})
    assert len(shape.solids()) == 1
    found = checks.run(shape, checks.Context(), only=["min_wall", "sliver", "solids"])
    assert [f.rule for f in found] == []


def test_the_top_rims_of_a_perforated_lid_are_convex():
    # A distance probe mistook one top rim for an inside corner at this width.
    lid, _, _ = builder.build(LID, overrides={"width": 130.0})
    rims = [
        edge for edge in checks.concave_edges(lid)
        if abs(edge.center().Z - 2.5) < 1e-6
        and abs(edge.center().X) < 40 and abs(edge.center().Y) < 25
    ]
    assert not rims
