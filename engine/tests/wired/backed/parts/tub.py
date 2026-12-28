from nurb import *

SEAT = (Align.CENTER, Align.CENTER, Align.MIN)


@part
def tub(width=90.0, depth=70.0, height=40.0):
    """A window in the floor for the button, and two posts beside it that carry its bar."""
    body = Box(width, depth, height, align=SEAT) - Pos(0, 0, 2.4) * Box(width - 4.8, depth - 4.8, height, align=SEAT) - Cylinder(6, 20)
    for x in (-22, 22):
        body += Pos(x, 0, 2.4) * Box(8, 8, 9.6, align=SEAT)
    return body
