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
    "two names on one wire": (add([("soil.AOUT > clue.1", "water")]), "two_names"),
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
    assert rules(table({"a": gives(12.0, 700), "u": turns(12.0, 5.0), "x": takes(1000)}, THROUGH)) == ["too_much_current", "too_hot"]
    # Nothing but a converter makes more volts, whether the design says so or not.
    said = circuit.check(table({"a": gives(3.7, 700), "u": turns(3.7, 6.0), "x": takes(600, 6.0)}, THROUGH))
    assert said["budget"]["a.+"]["draws"] == 1145


def test_power_in_a_circle_is_said():
    assert "power_loop" in rules(table({"u": turns(5.0, 5.0)}, ["u.out > u.in"]))


def test_what_shares_a_bus():
    def chips(first, second, x, y):
        pull = dict(pulls_up=10000, pulls_to="V")
        chip = lambda at: component("Chip", {"V": need(3.3, high=5.5, takes=1), "G": ground(), "SDA": io(3.3, high=5.5, bus="i2c.sda", **pull), "SCL": io(3.3, high=5.5, bus="i2c.scl", **pull)}, HERE, address=at)  # noqa: E731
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
    ("VBUS", {}, ["too_many_volts", "no_pull_up"]),  # nobody says where they go, which is nearly always to what feeds it
    ("VBUS", {"pulls_up": 10000, "pulls_to": "VIN"}, ["too_many_volts"]),
    ("VBUS", {"pulls_up": 10000}, []),  # a board that makes its own 3.3 V, and says so
    ("3V3", {}, ["no_pull_up"]), ("3V3", {"pulls_up": 10000, "pulls_to": "VIN"}, []),
])
def test_a_sensor_on_5_volts_never_reaches_a_3_volt_pin(rail, says, found):
    sensor = component("Soil sensor", {"VIN": need(3.3, low=3.0, high=5.0, takes=5), "GND": ground(), "SDA": io(3.3, high=5.0, bus="i2c.sda", **says)}, HERE)
    record = table({"a": FIVE, "pico": PICO, "soil": sensor}, ["a.+ > pico.USB", "a.- > pico.GND", f"pico.{rail} > soil.VIN", "pico.GND > soil.GND", "soil.SDA > pico.GP4"])
    assert rules(record) == found
    for one in [f for f in circuit.check(record)["findings"] if f["severity"] == "fail"]:
        assert "3.3 V at most" in one["plain"] and "5 V" in one["plain"] and one["where"][0] == "pico.GP4"


@pytest.mark.parametrize("volts, to, found", [(5.0, "3V3", ["too_many_volts"]), (3.3, "VBUS", ["too_many_volts"]), (3.3, "3V3", [])])
def test_a_resistor_never_hides_what_drives_the_wire(volts, to, found):
    chip = component("Chip", {"V": need(5.0, takes=1), "G": ground(), "UP": need(3.3, high=6.0, takes=0), "Q": out(volts, pulls_up=10000, pulls_to="UP")}, HERE)
    joins = ["a.+ > pico.USB", "a.- > pico.GND", "pico.VBUS > chip.V", "pico.GND > chip.G", f"pico.{to} > chip.UP", "chip.Q > pico.GP22"]
    assert rules(table({"a": FIVE, "pico": PICO, "chip": chip}, joins)) == found


def held(a, b, wire=True):
    """What nurb says of two pins held like this, and the wire it puts on the list."""
    one, other = (component("Thing", {"1": pad(end=end), "2": pad(end=end)}, HERE) for end in (a, b))
    record = table({"a": one, "b": other}, ["a.1 > b.1"] if wire else ["a.1 > b.1, a.2 > b.2"])
    return rules(record), circuit.jumpers(record)


