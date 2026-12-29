from nurb import *
from nurb.electronics import *

HIGH = 130


@assembly
def plant_face():
    """A sign that stands in the flower pot on the sensor at its back."""
    front = Pos(0, 0, HIGH) * Rot(90, 0, 0)
    seat = front * Rot(0, 180, 0)
    pot = Pos(0, 45, 40) * (Cylinder(50, 80) - Pos(0, 0, 6) * Cylinder(46, 80))
    shown = [obstacle(add_color(pot, "#C56039"), "Terracotta pot"), obstacle(add_color(Pos(0, 45, 40) * Cylinder(46, 68), "#503428"), "Potting soil"),
             obstacle(Pos(0, 45, -4) * Box(300, 300, 8), "Table")]
    board = seat * Pos(0, 0, 10) * Rot(0, 0, 90)
    screws = device(known("screws"), board * true_shape(known("screws")), called="screws", front="+Y", top="+X")
    pico = device(known("pico"), board * Pos(0, 0, 10.1) * true_shape(known("pico")), called="pico", front="+Y", top="+X")
    sensor = device(known("soil"), front * Pos(0, -57, -33.2) * true_shape(known("soil")), called="soil", front="-Y", top="+Z")
    charger = device(known("charger"), called="charger")
    tape = made(Pos(0, 34.6, HIGH - 23) * Box(20, 1.6, 24), "bought", "Double-sided foam tape")
    chain(pico, screws)
    wire((sensor, "VCC"), (screws, "3V3 screw"), "red")
    wire((sensor, "GND"), (screws, "GND screw"), "black")
    wire((sensor, "AOUT"), (screws, "GP26 screw"), "yellow", signal="soil")
    plug(charger, pico, {"USB": "USB", "GND": "USB GND"})
    return [seat * use("face"), front * Pos(0, 0, -39) * use("back"), screws, pico, sensor, tape, *shown]
