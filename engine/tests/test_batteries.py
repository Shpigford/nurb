"""A gadget on batteries: its cells and the cable for its code are on the list and never drawn, and its wire lies where it goes."""

import re

import pytest
from build123d import Box, Cylinder, Pos, Rot

from nurb import batteries, builder, circuit, inside, instructions, wiring_steps
from nurb.assembly import assembly
from nurb.electronics import device, known, looks, plug, runs, true_shape, wire
from nurb.making import made

CELL = "Rechargeable AA battery (NiMH)"
CODE = "Micro USB cable that also carries data, only for the code"


def ghost(*more):
    @assembly
    def thing():
        clue, pack = known("clue"), known("batteries")
        shell = Pos(0, 10, 45) * (Box(80, 40, 100) - Pos(0, 3, 0) * Box(74, 40, 94))
        lid = Pos(0, 31.5, 45) * Box(80, 3, 100)
        board = device(clue, Pos(0, -4, 60) * Rot(90, 0, 0) * true_shape(clue), called="clue", front="-Y")
        cells = device(pack, Pos(0, 6, 42) * Rot(0, 0, 180) * Rot(90, 0, 0) * true_shape(pack), called="batteries", front="+Y")
        plug(cells, board, {"red": "BAT", "black": "BAT GND"})
        runs(board, "hello", says={"happy": "It smiles at you."}, tries=("Look.", "It smiles.", "happy"))
        shell.label, lid.label = "Shell", "Back"
        return [shell, board, cells, lid, *(one() for one in more)]

    shape = thing()
    return shape, circuit.clean({**shape._nurb_scene.circuit, "looks": looks(shape._nurb_scene)})


@pytest.fixture(scope="module")
def built():
    shape, record = ghost()
    return builder.to_glb(shape), record


def test_the_list_has_the_cells_and_the_cable_for_the_code(built):
    assert {name: many for name, many in circuit.supplies(built[1]).items()} == {"AA battery": 3, CODE: 1}


def test_its_wire_is_shown_from_the_holder_to_the_board_and_nothing_measures_it(built):
    glb, record = built
    after = batteries.wired(record, glb)
    names = lambda one: {row.get("name") for _, row, _ in instructions._rows(one)}  # noqa: E731
    assert names(after) - names(glb) == {"The batteries' wire"}
    (one, _), (two, things) = (instructions._leaves(it) for it in (glb, after))
    assert one.keys() == two.keys() and things == []


def test_the_cells_go_in_before_the_box_closes_and_there_is_a_way_to_change_them(built):
    glb, record = built
    said = [step["text"] for step in instructions.assembly_plan(glb, "Ghost", str, hardware=[], wired=wiring_steps.of(record))]
    fill, unplug, change = (next(n for n, text in enumerate(said) if words in text) for words in ("Put 3 AA batteries into their holder.", "Unplug USB.", "change the batteries"))
    assert unplug < fill < next(n for n, text in enumerate(said) if text.startswith("Close it")) < change


def test_a_cable_drawn_into_it_is_said_and_cells_a_design_draws_itself_are_not_listed_twice():
    _, record = ghost(lambda: made(Pos(80, 0, 0) * Box(20, 50, 8), "bought", "Micro USB data cable"))
    assert "Take it out" in batteries.drawn_cable(record)[0]
    _, record = ghost(lambda: made(Pos(80, 0, 0) * Cylinder(7, 50), "bought", CELL))
    assert "AA battery" not in circuit.supplies(record)


HERE = [("3 V", "printed on it")]


def joined(board, pin, back, pack, plus="red", minus="black"):
    """The rules that fail for a battery on that pin of a board."""
    @assembly
    def thing():
        one, cells = device(board, Box(20, 20, 4), called="board"), device(pack, Pos(60, 0, 0) * Box(20, 20, 4), called="cells")
        wire((cells, plus), (one, pin), "red")
        wire((cells, minus), (one, back), "black")
        return [one, cells]

    return [row["rule"] for row in circuit.told(circuit.clean(thing()._nurb_scene.circuit))["findings"] if row["severity"] == "fail"]


