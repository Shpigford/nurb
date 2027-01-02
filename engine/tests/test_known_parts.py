"""The bought parts an agent takes by name: right by themselves, and good together on both boards."""

import itertools
import json
import math
import pathlib
import re

import pytest

from nurb import Box, Pos, Rot, assembly, board_arduino, board_book, board_finding, circuit, color, guide, known_parts, moving, needed, part_face, quotes, wiring_words
from nurb.wiring_map import Map
from nurb.electronics import back, chain, component, device, ground, known, need, pad, plug, runs, supply, true_shape, wire

READY = pathlib.Path(guide.__file__).parent / "ready"
PLANT = pathlib.Path(__file__).parents[1] / "examples" / "electronics" / "plant" / "parts_used.py"
ON_CABLE = ("air", "beeper", "button", "clock", "co2", "daylight", "distance", "knob", "lights", "motion", "scale", "screen", "shaking")
OWN_WIRES = ("door", "servo", "fan", "soil", "microphone")
PICO_ONLY = {"servo", "fan", "microphone"}  # a CLUE has no 5 V, and hears by itself
FINE = {"peak"}  # what a small motor asks for in the moment it starts
CLUES_OWN = {0x1C, 0x39, 0x44, 0x6A, 0x77}  # what already answers on a CLUE's cable


def found(design, but=FINE):
    record = circuit.clean(design()._nurb_scene.circuit)
    return [f"{f['severity']} {f['rule']}: {f['plain']}" for f in circuit.check(record)["findings"] if f["rule"] not in but]


def together(board, names):
    """These parts on this board, wired as their pages say."""
    @assembly
    def thing():
        made = {name: device(known(name), Box(20, 5, 20), called=name) for name in names}
        out, one = list(made.values()), device(known(board), Box(21, 2, 51), called="board")
        out.append(one)
        own = [name for name in names if name in OWN_WIRES]
        at, first = lambda pin: (one, pin), one
        if board == "pico" and own:
            first = device(known("screws"), Box(43, 10, 52), called="screws")
            out.append(first)
            at = lambda pin: (first, f"{pin} screw")  # noqa: E731
        if cabled := [made[name] for name in names if name in ON_CABLE]:
            chain(*((one, first) if first is not one else (one,)), *cabled)
        elif first is not one:
            chain(one, first)
        if "scale" in names:
            cell = device(known("load_cell"), Box(75, 12.7, 12.7), called="cell")
            out.append(cell)
            for color, pin in (("red", "E+"), ("black", "E-"), ("white", "A-"), ("green", "A+")):
                wire((cell, color), (made["scale"], pin), color)
        if "door" in names:
            wire((made["door"], "A"), at("GP14" if board == "pico" else "0"), "white", signal="door")
            wire((made["door"], "B"), at("GND"), "white")
        if "soil" in names:
            for a, b, color in (("VCC", "3V3", "red"), ("GND", "GND", "black")):
                wire((made["soil"], a), at(b if board == "pico" or b == "GND" else "3V"), color)
            wire((made["soil"], "AOUT"), at("GP26" if board == "pico" else "1"), "blue", signal="soil")
        if "servo" in names:
            cable = device(known("servo_cable"), called="servo_cable")
            plug(cable, made["servo"], {"black plug": "brown", "red plug": "red", "white plug": "yellow"})
            wire((cable, "red"), at("VSYS"), "red")
            wire((cable, "black"), at("GND"), "black")
            wire((cable, "white"), at("GP16"), "white", signal="servo")
        if "microphone" in names:
            cable = device(known("cable_to_pins"), called="ears_cable")
            plug(cable, made["microphone"], {"black plug": "GND", "red plug": "VDD", "blue plug": "DAT", "yellow plug": "CLK"})
            for color, pin, signal in (("red", "3V3", None), ("black", "GND", None), ("blue", "GP20", "mic_data"), ("yellow", "GP21", "mic_clock")):
                wire((cable, color), at(pin), color, signal=signal)
        if "fan" in names:
            cable, driver = device(known("driver_cable"), called="driver_cable"), device(known("driver"), Box(25, 5, 18), called="driver")
            out.append(driver)
            plug(cable, driver, {"red plug": "VIN", "black plug": "GND", "white plug": "SIG"})
            for color, pin in (("red", "VSYS"), ("black", "GND"), ("white", "GP15")):
                wire((cable, color), at(pin), color)
            wire((made["fan"], "red"), (driver, "OUT+"), "red")
            wire((made["fan"], "black"), (driver, "OUT-"), "black")
        plug(device(known("charger"), called="charger"), one, {"USB": "USB", "GND": "USB GND"})
        runs(one, "main")
        return out

    return thing


