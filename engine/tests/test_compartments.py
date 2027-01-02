"""Compartments from a layout string: a tray with pockets, or a set of bins."""

import pathlib

import pytest
from build123d import Align, Box, Plane, Pos, section

from nurb import builder, checks, compartment_bins, compartments, starters
from nurb.compartments import parse_layout
from nurb.edit import typed_values
from nurb.registry import Rejected


def size(shape):
    return tuple(round(v, 2) for v in shape.bounding_box().size)


def test_a_layout_reads_rows_from_the_back():
    cols, rows, spans = parse_layout("AAB/CDB")
    assert (cols, rows) == (3, 2)
    assert spans == {"A": (0, 0, 2, 1), "B": (2, 0, 3, 2), "C": (0, 1, 1, 2), "D": (1, 1, 2, 2)}
    assert parse_layout("A B\nC D")[2].keys() == {"A", "B", "C", "D"}


@pytest.mark.parametrize("bad", ["", "ABA", "AB/C", "A-", "AB/BA"])
def test_a_layout_that_is_not_rectangles_is_refused_by_name(bad):
    with pytest.raises(ValueError):
        parse_layout(bad)


def test_a_tray_has_one_pocket_per_compartment_at_the_floor():
    tray = compartments("AAB/CDB", 120, 80, 30, wall=2, divider=1, floor=1.5)
    assert size(tray) == (120, 80, 30)
    assert len(tray.solids()) == 1

    def solid_at(x, y):
        return (tray & Pos(x, y, 15) * Box(0.5, 0.5, 0.5)).volume > 0

    # Cells are (116 + 1) / 3 = 39mm apart, so the dividers stand at x = -19.5 and 19.5.
    # The back left compartment spans two cells: no divider between them at the back,
    # one between C and D in front, and one between A and B at the back.
    assert not solid_at(-19.5, 20)
    assert solid_at(-19.5, -20)
    assert solid_at(19.5, 20)
    # The rows meet at y = 0; B runs front to back, so no divider across it.
    assert not solid_at(40, 0)
    assert solid_at(-40, 0)


def test_a_scooped_tray_prints_without_overhangs():
    shape = builder.build(starters.path("sorting_tray"))[0]
    assert [f for f in checks.run(shape) if f.severity == checks.FAIL] == []


def test_the_tray_fills_its_space_less_the_clearance_and_reports_each_pocket():
    shape = builder.build(starters.path("sorting_tray"))[0]
    assert size(shape)[:2] == (160, 110)
    [built] = shape._nurb_compartments
    assert built["layout"] == "AAB/CDB/EEB"
    # 156.8 inside, 3 columns behind 1.2 dividers: a cell is 51.5, two are 104.1.
    assert built["cells"]["A"] == [104.1, 34.8]
    assert built["cells"]["B"] == [51.5, 106.8]
    with pytest.raises(Rejected) as e:
        builder.build(starters.path("sorting_tray"), {"clearance": -1})
    assert e.value.param == "clearance"


def test_bins_report_their_inside_size():
    from nurb.compartments import BUILT

    token = BUILT.set([])
    try:
        compartment_bins("AB", cell_x=40, cell_y=30, height=25, clearance=0.5, wall=1.2)
        assert BUILT.get() == [{"layout": "AB", "cells": {"A": [37.1, 27.1], "B": [37.1, 27.1]}}]
    finally:
        BUILT.reset(token)


def test_bins_are_their_cells_less_the_clearance_and_print_apart():
    bins = compartment_bins("AAB/CDB", cell_x=40, cell_y=30, height=25, clearance=0.5)
    assert len(bins._nurb_pieces) == 4
    sizes = sorted(size(b) for b in bins._nurb_pieces)
    assert sizes == [(39.5, 29.5, 25), (39.5, 29.5, 25), (39.5, 59.5, 25), (79.5, 29.5, 25)]
    assert size(bins) == (119.5, 59.5, 25)
    assert not [f for f in checks.run(bins) if f.severity == checks.FAIL]


def test_radius_0_gives_square_corners_and_an_impossible_one_is_refused():
    for shape in (compartments("A", 40, 30, 20, radius=0), compartment_bins("A", cell_x=40.5, cell_y=30.5, height=20, radius=0)):
        assert size(shape) == (40, 30, 20)
        assert (shape & Pos(19.9, 14.9, 10) * Box(0.2, 0.2, 1)).volume == pytest.approx(0.04)
    for make, radius in ((compartments, -1), (compartments, 40), (compartments, 30), (compartment_bins, -1)):
        with pytest.raises(Rejected, match="0, for square corners") as e:
            make(radius=radius)
        assert e.value.param == "radius"
    # What the refusal names works: four closed pockets, and a wall all round them.
    with pytest.raises(Rejected, match="under 20.5mm"):
        compartments(radius=30)
    [rim] = section(compartments(radius=20.4), section_by=Plane.XY.offset(15)).faces()
    assert len(rim.inner_wires()) == 4


def test_a_bad_layout_is_a_refusal_naming_the_parameter():
    with pytest.raises(Rejected) as e:
        compartments("ABA")
    assert e.value.param == "layout"


def test_the_panel_sees_a_layout_and_the_server_checks_it():
    params = builder.build(starters.path("sorting_tray"))[1]
    row = next(p for p in params if p["name"] == "layout")
    assert row["kind"] == "layout"
    assert typed_values(params, {"layout": "AB/CD"}, "sorting_tray") == {"layout": "AB/CD"}
    with pytest.raises(ValueError, match="not a rectangle"):
        typed_values(params, {"layout": "ABA"}, "sorting_tray")


ORGANIZERS = pathlib.Path(__file__).parents[1] / "examples" / "organizers" / "parts"


def test_organizer_bins_take_their_cell_from_the_measurements():
    bins = builder.build(ORGANIZERS / "organizer_bins.py")[0]
    # The provisional 100mm cell less the 94mm body: bins 94 and 194 across, 45 tall.
    assert sorted({size(b) for b in bins._nurb_pieces}) == [(94.0, 94.0, 45.0), (194.0, 94.0, 45.0)]
    with pytest.raises(Rejected) as e:
        builder.build(ORGANIZERS / "organizer_bins.py", overrides={"height": 60.0})
    assert e.value.param == "height"


def test_the_organizer_fit_test_is_one_print_on_a_256_bed():
    shape = builder.build(ORGANIZERS / "organizer_bins_fit_test.py")[0]
    assert len(shape.solids()) == 1
    assert max(shape.bounding_box().size.X, shape.bounding_box().size.Y) < 236
