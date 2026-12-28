from nurb import *


@part
def street_lid():
    lid = Pos(0, 0, 1.2) * Box(60, 56, 2.4)
    for x in (-24.5, 24.5):
        lid -= Pos(x, 0, 1.2) * Cylinder(1.5, 4)
    return lid
