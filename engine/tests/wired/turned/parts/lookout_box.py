from nurb import *


@part
def lookout_box():
    box = Pos(0, 0, 20) * Box(80, 100, 40) - Pos(0, 0, 22) * Box(76, 96, 40)
    for x, y in ((-34, -44), (34, 44)):
        box += Pos(x, y, 20) * Cylinder(4, 40)
        box -= Pos(x, y, 36) * Cylinder(1.25, 12)
    return box
