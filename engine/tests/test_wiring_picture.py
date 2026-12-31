"""The wiring picture and its steps: every part has a face, every wire ends on its pin and off the names, and the steps
say what is printed on the parts. The plant, a robot with twelve servos, and a board full of single wires."""

import copy
import functools
import io as streams
import itertools
import json
import math
import pathlib
import random
import re
import shutil
import threading
import types

import numpy as np
import once
import pytest
from PIL import Image

from nurb import board_bench, board_story, circuit, db, electronics, engine_run, inside, instructions, part_face, raster, step_tools, wiring_case, wiring_picture, wiring_steps, wiring_words
from nurb.canvas import Canvas, box, spin, wide
from nurb.electronics import back, component, ground, io, need, out, pad, supply, switch
from nurb.wiring_map import Map, Place
from nurb.wiring_picture import Scene, View, picture

HERE = pathlib.Path(__file__).parent
EXAMPLES = HERE.parent / "examples" / "electronics"
PLANT, PICO, ROBOT = EXAMPLES / "plant", EXAMPLES / "pico_plant", HERE / "wired" / "robot"
SAID = [("made up", "from the test")]


@functools.cache
def built(folder, name):
    found = once.build(folder, name)
    assert found["error"] is None, found["error"]
    return found


def record(folder, name):
    return circuit.clean(json.loads(json.dumps(built(folder, name)["stats"]["_circuit"])))


def table(things, wires, dash="-"):
    """A record of parts nobody drew. A wire is "a.PIN b.PIN color", with `dash` for what stands where a pin's name has a dash."""
    return circuit.clean(json.loads(json.dumps({
        "devices": {called: {**kind.record, "piece": str(n)} for n, (called, kind) in enumerate(things.items())},
        "joins": [{"kind": "wire", "color": color, "pairs": [[a.replace("-", dash).split("."), b.replace("-", dash).split(".")]]} for a, b, color in (w.split() for w in wires)], "programs": {},
    })))


def busy():
    """A board with thirty pins and eighteen single wires to five parts, most without a face."""
    left = "3V3 EN VP VN D34 D35 D32 D33 D25 D26 D27 D14 D12 D13 GND".split()
    right = "D23 D22 TX0 RX0 D21 D19 D18 D5 TX2 RX2 D4 D2 D15 GND2 VIN".split()
    pins = {p: ground() if "GND" in p else supply(3.3) if p == "3V3" else need(5) if p == "VIN" else io(3.3) for p in left + right}
    board = component("ESP32 board", pins, SAID, face={"size": [28.2, 51.5], "color": "black", "pieces": [
        {"piece": "pins", "names": left, "from": [1.9, 7.2], "to": [1.9, 42.8]}, {"piece": "pins", "names": right, "from": [26.3, 7.2], "to": [26.3, 42.8]}]})
    four = {"GND": ground(), "VCC": need(3.3), "SCL": io(3.3), "SDA": io(3.3)}
    things = {
        "esp": board, "screen": component("Small screen", four, SAID), "light": component("Light sensor", four, SAID),
        "distance": component("Distance sensor", {"VCC": need(5), "TRIG": io(3.3), "ECHO": out(3.3), "GND": ground()}, SAID),
        "driver": component("Motor driver", {"VCC": need(3.3), "GND": ground(), "IN1": io(3.3), "IN2": io(3.3), "IN3": io(3.3), "IN4": io(3.3), "OUT1": switch(500, by="IN1")}, SAID),
        "button": component("Button", {"A": out(0), "B": ground()}, SAID),
    }
    return table(things, [
        "screen.GND esp.GND black", "screen.VCC esp.3V3 red", "screen.SCL esp.D22 yellow", "screen.SDA esp.D21 green", "distance.VCC esp.VIN red", "distance.TRIG esp.D5 blue",
        "distance.ECHO esp.D18 white", "distance.GND esp.GND2 black", "driver.VCC esp.3V3 red", "driver.GND esp.GND black", "driver.IN1 esp.D25 orange", "driver.IN2 esp.D26 purple",
        "driver.IN3 esp.D27 brown", "driver.IN4 esp.D14 gray", "button.A esp.D4 yellow", "button.B esp.GND2 black", "light.SCL esp.D32 yellow", "light.SDA esp.D33 green",
    ])


DESIGNS = {"plant": lambda: record(PLANT, "thirsty_plant"), "pico": lambda: record(PICO, "thirsty_plant"), "robot": lambda: record(ROBOT, "robot"), "busy": busy}


@functools.cache
def laid(name):
    return Map(DESIGNS[name]())


# ---------------------------------------------------------------- faces


@pytest.mark.parametrize("recipe, said", [
    ("a board", "it is a recipe"), ({}, "size is missing"), ({"size": [27]}, "not a place"), ({"size": [27, float("nan")]}, "not a size in mm"), ({"size": [27, 1e9]}, "not a size in mm"),
    ({"size": [27, 27], "color": "url(x)"}, "color is one of"), ({"size": [27, 27], "onclick": "x"}, "no onclick"),
    ({"size": [27, 27], "pieces": [{"piece": "logo"}]}, "piece 1 is none nurb can draw"), ({"size": [27, 27], "pieces": [{"piece": "chip", "at": [1, 1]}]}, "piece 1, chip: size is missing"),
    ({"size": [27, 27], "pieces": [{"piece": "word", "at": [1, 1], "says": "x" * 500}]}, "not a short word"),
    ({"size": [27, 27], "pieces": [{"piece": "pins", "names": ["A", "B"], "pins": ["A"], "from": [1, 1], "to": [2, 1]}]}, "one for each pin"),
])
def test_a_recipe_says_what_to_change(recipe, said):
    with pytest.raises(ValueError, match="face: .*") as why:
        part_face.clean(recipe)
    assert said in str(why.value)
    with pytest.raises(ValueError):  # and a design can't send one past the serve
        circuit.clean({"devices": {"a": {"name": "A", "pins": {"A": {"does": "ground"}}, "sources": [["a", "b"]], "face": recipe}}, "joins": [], "programs": {}})


def test_every_piece_draws():
    pieces = [
        {"piece": "pins", "names": ["A", "B"], "from": [2, 5], "to": [2, 8], "printed": False}, {"piece": "pins", "names": ["LONGNAME", "OTHERNAME"], "from": [20, 2], "to": [22.5, 2], "header": True},
        {"piece": "hole", "at": [[5, 50]], "across": 2, "ring": False}, {"piece": "edge", "names": ["0", "1"], "x": [20, 40], "y": 90}, {"piece": "posts", "names": ["0", "1"], "x": [60, 70], "y": 10},
        {"piece": "clips", "names": ["3V"], "x": [80]}, {"piece": "screen", "at": [10, 15], "size": [20, 10], "ribbon": "bottom", "says": "Hi"}, {"piece": "button", "at": [40, 20], "name": "A", "color": "white"},
        {"piece": "chip", "at": [50, 20], "size": [6, 6], "name": "X1"}, {"piece": "shield", "at": [60, 20], "size": [10, 10], "name": "RF"}, {"piece": "round", "at": [80, 25], "across": 10, "kind": "mesh"},
        {"piece": "round", "at": [90, 45], "across": 8, "kind": "lens"}, {"piece": "usb", "at": [94, 60], "side": "right"}, {"piece": "plug", "at": [-1, 60], "size": [7, 12], "names": ["S", "V"]},
        {"piece": "terminal", "at": [20, 40], "size": [10, 8], "wires_from": "top", "names": ["+", "-"]}, {"piece": "terminal", "at": [40, 40], "size": [10, 8], "wires_from": "left", "kind": "spring", "wires": 2},
        {"piece": "box", "at": [60, 40], "size": [8, 8], "name": "relay"}, {"piece": "light", "at": [[20, 60]], "color": "red"}, {"piece": "small", "at": [[30, 60], [35, 60]]}, {"piece": "antenna", "at": [40, 60]},
        {"piece": "line", "from": [0, 75], "to": [100, 75]}, {"piece": "word", "at": [50, 80], "says": "déjà & <b>", "turned": True}, {"piece": "lead", "names": ["red"], "at": [100, 80], "side": "right"},
        {"piece": "cable", "names": ["SIG"], "colors": ["orange"], "at": [50, 0], "side": "top"}, {"piece": "which", "at": [50, 70]},
    ]
    assert {p["piece"] for p in pieces} == set(part_face.PIECES)
    face = part_face.Face(part_face.clean({"size": [100, 100], "color": "blue", "pieces": pieces}))
    c = Canvas(400, 400)
    with c.moved(4, 0, 0, 4, 0, 0):
        for item in face.items:
            item.paint(c)
    assert (c.pixels(1)[..., 3] > 0).mean() > 0.9


def test_a_face_hears_what_is_wrong_with_it():
    face = part_face.Face(part_face.clean({"size": [27, 27], "pieces": [
        {"piece": "pins", "names": ["SCL", "SDA"], "from": [9, 4], "to": [12, 4]}, {"piece": "screen", "at": [1, 5], "size": [25, 16]}, {"piece": "chip", "at": [24, 24], "size": [6, 6]}]}))
    assert any('"SDA" lies on the screen' in said for said in face.wrong) and any("reaches over the edge" in said for said in face.wrong)


def test_the_faces_that_nurb_ships_are_right():
    for name in ("plant", "robot"):
        for device in circuit.told(DESIGNS[name]())["devices"]:
            assert device.get("face_trouble", []) == [], device["called"]


def test_a_word_on_an_area_that_is_printed_on_the_board_can_be_read():
    says = {"piece": "word", "at": [10, 11], "says": "Moisture", "high": 2.5}
    area = lambda high: {"piece": "box", "at": [2, 5], "size": [16, 12], "high": high}  # noqa: E731
    flat, tall, bare = (part_face.Face(part_face.clean({"size": [20, 20], "color": "black", "pieces": pieces})) for pieces in ([area(0.1), says], [area(3), says], [area(0.1)]))
    assert flat.wrong == [] and "lies on the box" in tall.wrong[0]

    def light(face):
        c = Canvas(200, 200)
        with c.moved(10, 0, 0, 10, 0, 0):
            for item in face.items:
                c.fill(item.path, item.side)
                item.paint(c)
        return int((c.pixels(1)[50:170, 20:180, :3].min(axis=2) > 180).sum())

    assert light(flat) > light(bare) + 200


def test_a_long_name_stays_on_its_plain_board():
    face = part_face.of(component("A very useful board with quite a long name on it", {"VCC": need(5), "GND": ground()}, SAID).record)
    assert face.wrong == []


def test_the_middle_is_the_board_that_runs_the_code():
    """A cable with a plug, or a driver, can have more wires than the board."""
    board = component("Brain", {"GND": ground(), "3V": supply(3.3), "D1": io(3.3)}, SAID, runs="brain")
    driver = component("Driver", {p: pad() for p in ("G", "V", "S", "M+", "M-")}, SAID)
    pump = component("Pump", {"red": pad(), "black": pad()}, SAID, motor=True)
    made = table({"brain": board, "driver": driver, "pump": pump}, ["driver.G brain.GND black", "driver.V brain.3V red", "driver.S brain.D1 white", "pump.red driver.M+ red", "pump.black driver.M- black"])
    assert Map(made).hub == "brain"


def test_a_thing_nobody_described_gets_its_names_in_order():
    names = [f"IO{n}" for n in range(20)]
    face = part_face.of(component("Some board, new", {"VCC": need(3.3), "GND": ground(), **{n: io(3.3) for n in names}}, SAID).record)
    assert list(face.pins)[:2] == ["VCC", "GND"] and set(face.pins) == {"VCC", "GND", *names} and face.wrong == []
    pump = part_face.of(component("Fan, 5 V", {"red": need(5), "black": ground()}, SAID, motor=True).record)
    assert set(pump.ends.values()) == {"lead"}


# ---------------------------------------------------------------- the map


def test_a_part_with_many_pins_and_no_power_is_drawn():
    """A board that only passes wires on has no pin for power."""
    face = part_face.of(component("Expander", {f"P{n}": pad() for n in range(8)}, SAID).record)
    assert list(face.pins) == [f"P{n}" for n in range(8)]


def test_a_wire_ends_at_a_pin_whose_place_nobody_gave():
    pins = {**{f"P{n}": pad(at=(3 + 2.54 * n, 3)) for n in range(6)}, "USB": pad()}
    device = component("Expander", pins, SAID).record
    assert "USB" in part_face.of(device, ("USB",)).pins
    assert part_face.of(device, ("P1",)).pins["P1"] == (3 + 2.54, part_face.of(device, ("P1",)).h - 3)


def test_a_name_that_is_printed_more_than_once_is_said_as_it_is_printed():
    """Eight GND pins in a row, and one the design never names: the words only say what stands beside a pin."""
    names = ["GP0", "GP1", "GP2", "GND", "GP3", "GND", "EN", "GP4", "GP5", "GP6"]
    own = ["GP0", "GP1", "GP2", "GND b", "GP3", "GND b", "EN", "GP4", "GP5", "GP6"]
    board = component("Expander", {p: pad(**({"label": "GND"} if p == "GND b" else {})) for p in dict.fromkeys(own) if p != "EN"}, SAID, face={
        "size": [20, 30], "color": "black", "pieces": [{"piece": "pins", "names": names, "pins": own, "from": [3, 3], "to": [3, 25.86], "header": True}]})
    made = table({"board": board, "button": component("Button", {"A": pad(), "B": pad()}, SAID)}, ["button.A board.GP3 white", "button.B board.GP4 green"])
    map_ = Map(made)
    assert wiring_words.captions(map_, 1)[0] == "GP3, between GND and GND"
    assert wiring_words.captions(map_, 2)[0] == "GP4, third from the bottom"
    assert [wiring_words.printed(map_, ("board", p)) for p in map_.places["board"].face.pins] == names


