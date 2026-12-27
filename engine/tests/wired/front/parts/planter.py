from nurb import *
from nurb.electronics import *
from bought import *

SEAT = (Align.CENTER, Align.CENTER, Align.MIN)


def tube(points, r):
    path = Spline(*points)
    return sweep(Plane(path @ 0, z_dir=path % 0) * Circle(r), path=path)


@assembly
def planter():
    # The box stands on z 0 and looks to -y. Its boards go in from behind, and the wires come out at the front.
    face = Pos(0, 10, 0) * use("face")
    board = device(BRAIN, Pos(0, 12, 35) * Box(50, 2, 60), called="brain")
    back = Pos(0, 21.2, 0) * use("back")
    front = Pos(0, -6, 0) * use("front")
    charger = device(CHARGER, called="charger")
    pot = Pos(0, 90, 0) * (Cylinder(50, 90, align=SEAT) - Pos(0, 0, 5) * Cylinder(46, 90, align=SEAT))
    soil = Pos(0, 90, 5) * Cylinder(45.5, 60, align=SEAT)
    # Somebody's saucer touches the box, which means nothing.
    saucer = Pos(0, 90, -6) * Cylinder(66.8, 6, align=SEAT)
    glass = Pos(110, 60, 0) * (Cylinder(31, 80, align=SEAT) - Pos(0, 0, 4) * Cylinder(28, 80, align=SEAT))
    clip = Pos(0, 42, 90) * use("clip")
    sensor = device(SENSOR, Pos(0, 50.5, 80) * Box(14, 2, 80), called="soil")
    cable = device(CABLE, tube([(20, -4, 20), (40, 10, 40), (30, 30, 130), (0, 50.5, 121.5)], 1.5), called="cable")
    pump = device(PUMP, Pos(110, 60, 4) * (Pos(0, 0, 12) * Rot(90, 0, 0) * Cylinder(11, 34) + Pos(0, -10, 12) * Cylinder(3, 20, align=SEAT)), called="pump")
    lid = Pos(110, 60, 80) * use("jar_lid")
    driver = device(DRIVER, Pos(110, 72, 83) * Box(25, 18, 7, align=SEAT), called="driver")
    hat = Pos(110, 72, 83) * use("hat")
    hose = made(tube([(110, 50, 36), (110, 50, 105), (60, 50, 130), (16, 50.5, 110), (16, 50.5, 88)], 3), "bought", "Tube, 5 mm inside, cut from the meter that comes with the pump")
    plug(sensor, cable, {c: f"{c} plug" for c in ("black", "red", "white")}, how="Push the plug in until it clicks")
    wire((cable, "black"), (board, "GND"), "black", through=front)
    wire((cable, "red"), (board, "3V"), "red", through=front)
    wire((cable, "white"), (board, "A0"), "white", signal="soil", through=front)
    wire((driver, "VIN"), (board, "3V"), "red", through=front)
    wire((driver, "GND"), (board, "GND"), "black", through=front)
    wire((driver, "SIG"), (board, "D1"), "yellow", through=front)
    wire((pump, "red"), (driver, "OUT+"), "red", through=lid)
    wire((pump, "black"), (driver, "OUT-"), "black", through=lid)
    plug(charger, board, {"USB": "USB", "GND": "GND"})
    return [
        front, back, face, hat, lid, clip, board, sensor, cable, pump, driver, hose,
        obstacle(pot, "Your pot"), obstacle(soil, "Soil"), obstacle(saucer, "Your saucer"), obstacle(glass, "A drinking glass"),
    ]
