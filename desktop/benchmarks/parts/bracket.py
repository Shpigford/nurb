from nurb import *


@part
def bracket(hole_offset=0.0):
    base = Pos(0, 0, 2) * Box(80, 36, 4)
    back = Pos(0, 16, 14) * Box(80, 4, 20)
    body = base + back
    for x in (-26, 26):
        body -= Pos(x + hole_offset, -3, 2) * Cylinder(3, 6)
    return body
