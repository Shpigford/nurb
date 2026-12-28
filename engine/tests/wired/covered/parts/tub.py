from nurb import *

SEAT = (Align.CENTER, Align.CENTER, Align.MIN)


@part
def tub(width=94.0, depth=66.0, height=40.0):
    """Two posts carry the board, high over what lies on the floor, and the floor has a window."""
    body = Box(width, depth, height, align=SEAT) - Pos(0, 0, 2.8) * Box(width - 4.8, depth - 4.8, height, align=SEAT)
    for x in (-36, -12):
        body += Pos(x, 0, 2.6) * Box(4, 14, 21.4, align=SEAT)
    return body - Pos(19, 0, 0) * Cylinder(8, 20)
