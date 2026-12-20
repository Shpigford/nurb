import pytest
from build123d import Box, Pos, Rot

from nurb import builder, checks, fasten, holes, instructions


def pocket(reach=10, turn=0):
    token = holes.HARDWARE.set([])
    try:
        body = Pos(0, 0, 5) * Box(20, 20, 10)
        body -= fasten(Rot(0, 0, turn), "M3", "nut", depth=10, side_entry=reach)
        body._nurb_hardware = builder.Hardware(holes.HARDWARE.get())
        return body
    finally:
        holes.HARDWARE.reset(token)


@pytest.mark.parametrize("turn", [0, 90])
def test_m3_slides_to_a_stop_without_a_pause(turn):
    body = pocket(turn=turn)
    assert len(body.solids()) == 1
    placed = builder.placed_hardware(body)
    (spec, at), = placed
    nut = holes.hardware_solid(spec)
    for y in (-14, -10, -4, 0):
        assert (body & (at * Pos(0, y, 0) * nut)).volume < 1e-6
    assert (body & (at * Pos(0, 1, 0) * nut)).volume > 0
    assert (body & (at * Rot(0, 0, 30) * nut)).volume > 0
    assert checks.run(body) == []
    row, = holes.bill(placed, bed=0)
    assert row["count"] == 1 and "from the side" in row["note"] and "pause" not in row["note"]
    item, = instructions.hardware_pieces(builder.to_glb(body))
    assert item["method"] == "side"
    assert item["way"] == pytest.approx([-1, 0, 0] if turn else [0, 1, 0])


def test_entry_must_open_at_the_edge():
    finding, = checks.run(pocket(6), only={"nut_slot"})
    assert "cannot slide" in finding.message


@pytest.mark.parametrize("at,size,kind,depth,reach,embed", [
    (Pos(), "M4", "nut", 10, 10, False),
    (Rot(90, 0, 0), "M3", "nut", 10, 10, False),
    (Pos(), "M3", "nut", 5, 10, False),
    (Pos(), "M3", "nut", 10, 2, False),
    (Pos(), "M3", "nut", 10, 10, True),
    (Pos(), "M3", "insert", 10, 10, False),
])
def test_invalid_side_entries(at, size, kind, depth, reach, embed):
    with pytest.raises(ValueError, match="side"):
        fasten(at, size, kind, depth=depth, side_entry=reach, embed=embed)


def test_side_entry_in_the_assembly_steps(monkeypatch):
    body = pocket()
    monkeypatch.setattr(instructions, "page", lambda heading, text, *args, **kwargs: text)
    words = " ".join(instructions.assembly_pages(builder.to_glb(body), "Mount", str,
                                                hardware=holes.bill(builder.placed_hardware(body))))
    assert "from the side" in words and "against the stop" in words
    assert "pause" not in words.lower()


def test_side_entry_needs_walls_and_room_for_the_driver():
    body = pocket()
    for edited, message in [(body - Pos(7, 0, 5) * Box(7, 20, 12), "more plastic"),
                            (body + Pos(0, 0, -1) * Box(20, 20, 2), "screw head")]:
        edited._nurb_hardware = body._nurb_hardware
        finding, = checks.run(edited, only={"nut_slot"})
        assert message in finding.message


def test_rotating_the_finished_mount_invalidates_the_roof_orientation():
    finding, = checks.run(Rot(90, 0, 0) * pocket(), only={"nut_slot"})
    assert "pointing up" in finding.message


def test_one_bill_counts_different_installation_methods_separately():
    from nurb import magnets

    side = builder.placed_hardware(pocket())
    embedded = (dict(kind="nut", size="M3", method="embed", cover=1, deep=2.6), Pos(10, 0, 0))
    ordinary = (dict(kind="nut", size="M3"), Pos(20, 0, 0))
    assert magnets.pauses([pocket()]) == []
    row, = holes.bill(side + [embedded, ordinary], bed=0)
    assert row["count"] == 3
    assert "drop 1 in" in row["note"] and "Press 1 in from the face" in row["note"]
    assert "Slide 1 in from the side" in row["note"]
