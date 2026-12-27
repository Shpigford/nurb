"""A box whose wires come out at the front, with cables that have a plug at each end, and a pump whose driver lies on the
glass. The parts are made up, for the tests."""

from nurb.electronics import *

HERE = [("made up", "from the test")]
BRAIN = component(
    "Raspberry Brain, with its pins on", {"USB": need(5.0), "3V": supply(3.3, gives=500, fed=["USB"]), "GND": ground(), "A0": io(3.3, analog=True, code="board.A0"), "D1": io(3.3, code="board.D1")}, HERE, runs="brain",
    face={"name": "Brain", "size": [40, 30], "color": "green", "pieces": [
        {"piece": "pins", "names": ["3V", "GND", "A0", "D1"], "from": [6, 26], "to": [30, 26], "header": True}, {"piece": "usb", "at": [16, -1]}]},
)
SENSOR = component("Soil sensor, with a plug", {"red": need(3.3), "black": ground(), "white": out(3.0, analog=True)}, HERE, face={
    "name": "Soil sensor", "size": [14, 80], "color": "black", "pieces": [{"piece": "plug", "at": [1, -1], "size": [12, 7], "names": ["", "", ""], "pins": ["black", "red", "white"]}]})
CABLE = component("Sensor cable, three wires, 200 mm", {**{f"{c} plug": pad() for c in ("black", "red", "white")}, **{c: pad() for c in ("black", "red", "white")}}, HERE, same=[(f"{c} plug", c) for c in ("black", "red", "white")], face={
    "name": "Sensor cable", "size": [26, 11], "color": "gray", "pieces": [{"piece": "lead", "names": ["black", "red", "white"], "at": [0, 5.5], "side": "left"}, {"piece": "pins", "names": ["", "", ""], "pins": ["black plug", "red plug", "white plug"], "from": [23, 3], "to": [23, 8]}]})
DRIVER = component("Pump driver, for one motor", {"VIN": need(3.3), "GND": ground(), "SIG": io(3.3), "OUT+": pad(), "OUT-": switch(500, by="SIG")}, HERE, same=[("VIN", "OUT+")], diode=True, face={
    "name": "Pump driver", "size": [25, 18], "color": "black", "pieces": [
        {"piece": "pins", "names": ["V", "G", "S"], "pins": ["VIN", "GND", "SIG"], "from": [3, 5], "to": [3, 12], "header": True},
        {"piece": "terminal", "at": [16, 4], "size": [8, 10], "wires_from": "right", "names": ["+", "-"], "pins": ["OUT+", "OUT-"]}]})
PUMP = component("Submersible pump with a meter of tube", {"red": need(3.0, takes=100), "black": back()}, HERE, motor=True, face={
    "name": "Pump", "size": [40, 24], "color": "cream", "thick": 24, "pieces": [{"piece": "lead", "names": ["red", "black"], "at": [0, 12], "side": "left"}]})
CHARGER = component("USB charger", {"USB": supply(5.0, gives=1000), "GND": ground()}, HERE)
