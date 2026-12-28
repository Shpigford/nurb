from nurb import *


@part
def tub():
    return Pos(0, 0, 20) * Box(90, 90, 40) - Pos(0, 0, 22.4) * Box(85.2, 85.2, 40)