def can(board, names):
    return board == "pico" or not PICO_ONLY & set(names)


@pytest.mark.parametrize("board", ["pico", "clue"])
@pytest.mark.parametrize("many", [1, 2])
def test_each_one_and_every_two_go_together_without_a_finding(board, many):
    wrong = {names: said for names in itertools.combinations((*ON_CABLE, *OWN_WIRES), many) if can(board, names) and (said := found(together(board, names)))}
    assert wrong == {}


@pytest.mark.parametrize("names", [
    ("motion", "daylight", "lights"), ("shaking", "beeper", "button"), ("air", "screen", "beeper"), ("door", "beeper", "lights"), ("distance", "screen", "button"),
    ("knob", "screen", "beeper"), ("scale", "screen", "button"), ("servo", "door", "button"), ("air", "fan", "screen"), ("button", "beeper", "lights"), ("soil", "servo", "screen"), ("microphone", "screen", "button"), ("clock", "servo", "button"), ("clock", "lights", "beeper"), ("co2", "screen", "button"),
])
@pytest.mark.parametrize("board", ["pico", "clue"])
def test_three_that_people_wish_for_go_together_without_a_finding(board, names):
    if can(board, names):
        assert found(together(board, names)) == []


THREE = [("motion", "daylight", "lights"), ("shaking", "beeper", "button"), ("air", "screen", "beeper"), ("knob", "screen", "servo"), ("servo", "door", "button"), ("microphone", "screen", "button"), ("daylight", "motion", "lights"), ("distance", "scale", "screen", "knob")]


@pytest.mark.parametrize("board", ["pico", "clue"])
def test_no_two_plugs_ever_share_a_socket(board):
    """The second cable on a sensor goes into the socket that is still free, on the picture and in the words."""
    for names in [*itertools.combinations(ON_CABLE, 2), *THREE]:
        if not can(board, names):
            continue
        map_, seen = Map(circuit.clean(together(board, names)()._nurb_scene.circuit)), {}
        for n, pairs in map_.pairs.items():
            for called, pin in {end for pair in pairs for end in pair}:
                place = map_.places[called]
                if place.kind(pin) == "socket" and map_.record["devices"][called]["pins"][map_.named(called, pin)].get("end") == "qt":
                    x, y = place.pin(pin)
                    assert seen.setdefault((called, round(x, 1), round(y, 1)), n) == n, (names, called, pin)
        # And each wire ends at the socket that its cable is in.
        for n, wires in map_.wires.items():
            ends = {end for pair in map_.pairs[n] for end in pair}
            assert all({w.tail, w.head} <= ends and w.colors == [part_face.SMALL_PLUG[map_.named(*w.tail)]] for w in wires if len(wires) > 1), names
        second = [n for n, join in enumerate(map_.record["joins"], 1) if "cable" in join and any(m < n for (called, _), m in map_.sockets.items() if called == join["pairs"][0][0][0])]
        assert all("take the socket that’s still free" in wiring_words.sentence(map_, n) for n in second), names
        boxes = [map_._bounds(root) for root in map_.clusters if root not in map_.outside]
        assert all(a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1] for a, b in itertools.combinations(boxes, 2)), names


def test_too_many_strong_ones_on_a_cable_are_said():
    three = ("button", "motion", "beeper")
    assert found(together("pico", three)) == []
    assert all("pulls_too_hard" in one for one in found(together("clue", three)))
    assert all("pulls_too_hard" in one for one in found(together("pico", (*three, "lights"))))


@pytest.fixture(autouse=True)
def _with_what_drives(monkeypatch):
    """What is still closed for people is held to the same."""
    monkeypatch.setattr(moving, "OPEN", True)
    monkeypatch.setattr(board_arduino, "OPEN", True)


@pytest.mark.parametrize("name", sorted(known_parts.KNOWN))
def test_each_part_is_whole(name):
    record = known(name).record
    assert [pin for pin, it in record["pins"].items() if "end" not in it] == [], "how is it held?"
    assert quotes.check({"devices": {name: record}}) == []
    face = part_face.of(record)
    assert face.wrong == []
    if "face" in record:
        assert set(record["pins"]) - {"USB", "USB GND", "VSYS", "GND", "GP4", "GP5", "3V3", *(p for p in record["pins"] if p in known_parts.USED)} <= set(face.pins)


def test_no_two_answer_to_one_number_and_none_to_a_clues_own():
    numbers = [known(name).record["address"] for name in ON_CABLE]
    assert len(set(numbers)) == len(numbers) and not CLUES_OWN & set(numbers)


