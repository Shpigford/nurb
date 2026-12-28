from nurb import *
from nurb.electronics import *

LEVER = component("Lever wire connector", pins={"1": pad(end="clamp"), "2": pad(end="clamp")}, same=[("1", "2")], sources=[("It only joins two wires", "no number from a maker")])


def screw(at):
    return made(at * (Pos(0, 0, 0.9) * Cylinder(2.4, 1.8) + Pos(0, 0, -4) * Cylinder(1.25, 8)), "bought", "M2.5 × 8 mm self-tapping screw")


@assembly
def street_light():
    """A box on the counter, and a case of its own at the roof of the mailbox: its switch lies on tape and never meets the lid."""
    seat = Pos(0, 0, 3)
    screws = device(known("screws"), seat * true_shape(known("screws")), called="screws", front="+Z", top="+Y")
    pico = device(known("pico"), seat * Pos(0, 0, 9.3) * true_shape(known("pico")), called="pico", front="+Z", top="+Y")
    counter = obstacle(Pos(0, 0, -10) * Box(200, 160, 20), "Your kitchen counter")
    mailbox = obstacle(Pos(260, 0, 95) * (Box(170, 222, 194) - Pos(0, -4, 0) * Box(166, 222, 190)), "Your mailbox")
    under = Pos(260, -60, 189) * Rot(0, 180, 0)
    tape = lambda at, x, y: made(at * Box(x, y, 1), "bought", "Double-sided tape, 40 mm piece")  # noqa: E731
    door = device(known("door"), under * Pos(0, -17, 3.4) * true_shape(known("door")), called="door", front="-Z")
    levers = [device(LEVER, under * Pos(x, 9, 6.6) * Box(13, 19, 8.4), called=f"connector_{n}", front="-Z") for n, x in ((1, -7.6), (2, 7.6))]
    wire((door, "A"), (levers[0], "1"), "white")
    wire((door, "B"), (levers[1], "1"), "white")
    wire((levers[0], "2"), (screws, "GP14 screw"), "red", signal="door")
    wire((levers[1], "2"), (screws, "GND screw"), "black")
    charger = device(known("charger"), called="charger")
    plug(charger, pico, {"USB": "USB", "GND": "USB GND"})
    runs(pico, "mail")
    return [counter, mailbox, use("tub"), made(Pos(30, 0, 3.4) * Box(12, 40, 2), "bought", "Removable mounting strip"), screws, pico, Pos(0, 0, 42.4) * Rot(180, 0, 0) * use("lid"), tape(Pos(260, -60, 189.5), 40, 30), under * use("street_case"),
            tape(under * Pos(0, -17, 2.8), 30, 12), door, *levers, under * Pos(0, 0, 14) * use("street_lid"), *(screw(under * Pos(x, 0, 16.4)) for x in (-24.5, 24.5))]
