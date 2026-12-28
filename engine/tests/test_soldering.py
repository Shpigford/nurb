"""Soldered joints: only for somebody who can, checked as strictly as a plug, with what they use up on the list and what the hands do in the steps."""

import pytest
from test_circuit import HERE, table

from nurb import circuit, inside, owned
from nurb.electronics import back, component, ground, io, need, pad, supply
from nurb.wiring_steps import Table

NONE, IRON = {"tools": [{"name": "Drill"}]}, {"tools": [{"name": "Soldering station"}]}


@pytest.mark.parametrize("said, have, can", [
    ([], NONE, False), ([], IRON, True),
    (["I can solder"], NONE, True), (["I have a soldering iron, so go for it."], NONE, True), (["Soldering is fine."], NONE, True), (["I don't mind soldering"], NONE, True), (["No problem, I can solder."], NONE, True), (["Solder it, please"], NONE, True),
    (["no soldering, please"], IRON, False), (["Can you make it without soldering?"], IRON, False), (["I can't solder"], IRON, False), (["I don’t want to solder"], IRON, False), (["I have no soldering iron"], NONE, False),
    (["uh why no soldering?"], IRON, True), (["uh why no soldering?"], NONE, False), (["Do I have to solder this?"], NONE, False), (["What is solder?"], NONE, False), (["a soldering iron holder for my desk"], NONE, False),
    (["No soldering please", "OK, I can solder after all"], NONE, True), (["I can solder", "but this time no soldering"], NONE, False),
])
def test_their_last_word_wins_over_their_tools(said, have, can):
    assert owned.solders(have, said) is can


def joined(a, b, solder=True):
    one, other = (component("Thing", {"1": pad(end=end)}, HERE) for end in (a, b))
    record = table({"a": one, "b": other}, ["a.1 > b.1"])
    if solder:
        record["joins"][0]["solder"] = True
    return record


def said(record, solders):
    return [f["rule"] for f in circuit.check(record, solders=solders)["findings"]]


@pytest.mark.parametrize("a, b", [("bare", "bare"), ("bare", "pin"), ("hole", "bare"), ("hole", "hole"), ("pin", "pin")])
def test_what_takes_solder(a, b):
    assert said(joined(a, b), True) == [] and said(joined(a, b), False) == ["needs_soldering"]
    assert said(joined(b, a), True) == []


@pytest.mark.parametrize("a, b", [("bare", "socket"), ("bare", "clamp"), ("bare", "qt"), ("usb-c", "usb-c"), ("screw", "hole")])
def test_what_would_melt_is_refused_with_an_iron_too(a, b):
    assert "wont_fit" in said(joined(a, b), True)


@pytest.mark.parametrize("solders", [True, False])
def test_ends_that_are_only_twisted_stay_refused(solders):
    assert said(joined("bare", "bare", solder=False), solders) == ["wont_fit"]


def test_nothing_else_is_let_through():
    five = component("Five", {"+": supply(5.0, gives=9000, end="hole"), "-": ground(end="hole")}, HERE)
    record = table({"a": five}, ["a.+ > a.-"])
    assert said(record, True) == ["short"]
    heavy = component("Heavy", {"+": need(5.0, takes=4000, end="hole"), "-": ground(end="hole")}, HERE)
    record = table({"a": five, "b": heavy}, ["a.+ > b.+", "a.- > b.-"])
    assert "thin_wire" in said(record, True) and "thin_wire" in said(record, False)
    assert said(table({"a": five, "b": component("Light", {"+": need(5.0, takes=3000, end="hole"), "-": ground(end="hole")}, HERE)}, ["a.+ > b.+", "a.- > b.-"]), True) == []
    two = component("Two", {"1": pad(end="hole"), "2": pad(end="hole")}, HERE)
    assert "pin_full" in said(table({"a": two, "b": two}, ["a.1 > b.1", "a.1 > b.2"]), True)


BOARD = component("Small board", {"3V": supply(3.3, gives=300, fed=["USB"], end="hole"), "GND": ground(end="hole"), "D4": io(3.3, code="board.GP4", end="hole"), "USB": need(5.0, end="usb-c")}, HERE)
LAMP = component("Lamp", {"+": need(3.3, takes=20, end="hole"), "-": back(end="hole")}, HERE)
PUMP = component("Pump", {"red": need(3.3, takes=20, end="bare"), "black": back(end="bare")}, HERE, face={"size": [20, 20], "color": "gray", "pieces": [{"piece": "lead", "names": ["red", "black"], "at": [0, 10], "side": "left"}]})