def test_a_flat_plug_on_a_board_with_more_grounds_than_the_design_names():
    names = ["GND", "V+", "PWM", "GND", "EN"]
    board = part_face.clean({"size": [30, 20], "pieces": [{"piece": "pins", "names": names, "from": [6, 4], "to": [6, 14.16]}]})
    device = {**component("Board", {"GND": ground(), "V+": supply(5), "PWM": io(3.3)}, SAID).record, "face": board}
    assert wiring_picture.row_names(Place("board", device), ["GND", "V+", "PWM"]) is None


def test_a_second_ground_never_takes_the_name_of_another_pin():
    face = part_face.Face(part_face.clean({"size": [10, 12], "pieces": [{"piece": "pins", "names": ["GND", "GND", "GND 2"], "from": [3, 3], "to": [3, 8]}]}))
    assert face.pins["GND 2"] == (3, 8) and list(face.pins) == ["GND", "GND 3", "GND 2"]


def plugged(colors=("black", "red", "white"), face=True, ends=True):
    """A sensor on a board through a cable with a plug, whose `same` is in another order than the sensor's socket."""
    end = lambda kind: {"end": kind} if ends else {}  # noqa: E731
    sensor = component("Soil sensor", {"black": ground(), "red": need(3.3), "white": out(3.0, analog=True)}, SAID, face={
        "size": [14, 70], "color": "black", "pieces": [{"piece": "plug", "at": [1, -1], "size": [12, 7], "names": ["", "", ""], "pins": list(colors)}]} if face else None)
    pins = {**{f"{c} plug": pad(**end("ph3")) for c in colors}, **{c: pad(**end("socket")) for c in colors}}
    cable = component("Sensor cable", pins, SAID, same=[(f"{c} plug", c) for c in sorted(colors)[::-1]], face={"size": [26, 11], "color": "gray", "pieces": [{"piece": "lead", "names": list(pins), "at": [0, 5], "side": "left"}]})
    board = component("Brain", {"GND": ground(), "3V": supply(3.3), "A0": io(3.3, analog=True, code="board.A0")}, SAID, runs="brain")
    made = table({"sensor": sensor, "cable": cable, "brain": board}, ["cable.black brain.GND black", "cable.red brain.3V red", "cable.white brain.A0 white"])
    made["joins"].insert(0, {"kind": "plug", "how": "Push it in until it clicks", "pairs": [[["sensor", c], ["cable", f"{c} plug"]] for c in sorted(colors)]})
    return {**made, "programs": {"brain": "main"}}


@pytest.mark.parametrize("colors", itertools.permutations(("black", "red", "white")))
def test_a_plug_lies_at_its_socket_the_right_way_round(colors):
    map_ = Map(plugged(colors))
    assert map_.docked == {1: ("cable", "sensor")} and 1 not in map_.wires  # one plug, and no wires that loop from box to box
    cable, sensor = map_.places["cable"], map_.places["sensor"]
    for c in colors:
        assert math.dist(cable.pin(f"{c} plug"), sensor.pin(c)) < 1.5, c
        assert cable.leaves(c) == sensor.leaves(c)
    assert wiring_words.title(map_, 1) == "Push the sensor cable’s plug into the soil sensor."
    edge = min(colors, key=lambda c: cable.pin(c)[1])
    assert wiring_words.sentence(map_, 1) == f"It goes in with the {edge} wire at the top, as in the picture. Push it in until it clicks."
    assert wiring_words.captions(map_, 2)[1] == "The loose end of the black wire"
    assert picture(map_, 1, 700, 460).pixels(1).any()


def test_nobody_says_which_way_round_a_plug_goes_without_knowing_the_socket():
    assert wiring_words.sentence(Map(plugged(face=False)), 1) == "Push it in until it clicks."
    assert Map(plugged(ends=False)).docked  # the names say which end is the plug


def test_a_sensor_on_a_cable_is_checked_by_the_wires_of_that_cable():
    steps = wiring_steps.of(plugged()).before({})
    at = next(i for i, step in enumerate(steps) if step.get("check", {}).get("test") == "feel")
    assert [step["wire"] for step in steps[:at] if "wire" in step] == [1, 2, 3, 4]  # not when the plug is in, but when its wires are
    assert steps[at]["check"]["wire"] == 1  # the number the board knows the test by
    table_ = wiring_steps.of(plugged())
    assert board_bench.suspects(table_.record, 1, "zero") == [1]  # the board names the plug, and people look at its loose ends
    assert table_.loose([1])["title"] == "Tug all three sensor cable wires." and table_.loose_pixels([1], 500, 340, scale=0.5) is not None
    said = steps[at]["check"]
    assert said["states"]["zero"] == ["I feel nothing. The white wire is loose, or the sensor has no power.", "Unplug USB, then check A0, GND and 3V."]


def test_a_screen_that_is_pushed_on_has_its_buttons_checked_without_wires():
    """And a pump whose driver stands between it and the board is still wired in the picture of its check."""
    pins = {"GND": ground(), "3V": supply(3.3), "D1": io(3.3, code="board.D1"), "D2": io(3.3, code="board.D2"), "D3": io(3.3, code="board.D3")}
    board = component("Brain", pins, SAID, runs="brain")
    screen = component("Screen", {"GND": ground(), "3V": need(3.3), "A": out(0), "B": out(0), "D3": pad()}, SAID)
    driver = component("Driver", {"GND": ground(), "SIG": io(3.3), "V": need(3.3), "M+": pad(end="clamp"), "M-": switch(500, by="SIG", end="clamp")}, SAID, same=[("V", "M+")], diode=True)
    pump = component("Submersible pump", {"red": need(3.0), "black": back()}, SAID, motor=True)
    made = table({"brain": board, "screen": screen, "driver": driver, "pump": pump}, ["driver.GND brain.GND black", "driver.V brain.3V red", "driver.SIG brain.D3 white", "pump.red driver.M+ red", "pump.black driver.M- black"])
    made["joins"].insert(0, {"kind": "plug", "pairs": [[["screen", a], ["brain", b]] for a, b in (("GND", "GND"), ("3V", "3V"), ("A", "D1"), ("B", "D2"), ("D3", "D3"))]})
    made["programs"] = {"brain": "main"}
    plan = wiring_steps.of(made)
    press, run = [step for step in plan.before({}) if step.get("check", {}).get("test") in ("pressed", "nudge")]
    assert press["text"] == "Plug in USB and press B on the screen." and press["check"]["states"]["works"] == ["B works.", "The screen sits right."]
    assert run["text"] == "Try the submersible pump in a cup of water."
    assert set(run["pictures"][0][0].small.places) == {"brain", "screen", "driver", "pump"}
    assert all(drawn.pixels(500, 340) is not None for step in (press, run) for drawn, *_ in step["pictures"])