@pytest.mark.parametrize("name", [n for n in sorted(known_parts.KNOWN) if n not in ("cable", "cable_to_sockets", "cable_to_pins", "charger", "servo_cable", "driver_cable")])
def test_its_true_shape_is_one_solid_as_big_as_its_face(name):
    kind = known(name)
    shape, (w, h) = true_shape(kind), kind.record["face"]["size"]
    size = shape.bounding_box().size
    assert len(shape.solids()) == 1 and shape.is_valid
    out = 1.3 if name.startswith("pico") else 0  # the port of a Pico reaches out over its edge
    assert abs(size.X - w) < 0.05 and abs(size.Y - h - out) < 0.05
    assert color.coloring(shape) is not None
    x, y, z = re.search(r"at Z 0: ([\d.]+) x ([\d.]+) x ([\d.]+)", known_parts.measures(name)).groups()
    assert max(abs(float(x) - size.X), abs(float(y) - size.Y), abs(float(z) - size.Z)) < 0.06


def test_a_part_keeps_its_colors_where_a_design_puts_it():
    """A screen stays black and its plugs white, also with something written on it, and not all of it the blue of its board."""
    @assembly
    def leaning():
        shape = color.add_color(true_shape(known("screen")), "#f2f2ef", Pos(0, 5, 3.1) * Box(12, 2, 0.4))
        return [device(known("screen"), Rot(-15, 0, 0) * Pos(0, 9, 30) * shape, called="screen"), device(known("air"), Pos(0, 0, 60) * true_shape(known("air")), called="air"), device(known("pump"), Pos(0, 0, 90) * Box(44, 23, 23), called="pump")]

    seen = [{one for one, _ in color.placed_bodies(solid) or color.bodies(solid)} for solid in leaning()._nurb_scene.statics]
    assert {"#1f49a5", "#0b0d10", "#f1efe8", "#f2f2ef"} <= seen[0] and len(seen[1]) > 1 and len(seen[2]) == 1


def test_every_page_is_for_a_part_and_every_part_has_its_program():
    pages = guide.parts()
    code = {name: set(re.findall(r'save_code\(name="(\w+)"', body)) for name, (_, body) in pages.items()}
    assert {name for name in ON_CABLE if code[name] != {name}} == set()
    assert all((READY / one / f"{one}.py").is_file() for ones in code.values() for one in ones)
    said = {name for _, body in pages.values() for name in re.findall(r'known\("(\w+)"', body)}
    assert said == set(known_parts.KNOWN)
    assert len(guide.topic_text("electronics-parts")) < 5700 and all(len(body) < 2500 for _, body in pages.values())


def test_a_page_is_read_by_itself_or_with_others():
    text = guide.topic_text("electronics-parts/motion, air")
    assert 'known("motion")' in text and "holes of 3.3 at (-10.2, 10.2), (10.2, 10.2)" in text and "plug at" in text
    assert "Somebody moves" in text and "in a freezer" in text and "servo" not in text
    assert guide.topic_text("electronics-parts/cable_to_sockets, charger") == guide.topic_text("electronics-parts/no_solder, power"), "each is on the page of what it belongs to"
    with pytest.raises(LookupError, match="no page for lamp"):
        guide.topic_text("electronics-parts/lamp")


def test_what_the_pages_say_of_a_program_is_there():
    for name, (_, body) in guide.parts().items():
        for module, function in re.findall(r"`(\w+)\.(\w+)\(", body):
            if (path := READY / module / f"{module}.py").is_file():
                assert re.search(rf"^def {function}\(", path.read_text(encoding="utf-8"), re.M), f"{name}: {module}.{function}"


def test_the_list_on_the_stage_takes_its_picture_from_a_name():
    [thing], wrong = needed.checked([{"name": "Motion sensor", "note": "SparkFun SEN-17374", "where": "get", "known": "motion"}], [], False, [])
    assert thing["face"]["name"] == "Motion sensor" and wrong == []
    with pytest.raises(needed.Refused, match="doesn't know a part called 'lamp'"):
        needed.checked([{"name": "Lamp", "note": "A lamp", "where": "get", "known": "lamp"}], [], False, [])


def test_the_plants_parts_are_the_same_here():
    plant = {}
    exec(PLANT.read_text(encoding="utf-8"), plant)  # noqa: S102
    # The plant doesn't say yet how its pins are held, and doesn't use the small plugs.
    pins = lambda kind, only: {p: {k: v for k, v in it.items() if k != "end"} for p, it in kind.record["pins"].items() if p in only}  # noqa: E731
    for name, there in (("clue", "CLUE"), ("buckaroo", "BUCKAROO"), ("pump_3v", "PUMP")):
        only = plant[there].record["pins"]
        assert pins(known(name), only) == pins(plant[there], only), name


