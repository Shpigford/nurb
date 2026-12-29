"""Where a module's pins sit on a board of the person's own. A wrong place here is a board that fits nothing, so each is
held against a second reading that was made without the first."""

import re

import pytest

from nurb import footprints, known_parts

PICOS = ("pico", "pico_2", "pico_w", "pico_2_w")
# Read by a program from the board file of a board that is sold for the Pico to sit in, Adafruit's Terminal PiCowbell (5907):
# x, y and the wire at each hole, in the order of the numbers, from above, with the USB plug at the left.
BUILT = [(1.91 + 2.54 * n, 1.27) for n in range(20)] + [(50.16 - 2.54 * n, 19.05) for n in range(20)]
WIRES = (
    "IO0 IO1 GND IO2 IO3 IO4 IO5 GND IO6 IO7 IO8 IO9 GND IO10 IO11 IO12 IO13 GND IO14 IO15 "
    "IO16 IO17 GND IO18 IO19 IO20 IO21 GND IO22 !RESET AD0 AD1 GND AD2 VREF 3.3V !EN GND VSYS VBUS"
).split()
SAME = {"!RESET": "RUN", "AD0": "GP26", "AD1": "GP27", "AD2": "GP28", "VREF": "VREF", "3.3V": "3V3", "!EN": "EN"}


def of(name):
    return footprints.MODULES[known_parts.known(name).record["runs"]]


def placed(footprint):
    return {pad.at: pad.pin for pad in footprint.pads}


def drawn(name, turned_over):
    """The pins of the picture in known_parts, as if it were a footprint."""
    out, (wide, high) = {}, known_parts.known(name).record["face"]["size"]
    for piece in known_parts.known(name).record["face"]["pieces"]:
        if piece["piece"] == "pins":
            (x, y), (_, end) = piece["from"], piece["to"]
            for n, pin in enumerate(piece["names"]):
                at = y + n * (end - y) / (len(piece["names"]) - 1)
                out[round(wide - x if turned_over else x, 2), round(high - at, 2)] = pin
    return out


@pytest.mark.parametrize("name", PICOS)
def test_a_pico_sits_as_on_a_board_that_was_built(name):
    pads = of(name).pads
    assert len(pads) == len(BUILT) == len(WIRES) == 40
    # Turned a quarter to the left, a USB plug at the top comes to the left.
    first = (51 - pads[0].at[1], pads[0].at[0])
    for pad, (x, y), wire in zip(pads, BUILT, WIRES):
        here = (51 - pad.at[1] - first[0], pad.at[0] - first[1])
        assert here == pytest.approx((x - BUILT[0][0], y - BUILT[0][1]), abs=0.02), pad
        assert pad.pin == SAME.get(wire, re.sub("^IO", "GP", wire)), pad


@pytest.mark.parametrize("name", PICOS)
def test_the_picture_from_below_would_give_a_mirrored_board(name):
    mine = placed(of(name))
    assert drawn(name, turned_over=True) == mine
    mirrored = drawn(name, turned_over=False)
    assert mirrored.keys() == mine.keys(), "the holes are alike, so nothing but the names shows it"
    assert mirrored != mine


def test_the_quiet_ground_is_known():
    for name in PICOS:
        assert [(n, pad.name, pad.pin) for n, pad in enumerate(of(name).pads, 1) if pad.quiet] == [(33, "AGND", "GND")]


def test_every_pin_a_design_can_use_has_a_place():
    for name in PICOS:
        loose = {p for p, it in known_parts.known(name).record["pins"].items() if it.get("end") == "pin"}
        assert loose <= {pad.pin for pad in of(name).pads}


def test_nothing_lies_under_the_antenna():
    assert [of(name).no_copper for name in PICOS] == [(), (), ((3.5, 0, 14, 9),), ((3.5, 0, 14, 9),)]
    for name in PICOS:
        for x, y, wide, high in of(name).no_copper:
            assert all(not (x - 0.85 < pad.at[0] < x + wide + 0.85 and y < pad.at[1] < y + high) for pad in of(name).pads)


def test_a_block_keeps_the_order_of_its_wires():
    for name, order in (("soil", ["GND", "VCC", "AOUT"]), ("servo", ["brown", "red", "orange"])):
        kind = known_parts.known(name)
        footprint = footprints.block(kind.name)
        assert [pad.pin for pad in footprint.pads] == order
        assert set(order) == set(kind.record["pins"])
        # Plus in the middle: the block put on the wrong way round never brings plus to ground.
        assert kind.record["pins"][order[1]]["does"] == "need"
        face = next(piece["names"] for piece in kind.record["face"]["pieces"] if piece["piece"] in ("plug", "cable"))
        assert face in (order, order[::-1])
    assert footprints.block("Capacitive soil sensor, no name") is None


def test_a_row_of_pins_has_its_first_pin_at_the_left():
    pads = footprints.row(("GND", "VIN", "SIG")).pads
    assert [pad.at for pad in pads] == [(1.27, 1.27), (3.81, 1.27), (6.35, 1.27)]


def test_the_hole_takes_a_square_pin_and_leaves_a_ring():
    assert footprints.HOLE - 0.08 >= 0.64 * 2**0.5  # and still does when a manufacturer drills it 0.08 too small
    assert (footprints.RING - footprints.HOLE) / 2 >= 0.29
    assert footprints.APART - footprints.RING >= 0.9


def test_every_footprint_says_where_its_numbers_are_from():
    for footprint in (*footprints.MODULES.values(), *map(footprints.block, footprints.BLOCKS)):
        assert footprint.sources and all(link.startswith("https://") for _, link in footprint.sources)
    for _, *sources in footprints.BLOCKS.values():
        assert len(set(sources)) >= 2, "somebody pays for the board before the plug is on it"


def test_what_to_buy_says_the_height():
    assert footprints.bought([3, 3]) == {"Female header, 1 × 20, 2.54 mm, 8.5 mm tall": 2, "Pin header, 1 × 40, 2.54 mm, to snap apart": 1}
    assert footprints.bought([3] * 13)[footprints.PINS] == 1 and footprints.bought([3] * 14)[footprints.PINS] == 2, "a strip of 40 has thirteen times three"