def strange(r):
    """A record of parts nobody has seen, with pins, places, faces and joins as they come."""
    kinds = [lambda **k: supply(3.3, **k), lambda **k: need(3.3, **k), ground, lambda **k: io(3.3, analog=True, code="board.D1", **k), lambda **k: out(3.3, analog=True, **k), lambda **k: out(0, **k), pad]
    things = {}
    for n in range(r.randint(2, 5)):
        names = r.sample(["GND", "GND 2", "VCC", "SDA", "OUT+", "OUT-", "red", "white plug", "GND b", *(f"P{i}" for i in range(24))], r.choice([1, 2, 4, 7, 8, 13, 24]))
        some, placed = r.choice([kinds, kinds[3:], kinds[:3]]), r.choice([0, len(names), 2])  # any, without power, only power
        pins = {p: r.choice(some)(**({"at": (2.54 * (i % 10), 2.54 * (i // 10))} if i >= placed else {}), **({"label": "S"} if r.random() < 0.2 else {})) for i, p in enumerate(names)}
        face = {"size": [30, 2.54 * len(names) + 6], "color": "black", "pieces": [{"piece": "pins", "names": [r.choice([p, "GND", ""]) for p in names], "pins": [r.choice([p, p, "GND", "unused", ""]) for p in names], "from": [3, 4], "to": [3, 4 + 2.54 * len(names)], "header": r.random() < 0.5}]}
        things[f"t{n}"] = component(r.choice(["Thing", "(4546)", "Sensor, small"]), pins, SAID, motor=r.random() < 0.2, runs="clue_nrf52840_express" if n == 0 else None, face=face if r.random() < 0.4 else None)
    if r.random() < 0.4:
        colors = r.sample(["red", "black", "white", "green"], r.randint(2, 4))
        things["cable"] = component("Cable", {**{f"{c} plug": pad() for c in colors}, **{c: pad(end="socket") for c in colors}}, SAID, same=[(f"{c} plug", c) for c in colors])
    made, pins = table(things, []), {called: list(kind.record["pins"]) for called, kind in things.items()}
    for _ in range(r.randint(1, 5)):
        a, b = r.sample(list(things), 2)
        many = r.randint(1, min(len(pins[a]), len(pins[b]), 4)) if r.random() < 0.5 else 0
        pairs = [[[a, p], [b, q]] for p, q in zip(r.sample(pins[a], many or 1), r.sample(pins[b], many or 1))]
        made["joins"].append({"kind": "plug", "pairs": pairs} if many else {"kind": "wire", "color": r.choice(["red", "white", "pinkish"]), "pairs": pairs})
    if "cable" in things:  # its plug goes into anything that has the pins for it
        into = r.choice([t for t in things if t != "cable"])
        many = min(len(colors), len(pins[into]))
        made["joins"].insert(0, {"kind": "plug", "pairs": [[["cable", f"{c} plug"], [into, p]] for c, p in zip(colors[:many], r.sample(pins[into], many))]})
    return circuit.clean(json.loads(json.dumps({**made, "programs": {"t0": "main"}})))


@pytest.mark.parametrize("start", range(0, 16, 4))
def test_parts_nobody_has_seen_never_break_the_picture(start):
    for seed in range(start, start + 4):
        map_ = Map(strange(random.Random(seed)))
        assert wiring_words.rows(map_), seed
        for n in range(1, len(map_.record["joins"]) + 1):
            assert wiring_words.title(map_, n), (seed, n)
            wiring_words.sentence(map_, n)
            assert picture(map_, n, 700, 460), (seed, n)
        table_ = wiring_steps.of(map_.record)
        for step in table_.before({}) + table_.after():
            for drawn, *_ in step.get("pictures") or ():
                assert drawn.pixels(500, 340, scale=0.5) is not None, (seed, step["text"])
        for n in table_.map.wires:
            assert table_.loose([n])["title"], (seed, n)
            table_.loose_pixels([n], 500, 340, scale=0.5)


@pytest.mark.parametrize("name", DESIGNS)
def test_every_wire_ends_where_its_pin_is_and_off_the_names(name):
    m = laid(name)
    wires = [w for ws in m.wires.values() for w in ws]
    assert wires
    for wire in wires:
        way = wire.way()
        for end, point in ((wire.tail, way[0]), (wire.head, way[-1])):
            place = m.places[end[0]]
            assert math.dist(point, place.pin(end[1])) < (15 if place.kind(end[1]) == "lead" else 8 if wire.flat else 5)
        fine = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(way, way[1:]) for t in np.linspace(0, 1, 1 + int(math.dist(a, b) / 0.5), endpoint=False)]
        middle = [p for p in fine if min(math.dist(p, way[0]), math.dist(p, way[-1])) > 6]
        for called, place in m.places.items():
            if called in m.outside:
                continue
            for x, y, w, h, said, _ in place.face.words:
                (a, b), (c, d) = place.out(x, y), place.out(x + w, y + h)
                hit = [p for p in middle if min(a, c) < p[0] < max(a, c) and min(b, d) < p[1] < max(b, d)]
                assert not hit, f"{wire.tail} to {wire.head} lies on {said!r} of {called}"


@pytest.mark.parametrize("name", DESIGNS)
def test_parts_lie_apart_unless_one_sits_on_the_other(name):
    m = laid(name)
    boxes = {root: m._bounds(root) for root in m.clusters if root not in m.outside}
    for a in boxes:
        for b in boxes:
            if a < b:
                (ax, ay, au, av), (bx, by, bu, bv) = boxes[a], boxes[b]
                assert au <= bx + 0.01 or bu <= ax + 0.01 or av <= by + 0.01 or bv <= ay + 0.01, (a, b)


@pytest.mark.parametrize("sits", ["ab ba ca", "ab bc ca", "ca ab", "ab ba"])
def test_boards_plugged_in_a_circle_still_get_a_picture(sits):
    """An agent can write that, and it is no reason to wait forever. What closes the circle is drawn as wires."""
    board = component("Small board", {"GND": ground(), "VCC": need(3.3), "SCL": io(3.3), "SDA": io(3.3)}, SAID)
    made = table({called: board for called in "abc"}, [])
    made["joins"] = [{"kind": "plug", "color": None, "pairs": [[[over, p], [under, p]] for p in board.record["pins"]]} for over, under in sits.split()]
    map_ = Map(made)
    for over, under in map_.stacked.values():
        a, b = map_.places[over], map_.places[under]
        assert a.base > b.base and math.dist(a.pin("SDA"), b.pin("SDA")) < 0.8, (sits, over, under)
    assert set(map_.stacked) | set(map_.wires) == set(range(1, len(made["joins"]) + 1))
    for n in range(1, len(made["joins"]) + 1):
        assert picture(map_, n, 900, 600), (sits, n)
        assert wiring_words.title(map_, n)


def expander(rows=4, to=("3V3-0", "GP1-1")):
    """A board with the same pins in several rows, their names on the outside, and a button at two of them."""
    names = ["VBUS", "GND", "EN", *(f"GP{n}" for n in range(3, 9)), "3V3", "VREF", "GP1", *(f"GP{n}" for n in range(10, 17)), "RUN"]
    pins = {f"{p} {n}": pad(label=p) for n in range(rows) for p in names}
    pieces = [{"piece": "pins", "names": names, "pins": [f"{p} {n}" for p in names], "from": [9 + 16 * n, 6], "to": [9 + 16 * n, 54.26], "header": True, "names_go": "left" if n % 2 == 0 else "right"} for n in range(rows)]
    board = component("Expander", pins, SAID, face={"size": [2 + 16 * rows, 60], "color": "black", "pieces": pieces})
    return table({"board": board, "button": component("Button", {"A": pad(), "B": pad()}, SAID)}, [f"button.A board.{to[0]} white", f"button.B board.{to[1]} blue"], dash=" ")


def along(points, step=0.3):
    """Points all along a way: a straight piece has none of its own between its ends."""
    return [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for a, b in zip(points, points[1:]) for n in [max(1, round(math.dist(a, b) / step))] for i in range(n + 1)]


def test_a_wire_leaves_the_names_round_its_pin_in_sight():
    """Somebody finds a pin by its neighbors, so the wire must not lie on them either."""
    for map_ in (laid("robot"), laid("plant"), Map(expander()), Map(expander(2, ("3V3-1", "GP1-1")))):  # the last one has the names between the button and the pins
        for wire in (w for ws in map_.wires.values() for w in ws if not w.flat):
            place, at = map_.places[wire.head[0]], map_.places[wire.head[0]].pin(wire.head[1])
            if place.kind(wire.head[1]) not in ("post", "hole"):
                continue
            close = [p for p in along(wire.way()) if math.dist(p, at) < 7]
            for x, y, w, h, says, _ in place.face.words:
                (a, b), (c, d) = place.out(x, y), place.out(x + w, y + h)
                assert not any(min(a, c) - 0.6 < u < max(a, c) + 0.6 and min(b, d) - 0.6 < v < max(b, d) + 0.6 for u, v in close if says != wiring_words.printed(map_, wire.head)), (wire.head, says)  # it is 1.9 mm wide


def test_the_caption_says_which_row_when_a_name_is_in_more_than_one():
    map_ = Map(expander())
    assert wiring_words.captions(map_, 1)[0] == "3V3, between GP8 and VREF, in the outer left column"
    assert wiring_words.captions(map_, 2)[0] == "GP1, between VREF and GP10, in the second column from the left"
    assert wiring_words.captions(Map(expander(2)), 2)[0].endswith(", in the right column")
    assert "column" not in wiring_words.captions(laid("busy"), 1)[0]


def water(**parts):
    """A Pico with a pump on its driver and a soil sensor, from the parts that the guide hands an agent."""
    things = {**{name: electronics.known(part) for name, part in (("pico", "pico"), ("driver", "driver"), ("pump", "pump"), ("soil", "soil"), ("cable", "driver_cable"), ("charger", "charger"))}, **parts}
    made = table(things, ["cable.red pico.VSYS red", "cable.black pico.GND black", "cable.white pico.GP15 white", "soil.VCC pico.3V3 red", "soil.GND pico.GND black", "soil.AOUT pico.GP26 blue", "pump.red driver.OUT+ red", "pump.black driver.OUT- black"])
    for unseen in ("cable", "charger"):
        del made["devices"][unseen]["piece"]
    made["joins"][2]["signal"], made["joins"][5]["signal"] = "pump", "soil"
    plug = lambda *pairs: {"kind": "plug", "pairs": [[a.split("."), b.split(".")] for a, b in pairs]}  # noqa: E731
    made["joins"] = [plug(("cable.red plug", "driver.VIN"), ("cable.black plug", "driver.GND"), ("cable.white plug", "driver.SIG")), *made["joins"], plug(("charger.USB", "pico.USB"), ("charger.GND", "pico.USB GND"))]
    return circuit.clean(json.loads(json.dumps({**made, "programs": {"pico": "water"}})))


@pytest.mark.parametrize("name", ["plant", "pico"])
def test_the_water_runs_the_way_the_tube_lies(name):
    root = {"plant": PLANT, "pico": PICO}[name]
    found = built(root, "thirsty_plant")
    step = next(s for s in instructions.assembly_plan(found["glb_bytes"], "Plant", str.capitalize, hardware=[], wired=wiring_steps.of(DESIGNS[name]())) if "watch" in s)
    flow = step["watch"]["flow"]
    way = [tuple(map(float, p.split())) for p in flow["d"][1:].split("L")]
    assert all(0 < x < flow["width"] and 0 < y < flow["height"] for x, y in way) and max(math.dist(a, b) for a, b in zip(way, way[1:])) < 40
    # It is the tube that it runs along: gray, and never the background.
    seen = instructions.picture(step, 0, flow["width"], flow["height"])
    assert all(seen[round(y), round(x), 3] == 255 for x, y in way)
    assert way[0][1] > min(y for _, y in way) + 60, "up from the glass, over, and down into the pot"


def test_two_sockets_never_go_onto_one_pin():
    m = Map(water())
    ends = [w.head for ws in m.wires.values() for w in ws if m.places[w.head[0]].kind(w.head[1]) == "post"]
    assert len(set(ends)) == len(ends) and sum(wiring_words.printed(m, e) == "GND" for e in ends) == 2
    grounds = [n for n, ws in m.wires.items() if wiring_words.printed(m, ws[0].head) == "GND"]
    assert len({wiring_words.captions(m, n)[0] for n in grounds}) == 2, "the caption says which GND"


def test_a_pin_the_design_does_not_use_is_still_counted():
    map_ = Map(water())
    said = [wiring_words.captions(map_, n)[0] for n in (2, 5, 7)]
    assert said == ["VSYS, second from the top", "3V3, between EN and VREF", "GP26, between GP27 and RUN"]


def test_a_cable_between_two_parts_is_no_charger():
    made = water()
    steps = wiring_steps.of(made)
    assert list(steps.map.cords) == [10] and "into the motor driver" in wiring_words.title(steps.map, 1)


def test_what_nobody_sees_is_bought_too():
    assert [(name.split(",")[0], many) for name, many in wiring_steps.of(water()).unseen()] == [("Cable for the motor driver", 1), ("USB charger", 1), ("Micro USB cable that also carries data", 1), ("Jumper wire", 3)]


def test_sockets_in_one_block_take_a_jumper_wire_each():
    map_ = Map(water())
    assert wiring_words.title(map_, 7) == "Blue wire of the soil sensor: onto the pin marked GP26."
    assert "Push its pin into the blue wire’s hole" in wiring_words.sentence(map_, 7) and wiring_words.captions(map_, 7)[1] == "A jumper wire into the blue wire’s hole"
    block, single = (wiring_picture.picture(map_, n, 716, 700).pixels(1) for n in (7, 4))
    assert block.shape == single.shape and not np.array_equal(block, single)
    assert "jumper" not in wiring_words.sentence(map_, 2)


def test_the_loose_wire_is_the_sensors_and_never_the_pumps():
    told = circuit.told(water())
    assert [join["n"] for join in told["joins"] if join.get("drives")] == [4]
    assert board_story.loose_wire(told)["color"] == "blue"


def test_a_sensor_that_feels_water_is_dipped_whatever_the_shop_calls_it():
    odd = component("DFRobot SEN0193", {"VCC": need(3.3), "GND": ground(), "AOUT": out(3.0, analog=True)}, SAID, feels=("water", 2.6, 1.2))
    steps = wiring_steps.of(water(soil=odd))
    n = next(n for n, it in steps.tests.items() if it["test"] == "feel")
    assert "dip the tip in water" in wiring_words.check(steps.map, n, "feel", "pico")["states"]["first"][0]


def test_twelve_servos_never_cross():
    ways = [w.way() for ws in laid("robot").wires.values() for w in ws if w.flat]
    assert len(ways) == 12
    for t in np.linspace(0.02, 0.98, 30):
        xs = [way[int(t * (len(way) - 1))][0] for way in ways]
        assert xs == sorted(xs)


def test_a_wire_is_drawn_when_it_is_there_and_not_before():
    m = laid("busy")
    scene = Scene(m, 5, False)
    assert [w.n for w in scene.done] == [1, 2, 3, 4] and [w.n for w in scene.now] == [5]
    x0, y0, x1, y1 = m.bounds()
    view = View(4, (x0, y0), (0, 0))
    way = m.wires[9][0].way()
    x, y = view.at(*way[len(way) // 2])

    def there(step):
        c = Canvas((x1 - x0) * 4, (y1 - y0) * 4)
        Scene(m, step, False).draw(c, view)
        return c.pixels(1)[int(y), int(x)].tolist()

    assert there(9) != there(8)


@pytest.mark.parametrize("name", DESIGNS)
@pytest.mark.parametrize("size", [(300, 260), (1500, 500)])
def test_a_picture_fits_every_room(name, size):
    m = laid(name)
    for step in (1, len(m.record["joins"])):
        pixels = picture(m, step, *size, dark=size[0] < 700).pixels(1)
        assert pixels.shape == (size[1], size[0], 4) and pixels[..., 3].any() and not pixels[0, 0, 3]


def test_the_names_on_a_screw_board_never_lie_on_each_other(monkeypatch):
    """Twenty names stand close together there, and the one that counts is always one of them."""
    from nurb.electronics import known

    record = {"devices": {"screws": dict(known("screws").record), "switch": dict(known("door").record)}, "joins": [], "programs": {}}
    real = Canvas.text
    for pin in ("GP0 screw", "GND screw", "GP14 screw", "GP9 screw", "VSYS screw", "GP16 screw", "GP22 screw"):
        said = []
        monkeypatch.setattr(Canvas, "text", lambda c, x, y, text, high, *more, **how: (said.append((x, y, text)) if high == 15 else None, real(c, x, y, text, high, *more, **how))[1])
        map_ = Map(circuit.clean(json.loads(json.dumps({**record, "joins": [{"kind": "wire", "pairs": [[["switch", "A"], ["screws", pin]]], "color": "white"}]}))))
        for size in ((700, 520), (716, 620), (420, 760)):
            said.clear()
            picture(map_, 1, *size)
            assert wiring_words.printed(map_, ("screws", pin)) in [text for *_, text in said] and len(said) > 1, (pin, said)
            for (x, y, a), (u, v, b) in itertools.combinations(said, 2):
                assert abs(x - u) >= (wide(a, 15) + wide(b, 15)) / 2 + 6 or abs(y - v) >= 20, (pin, size, a, b)


def test_a_canvas_turns_and_fades():
    c = Canvas(20, 20)
    with c.faded(0.5):
        c.fill(box(0, 0, 20, 20), "#000000")
        c.fill(box(0, 0, 20, 20), "#ff0000")
    r, g, b, a = c.pixels(1)[10, 10]
    assert (r, g, b) == (255, 0, 0) and 125 < a < 130


# ---------------------------------------------------------------- words


@pytest.mark.parametrize("anchor", ["left", "middle", "right"])
def test_words_on_a_thing_that_lies_upside_down_are_the_right_way_up(anchor):
    """They turn round where they stand, so they stay on the thing they name."""
    def drawn(turn, inner=0):
        c = Canvas(200, 200)
        with c.moved(*spin(turn), 100, 100):
            c.text(12, 9, "Pump", 30, "#000000", anchor=anchor, turn=inner)
        return c.pixels(1)[..., 3].astype(int)

    plain, over = drawn(0), drawn(180)
    rows, columns = (np.flatnonzero(over.any(axis=i)) for i in (1, 0))
    mine, own = (np.flatnonzero(plain.any(axis=i)) for i in (1, 0))
    cut = lambda pixels, r, c: pixels[r[0]:r[0] + len(mine) - 1, c[0]:c[0] + len(own) - 1]  # noqa: E731
    there = cut(plain, mine, own)
    assert min(np.abs(cut(np.roll(over, (dy, dx), (0, 1)), rows, columns) - there).mean() for dy in (-1, 0, 1) for dx in (-1, 0, 1)) < 25  # the same letters, and not on their head
    assert abs((rows[0] + rows[-1]) / 2 + (mine[0] + mine[-1]) / 2 - 200) < 14 and abs((columns[0] + columns[-1]) / 2 + (own[0] + own[-1]) / 2 - 200) < 4


def test_the_words_are_the_ones_printed_on_the_parts():
    m = laid("plant")
    assert [wiring_words.title(m, n) for n in range(1, 7)] == [
        "Lay the CLUE on the five posts.", "Black wire of the soil sensor: under the screw marked GND.", "Red wire of the soil sensor: under the screw marked 3V.", "Yellow wire of the soil sensor: under the screw marked 1.",
        "Red pump wire: into 3V MOTOR.", "Black pump wire: into 3V MOTOR."]
    assert wiring_words.sentence(m, 1) == "Put in the five screws that came with the Bonsai Buckaroo. Not tight yet: three of them get a wire."
    assert wiring_words.sentence(m, 5) == "Press the tab, push the bare end in, let go. Either hole works, the pump runs both ways round."
    assert wiring_words.captions(m, 4) == ("Under screw 1, second from the left", "Yellow comes from AOUT")
    assert wiring_words.captions(m, 5) == ("3V MOTOR, on the green board", "Red, where the pump’s cable splits")
    assert "MOTOR+" not in json.dumps(wiring_words.rows(m))
    r = laid("robot")
    assert wiring_words.title(r, 11) == "Push the back right knee’s plug onto the pins marked 10." and wiring_words.sentence(r, 11) == "Orange next to the number, brown at the edge of the board."
    assert wiring_words.captions(r, 11) == ("On 10, third in its group, brown at the edge", "The cable with “back right knee” on it")
    assert [g["title"] for g in wiring_words.rows(r)] == ["Front left", "Front right", "Back left", "Back right", "5 V supply"]


def terminals():
    """A supply to a board whose terminal has minus above plus: the wrong hole is a wrong connection."""
    def ends(kind, side, names):
        return {"size": [40, 30], "color": "red", "pieces": [{"piece": "terminal", "at": [-1, 10] if side == "left" else [14, 22], "size": [9, 10] if side == "left" else [10, 9], "wires_from": side, "kind": kind, "names": names}]}

    pins = {"-": ground(), "+": need(12)}
    power = component("12 V supply", {"+": supply(12), "-": ground()}, SAID, face={"size": [34, 22], "color": "black", "thick": 14, "pieces": [{"piece": "terminal", "at": [31, 4], "size": [6, 14], "wires_from": "right", "names": ["+", "-"]}]})
    return table({"power": power, "strip": component("LED driver", pins, SAID, face=ends("spring", "left", ["-", "+"])), "fan": component("Fan driver", pins, SAID, face=ends("screw", "bottom", ["-", "+"]))},
                 ["power.+ strip.+ red", "power.- strip.- black", "power.+ fan.+ red"])


def test_a_pin_says_what_is_printed_on_it_and_how_it_is_held():
    relay = component("Relay board", {"A": pad(at=(3, 4), label="NO", end="screw", count=2), "GND": ground(label="G", end="pin")}, SAID)
    pins = table({"relay": relay}, [])["devices"]["relay"]["pins"]
    assert (pins["A"]["label"], pins["A"]["end"], pins["A"]["count"]) == ("NO", "screw", 2)
    assert (pins["GND"]["label"], pins["GND"]["end"]) == ("G", "pin")


def test_the_words_say_which_hole_when_it_matters():
    m = Map(terminals())
    assert wiring_words.title(m, 1) == "Red wire: from + on the 12 V supply, into the lower hole, marked +."
    assert wiring_words.title(m, 2) == "Black wire: from − on the 12 V supply, into the upper hole, marked −."
    assert wiring_words.captions(m, 1) == ("The lower hole, marked +", "The upper hole, marked +, on the 12 V supply")
    assert wiring_words.title(m, 3).endswith("into the right hole, marked +.") and "The same at both ends." in wiring_words.sentence(m, 3)
    assert "hole" not in wiring_words.title(laid("plant"), 5)  # a pump runs both ways round


def test_the_hole_that_stays_empty_is_dark_and_the_other_has_its_wire():
    """In the close-up of each end, right at both holes of the terminal."""
    m = Map(terminals())
    scene = Scene(m, 1, False)
    place = m.places["strip"]
    view = View(12, (*place.pin("+"), 3), (150, 150), *wiring_picture._seen(place, "+"))
    c = Canvas(300, 300)
    scene.draw(c, view, "#ffffff")
    pixels = c.pixels(1)
    item = next(i for i in place.face.items if i.mouths)

    def at(pin):
        x, y = view.at(*place.pin(pin), place.base + (item.low + item.high) / 2)
        return pixels[int(y), int(x)][:3].astype(int)

    assert at("-").max() < 40  # empty
    red, green, blue = at("+")
    assert red > 150 and green < 120  # the red wire


def screwed():
    """One wire for every screw of the board a Pico sits on, on both of its sides."""
    from nurb import known_parts

    board = known_parts.known("screws")
    pins = [p for p in board.record["pins"] if p.endswith(" screw")]
    return table({"screws": board, "far": component("Box of wires", {f"w{n}": io(3.3) for n in range(len(pins))}, SAID)}, [f"far.w{n} screws.{p.replace(' ', '-')} red" for n, p in enumerate(pins)], " ")


def covered(map_, wire, head):
    """How much of the place where this wire ends its own color covers in the close-up, from 0 to 1."""
    called, pin = wire.head if head else wire.tail
    place = map_.places[called]
    kind, (ox, oy), (high, turn) = place.kind(pin), place.leaves(pin), wiring_picture._seen(place, pin)
    view = View(100 / wiring_picture.ACROSS[kind], (*wiring_picture._spot(map_, wire, head), place.height(pin) if high < 90 else 0), (100, 100), high, turn - place.turn)
    seen = []
    for now in ([wire], []):
        scene, c = Scene(map_, wire.n, False), Canvas(200, 200)
        scene.now = now
        scene.draw(c, view, "#ffffff")
        seen.append(c.pixels(1)[..., :3].astype(int))
    far = -1.2 if view.flat and kind in ("clamp", "terminal") else 1.5 if kind == "socket" else 0  # a hole seen from above lies in the edge, and a plug hides its socket
    x, y = place.pin(pin)
    if kind == "screw":  # the copper lies round it, beside its head
        (x, y), far = place.tip(pin), -3.6
    x, y = (int(v) for v in view.at(x + ox * far, y + oy * far, place.height(pin)))
    r = max(2, int(0.6 * view.scale))
    return float((np.abs(seen[0] - seen[1]).max(axis=2) > 25)[y - r:y + r + 1, x - r:x + r + 1].mean())


@pytest.mark.parametrize("name", ["screws", "terminals", "plant", "pico", "robot", "busy", "hallway_light", "noon_feeder", "freezer_alarm"])
def test_a_wire_that_was_just_put_in_is_seen_where_it_ends(name):
    folder = {"hallway_light": "wide", "noon_feeder": "bowl", "freezer_alarm": "magnet"}.get(name)
    map_ = laid(name) if name in DESIGNS else Map({"screws": screwed, "terminals": terminals}[name]() if folder is None else small_cables(name, folder)[1])
    for wire in itertools.chain(*map_.wires.values()):
        for head in (True, False):
            called, pin = wire.head if head else wire.tail
            if head or map_.places[called].kind(pin) in ("clamp", "terminal", "screw", "post", "hole"):
                assert covered(map_, wire, head) > 0.5, (wire.n, called, pin)


def test_a_block_whose_holes_are_seen_stands_in_front_of_the_pins_behind_it():
    """The screws of the screw board, on both of its sides, right where the close-up shows them."""
    map_ = Map(screwed())
    place = map_.places["screws"]
    for pin in ("GP2 screw", "GP20 screw"):
        block = next(i for i in place.face.items if i.mouths and pin in i.pins)
        view = View(9, (*place.pin(pin), 3), (150, 150), *wiring_picture._seen(place, pin))
        c = Canvas(300, 300)
        scene = Scene(map_, 0, False)
        scene.draw(c, view, "#ffffff")
        (x, y), (ox, oy) = place.pin(pin), place.leaves(pin)
        xs = [q[0] for q in block.points]
        wide_ = max(xs) - min(xs)
        a, b = view.at(x - ox * wide_ * 0.62, y - oy * wide_ * 0.62 + 1.2, place.base + block.high)
        red, green, blue = c.pixels(1)[int(b), int(a)][:3].astype(int)
        assert max(red, green, blue) > 120, (pin, red, green, blue)  # a screw in its green block, and never the black strip


def test_the_loose_end_is_circled_where_it_goes_in_and_never_at_its_part():
    map_ = Map(plugged())
    for n in (2, 3, 4):
        wire = map_.wires[n][0]
        there, here = wiring_picture.circled(map_, wire)
        assert wiring_words.captions(map_, n)[1].startswith("The loose end") and here == there == map_.places["brain"].pin(wire.head[1])
    # A wire that is fixed at both ends has two places.
    map_ = Map(terminals())
    there, here = wiring_picture.circled(map_, map_.wires[1][0])
    assert math.dist(there, here) > 10


def test_a_plug_lies_apart_until_its_step_comes():
    made = plugged()
    made["joins"] = [*made["joins"][1:], made["joins"][0]]  # the single wires first, and then the plug
    map_ = Map(made)
    assert map_.docked == {4: ("cable", "sensor")}
    gap = lambda m: math.dist(m.places["cable"].pin("red plug"), m.places["sensor"].pin("red"))  # noqa: E731
    for n in (1, 2, 3):
        seen = wiring_picture.unplugged(map_, n)
        assert gap(seen) > 7 and gap(map_) < 1.5
        wire, own = seen.wires[n][0], map_.wires[n][0]
        assert math.dist(wire.points[0], seen.places["cable"].tip(wire.tail[1])) < 0.1 and wire.points[-1] == own.points[-1]  # the wire goes along
    assert wiring_picture.unplugged(map_, 4) is map_


def test_every_servo_plug_has_the_right_names_beside_its_rows():
    m = laid("robot")
    driver = m.places["driver"]
    for wires in m.wires.values():
        if wires[0].flat:
            assert wires[0].colors == ["orange", "red", "brown"]
            # Never the V+ of the pins at the side, which is as high as the row of the signals.
            assert wiring_picture.row_names(driver, [head[1] for _, head in wires[0].pins]) == ["PWM", "V+", "GND"]
    bare = part_face.of({"name": "Plain driver", "pins": {}, "face": part_face.clean({"size": [30, 20], "pieces": [
        {"piece": "pins", "names": ["0"], "from": [10, 12], "to": [10, 12], "header": True}, {"piece": "pins", "names": [""], "pins": ["0+"], "from": [10, 14.5], "to": [10, 14.5], "header": True},
        {"piece": "word", "at": [20, 12.6], "says": "V+"}]})})
    place = types.SimpleNamespace(face=bare, device={"pins": {"0": {}, "0+": {}}}, beside=lambda p: ["0"])
    assert wiring_picture.row_names(place, ["0", "0+"]) is None  # then the colors have their names


def test_mine_is_blue():
    said = copy.deepcopy(DESIGNS["plant"]())
    said["joins"][3]["color"] = "blue"
    m = Map(said)
    assert wiring_words.title(m, 4) == "Blue wire of the soil sensor: under the screw marked 1." and wiring_words.captions(m, 4)[1] == "Blue comes from AOUT"
    assert wiring_words.rows(m)[0]["rows"][2]["colors"] == [part_face.WIRES["blue"][0]]
    assert m.wires[4][0].points == laid("plant").wires[4][0].points
    assert (picture(m, 4, 700, 640).pixels(1) != picture(laid("plant"), 4, 700, 640).pixels(1)).any()


# ---------------------------------------------------------------- the steps


def plan(wired):
    found = built(PLANT, "thirsty_plant")
    return instructions.assembly_plan(found["glb_bytes"], "Thirsty plant", lambda n: n.replace("_", " ").capitalize(), hardware=found["stats"].get("hardware") or [], wired=wired)


def test_the_tool_is_the_one_that_fits_the_screw_in_the_picture():
    flat, socket = "M3 × 10 mm flat-head screw", "M2 × 6 mm socket-head screw"
    assert step_tools.of([flat]) == ["2 mm hex key"] and step_tools.of([socket]) == ["1.5 mm hex key"]
    assert step_tools.said(step_tools.of([socket, flat, socket])) == "1.5 mm hex key, 2 mm hex key"
    assert step_tools.of(["3 x 10 mm countersunk self-tapping screw"], printed={"3 x 10 mm countersunk self-tapping screw"}) == ["Small Phillips screwdriver"]


def test_a_board_that_needs_no_wire_gets_its_code_too():
    """A CLUE out of a drawer has all it needs on it. Nothing but this step puts the code on it."""
    from nurb.electronics import known

    alone = circuit.clean(json.loads(json.dumps({
        "devices": {"clue": {**known("clue").record, "piece": "0"}, "charger": known("charger").record}, "programs": {"clue": "laundry"},
        "joins": [{"kind": "plug", "pairs": [[["charger", "USB"], ["clue", "USB"]], [["charger", "GND"], ["clue", "USB GND"]]]}],
    })))
    code, off = wiring_steps.of(alone).before({})
    assert (code["text"], off["text"]) == ("Put the code on the board.", "Unplug USB.") and code["code"] and "wires" not in code["more"]
    assert [step["text"] for step in wiring_steps.of({**alone, "programs": {}}).before({})] == []


def test_the_table_comes_before_the_case_and_water_before_the_plug():
    steps = [s for s in plan(wiring_steps.of(DESIGNS["plant"]())) if s["heading"].isdigit()]
    assert [s["text"] for s in steps] == [
        "Lay the CLUE on the five posts.", "Push both cables through the back.",
        # The pump has a black and a red one too.
        "Black wire of the soil sensor: under the screw marked GND.", "Red wire of the soil sensor: under the screw marked 3V.", "Yellow wire of the soil sensor: under the screw marked 1.",
        "Good to know before you plug it in.", "Plug in USB and let the sensor feel.", "Unplug USB.",  # never a wire on a board with power
        "Red pump wire: into 3V MOTOR.", "Black pump wire: into 3V MOTOR.",
        "Put the code on the board.", "Try the pump in a cup of water.", "Unplug USB.",
        "Take the face, its open side towards you.", "Put the boards into the face.",
        "Push the USB cable through the back and plug it into the CLUE.",  # its port is inside, where nobody gets to it later
        "Close it with the back.",  # it snaps in
        "Stand your pot on your saucer, and the box and a drinking glass next to it.",
        "Hang the pot clip on the rim of your pot.", "Push the soil sensor through the pot clip into the soil.",
        "Push the soft tube onto the pump, then put the pump into the drinking glass.", "Put the jar lid on the drinking glass.", "Push the other end of the soft tube into the pot clip.",
        "Fill the drinking glass with water.", "Watch the first drink.", "Plug in the other end of the USB cable.",  # a pump never runs dry
    ]
    assert [s["wire"] for s in steps if "wire" in s] == [1, 2, 3, 4, 5, 6, 7]
    assert "No wire may sit under the rim." in steps[16]["more"]
    assert steps[4]["more"].endswith("Now tighten the other two too.") and steps[9]["more"].startswith("Press the tab of the empty hole")
    assert "use" not in steps[16] and steps[2]["use"] == "Small Phillips screwdriver"
    assert steps[-1]["more"] == "Lead the cable the way it lies in the picture. Any USB charger will do." and steps[-2]["more"].startswith("Wipe up any drops first.")
    assert steps[-3]["more"] == "Lift the jar lid for that. Pour in at most 190 ml. If all of it ever ran out, the saucer would still catch it. Is yours smaller than the one in the picture? Then pour in less. That is enough for about three drinks, so look at the glass now and then. The pump must always be under water."
    # Everything that has to be got is still used by one step, and the CLUE goes in only once.
    assert sum("Adafruit CLUE (4500)" in s["uses"] for s in steps) == 1


def front():
    found = built(HERE / "wired" / "front", "planter")
    made = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))
    return instructions.assembly_plan(found["glb_bytes"], "Planter", lambda n: n.replace("_", " ").capitalize(), hardware=found["stats"].get("hardware") or [], wired=wiring_steps.of(made))


def test_a_box_whose_wires_come_out_at_the_front_is_closed_from_behind():
    """What the wires run through isn't always what shuts the box, and nothing goes on a saucer because it touches it."""
    steps = [s for s in front() if s["heading"].isdigit()]
    assert [s["text"] for s in steps if "wire" not in s] == [
        "Get to know the pins: the socket goes on like this.", "Take the face, its open side towards you.", "Put the Brain into the face.", "Close it with the back.", "Put the front on the face, over the opening.",
        "Stand your pot on your saucer, and the box and a drinking glass next to it.", "Hang the clip on the rim of your pot.", "Push the soil sensor through the clip into the soil.",
        "Push the tube onto the pump, then put the pump into the drinking glass.", "Put the jar lid on the drinking glass.",
        "Lay the pump driver on the jar lid.", "Put the hat on the jar lid, over the pump driver.", "Push the other end of the tube into the clip.", "Good to know before you plug it in.", "Fill the drinking glass with water.",
    ]
    # Both pieces only have gaps for the cables, so nobody pushes one through a hole that isn't there.
    said = " ".join(s["text"] + " " + (s.get("more") or "") for s in steps)
    assert "Push both cables" not in said and "with a meter of tube" not in said and "Your" not in said
    assert "First put both cables out through the opening in the face" in said and "gaps at its edges" in said
    uses = [name for s in steps for name in s["uses"]]
    assert "Submersible pump with a meter of tube" in uses  # the list keeps the name the shop has
    assert {"Sensor cable, three wires, 200 mm", "Soil sensor, with a plug"} <= {*next(s for s in steps if "into the soil." in s["text"])["uses"]}


def test_what_comes_with_another_thing_is_on_no_list_to_buy():
    from nurb import making as making_words

    found = built(HERE / "wired" / "front", "planter")
    tube = "Tube, 5 mm inside, cut from the meter that comes with the pump"
    making = found["stats"]["making"]
    assert tube not in [row["name"] for row in making["rows"]] and making["along"] == [tube]
    assert making_words.ALONG.search("Drawer slide, comes with screws") is None
    steps = instructions.assembly_plan(found["glb_bytes"], "Planter", lambda n: n, hardware=[], wired=wiring_steps.of(circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))))
    ready = " ".join(group["text"] for group in steps[0]["groups"])
    assert "pump with a meter of tube" in ready and "cut from" not in ready
    assert any("the tube onto the pump" in step["text"] for step in steps)


def test_a_box_on_a_clip_goes_onto_the_desk_and_never_beside_it():
    found = built(HERE / "wired" / "clipped", "nudger")
    steps = [s["text"] for s in instructions.assembly_plan(found["glb_bytes"], "Nudger", str.capitalize, hardware=[], wired=wiring_steps.of(record(HERE / "wired" / "clipped", "nudger")))]
    at = steps.index("Close it with the lid.")
    assert steps[at + 1:at + 4] == ["Fasten the clip to the box.", "Clip the box onto the edge of your desk.", "Plug the USB charger into the small board."], steps
    assert not any("water" in s or "Good to know" in s for s in steps), "nothing here has to do with water"


def test_a_printed_piece_that_only_comes_in_from_the_open_side_is_in_before_the_box_closes():
    found = built(HERE / "wired" / "covered", "lamp")
    steps = [s["text"] for s in instructions.assembly_plan(found["glb_bytes"], "Lamp", str.capitalize, hardware=[], wired=wiring_steps.of(record(HERE / "wired" / "covered", "lamp")))]
    # The screws go in with what they hold, and the box is taped onto the table it stands on, not hung on the jar it touches.
    order = [steps.index(text) for text in ("Put the window into the tub.", "Put the button board into the tub. Fasten it with 2 screws.", "Put the small board into the tub.", "Close it with the lid.", "Stick the box on your table with double-sided tape.")]
    assert order == sorted(order), steps


def backed(**sizes):
    """The steps of a box whose board hangs under its lid."""
    found = once.build(HERE / "wired" / "backed", "counter", sizes)
    assert found["error"] is None, found["error"]
    made = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))
    return [s for s in instructions.assembly_plan(found["glb_bytes"], "Counter", str.capitalize, hardware=[], wired=wiring_steps.of(made)) if s["heading"].isdigit()]


def test_each_screw_goes_in_while_somebody_can_still_reach_it():
    steps = backed()
    said = [s["text"] for s in steps]
    at = said.index("Take the bar.")
    assert said[at:at + 7] == [
        "Take the bar.", "Put the button board on the bar. Fasten it with 2 screws.",
        "Take the lid, its inner side towards you.", "Put the small board on the lid. Fasten it with 2 screws.",
        "Take the tub, its open side towards you.", "Put the bar into the tub. Fasten it with 2 screws.",
        "Close it with the lid.",
    ], said
    assert steps[at + 4]["more"] == "The wires go over to the lid, so keep the two close together."
    assert not any("no straight way" in (s.get("more") or "") for s in steps)
    # Each half alone on its page, and the lid brings its board along.
    seen = lambda s: {id(mesh) for _, mesh in s["pictures"][0][0].meshes}  # noqa: E731
    assert len(steps[at + 4]["pictures"][0][0].meshes) == 1 and len(seen(steps[at + 6])) > 6


def test_wires_go_over_to_a_lid_only_when_something_with_wires_is_in_it():
    found = built(HERE / "wired" / "keyed", "timer")
    steps = instructions.assembly_plan(found["glb_bytes"], "Timer", str.capitalize, hardware=[], wired=wiring_steps.of(record(HERE / "wired" / "keyed", "timer")))
    said = {s["text"]: s.get("more") or "" for s in steps}
    assert "Put the key on the lid." in said and "Take the tub, its open side towards you." in said, said
    assert not any("wires go over" in more for more in said.values()), said


def test_a_screw_that_nobody_can_reach_is_said():
    said = {s["text"]: s.get("more") or "" for s in backed(shelf=True)}
    warned = [text for text, more in said.items() if "nurb sees no straight way for a screwdriver to these screws. Ask for a change in the chat before you print." in more]
    assert len(warned) == 1 and "small board" in warned[0], said


def test_the_agent_hears_of_it_with_what_is_in_the_way():
    from nurb import reach

    def shut(**sizes):
        found = once.build(HERE / "wired" / "backed", "counter", sizes)
        return reach.shut(found["glb_bytes"], [], circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"]))))[0]

    [said] = shut(shelf=True)
    assert said["rule"] == "screw_shut" and said["plain"].startswith("No screwdriver gets to") and "small board" in said["plain"] and "in the way" in said["plain"], said
    assert shut() == []


@pytest.mark.parametrize("folder, name", [(PLANT, "thirsty_plant"), (PICO, "thirsty_plant"), (HERE / "wired" / "front", "planter"), (HERE / "wired" / "covered", "lamp"), (HERE / "wired" / "clipped", "nudger")])
def test_a_screwdriver_reaches_every_screw_of_these(folder, name):
    found = built(folder, name)
    plan = instructions.assembly_plan(found["glb_bytes"], name, str.capitalize, hardware=found["stats"].get("hardware") or [], wired=wiring_steps.of(record(folder, name)))
    assert not [s["text"] for s in plan if "no straight way" in (s.get("more") or "")]


def test_the_last_step_is_the_one_where_somebody_sees_it_work():
    made = record(HERE / "wired" / "backed", "counter")
    words = lambda made: wiring_steps.of(made).after()[-1]  # noqa: E731
    without = {**made, "programs": {}}
    assert words(without)["text"] == "Try it." and "try" not in words(without) and "ask in the chat" in words(without)["more"]
    runs = {**made, "programs": {"brain": "count"}}
    assert words(runs)["try"] == [] and "What" not in words(runs)["on_paper"]
    tries = ["Press the button.", "It beeps once.", "pressed"]
    told = words({**runs, "words": {"brain": {"says": {"pressed": "Somebody pressed it."}, "tries": tries}}})
    assert told["try"] == tries and told["on_paper"] == "“Press the button. It beeps once.”"
    assert words({**runs, "own": True, "words": {"brain": {"tries": tries[:2]}}})["on_paper"] == "Press the button. It beeps once."
    # A plant that drinks keeps its own, and only that.
    plant = [step["text"] for step in wiring_steps.of(record(PICO, "thirsty_plant")).after()]
    assert "Watch the first drink." in plant and "Try it." not in plant


def test_a_second_box_gets_all_that_lies_in_it_before_its_lid():
    """A switch on tape that never meets the lid, and connectors beside it: there were no steps at all, and Assemble stayed empty."""
    folder = HERE / "wired" / "street"
    found = built(folder, "street_light")
    plan = instructions.assembly_plan(found["glb_bytes"], "street_light", lambda name: name.replace("_", " "), hardware=found["stats"].get("hardware") or [], wired=wiring_steps.of(record(folder, "street_light")))
    said = [step["text"] for step in plan]
    at = lambda start: next(n for n, text in enumerate(said) if text.startswith(start))  # noqa: E731
    order = [at("Take the street case"), at("Put the door switch into the street case. Fasten it with"), at("Put the connector 1 into the street case."), at("Put the connector 2 into the street case."), at("Close it with the street lid."), at("Put the street case into your mailbox. Fasten it with")]
    assert order == sorted(order) and "tape" in said[order[1]] and "tape" in said[order[-1]], said


def test_no_screwdriver_is_looked_for_where_tape_holds():
    """A strip called "Thick double-sided tape, 60 mm piece" was taken for a screw nobody can reach."""
    assert all(instructions.TAPE.search(name) for name in ("Double-sided tape", "Thick double-sided tape, 60 mm piece", "Velcro (20 mm)"))
    assert not any(instructions.TAPE.search(name) for name in ("Tape measure", "M3 × 8 mm screw"))


def test_a_screwdriver_needs_a_way_as_wide_as_itself():
    import trimesh

    item = {"mouth": np.array([0, 0, 10.0]), "way": np.array([0, 0, -1.0])}
    wall = lambda hole: [("wall", trimesh.creation.annulus(r_min=hole, r_max=30, height=3, transform=trimesh.transformations.translation_matrix([0, 0, 40])))]  # noqa: E731
    assert instructions._shut_off(item, wall(0.5)) and not instructions._shut_off(item, wall(2.5))
    under = [("floor", trimesh.creation.box([50, 50, 5]))]
    assert not instructions._shut_off(item, under), "what lies behind the screw is in nobody's way"


@pytest.mark.parametrize("name", ["plant", "pico"])
def test_what_somebody_has_to_know_first_draws_in_every_room(name):
    table = wiring_steps.of(DESIGNS[name]())
    for size in ((300, 240), (900, 420), (420, 900)):
        for dark in (False, True):
            for step in filter(None, (table._know({}), (table._first_pin() or (0, None))[1])):
                seen = step["pictures"][0][0].pixels(*size, dark, 1.0)
                assert seen.shape[:2] == size[::-1] and np.ptp(seen[..., :3]) > 100
    assert (table._first_pin() is None) == (name == "plant"), "a CLUE has screws and no pins"


def test_what_lies_in_the_box_is_in_it_before_it_closes():
    found = built(HERE / "wired" / "boxed", "waterer")
    made = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))
    steps = instructions.assembly_plan(found["glb_bytes"], "Waterer", lambda n: n.capitalize(), hardware=[], wired=wiring_steps.of(made))
    said = [s["text"] for s in steps]
    at = {words: next(n for n, text in enumerate(said) if words in text) for words in ("small board into", "pump driver into", "Close it")}
    assert at["small board into"] < at["pump driver into"] < at["Close it"], said
    assert not any(text.startswith("Add the") for text in said), said
    assert "USB charger" in [row["name"] for row in steps[0]["needs"]["things"]] and "Not in the picture: 1 USB charger and 3 jumper wires" in str(steps[0]["groups"]).replace("Jumper", "jumper"), steps[0]["groups"]


