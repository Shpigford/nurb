"""The checks on wiring: the plant passes, each fault put in on purpose is found, and nothing else is said."""

import copy
import json
import pathlib
import runpy
import time

import pytest

from nurb import answers, circuit
from nurb.electronics import back, component, ground, io, need, out, pad, select, supply, switch

PLANT = pathlib.Path(__file__).parents[1] / "examples" / "electronics" / "plant"
BOUGHT = runpy.run_path(str(PLANT / "parts_used.py"))
HERE = [("test", "test")]


def table(devices, joins, programs=None):
    """The record of things lying on a table. A join is "a.pin > b.pin", and one with several is a plug."""
    end = lambda text: text.strip().split(".", 1)  # noqa: E731
    rows = []
    for join in joins:
        text, signal = join if isinstance(join, tuple) else (join, None)
        pairs = [[end(side) for side in pair.split(" > ")] for pair in text.split(", ")]
        plugged = len(pairs) > 1
        rows.append({"kind": "plug" if plugged else "wire", "pairs": pairs, **({} if plugged else {"color": "red"}), **({"signal": signal} if signal else {})})
    return circuit.clean({"devices": {called: copy.deepcopy(kind.record) for called, kind in devices.items()}, "joins": rows, "programs": programs or {}})


PLUG, MINUS, PLUS, SIGNAL, RED, BLACK, POWER = range(7)


def plant():
    return table(
        {called: BOUGHT[called.upper()] for called in ("clue", "buckaroo", "pump", "soil", "charger")},
        [
            "clue.0 > buckaroo.0, clue.1 > buckaroo.1, clue.2 > buckaroo.2, clue.3V > buckaroo.3V, clue.GND > buckaroo.GND",
            "soil.GND > clue.GND", "soil.VCC > clue.3V", ("soil.AOUT > clue.1", "soil"),
            "pump.red > buckaroo.MOTOR+", "pump.black > buckaroo.MOTOR-", "charger.USB > clue.USB, charger.GND > clue.GND",
        ],
        {"clue": "thirsty"},
    )


def rules(record):
    return [f["rule"] for f in circuit.check(record)["findings"]]


def test_the_plant_passes():
    said = circuit.told(plant())
    assert said["findings"] == []
    assert said["programs"] == [{"device": "clue", "runs": "clue_nrf52840_express", "code": "thirsty", "signals": {"soil": "board.P1", "pump": "board.P2"}}]
    # 100 for the pump, 5 for the sensor and 250 kept free for the board.
    assert said["budget"] == {
        "charger.USB": {"draws": 355, "peak": 355, "gives": 1000}, "clue.3V": {"draws": 105, "peak": 105, "gives": 250},
        "buckaroo.MOTOR-": {"draws": 100, "peak": 100, "gives": 200},
    }
    assert json.loads(json.dumps(said)) == said


def rewire(n, a, b):
    return lambda r: r["joins"][n].update(pairs=[[a.split(".", 1), b.split(".", 1)]])


def pin(called, name, **new):
    return lambda r: r["devices"][called]["pins"][name].update(new)


def add(join, **devices):
    def change(r):
        more = table({**{c: BOUGHT[c.upper()] for c in ("clue", "buckaroo", "pump", "soil", "charger")}, **devices}, join)
        r["devices"].update({c: more["devices"][c] for c in devices})
        r["joins"] += more["joins"]
    return change


