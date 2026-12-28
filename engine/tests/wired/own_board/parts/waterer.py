"""The plant that waters itself, with a circuit board of its own in place of the six loose wires."""
from nurb import *
from nurb.electronics import *
from nurb.electronics import over_board, own_board

from sizes import *

PICO, DRIVER_KIND, DRIVER_CABLE, PUMP, SOIL, CHARGER = (known(name) for name in ("pico", "driver", "driver_cable", "pump", "soil", "charger"))


def pipe(points, r):
    path = Spline(*points)
    return sweep(Plane(path @ 0, z_dir=path % 0) * Circle(r), path=path)


@assembly
def waterer(pot_height=130.0, glass_height=80.0):
    plant = potted_plant(at=(0, 150), pot_height=pot_height)
    glass = glass_of_water(at=(122, 80), height=glass_height, across=62)
    box, lid = use("tub"), Pos(0, 0, HEIGHT + 2.4) * Rot(180, 0, 0) * use("lid")
    pico = device(PICO, Pos(*UNDER) * Rot(0, 0, -90) * over_board(BOARD, POST) * true_shape(PICO), called="pico", front="+Z", top="+Y")
    driver = device(DRIVER_KIND, Pos(*DRIVER, FLOOR + POST) * true_shape(DRIVER_KIND), called="driver", front="+Z", top="+Y")
    cable, charger = device(DRIVER_CABLE, called="cable"), device(CHARGER, called="charger")
    soil = device(SOIL, Pos(0, 150 - plant.radius * 0.6, plant.soil - 58) * Box(23, 1.6, 98, align=(Align.CENTER, Align.CENTER, Align.MIN)), called="soil", front="-Y", top="+Z")
    pump = device(PUMP, Pos(122, 80, glass.floor + 11.8) * Rot(90, 0, 0) * Cylinder(11.7, 44), called="pump")
    end = (28, 150 - plant.radius * 0.5)
    tube = made(add_color(pipe([(122, 80, 27), (122, 80, glass.rim + 22), (80, 100, plant.rim + 26), (*end, plant.rim + 16), (*end, plant.soil + 12)], 3.5), "#cfd8e0", clear=True), "bought", "Tube, cut from the meter that comes with the pump")

    plug(cable, driver, {"red plug": "VIN", "black plug": "GND", "white plug": "SIG"})
    wire((cable, "red"), (pico, "VSYS"), "red")
    wire((cable, "black"), (pico, "GND"), "black")
    wire((cable, "white"), (pico, "GP15"), "white")
    wire((soil, "VCC"), (pico, "3V3"), "red")
    wire((soil, "GND"), (pico, "GND"), "black")
    wire((soil, "AOUT"), (pico, "GP26"), "blue", signal="soil")
    wire((pump, "red"), (driver, "OUT+"), "red")
    wire((pump, "black"), (driver, "OUT-"), "black")
    plug(charger, pico, {"USB": "USB", "GND": "USB GND"})
    board = own_board(pico, soil, cable, size=BOARD)
    runs(pico, "waterer", most={"pump": (2, 6)})
    water(pump, holds=("glass", glass.ml), catches=("saucer", plant.saucer_ml))
    room(pico, "above", 30, "For the USB plug", wide=11)
    return [box, lid, pico, board, driver, soil, pump, tube, *plant, *glass]
