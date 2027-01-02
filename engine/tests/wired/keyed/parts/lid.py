from nurb import *

SEAT = (Align.CENTER, Align.CENTER, Align.MIN)


@part
def lid(width=100.0, depth=70.0):
    """A hole for the key."""
    return Box(width, depth, 2.4, align=SEAT) - Pos(20, 0, 0) * Cylinder(8.3, 20)