SOIL, PUMP = BOUGHT["SOIL"], BOUGHT["PUMP"]
FAULTS = {
    "plus on ground": (rewire(PLUS, "soil.VCC", "clue.GND"), "no_power"),
    "3V joined to ground": (add(["clue.3V > clue.GND"]), "short"),
    "the switch joined to plus": (add(["buckaroo.MOTOR- > clue.3V"]), "short"),
    "the pump's way back joined to ground": (add(["buckaroo.MOTOR- > clue.GND"]), "always_on"),
    "the pump straight on ground": (rewire(BLACK, "pump.black", "clue.GND"), "always_on"),
    "the signal joined to ground": (add(["clue.1 > clue.GND"]), "signal_short"),
    "a sensor that gives 5 V": (pin("soil", "AOUT", volts=5.0), "too_many_volts"),
    "a sensor that needs 4.5 V": (pin("soil", "VCC", low=4.5), "too_few_volts"),
    "the pump on a pin": (rewire(RED, "pump.red", "clue.0"), "motor_on_pin"),
    "the pump's other lead on a pin": (rewire(BLACK, "pump.black", "clue.0"), "motor_on_pin"),
    "a pump of 400 mA": (pin("pump", "red", takes=400), "too_much_current"),
    "a pump that starts too hard": (pin("pump", "red", peak=900), "too_much_current"),
    "a motor nobody runs with this driver": (lambda r: r["devices"]["buckaroo"].pop("proven"), "peak_unknown"),
    "a pump nobody knows the current of": (lambda r: r["devices"]["pump"]["pins"]["red"].pop("takes"), "current_unknown"),
    "a driver without a diode": (lambda r: r["devices"]["buckaroo"].pop("diode"), "no_diode"),
    "a pin that can't measure": (lambda r: r["devices"]["clue"]["pins"]["1"].pop("analog"), "not_analog"),
    "no ground for the sensor": (lambda r: r["joins"].pop(MINUS), "no_ground"),
    "no way back for the pump": (lambda r: r["joins"].pop(BLACK), "no_ground"),
    "no charger": (lambda r: r["joins"].pop(POWER), "no_power"),
    "two outputs on one wire": (add(["second.AOUT > clue.1"], second=SOIL), "two_outputs"),
    "one signal on two pins": (add(["clue.0 > soil.AOUT"]), "two_pins"),
    "one name for two wires": (add([("second.AOUT > clue.0", "soil")], second=SOIL), "same_name"),
    "two pumps on one switch, no name": (add(["other.black > buckaroo.MOTOR-"], other=PUMP), "name_it"),
    "a battery beside the charger": (add(["battery.+ > clue.3V"], battery=component("Battery", {"+": supply(3.3, gives=500), "-": ground()}, HERE)), "two_supplies"),
    "a pin the board uses": (pin("clue", "1", busy="the screen"), "busy_pin"),
    "a charger that doesn't say": (lambda r: r["devices"]["charger"]["pins"]["USB"].pop("gives"), "current_unknown"),
    "a sensor that doesn't say": (lambda r: r["devices"]["soil"]["pins"]["VCC"].pop("takes"), "current_unknown"),
    "a driver that doesn't say": (lambda r: r["devices"]["buckaroo"]["pins"]["MOTOR-"].pop("limit"), "current_unknown"),
}


@pytest.mark.parametrize("change, rule", FAULTS.values(), ids=FAULTS)
def test_each_fault_put_in_on_purpose_is_found(change, rule):
    record = plant()
    change(record)
    found = circuit.check(record)["findings"]
    assert rule in [f["rule"] for f in found], found
    print(next(f["plain"] for f in found if f["rule"] == rule))


def test_no_charger_is_said_once():
    """Everything behind it is without power too, and one missing plug isn't four faults."""
    record = plant()
    record["joins"].pop(POWER)
    assert [f["where"] for f in circuit.check(record)["findings"] if f["rule"] == "no_power"] == [["clue.USB"]]


FIVE = component("5 V supply", {"+": supply(5.0, gives=1000), "-": ground()}, HERE)
TWO_ON_ONE = ["a.+ > x.+", "a.- > x.-", "a.+ > m.+", "a.- > m.-"]
THROUGH = ["a.+ > u.in", "a.- > u.-", "u.out > x.+", "u.- > x.-"]


def takes(mA, volts=5.0, **more):
    return component("Load", {"+": need(volts, takes=mA, **more), "-": ground()}, HERE)


def gives(volts, mA):
    return component("Supply", {"+": supply(volts, gives=mA), "-": ground()}, HERE)


def turns(volts_in, volts_out, **more):
    return component("Converter", {"in": need(volts_in), "-": ground(), "out": supply(volts_out, gives=2000, fed=["in"], **more)}, HERE)


def test_two_supplies_at_one_voltage_are_never_joined():
    assert rules(table({"a": FIVE, "b": FIVE}, ["a.+ > b.+", "a.- > b.-"])) == ["two_supplies"]
    made_for_it = component("Supply", {"+": supply(5.0, gives=1000, parallel=True), "-": ground()}, HERE)
    assert rules(table({"a": made_for_it, "b": made_for_it}, ["a.+ > b.+", "a.- > b.-"])) == []


def test_each_rail_needs_its_power():
    rails = lambda **more: component("Two rails", {"5": need(5.0, takes=1), "12": need(12.0, takes=1), "-": ground()}, HERE, **more)  # noqa: E731
    joins = ["a.+ > x.5", "a.- > x.-"]
    [found] = circuit.check(table({"a": FIVE, "x": rails()}, joins))["findings"]
    assert found["rule"] == "no_power" and found["where"] == ["x.12"]
    assert rules(table({"a": FIVE, "x": rails(one_of=[("5", "12")])}, joins)) == []
    maybe = component("Two rails", {"5": need(5.0, takes=1), "12": need(12.0, takes=1, optional=True), "-": ground()}, HERE)
    assert rules(table({"a": FIVE, "x": maybe}, joins)) == []


