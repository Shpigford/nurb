"""The look inside a case: what is measured there, and where the faces and the cables lie."""

import json
from io import BytesIO

import numpy as np
import pytest
from PIL import Image

from nurb import *  # noqa: F403
from nurb import circuit, inside
from nurb.builder import to_glb
from nurb.electronics import *  # noqa: F403

NOTE = [("made up", "https://example.com")]
FACE = {"name": "Board", "size": [40, 30], "color": "blue", "pieces": [
    {"piece": "pins", "names": ["OUT", "GND"], "from": [10, 27], "to": [16, 27]}, {"piece": "screen", "at": [8, 4], "size": [24, 16]}]}
BOARD = component("Board", pins={"OUT": io(3.3, code="board.A0"), "GND": ground()}, sources=NOTE, face=FACE)  # noqa: F405
LAMP = component("Lamp", pins={"A": need(3.3, takes=5), "K": ground()}, sources=NOTE)  # noqa: F405

SENSOR = component("Sensor", pins={"SIG": out(3.0, analog=True), "GND": ground()}, sources=NOTE, face={**FACE, "name": "Sensor", "pieces": [{"piece": "pins", "names": ["SIG", "GND"], "from": [10, 27], "to": [16, 27]}]})  # noqa: F405


def box(turn=None, above=20.0, wide=0.4, needs=15.0, hole=True, size=(40, 30), spare=None, beside=False):
    """A 2 mm case, open for a cable at its back, round a board of 40 x 1.6 x 30 that stands with its front to -Y."""

    @assembly  # noqa: F405
    def case():
        w, h, d = 40 + 2 * wide, 40 + above, 30
        shell = Box(w + 4, d + 4, h + 4) - Box(w, d, h)  # noqa: F405
        if hole:
            shell -= Pos(8, d / 2, h / 2 - 8) * Rot(90, 0, 0) * Cylinder(4, 10)  # noqa: F405
        shape = Pos(0, -4, -h / 2 + 10 + 15) * Box(size[0], 1.6, size[1])  # noqa: F405
        if spare:
            shape = add_color(add_color(shape, "#101010"), "#ff0000", Pos(0, -4.9, -h / 2 + 10 + 18) * Box(6, 0.4, 6))  # noqa: F405
        turned = turn or Rot(0, 0, 0)  # noqa: F405
        board = device(BOARD, turned * shape, called="board", front="-Y")  # noqa: F405
        lamp = device(LAMP, turned * Pos(90, 40, 0) * Box(8, 8, 8), called="lamp")  # noqa: F405
        shell = turned * shell
        wire((lamp, "A"), (board, "OUT"), "red", signal="lamp", through=shell)  # noqa: F405
        room(board, "above", needs, "For the plug")  # noqa: F405
        # Close behind the case, and one end of a cable in it.
        pot = obstacle(turned * Pos(0, d / 2 + 10, 0) * Box(60, 12, 60), "Your pot")  # noqa: F405
        plug = obstacle(turned * (Pos(12, 4, h / 2 - 8) * Box(5, 5, 8) + Pos(12, 4, h / 2 + 20) * Cylinder(1, 60)), "The plug")  # noqa: F405
        return [shell, board, lamp, *([pot, plug] if beside else [])]

    made = case()
    return circuit.clean(json.loads(json.dumps(made._nurb_scene.circuit))), to_glb(made)


def test_the_room_beside_a_board_is_what_the_shape_leaves():
    record, glb = box(above=22.0)
    assert inside.measured(record, glb)[0]["mm"] == 22
    seen = inside.look(record, glb)
    assert [line["says"] for line in seen["lines"]] == ["22 mm above the Board", "0.4 mm on each side"]
    assert not any(line.get("short") for line in seen["lines"])


def test_too_little_room_is_a_warning_with_both_numbers():
    record, glb = box(above=9.0)
    record["rooms"] = inside.measured(record, glb)
    found = [f for f in circuit.check(record)["findings"] if f["rule"] == "no_room"]
    assert found[0]["severity"] == "warn" and "9 mm above Board, and it needs 15" in found[0]["plain"]
    line = inside.look(record, glb)["lines"][0]
    assert line["short"] and line["why"] == "It needs 15. For the plug"


def test_a_design_cannot_say_itself_how_much_room_there_is():
    record, _ = box()
    record["rooms"][0]["mm"] = 99
    assert "mm" not in circuit.clean(record)["rooms"][0]


def test_the_cable_goes_from_its_pin_through_the_hole_and_through_no_wall():
    record, glb = box()
    seen = inside.look(record, glb)
    assert seen["case"] == ["0"] and seen["held"] == ["1"] and not seen["lost"]
    (cable,) = seen["cables"]
    points = np.array(cable["points"])
    # OUT is 10 from the left and 3 from the bottom of a board that starts 20 left of the middle.
    assert abs(points[0][0] + 10) < 0.1 and points[0][1] < -4.8
    crossing = next(p for p, q in zip(points, points[1:]) if p[1] <= 16 <= q[1] or p[1] > 15)
    assert np.hypot(crossing[0] - 8, crossing[2] - 22) < 4
    assert cable["color"] == "#e0382b"


