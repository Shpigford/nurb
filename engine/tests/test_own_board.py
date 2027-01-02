"""A circuit board of the person's own in a design: which wires go onto it, where everything lies, and that the checks see it."""

import functools
import pathlib

import once
import pytest

from nurb import Box, Cylinder, Pos, Rot, answers, assembly, circuit, engine_run, footprints, mount_board, own_board as boards, reach
from nurb.electronics import device, known, own_board, plug, runs, wire


@pytest.fixture(autouse=True)
def _open(monkeypatch):
    monkeypatch.setattr(boards, "OPEN", True)


def plant(size=(60, 45), turn=Rot(), wrong=False, onto=("soil", "cable"), pico_kind="pico"):
    """The plant that waters itself, its loose wires on a board, or with `onto` empty as it is without one."""

    @assembly
    def waterer():
        front, up = (tuple(round(v) for v in (turn * Pos(*way)).position) for way in ((0, 0, 1), (0, 1, 0)))
        said = lambda way: "+-"[sum(way) < 0] + "XYZ"[[abs(v) for v in way].index(1)]  # noqa: E731
        pico = device(known(pico_kind), turn * (Pos(-14, 0, 20) * Box(21, 51, 1)), called="pico", front=said(front), top=said(up))
        soil = device(known("soil"), Pos(0, 200, 0) * Box(23, 1.6, 98), called="soil")
        driver = device(known("driver"), Pos(200, 0, 8) * Box(25.4, 17.7, 1.6), called="driver", front="+Z", top="+Y")
        cable, charger = device(known("driver_cable"), called="cable"), device(known("charger"), called="charger")
        pump = device(known("pump"), Pos(200, 100, 0) * Box(44, 23, 23), called="pump")
        plug(cable, driver, {"red plug": "VIN", "black plug": "GND", "white plug": "SIG"})
        wire((cable, "red"), (pico, "GND" if wrong else "VSYS"), "red")
        wire((cable, "black"), (pico, "VSYS" if wrong else "GND"), "black")
        wire((cable, "white"), (pico, "GP15"), "white")
        wire((soil, "VCC"), (pico, "3V3"), "red")
        wire((soil, "GND"), (pico, "GND"), "black")
        wire((soil, "AOUT"), (pico, "GP26"), "blue", signal="soil")
        wire((pump, "red"), (driver, "OUT+"), "red")
        wire((pump, "black"), (driver, "OUT-"), "black")
        plug(charger, pico, {"USB": "USB", "GND": "USB GND"})
        runs(pico, "waterer")
        things = {"soil": soil, "cable": cable}
        board = [own_board(pico, *(things[name] for name in onto), size=size)] if onto else []
        return [pico, soil, driver, pump, *board]

    return waterer()


@functools.cache
def record(**more):
    return circuit.clean(plant(**more)._nurb_scene.circuit)


def said(record):
    out = circuit.check(record)
    return [(f["severity"], f["rule"]) for f in out["findings"]], out["signals"], out["budget"]


def test_the_checks_say_the_same_with_and_without_the_board():
    with_it, without = record(), record(onto=())
    assert said(with_it) == said(without)
    assert said(with_it)[1] == {"pico": {"soil": "board.GP26", "pump": "board.GP15"}}


def test_a_wrong_wire_is_found_through_the_board():
    with_it, without = record(wrong=True), record(wrong=True, onto=())
    assert said(with_it)[0] == said(without)[0]
    assert any(level == "fail" for level, _ in said(with_it)[0])


def test_what_is_on_the_board_is_no_loose_wire_any_more():
    assert circuit.jumpers(record(onto=())) == {"Jumper wire, pin to socket": 3}
    assert set(circuit.jumpers(record())) == {footprints.SOCKETS, footprints.PINS, circuit.SOLDER}
    joins = record()["joins"]
    assert [(join["kind"], join["pairs"][0][0][0], join["pairs"][0][1][0]) for join in joins] == [
        ("plug", "pico", "board"), ("plug", "cable", "driver"), ("wire", "cable", "board"), ("wire", "cable", "board"), ("wire", "cable", "board"),
        ("plug", "soil", "board"), ("wire", "pump", "driver"), ("wire", "pump", "driver"), ("plug", "charger", "pico"),
    ]
    assert len(joins[5]["pairs"]) == 3 and joins[5]["signals"] == {"AOUT": "soil"}


def test_no_loose_wire_is_left_for_a_pin_that_sits_in_the_board():
    """Somebody would have the board, and no place for the pump's wires."""
    from nurb.board_offer import _plugs

    with pytest.raises(ValueError, match="'cable' is wired to the Pico and not in own_board"):
        plant(onto=("soil",))
    assert _plugs(record(onto=())) == [3, 3]


