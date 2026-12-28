from nurb import *


@part
def clip_case():
    """A hook over the top of a desk that is open below, for the button in it."""
    case = Pos(0, 12, 0) * Box(46, 24, 34) - Pos(0, 12, -3) * Box(32, 20, 34)
    case += Pos(0, 38, 15) * Box(46, 30, 4)
    for x in (-19.5, 19.5):
        case -= Pos(x, 12, -13) * Cylinder(1.25, 12)
    return case