def test_a_case_without_a_way_out_draws_no_cable_and_says_which():
    seen = inside.look(*box(hole=False))
    assert seen["cables"] == [] and seen["lost"] == ["red from lamp.A to board.OUT"]


def test_a_face_lies_on_its_board_and_shows_what_the_design_drew_on_the_screen():
    record, glb = box(spare=True)
    (face,) = inside.look(record, glb)["faces"]
    m = np.array(face["matrix"]).reshape(4, 4).T
    assert np.allclose(m @ [0, 0, 0, 1], [-20, -4.8, 10, 1], atol=0.05)
    assert np.allclose(m @ [40, 30, 0, 1], [20, -4.8, -20, 1], atol=0.05)
    seen = np.asarray(Image.open(BytesIO(inside.picture(record, glb, "board"))).convert("RGB")).astype(int)
    assert ((seen[..., 0] > 240) & (seen[..., 1] < 20)).sum() > 500


def test_a_shape_that_is_not_the_size_of_its_face_gets_none():
    record, glb = box(size=(30, 30))
    seen = inside.look(record, glb)
    assert seen["faces"] == [] and "30.0 x 30.0" in seen["missing"]["board"]
    assert inside.picture(record, glb, "board") is None


@pytest.mark.parametrize("wrong", [
    lambda: device(BOARD, Box(40, 1.6, 30), called="b", front="front"),  # noqa: F405
    lambda: device(BOARD, Box(40, 1.6, 30), called="b", front="+Z", top="-Z"),  # noqa: F405
    lambda: room(device(BOARD, Box(40, 1.6, 30), called="b"), "above", 10, "For the plug"),  # noqa: F405
    lambda: room(device(BOARD, Box(40, 1.6, 30), called="b", front="-Y"), "over", 10, "For the plug"),  # noqa: F405
    lambda: room(device(BOARD, Box(40, 1.6, 30), called="b", front="-Y"), "behind", 10, "For the plug", at=4),  # noqa: F405
])
def test_what_is_said_wrong_is_refused_with_the_way_to_say_it(wrong):
    @assembly  # noqa: F405
    def case():
        wrong()
        return [Box(9, 9, 9)]  # noqa: F405

    with pytest.raises(ValueError, match="like|one of|sizes in mm"):
        case()


def test_a_board_in_a_smaller_assembly_turns_with_it(tmp_path):
    from test_electronics import LEG, ROBOT, build, project

    built = build(project(tmp_path, leg=LEG.replace("called=name)", 'called=name, front="-Y")'), robot=ROBOT), "robot")
    fronts = [built["stats"]["_circuit"]["devices"][f"leg_{n}_hip"]["front"] for n in range(1, 5)]
    assert np.allclose(fronts, [[0, -1, 0], [1, 0, 0], [0, 1, 0], [-1, 0, 0]], atol=1e-5)


def test_what_reaches_into_the_case_stays_and_what_stands_behind_it_goes():
    assert inside.look(*box(beside=True))["beside"] == ["The plug"]


def lying(*around):
    """A board of 40 x 30 that lies flat with its front at Z = 0, and what stands around it."""
    from nurb.builder import to_mesh

    piece = inside.Piece("0", "Board", "bought")
    piece.parts = [("part", np.asarray(to_mesh(Pos(0, 0, -0.8) * Box(40, 30, 1.6)).triangles, dtype=float))]  # noqa: F405
    frame = inside.Frame("board", {**BOARD.record, "front": [0, 0, 1], "top": [0, 1, 0]}, piece)
    return frame, np.concatenate([np.asarray(to_mesh(one).triangles, dtype=float) for one in around])


def test_a_lid_that_touches_leaves_no_room():
    assert inside._free(*lying(Pos(0, 0, 1.5) * Box(60, 50, 3))[:1], "in front", lying(Pos(0, 0, 1.5) * Box(60, 50, 3))[1])[0] == 0  # noqa: F405


def test_a_thin_rib_counts_however_narrow_it_is():
    frame, others = lying(Pos(0, 0, 11) * Box(60, 50, 2), Pos(1.5, 0, 6) * Box(0.3, 50, 8))  # noqa: F405
    assert inside._free(frame, "in front", others)[0] == pytest.approx(2, abs=0.01)
    assert inside._free(frame, "in front", others, 4, (30, 15))[0] == pytest.approx(10, abs=0.01)