@functools.cache
def night_light(size=(62, 44)):
    """A motion sensor and lights, soldered in by their wires, on the same two pins of the Pico."""

    @assembly
    def light():
        pico = device(known("pico"), Pos(0, 0, 20) * Box(21, 51, 1), called="pico", front="+Z", top="+Y")
        things = [device(known(name, soldered=True), called=name) for name in ("motion", "lights")]
        for thing in things:
            for to, pin, color in (("GND", "GND", "black"), ("3V3", "3V3", "red"), ("GP4", "SDA", "blue"), ("GP5", "SCL", "yellow")):
                wire((pico, to), (thing, pin), color, **({"signal": pin.lower()} if pin[0] == "S" else {}))
        plug(device(known("charger"), called="charger"), pico, {"USB": "USB", "GND": "USB GND"})
        return [pico, own_board(pico, *things, size=size)]

    return circuit.clean(light()._nurb_scene.circuit)


def test_what_has_no_plug_is_soldered_in_wire_by_wire():
    from nurb import board_files, board_page
    from nurb.wiring_steps import Table

    one = night_light()
    assert said(one)[0] == [] and [row.get("solder") for row in one["own_board"]["rows"]] == [True, True]
    assert board_files.saved(one, "Night light", 1), "the reader follows every wire to its pin"
    assert footprints.PINS not in circuit.supplies(one) and circuit.supplies(one)[footprints.SOCKETS] == 2
    assert "2 rows of 20 sockets." in board_page.on_paper(one)
    steps = Table(one).before({})
    assert [step.get("joints") for step in steps if step.get("joints")] == [40, 8, 8]
    assert "Black and red wires: circuit board to motion sensor." in [step["text"] for step in steps]


def test_what_feeds_the_board_carries_everything():
    """A battery's two wires get traces for all that hangs on them, and not for the little it takes itself."""
    from nurb import board_files

    @assembly
    def light():
        pico = device(known("pico_on_batteries"), Pos(0, 0, 20) * Box(21, 51, 1), called="pico", front="+Z", top="+Y")
        lights, box = device(known("lights", soldered=True), called="lights"), device(known("batteries_with_wires"), called="batteries")
        for to, pin, color in (("GND", "GND", "black"), ("3V3", "3V3", "red"), ("GP4", "SDA", "blue"), ("GP5", "SCL", "yellow")):
            wire((pico, to), (lights, pin), color, **({"signal": pin.lower()} if pin[0] == "S" else {}))
        diode = device(known("diode"), called="diode")
        wire((diode, "striped leg"), (pico, "VSYS"), "gray")
        wire((box, "red"), (diode, "plain leg"), "red", solder=True)
        wire((box, "black"), (pico, "GND"), "black")
        return [pico, own_board(pico, lights, box, diode, size=(60, 46))]

    one = circuit.clean(light()._nurb_scene.circuit)
    assert said(one)[0] == [] and min(boards.loud(one)[wire] for wire in ("batteries", "diode")) >= 110 and board_files.saved(one, "Night light", 1)


def test_the_pico_sits_in_it_on_the_picture_too():
    from nurb.wiring_map import Map

    map_ = Map(record())
    assert map_.stacked[1] == ("pico", "board") and 1 not in map_.wires
    assert map_.clusters[map_.hub] == ["pico", "board"]
    assert not [wrong for d in ("pico", "board") for wrong in map_.places[d].face.wrong]


def test_it_keeps_the_wires_as_they_were_written():
    own = record()["own_board"]
    assert own["wires"] == [[["cable", "red"], ["pico", "VSYS"]], [["cable", "black"], ["pico", "GND"]], [["cable", "white"], ["pico", "GP15"]],
                            [["soil", "VCC"], ["pico", "3V3"]], [["soil", "GND"], ["pico", "GND"]], [["soil", "AOUT"], ["pico", "GP26"]]]
    assert [(row["title"], [label for _, label, _ in row["pins"]]) for row in own["rows"]] == [("Soil", ["GND", "3V3", "AOUT"]), ("Pump", ["GND", "5V", "SIG"])]


