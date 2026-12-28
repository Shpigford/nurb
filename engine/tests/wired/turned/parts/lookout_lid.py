from nurb import *


@part
def lookout_lid():
    lid = Pos(0, 0, 1.5) * Box(80, 100, 3) - Pos(0, 20, 1.5) * Box(24, 13, 4)
    for x, y in ((-34, -44), (34, 44)):
        lid -= Pos(x, y, 1.5) * Cylinder(1.7, 4)
    return lid