def test_a_board_that_leans_is_measured_along_its_own_front():
    from nurb.builder import to_mesh

    turn = Rot(20, 0, 0)  # noqa: F405
    piece = inside.Piece("0", "Board", "bought")
    piece.parts = [("part", np.asarray(to_mesh(turn * Pos(0, 0, -0.8) * Box(40, 30, 1.6)).triangles, dtype=float))]  # noqa: F405
    frame = inside.Frame("board", {**BOARD.record, "front": [0, 0, 1], "top": [0, 1, 0]}, piece)
    lid = np.asarray(to_mesh(turn * Pos(0, 0, 8) * Box(60, 60, 2)).triangles, dtype=float)  # noqa: F405
    assert frame.face and inside._free(frame, "in front", lid)[0] == pytest.approx(7, abs=0.02)


def test_enough_room_is_never_called_too_little_by_rounding():
    record, glb = box(above=10.8, needs=10.5)
    record["rooms"] = inside.measured(record, glb)
    assert not [f for f in circuit.check(record)["findings"] if f["rule"] == "no_room"]
    assert not inside.look(record, glb)["lines"][0].get("short")


def test_a_bought_box_is_a_case_too():
    record, glb = box()
    placed, _ = inside._pieces(glb)
    placed["0"].how = "bought"
    assert inside._case(placed, list(inside._frames(record, placed).values())) == {"0"}


def test_very_fine_triangles_are_looked_at_in_parts():
    fine = np.tile(np.array([[[0, 0, 0], [100, 0, 0], [100, 0.1, 0]]], dtype=float), (20_000, 1, 1))
    batches = [len(points) for points in inside._sampled(fine, 0.8)]
    assert sum(batches) < 2 * inside.MOST_POINTS and max(batches) < 4_000_000


def test_the_ledge_a_board_rests_on_is_not_beside_it():
    frame, others = lying(Pos(0, 0, 2) * Box(40.8, 30.8, 4), Pos(21.4, 0, 0) * Box(2, 40, 8))  # noqa: F405
    assert inside._free(frame, "right", others)[0] == pytest.approx(0.4, abs=0.01)


def test_a_side_with_nothing_there_is_open_and_not_unknown():
    record, glb = box()
    record["devices"]["board"]["piece"] = "0"  # the case alone, and nothing above it
    assert inside.measured(record, glb)[0]["open"] is True


def test_a_wire_between_two_things_that_sit_close_is_still_drawn():
    """A slot of 2.2 mm beside the board is narrower than the air a wire likes, and wide enough for it."""
    @assembly  # noqa: F405
    def case():
        shell = Box(48.4, 34, 44) - Box(44.4, 30, 40) - Pos(8, 15, 12) * Rot(90, 0, 0) * Cylinder(4, 10)  # noqa: F405
        board = device(BOARD, Pos(0, -4, 0) * Box(40, 1.6, 30), called="board", front="-Y")  # noqa: F405
        lamp = device(LAMP, Pos(90, 40, 0) * Box(8, 8, 8), called="lamp")  # noqa: F405
        shelf = Pos(0, -4, 0) * (Box(44.4, 6, 40) - Box(40, 7, 30) - Pos(21.1, 0, 0) * Box(2.2, 7, 30) - Pos(0, -3, -16) * Box(44, 4, 3))  # noqa: F405
        wire((lamp, "A"), (board, "OUT"), "red", signal="lamp", through=shell)  # noqa: F405
        return [shell, board, lamp, shelf]

    made = case()
    seen = inside.look(circuit.clean(json.loads(json.dumps(made._nurb_scene.circuit))), to_glb(made))
    assert len(seen["cables"]) + len(seen["lost"]) == 1
    assert not seen["lost"]


def test_a_sensor_in_the_pot_is_not_in_the_case_that_hooks_over_its_rim():
    """The back has a hook, so its size reaches over the pot, and the soil sensor stands within that size."""
    @assembly  # noqa: F405
    def plant():
        shell = Box(44, 34, 60) - Box(40.8, 30, 56) - Pos(8, 15, 20) * Rot(90, 0, 0) * Cylinder(4, 10)  # noqa: F405
        shell += Pos(0, 66, 28) * Box(20, 100, 4) + Pos(0, 114, 0) * Box(20, 4, 60)  # noqa: F405
        board = device(BOARD, Pos(0, -4, 0) * Box(40, 1.6, 30), called="board", front="-Y")  # noqa: F405
        soil = device(SENSOR, Pos(0, 70, -10) * Box(40, 1.6, 30), called="soil", front="-Y")  # noqa: F405
        wire((soil, "SIG"), (board, "OUT"), "yellow", signal="soil", through=shell)  # noqa: F405
        return [shell, board, soil]

    made = plant()
    seen = inside.look(circuit.clean(json.loads(json.dumps(made._nurb_scene.circuit))), to_glb(made))
    assert seen["held"] == ["1"] and seen["box"][1][1] > 100 and seen["lost"] == []
    assert [c["color"] for c in seen["cables"]] and len(seen["cables"]) == 1