def test_every_board_among_them_is_one_nurb_loads():
    for name in ("pico", "pico_2", "pico_on_batteries", "clue"):
        assert "why_not" not in board_finding.BOARDS[known(name).record["runs"]]


@pytest.mark.parametrize("board", ["pico", "clue"])
def test_batteries_feed_it(board):
    @assembly
    def alone():
        air = device(known("air"), Box(25, 2, 18), called="air")
        if board == "clue":
            one, power = device(known("clue"), Box(51, 5, 42), called="board"), device(known("batteries"), Box(48, 18, 78), called="power")
            plug(power, one, {"red": "BAT", "black": "BAT GND"})
            chain(one, air)
            return [one, power, air]
        one, screws, power = device(known("pico_on_batteries"), Box(21, 2, 51), called="board"), device(known("screws"), Box(43, 10, 52), called="screws"), device(known("batteries_with_wires"), Box(63, 20, 77), called="power")
        diode = device(known("diode"), called="diode")
        wire((diode, "striped leg"), (screws, "VSYS screw"), "gray")
        wire((power, "red"), (diode, "plain leg"), "red", solder=True)
        wire((power, "black"), (screws, "GND screw"), "black")
        chain(one, screws, air)
        return [one, screws, power, air]

    assert found(alone) == []


def test_a_plain_button_switches_a_motor_the_way_the_guide_says():
    here = [("made up", "printed on it")]
    button = component("Button that stays in", pins={"1": pad(), "2": pad()}, same=[("1", "2")], sources=here)
    motor = component("Motor", pins={"red": need(low=3.0, high=6.0, takes=250, peak=500), "black": back()}, motor=True, always=True, sources=here)
    holder = component("Holder for 3 AA batteries", pins={"red": supply(4.5, gives=1000), "black": ground()}, sources=here)

    @assembly
    def fan():
        cells, press, spins = (device(kind, Box(20, 5, 20), called=name) for kind, name in ((holder, "cells"), (button, "press"), (motor, "spins")))
        wire((cells, "red"), (press, "1"), "red")
        wire((press, "2"), (spins, "red"), "red")
        wire((spins, "black"), (cells, "black"), "black")
        return [cells, press, spins]

    assert found(fan, but=set()) == []


def test_a_part_it_does_not_know_is_refused_with_the_names():
    with pytest.raises(ValueError, match="doesn't know a part called 'lamp'.*motion"):
        known("lamp")
    with pytest.raises(ValueError, match="1, 5, 10 or 20"):
        known("load_cell", kg=3)


def test_the_steps_call_each_thing_by_what_it_is_and_the_screw_board_goes_in_with_its_pico():
    from nurb import wiring_words
    from nurb.wiring_map import Map

    record = circuit.clean(together("pico", ("servo", "air", "beeper"))()._nurb_scene.circuit)
    map_ = Map(record)
    say = lambda n: wiring_words.title(map_, n)  # noqa: E731
    assert [say(n) for n in range(1, 4)] == [
        "Push the Pico onto the screw board.", "Connect the screw board and the temperature sensor with a small 4-pin cable.", "Connect the temperature sensor and the buzzer with a small 4-pin cable."]
    assert "cable_1" not in map_.places, "a cable from plug to plug is no board"
    assert set(map_.clusters[map_.hub]) == {"board", "screws"}
    red = next(n for n, join in enumerate(record["joins"], 1) if join.get("color") == "red")
    assert "the second hole from the top, marked VS" in say(red)


def test_a_hole_nobody_uses_still_counts():
    """The scale board has two for a second load cell, and somebody with a green wire in the hand counts from the left."""
    from nurb import wiring_words
    from nurb.wiring_map import Map

    record = circuit.clean(together("pico", ("scale",))()._nurb_scene.circuit)
    said = {join["color"]: wiring_words.title(Map(record), n) for n, join in enumerate(record["joins"], 1) if join["pairs"][0][0][0] == "cell"}
    assert "third hole from the left, marked A+" in said["green"] and "first hole from the right, marked E+" in said["red"]


