"""The cable of a design: one way that nurb works out, and one description of it."""

import math
import re

import numpy as np
import pytest
from build123d import Box, Pos, Rot

from nurb import builder, circuit, cords
from nurb.assembly import assembly
from nurb.electronics import chain, device, known, plug, power_cable, true_shape

CLUE, CHARGER, PICO = known("clue"), known("charger"), known("pico", soldered=True)


def built(board=CLUE, at=Pos(0, 0, 40) * Rot(90, 0, 0), front="-Y", keep=True, joins={"USB": "USB", "GND": "USB GND"}, **how):
    what = board

    @assembly
    def thing():
        board, charger = device(what, at * true_shape(what), called="board", front=front), device(CHARGER, called="charger")
        plug(charger, board, joins)
        cable = [power_cable(charger, board, **how)] if keep else []
        return [Pos(0, 30, 5) * Box(20, 20, 10), board, *cable]

    return thing()


def row(shape):
    return circuit.clean({**shape._nurb_scene.circuit})["cords"][0]


def radius(points):
    """The tightest bend of a way, from each three points of it."""
    out = []
    for a, b, c in zip(points, points[1:], points[2:]):
        u, v, w = np.linalg.norm(b - a), np.linalg.norm(c - b), np.linalg.norm(c - a)
        area = np.linalg.norm(np.cross(b - a, c - a)) / 2
        out.append(math.inf if area < 1e-3 else u * v * w / 4 / area)
    return min(out)


@pytest.mark.parametrize("how", [{}, {"via": [(0, 50, 100), (0, 60, 40)]}, {"away": "+X"}, {"floor": -20.0}])
def test_it_leaves_the_port_bends_no_tighter_than_a_cable_does_and_comes_down_to_the_table(how):
    one = row(built(**how))
    points = np.array(one["points"])
    # The CLUE stands 40 mm up, its port on its back at the upper edge.
    assert points[0] == pytest.approx([0, 1.3, 61], abs=0.6)
    assert radius(points) > cords.BEND - 0.5
    assert np.linalg.norm(np.diff(points, axis=0), axis=1).max() <= cords.STEP + 1e-6
    assert one["long"] == pytest.approx(np.linalg.norm(np.diff(points, axis=0), axis=1).sum(), abs=0.2)
    assert points[-1][2] == pytest.approx(how.get("floor", 0) + one["r"], abs=1e-3) and one["lies"] < len(points) - 10
    straight = points[np.cumsum([0, *np.linalg.norm(np.diff(points, axis=0), axis=1)]) <= one["stiff"]]
    assert np.ptp(straight[:, :2], axis=0).max() < 1e-6  # the plug itself is stiff


def test_a_flat_board_has_its_cable_go_straight_out():
    points = np.array(row(built(PICO, Pos(0, 0, 10), "+Z"))["points"])
    assert points[0] == pytest.approx([0, 26.8, 8.65], abs=0.6)
    assert points[20][1] > points[0][1] + 30 and points[-1][2] == pytest.approx(1.8, abs=1e-3)


def _sockets(joined):
    """How high the port of a Pico is over its underside, by its cable and by its shape: (cable, lowest, highest)."""

    @assembly
    def thing():
        pico = device(known("pico"), Pos(0, 0, 40) * true_shape(known("pico")), called="pico", front="+Z", top="+Y")
        charger, button = device(CHARGER, called="charger"), device(known("button"), Pos(60, 0, 40) * true_shape(known("button")), called="button", front="+Z", top="+Y")
        plug(charger, pico, {"USB": "USB", "GND": "USB GND"})
        parts = joined(pico, button)
        return [pico, button, *parts, power_cable(charger, pico)]

    shape = thing()
    pico = next(one for one in shape._nurb_scene.statics if getattr(one, "_nurb_called", None) == "pico").bounding_box()
    return shape._nurb_scene.circuit["cords"][0]["points"][0], pico.min.Z - 40, pico.max.Z - 40


def test_a_pico_has_its_port_on_the_side_with_its_chips():
    """Raspberry Pi's drawing: a single sided board, its pins out of the other side."""
    at, low, high = _sockets(lambda *_: [])
    assert at == pytest.approx([0, 25.5, 38.65], abs=1.4) and at[2] == pytest.approx(38.65, abs=0.1)
    assert (low, high) == pytest.approx((-2.7, 1.6), abs=0.01)

    def screws(pico, button):
        board = device(known("screws"), Pos(0, 0, 25) * true_shape(known("screws")), called="screws", front="+Z", top="+Y")
        chain(pico, board, button)
        return [board]

    at, low, high = _sockets(screws)  # its pins go down into that one, and its chips look up
    assert at[2] == pytest.approx(42.95, abs=0.1) and at[1] > 24
    assert (low, high) == pytest.approx((0, 4.3), abs=0.01)


def _said(shape):
    return cords.blocked(circuit.clean(shape._nurb_scene.circuit), builder.to_glb(shape))


