"""A gadget on batteries: its cells and the cable for its code are on the list and never drawn, and its wire lies where it goes."""

import pytest
from build123d import Box, Cylinder, Pos, Rot

from nurb import batteries, builder, circuit, instructions, wiring_steps
from nurb.assembly import assembly
from nurb.electronics import device, known, looks, plug, runs, true_shape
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
    from nurb.electronics import wire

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
    assert "battery_charged" not in joined(known("pico_on_batteries", soldered=True), "VSYS", "GND", three)
    assert "battery_charged" not in joined(xiao, "USB", "USB GND", bank, "5V", "-")