def test_the_usb_plug_is_drawn_where_it_goes_into_the_closed_box():
    found = built(HERE / "wired" / "front", "planter")
    table_ = wiring_steps.of(circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"]))))
    plug = instructions.assembly_plan(found["glb_bytes"], "Planter", str, hardware=[], wired=table_)[-2]
    assert plug["text"] == "Plug the USB charger into the Brain." and table_.power["inside"] is None
    (scene, view, _), = plug["pictures"]
    x, y, z = next(mesh for name, mesh in scene.meshes if name.startswith("color-B8C0C8")).bounds.mean(axis=0)
    assert x > 30 and abs(y - 12) < 3 and abs(z - 35) < 4  # in front of the opening in its side
    assert view[0] > 0  # and seen from there


def test_the_boards_have_their_faces_in_the_3d_pictures_and_nowhere_else():
    steps = plan(wiring_steps.of(DESIGNS["plant"]()))
    buy = next(s for s in steps if s["heading"] == "Buy")
    sheets = {label: [name for name, _ in shot.meshes if name == "picture"] for shot, _, label in buy["pictures"]}
    assert [label for label, found in sheets.items() if found] == ["1x Capacitive soil sensor"]
    # The CLUE and its pump board have nurb's true shape, which brings its face along, and here eyes.
    clue = next(shot for shot, _, label in buy["pictures"] if "CLUE" in label)
    assert {"color-c9a45c-paint", "color-ff8fa3-paint"} <= {name.split("@")[0] for name, _ in clue.meshes}
    shot, view, _ = next(it for it in buy["pictures"] if "soil sensor" in it[2])
    bare = instructions._scene([m for m in shot.meshes if m[0] != "picture"])
    painted, plain = raster.frame(shot, view, 400, 300), raster.frame(bare, view, 400, 300)
    assert (np.abs(painted.astype(int) - plain).max(axis=2) > 40).sum() > 200
    behind = tuple(-v for v in view)
    assert np.array_equal(raster.frame(shot, behind, 400, 300), raster.frame(bare, behind, 400, 300))  # not on its back
    leaves, _ = instructions._leaves(built(PLANT, "thirsty_plant")["glb_bytes"])
    assert not any(name == "picture" for leaf in leaves.values() for name, _ in leaf["meshes"])  # nurb never measures with one


def test_the_glass_is_empty_until_somebody_fills_it():
    steps = plan(wiring_steps.of(DESIGNS["plant"]()))
    _, things = instructions._leaves(built(PLANT, "thirsty_plant")["glb_bytes"])
    volume = lambda s: [round(abs(m.volume)) for _, m in s["pictures"][0][0].meshes]  # noqa: E731
    much = next(round(abs(m.volume)) for t in things if t["name"] == "Water" for _, m in t["meshes"])
    assert [s["text"] for s in steps if isinstance(s["pictures"][0][0], raster.Shot) and much in volume(s)] == ["Fill the drinking glass with water.", "Watch the first drink.", "Plug in the other end of the USB cable.", "Compare yours with this picture."]


def test_the_free_end_of_a_tube_stands_up_from_the_pump():
    """Drawn whole, it would be in the clip before anybody has put it there."""
    leaves, _ = instructions._leaves(built(HERE / "wired" / "front", "planter")["glb_bytes"])
    tube, pump = (next(leaf["meshes"] for leaf in leaves.values() if leaf.get("called", "").startswith(name)) for name in ("Tube", "Submersible"))
    free = wiring_case._span(wiring_case._below(tube, 114, wiring_case._span(pump)))
    whole = wiring_case._span(tube)
    assert whole[0][0] < 15 and whole[1][2] > 125  # it goes over to the clip
    assert free[0][0] > 90 and 113 < free[1][2] < 115 and abs(free[0][2] - whole[0][2]) < 1


def test_a_design_that_says_less_still_has_short_names():
    """Without the pot and the glass nobody knows where a piece goes, and then the usual words have to do."""
    found = built(HERE / "wired" / "front", "planter")
    leaves, things = instructions._leaves(found["glb_bytes"])
    wired = wiring_steps.of(circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"]))))
    wired.corners = instructions.CORNERS  # as `assembly_plan` does
    instructions._called(list(leaves.values()), str, "")
    blocks = instructions._on_the_table(instructions._blocks(leaves, [], str), wired.boards)
    steps = wired.order(blocks, lambda rest: [{"ids": list(rest), "ways": {}, "tilt": False}], [])
    assert [s.get("said") for s in steps] == ["Take the face, its open side towards you.", "Put the Brain into the face.", "Close it with the back.", "Put the front on the face, over the opening.", None]


def test_many_of_the_same_get_a_name_first_and_no_case_is_made_up():
    found = built(ROBOT, "robot")
    steps = instructions.assembly_plan(found["glb_bytes"], "Robot", str, hardware=[], wired=wiring_steps.of(DESIGNS["robot"]()))
    texts = [s["text"] for s in steps]
    assert texts[2] == "Give each micro servo a name." and len(steps[2]["pictures"]) == 12 and "front left hip" in steps[2]["more"]
    assert texts[-1] == "Compare your wires with this picture." and texts[-2] == "Try it." and steps[-3]["wire"] == 15


def test_the_screws_from_a_package_are_on_the_list_and_in_their_step():
    first, *steps = plan(wiring_steps.of(DESIGNS["plant"]()))
    name = "Screws that came with the Bonsai Buckaroo"
    assert [row for row in first["needs"]["things"] if row["name"] == name] == [{"name": name, "count": 5}]
    assert [s["text"] for s in steps if name in s["uses"]] == ["Lay the CLUE on the five posts."]
    assert "that came with the Bonsai Buckaroo" in steps[[s["text"] for s in steps].index("Lay the CLUE on the five posts.")]["more"]
    for wrong in ("screws", [("screw",)], [("screw", 0)], [("", 2)]):
        with pytest.raises(ValueError, match="comes_with"):
            component("Board", {"GND": ground()}, SAID, comes_with=wrong)


def test_how_full_is_said_on_the_safe_side_or_not_at_all():
    say = lambda holds, catches: wiring_words.fill(Map(DESIGNS["busy"]()), {"pump": "esp", "holds": ["glass", holds], "catches": ["saucer", catches]})  # noqa: E731
    assert say(187.1, 264.6) == "Pour in at most 190 ml. If all of it ever ran out, the saucer would still catch it. Is yours smaller than the one in the picture? Then pour in less."
    assert say(300, 264.6) == "Pour in at most 260 ml. If all of it ever ran out, the saucer would still catch it. Is yours smaller than the one in the picture? Then pour in less."
    assert say(262, 264) == "Pour in at most 260 ml. If all of it ever ran out, the saucer would still catch it. Is yours smaller than the one in the picture? Then pour in less."  # too close to call it full
    dry = copy.deepcopy(DESIGNS["plant"]())
    del dry["water"]
    assert [step["more"] for step in wiring_steps.of(dry).after()][::2] == ["The pump must always be under water.", "Any USB charger will do."]
    for wrong in ([{"pump": "nobody", "holds": ["glass", 1], "catches": ["saucer", 2]}], [{"pump": "pump", "holds": ["glass", float("nan")], "catches": ["saucer", 2]}], "water"):
        with pytest.raises(ValueError):
            circuit.clean({**DESIGNS["plant"](), "water": wrong})


def test_the_case_closes_across_its_thin_side():
    """Up and back are equally far from the boards in the plant, and the picture once showed them coming from above."""
    steps = {s["text"]: s for s in plan(wiring_steps.of(DESIGNS["plant"]()))}
    for text in ("Take the face, its open side towards you.", "Close it with the back."):
        _, view, label = steps[text]["pictures"][0]
        assert view[1] > 0 and label == "From the other side"
    spot = steps["Put the boards into the face."]["pictures"][0][0]
    assert spot.eye.way[1] > 0.9 and spot.eye.view()[1] > 0.5, "and into the face from its open side"


def test_a_check_says_what_every_state_says():
    steps = {s["check"]["test"]: s["check"] for s in plan(wiring_steps.of(DESIGNS["plant"]())) if "check" in s}
    feel = steps["feel"]
    assert feel["wire"] == 4 and feel["wires"] == [4] and feel["looks"] == ["out", "in", "water"]
    assert feel["states"]["works"][0] == "It feels water. All three wires are right."
    assert feel["states"]["zero"] == ["I feel nothing. The yellow wire is loose, or the sensor has no power.", "Unplug USB, then check screw 1, GND and 3V."]
    assert feel["states"]["plus"] == ["Yellow touches red.", "Unplug USB, then look at screws 1 and 3V."]
    assert steps["nudge"]["wires"] == [5, 6] and steps["nudge"]["run"] == "Run the pump"


def test_the_pictures_of_a_check_differ_only_in_what_changes():
    check = next(s for s in plan(wiring_steps.of(DESIGNS["plant"]())) if s.get("check", {}).get("test") == "feel")
    out, plugged, water = (shot.pixels(700, 480, scale=1).astype(int) for shot, *_ in check["pictures"])
    moved = np.argwhere(np.abs(out - plugged).max(axis=2) > 40)
    assert len(moved) and moved[:, 0].max() < 130  # the plug at the top, and nothing under it
    assert (np.abs(plugged - water).max(axis=2) > 40)[:200].sum() == 0  # the glass, and not the board


def test_without_electronics_the_steps_are_what_they_were():
    was, now = plan(None), plan(None)
    assert [s["text"] for s in was] == [s["text"] for s in now] and not any({"more", "wire", "wires"} & s.keys() for s in was)


def test_the_paper_has_the_wiring_too():
    steps = [s for s in plan(wiring_steps.of(DESIGNS["plant"]())) if s.get("wire") == 4]
    page = np.asarray(next(instructions.drawn(steps, "Thirsty plant")))
    assert (np.abs(page.astype(int) - [0xF6, 0xBE, 0x14]).sum(axis=2) < 30).sum() > 1500  # the yellow wire


# ---------------------------------------------------------------- on the page


@pytest.fixture
def page(tmp_path, monkeypatch):
    """(the parts of the plant by name, a client, its database)"""
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import folder, serve

    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    project, _ = folder.import_folder(conn, PLANT)
    conn.execute("UPDATE projects SET needs_approval = 0")
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    yield {row["name"]: row["id"] for row in db.parts_of(conn, project)}, TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")])), conn
    conn.close()


def test_the_page_gets_the_wires_and_their_pictures(page):
    parts, client, conn = page
    url = f"/api/parts/{parts['thirsty_plant']}/steps"
    said = client.post(url, json={}).json()
    yellow = next(s for s in said["steps"] if s.get("wire") == 4)
    assert yellow["text"] == "Yellow wire of the soil sensor: under the screw marked 1." and yellow["pictures"][0]["fits"] and "Yellow comes from AOUT." in yellow["says"]
    assert [g["title"] for g in said["wires"]] == ["Soil sensor", "Pump"]
    shot = yellow["pictures"][0]["url"]
    for asked, size in (({"w": "598", "h": "400"}, (1196, 800)), ({}, (1432, 1300)), ({"w": "9999999999", "h": "-3"}, (1432, 1300)), ({"w": "1", "h": "99999"}, (480, 4800))):
        got = client.get(shot, params={"theme": "dark", **asked})
        assert Image.open(streams.BytesIO(got.content)).size == size
    # The page draws the wire onto the map without it, along the way the picture has.
    at = {"w": "700", "h": "640"}
    way = client.get(shot.rsplit("/", 1)[0] + "/way", params=at).json()
    assert [line["color"] for line in way["lines"]] == [part_face.WIRES["yellow"][0]]
    whole, bare = (np.asarray(Image.open(streams.BytesIO(client.get(shot, params={**at, **more}).content)).convert("RGB")).astype(int) for more in ({}, {"bare": "1"}))
    points = [tuple(float(v) for v in p.split()) for p in way["lines"][0]["d"][1:].split("L")]
    x, y = points[len(points) // 2]
    assert np.abs(whole[int(2 * y), int(2 * x)] - bare[int(2 * y), int(2 * x)]).max() > 60
    assert client.get(said["steps"][0]["pictures"][0]["url"].rsplit("/", 1)[0] + "/way").status_code == 404


def test_a_loose_wire_has_a_picture_of_its_own(page):
    parts, client, conn = page
    url = f"/api/parts/{parts['thirsty_plant']}"
    assert client.post(f"{url}/steps", json={}).json()["steps"]
    said = client.post(f"{url}/wiring", json={"wires": [5, 6]}).json()
    assert said["title"] == "Tug both pump wires." and said["says"] == "Good: no copper to see. Loose: copper shows."
    assert said["more"] == "Unplug USB and open the back first. One comes out? Press its tab, push the bare end in, let go."
    assert said["motor"]["wire"] == 6 and said["motor"]["run"] == "Run the pump" and said["motor"]["states"]["ran"][0] == "Did it hum?"
    assert "motor" not in client.post(f"{url}/wiring", json={"wires": [4]}).json()
    got = client.get(said["url"], params={"w": "716", "h": "650", "theme": "dark"})
    assert Image.open(streams.BytesIO(got.content)).size == (1432, 1300)
    # A number that is no wire, or no number at all, is refused and never drawn.
    for wires, status in (([], 404), ([99], 404), ([1], 404), (["5"], 400), ("5", 400), ([True], 400), ([5] * 50, 404)):
        assert client.post(f"{url}/wiring", json={"wires": wires}).status_code == status, wires
    assert client.get(said["url"].replace("5-6", "5-x-99")).status_code == 404


def test_a_fault_in_the_wiring_stands_where_the_steps_were_and_on_the_design(page):
    parts, client, conn = page
    url = f"/api/parts/{parts['thirsty_plant']}/steps"
    assert client.post(url, json={}).json()["steps"]
    run = db.latest_ok_run(conn, parts["thirsty_plant"])
    stats = json.loads(run["stats"])
    stats["_circuit"]["joins"][3]["pairs"][0][1][1] = "3V"  # the signal on plus
    conn.execute("UPDATE build_runs SET stats = ? WHERE id = ?", (json.dumps(stats), run["id"]))
    said = client.post(url, json={}).json()
    assert said["steps"] == [] and said["trouble"]
    project = conn.execute("SELECT project_id FROM parts WHERE id = ?", (parts["thirsty_plant"],)).fetchone()[0]
    shown = lambda: next(part for part in client.get(f"/api/projects/{project}").json()["parts"] if part["name"] == "thirsty_plant")  # noqa: E731
    design = shown()
    [found] = [f for f in design["build"]["findings"] if f["severity"] == "fail"]
    # Before anybody buys a part, in the same words, with the request for a fix, and printing goes on.
    assert found["message"] == said["trouble"] and design["build"]["passed"]
    assert found["message"] in next(step["say"] for step in design["next_steps"] if step["id"] == "fix")
    assert client.post(url.replace("steps", "instructions"), json={}).status_code == 409


def test_the_plants_usb_plug_needs_its_cable_in_before_the_case_closes():
    """The CLUE's port is inside the closed box. That was drawn wrong once, and nurb said nothing."""
    made, found = record(PLANT, "thirsty_plant"), built(PLANT, "thirsty_plant")
    assert inside.ports(made, found["glb_bytes"]) == []
    for join in made["joins"]:
        if join["kind"] == "plug":
            join.pop("through_piece", None)
    del made["cords"]  # drawn, its cable shows by itself how it gets out
    assert [(one["device"], one.get("nowhere")) for one in inside.ports(made, found["glb_bytes"])] == [("clue", True)]


def test_a_plug_never_goes_through_the_closed_end_of_a_wide_box():
    """A real design: its opening is above the Pico, and the wall at its far end is 95 mm away."""
    found = built(HERE / "wired" / "wide", "hallway_light")
    table = wiring_steps.of(circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"]))))
    instructions.assembly_plan(found["glb_bytes"], "Hallway light", str, hardware=[], wired=table)
    assert table.power["out"].tolist() == [0, 0, 1]


def test_a_box_stands_on_a_floor_however_thin_it_is_drawn():
    found = engine_run._build_in_process(HERE / "wired" / "wide", "hallway_light", {"floor_thick": 2.0}, defer_render=True)
    table = wiring_steps.of(circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"]))))
    said = [s["text"] for s in instructions.assembly_plan(found["glb_bytes"], "Hallway light", str, hardware=[], wired=table)]
    assert "Put the box on the hallway floor." in said and not any(s.startswith("Add") for s in said), said


def test_a_magnetic_switch_is_never_pressed_and_nobody_puts_down_a_freezer():
    found = built(HERE / "wired" / "magnet", "freezer_alarm")
    made = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))
    steps = instructions.assembly_plan(found["glb_bytes"], "Freezer alarm", lambda n: n.replace("_", " "), hardware=[], wired=wiring_steps.of(made))
    said = [s["text"] for s in steps]
    test = next(s["check"] for s in steps if s.get("check", {}).get("test") == "pressed")
    assert "Plug in USB and hold the magnet beside the door switch." in said and "press" not in str(test["states"]).lower()
    at = said.index("Put the box on the left freezer side.")
    assert said[at + 1] == "Put the door switch on the left freezer side." and said[at + 2] == "Put the magnet on the door edge, right beside the door switch."


def test_a_bowl_goes_into_its_cradle_and_the_box_never_hangs_on_it():
    found = built(HERE / "wired" / "bowl", "noon_feeder")
    made = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))
    said = [s["text"] for s in instructions.assembly_plan(found["glb_bytes"], "Noon feeder", lambda n: n.replace("_", " "), hardware=[], wired=wiring_steps.of(made))]
    assert "Put your steel bowl into the cradle." in said and not any("Hang" in s for s in said), said


def nearly(a, b, much=2):
    return abs(np.asarray(a, dtype=int) - np.asarray(b, dtype=int)).max() <= much


def small_cables(called="hallway_light", folder="wide"):
    found = built(HERE / "wired" / folder, called)
    made = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))
    return found, made


