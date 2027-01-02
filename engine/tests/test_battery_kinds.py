"""What may be joined to which battery: every case here is one where a silent break could hurt somebody."""

import pytest
from test_circuit import HERE, table

from nurb import battery_kinds, circuit
from nurb.electronics import component, ground, need, supply

PINS = {
    "adafruit_feather_rp2040": {"BAT": {"charges": 200, "low": 3.4, "high": 4.5, "plug": "Adafruit", "sources": [["test", "test"]]}},
    "adafruit_qtpy_rp2040": {"BAT": {"charges": 0, "low": 3.4, "high": 6.0, "sources": [["test", "test"]]}},
    "raspberry_pi_pico": {"BAT": {"charges": None, "low": 1.8, "high": 5.5, "sources": [["test", "test"]]}},
    "arduino_uno": {"BAT": {"low": 7.0, "high": 12.0, "sources": [["test", "test"]]}},
}


@pytest.fixture(autouse=True)
def open_(monkeypatch):
    monkeypatch.setattr(battery_kinds, "OPEN", True)
    monkeypatch.setattr(battery_kinds, "_pins", lambda: PINS)


def cell(volts=4.2, empty=3.0, end="ph2", gives=500, **battery):
    return component("Lithium battery, 500 mAh, with a plug", pins={"red": supply(volts, empty=empty, gives=gives, end=end), "black": ground(end=end)}, sources=HERE,
                     battery={"kind": "lithium", "mah": 500, "charge": 500, "protected": True, "plug": "Adafruit", **battery})


def other(kind, volts, empty, **battery):
    return component("Pack", pins={"red": supply(volts, empty=empty, gives=500, end="ph2"), "black": ground(end="ph2")}, sources=HERE, battery={"kind": kind, **battery})


def board(runs="adafruit_feather_rp2040", **bat):
    pins = {"BAT": need(low=3.4, high=6.0, end="ph2", **bat), "BAT GND": ground(end="ph2"), "3V": supply(3.3, gives=250, fed=["BAT"])}
    return component("A board", pins=pins, sources=HERE, **({"runs": runs} if runs else {}))


def fails(pack, on, *joins, **more):
    record = table({"pack": pack, "board": on, **more}, ["pack.red > board.BAT, pack.black > board.BAT GND", *joins])
    return {f["rule"] for f in circuit.check(record)["findings"] if f["severity"] == "fail"}


def test_a_lithium_battery_goes_where_its_charger_is():
    assert not fails(cell(), board())


@pytest.mark.parametrize("pack, runs, rule", [
    (dict(charge=100), "adafruit_feather_rp2040", "charged_too_fast"),
    (dict(plug="Somebody else"), "adafruit_feather_rp2040", "plug_turned"),
    (dict(plug="?"), "adafruit_feather_rp2040", "plug_turned"),
    ({}, "adafruit_qtpy_rp2040", "never_charged"),
    ({}, "seeed_xiao_esp32c3", "battery_charged"),  # nobody has read that board's drawing
])
def test_each_wrong_charger_is_found(pack, runs, rule):
    assert rule in fails(cell(**pack), board(runs))


@pytest.mark.parametrize("pack", [("alkaline", 4.8, 2.4, 3), ("nimh", 4.2, 3.0, 3), ("coin", 3.3, 2.0, 1)])
def test_what_may_never_be_charged_meets_no_charger(pack):
    kind, full, empty, cells = pack
    pack = other(kind, full, empty, cells=cells)
    assert "battery_charged" in fails(pack, board())
    assert "battery_charged" not in fails(pack, board("adafruit_qtpy_rp2040"))
    assert "battery_charged" in fails(pack, board(None, charges=100))  # a charger that is no board with a program


@pytest.mark.parametrize("runs", ["raspberry_pi_pico", "arduino_uno"])
def test_an_entry_that_does_not_say_what_usb_pushes_is_not_known(runs):
    """Somebody who writes down what they don't know must not open the pin for every battery with it."""
    assert "battery_charged" in fails(other("alkaline", 4.8, 2.4, cells=3), board(runs)) and "battery_charged" in fails(cell(), board(runs))


def test_what_a_design_says_of_a_board_counts_for_nothing():
    """A stranger's design can't talk a charger away, or claim a gentler one."""
    assert "battery_charged" in fails(other("coin", 3.3, 2.0), board(charges=0))
    assert "charged_too_fast" in fails(cell(charge=100), board(charges=50))


def test_one_that_stops_half_full_is_said():
    assert "stops_early" in fails(other("nimh", 4.2, 3.0, cells=3), component("Lamp", pins={"BAT": need(low=4.0, high=6.0, takes=20), "BAT GND": ground()}, sources=HERE))


def test_wires_held_in_the_hand_and_two_in_a_row():
    record = table({"pack": cell(), "board": board()}, ["pack.red > board.BAT", "pack.black > board.BAT GND"])
    assert "battery_soldered" in {f["rule"] for f in circuit.check(record)["findings"]}
    assert "in_a_row" in fails(cell(), board(), "pack.black > more.red", more=cell())


def test_a_converter_asks_the_most_when_the_battery_is_nearly_empty():
    boost = component("Boost", pins={"BAT": need(low=2.5, high=5.5), "BAT GND": ground(), "5V": supply(5.0, gives=1000, fed=["BAT"], converter=True)}, sources=HERE)
    lamp = component("Lamp", pins={"+": need(5.0, takes=300), "-": ground()}, sources=HERE)
    record = table({"pack": cell(gives=550), "board": boost, "lamp": lamp}, ["pack.red > board.BAT, pack.black > board.BAT GND", "board.5V > lamp.+", "board.BAT GND > lamp.-"])
    said = circuit.check(record)
    assert said["budget"]["pack.red"]["draws"] == round(300 * 5 / (3.0 * circuit.EFFICIENT))
    assert "too_much_current" in {f["rule"] for f in said["findings"]}


@pytest.mark.parametrize("battery", [
    {"kind": "lithium", "mah": 500, "charge": 500}, {"kind": "lithium", "charge": 500, "protected": True, "cells": 2}, {"kind": "lithium", "mah": 500, "protected": True},
    {"kind": "coin", "charge": 50}, {"kind": "lead"}, {"kind": "nimh", "cells": 11}, {"kind": "lithium", "charge": 500, "protected": "yes"},
])
def test_what_is_refused_as_a_battery(battery):
    with pytest.raises(ValueError):
        battery_kinds.clean(battery)


def test_closed_it_is_as_before(monkeypatch):
    monkeypatch.setattr(battery_kinds, "OPEN", False)
    with pytest.raises(ValueError, match="AA or AAA"):
        cell()


def test_its_plug_goes_in_last_wherever_the_design_has_it():
    lamp = component("Lamp", pins={"+": need(3.3, takes=20, end="pin"), "-": ground(end="pin")}, sources=HERE)
    record = table({"pack": cell(), "board": board(), "lamp": lamp}, ["pack.red > board.BAT, pack.black > board.BAT GND", "board.3V > lamp.+", "board.BAT GND > lamp.-"])
    assert [battery_kinds.plugs_in(record["devices"], join) for join in record["joins"]] == [False, False, True]


@pytest.mark.parametrize("volts, empty", [(3.7, 3.0), (4.2, 3.6), (4.2, None)])
def test_a_battery_is_what_its_kind_is_and_not_what_a_design_says(volts, empty):
    assert "battery_volts" in fails(cell(volts=volts, empty=empty), board())
