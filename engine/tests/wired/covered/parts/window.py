from nurb import *

SEAT = (Align.CENTER, Align.CENTER, Align.MIN)


@part
def window():
    """Looks out through the floor, and its rim keeps it from falling through: it only comes in from the open side."""
    return Pos(0, 0, 2.8) * Cylinder(12, 2, align=SEAT) + Cylinder(7.8, 3, align=SEAT)