def test_what_it_uses_up_is_on_the_list():
    record = table({"board": BOARD, "lamp": LAMP}, ["board.3V > lamp.+", "board.GND > lamp.-"])
    record["joins"][1]["color"] = "black"
    assert circuit.jumpers(record) == {f"{circuit.HOOKUP}, red": 1, f"{circuit.HOOKUP}, black": 1, circuit.SOLDER: 1}
    record["joins"][0]["long"] = 120
    assert f"{circuit.HOOKUP}, red, 15 cm" in circuit.jumpers(record)
    splice = joined("bare", "bare")
    assert circuit.jumpers(splice) == {circuit.SOLDER: 1, circuit.SHRINK: 1}  # both bring their own wire
    assert circuit.jumpers(table({"board": BOARD, "pump": PUMP}, ["pump.red > board.3V"])) == {circuit.SOLDER: 1}


def test_a_design_without_solder_has_none_of_it():
    for a, b in (("pin", "socket"), ("bare", "clamp"), ("pin", "pin")):
        record = joined(a, b, solder=False)
        assert circuit.supplies(record) == {} and inside.lengths(record, b"") == {}


def pins(names, x, y):
    return {"piece": "pins", "names": names, "from": [x, y], "to": [x, y + 2.54 * (len(names) - 1)]}


def face(name, size, *pieces, color="navy"):
    return {"name": name, "size": size, "color": color, "pieces": list(pieces)}


def hole(does, *said, **more):
    return does(*said, end="hole", **more)


FEATHER = component("Board", {
    "USB C": need(5.0, end="usb-c"), "3.3V": hole(supply, 3.3, gives=500, fed=["USB C"]), "GND": hole(ground, count=3), "SCL": hole(io, 3.3, code="board.SCL"), "SDA": hole(io, 3.3, code="board.SDA"), "D5": hole(io, 3.3, code="board.D5"),
}, HERE, runs="adafruit_feather_rp2040", face=face("board", [23, 51], pins(["RST", "3.3V", "GND", "GND", "A0"], 1.6, 6.2), pins(["GND", "D5", "SCL", "SDA"], 21.4, 30), color="black"))
SCREEN = component("Screen", {"VCC": hole(need, 3.3, takes=30), "GND": hole(ground), "SCL": hole(io, 3.3), "SDA": hole(io, 3.3)}, HERE, face=face("screen", [27, 27], pins(["VCC", "GND", "SCL", "SDA"], 1.7, 9.7)))
BUTTON = component("Button", {"A": hole(pad), "B": hole(ground)}, HERE, face=face("button", [14, 14], pins(["A", "B"], 1.7, 5.7), color="green"))
AMP = component("Amplifier", {"OUT+": pad(end="bare"), "OUT-": pad(end="bare")}, HERE, face=face("amplifier", [20, 18], {"piece": "lead", "names": ["OUT+", "OUT-"], "at": [20, 9], "side": "right", "around": "none"}))
SPEAKER = component("Speaker", {"red": pad(end="bare"), "black": pad(end="bare")}, HERE, face=face("speaker", [30, 30], {"piece": "lead", "names": ["red", "black"], "at": [0, 15], "side": "left", "around": "none"}))


def clock(board=FEATHER):
    joins = ["b.3.3V > s.VCC", "b.GND > s.GND", "b.SCL > s.SCL", "b.SDA > s.SDA", "b.D5 > k.A", "b.GND > k.B", "l.red > a.OUT+", "l.black > a.OUT-"]
    record = table({"b": board, "s": SCREEN, "k": BUTTON, "a": AMP, "l": SPEAKER}, joins)
    for join, color in zip(record["joins"], ("red", "black", "yellow", "blue", "green", "black", "red", "black")):
        join.update(color=color, **({"solder": True} if join["pairs"][0][0][0] == "l" else {"long": 120}))
    return record


