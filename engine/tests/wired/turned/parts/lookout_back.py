from nurb import *


@part
def lookout_back():
    back = Pos(0, 1.5, 20) * Box(60, 3, 40)
    for x in (-23, 23):
        back -= Pos(x, 1.5, 20) * Rot(90, 0, 0) * Cylinder(1.7, 4)
    return back