@pytest.mark.parametrize("turn", [Rot(), Rot(0, 0, 90), Rot(0, 180, 0), Rot(90, 0, 0), Rot(0, 90, 0) * Rot(0, 0, 180)])
def test_every_socket_is_under_its_pin(turn):
    """From the shapes in the design alone: where the Pico's pins are, by its own drawing, and where the board has their holes."""
    scene = plant(turn=turn)._nurb_scene
    pico, board = scene.statics[0], scene.statics[-1]
    own = circuit.clean(scene.circuit)["own_board"]
    laid = boards.lay(own["size"], ("pico", "raspberry_pi_pico"), own["rows"])
    place = boards.under(pico, *(tuple((turn * Pos(*way)).position) for way in ((0, 0, 1), (0, 1, 0))))
    assert abs((place * boards.solid(laid, "pico") - board).volume) < 1e-3
    for pad, hole in zip(footprints.MODULES["raspberry_pi_pico"].pads, laid.holes):
        # The Pico as it was drawn, chips up, plug at +Y, its middle at -14, 0 and its underside at 19.5
        pin = (turn * Pos(pad.at[0] - 10.5 - 14, pad.at[1] - 25.5, 19.5)).position
        there = (place * Pos(*hole.at, boards.OVER)).position
        assert (pin - there).length < 1e-6 and hole.pin == pad.pin


def test_the_usb_plug_is_at_the_edge_and_nothing_lies_in_its_way():
    laid = boards.lay((60, 45), ("pico", "raspberry_pi_pico"), record()["own_board"]["rows"])
    usb, _, long, _ = laid.module
    assert usb - 1.3 <= 0  # the metal of the plug reaches over the edge
    assert usb + long < 60


@pytest.mark.parametrize("size", [(60, 45), (53, 45), (80, 60), (120, 50)])
def test_nothing_lies_on_something_else(size):
    laid = boards.lay(size, ("pico", "raspberry_pi_pico_w"), record()["own_board"]["rows"])
    w, h = size
    boxes = [(max(0, x - boards.HEAD), max(0, y - boards.HEAD), min(w, x + boards.HEAD), min(h, y + boards.HEAD)) for x, y in laid.screws]
    x, y, long, deep = laid.module
    boxes.append((x, y, x + long, y + deep))
    rows = {}
    for hole in laid.holes[40:]:
        rows.setdefault(hole.part, []).append(hole.at)
    boxes += [(min(a for a, _ in at) - 1.27, at[0][1] - 1.27, max(a for a, _ in at) + 1.27, at[0][1] + 1.27) for at in rows.values()]
    for word in laid.words[2:]:
        long, high = boards.canvas.wide(word.says, word.size), word.size * boards.CAPITAL
        a, b = (high, long) if word.turned else (long, high)
        boxes.append((word.at[0] - a / 2, word.at[1] - b / 2, word.at[0] + a / 2, word.at[1] + b / 2))
    for n, (a, b, c, d) in enumerate(boxes):
        assert a >= 0 and b >= 0 and c <= w and d <= h
        for e, f, g, i in boxes[n + 1:]:
            assert c <= e + 1e-6 or g <= a + 1e-6 or d <= f + 1e-6 or i <= b + 1e-6, ((a, b, c, d), (e, f, g, i))


def test_each_place_has_a_frame_round_its_word_and_its_pins():
    laid = boards.lay((60, 46), ("pico", "raspberry_pi_pico"), record()["own_board"]["rows"])
    for (x, y, a, b), title in zip(sorted(laid.frames), ("Soil", "Pump")):
        word = next(word for word in laid.words if word.says == title)
        assert x < word.at[0] < x + a and y < word.at[1] < y + b
        assert sum(x < hole.at[0] < x + a and y < hole.at[1] < y + b for hole in laid.holes) == 3
    (a, *_, ), (b, *_) = sorted(laid.frames)
    assert b - a - sorted(laid.frames)[0][2] >= boards.BETWEEN - 1e-6


def test_every_pin_lies_on_one_grid():
    for size in ((60, 45), (77.3, 51.7)):
        holes = boards.lay(size, ("pico", "raspberry_pi_pico"), record()["own_board"]["rows"]).holes
        for hole in holes:
            for at, first in zip(hole.at, holes[0].at):
                steps = (at - first) / footprints.GRID
                assert abs(steps - round(steps)) < 0.01


def test_a_board_that_is_too_small_says_which_size_would_do():
    with pytest.raises(ValueError, match=r"too small for these parts. Take size=\((\d+), (\d+)\)") as why:
        record(size=(52, 38))
    least = tuple(int(v) for v in str(why.value).split("size=(")[1].split(")")[0].split(", "))
    assert record(size=least)
    with pytest.raises(ValueError, match="too small"):
        record(size=(least[0], least[1] - 1))