@pytest.mark.parametrize("name, at, first", [("air", "left", "GND"), ("air", "right", "SCL"), ("shaking", "top", "SCL"), ("shaking", "bottom", "GND"), ("screws", "top", "SCL"), ("clue", "top", "GND")])
def test_the_small_plugs_wires_lie_as_in_the_makers_board_files(name, at, first):
    w, h = known(name).record["face"]["size"]
    plugs = [p for p in known(name).record["face"]["pieces"] if p["piece"] == "plug" and "QT GND" in p["names"]]
    [plug_] = [p for p in plugs if {"left": p["at"][0] < 2, "right": p["at"][0] > w - 8, "top": p["at"][1] < 2 < h / 2, "bottom": p["at"][1] > h - 8}[at]]
    assert plug_["names"][0] == f"QT {first}"


def test_a_step_says_on_which_of_two_the_hole_is_and_names_a_cable_well():
    from nurb import wiring_words
    from nurb.wiring_map import Map

    here = [("made up", "printed on it")]
    joint = component("Lever connector", pins={"left": pad(end="clamp"), "right": pad(end="clamp")}, same=[("left", "right")], sources=here, face={
        "name": "Lever connector", "size": [13, 19], "color": "gray", "pieces": [{"piece": "terminal", "at": [1, 2], "size": [11, 13], "names": ["left", "right"], "wires_from": "top", "kind": "spring"}]})
    lamp = component("Lamp", pins={"red": need(4.5, takes=20, end="bare"), "black": ground(end="bare")}, sources=here)

    @assembly
    def shed():
        power, lights = device(known("batteries_with_wires"), Box(63, 20, 77), called="power"), device(lamp, Box(20, 5, 20), called="lamp")
        one, two = (device(joint, Box(13, 8, 19), called=called) for called in ("upper_connector", "lower_connector"))
        for side, color, at in (("left", "red", one), ("left", "black", two)):
            wire((power, color), (at, side), color)
            wire((lights, color), (at, "right"), color)
        return [power, lights, one, two]

    map_ = Map(circuit.clean(shed()._nurb_scene.circuit))
    said = [wiring_words.title(map_, n) for n in range(1, 5)]
    assert all(any(name in one for name in ("hole of the upper connector, marked", "hole of the lower connector, marked")) for one in said), said
    map_ = Map(circuit.clean(together("pico", ("microphone",))()._nurb_scene.circuit))
    said = [wiring_words.title(map_, n) for n in range(1, len(map_.record["joins"]) + 1)]
    assert "Push the plug of the cable with four pins into the microphone." in said and not any("the hole number" in one for one in said), said


def test_the_cable_to_a_far_sensor_is_the_longer_one():
    @assembly
    def freezer():
        pico, button, air = (device(known(name), Box(21, 2, 51), called=name) for name in ("pico", "button", "air"))
        chain(pico, button, air, far=[air])
        return [pico, button, air]

    names = [it["name"] for it in circuit.clean(freezer()._nurb_scene.circuit)["devices"].values()]
    assert [name for name in names if "Small 4-pin cable" in name] == ["Small 4-pin cable, Qwiic or STEMMA QT, 500 mm (SparkFun PRT-17257)"]


def test_a_design_says_what_it_does_not_need_after_all():
    from nurb.electronics import left_out

    @assembly
    def thing():
        left_out("Round magnets", "The box is heavy enough to stay where it is.")
        pico, air = (device(known(name), Box(21, 2, 51), called=name) for name in ("pico", "air"))
        chain(pico, air)
        return [pico, air]

    record = circuit.clean(thing()._nurb_scene.circuit)
    assert record["left_out"] == [{"name": "Round magnets", "why": "The box is heavy enough to stay where it is."}]

    @assembly
    def silent():
        left_out("Round magnets", " ")

    with pytest.raises(ValueError, match="a reason for the person"):
        silent()


def test_every_part_to_buy_has_a_price_and_is_found_by_its_number():
    assert set(known_parts.KNOWN) - set(known_parts.PRICES) == {"motor", "clue", "charger", "uno", "nano"}, "no fixed price, sold out, from the house, and only for who has one"
    assert {number: known_parts.by_number()[number] for number in ("24474", "17261", "3894", "5189", "5190", "0193")} == {"24474": "beeper", "17261": "cable_to_sockets", "3894": "driver_cable", "5189": "clock", "5190": "co2", "0193": "soil"}


def wired_up(things, joins):
    """The table of these parts, each a name nurb knows or a component, without a design around them."""
    from nurb import wiring_steps

    kinds = {called: known(kind) if isinstance(kind, str) else kind for called, kind in things.items()}
    devices = {called: {**kind.record, **({} if part_face.cable(kind.record) else {"piece": str(n), "size": [30, 20]})} for n, (called, kind) in enumerate(kinds.items())}
    rows = [{"kind": kind, "pairs": [[list(a), list(b)] for a, b in pairs], **({"color": color} if color else {})} for kind, color, *pairs in joins]
    return wiring_steps.Table(circuit.clean(json.loads(json.dumps({"devices": devices, "joins": rows, "programs": {}}))))