@pytest.mark.parametrize("a, b, found, wire", [
    ("pin", "socket", [], {}), ("bare", "clamp", [], {}), ("screw", "bare", [], {}), ("pin", "pin", [], {"Jumper wire, socket to socket": 1}),
    ("clamp", "pin", [], {"Jumper wire, socket to pin": 1}), ("socket", "screw", [], {"Jumper wire, pin to pin": 1}),
    ("hole", "socket", ["needs_soldering"], {"Jumper wire, pin to pin": 1, circuit.SOLDER: 1}), ("bare", "pin", ["wont_fit"], {}), ("bare", "bare", ["wont_fit"], {}), ("qt", "pin", ["wont_fit"], {}), ("usb-c", "usb-c", ["wont_fit"], {}),
])
def test_what_joins_two_pins(a, b, found, wire):
    assert held(a, b) == held(b, a) == (found, wire)
    assert circuit.told(table({"a": component("Thing", {"1": pad(end=a)}, HERE), "b": component("Thing", {"1": pad(end=b)}, HERE)}, ["a.1 > b.1"]))["joins"][0].get("wire") == next(iter(wire), None)


@pytest.mark.parametrize("a, b, found", [("usb-c", "usb-c", []), ("pin", "socket", []), ("usb-c", "usb-micro", ["wont_fit"]), ("pin", "pin", ["wont_fit"]), ("bare", "bare", ["wont_fit"])])
def test_a_plug_fits_its_own_kind(a, b, found):
    assert sorted(set(held(a, b, wire=False)[0])) == found


def test_one_pin_holds_one_wire():
    def wires(n, **more):
        rail = component("Rail", {"1": pad(**more)}, HERE)
        return rules(table({"rail": rail, **{f"x{k}": component("Thing", {"1": pad(end="socket")}, HERE) for k in range(n)}}, [f"rail.1 > x{k}.1" for k in range(n)]))

    assert wires(1, end="pin") == wires(8, end="pin", count=8) == wires(2, end="screw") == wires(5) == []
    assert wires(2, end="pin") == wires(9, end="pin", count=8) == wires(3, end="screw") == ["pin_full"]
    # Two contacts of one plug on the same pin is no plug either.
    one, other = component("Thing", {"1": pad(end="pin"), "2": pad(end="pin")}, HERE), component("Thing", {"1": pad(end="socket")}, HERE)
    assert rules(table({"a": one, "b": other}, ["a.1 > b.1, a.2 > b.1"])) == ["pin_full"]


def test_a_signal_has_to_be_strong_enough():
    reads = component("Driver", {"IN": io(2.0, high=6.0, reads=2.5), "G": ground()}, HERE)
    said = lambda drives: rules(table({"a": FIVE, "b": component("Board", {"V": need(5.0), "G": ground(), "Q": drives}, HERE, runs="x"), "c": reads}, ["a.+ > b.V", "a.- > b.G", "b.G > c.G", "b.Q > c.IN"]))  # noqa: E731
    assert said(io(2.46, code="board.D1")) == said(io(1.8, high=3.3, analog=True, code="board.D1")) == said(out(2.4)) == ["too_weak"]
    assert said(io(2.5, code="board.D1")) == said(io(3.3, code="board.D1")) == []


@pytest.mark.parametrize("ohms, found", [((10000,), []), ((10000,) * 9, []), ((2200, 2200, 2200), []), ((2200, 1500, 2200), ["pulls_too_hard"]), ((1e6,), ["pulls_too_little"])])
def test_what_pulls_a_bus_up(ohms, found):
    chip = lambda n, r: component("Chip", {"V": need(3.3, takes=1), "G": ground(), "SDA": io(3.3, bus="i2c.sda", pulls_up=r, pulls_to="V")}, HERE, address=n)  # noqa: E731
    things = {"a": FIVE, "pico": PICO, **{f"c{n}": chip(n, r) for n, r in enumerate(ohms)}}
    joins = ["a.+ > pico.USB", "a.- > pico.GND", *(j for n in range(len(ohms)) for j in (f"pico.3V3 > c{n}.V", f"pico.GND > c{n}.G", f"pico.GP4 > c{n}.SDA"))]
    assert rules(table(things, joins)) == found