def test_a_bend_with_a_little_too_little_room_is_drawn_and_said_with_its_numbers():
    """A design that built once has to build in the next nurb as well, also when that knows a port's place better."""
    # The port of the CLUE looks up at z = 61. This place is close in front of its plug, 4 mm to the side.
    shape = built(via=[(0, 5.6, 101), (0, 60, 101), (0, 90, 60)], floor=0)
    (one,) = _said(shape)
    assert (one["rule"], one["severity"]) == ("cable_blocked", "warn")
    assert re.fullmatch(r"The cable has (1[1-9]|2[01]) mm for its bend at \(0, \d+, \d+\) and needs 22\. The first place of via= is 4\.3 mm beside the line .*", one["message"])
    cord, room = row(shape), int(re.search(r"has (\d+) mm", one["message"])[1])
    assert room <= cord["bend"] < room + 1 and radius(np.array(cord["points"])) > cord["bend"] - 0.6
    assert shape._nurb_scene.obstacles[0].is_valid and len(shape._nurb_scene.obstacles[0].solids()) == 1


def test_only_a_cable_that_turns_back_into_itself_is_refused():
    with pytest.raises(ValueError, match="has 0 mm for its bend .* at least that far from the plug"):
        built(via=[(0, 1.3, 110), (0, 1.3, 150), (0, 1.3, 110)])


def test_it_is_shown_and_neither_printed_nor_bought_a_second_time():
    shape = built()
    glb = builder.to_glb(shape)
    assert len(shape._nurb_scene.obstacles) == 1 and shape._nurb_scene.obstacles[0].label == "The USB cable"
    assert len(list(builder.printed_parts(shape))) == 2  # the block and the board
    assert len(glb) < 250_000
    from nurb.electronics import unseen

    assert [name for name in unseen(shape) if "cable" in name.lower()] == ["Micro USB cable that also carries data"]


def test_a_design_without_its_cable_is_not_finished():
    said = lambda shape: cords.missing({**shape._nurb_scene.circuit, "looks": {"shown": [str(one.label) for one in shape._nurb_scene.obstacles], "plain": False}})  # noqa: E731
    assert said(built()) == []
    (without,) = said(built(keep=False))
    assert "power_cable(charger, board)" in without


def test_a_cable_through_a_wall_is_a_finding_and_one_through_its_opening_is_none():
    def said(wall):
        @assembly
        def thing():
            board, charger = device(PICO, Pos(0, 0, 10) * true_shape(PICO), called="board", front="+Z", top="+Y"), device(CHARGER, called="charger")
            plug(charger, board, {"USB": "USB", "GND": "USB GND"})
            return [Pos(0, 60, 15) * wall, board, power_cable(charger, board)]

        return _said(thing())

    wall = Box(60, 3, 30)
    (one,) = said(wall)
    assert one["rule"] == "cable_blocked" and one["where"][1] == pytest.approx(60, abs=2)
    assert said(wall - Box(12, 10, 24)) == []


def test_a_place_too_close_to_the_plug_says_how_far_it_has_to_be_and_one_behind_it_holds_nothing():
    shape = built(via=[(0, 20, 60)])
    [one] = [one for one in _said(shape) if one["label"] == "cable bends tightly"]
    assert one["severity"] == "fail" and "at least that far from the plug" in one["message"]
    assert row(shape)["held"] == [[0, 20, 60]]
    assert row(built(via=[(0, 1.3, 20)]))["held"] == []


@pytest.mark.parametrize("kind", list(cords.PLUGS))
def test_every_plug_is_one_solid_with_its_metal_in_the_port(kind):
    shape = built(kind=kind, board=CLUE)
    (cable,) = shape._nurb_scene.obstacles
    assert len(cable.solids()) == 1 and row(shape)["weight"] == cords.WEIGHT[kind]
    assert cable.bounding_box().min.Y < 1.3 < cable.bounding_box().max.Y


@pytest.mark.parametrize("high, lean, deep", [(64, 0, True), (80, 0, False), (64, 45, False)])
def test_a_cable_that_bends_below_the_table_is_a_finding(high, lean, deep):
    """The plug and the bend need room under a port that looks down. A board that leans needs less of it."""

    @assembly
    def thing():
        board, charger = device(PICO, Pos(0, 0, high) * Rot(-90 + lean, 0, 0) * true_shape(PICO), called="board", front="+Y", top="-Z"), device(CHARGER, called="charger")
        plug(charger, board, {"USB": "USB", "GND": "USB GND"})
        return [Pos(0, -30, 5) * Box(20, 20, 10), board, power_cable(charger, board, away="+Y")]

    shape = thing()
    record = circuit.clean(shape._nurb_scene.circuit)
    found = [one["message"] for one in cords.blocked(record, builder.to_glb(shape))]
    assert [("into what the design stands on" in one) for one in found] == [True] * deep, (found, min(p[2] for p in record["cords"][0]["points"]))


def test_the_step_that_plugs_the_cable_in_is_seen_from_above():
    """The port is higher than the table, and from below the table would hide it all."""
    from nurb import instructions, obstacle, wiring_steps

    @assembly
    def thing():
        board, charger = device(CLUE, Pos(0, 0, 60) * Rot(90, 0, 0) * true_shape(CLUE), called="board", front="-Y"), device(CHARGER, called="charger")
        plug(charger, board, {"USB": "USB", "GND": "USB GND"})
        return [Pos(0, 30, 5) * Box(20, 20, 10), board, power_cable(charger, board, away="+Y"), obstacle(Pos(0, 60, -5) * Box(200, 300, 10), "Your table")]

    shape = thing()
    pages = instructions.assembly_plan(builder.to_glb(shape), "Thing", str.capitalize, wired=wiring_steps.of(circuit.clean(shape._nurb_scene.circuit)))
    (page,) = [page for page in pages if "USB charger" in page["text"] and page["pictures"]]
    assert all(picture[1][2] > 0 for picture in page["pictures"]), page["text"]
