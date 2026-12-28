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


def test_the_steps_say_what_the_hands_do():
    record = table({"board": BOARD, "lamp": LAMP}, ["board.3V > lamp.+"])
    record["joins"][0]["long"] = 120
    step = Table(record)._join(1)
    assert "Cut 12 cm of red wire" in step["more"] and "solder it on the other side" in step["more"] and "tube" not in step["more"]
    assert step["tools"] == ["Soldering iron", "Wire stripper"]
    splice = table({"one": PUMP, "two": component("Holder", {"red": supply(3.0, gives=500, end="bare"), "black": ground(end="bare")}, HERE, face={"size": [30, 30], "color": "black", "pieces": [{"piece": "lead", "names": ["red", "black"], "at": [15, 0], "side": "top"}]})}, ["one.red > two.red"])
    splice["joins"][0]["solder"] = True
    step = Table(splice)._join(1)
    assert step["more"].index("tube onto the wire first") < step["more"].index("Twist") and step["tools"] == ["Soldering iron"]
    assert "Holder" in step["text"] or "holder" in step["text"], step["text"]
