"""Two boards in one box that only wires join: the one with the code, and the driver of a pump."""
from nurb import *
from nurb.electronics import *

SAID = [("made up", "from the test")]
BRAIN = component("Small board", {"USB": need(5.0, end="usb-c"), "GND USB": ground(end="usb-c"), "5V": supply(5.0, gives=500, fed=["USB"], end="pin"), "GND": ground(end="pin"), "D1": io(3.3, code="board.D1", end="pin")}, SAID)
DRIVER = component("Pump driver", {"V+": need(5.0, end="pin"), "GND": ground(end="pin"), "IN": io(3.3, high=5, end="pin")}, SAID)
CHARGER = component("USB charger", {"USB": supply(5.0, gives=1000, end="usb-c"), "GND": ground(end="usb-c")}, SAID)


@assembly
def waterer():
    tub, lid = use("tub"), Pos(0, 0, 40) * use("lid")
    brain = device(BRAIN, Pos(-24, 0, 24.8) * Box(21, 51, 1.6), called="brain", front="+Z", top="+Y")
    driver = device(DRIVER, Pos(19, 0, 7.8) * Box(25, 18, 1.6), called="driver", front="+Z", top="+Y")
    for pin, to, color in (("V+", "5V", "red"), ("GND", "GND", "black"), ("IN", "D1", "white")):
        wire((driver, pin), (brain, to), color)
    plug(device(CHARGER, called="charger"), brain, {"USB": "USB", "GND": "GND USB"})
    return [tub, lid, brain, driver]
