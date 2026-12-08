import pathlib

import pytest
import trimesh
from build123d import Align, Box, Pos

from nurb.boards import BOARDS, PORTS, board_size, mount_board, port_cutout
from nurb.builder import build, placed_hardware, to_glb
from nurb.checks import run
from nurb.holes import FASTENERS, PILOT_HOLES, bill, fasten, hole

CASE = pathlib.Path(__file__).parents[1] / "examples" / "enclosures" / "parts" / "board_case.py"
SEATED = (Align.CENTER, Align.CENTER, Align.MIN)


@pytest.mark.parametrize("key", list(BOARDS))
def test_every_board_holds_together(key):
    b = BOARDS[key]
    length, width = b["size"]
    assert b["source"]
    for x, y in b["holes"]:
        assert 0 < x < length and 0 < y < width
    assert (b["screw"] in FASTENERS) == bool(b["holes"])
    for _, kind, edge, along, high in b["ports"]:
        assert kind in PORTS and high > 0
        assert 0 < along < (length if edge in ("front", "back") else width)


def test_the_pi4_matches_its_drawing():
    # Holes 58 x 49 apart on a 3.5mm inset, USB-C 11.2 along the front edge.
    b = BOARDS["pi4"]
    xs, ys = sorted({x for x, _ in b["holes"]}), sorted({y for _, y in b["holes"]})
    assert xs[1] - xs[0] == 58 and ys[1] - ys[0] == 49
    assert ("usb-c", "usb-c", "front", 11.2, 1.6) in b["ports"]
    assert board_size("pi4")[:2] == (85.0, 56.0)
    assert board_size("Raspberry Pi 4 Model B") == board_size("pi4")


def test_an_unknown_board_names_the_ones_it_knows_and_the_way_out():
    with pytest.raises(ValueError, match="pi4.*STEP"):
        board_size("pi3")
    with pytest.raises(ValueError, match="usb-c"):
        port_cutout("usb-z", (0, 0, 0))
    with pytest.raises(ValueError, match="self-tap"):
        mount_board(Box(10, 10, 2), "pi4", kind="glue")


def test_a_self_tap_hole_is_the_pilot_and_fasten_keeps_its_kinds():
    cutter = hole("M2.5", 6, "self-tap")
    assert cutter.bounding_box().size.X == pytest.approx(PILOT_HOLES["M2.5"], abs=0.01)
    with pytest.raises(ValueError):
        fasten((0, 0, 0), "M2.5", "self-tap")


def test_a_port_cutout_is_its_size_and_a_custom_one_fits_the_plug():
    box = port_cutout("usb-c", (0, 0, 0)).bounding_box()
    assert (box.size.X, box.size.Y) == pytest.approx(PORTS["usb-c"], abs=0.01)
    box = port_cutout("usb-c", (0, 0, 0), size=(14, 8)).bounding_box()
    assert (box.size.X, box.size.Y) == pytest.approx((14, 8), abs=0.01)


def test_the_documented_side_wall_placement_lays_the_opening_flat():
    from build123d import Rot

    box = port_cutout("usb-c", Pos(0, 0, 0) * Rot(0, 90, 0) * Rot(0, 0, 90)).bounding_box()
    assert (box.size.Y, box.size.Z) == pytest.approx(PORTS["usb-c"], abs=0.01)


def test_a_standoff_shorter_than_the_insert_is_refused_not_cut_through_the_floor():
    with pytest.raises(ValueError, match="standoff is too short"):
        mount_board(Box(100, 70, 2), "pi4", standoff=4)
    # A self-tap pilot is the way to a low board, and its posts stay thicker than a pin.
    mount_board(Box(100, 70, 2), "pi4", standoff=5, kind="self-tap")


def test_the_pi4_case_prints_clean_with_its_hardware_counted():
    shape, _, _ = build(CASE)
    assert len(shape.solids()) == 1
    assert run(shape) == []
    rows = {r["name"]: r["count"] for r in bill(placed_hardware(shape))}
    assert rows["Raspberry Pi 4 Model B"] == 1
    assert rows["M2.5 × 6 mm socket-head screw"] == 4
    assert rows["M2.5 × 5.7 mm heat-set insert"] == 4
    # The board is scenery, drawn see-through beside the metal.
    scene = trimesh.load(trimesh.util.wrap_as_stream(to_glb(shape)), file_type="glb")
    assert {"context", "hardware-brass", "hardware-steel"} <= set(scene.geometry)


@pytest.mark.parametrize("board", ["pico", "nano"])
def test_a_screwed_and_a_cradled_board_both_print_clean(board):
    shape, _, _ = build(CASE, {"board": BOARDS[board]["name"], "fixing": "Self-tapping screw"})
    assert len(shape.solids()) == 1
    assert run(shape) == []


def test_every_port_opens_through_the_wall_it_faces():
    shape, _, _ = build(CASE, {"board": "Raspberry Pi Pico"})
    # The Pico's micro USB sits on its right edge, centred, just above the board.
    length, width, _ = board_size("pico")
    x = length / 2 + 1.0 + 1.0  # past the gap, inside the wall
    probe = Pos(x, 0, 2 + 6 + 1 + 1.3) * Box(1.0, 1.0, 1.0)
    assert (probe & shape).volume < 1e-6


def _case(board, inside, ports=True):
    from nurb.holes import HARDWARE

    placed = HARDWARE.set([])
    try:
        length, width, height = inside
        body = Box(length + 4, width + 4, height + 2, align=SEATED)
        body -= Pos(0, 0, 2) * Box(length, width, height + 2, align=SEATED)
        body = mount_board(body, board, at=(0, 0, 2), ports=ports)
        from nurb.builder import Hardware

        body._nurb_hardware = Hardware(HARDWARE.get())
        return body
    finally:
        HARDWARE.reset(placed)


def test_a_case_too_small_for_its_board_is_found():
    found = run(_case("pico", (45, 23, 14)), only=["board"])
    assert [f.rule for f in found] == ["board"]
    assert "runs into the part" in found[0].message


def test_a_port_left_closed_is_found_and_an_open_one_is_not():
    found = run(_case("pico", (53, 23, 14), ports=False), only=["board"])
    assert len(found) == 1 and "usb port (micro-usb) faces solid wall" in found[0].message
    assert run(_case("pico", (53, 23, 14)), only=["board"]) == []
