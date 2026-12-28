"""A box that hangs at a desk by a clip of its own, with foam tape in between."""
from nurb import *
from nurb.electronics import *

SAID = [("made up", "from the test")]
BRAIN = component("Small board", {"USB": need(5.0, end="usb-c"), "GND USB": ground(end="usb-c"), "3V": supply(3.3, gives=200, fed=["USB"], end="pin"), "GND": ground(end="pin"), "D1": io(3.3, code="board.D1", end="pin")}, SAID)
BUTTON = component("Button board", {"V+": need(3.3, end="pin"), "GND": ground(end="pin"), "OUT": out(3.3, end="pin")}, SAID)
CHARGER = component("USB charger", {"USB": supply(5.0, gives=1000, end="usb-c"), "GND": ground(end="usb-c")}, SAID)


@assembly
def nudger(tape=2.0):
    tub, lid = Pos(0, 0, -20) * use("tub"), Pos(0, 0, 20) * use("lid")
    brain = device(BRAIN, Pos(-24, 0, 4.8) * Box(21, 51, 1.6), called="brain", front="+Z", top="+Y")
    button = device(BUTTON, Pos(19, 0, -12.2) * Box(25, 18, 1.6), called="button", front="+Z", top="+Y")
    for pin, to, color in (("V+", "3V", "red"), ("GND", "GND", "black"), ("OUT", "D1", "white")):
        wire((button, pin), (brain, to), color)
    plug(device(CHARGER, called="charger"), brain, {"USB": "USB", "GND": "GND USB"})
    edge = tub.bounding_box().max.Y + tape
    desk = Pos(0, edge + 5 + 200, 0) * Box(600, 400, 26)
    return [tub, lid, brain, button, Pos(0, edge, 0) * use("clip"), obstacle(add_color(desk, "#c9b79c"), "Your desk")]
