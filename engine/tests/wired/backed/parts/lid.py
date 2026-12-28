from nurb import *


@part
def lid(width=90.0, depth=70.0, shelf=False):
    """Posts under it carry the board. A shelf over them would leave no way for a screwdriver."""
    body = Pos(0, 0, 1.2) * Box(width, depth, 2.4)
    for x in (-20, 20):
        body += Pos(x, 0, -3) * Box(8, 8, 6)
    if shelf:
        body += Pos(0, 0, -20) * Box(60, 30, 2) + Pos(0, 14, -10) * Box(60, 2, 20)
    return body
