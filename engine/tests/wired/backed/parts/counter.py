"""A box whose board is screwed under its lid, and whose button is screwed to a bar from the side that looks at the floor."""
from nurb import *
from nurb.electronics import *

SAID = [("made up", "from the test")]
BRAIN = component("Small board", {"USB": need(5.0, end="usb-c"), "GND USB": ground(end="usb-c"), "3V": supply(3.3, gives=200, fed=["USB"], end="pin"), "GND": ground(end="pin"), "D1": io(3.3, code="board.D1", end="pin")}, SAID)
BUTTON = component("Button board", {"V+": need(3.3, end="pin"), "GND": ground(end="pin"), "OUT": out(3.3, end="pin")}, SAID)
CHARGER = component("USB charger", {"USB": supply(5.0, gives=1000, end="usb-c"), "GND": ground(end="usb-c")}, SAID)


def screw(at, up):
    """One with its head on the side it is screwed in from, `up` or from below."""
    turn = 1 if up else -1
    return made(at * (Pos(0, 0, turn) * Cylinder(2, 2) + Pos(0, 0, -3 * turn) * Cylinder(1, 6)), "bought", "M2 × 6 screw")


@assembly
def counter(shelf=False):
    hole = Cylinder(1.1, 10)
    brain = device(BRAIN, Pos(0, 0, 33.2) * (Box(50, 25, 1.6) - Pos(-20, 0, 0) * hole - Pos(20, 0, 0) * hole), called="brain", front="-Z", top="+Y")
    button = device(BUTTON, Pos(0, 0, 11.2) * (Box(25, 18, 1.6) - Pos(-9, 0, 0) * hole - Pos(9, 0, 0) * hole), called="button", front="-Z", top="+Y")
    for pin, to, color in (("V+", "3V", "red"), ("GND", "GND", "black"), ("OUT", "D1", "white")):
        wire((button, pin), (brain, to), color)
    plug(device(CHARGER, called="charger"), brain, {"USB": "USB", "GND": "GND USB"})
    screws = [screw(Pos(x, 0, 32.4), up=False) for x in (-20, 20)] + [screw(Pos(x, 0, 10.4), up=False) for x in (-9, 9)] + [screw(Pos(x, 0, 15), up=True) for x in (-22, 22)]
    return [use("tub"), Pos(0, 0, 40) * use("lid", shelf=shelf), Pos(0, 0, 12) * use("bar"), brain, button, *screws]