def test_two_inputs_may_share_a_pin_and_it_is_said():
    lamp = component("Lamp board", {"V": need(3.3, takes=1), "G": ground(), "IN": io(3.3)}, HERE)
    joins = ["a.+ > pico.USB", "a.- > pico.GND", *(j for x in ("x", "y") for j in (f"pico.3V3 > {x}.V", f"pico.GND > {x}.G", f"pico.GP22 > {x}.IN"))]
    [found] = circuit.check(table({"a": FIVE, "pico": PICO, "x": lamp, "y": lamp}, joins))["findings"]
    assert (found["severity"], found["rule"]) == ("warn", "pin_twice")


def test_a_small_regulator_gets_hot():
    regulator = lambda **more: component("Regulator", {"in": need(12.0), "-": ground(), "out": supply(5.0, gives=2000, fed=["in"], **more)}, HERE)  # noqa: E731
    said = lambda mA, **more: [(f["severity"], f["rule"]) for f in circuit.check(table({"a": gives(12.0, 2000), "u": regulator(**more), "x": takes(mA)}, THROUGH))["findings"]]  # noqa: E731
    assert said(70) == said(300, converter=True) == said(300, watts=3) == []
    assert said(300) == [("warn", "too_hot")] and said(300, watts=1) == [("fail", "too_hot")]


def test_a_driver_carries_more_for_a_moment():
    said = lambda **more: rules(table({"a": gives(5.0, 9000), "d": component("Driver", {"V": need(5.0, takes=1), "G": ground(), "IN": io(5.0), "M+": pad(), "M-": switch(400, "IN", **more)}, HERE, same=[("V", "M+")], diode=True),  # noqa: E731
                                       "m": component("Motor", {"r": need(5.0, takes=300, peak=900), "b": back()}, HERE, motor=True)}, ["a.+ > d.V", "a.- > d.G", "d.M+ > m.r", "m.b > d.M-"]))
    assert said() == ["too_much_current"] and said(peak=1000) == [] and said(peak=800) == ["too_much_current"]


def test_a_motor_nobody_measured_counts_five_times_at_its_supply():
    motor = component("Motor", {"r": need(5.0, takes=300), "b": back()}, HERE, motor=True, always=True)
    said = circuit.check(table({"a": gives(5.0, 1000), "m": motor}, ["a.+ > m.r", "m.b > a.-"]))
    assert [f["rule"] for f in said["findings"]] == ["peak"] and said["budget"]["a.+"]["peak"] == 1500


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
    "VCC": need(3.3, low=3.0, high=5.5, takes=10), "GND": ground(), "SDA": io(3.3, high=5.5, bus="i2c.sda", pulls_up=10000), "V+": need(5.0, low=4.8, high=6.0),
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


def test_an_agent_is_never_left_at_a_number_it_cannot_find():
    record = plant()
    record["devices"]["pump"]["pins"]["red"].pop("takes")
    said = circuit.brief(circuit.told(record))
    assert "electronics-parts" in said["ways_out"]["current_unknown"]
    # The person reads the finding too, and for them no guide is named.
    assert not any("read_guide" in f["plain"] for f in said["findings"])
    assert "ways_out" not in circuit.brief(circuit.told(plant()))


@pytest.mark.parametrize("board, ok", [("raspberry_pi_pico", True), ("clue_nrf52840_express", True), ("raspberry_pi_pico2", True), ("circuitplayground_express", True), ("a_board_nobody_knows", False), ("microbit_v2", False)])
def test_a_board_nurb_cannot_load_is_said_before_somebody_buys_it(board, ok):
    record = plant()
    record["devices"]["clue"]["runs"] = board
    assert ("other_board" not in [f["rule"] for f in circuit.check(record)["findings"]]) == ok


