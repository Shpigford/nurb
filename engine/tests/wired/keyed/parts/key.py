from nurb import *

SEAT = (Align.CENTER, Align.CENTER, Align.MIN)


@part
def key():
    """Its rim is wider than the hole, so it goes in from the inside of the lid."""
    return Cylinder(12, 5, align=SEAT) + Cylinder(8, 7.6, align=SEAT)
