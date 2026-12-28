from nurb import *


@part
def lookout_head():
    """Open to the back, with the eyes in it."""
    head = Pos(0, 0, 20) * Box(60, 30, 40) - Pos(0, 3, 20) * Box(52, 30, 36) - Pos(0, 0, 1) * Cylinder(4, 4) - Pos(0, 0, 39) * Cylinder(4, 6)
    for x in (-23, 23):
        head += Pos(x, 5, 20) * Box(8, 20, 8)
        head -= Pos(x, 10, 20) * Rot(90, 0, 0) * Cylinder(1.25, 12)
    return head
