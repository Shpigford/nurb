"""The parts an agent copies when it can't look one up: the same as the plant's, and good together."""

import pathlib
import re

import pytest

from nurb import board_finding, circuit, guide, part_face, quotes
from nurb.builder import to_glb  # noqa: F401  the kernel, for device()

PLANT = pathlib.Path(__file__).parents[1] / "examples" / "electronics" / "plant" / "parts_used.py"


@pytest.fixture
def parts(monkeypatch):
    monkeypatch.setenv("NURB_ELECTRONICS", "1")
    names = {}
    exec(re.search(r"```python\n(.*?)```", guide.topic_text("electronics-parts"), re.S)[1], names)  # noqa: S102
    return names


def test_they_are_the_plants_own(parts):
    plant = {}
    exec(PLANT.read_text(encoding="utf-8"), plant)  # noqa: S102
    # The plant doesn't say yet how its pins are held, so the plug's own ground is only here.
    bare = lambda kind: {**kind.record, "pins": {p: {k: v for k, v in it.items() if k != "end"} for p, it in kind.record["pins"].items() if p != "USB GND"}}  # noqa: E731
    for name, there in (("CLUE", "CLUE"), ("BUCKAROO", "BUCKAROO"), ("PUMP_3V", "PUMP"), ("SOIL", "SOIL")):
        assert {**bare(parts[name]), "name": None} == {**bare(plant[there]), "name": None}, name


def test_every_pin_says_how_it_is_held_and_every_number_is_quoted(parts):
    kinds = {name: kind.record for name, kind in parts.items() if hasattr(kind, "record")}
    assert [f"{name}.{pin}" for name, kind in kinds.items() for pin, it in kind["pins"].items() if "end" not in it and pin != "BAT"] == []
    assert quotes.check({"devices": kinds}) == []


def test_every_board_among_them_is_one_nurb_loads(parts):
    for name in ("PICO", "CLUE"):
        assert "why_not" not in board_finding.BOARDS[parts[name].record["runs"]]


def test_every_pin_with_a_wire_is_on_its_face(parts):
    for name in ("PICO", "DRIVER", "MOTOR", "PUMP", "PUMP_3V", "SOIL", "CLUE", "BUCKAROO"):
        record = parts[name].record
        face = part_face.of(record)
        assert set(record["pins"]) - {"USB", "USB GND", "VSYS", "BAT", "GND"} <= set(face.pins), name


def test_a_pico_waters_a_plant_with_them_and_no_check_fails(parts):
    from nurb import Box, assembly
    from nurb.electronics import device, plug, runs, wire

    @assembly
    def plant():
        pico, driver, pump, soil = (device(parts[n], Box(20, 5, 20), called=n.lower()) for n in ("PICO", "DRIVER", "PUMP", "SOIL"))
        cable = device(parts["DRIVER_CABLE"], called="cable")
        plug(cable, driver, {"red plug": "VIN", "black plug": "GND", "white plug": "SIG"})
        charger = device(parts["CHARGER"], called="charger")
        for a, b, color in (((soil, "VCC"), (pico, "3V3"), "red"), ((soil, "GND"), (pico, "GND"), "black"), ((cable, "red"), (pico, "VSYS"), "red"),
                            ((cable, "black"), (pico, "GND"), "black"), ((pump, "red"), (driver, "OUT+"), "red"), ((pump, "black"), (driver, "OUT-"), "black")):
            wire(a, b, color)
        wire((soil, "AOUT"), (pico, "GP26"), "yellow", signal="soil")
        wire((cable, "white"), (pico, "GP15"), "white")
        plug(charger, pico, {"USB": "USB", "GND": "USB GND"})
        runs(pico, "thirsty")
        return [pico, driver, pump, soil]

    found = circuit.check(circuit.clean(plant()._nurb_scene.circuit))["findings"]
    assert [f["plain"] for f in found if f["severity"] == "fail"] == []


def test_the_small_motor_runs_from_the_same_board(parts):
    from nurb import Box, assembly
    from nurb.electronics import device, plug, runs, wire

    @assembly
    def fan():
        pico, driver, motor = (device(parts[n], Box(20, 5, 20), called=n.lower()) for n in ("PICO", "DRIVER", "MOTOR"))
        cable = device(parts["DRIVER_CABLE"], called="cable")
        plug(cable, driver, {"red plug": "VIN", "black plug": "GND", "white plug": "SIG"})
        charger = device(parts["CHARGER"], called="charger")
        for a, b in (((cable, "red"), (pico, "VSYS")), ((cable, "black"), (pico, "GND")), ((motor, "red"), (driver, "OUT+")), ((motor, "black"), (driver, "OUT-")), ((cable, "white"), (pico, "GP15"))):
            wire(a, b, "red")
        plug(charger, pico, {"USB": "USB", "GND": "USB GND"})
        runs(pico, "fan")
        return [pico, driver, motor]

    found = circuit.check(circuit.clean(fan()._nurb_scene.circuit))["findings"]
    assert [f["plain"] for f in found if f["severity"] == "fail"] == []


def test_a_plain_button_switches_a_motor_the_way_the_guide_says(parts):
    from nurb import Box, assembly
    from nurb.electronics import back, component, device, ground, need, pad, supply, wire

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

    assert circuit.check(circuit.clean(fan()._nurb_scene.circuit))["findings"] == []


def test_a_clue_waters_a_plant_with_them_and_no_check_fails(parts):
    from nurb import Box, assembly
    from nurb.electronics import device, plug, runs, wire

    @assembly
    def plant():
        clue, board, pump, soil = (device(parts[n], Box(20, 5, 20), called=n.lower()) for n in ("CLUE", "BUCKAROO", "PUMP_3V", "SOIL"))
        charger = device(parts["CHARGER"], called="charger")
        plug(clue, board, {p: p for p in ("0", "1", "2", "3V", "GND")})
        for a, b in (((soil, "VCC"), (clue, "3V")), ((soil, "GND"), (clue, "GND")), ((pump, "red"), (board, "MOTOR+")), ((pump, "black"), (board, "MOTOR-"))):
            wire(a, b, "red")
        wire((soil, "AOUT"), (clue, "1"), "yellow", signal="soil")
        plug(charger, clue, {"USB": "USB", "GND": "USB GND"})
        runs(clue, "thirsty")
        return [clue, board, pump, soil]

    found = circuit.check(circuit.clean(plant()._nurb_scene.circuit))["findings"]
    assert [f["plain"] for f in found if f["severity"] == "fail"] == []
