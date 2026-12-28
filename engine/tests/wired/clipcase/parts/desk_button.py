"""A box that hangs at a desk by a clip that is a small case of its own, with the button in it."""
from nurb import *
from nurb.electronics import *

SAID = [("made up", "from the test")]
BRAIN = component("Small board", {"USB": need(5.0, end="usb-c"), "GND USB": ground(end="usb-c"), "3V": supply(3.3, gives=200, fed=["USB"], end="pin"), "GND": ground(end="pin"), "D1": io(3.3, code="board.D1", end="pin")}, SAID)
BUTTON = component("Button board", {"V+": need(3.3, end="pin"), "GND": ground(end="pin"), "OUT": out(3.3, end="pin")}, SAID)
CHARGER = component("USB charger", {"USB": supply(5.0, gives=1000, end="usb-c"), "GND": ground(end="usb-c")}, SAID)


@assembly
def desk_button(tape=2.0):
    tub, lid = Pos(0, 0, -20) * use("tub"), Pos(0, 0, 20) * use("lid")
    edge = tub.bounding_box().max.Y + tape
    brain = device(BRAIN, Pos(-24, 0, 4.8) * Box(21, 51, 1.6), called="brain", front="+Z", top="+Y")
    button = device(BUTTON, Pos(0, edge + 12, 0) * Box(25, 18, 1.6), called="button", front="-Z", top="+Y")
    for pin, to, color in (("V+", "3V", "red"), ("GND", "GND", "black"), ("OUT", "D1", "white")):
        wire((button, pin), (brain, to), color)
    plug(device(CHARGER, called="charger"), brain, {"USB": "USB", "GND": "GND USB"})
    desk = Pos(0, edge + 24 + 200, 0) * Box(600, 400, 26)
    screws = [made(Pos(x, edge + 12, -20) * Rot(180, 0, 0) * (Pos(0, 0, 1) * Cylinder(2.8, 2) + Pos(0, 0, -4) * Cylinder(1.4, 8)), "bought", "M3 x 8 mm Phillips pan-head self-tapping screw") for x in (-19.5, 19.5)]
    return [tub, lid, brain, button, Pos(0, edge, 0) * use("clip_case"), Pos(0, edge, 0) * use("clip_cover"), *screws, obstacle(add_color(desk, "#c9b79c"), "Your desk")]
