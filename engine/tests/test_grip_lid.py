"""Build the recipe the agent actually receives, including all three fit controls."""

import pytest

from nurb import builder, checks, guide, springs, starters


@pytest.fixture
def lid():
    assert starters.source("grip_lid") in guide.topic_text("grip-lids")
    return starters.path("grip_lid")


@pytest.mark.parametrize("style", ["rim", "lands", "fingers"])
def test_same_seated_size_and_contacts(lid, style):
    shape, _, _ = builder.build(lid, {"style": style})
    assert len(shape.solids()) == 1
    assert builder.stats(shape)["bbox"] == [68, 48, 7]
    assert checks.run(shape) == []
    assert shape.is_inside((30.5, 0, 1.9))
    assert not shape.is_inside((30.5, 0, 2.1))
    assert shape.is_inside((29, 19, 4)) == (style == "rim")
    for side in (-1, 1):
        assert shape.is_inside((2, side * 19.79, 4))
        assert not shape.is_inside((2, side * 19.81, 4))


def test_fingers_have_room_to_deflect_at_the_bed_and_at_the_tip(lid):
    shape, _, _ = builder.build(lid, {"gap": -0.2})
    for material in ("pla", "petg"):
        rows = springs.rows(shape, material)
        assert len(rows) == 2 and all(r["strain"] <= r["limit"] for r in rows)
    for side in (-1, 1):
        for z in (0.1, 1, 4, 5.9):
            assert not shape.is_inside((2, side * 16.6, z))
            assert shape.is_inside((2, side * 20.1, z))
        assert not shape.is_inside((2, side * 20.1, 6.8))