def test_wires_go_in_two_at_a_time_and_the_boards_are_turned_once_for_each_part():
    steps = Table(clock()).before({})
    assert [step["text"] for step in steps] == [
        "Cut six wires.", "Red and black wires: board to screen.", "Yellow and blue wires: board to screen.", "How one joint is made.", "Turn both boards over and solder the 4 wires.",
        "Green wire: from D5 on the board into A on the button.", "Black wire: from GND on the board into B on the button.", "Turn both boards over and solder the 2 wires.", "Join the speaker’s two wires to the amplifier’s.",
    ]
    assert [step.get("wires") for step in steps] == [[], [1, 2], [3, 4], [1, 2, 3, 4], [1, 2, 3, 4], [5], [6], [5, 6], [7, 8]]
    assert [step["joints"] for step in steps if "joints" in step] == [8, 4]  # both ends of each wire
    assert "eight times" in steps[3]["more"]
    # Said once for the wires of each part, before the first of them is in somebody's hand.
    assert [step["more"].startswith("Pull the USB cable out first.") for step in steps] == [False, True, False, False, False, True, False, False, True]
    assert steps[0]["tools"] == ["Wire cutter", "Wire stripper"] and steps[3]["use"] == "Soldering iron, solder, wire cutter"
    assert steps[-1]["more"].index("Red to red, black to black") < steps[-1]["more"].index("tubes")


def test_a_wire_keeps_its_hole_on_every_picture():
    """A board has several GND, and the picture of one part once chose another one than the rest."""
    made = Table(clock())
    ends = {n: (wires[0].tail, wires[0].head) for n, wires in made.map.wires.items()}
    every = [end for both in ends.values() for end in both]
    assert len(set(every)) == len(every)  # one hole, one wire
    for steps, holes in made.batches:
        numbers = [n for some in steps for n in some]
        if holes:
            part, here, before, _ = made._part(numbers)
            assert {n: (part.wires[here[n]][0].tail, part.wires[here[n]][0].head) for n in numbers} == {n: ends[n] for n in numbers}
            assert not set(before) & {end for n in numbers for end in ends[n]}


def test_two_of_one_color_never_go_in_together():
    record = clock()
    record["joins"][1]["color"] = "red"
    assert [step["wires"] for step in Table(record).before({}) if "wire" in step][:3] == [[1], [2], [3, 4]]


def test_a_pico_is_read_from_its_back():
    pico = component("Pico", FEATHER.record["pins"] and {"3.3V": hole(supply, 3.3, gives=300), "GND": hole(ground, count=3), "SCL": hole(io, 3.3), "SDA": hole(io, 3.3), "D5": hole(io, 3.3)}, HERE, runs="raspberry_pi_pico", face={**FEATHER.record["face"], "name": "Pico"})
    steps = Table(clock(pico)).before({})
    assert "The Pico’s names are only on its underside, so lay it with its chips down." in steps[1]["more"]
    assert "On the Pico that is the side with the chips." in steps[4]["more"]
    assert not any("chips" in step["more"] for step in Table(clock()).before({}))


def test_every_picture_is_drawn_in_each_size_and_on_paper_the_comparison_is_there_once():
    made = Table(clock())
    steps = made.before({})
    for size in ((716, 560), (470, 400), (360, 470), (600, 330)):
        for dark in (False, True):
            for shot, *_ in (shot for step in steps for shot in step["pictures"]):
                pixels = shot.pixels(*size, dark, 0.5)
                assert pixels.shape[:2] == (size[1] // 2, size[0] // 2) and pixels[..., 3].any()
            assert made.loose_pixels([1], *size, dark, 0.5)[..., 3].any() and made.loose_pixels([7, 8], *size, dark, 0.5)[..., 3].any()
    assert [len(step["printed"]) for step in steps if "printed" in step] == [2, 1]
    first = steps[1]["pictures"][0][0]
    assert len(first.way(716, 560)["lines"]) == 2 and (first.pixels(716, 560, scale=0.5) != first.pixels(716, 560, scale=0.5, bare=True)).any()


def test_a_loose_joint_is_looked_for_on_the_back():
    made = Table(clock())
    said = made.loose([1])
    assert said["title"] == "Tug the red wire." and said["more"] == "Pull the USB cable out first. If an end moves, turn the boards over and look at its joint. Both are marked."
    assert "cut the tube off" in made.loose([7, 8])["more"]


def test_a_bare_wire_goes_into_a_hole_of_one_board():
    record = table({"board": BOARD, "pump": PUMP}, ["pump.red > board.3V", "pump.black > board.GND"])
    record["joins"][1]["color"] = "black"
    steps = Table(record).before({})
    assert [step["text"] for step in steps] == ["Red and black pump wires: into the small board.", "How one joint is made.", "Turn the small board over and solder the 2 wires."]
    assert steps[-1]["joints"] == 2  # nothing is cut from a roll, and the pump has no holes