def test_the_wires_stay_in_the_picture_while_the_box_fills():
    found, made = small_cables()
    table_ = wiring_steps.of(made)
    steps = instructions.assembly_plan(found["glb_bytes"], "Hallway light", lambda n: n.replace("_", " "), hardware=[], wired=table_)
    # Every small cable lies in the box, four wires each, from board to board.
    cables = [n for n, join in enumerate(made["joins"], 1) if "cable" in join and join["kind"] == "plug"]
    between = [set(it.ends) for it in table_.lies]
    for n in cables:
        ends = {d for pair in made["joins"][n - 1]["pairs"] for d, _ in pair}
        assert between.count(ends) == 4, (ends, between)
    assert sum("of cable is left over: lay it flat in a loop where there is room." in (s.get("more") or "") for s in steps) == len(cables)


def test_usb_and_the_small_cable_have_a_socket_each_in_every_picture_with_a_usb_cable():
    """On the screw board the small white socket lies right under the Pico's USB port."""
    from nurb.wiring_picture import _bounds, under_usb, usb_free

    for folder, name in (("magnet", "freezer_alarm"), ("bowl", "noon_feeder")):
        _, made = small_cables(name, folder)
        table_ = wiring_steps.of(made)
        assert under_usb(table_.map), name
        seen = usb_free(table_.map)
        top = next(p for p in seen.places.values() if any(item.kind == "port" for item in p.face.items))
        x0, _, x1, _ = _bounds(top.out(*q) for item in top.face.items if item.kind == "port" for q in item.points)
        below = next(p for p in seen.places.values() if "QT SDA" in p.face.pins and p.called in seen.clusters[seen.hub])
        mine = [w for ws in seen.wires.values() for w in ws for d, p in (w.tail, w.head) if d == below.called and p.startswith("QT")]
        assert len(mine) == 4, name
        ends = []
        for wire in mine:
            first = wire.tail[0] == below.called
            end = wire.points[0 if first else -1]
            assert math.dist(end[:2], below.tip((wire.tail if first else wire.head)[1])) < 0.5, name
            ends.append(end[0])
        assert not x0 < sum(ends) / 4 < x1, (name, ends, x0, x1)
        told = [s for s in table_.before({}) if "code" in s or s.get("check", {}).get("test") == "pressed"]
        assert told and all("metal socket on top" in s["more"] for s in told)
        # The step that joins the small cable has no USB in it, and shows the socket where it is.
        assert under_usb(table_.map) and not under_usb(seen)
    # A Pico by itself has nothing under its port.
    plain = wiring_steps.of(small_cables()[1])
    assert usb_free(plain.map) is plain.map and not any("metal socket" in (s.get("more") or "") for s in plain.before({}))