def test_no_wire_goes_in_that_still_has_its_plug():
    @assembly
    def thing():
        pico = device(known("pico"), Box(21, 51, 1), called="pico", front="+Z", top="+Y")
        cable = device(known("cable_to_sockets"), called="cable")
        wire((cable, "red"), (pico, "3V3"), "red")
        return [pico, own_board(pico, cable, size=(60, 45))]

    with pytest.raises(ValueError, match="no solder goes there"):
        thing()


@pytest.mark.parametrize("kind", ["insert", "self-tap"])
def test_the_case_gets_a_post_under_each_screw(kind):
    size = (60, 45)
    floor = Pos(0, 0, -1) * Box(80, 60, 2)
    case = mount_board(floor, size, at=(0, 0, 0), standoff=6, kind=kind, ports=False)
    laid = boards.lay(size, ("pico", "raspberry_pi_pico"), record()["own_board"]["rows"])
    board = Pos(-30, -22.5, 6 + boards.THICK) * boards.solid(laid, "pico")
    assert (board & case).volume < 1e-3 if (board & case) else True
    for x, y in laid.screws:
        ring = Pos(x - 30, y - 22.5, 5) * (Cylinder(2.5, 1) - Cylinder(2.3, 2))
        assert (ring & case).volume > 0.9 * ring.volume
    joints = [Pos(hole.at[0] - 30, hole.at[1] - 22.5, 4.5) * Cylinder(footprints.RING / 2, 3) for hole in laid.holes]
    assert min(joint.distance_to(case) for joint in joints) >= 1.0


@pytest.fixture(scope="module")
def cased():
    """The whole plant with the board in its box, built as the app does and read as the serve does."""
    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(boards, "OPEN", True)
        found = once.build(pathlib.Path(__file__).parent / "wired" / "own_board", "waterer")
        assert found["error"] is None, found["error"]
        return answers.checked(found, [])


def test_in_its_case_nothing_is_in_the_way(cased):
    assert cased["findings"] == []
    record = cased["stats"]["_circuit"]
    assert record["ports"] == [{"device": "pico", "open": True}]  # the USB plug gets in, with 1 mm round it
    assert [row["rule"] for row in circuit.told(record)["findings"]] == ["peak"]  # as without a board
    room, over = record["rooms"]
    assert over["device"] == "board" and over["mm"] >= over["needs"] == 15.2  # from the pins up to the lid
    assert room["side"] == "left" and room.get("open")  # asked for above the Pico, which lies on its side here
    wrong, tools = reach.shut(cased["glb_bytes"], cased["stats"].get("hardware") or [], record)
    assert wrong == [] and tools  # a screwdriver gets to every screw, and everything is held


def test_a_case_that_is_tight_round_the_board_says_so(cased):
    import numpy as np

    from nurb import inside

    record = circuit.clean({k: v for k, v in cased["stats"]["_circuit"].items() if k != "ports"})
    whole, _ = inside._pieces(cased["glb_bytes"])
    pico, [(_, pin)] = inside._frames(record, whole)["pico"], inside.sockets(record)

    def said(gap):
        """What a wall that ends so many mm beside the plug leaves of the room nurb asks for."""
        middle = pico.at(*pico.face.pins[pin], inside._port_high(pico, pin)) - pico.right * 6  # its plug is at the left there
        wall = [middle + pico.up * (inside.PLUG[0] / 2 + gap + a) + pico.out * b for a, b in ((0, -9), (0, 9), (9, 0))]
        return inside._at_socket(pico, pin, [(type("Wall", (), {"triangles": np.array([wall]), "name": "tub"})(), np.inf)], inside.SPARE_ROUND)

    assert said(1.1) == {"open": True}
    assert said(0.5)["mm"] == pytest.approx(0.5, abs=0.11)
    [finding] = inside.blocked({**record, "ports": [{"device": "pico", "at": [0, 0, 0], "by": "tub", "tight": 0.5}]})
    assert finding["severity"] == "warn" and "leaves 0.5 mm round the USB plug" in finding["message"] and "12.8 x 8.4 mm" in finding["message"]
    low = {**record, "rooms": [{**room, "mm": 14.0} if room["device"] == "board" else room for room in record["rooms"]]}
    assert "no_room" in [row["rule"] for row in circuit.told(low)["findings"]]


def test_room_beside_the_pico_turns_with_it():
    corner = {"device": "pico", "side": "in front", "at": [6.5, 11.6]}
    assert boards.room_turned(corner)["at"] == [11.6, 14.5]
    assert boards.room_turned({"side": "above", "at": [5]}) == {"side": "left", "at": [16]}
    assert boards.room_turned({"side": "right", "at": [40]}) == {"side": "above", "at": [40]}