SERVO = {"screws": "screws", "servo": "servo", "lead": "servo_cable"}, [
    ("plug", None, (("lead", "black plug"), ("servo", "brown")), (("lead", "red plug"), ("servo", "red")), (("lead", "white plug"), ("servo", "orange"))),
    ("wire", "red", (("lead", "red"), ("screws", "VSYS screw"))), ("wire", "black", (("lead", "black"), ("screws", "GND screw"))), ("wire", "white", (("lead", "white"), ("screws", "GP16 screw")))]


def test_a_servo_has_a_cable_and_no_socket():
    """Its own plug meets the adapter at the end of its own cable, each color with the one it belongs to."""
    table = wired_up(*SERVO)
    step = table._join(1)
    assert step["text"] == "Push the servo’s plug into the servo adapter cable."
    assert "at the end of the servo’s own cable" in step["more"] and "Brown goes to black, red to red, orange to white." in step["more"]
    places = table.map.places
    body = [places["servo"].out(*q) for q in places["servo"].face.items[0].points]
    for plug, own in (("black plug", "brown"), ("red plug", "red"), ("white plug", "orange")):
        (x, y), (u, v) = places["lead"].pin(plug), places["servo"].tip(own)
        assert abs(x - u) < 0.5 and abs(y - v) < 0.5, plug  # each pin in front of the wire it belongs to
        assert min(math.dist((x, y), q) for q in body) > 15, plug  # and nowhere near the blue case
    for n, color in ((2, "red"), (3, "black"), (4, "white")):
        step = table._join(n)
        assert "push the metal pin in" in step["more"] and "bare" not in step["more"] and f"The metal pin of the {color} wire." in step["says"]


def test_a_design_that_still_has_a_wires_old_name_gets_the_real_color():
    @assembly
    def old():
        screws, driver = (device(known(kind), Box(20, 5, 20), called=kind) for kind in ("screws", "driver"))
        servo, motor, lead = device(known("servo"), Box(9, 9, 9), called="servo"), device(known("motor"), Box(9, 9, 9), called="motor"), device(known("servo_cable"), called="lead")
        plug(lead, servo, {"black plug": "brown", "red plug": "red", "white plug": "yellow"})
        wire((motor, "red"), (driver, "OUT+"), "red")
        wire((motor, "black"), (driver, "OUT-"), "black")
        return [screws, driver, servo, motor]

    record = circuit.clean(old()._nurb_scene.circuit)
    assert [["lead", "white plug"], ["servo", "orange"]] in record["joins"][0]["pairs"]
    assert record["joins"][2]["pairs"] == [[["motor", "blue"], ["driver", "OUT-"]]] and record["joins"][2]["color"] == "blue"
    assert "once" not in record["devices"]["servo"]


@pytest.mark.parametrize("name, ends", [
    ("servo", {"servo"}), ("pump", {"bare"}), ("pump_3v", {"bare"}), ("motor", {"bare"}), ("fan", {"block"}), ("door", {"bare"}), ("load_cell", {"bare"}),
    ("soil", {"block"}), ("batteries", {"ph2"}), ("batteries_with_wires", {"bare"}),
])
def test_what_is_at_the_end_of_each_parts_own_cable(name, ends):
    """Read off the makers' own photos, December 2026."""
    assert {pin["end"] for pin in known(name).record["pins"].values()} == ends


def test_the_words_say_what_is_really_at_the_end_of_a_wire():
    from nurb.electronics import component, ground, need

    said = [("said so", "printed on it")]
    probe = lambda end: component("Temperature probe", pins={"red": need(3.3, end=end), "black": ground(end=end)}, sources=said)  # noqa: E731
    screw = ("wire", "red", (("probe", "red"), ("screws", "3V3 screw")))
    words = lambda end: wired_up({"screws": "screws", "probe": probe(end)}, [screw])._join(1)["more"]  # noqa: E731
    assert "push the bare end in" in words("bare") and "jumper" not in words("bare")
    assert "push the metal pin in" in words("pin")
    for end, where in (("socket", "in the little socket at its end"), ("block", "in the block at the end of the cable")):
        assert "Take a jumper wire with a pin at both ends." in words(end) and where in words(end) and "push the other pin in" in words(end) and "bare" not in words(end)
    batteries = wired_up({"clue": "clue", "batteries": "batteries"}, [("plug", None, (("batteries", "red"), ("clue", "BAT")), (("batteries", "black"), ("clue", "BAT GND")))])._join(1)
    assert batteries["text"] == "Push the batteries’ plug into the CLUE." and "The batteries’ plug." in batteries["says"]


