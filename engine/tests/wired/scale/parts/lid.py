from nurb import *


@part
def lid():
    return Pos(0, 0, 1.2) * Box(90, 90, 2.4)
