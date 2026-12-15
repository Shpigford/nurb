from nurb import *


@part
def pocket(width=50.0, depth=32.0, height=12.0, wall=2.0):
    outer = Box(width, depth, height)
    cut = Pos(0, 0, wall / 2) * Box(width - 2 * wall, depth - 2 * wall, height + wall)
    return outer - cut