def test_a_board_with_the_small_socket_has_no_plug_of_its_own():
    @assembly
    def line():
        pico, screws, knob, screen = (device(known(kind), Box(20, 5, 20), called=kind) for kind in ("pico", "screws", "knob", "screen"))
        chain(pico, screws, knob, screen)
        return [pico, screws, knob, screen]

    map_ = Map(circuit.clean(line()._nurb_scene.circuit))
    said = [wiring_words.captions(map_, n) for n in map_.wires]
    assert said == [("The knob", "The screw board"), ("The small screen", "The knob")] and not any(wiring_words.own_end(map_, w) for ws in map_.wires.values() for w in ws)


def test_the_motor_driver_has_tabs_and_its_minus_on_top():
    """As printed on the board. A fan doesn’t run the other way round."""
    face = part_face.of(known("driver").record)
    assert face.ends["OUT+"] == face.ends["OUT-"] == "clamp" and face.pins["OUT-"][1] < face.pins["OUT+"][1]
    table = wired_up({"screws": "screws", "driver": "driver", "fan": "fan"}, [("wire", "red", (("fan", "red"), ("driver", "OUT+")))])
    step = table._join(1)
    assert "lower hole, marked +" in step["text"] and "Press the tab" in step["more"] and "screw" not in step["more"]


# ---------------------------------------------------------------- the boards of the book

FEATHER = "adafruit_feather_rp2040"


def test_every_board_a_program_goes_on_is_a_part_that_says_what_is_not_known():
    for kind, book in board_book.BOARDS.items():
        if "why_not" in book or book["tried"] or kind in known_parts.BY_HAND:
            continue
        record = known(kind).record
        assert circuit.clean({"devices": {"board": record}, "joins": [], "programs": {}})["devices"]["board"]["runs"] == kind
        assert "gives" not in record["pins"]["3V"] and "3V" in " ".join(record["unsure"]) and quotes.check({"devices": {"board": record}}) == [], kind
        assert {it["code"] for it in record["pins"].values() if "code" in it} == {f"board.{pin}" for pin in book["pins"]}


def test_a_board_is_found_by_what_people_call_it():
    for said in ("cheap yellow display", "CYD", "ESP32-2432S028R", "yellow ESP32 board 2.8 inch screen", "ESP32-2432S028"):
        assert board_book.find(said)[0] == "sunton_esp32_2432S028", said
    assert set(board_book.ALSO) <= set(board_book.BOARDS)


def test_a_board_is_found_and_never_guessed():
    with pytest.raises(ValueError, match=f'Did you mean the board known."{FEATHER}"'):
        known("feather rp2040")
    assert known("raspberry_pi_pico_w") is known("pico_w") and "`known(\"clue\")`" in guide.topic_text("electronics-parts/clue_nrf52840_express")
    with pytest.raises(ValueError, match="not what its chip survives"):
        known("teensy41")
    with pytest.raises(ValueError, match="how wide and how long"):
        known(FEATHER, size=23)
    with pytest.raises(ValueError, match="Ask the person for its width and length"):
        true_shape(known("lolin_s2_mini"))
    size = true_shape(known(FEATHER, size=(22.9, 50.8))).bounding_box().size
    assert (round(size.X, 1), round(size.Y, 1), round(size.Z, 1)) == (22.9, 50.8, 4.8)


