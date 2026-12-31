"""A box with everything electric in its tub, and nothing but a printed key in its lid."""
from nurb import *
from nurb.electronics import *

SAID = [("made up", "from the test")]
BRAIN = component("Small board", {"USB": need(5.0, end="usb-c"), "GND USB": ground(end="usb-c"), "3V": supply(3.3, gives=200, fed=["USB"], end="pin"), "GND": ground(end="pin"), "D1": io(3.3, code="board.D1", end="pin")}, SAID)
BUTTON = component("Button board", {"V+": need(3.3, end="pin"), "GND": ground(end="pin"), "OUT": out(3.3, end="pin")}, SAID)
CHARGER = component("USB charger", {"USB": supply(5.0, gives=1000, end="usb-c"), "GND": ground(end="usb-c")}, SAID)


@assembly
def timer():
    brain = device(BRAIN, Pos(-22, 0, 10.8) * Box(40, 25, 1.6), called="brain", front="+Z", top="+Y")
    button = device(BUTTON, Pos(20, 0, 28.8) * Box(25, 18, 1.6), called="button", front="+Z", top="+Y")
    for pin, to, color in (("V+", "3V", "red"), ("GND", "GND", "black"), ("OUT", "D1", "white")):
        wire((button, pin), (brain, to), color)
    plug(device(CHARGER, called="charger"), brain, {"USB": "USB", "GND": "GND USB"})
    return [use("tub"), Pos(0, 0, 40) * use("lid"), Pos(20, 0, 34.8) * use("key"), brain, button]
