from nurb import *
from nurb.electronics import *


@assembly
def scale_tray():
    """A box on the table, and on it a load cell, a spacer, a tray with two screws from above, and somebody's jar."""
    seat = Pos(0, 0, 2.4)
    screws = device(known("screws"), seat * true_shape(known("screws")), called="screws", front="+Z", top="+Y")
    pico = device(known("pico"), seat * Pos(0, 0, 9.3) * true_shape(known("pico")), called="pico", front="+Z", top="+Y")
    table = obstacle(Pos(0, 0, -10) * Box(260, 260, 20), "Your table")
    jar = obstacle(Pos(0, 0, 123.2) * (Cylinder(45, 120) - Pos(0, 0, 4) * Cylinder(41, 120)), "Your cookie jar")
    chain(pico, screws)
    cell = device(known("load_cell"), Pos(0, 0, 48.8) * Box(75, 12.7, 12.7), called="cell", front="+Z", top="+Y")
    charger = device(known("charger"), called="charger")
    plug(charger, pico, {"USB": "USB", "GND": "USB GND"})
    runs(pico, "guard")
    fixings = [made(Pos(x, 0, 63.2) * (Pos(0, 0, 0.9) * Cylinder(2.6, 1.8) + Pos(0, 0, -7) * Cylinder(1.4, 14)), "bought", "M3 × 14 mm Phillips pan-head screw") for x in (-8, 8)]
    return [table, jar, use("tub"), screws, pico, Pos(0, 0, 40) * use("lid"), cell, Pos(0, 0, 55.2) * use("spacer"), Pos(0, 0, 59.2) * use("tray"), *fixings]