def test_a_person_reads_one_line_for_each_cause_with_the_names_on_the_parts():
    said = lambda record: [f["message"] for f in circuit.problems(record)]  # noqa: E731
    assert said(plant()) == []
    # Nothing goes to the sensor's plus and ground any more: that is one mistake, and the agent hears of all of it.
    record = plant()
    record["joins"] = [join for join in record["joins"] if join["pairs"][0][0][0] != "soil" or join["pairs"][0][0][1] == "AOUT"]
    assert said(record) == ["The soil sensor gets no power."]
    record = plant()
    record["devices"]["soil"]["pins"]["AOUT"]["volts"] = 5.0
    [found] = circuit.problems(record)
    assert found["message"] == "Pin 1 on the CLUE takes 3.3 V at most and gets 5 V from AOUT on the soil sensor. That can break it."
    assert (found["rule"], found["label"], found["severity"], found["where"]) == ("too_many_volts", "wiring", "fail", None)
    # A warning is the agent's to say, and so is a word that is only missing in the source.
    for f in circuit.check(record)["findings"]:
        assert f["severity"] == "fail" or f["plain"] not in said(record)


def test_the_same_fault_at_several_things_is_one_line():
    record = plant()
    record["devices"]["pump"]["pins"]["red"]["takes"] = 400
    assert len([f for f in circuit.check(record)["findings"] if f["severity"] == "fail"]) == 2
    [line] = [f["message"] for f in circuit.problems(record)]
    assert line == "3V on the CLUE gives 250 mA at most, and 405 mA is asked of it. The same goes for the Bonsai Buckaroo."


def shed(strip, box, feeds="box"):
    """A strip of lights on a box of batteries, or on a board's own 3.3 V."""
    here = [("made up", "printed on it")]
    kinds = {"box": component("Battery box for 8 AA", pins={"red": supply(12.0, **box), "black": ground()}, sources=here),
             "strip": component("LED strip", pins={"red": need(12.0 if feeds == "box" else 3.3, **strip), "black": back()}, always=True, sources=here)}
    if feeds == "board":
        kinds["box"] = component("Raspberry Pi Pico H", pins={"red": supply(3.3, **box), "black": ground()}, runs="raspberry_pi_pico", sources=here)
    return circuit.told(table(kinds, ["box.red > strip.red", "strip.black > box.black"]))


def test_what_no_maker_publishes_is_checked_before_buying_and_stops_nobody():
    from nurb import next_steps

    said = shed({}, {})
    assert {f["rule"] for f in said["findings"]} <= {"current_unknown", "no_quote"} and all(f.get("fact") for f in said["findings"])
    assert said["check_first"].startswith("Before you buy the battery box for 8 AA and the LED strip, look on the package")
    way = next_steps._on_the_way({"name": "shed", "title": "Shed"}, next_steps.journey(said, False), False)
    assert [step["id"] for step in way] == ["get_parts", "print_file", "assemble"]
    brief = circuit.brief(said)
    assert "not_ready" not in brief and "First look for another part" in brief["about_that"] and said["check_first"] in brief["about_that"]


@pytest.mark.parametrize("wrong", [
    lambda: shed({"takes": 2000}, {"gives": 1000}),               # more than the box gives
    lambda: shed({}, {"gives": 300}, feeds="board"),              # unknown, on a board's own pin: that can break it
])
def test_a_real_danger_still_stops(wrong):
    from nurb import next_steps

    said = wrong()
    assert next_steps._on_the_way({"name": "shed", "title": "Shed"}, next_steps.journey(said, False), False)[0]["id"] == "fix"
    assert circuit.brief(said)["not_ready"]


# ---------------------------------------------------------------- boards the tests don't cover, by what their chip can take

FEATHER = "adafruit_feather_rp2040"
MOTOR = component("Small motor", pins={"red": need(5.0, low=3.0, high=6.0, takes=100, peak=300, end="bare"), "black": back(end="bare")}, motor=True, sources=HERE)


