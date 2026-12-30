"""The look inside a case: what is measured there, and where the faces and the cables lie."""

import json
import pathlib
import types
from io import BytesIO

import numpy as np
import pytest
from PIL import Image

from nurb import *  # noqa: F403
from nurb import answers, circuit, inside, known_parts, part_face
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
    assert found[0]["severity"] == "warn" and "9 mm above Board, and it needs 15 mm" in found[0]["plain"]
    line = inside.look(record, glb)["lines"][0]
    assert line["short"] and line["why"] == "It needs 15 mm. For the plug"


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
    assert abs(points[0][0] + 10) < 0.1 and abs(points[0][1] + 4.8) < 0.05  # on the pin itself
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


def test_every_part_nurb_knows_is_found_by_its_face_when_it_is_drawn_as_it_says(monkeypatch):
    from nurb import board_arduino, known_parts, moving

    monkeypatch.setattr(board_arduino, "OPEN", True)
    monkeypatch.setattr(moving, "OPEN", True)  # what is still closed too
    names = [name for name in known_parts.KNOWN if known_parts.known(name).record.get("face")]

    @assembly  # noqa: F405
    def shelf():
        shell = Box(200 * len(names), 200, 120) - Box(200 * len(names) - 4, 200, 116)  # noqa: F405
        return [shell, *(device(known(name), Pos(200 * n - 100 * len(names) + 100, 0, 0) * Rot(90, 0, 0) * true_shape(known(name)), called=name, front="-Y") for n, name in enumerate(names))]  # noqa: F405

    made = shelf()
    seen = inside.look(circuit.clean(json.loads(json.dumps(made._nurb_scene.circuit))), to_glb(made))
    assert seen["missing"] == {} and {face["called"] for face in seen["faces"]} == set(names)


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


def test_a_wire_from_one_box_to_another_leaves_both():
    """A sensor in a little box of its own, away from the one with the board."""
    @assembly  # noqa: F405
    def two():
        shell = lambda: Box(44, 34, 44) - Box(40.8, 30, 40.8) - Pos(8, 15, 12) * Rot(90, 0, 0) * Cylinder(4, 10)  # noqa: E731, F405
        near, far = shell(), Pos(0, 90, 0) * shell()  # noqa: F405
        board = device(BOARD, Pos(0, -4, 0) * Box(40, 1.6, 30), called="board", front="-Y")  # noqa: F405
        soil = device(SENSOR, Pos(0, 86, 0) * Box(40, 1.6, 30), called="soil", front="-Y")  # noqa: F405
        wire((soil, "SIG"), (board, "OUT"), "yellow", signal="soil")  # noqa: F405
        return [near, far, board, soil]

    made = two()
    seen = inside.look(circuit.clean(json.loads(json.dumps(made._nurb_scene.circuit))), to_glb(made))
    assert not seen["lost"] and len(seen["cables"]) == 2 and all(row["leaves"] for row in seen["cables"])
    for row in seen["cables"]:
        y = np.array(row["points"][:-inside.AWAY])[:, 1]
        low = 0 if row["ends"][0] == "board" else 90
        assert low - 17 < y.min() and low + 17 < y.max() < low + 26, "through its own hole, and no farther"


def test_boxes_that_touch_are_one_box():
    shape = lambda x: types.SimpleNamespace(bounds=(np.array([x, 0, 0.0]), np.array([x + 10, 10, 10.0])))  # noqa: E731
    boxes = inside._boxes({"a": shape(0), "b": shape(20.5), "c": shape(10.2), "d": shape(60), "not": shape(35)}, {"a", "b", "c", "d"})
    assert sorted((b[0][0], b[1][0]) for b in boxes) == [(0, 30.5), (60, 70)]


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


# ---------------------------------------------------------------- the USB plug


PORT = {"name": "Brain", "size": [40, 30], "color": "blue", "pieces": [{"piece": "usb", "at": [16, -1], "size": [8, 5.6]}]}