def test_two_grounds_that_only_meet_each_other_are_no_way_back():
    assert rules(table({"a": FIVE, "x": takes(1), "y": takes(1)}, ["a.+ > x.+", "a.+ > y.+", "x.- > y.-"])) == ["no_ground"] * 2


def test_a_motors_way_back_is_to_what_feeds_it():
    """A driver with its own supply switches a pump that hangs on another one: nothing flows."""
    things = {"a": gives(3.0, 500), "b": gives(3.3, 500), "driver": BOUGHT["BUCKAROO"], "pump": PUMP}
    joins = ["b.+ > driver.3V", "b.- > driver.GND", "a.+ > pump.red", "pump.black > driver.MOTOR-"]
    assert rules(table(things, joins)) == ["no_ground"]
    assert rules(table(things, [*joins, "a.- > b.-"])) == []


def test_starting_counts_what_runs_all_the_time():
    said = circuit.check(table({"a": gives(5.0, 500), "x": takes(200), "m": takes(100, peak=400)}, TWO_ON_ONE))
    assert [f["rule"] for f in said["findings"]] == ["peak"] and said["budget"]["a.+"] == {"draws": 300, "peak": 600, "gives": 500}


def test_a_converter_passes_on_power_and_a_regulator_current():
    up = table({"a": gives(3.7, 700), "u": turns(3.7, 6.0, converter=True), "x": takes(600, 6.0)}, THROUGH)
    assert rules(up) == ["too_much_current"] and circuit.check(up)["budget"]["a.+"]["draws"] == 1145
    assert rules(table({"a": gives(12.0, 700), "u": turns(12.0, 5.0, converter=True), "x": takes(1000)}, THROUGH)) == []
    assert rules(table({"a": gives(12.0, 700), "u": turns(12.0, 5.0), "x": takes(1000)}, THROUGH)) == ["too_much_current"]
    # Nothing but a converter makes more volts, whether the design says so or not.
    said = circuit.check(table({"a": gives(3.7, 700), "u": turns(3.7, 6.0), "x": takes(600, 6.0)}, THROUGH))
    assert said["budget"]["a.+"]["draws"] == 1145


def test_power_in_a_circle_is_said():
    assert "power_loop" in rules(table({"u": turns(5.0, 5.0)}, ["u.out > u.in"]))


def test_what_shares_a_bus():
    def chips(first, second, x, y):
        chip = lambda at: component("Chip", {"V": need(3.3, high=5.5, takes=1), "G": ground(), "SDA": io(3.3, high=5.5, bus="i2c.sda"), "SCL": io(3.3, high=5.5, bus="i2c.scl")}, HERE, address=at)  # noqa: E731
        return rules(table({"p": FIVE, "a": chip(first), "b": chip(second)}, ["p.+ > a.V", "p.+ > b.V", "p.- > a.G", "p.- > b.G", f"a.SDA > b.{x}", f"a.SCL > b.{y}"]))

    assert chips(0x40, 0x41, "SDA", "SCL") == []
    assert chips(0x40, 0x40, "SDA", "SCL") == ["same_address"]
    assert chips(0x40, 0x41, "SCL", "SDA") == ["crossed_bus"] * 2
    serial = component("Radio", {"V": need(5.0, takes=1), "G": ground(), "TX": io(3.3, bus="uart.tx"), "RX": io(3.3, bus="uart.rx")}, HERE)
    joins = ["p.+ > a.V", "p.+ > b.V", "p.- > a.G", "p.- > b.G"]
    assert rules(table({"p": FIVE, "a": serial, "b": serial}, [*joins, "a.TX > b.RX", "a.RX > b.TX"])) == []
    assert rules(table({"p": FIVE, "a": serial, "b": serial}, [*joins, "a.TX > b.TX"])) == ["crossed_bus"]


PICO = component("Pico", {"USB": need(5.0), "GND": ground(), "3V3": supply(3.3, gives=300, fed=["USB"], converter=True), "VBUS": pad(),
                          "GP4": io(3.3, code="board.GP4", bus="i2c.sda"), "GP22": io(3.3, code="board.GP22")}, HERE, same=[("USB", "VBUS")], runs="raspberry_pi_pico")


