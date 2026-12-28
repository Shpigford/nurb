from nurb import *


@part
def lookout_hat():
    """It sits on the head alone, with a pin in the hole that the smallest screw goes in through."""
    return Pos(0, 0, 3.5) * Cylinder(8, 3) + Pos(0, 0, 1) * Cylinder(3.8, 4)
