from nurb import *


@part
def tray():
    plate = Pos(0, 0, 2) * Cylinder(55, 4)
    for x in (-8, 8):
        plate -= Pos(x, 0, 2) * Cylinder(1.6, 6)
    return plate
