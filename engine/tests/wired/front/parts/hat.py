from nurb import *


@part
def hat():
    return Pos(0, 0, 6) * Box(34, 24, 12) - Pos(0, 0, 4) * Box(27, 19, 12)