def turning(runs, code, rests_off=True, gives=300, **more):
    """A board that turns a motor through a driver, and feeds a sensor from its own 3.3 V."""
    board = component("Some board", pins={
        "USB": need(5.0, low=4.0, high=5.5), "GND": ground(count=9), "3V": supply(3.3, gives=gives, fed=["USB"]), "OUT": io(3.3, code=code), "IN": io(3.3, code=more.get("reads", "board.D5"))}, runs=runs, sources=HERE)
    driver = component("Driver", pins={"VIN": need(low=3.0, high=30), "GND": ground(), "SIG": io(3.3, high=20), "+": pad(), "-": switch(1500, by="SIG", peak=3000, rests_off=rests_off)}, same=[("VIN", "+")], diode=True, sources=HERE)
    sensor = component("Sensor", pins={"VCC": need(3.3, takes=more.get("takes", 5)), "GND": ground(), "S": out(3.3, pulls_down=more.get("pulls_down"))}, sources=HERE)
    charger = component("Charger", pins={"5V": supply(5.0, gives=2400), "GND": ground(count=9)}, sources=HERE)
    return table({"board": board, "driver": driver, "motor": MOTOR, "sensor": sensor, "charger": charger}, [
        "charger.5V > board.USB", "charger.GND > board.GND", "charger.5V > driver.VIN", "charger.GND > driver.GND", ("board.OUT > driver.SIG", "motor"), "motor.red > driver.+", "motor.black > driver.-",
        "board.3V > sensor.VCC", "board.GND > sensor.GND", ("sensor.S > board.IN", "seen")], {"board": "turner"})


@pytest.mark.parametrize("record, rule", [
    (turning(FEATHER, "board.D9"), None),
    (turning(FEATHER, "board.D9", rests_off=False), "not_held_off"),
    (turning("raspberry_pi_pico", "board.GP9", rests_off=False, reads="board.GP5"), None),  # it is held low by the chip, and people have these
    (turning(FEATHER, "board.D13"), "motor_pin"),  # the light on the board, which its loader blinks
    (turning("unexpectedmaker_feathers3", "board.IO3", reads="board.IO5"), "motor_pin"),
    (turning("lolin_s2_mini", "board.IO0", reads="board.IO5"), "motor_pin"),  # decides how it starts
    (turning("lolin_s2_mini", "board.IO5", reads="board.IO7"), None),
    (turning("metro_m4_express", "board.D9"), "motor_pin"),  # nobody has read its data sheet
    (turning(FEATHER, "board.D99"), "no_such_pin"),
    (turning(FEATHER, "board.D9", gives=None), None),
    (turning(FEATHER, "board.D9", gives=None, takes=60), "supply_unknown"),
    (turning("raspberry_pi_pico2", "board.GP9", reads="board.GP5", pulls_down=10000), "weak_low"),
    (turning("raspberry_pi_pico2", "board.GP9", reads="board.GP5", pulls_down=4700), None),
    (turning("raspberry_pi_pico", "board.GP9", reads="board.GP5", pulls_down=10000), None),
    (turning("microbit_v2", "board.D9"), "other_board"),  # nothing says what its pins survive
])
def test_what_a_board_takes_on_its_pins_comes_from_its_chip(record, rule):
    assert [f["rule"] for f in circuit.check(record)["findings"] if f["severity"] == "fail"] == ([rule] if rule else [])


def test_a_board_the_tests_dont_cover_says_so_before_anybody_buys():
    assert circuit.told(turning(FEATHER, "board.D9"))["check_first"].startswith("The Adafruit Feather RP2040 should work. nurb hasn't tried this one yet.")
    assert "should work" not in circuit.told(turning("raspberry_pi_pico", "board.GP9", reads="board.GP5"))["check_first"]
