from nurb import *


@part
def tub():
    return Pos(0, 0, 20) * Box(84, 76, 40) - Pos(0, 0, 22.4) * Box(79.2, 71.2, 40)