def test_no_battery_goes_where_a_usb_cable_could_charge_it():
    """A case can't help there, and nobody has to remember what goes in first."""
    from nurb.electronics import component, ground, need, supply

    coin = component("CR2032 coin cell in a holder", pins={"+": supply(3.0, gives=300, end="bare"), "-": ground(end="bare")}, sources=HERE)
    small = component("Seeed XIAO nRF52840", pins={"BAT": need(3.7, low=2.0, high=4.2), "GND": ground()}, runs="Seeed_XIAO_nRF52840_Sense", sources=HERE)
    bank = component("Power bank with a USB socket", pins={"5V": supply(5.0, gives=2000, end="bare"), "-": ground(end="bare")}, sources=HERE)
    xiao, three = known("seeed_xiao_esp32c3"), known("batteries_with_wires")
    assert "battery_charged" in joined(xiao, "USB", "USB GND", three)
    assert "battery_charged" in joined(xiao, "3V", "GND", coin, "+", "-")
    assert "battery_charged" in joined(small, "BAT", "GND", coin, "+", "-")
    assert "battery_charged" in joined(known("pico_on_batteries", soldered=True), "VSYS", "GND", three), "the plug's 5 V gets there too"
    uno = component("Arduino Uno R3", pins={"VIN": need(9.0, low=7.0, high=12.0), "GND": ground()}, runs="arduino_uno", sources=HERE)
    assert "battery_charged" in joined(uno, "VIN", "GND", component("Box with 6 AA batteries", pins={"red": supply(9.0, gives=1000, end="bare"), "black": ground(end="bare")}, sources=HERE))
    assert "battery_charged" not in joined(xiao, "USB", "USB GND", bank, "5V", "-")


def lamp(mah=500, kind="adafruit_feather_rp2040"):
    """A flat box with a Feather and a lithium battery below it, a printed floor between the two."""
    @assembly
    def thing():
        feather, pack = known(kind), known("lithium", mah=mah)
        shell = Pos(0, 0, 14) * Box(64, 76, 28) - Pos(0, 0, 15) * Box(60, 72, 26) - Pos(-30, 20, 19) * Box(10, 12, 8)
        floor = Pos(0, 0, 9.5) * Box(60, 72, 1.5) - Pos(0, -30, 9.5) * Box(20, 12, 2)
        board = device(feather, Pos(0, 20, 16) * true_shape(feather), called="feather", front="+Z", top="+Y")
        cell = device(pack, Pos(0, 4, 2.1) * true_shape(pack), called="battery", front="+Z", top="-Y")
        plug(cell, board, {"red": "BAT", "black": "BAT GND"})
        runs(board, "glow", says={"on": "It glows."}, tries=("Look.", "It glows.", "on"))
        shell.label, floor.label = "Box", "Floor"
        return [shell, cell, floor, board]

    shape = thing()
    return shape, circuit.clean({**shape._nurb_scene.circuit, "looks": looks(shape._nurb_scene)})


@pytest.fixture(scope="module")
def through_a_diode():
    @assembly
    def thing():
        board, pack = known("pico_on_batteries", soldered=True), known("batteries_with_wires")
        shell, lid = Pos(0, 0, 20) * (Box(120, 110, 40) - Pos(0, 0, 3) * Box(114, 104, 40)), Pos(0, 0, 41.5) * Box(120, 110, 3)
        shell.label, lid.label = "Shell", "Lid"
        pico, cells = device(board, Pos(38, 15, 10) * true_shape(board), called="pico", front="+Z", top="+Y"), device(pack, Pos(-22, -5, 5) * true_shape(pack), called="batteries", front="+Z", top="+Y")
        diode = device(known("diode"), called="diode")
        wire((diode, "striped leg"), (pico, "VSYS"), "gray")
        wire((cells, "red"), (diode, "plain leg"), "red", solder=True)
        wire((cells, "black"), (pico, "GND"), "black")
        runs(pico, "hello", says={"happy": "It smiles at you."}, tries=("Look.", "It smiles.", "happy"))
        return [shell, pico, cells, lid]

    shape = thing()
    return shape, circuit.clean({**shape._nurb_scene.circuit, "looks": looks(shape._nurb_scene)})


@pytest.fixture(scope="module")
def charged():
    shape, record = lamp()
    return builder.to_glb(shape), record


def test_a_lithium_battery_passes_on_the_board_that_charges_it(charged):
    said = circuit.told(charged[1])
    assert [row for row in said["findings"] if row["severity"] == "fail" and row["rule"] != "other_board"] == []
    assert circuit.supplies(charged[1]) == {"USB-C cable that also carries data, for the code and to charge it": 1}


def test_a_battery_too_small_for_that_charger_is_refused():
    said = circuit.told(lamp(150)[1])
    assert "charged_too_fast" in {row["rule"] for row in said["findings"]}


def test_its_plug_is_the_last_step_on_the_table_and_charging_the_last_of_all(charged):
    glb, record = charged
    steps = instructions.assembly_plan(glb, "Lamp", str, hardware=[], wired=wiring_steps.of(record))
    said = [step["text"] for step in steps]
    push, code, unplug = (next(n for n, text in enumerate(said) if words in text) for words in ("battery’s plug", "Put the code", "Unplug USB."))
    assert code < unplug < push < said.index("When it is empty: charge it.")
    more = steps[said.index("When it is empty: charge it.")]["more"]
    assert "while you’re at home" in more and "about 3 hours" in more