def usb(opening=(11.5, 7), side="top", seen=True, front="-Y", through=False, off=0.0, slot=False, far=0.0, turn=None, wide=40, cable=None, closed=True):
    """A closed 2 mm case round a board with its USB port at one edge, 1 mm from the wall or `far` more, and an opening there."""
    pieces = [{"piece": "usb", "at": {"top": [16, -1], "left": [-1, 11], "right": [35.4, 11]}[side], "size": [8, 5.6] if side == "top" else [5.6, 8], "side": side}]
    kind = component("Brain", pins={"USB": need(5.0), "GND": ground()}, sources=NOTE, runs="raspberry_pi_pico", face={**PORT, "size": [wide, 30], "pieces": pieces if seen else []})  # noqa: F405
    charger = component("USB charger", pins={"USB": supply(5.0, gives=1000), "GND": ground()}, sources=NOTE)  # noqa: F405

    @assembly  # noqa: F405
    def case():
        turned = turn or Rot(0, 0, 0)  # noqa: F405
        shell = Box(88 + 2 * far, 34, 74 + 2 * far) - Box(84 + 2 * far, 30, 70 + 2 * far)  # noqa: F405
        away = {"top": Rot(0, 0, 0), "right": Rot(0, 90, 0), "left": Rot(0, -90, 0)}[side]  # noqa: F405
        # The board's front is at y = -4.8, and the middle of a port 1.3 in front of it.
        if opening:
            w, h = opening
            cut = extrude(SlotOverall(w, h) if slot else Rectangle(w, h), 200)  # noqa: F405
            shell -= away * Pos(0, -6.1 + off, 0) * cut  # noqa: F405
        board = device(kind, turned * Pos(0, -4, 0) * Box(wide, 1.6, 30), called="brain", **({"front": front} if front else {}))  # noqa: F405
        shell = turned * shell
        drawn = away * Pos(0, -6.1 + off, 26) * Box(10.8, 6.4, 18)  # noqa: F405
        power = device(charger, *([drawn] if cable == "device" else []), called="charger")  # noqa: F405
        plug(power, board, {"USB": "USB", "GND": "GND"}, **({"through": shell} if through else {}))  # noqa: F405
        return [*([shell] if closed else [made(Pos(0, -4, 24) * Box(60, 30, 4), "bought", "A shelf")]), board, *([power] if cable == "device" else []), *([made(drawn, "bought", "Micro USB cable")] if cable == "bought" else [])]  # noqa: F405

    whole = case()
    record, glb = circuit.clean(json.loads(json.dumps(whole._nurb_scene.circuit))), to_glb(whole)
    record["ports"], usb.glb = inside.ports(record, glb), glb
    return record, inside.blocked(record)


@pytest.mark.parametrize("how", [
    {}, {"side": "left"}, {"side": "right"}, {"opening": (10.9, 6.5)}, {"far": 60.0}, {"seen": False}, {"seen": False, "opening": (11, 6.6), "side": "right"}, {"turn": Rot(0, 0, 20)},  # noqa: F405
    {"cable": "device"}, {"cable": "bought"}, {"wide": 10, "seen": False}, {"closed": False, "seen": False},
    {"opening": (12.5, 7.5), "slot": True}, {"through": True, "opening": None},
])
def test_a_plug_that_gets_in_is_no_finding(how):
    record, found = usb(**how)
    assert found == [] and record["ports"] == ([] if "through" in how else [{"device": "brain", "open": True}])


@pytest.mark.parametrize("how, mm", [({"off": 0.6}, 0.3), ({"opening": (9, 5)}, 0.9), ({"opening": (10, 8), "side": "right"}, 0.4), ({"opening": (10, 8), "far": 60.0}, 0.4)])
def test_what_is_in_the_way_of_the_plug_is_said_with_how_much(how, mm):
    record, [found] = usb(**how)
    assert record["ports"][0]["mm"] == pytest.approx(mm, abs=0.051) and found["severity"] == "fail"
    assert found["message"].startswith("The ") and f"is {record['ports'][0]['mm']:g} mm in the way of the USB plug." in found["message"]