def test_a_common_board_has_its_makers_shape():
    """Read by scripts/shape_boards.py. nurb's own check of a face holds each one, so nothing lies on a name or over an edge."""
    for kind in known_parts._shapes():
        board = known(kind)
        face = part_face.of(board.record)
        assert [one for one in face.wrong if "hole" not in one] == [], kind
        lines = [pin for piece in board.record["face"]["pieces"] if piece["piece"] == "pins" for pin in piece["pins"] if pin]
        assert set(lines) <= set(board.record["pins"]) and ({"3V", "GND"} < set(lines) or not lines), kind
    # What reaches over the edge belongs to the shape: a case has to leave room for this one's radio.
    assert round(true_shape(known("espressif_esp32_devkitc_v4_wroom_32e")).bounding_box().size.Y, 1) == 54.3
    size = true_shape(known(FEATHER)).bounding_box().size
    # Its plug reaches over the edge, which a shape cut at the board's edge leaves out, and the battery's socket is the highest.
    assert (round(size.X, 1), round(size.Y, 1), round(size.Z, 1)) == (50.8, 22.9, 7.1)
    # Its maker says how big it is and where its holes are, and not how thick. So that is said and not asked.
    yellow = known("sunton_esp32_2432S028")
    size = true_shape(yellow).bounding_box().size
    assert (round(size.X, 1), round(size.Y, 1)) == (86, 50) and any("no height" in one for one in yellow.record["unsure"])
    page = guide.topic_text("electronics-parts/sunton_esp32_2432S028")
    assert "holes of 3.2" in page and "no height" in page and "soldered them on" not in page
    page = guide.topic_text(f"electronics-parts/{FEATHER}")
    assert "ask nothing for a case" in page and "50.8 x 22.9" in page and "holes of 2.5" in page
    assert "ask them one thing" in guide.topic_text("electronics-parts/lolin_s2_mini")
    assert any("back" in one for one in known("adafruit_qtpy_rp2040").record["unsure"])


def test_what_an_agent_reads_of_a_board():
    page = guide.topic_text("electronics-parts/feather rp2040, driver")
    assert f'known("{FEATHER}")' in page and "should work. nurb hasn't tried" in page and "Other boards with such a name" in page and "MOSFET Driver" in page
    assert "`D13`, a light on the board" in page and len(page) < 9000
    assert "holds its BOOT button" in guide.topic_text("electronics-parts/lolin_s2_mini")
    assert "pull its cable out" in guide.topic_text("electronics-parts/adafruit_feather_esp32_v2")
    assert "can't put a program on it" in guide.topic_text("electronics-parts/microbit_v2")
    assert "no analogio" not in guide.topic_text("electronics-parts/seeeduino_xiao") and "watchdog" in guide.topic_text("electronics-parts/seeeduino_xiao")
    with pytest.raises(LookupError):
        guide.topic_text("electronics-parts/hamster")


def test_a_chain_goes_from_any_board_that_has_the_two_pins():
    @assembly
    def desk():
        board = device(known(FEATHER, size=(22.9, 50.8)), true_shape(known(FEATHER, size=(22.9, 50.8))), called="board")
        air = device(known("air"), called="air")
        charger = device(known("charger"), called="charger")
        chain(board, air)
        plug(charger, board, {"USB": "USB", "GND": "USB GND"})
        runs(board, "desk")
        return [board]

    said = circuit.told(circuit.clean(desk()._nurb_scene.circuit))
    assert [f["rule"] for f in said["findings"] if f["severity"] == "fail"] == []
    assert said["programs"][0]["signals"] == {"sda": "board.SDA", "scl": "board.SCL"} and said["check_first"].startswith("The Adafruit Feather RP2040 should work.")


def test_a_breadboard_takes_the_pico_and_leaves_two_holes_for_each_pin():
    """For somebody who asked for one. The names are those on the breadboard: a column's letter and a row's number."""
    from nurb import wiring_words

    @assembly  # noqa: F405
    def trial():
        pico, bread, air, screen, servo = (device(known(kind), Box(20, 5, 20), called=kind) for kind in ("pico", "breadboard", "air", "screen", "servo"))  # noqa: F405
        lead = device(known("servo_cable"), called="lead")
        chain(pico, bread, air, screen)
        plug(lead, servo, {"black plug": "brown", "red plug": "red", "white plug": "orange"})
        for color, pin, signal in (("red", "VSYS", None), ("black", "GND", None), ("white", "GP16", "servo")):
            wire((lead, color), (bread, f"{pin} row"), color, signal=signal)
        return [pico, bread, air, screen, servo]

    record = circuit.clean(json.loads(json.dumps(trial()._nurb_scene.circuit)))
    assert {f["rule"] for f in circuit.check(record, solders=False)["findings"]} <= {"peak", "no_power"}
    from nurb.wiring_map import Map

    laid = Map(record)
    said = [wiring_words.title(laid, n) for n in range(1, len(record["joins"]) + 1)]
    assert said[0] == "Push the Pico onto the breadboard." and said[1] == "Red wire of the cable with four pins: into the hole marked i5."
    # By the drawing in its data sheet, from above and its port up: pin 5 is GP3, so 6 and 7 are GP4 and GP5 on the left, and 21 is GP16, the last on the right.
    holes = [line.rsplit(" ", 1)[1].rstrip(".") for line in said if "hole marked" in line]
    assert holes[2:4] == ["a6", "a7"] and holes[-1] == "i20" and len(set(holes)) == 7, holes
