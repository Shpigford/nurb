from nurb import *
from nurb.electronics import *


def screw(at):
    """Its head on top, and 8 mm down from there."""
    return made(at * (Pos(0, 0, 1) * Cylinder(2.8, 2) + Pos(0, 0, -4) * Cylinder(1.4, 8)), "bought", "M3 x 8 mm Phillips pan-head self-tapping screw")


@assembly
def lookout(over=True):
    """A servo turns a head that is a small case of its own: two halves, and a sensor in it."""
    box, lid = use("lookout_box"), Pos(0, 0, 40) * use("lookout_lid")
    head, back = Pos(0, 20, 52) * use("lookout_head"), Pos(0, 35, 52) * use("lookout_back")
    base = device(known("screws"), Pos(0, -20, 8) * true_shape(known("screws")), called="terminals", front="+Z", top="+Y")
    pico = device(known("pico"), Pos(0, -20, 18.1) * Box(21, 51, 1.6), called="pico", front="+Z", top="+Y")
    eyes = device(known("distance"), Pos(0, 21, 76) * Rot(90, 0, 0) * true_shape(known("distance")), called="eyes", front="-Y")
    motor = device(known("servo"), Pos(0, 20, 30) * Box(22.8, 12.2, 26), called="servo", front="-Y", top="+Z")
    charger = device(known("charger"), called="charger")
    chain(pico, base, eyes)
    lead = device(known("servo_cable"), called="adapter")
    plug(lead, motor, {"black plug": "brown", "red plug": "red", "white plug": "yellow"})
    for color, screw_, more in (("red", "VSYS", {}), ("black", "GND", {}), ("white", "GP16", {"signal": "servo"})):
        wire((lead, color), (base, f"{screw_} screw"), color, **more)
    plug(charger, pico, {"USB": "USB", "GND": "USB GND"})
    runs(pico, "look_round")
    servo_arm(motor, head, at=90, to=150, over=over)
    hat = Pos(0, 20, 90) * use("lookout_hat")
    screws = [screw(Pos(x, y, 43)) for x, y in ((-34, -44), (34, 44))] + [screw(Pos(x, 38, 72) * Rot(-90, 0, 0)) for x in (-23, 23)]
    return [box, lid, head, back, hat, base, pico, eyes, motor, *screws]
