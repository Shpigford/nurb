from nurb import *


@part
def dock():
    base = Pos(0, 0, 3) * Box(84, 44, 6)
    for x in (-34, 34):
        for y in (-16, 16):
            base -= Pos(x, y, 3) * Cylinder(2.4, 8)
    return base - Pos(0, -22, 3) * Cylinder(5, 8)