def test_a_port_behind_a_closed_wall_is_found_with_and_without_its_place():
    record, [found] = usb(opening=None)
    assert record["ports"][0]["shut"] and "right in front of the Brain's USB port, so no plug gets in" in found["message"]
    for opening in (None, (9, 5)):
        record, [found] = usb(opening=opening, seen=False)
        assert record["ports"][0]["nowhere"] and "no USB plug gets to the Brain" in found["message"]


def test_an_agent_hears_what_to_do_or_that_nobody_could_look():
    from nurb import checks, guide

    record, [found] = usb(opening=None)
    assert "usb_not_measured" not in circuit.brief(circuit.told(record)) and found["label"] == checks.LABELS[found["rule"]]
    assert "through=back" in guide.topic_text("electronics-case") and found["rule"] in (pathlib.Path(guide.__file__).parent / "topics" / "electronics-case.md").read_text().splitlines()[1]
    record, found = usb(opening=None, front=None)
    assert found == [] and "Give brain its front=" in circuit.brief(circuit.told(record))["usb_not_measured"]
    # What the design says of it itself is thrown away.
    assert "ports" not in circuit.clean({**record, "ports": [{"device": "brain", "open": True}]})


def test_a_blocked_plug_is_a_problem_of_the_design():
    record, [found] = usb(opening=None)
    stats = {"_circuit": {k: v for k, v in record.items() if k != "ports"}}
    forged = {**found, "message": "Nothing to see"}
    result = answers.checked({"stats": stats, "glb_bytes": usb.glb, "findings": [forged]}, [])
    assert result["findings"] == [found] and found["where"] == [0.0, -6.1, 16.0]


@pytest.mark.parametrize("turned", [False, True])
def test_the_pins_of_a_pico_need_their_room_whether_the_design_asks_or_not(turned):
    """A real design had the pins 7 mm from the front wall, asked for room behind the board, and was told that it fits."""
    pico, daylight = known("pico"), known("daylight")  # noqa: F405

    @assembly  # noqa: F405
    def case():
        shell = Box(80, 80, 44) - Box(76, 76, 40)  # noqa: F405
        # Its pins look down at the floor, 7 mm away, or up into 32 mm of room.
        place = Pos(0, 0, -11.4) * (Rot(0, 180, 0) if turned else Rot(0, 0, 0))  # noqa: F405
        board = device(pico, place * Box(21, 51, 1.6), called="pico", front="-Z" if turned else "+Z", top="+Y")  # noqa: F405
        chain(board, device(daylight, called="daylight"))  # noqa: F405
        room(board, "behind", 5, "Air")  # noqa: F405
        return [shell, board]

    made = case()
    record = circuit.clean(json.loads(json.dumps(made._nurb_scene.circuit)))
    record["rooms"] = inside.measured(record, to_glb(made))
    short = [f["plain"] for f in circuit.check(record)["findings"] if f["rule"] == "no_room"]
    assert (len(short) == 1 and "in front of" in short[0] and "sockets on its pins" in short[0]) if turned else short == []


# From the maker's own 3D model of the Pico (Pico-R3.step): the board is 1.0 mm thick, and its port stands on the chips' side, from
# the board to 2.52 mm. The data sheet's Figure 4 has the test points, which lie among the names, "on reverse side".
PICO_PORT = 2.52 / 2