@pytest.mark.parametrize("rail, says, found", [
    ("VBUS", {}, ["too_many_volts"]),  # nobody says where they go, which is nearly always to what feeds it
    ("VBUS", {"pulls_up": 10000, "pulls_to": "VIN"}, ["too_many_volts"]),
    ("VBUS", {"pulls_up": 10000}, []),  # a board that makes its own 3.3 V, and says so
    ("3V3", {}, []), ("3V3", {"pulls_up": 10000, "pulls_to": "VIN"}, []),
])
def test_a_sensor_on_5_volts_never_reaches_a_3_volt_pin(rail, says, found):
    sensor = component("Soil sensor", {"VIN": need(3.3, low=3.0, high=5.0, takes=5), "GND": ground(), "SDA": io(3.3, high=5.0, bus="i2c.sda", **says)}, HERE)
    record = table({"a": FIVE, "pico": PICO, "soil": sensor}, ["a.+ > pico.USB", "a.- > pico.GND", f"pico.{rail} > soil.VIN", "pico.GND > soil.GND", "soil.SDA > pico.GP4"])
    assert rules(record) == found
    for one in circuit.check(record)["findings"]:
        assert "3.3 V at most" in one["plain"] and "5 V" in one["plain"] and one["where"][0] == "pico.GP4"


@pytest.mark.parametrize("volts, to, found", [(5.0, "3V3", ["too_many_volts"]), (3.3, "VBUS", ["too_many_volts"]), (3.3, "3V3", [])])
def test_a_resistor_never_hides_what_drives_the_wire(volts, to, found):
    chip = component("Chip", {"V": need(5.0, takes=1), "G": ground(), "UP": need(3.3, high=6.0, takes=0), "Q": out(volts, pulls_up=10000, pulls_to="UP")}, HERE)
    joins = ["a.+ > pico.USB", "a.- > pico.GND", "pico.VBUS > chip.V", "pico.GND > chip.G", f"pico.{to} > chip.UP", "chip.Q > pico.GP22"]
    assert rules(table({"a": FIVE, "pico": PICO, "chip": chip}, joins)) == found


def test_forty_modules_in_a_row_are_counted_once_and_fast():
    module = component("Module", {"in": need(5.0, takes=1), "-": ground(), "o1": pad(), "o2": pad()}, HERE, same=[("in", "o1", "o2")])
    feeds = component("Module", {"in": need(5.0, takes=1), "in2": need(5.0, optional=True), "-": ground(), "o1": supply(5.0, fed=["in", "in2"]), "o2": supply(5.0, fed=["in", "in2"])}, HERE)
    for kind, more in ((module, "in"), (feeds, "in2")):
        joins, before = [], ("a.+", "a.+")
        for n in range(40):
            joins += [f"{before[0]} > m{n}.in", f"{before[1]} > m{n}.{more}", f"a.- > m{n}.-"]
            before = f"m{n}.o1", f"m{n}.o2"
        began = time.monotonic()
        said = circuit.check(table({"a": gives(5.0, 60000), **{f"m{n}": kind for n in range(40)}}, joins))
        assert time.monotonic() - began < 1
        if kind is module:
            assert said["budget"]["a.+"]["draws"] == 40


def test_a_pin_tied_on_purpose_is_fine():
    chip = component("Chip", {"V": need(5.0, takes=1), "G": ground(), "ADDR": select()}, HERE)
    assert rules(table({"p": FIVE, "c": chip}, ["p.+ > c.V", "p.- > c.G", "c.ADDR > p.+"])) == []


SERVO = component("Servo", {"V+": need(5.0, low=4.8, high=6.0, takes=250, peak=900), "GND": ground(), "SIG": io(3.3, high=6.0)}, HERE)
DRIVER = component("Servo driver", {
    "VCC": need(3.3, low=3.0, high=5.5, takes=10), "GND": ground(), "SDA": io(3.3, high=5.5, bus="i2c.sda"), "V+": need(5.0, low=4.8, high=6.0),
    **{f"{n}+": pad() for n in range(3)}, **{f"{n}-": ground() for n in range(3)}, **{f"S{n}": out(3.3) for n in range(3)},
}, HERE, same=[("V+", "0+", "1+", "2+")])


