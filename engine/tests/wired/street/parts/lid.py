from nurb import *


@part
def lid():
    return Pos(0, 0, 1.2) * Box(84, 76, 2.4) + Pos(0, 0, 4) * Box(78.6, 70.6, 4) - Pos(0, 0, 5) * Box(74, 66, 6)
