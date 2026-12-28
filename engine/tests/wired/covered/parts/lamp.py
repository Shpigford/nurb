"""A box with a window that a rim holds from the inside, and a button on it."""
from nurb import *
from nurb.electronics import *

SAID = [("made up", "from the test")]
BRAIN = component("Small board", {"USB": need(5.0, end="usb-c"), "GND USB": ground(end="usb-c"), "3V": supply(3.3, gives=200, fed=["USB"], end="pin"), "GND": ground(end="pin"), "D1": io(3.3, code="board.D1", end="pin")}, SAID)
BUTTON = component("Button board", {"V+": need(3.3, end="pin"), "GND": ground(end="pin"), "OUT": out(3.3, end="pin")}, SAID)
CHARGER = component("USB charger", {"USB": supply(5.0, gives=1000, end="usb-c"), "GND": ground(end="usb-c")}, SAID)


@assembly
def lamp():
    tub, lid = Pos(0, 0, -20) * use("tub"), Pos(0, 0, 20) * use("lid")
    brain = device(BRAIN, Pos(-9, 0, 4.8) * Box(60, 51, 1.6), called="brain", front="+Z", top="+Y")
    button = device(BUTTON, Pos(19, 0, -14.4) * (Box(25, 18, 1.6) - Pos(-10, 7, 0) * Cylinder(1.1, 4) - Pos(10, 7, 0) * Cylinder(1.1, 4)), called="button", front="+Z", top="+Y")
    for pin, to, color in (("V+", "3V", "red"), ("GND", "GND", "black"), ("OUT", "D1", "white")):
        wire((button, pin), (brain, to), color)
    plug(device(CHARGER, called="charger"), brain, {"USB": "USB", "GND": "GND USB"})
    # Through the holes of the button board, into the floor.
    screws = [made(Pos(19 + x, 7, -13.6) * (Pos(0, 0, 1) * Cylinder(2, 2) + Pos(0, 0, -3) * Cylinder(1, 6)), "bought", "M2 × 6 screw") for x in (-10, 10)]
    tape = made(Pos(-20, 0, -20.5) * Box(40, 20, 1), "bought", "Double-sided tape")
    table = obstacle(add_color(Pos(0, 0, -31) * Box(300, 200, 20), "#c9b79c"), "Your table")
    jar = obstacle(add_color(Pos(0, 53.5, 10) * Box(60, 41, 60), "#9cc3dc"), "A jar")
    return [tub, lid, brain, button, Pos(19, 0, -20) * use("window"), *screws, tape, jar, table]