def test_servos_on_a_supply_of_their_own():
    good = [
        *(f"servo_{n}.V+ > driver.{n}+, servo_{n}.GND > driver.{n}-, servo_{n}.SIG > driver.S{n}" for n in range(3)),
        "power.+ > driver.V+", "power.- > driver.GND", "clue.3V > driver.VCC", "clue.GND > driver.GND", "clue.0 > driver.SDA",
        "charger.USB > clue.USB, charger.GND > clue.GND",
    ]
    things = {"driver": DRIVER, "power": gives(5.0, 4000), **{f"servo_{n}": SERVO for n in range(3)}, "clue": BOUGHT["CLUE"], "charger": BOUGHT["CHARGER"]}
    assert rules(table(things, good)) == []
    # The one everybody forgets: the board and the servos' supply share no ground.
    assert "no_ground" in rules(table(things, [j for j in good if j != "clue.GND > driver.GND"]))
    # The driver runs, and the servos on it get nothing.
    found = circuit.check(table(things, [j for j in good if j != "power.+ > driver.V+"]))["findings"]
    assert {f["rule"] for f in found} == {"no_power"} and found[0]["where"] == ["driver.V+"] and "Servo (servo 0)" in found[1]["plain"]


def test_an_led_and_a_button_on_pins_are_fine():
    led = lambda mA: component("LED with a resistor", {"+": need(2.0, high=5.0, takes=mA), "-": back()}, HERE)  # noqa: E731
    button = component("Push button", {"A": out(0), "B": ground()}, HERE)
    joins = ["charger.USB > clue.USB, charger.GND > clue.GND", ("clue.0 > led.+", "light"), "led.- > clue.GND", ("button.A > clue.2", "press"), "button.B > clue.GND"]
    board = lambda mA: table({"clue": BOUGHT["CLUE"], "charger": BOUGHT["CHARGER"], "led": led(mA), "button": button}, joins, {"clue": "blink"})  # noqa: E731
    assert rules(board(8)) == []
    assert circuit.told(board(8))["programs"][0]["signals"] == {"light": "board.P0", "press": "board.P2"}
    assert rules(board(60)) == ["too_much_current"]


@pytest.mark.parametrize("make, said", [
    (lambda: need(230), "USB charger"),
    (lambda: supply(5, gives="a lot"), "Leave it out"),
    (lambda: component("18650 cell", {"+": supply(3.7), "-": ground()}, HERE), "power bank"),
    (lambda: component("Sensor", {"VCC": need(3.3)}, []), "where its numbers come from"),
    (lambda: component("Sensor", {"VCC": need(3.3)}, [("click", "javascript:alert(1)")]), "where its numbers come from"),
    (lambda: component("Driver", {"M-": switch(200, by="2")}, HERE), "'2'"),
    (lambda: io(3.3, code="board.P1\nimport os"), "like board.P1"),
    (lambda: component("Sensor", {"SDA": io(3.3, pulls_up=10000, pulls_to="VIN")}, HERE), "pulls_to names 'VIN'"),
    (lambda: io(3.3, pulls_up="10K"), "like 10000"),
    (lambda: component("Driver", {"V": need(3.3)}, HERE, proven=["my pump"]), "proven names the motor"),
])
def test_a_thing_nurb_wont_take_says_what_to_do(make, said):
    with pytest.raises(ValueError, match=said):
        make()


@pytest.mark.parametrize("spoil", [
    lambda r: r["devices"]["soil"]["pins"]["VCC"].update(volts=float("nan")),
    lambda r: r["devices"]["soil"]["pins"]["VCC"].update(high=400),
    lambda r: r["devices"]["soil"].update(sources=[["x", "javascript:alert(1)"]]),
    lambda r: r["devices"]["soil"].update(name=["x"]),
    lambda r: r["devices"]["clue"]["pins"]["1"].update(code="print(1)"),
    lambda r: r["devices"]["buckaroo"].update(proven=[["x", "file:///etc"]]),
    lambda r: r["devices"]["charger"]["pins"]["USB"].pop("volts"),
    lambda r: r["devices"]["soil"].update(same=[["VCC", "no such pin"]]),
    lambda r: r["joins"][1].update(pairs=[[["soil", "GND"], ["nobody", "GND"]]]),
    lambda r: r.update(joins=r["joins"] * 200),
    lambda r: r.update(programs={"clue": "../../etc"}),
    lambda r: r.pop("devices"),
])
def test_a_record_the_engine_never_sends_is_a_failed_build(spoil):
    record = plant()
    spoil(record)
    with pytest.raises(answers.Garbled):
        answers.checked({"stats": {"_circuit": record}}, [])


def test_what_the_worker_adds_never_reaches_the_page():
    record = plant()
    record["findings"] = []
    record["devices"]["soil"]["passed"] = record["joins"][1]["passed"] = True
    assert "passed" not in json.dumps(circuit.told(answers.checked({"stats": {"_circuit": record}}, [])["stats"]["_circuit"]))
