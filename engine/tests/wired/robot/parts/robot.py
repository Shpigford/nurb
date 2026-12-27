from nurb import *
from nurb.electronics import *
from bought import *


@assembly
def robot():
    driver = device(DRIVER, Pos(0, 0, 140) * Box(62.23, 25.4, 3), called="driver")
    power = device(POWER, Pos(0, 60, 140) * Box(34, 22, 14), called="power")
    legs = []
    for n, name in enumerate(("front left", "front right", "back left", "back right")):
        leg = Pos(100 * n, 0, 0) * use("leg")
        leg.label = name
        legs.append(leg)
    for n, (leg, joint) in enumerate((leg, joint) for leg in legs for joint in ("hip", "knee", "ankle")):
        plug(leg, driver, {f"{joint}.SIG": f"S{n}", f"{joint}.V+": f"{n}+", f"{joint}.GND": f"{n}-"}, how="push the plug on")
    wire((power, "+"), (driver, "V+"), "red")
    wire((power, "+"), (driver, "VCC"), "red")
    wire((power, "-"), (driver, "GND"), "black")
    return [driver, power, *legs]
