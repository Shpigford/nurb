from nurb import *
from nurb.electronics import *
from math import pi

from system import *
from parts_used import *

POT_Y = 166.0
SAUCER = 6.0
JAR = (118.0, 112.0)


def pipe(points, r):
    path = Spline(*points)
    return sweep(Plane(path @ 0, z_dir=path % 0) * Circle(r), path=path)


@assembly
def thirsty_plant(pot_height=120.0, jar_height=80.0):
    """A little face on the desk in front of the plant. It drinks from a glass and shows when it is thirsty."""
    rim = SAUCER + pot_height
    outlet = rim - 11
    if outlet < jar_height + 5:
        reject(
            f"the tube ends {outlet:g} mm up and the glass is {jar_height:g} mm tall: water would keep running after the pump stops. "
            "Use a lower glass or a taller pot.", param="jar_height",
        )
    # what can come out of the glass has to fit in the saucer round the pot
    glass_ml = pi * 28**2 * (jar_height - 4) / 1000
    saucer_ml = pi * (87**2 - 48**2) * (22 - SAUCER) / 1000
    if glass_ml > saucer_ml:
        reject(f"the glass holds {glass_ml:.0f} ml and the saucer {saucer_ml:.0f} ml. Use a smaller glass or a bigger saucer.", param="jar_height")
    face = PRINTS.inverse() * use("face")
    back = Rot(-90, 0, 0).inverse() * use("back")
    # what the program shows when all is well, on the real board
    smile = make_face(Polyline((-2.6, -4.5), (2.6, -4.5), (1.8, -6.4), (0, -7.1), (-1.8, -6.4), close=True))
    happy = [(Pos(x, 2.5) * Circle(3.6), "#ffffff") for x in (-6, 5.6)] + [(Pos(x, 3.5) * Circle(1.5), "#16181c") for x in (-5, 6.6)] + [(Pos(-0.2, 0) * smile, "#ff8fa3")]
    clue = device(CLUE, CLUE_AT * true_shape(known("clue"), screen=[(Rot(0, 0, 180) * one, color) for one, color in happy]), called="clue", front="-Y", top="-Z")
    pump_board = device(BUCKAROO, BUCKAROO_AT * true_shape(known("buckaroo")), called="buckaroo", front="-Y", top="-Z")
    charger = device(CHARGER, called="charger")      # nothing to draw: it is bought and plugged in
    # its cable, straight down inside and out low at the back
    usb = power_cable(charger, clue, away="-X", via=[(0, D + 24, 4.4)])
    # the plant
    pot = Pos(0, POT_Y, SAUCER) * (Cone(48, 60, pot_height - 34, align=SEAT) + Pos(0, 0, pot_height - 34) * Cylinder(65, 34, align=SEAT) - Pos(0, 0, 6) * Cylinder(44, pot_height, align=SEAT) - Pos(0, 0, pot_height - 45) * Cylinder(60, 60, align=SEAT))
    soil = Pos(0, POT_Y, SAUCER + 8) * Cylinder(43, pot_height - 50, align=SEAT) + Pos(0, POT_Y, SAUCER + pot_height - 43) * Cylinder(59.5, 13, align=SEAT)
    saucer = Pos(0, POT_Y, 0) * (Cylinder(90, 22, align=SEAT) - Pos(0, 0, SAUCER) * Cylinder(87, 22, align=SEAT))
    # The glass with the pump in it
    jx, jy = JAR
    glass = Pos(jx, jy, 0) * (Cylinder(31, jar_height, align=SEAT) - Pos(0, 0, 4) * Cylinder(28, jar_height, align=SEAT))
    lid = Pos(jx, jy, jar_height + 3) * Rot(180, 0, 0) * use("jar_lid", mouth=56.0)
    pump = device(PUMP, Pos(jx, jy, 4) * Rot(0, 0, 90) * true_shape(known("pump_3v")), called="pump")
    clip = Location(Plane((60, POT_Y, rim + 5), x_dir=(0, 1, 0), z_dir=(0, 0, -1))) * use("pot_clip")
    tube = made(add_color(pipe([(jx, jy - 14, 27.5), (jx, jy - 14, jar_height + 25), (92, 143, rim + 42), (52, POT_Y, rim + 30), (49.5, POT_Y, rim + 5), (49.5, POT_Y, outlet)], 3.9), "#cfd8e0", clear=True), "bought", "Soft tube, 6 mm inside, 30 cm")
    sensor = device(SOIL, add_color(Pos(60 - 21.8, POT_Y, rim + 16 - 98) * Box(1.6, 23, 98, align=SEAT), "#23272d"), called="soil", front="+X")
    leaves = None
    for k, (turn, lean, long) in enumerate(((0, 25, 95), (75, 35, 80), (150, 22, 105), (220, 38, 78), (290, 28, 92))):
        blade = Pos(0, 0, 0) * extrude(make_face(ThreePointArc((0, 0), (17, long * .6), (0, long)) + ThreePointArc((0, long), (-17, long * .6), (0, 0))), 1.4)
        blade = Pos(-8, POT_Y, rim - 32) * Rot(0, 0, turn) * Rot(90 - lean, 0, 0) * blade
        leaves = blade if leaves is None else leaves + blade
    drink = Pos(jx, jy, 4) * Cylinder(27.8, (jar_height - 4) * 0.8, align=SEAT)
    # what the things around it are made of, for looks alone
    pot, saucer = add_color(pot, "#a9b7a2"), add_color(saucer, "#a9b7a2")
    soil, leaves = add_color(soil, "#6d6558"), add_color(leaves, "#5fa35a")
    glass, drink = add_color(glass, "#9cc3dc", clear=True), add_color(drink, "#58b4f0", clear=True)
    # in the order hands do it: Assemble keeps this order
    plug(clue, pump_board, {"0": "0", "1": "1", "2": "2", "3V": "3V", "GND": "GND"}, how="Lay the CLUE on the five posts and put in the five screws")
    wire((sensor, "GND"), (clue, "GND"), "black", how="under the screw", through=back)
    wire((sensor, "VCC"), (clue, "3V"), "red", how="under the screw", through=back)
    wire((sensor, "AOUT"), (clue, "1"), "yellow", signal="soil", how="under the screw", through=back)
    wire((pump, "red"), (pump_board, "MOTOR+"), "red", how="press the tab, push the wire in", through=back)
    wire((pump, "black"), (pump_board, "MOTOR-"), "black", how="press the tab, push the wire in", through=back)
    plug(charger, clue, {"USB": "USB", "GND": "GND"}, how="Any USB charger will do", through=back)  # its port is inside, so the cable goes in before the box is closed
    runs(clue, "thirsty", most={"pump": (3, 6)}, says={"happy": "The soil is wet enough, so the pump rests.", "thirsty": "The plant would like a drink.", "drinking": "The plant is getting a drink.", "stopped for today": "It has had all the water it may get for today."})
    water(pump, holds=("glass", glass_ml), catches=("saucer", saucer_ml))
    room(clue, "behind", 12, "For the cables", at=(38, 6))
    return [
        face, back, lid, clip, clue, pump_board, pump, tube, sensor,
        usb, obstacle(pot, "Your pot"), obstacle(soil, "Soil"), obstacle(saucer, "Your saucer"), obstacle(glass, "A drinking glass"), obstacle(drink, "Water"), obstacle(leaves, "Your plant"),
    ]