def test_a_loose_wire_is_no_wall_for_a_screwdriver():
    """It hangs from its board while the screws go in, and somebody bends it aside."""
    screw = {"way": np.array([0, 0, -1.0]), "mouth": np.zeros(3)}
    over = wiring_steps._tube([(-10, 0, 9), (0, 0, 9), (10, 0, 9)], 0.75, "#e0382b")
    solid = (over[0], over[1].copy())
    solid[1].metadata.clear()
    assert instructions._shut_off(screw, [solid]) and not instructions._shut_off(screw, [over])


def test_a_small_cable_lies_in_the_box_also_where_each_plug_is_a_step_of_its_own():
    """As designs from before nurb had one step for a cable say it."""
    found, made = small_cables()
    old = json.loads(json.dumps(made))
    joins = []
    for join in old["joins"]:
        if join["kind"] != "plug" or "cable" not in join:
            joins.append(join)
            continue
        cable = join.pop("cable")
        colors = {"GND": "black", "3V": "red", "SDA": "blue", "SCL": "yellow"}
        for end in (0, 1):
            joins.append({"kind": "plug", "pairs": [[[cable, f"{colors[pair[end][1].split()[-1]]} {end + 1}"], pair[end]] for pair in join["pairs"]]})
    old["joins"] = joins
    lie = lambda made: sorted(tuple(sorted(ends)) for _, _, ends, *_ in inside.in_the_box(made, found["glb_bytes"]))  # noqa: E731
    assert len(old["joins"]) > len(made["joins"]) and lie(old) == lie(made) and len(lie(made)) >= 8


