from nurb import *


@part
def face():
    """A case that is open at the back, with posts for the board."""
    case = Pos(0, 0, 18) * Box(70, 80, 36) - Pos(0, 0, 20) * Box(64, 74, 36)
    for x in (-19, 19):
        for y in (-28, 28):
            case += Pos(x, y, 6) * Cylinder(3, 8)
    return case - Pos(35, 0, 22) * Box(20, 14, 10)