@pytest.mark.parametrize("turned", [False, True])
@pytest.mark.parametrize("shape", ["true", 1.6, 1.0])
def test_the_usb_port_of_a_pico_is_on_the_side_of_its_chips(shape, turned):
    """nurb once wanted the opening on the side with the names, about 4 mm from the port, and a printed case took no plug."""
    pico, charger = known("pico"), known("charger")  # noqa: F405
    solid = true_shape(pico) if shape == "true" else Pos(0, 0, shape / 2) * Box(21, 51, shape)  # noqa: F405
    thick = 1.6 if shape == "true" else shape

    def said(opening):
        @assembly  # noqa: F405
        def case():
            turn = Rot(0, 180, 0) if turned else Rot(0, 0, 0)  # noqa: F405
            shell = Box(60, 70, 60) - Box(56, 66, 56) - turn * Pos(0, 34, opening) * Box(11.5, 10, 7)  # noqa: F405
            board = device(pico, turn * Pos(0, 7, 0) * solid, called="pico", front="-Z" if turned else "+Z", top="+Y")  # noqa: F405
            plug(device(charger, called="charger"), board, {"USB": "USB", "GND": "USB GND"})  # noqa: F405
            return [shell, board]

        made = case()
        record = circuit.clean(json.loads(json.dumps(made._nurb_scene.circuit)))
        record["ports"] = inside.ports(record, to_glb(made))
        return [f["rule"] for f in inside.blocked(record)]

    assert said(-PICO_PORT) == []  # under the board, whose names look up
    assert said(thick + 1.3) == ["plug_blocked"]


def test_a_pico_in_its_screw_board_is_seen_from_above_with_its_port():
    pico, screws, charger = known("pico"), known("screws"), known("charger")  # noqa: F405

    def said(opening):
        @assembly  # noqa: F405
        def case():
            shell = Box(60, 70, 60) - Box(56, 66, 56) - Pos(0, 34, opening) * Box(11.5, 10, 7)  # noqa: F405
            sits = device(screws, Pos(0, 5, -10.1) * true_shape(screws), called="screws", front="+Z", top="+Y")  # noqa: F405
            board = device(pico, Pos(0, 5, 0) * Box(21, 51, 1.6), called="pico", front="+Z", top="+Y")  # noqa: F405
            chain(board, sits)  # noqa: F405
            plug(device(charger, called="charger"), board, {"USB": "USB", "GND": "USB GND"})  # noqa: F405
            return [shell, sits, board]

        made = case()
        record = circuit.clean(json.loads(json.dumps(made._nurb_scene.circuit)))
        record["ports"] = inside.ports(record, to_glb(made))
        return [f["rule"] for f in inside.blocked(record)]

    assert said(0.8 + PICO_PORT) == [] and said(-0.8 - PICO_PORT) == ["plug_blocked"]


@pytest.mark.parametrize("kind", ["adafruit_feather_rp2040", "adafruit_qtpy_rp2040", "feather_m4_express", "waveshare_rp2040_zero"])
def test_the_opening_for_a_plug_is_looked_for_where_the_maker_has_the_port(kind):
    """A printed opening easily comes out 0.2 mm smaller than drawn, and at the usual height a USB-C plug had 0.1 mm to spare."""
    board, charger = known(kind), known("charger")  # noqa: F405
    face = part_face.of(board.record)
    [port] = [pin for pin, end in face.ends.items() if end == "port"]
    middle, (ox, oy) = face.ports[face.pins[port]], face.outs[port]
    assert 1.2 < middle < 1.7

    def said(high):
        @assembly  # noqa: F405
        def case():
            shell = Box(100, 100, 60) - Box(96, 96, 56) - Pos(49 * ox, -49 * oy, face.thick + high) * Box(10 if ox else 11.5, 10 if oy else 11.5, 6.8)  # noqa: F405
            # Its port 2 mm from the wall, in the middle of it.
            x, y = face.pins[port]
            at = Pos(46 * ox - (x - face.w / 2), -46 * oy - (face.h / 2 - y), 0)  # noqa: F405
            one = device(board, at * true_shape(board), called="board", front="+Z", top="+Y")  # noqa: F405
            plug(device(charger, called="charger"), one, {"USB": "USB", "GND": "USB GND"})  # noqa: F405
            return [shell, one]

        made = case()
        record = circuit.clean(json.loads(json.dumps(made._nurb_scene.circuit)))
        record["ports"] = inside.ports(record, to_glb(made))
        return [f["rule"] for f in inside.blocked(record)]

    assert said(middle) == [] and said(middle - 0.4) == said(middle + 0.4) == ["plug_blocked"]
    assert f"the middle of its opening at Z {round(face.thick + middle, 1):g}" in known_parts.measures(kind)