def test_the_wires_that_leave_the_box_are_on_its_picture_up_to_their_opening():
    found, made = small_cables("freezer_alarm", "magnet")
    table_ = wiring_steps.of(made)
    steps = instructions.assembly_plan(found["glb_bytes"], "Freezer alarm", lambda n: n.replace("_", " "), hardware=[], wired=table_)
    lie = next(s for s in steps if s["text"] == "Lay the wires as in the picture.")
    drawn = {id(mesh) for _, mesh in lie["pictures"][0][0].meshes}
    out = [it for it in table_.lies if it.leaves]
    assert len(out) == 2 and {d for it in out for d in it.ends} == {"door", "screws"}
    assert all(id(it.tube[1]) in drawn for it in table_.lies) and lie["more"].startswith("Lead the cable out through the opening first.")


def test_a_wire_from_a_thing_on_the_lid_waits_for_the_box_it_leaves_by():
    """The buzzer is on the front, and its cable goes out at the back: with the front alone there is no hole for it."""
    points = np.array([[0.0, 0, z] for z in range(0, 40, 2)])
    it = wiring_steps.Lies(wiring_steps._tube(points, 0.75, "#ff0000"), "#ff0000", points, ["buzzer", "sensor"], True)
    case = types.SimpleNamespace(table=types.SimpleNamespace(devices={"p": "buzzer"}, lies=[it]), blocks={"front": {"leaves": {}}, "box": {"leaves": {}}, "b": {"leaves": {"p": 1}}}, spare=lambda *_: "")
    steps = lambda: [{"ids": ["front"]}, {"ids": ["b"]}, {"ids": ["box"], "apart": "front"}, {"ids": [], "brings": ("front", np.array([0, 0, 1.0]))}]  # noqa: E731
    _, on, box_, shut = waits = steps()
    wiring_case._Case.lay(case, waits, "box", {"b"}, {"front", "b", "box"})
    assert list(on["looks"]) == ["buzzer-sensor from b"] and "then" not in on and "then" not in box_ and "looks" not in box_ and shut["then"] == [it.tube]
    # From a thing in the box itself it lies there at once.
    _, on, *_ = there = steps()
    wiring_case._Case.lay(case, there, "box", set(), {"front", "b", "box"})
    assert on["then"] == [it.tube]


def test_what_is_left_over_of_a_cable_lies_in_a_loop_and_is_said():
    found, made = small_cables()
    seen = inside.look(made, found["glb_bytes"])
    long = lambda row: float(np.linalg.norm(np.diff(row["points"], axis=0), axis=1).sum())  # noqa: E731
    loops = [row for row in seen["cables"] if row.get("loop")]
    assert len(loops) == 12, "the two small cables and the one with four sockets, four wires each"
    middles = {}
    for row in loops:
        assert 80 < row["spare"] < 300 and 100 < long(row) < 330
        assert (np.array(row["points"]) >= np.array(seen["box"][0]) - 1).all() and (np.array(row["points"]) <= np.array(seen["box"][1]) + 1).all()
        middles.setdefault(tuple(sorted(row["ends"])), []).append(np.median(row["points"], axis=0))
    assert all(np.ptp(m, axis=0).max() < 14 for m in middles.values()), "the four of one cable go round together"
    # Nobody knows how long a cable is that doesn't say it, and a short rest is no loop.
    for name in ("Small 4-pin cable", "Small 4-pin cable, 200 mm or longer", "Small 4-pin cable, 60 mm"):
        plain = json.loads(json.dumps(made))
        for device in plain["devices"].values():
            if device["name"].startswith("Small 4-pin cable"):
                device["name"] = name
        assert not any("spare" in row and row["spare"] > 150 for row in inside.look(plain, found["glb_bytes"])["cables"]), name


def shape(*boxes):
    """A piece made of boxes, each its size and its middle."""
    import trimesh

    piece = inside.Piece("p", "thing", "printed")
    piece.parts = [(f"n{n}", np.asarray(trimesh.creation.box(size).apply_translation(at).triangles)) for n, (size, at) in enumerate(boxes)]
    return piece


def test_no_cable_runs_through_the_inside_of_a_thick_wall():
    block = shape(((40, 40, 40), (0, 0, 0)))
    room = inside._Room(block.triangles, block.bounds, [block])
    at = lambda *p: room.room[tuple(room._cells(np.array(p, dtype=float))[0])]  # noqa: E731
    assert at(0, 0, 0) == 0 and at(12, -9, 7) == 0 and at(0, 0, 26) > 3