def test_without_a_case_its_plug_still_comes_after_everything_else():
    @assembly
    def thing():
        feather, pack = known("adafruit_feather_rp2040"), known("lithium")
        board, cell = device(feather, true_shape(feather), called="feather", front="+Z", top="+Y"), device(pack, Pos(0, -40, 0) * true_shape(pack), called="battery", front="+Z", top="+Y")
        plug(cell, board, {"red": "BAT", "black": "BAT GND"})
        runs(board, "glow", says={"on": "It glows."}, tries=("Look.", "It glows.", "on"))
        return [board, cell]

    shape = thing()
    record = circuit.clean({**shape._nurb_scene.circuit, "looks": looks(shape._nurb_scene)})
    said = [step["text"] for step in instructions.assembly_plan(builder.to_glb(shape), "Lamp", str, hardware=[], wired=wiring_steps.of(record))]
    assert said.index("Put the code on the board.") < said.index("Unplug USB.") < next(n for n, text in enumerate(said) if text.startswith("Push the battery’s plug")) < said.index("When it is empty: charge it."), said


def test_the_socket_it_is_charged_by_has_to_stay_open(charged):
    from nurb import inside

    assert inside.sockets(charged[1]) == [("feather", "USB")]
    assert inside.ports(charged[1], charged[0]) == [{"device": "feather", "open": True}]


def test_every_lithium_battery_nurb_knows_is_as_its_sheet_says():
    from nurb import battery_kinds, known_parts, quotes

    for mah, (_, size, out, into, empty, *_) in known_parts.LITHIUM.items():
        record = known("lithium", mah=mah).record
        assert into <= mah and empty <= battery_kinds.KINDS["lithium"]["empty"] and out <= mah
        assert quotes.check({"devices": {"cell": record}}) == [], mah


def test_a_loose_lithium_cell_goes_in_a_finished_box_and_nowhere_else():
    from nurb import needed
    from nurb.electronics import component, supply

    thing = lambda name: {"name": name, "note": "", "where": "get"}  # noqa: E731
    box, cell = thing("USB power bank with a slot for one 18650 cell (Fenix ARE-X1 V2.0)"), thing("Protected 18650 cell")
    assert len(needed.checked([box, cell], [], False, [])[0]) == 2
    for wrong in ([cell], [thing("USB power bank"), cell], [box, thing("Unprotected 18650 cell")], [box, thing("18650 cell")], [thing("Holder for an 18650 with bare wires")]):
        with pytest.raises(needed.Refused, match="joints you would solder"):
            needed.checked(wrong, [], False, [])
    with pytest.raises(ValueError, match="joints you would solder"):
        component("Holder for one 18650", pins={"red": supply(4.2, gives=1000)}, sources=HERE)


def test_a_pico_on_batteries_has_a_diode_with_a_step_and_a_place_on_the_list(through_a_diode):
    _, record = through_a_diode
    assert circuit.told(record)["findings"] == []
    table = wiring_steps.Table(record)
    assert "Schottky diode, like a 1N5819 (SparkFun COM-10926)" in dict(table.unseen())
    steps = table.before({})
    said = [step["text"] for step in steps]
    look = said.index("Look for the stripe on the diode.")
    assert said[look + 1] == "Striped leg of the diode: into VSYS on the Pico." and "Join the batteries’ red wire to the plain leg of the diode." in said[look:]
    assert not [step["text"] for step in steps if re.search("gray", f"{step['text']} {step.get('more')} {step.get('says')}", re.I)], "a leg has no color"
    assert all(picture[0].pixels(320, 200, dark) is not None for step in steps[look:look + 5] for picture in step["pictures"] for dark in (False, True))


def test_the_wire_with_the_diode_lies_in_the_box_as_one(through_a_diode):
    shape, record = through_a_diode
    rows = inside.kept(record, builder.to_glb(shape))["cables"]
    assert sorted(row["ends"] for row in rows) == [["batteries", "pico"]] * 2


def test_a_diode_the_wrong_way_round_is_refused():
    @assembly
    def thing():
        pico, cells, diode = device(known("pico_on_batteries", soldered=True), Box(21, 51, 1), called="pico"), device(known("batteries_with_wires"), Pos(80, 0, 0) * Box(63, 77, 20), called="cells"), device(known("diode"), called="diode")
        wire((diode, "plain leg"), (pico, "VSYS"), "gray")
        wire((cells, "red"), (diode, "striped leg"), "red", solder=True)
        wire((cells, "black"), (pico, "GND"), "black")
        return [pico, cells]

    assert "two_supplies" in [row["rule"] for row in circuit.told(circuit.clean(thing()._nurb_scene.circuit))["findings"] if row["severity"] == "fail"]
