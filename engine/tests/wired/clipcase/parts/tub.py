from nurb import *

SEAT = (Align.CENTER, Align.CENTER, Align.MIN)


@part
def tub(width=94.0, depth=66.0, height=40.0):
    body = Box(width, depth, height, align=SEAT) - Pos(0, 0, 2.8) * Box(width - 4.8, depth - 4.8, height, align=SEAT)
    for x, high in ((-24, 24.0), (19, 7.0)):
        body += Pos(x, 0, 2.6) * Box(12, 14, high - 2.6, align=SEAT)
    return body