def test_a_servos_cable_has_its_place_however_its_shape_is_drawn():
    servo = {**electronics.known("servo").record, "front": [0, -1, 0], "top": [0, 0, 1]}
    wide_, high = servo["face"]["size"]
    ears = shape(((22.8, 11.8, high), (0, 0, 0)), ((wide_, 11, 2.5), (0, 0, 4)))
    whole = inside.Frame("servo", servo, ears)
    assert whole.face and not whole.trouble  # as wide as its ears
    small = inside.Frame("servo", servo, shape(((22.8, 11.8, 23), (0, 0, 0))))
    assert small.face is None and small.trouble and {"brown", "red", "orange"} <= set(small.loose)
    for start, way in small.loose.values():
        assert (np.abs(start) <= np.array([11.4, 5.9, 11.5]) + 0.6).all() and math.isclose(np.linalg.norm(way), 1)


def test_a_wire_between_two_things_in_the_box_never_leaves_it():
    """Also when the design draws one of them its own way, so that only its cable has a place on it."""
    found, made = small_cables("noon_feeder", "bowl")
    servo = made["devices"]["servo"]
    servo["face"] = {**servo["face"], "size": [60, 40]}
    table_ = wiring_steps.of(made)
    instructions.assembly_plan(found["glb_bytes"], "Noon feeder", lambda n: n.replace("_", " "), hardware=[], wired=table_)
    assert any("servo" in it.ends for it in table_.lies) and not any(it.leaves for it in table_.lies)
    # Where nobody can tell where its cable starts, there is no wire to it.
    servo["face"] = {**servo["face"], "pieces": [piece for piece in servo["face"]["pieces"] if piece["piece"] != "cable"]}
    table_ = wiring_steps.of(json.loads(json.dumps(made)))
    instructions.assembly_plan(found["glb_bytes"], "Noon feeder", lambda n: n.replace("_", " "), hardware=[], wired=table_)
    assert table_.lies and not any("servo" in it.ends for it in table_.lies)


def test_it_is_tried_once_before_the_box_closes_and_once_at_the_end():
    found, made = small_cables()
    made = {**made, "programs": made["programs"] or {next(d for d, it in made["devices"].items() if "runs" in it): "glow"}}
    steps = instructions.assembly_plan(found["glb_bytes"], "Hallway light", lambda n: n.replace("_", " "), hardware=[], wired=wiring_steps.of(made))
    said = [s["text"] for s in steps]
    at = said.index("Try it before you close the box.")
    assert said[at + 1] == "Unplug USB." and said[at + 2].startswith("Close it") and said[-2] == "Try it.", said
    # The boards are in the box by then, so the plug is pulled out of the box and not out of a bare board.
    before, (plugged_in, pulled) = steps[at]["pictures"][0], steps[at + 1]["pictures"]
    assert nearly(instructions.picture(steps[at], 0, 500, 375), instructions.picture(steps[at + 1], 0, 500, 375)) and before[1] is plugged_in[1] is pulled[1]
    assert not nearly(instructions.picture(steps[at + 1], 0, 500, 375), instructions.picture(steps[at + 1], 1, 500, 375))
    # A servo has no arm yet, a pump no water, and a door switch isn't at its door.
    for folder, name in (("bowl", "noon_feeder"), ("magnet", "freezer_alarm")):
        found, made = small_cables(name, folder)
        assert made["programs"], name
        steps = instructions.assembly_plan(found["glb_bytes"], name, lambda n: n.replace("_", " "), hardware=[], wired=wiring_steps.of(made))
        assert [s["text"] for s in steps if s["text"].startswith("Try it")] == ["Try it."], name
    plant = instructions.assembly_plan(built(PICO, "thirsty_plant")["glb_bytes"], "Plant", str.capitalize, hardware=[], wired=wiring_steps.of(record(PICO, "thirsty_plant")))
    assert not any(s["text"].startswith("Try it") for s in plant)


def test_the_magnet_is_drawn_beside_its_switch_and_the_rest_of_the_table_stays():
    from nurb.wiring_picture import magnets

    found, made = small_cables("freezer_alarm", "magnet")
    table_ = wiring_steps.of(made)
    step = next(s for s in table_.before({}) if "magnet" in s["text"])
    away, near = (shot for shot, *_ in step["pictures"])
    assert away.magnet == near.magnet and near.small is table_.map and "block without a cable" in step["more"]
    close, far = magnets(table_.map, near.magnet)
    others = [p.bounds() for c, p in table_.map.places.items() if c != near.magnet and c not in table_.map.outside]
    assert not any(a < u and x < c and b < v and y < d for x, y, u, v in (close, far) for a, b, c, d in others)
    assert not nearly(away.pixels(700, 500), near.pixels(700, 500))


def test_what_a_servo_turns_goes_on_its_arm_with_the_servo_in_its_place():
    found = built(HERE / "wired" / "bowl", "noon_feeder")
    made = circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))
    assert made["devices"]["servo"]["arm"] == {"at": 145, "to": 25, "kind": "two sides", "over": True, "piece": made["devices"]["servo"]["arm"]["piece"]}
    steps = instructions.assembly_plan(found["glb_bytes"], "Noon feeder", lambda n: n.replace("_", " "), hardware=[], wired=wiring_steps.of(made))
    said = [s["text"] for s in steps]
    at = said.index("Turn the servo to its starting position.")
    assert said[at:at + 5] == [
        "Turn the servo to its starting position.", "Lay the swing lid over the shaft of the servo.", "Press the arm with two sides onto the shaft.",
        "Fasten the arm with the smallest screw from the bag of the servo.", "Unplug USB."], said
    assert steps[at]["turn"] == {"device": "servo", "at": 145} and "points to the front" in steps[at + 1]["more"]
    # From then on the arm and its screw are in every picture, and USB is pulled out of the closed box.
    from nurb import wiring_arm

    has = lambda shot: {wiring_arm.BLACK, wiring_arm.STEEL} <= {name for name, _ in shot.meshes}  # noqa: E731
    last = said.index("Plug the USB charger into the Pico.")
    assert last > at + 4 and all(has(shot) for step in steps[at + 4:last + 2] for shot, *_ in step["pictures"]) and not has(steps[at]["pictures"][0][0])
    # The bowl is under the lid, so it goes in before, and the box is closed by then.
    assert said.index("Put your steel bowl into the cradle.") < at and next(n for n, words in enumerate(said) if words.startswith("Close it")) < at
    assert not any(words.startswith("Put the swing lid") for words in said)


def test_a_servo_without_a_word_about_its_arm_is_not_finished():
    made = circuit.clean(json.loads(json.dumps(built(HERE / "wired" / "bowl", "noon_feeder")["stats"]["_circuit"])))
    looks = {"looks": {"shown": ["Your desk"], "plain": False}}
    assert not any("servo_arm" in words for words in circuit.unfinished({**made, **looks}))
    del made["devices"]["servo"]["arm"]
    assert [words for words in circuit.unfinished({**made, **looks}) if "servo_arm(servo" in words]


def test_the_arm_lies_in_the_groove_that_was_cut_for_it():
    """A lid with a groove across it: the arm turns until it fits, on whichever side it comes from."""
    import trimesh

    from nurb import wiring_arm

    servo = [("servo", trimesh.creation.box((11.8, 23, 20)).apply_translation((0, 0, -14))), ("shaft", trimesh.creation.cylinder(2.3, 4).apply_translation((0, 0, -2)))]
    plate, groove = trimesh.creation.box((60, 60, 4)), trimesh.creation.box((5.6, 34, 4))
    hole = trimesh.creation.cylinder(6.4, 20)
    for over in (True, False):
        lid = trimesh.boolean.difference([plate.copy(), groove.copy().apply_translation((0, 0, 2 if over else -2)), hole])
        lid.apply_translation((0, 0, 0.5 if over else 2.5))
        arm = wiring_arm.Arm(servo, [("lid", lid)], (0, 0, 1), "two sides", over)
        low, high = arm.arm()[0][1].bounds
        assert high[1] - low[1] > 30 > 8 > high[0] - low[0] and abs(arm.high) < 1.5, (over, low, high)
        assert arm.through and arm.points([("lid", lid)], (0.7, -0.75, 0.6)) is None
    # It goes down into its groove, also where it would find room across it higher up, and it is in no picture where it can't reach the shaft.
    # Its collar goes over the shaft, so the shaft's end is as deep as it gets, however deep the groove is.
    deep = trimesh.boolean.difference([plate.copy(), groove.copy().apply_translation((0, 0, 1)), hole]).apply_translation((0, 0, -0.5))
    for turned in (0, 90):
        lid = deep.copy().apply_transform(trimesh.transformations.rotation_matrix(np.radians(turned), (0, 0, 1)))
        arm = wiring_arm.Arm(servo, [("lid", lid)], (0, 0, 1), "two sides", True)
        wide = np.ptp(arm.arm()[0][1].bounds, axis=0)
        assert arm.high == 0 and (wide[1] > 30) == (turned == 0), (turned, arm.high, wide)
        assert trimesh.boolean.intersection([arm.arm()[0][1], servo[1][1]]).volume < 0.2
    assert wiring_arm.Arm(servo, [("lid", plate.copy().apply_translation((0, 0, 12)))], (0, 0, 1), "two sides", True).arm() == []


@pytest.mark.parametrize("label, called", [("Round, shallow food dish", "food dish"), ("Round cat bowl", "cat bowl"), ("Your steel bowl", "steel bowl"), ("M3 x 8 mm screw", None), ("Bowl base", None), ("Wall plate", None)])
def test_a_bowl_is_called_what_it_is(label, called):
    found = instructions.DISH.search(label)
    assert (found and found[0].lower()) == called


def test_somebodys_own_bowl_is_set_in_at_the_end_and_stays_in_every_picture(tmp_path):
    """Agents called it a bought part now and then: "Put 1 Round on it", before the boards, and it was gone from half the pictures."""
    shutil.copytree(HERE / "wired" / "bowl" / "parts", tmp_path / "parts")
    design = tmp_path / "parts" / "noon_feeder.py"
    said = design.read_text()
    bought = re.sub(r'dish=obstacle\((add_color\(bowl,"#[0-9a-f]{6}"\)),"Your steel bowl"\)', r'dish=made(\1,"bought","Round, shallow food dish")', said)
    assert bought != said
    design.write_text(bought)
    found = built(tmp_path, "noon_feeder")
    table = wiring_steps.of(circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"]))))
    steps = instructions.assembly_plan(found["glb_bytes"], "Noon feeder", lambda n: n.replace("_", " "), hardware=[], wired=table)
    texts = [s["text"] for s in steps]
    at = texts.index("Put your food dish into the cradle.")
    assert at > next(n for n, text in enumerate(texts) if text.startswith("Close it")) and not any("1 Round" in text for text in texts), texts
    assert "Round, shallow food dish" in [row["name"] for row in steps[0]["needs"]["things"]] and "Round, shallow food dish" in steps[at]["uses"]


def test_the_clock_gets_its_battery_first():
    """The code sets the clock, and one without its battery forgets that at once."""
    from nurb import Box, assembly
    from nurb.electronics import device, runs
    from nurb.known_parts import chain, known

    pico, clock = known("pico"), known("clock")

    @assembly
    def bell():
        board = device(pico, called="pico")
        chain(board, device(clock, called="clock"))
        runs(board, "bell")
        return [Box(10, 10, 10)]

    table = wiring_steps.of(circuit.clean(json.loads(json.dumps(bell()._nurb_scene.circuit))))
    first = table.before({})[0]
    assert first["text"] == "Put the coin battery into the clock." and "+" in first["more"] and "notch" in first["more"]
    for size, dark in (((300, 240), True), ((900, 420), False), ((420, 900), False)):
        seen = first["pictures"][0][0].pixels(*size, dark, 1.0)
        assert seen.shape[:2] == size[::-1] and np.ptp(seen[..., :3]) > 100
    assert not any("battery" in step["text"] for step in wiring_steps.of(DESIGNS["pico"]()).before({}))


def test_a_board_pushed_onto_another_is_never_a_knot_of_wires():
    """An expansion board drawn from its other side was shown as 18 single wires, right after "no wires to solder"."""
    names = ["GP2", "GP3", "GP8", "GP9", "GP10", "GP11", "GND", "GP16"]
    column = lambda some, x: {"piece": "pins", "names": some, "from": [x, 5], "to": [x, 5 + 2.54 * (len(some) - 1)]}  # noqa: E731
    top = component("Expander", {p: pad(end="socket") for p in names}, SAID, face={"name": "Expander", "size": [50, 55], "color": "black", "pieces": [column(names[:4], 30), column(names[4:], 12)]})
    record = circuit.clean(json.loads(json.dumps({"devices": {"p": {**electronics.known("pico").record, "piece": "0"}, "x": {**top.record, "piece": "1"}}, "joins": [{"kind": "plug", "pairs": [[["x", p], ["p", p]] for p in names]}], "programs": {}})))
    (step,) = wiring_steps.Table(record).before({})
    assert step["text"] == "Push the expander onto the Pico."
    step["pictures"][0][0].pixels(300, 240)


def test_a_board_with_nothing_but_its_cable_lies_on_the_desk():
    """Written after its charger, as the guide does it. The step that puts the code on waits for this picture."""
    from nurb import wiring_desk
    from nurb.electronics import known
    from test_circuit import table

    record = table({"charger": known("charger"), "clue": known("clue")}, ["charger.USB > clue.USB, charger.GND > clue.USB GND"], {"clue": "main"})
    assert Map(record).hub == "clue" and wiring_desk.told(Map(record), "clue")["size"][0] > 50
