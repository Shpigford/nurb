from math import pi

from nurb import *
from nurb.electronics import *

from system import *
from parts_used import *

STAND = Location(Plane((0, 0, 0), x_dir=(-1, 0, 0), z_dir=(0, 1, 0)))
POT_Y = 136.0
SAUCER = 6.0
JAR = (104.0, 66.0)
CABLE = 200.0       # both cables, by their maker


def pipe(points, r):
    path = Spline(*points)
    return sweep(Plane(path @ 0, z_dir=path % 0) * Circle(r), path=path)


def cable(points, r):
    path = Spline(*points)
    if path.length > CABLE:
        reject(f"a cable is {CABLE:g} mm long and has to go {path.length:.0f} mm here. Move the glass or the pot closer.", param="pot_height")
    return sweep(Plane(path @ 0, z_dir=path % 0) * Circle(r), path=path)


@assembly
def thirsty_plant(pot_height=120.0, jar_height=80.0):
    """A little face looks out of its own flower pot, in front of the plant. It drinks from a glass and shows when it is thirsty."""
    rim = SAUCER + pot_height
    outlet = rim - 11
    if outlet < jar_height + 5:
        reject(
            f"the tube ends {outlet:g} mm up and the glass is {jar_height:g} mm tall: water would keep running after the pump stops. "
            "Use a lower glass or a taller pot.", param="jar_height",
        )
    # everything in the glass has to fit in the saucer round the pot
    glass_ml = pi * 28**2 * (jar_height - 4) / 1000
    saucer_ml = pi * (87**2 - 48**2) * (22 - SAUCER) / 1000
    if glass_ml > saucer_ml:
        reject(f"the glass holds {glass_ml:.0f} ml and the saucer {saucer_ml:.0f} ml. Use a smaller glass or a bigger saucer.", param="jar_height")

    face = STAND * use("face")
    back = STAND * Pos(0, 0, D) * Rot(0, 180, 0) * use("back")
    little_pot = STAND * Pos(0, 0, -POT_D) * use("little_pot")
    board = device(CARRIER, STAND * add_color(expander(), "#1d2024"), called="expander", front="-Y", top="-X")
    brain = device(PICO, STAND * add_color(pico(), "#2f8f5b"), called="pico", front="-Y", top="-X")
    glass_y = FRONT - 11.0 - 4.0 - 0.3
    eyes = None
    for x in (-5.6, 5.6):
        eye = Pos(x, SCREEN_Y + 2.5, glass_y) * (Cylinder(3.4, 0.5, align=SEAT) - Pos(0, -1, 0) * Cylinder(1.4, 1, align=SEAT))
        eyes = eye if eyes is None else eyes + eye
    mouth = Pos(0, SCREEN_Y - 4.5, glass_y) * (Cylinder(2.7, 0.5, align=SEAT) - block(-4, 4, 0, 4, -1, 1))
    picture = add_color(add_color(screen() + eyes + mouth, "#16181c"), "#ffffff", eyes + mouth)
    face_screen = device(SCREEN, STAND * picture, called="screen", front="-Y", top="-X")
    charger = device(CHARGER, called="charger")      # nothing to draw: it is bought and plugged in
    # its plug, as big as a common one, in the Pico's port through the opening at the side, and its cable
    usb = STAND * block(26.9, 41, MIDDLE - 5.4, MIDDLE + 5.4, FRONT - 13.3 - 3.2, FRONT - 13.3 + 3.2)
    usb += pipe([(-41, FRONT - 13.3, MIDDLE), (-55, 5, MIDDLE - 2), (-66, 2, 40), (-78, 0, 10), (-100, -4, 1.8), (-150, -10, 1.8)], 1.7)

    # the plant
    pot = Pos(0, POT_Y, SAUCER) * (Cone(48, 60, pot_height - 34, align=SEAT) + Pos(0, 0, pot_height - 34) * Cylinder(65, 34, align=SEAT) - Pos(0, 0, 6) * Cylinder(44, pot_height, align=SEAT) - Pos(0, 0, pot_height - 45) * Cylinder(60, 60, align=SEAT))
    soil_ = Pos(0, POT_Y, SAUCER + 8) * Cylinder(43, pot_height - 50, align=SEAT) + Pos(0, POT_Y, SAUCER + pot_height - 43) * Cylinder(59.5, 13, align=SEAT)
    saucer = Pos(0, POT_Y, 0) * (Cylinder(90, 22, align=SEAT) - Pos(0, 0, SAUCER) * Cylinder(87, 22, align=SEAT))
    leaves = None
    for k, (turn, lean, long) in enumerate(((0, 25, 95), (75, 35, 80), (150, 22, 105), (220, 38, 78), (290, 28, 92))):
        blade = extrude(make_face(ThreePointArc((0, 0), (17, long * .6), (0, long)) + ThreePointArc((0, long), (-17, long * .6), (0, 0))), 1.4)
        blade = Pos(0, POT_Y + 14, rim - 32) * Rot(0, 0, turn) * Rot(90 - lean, 0, 0) * blade
        leaves = blade if leaves is None else leaves + blade

    # the glass, with the pump in it and its driver dry on the lid
    jx, jy = JAR
    glass = Pos(jx, jy, 0) * (Cylinder(31, jar_height, align=SEAT) - Pos(0, 0, 4) * Cylinder(28, jar_height, align=SEAT))
    lid = Pos(jx, jy, jar_height + 3) * Rot(180, 0, 0) * use("jar_lid")
    top = jar_height + 3
    hat = Pos(jx, jy + 4, top + 13) * Rot(180, 0, 0) * use("hat")
    pump = device(PUMP, add_color(Pos(jx, jy, 4) * (Pos(0, 0, 12) * Rot(90, 0, 0) * Cylinder(11.7, 40) + Pos(0, -14, 12) * Cylinder(3.5, 20, align=SEAT)), "#f1ecd9"), called="pump")
    driver = device(DRIVER, add_color(Pos(jx, jy + 4, top) * (Box(25.4, 17.7, 1.6, align=SEAT) + Pos(-8, 0, 1.6) * Box(8, 9, 5.6, align=SEAT) + Pos(8, 0, 1.6) * Box(7, 11, 5.6, align=SEAT)), "#23272d"), called="driver", front="+Z")
    clip = Location(Plane((0, POT_Y - 60, rim + 5), x_dir=(1, 0, 0), z_dir=(0, 0, -1))) * use("pot_clip")
    sensor_at = Pos(-10.8, POT_Y - 60 + 10.4, rim + 5)
    sensor = device(SOIL, add_color(sensor_at * (Pos(0, 0, -57) * Box(14, 1.6, 62, align=SEAT) + Pos(0, 0, 0.2) * Box(14, 7, 14, align=SEAT)), "#23272d"), called="soil", front="-Y")
    tube_at = (13.0, POT_Y - 60 + 11, outlet)
    tube = made(add_color(pipe([(jx, jy - 14, 34), (jx, jy - 17, jar_height + 25), (74, 74, rim + 36), (30, tube_at[1], rim + 34), (tube_at[0], tube_at[1], rim + 8), tube_at], 3.5), "#cfd8e0", clear=True), "bought", "Tube, 5 mm inside, cut from the meter that comes with the pump")

    # both cables start on the free pins behind the little pot
    row = PINS_Y
    soil_cable = device(SOIL_CABLE, cable([(-14, -9, row), (-26, -3, row), (-35, 0.5, row), (-42, 14, row + 12), (-26, D + 14, 90), (-13, sensor_at.position.Y - 6, rim + 24), (-10.8, sensor_at.position.Y, rim + 19.4)], 2.2), called="soil_cable")
    driver_cable = device(DRIVER_CABLE, cable([(6, -9, row), (26, -3, row), (35, 0.5, row), (46, 14, row + 8), (66, 48, top + 6), (jx - 21, jy + 4, top + 4)], 2.0), called="driver_cable")

    drink = Pos(jx, jy, 4) * Cylinder(27.8, (jar_height - 4) * 0.8, align=SEAT)
    # what the things around it are made of, for looks alone
    pot, saucer = add_color(pot, "#a9b7a2"), add_color(saucer, "#a9b7a2")
    soil_, leaves = add_color(soil_, "#6d6558"), add_color(leaves, "#5fa35a")
    glass, drink = add_color(glass, "#9cc3dc", clear=True), add_color(drink, "#58b4f0", clear=True)

    # in the order hands do it: Assemble keeps this order
    plug(brain, board, {p: p for p in (*POWER, *GP)}, how="Press the Pico into the two rows in the middle, its USB socket at the end marked VBUS")
    plug(
        face_screen, board, {"VSYS": "VSYS a", "GND": "GND a", **{p: f"{gp} a" for p, gp in {**SCREEN_PINS, **KEYS}.items()}},
        how="Press the screen onto the two rows right of the Pico, its stick at the same end as the USB socket",
        signals={**{p: f"screen_{p.lower()}" for p in SCREEN_PINS}, **{p: f"button_{p.lower()}" for p in "ABXY"}, "UP": "stick_up", "DOWN": "stick_down", "LEFT": "stick_left", "RIGHT": "stick_right", "CTRL": "stick_press"},
    )
    plug(sensor, soil_cable, {c: f"{c} plug" for c in ("black", "red", "white", "green")}, how="Push the plug all the way in. It fits only one way")
    wire((soil_cable, "black"), (board, "GND by GP5"), "black", how="push it onto the GND pin right after GP5", through=little_pot)
    wire((soil_cable, "red"), (board, "3V3 b"), "red", how="push it onto the pin next to 3V3", through=little_pot)
    wire((soil_cable, "white"), (board, "GP4 b"), "white", signal="soil_data", how="push it onto the pin next to GP4", through=little_pot)
    wire((soil_cable, "green"), (board, "GP5 b"), "green", signal="soil_clock", how="push it onto the pin next to GP5", through=little_pot)
    plug(driver, driver_cable, {"GND": "black plug", "VIN": "red plug", "SIG": "white plug"}, how="Push the plug all the way in. It fits only one way")
    wire((driver_cable, "black"), (board, "GND by GP22"), "black", how="push it onto the GND pin right after GP22", through=little_pot)
    wire((driver_cable, "red"), (board, "VBUS b"), "red", how="push it onto the pin next to VBUS", through=little_pot)
    wire((driver_cable, "white"), (board, "GP22 b"), "white", how="push it onto the pin next to GP22", through=little_pot)
    wire((pump, "red"), (driver, "OUT+"), "red", how="open the clamp with its screw, put the wire in, and close it", through=lid)
    wire((pump, "black"), (driver, "OUT-"), "black", how="open the clamp with its screw, put the wire in, and close it", through=lid)
    plug(charger, brain, {"USB": "USB", "GND": "USB GND"}, how="It has to give 5 V and 2.5 A")
    runs(brain, "thirsty", most={"pump": (3, 6)}, says={"happy": "The soil is wet enough, so the pump rests.", "thirsty": "The plant would like a drink.", "drinking": "The plant is getting a drink.", "stopped for today": "It has had all the water it may get for today."})
    water(pump, holds=("glass", glass_ml), catches=("saucer", saucer_ml))
    return [
        face, back, little_pot, lid, hat, clip, board, brain, face_screen, pump, driver, sensor, soil_cable, driver_cable, tube,
        obstacle(add_color(usb, "#15181c"), "The USB cable"), obstacle(pot, "Your pot"), obstacle(soil_, "Soil"), obstacle(saucer, "Your saucer"), obstacle(glass, "A drinking glass"), obstacle(drink, "Water"), obstacle(leaves, "Your plant"),
    ]
