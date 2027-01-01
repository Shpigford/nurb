from nurb import *

SEAT = (Align.CENTER, Align.CENTER, Align.MIN)


@part
def tub(width=100.0, depth=70.0, height=40.0):
    """Posts carry both boards."""
    body = Box(width, depth, height, align=SEAT) - Pos(0, 0, 2.4) * Box(width - 4.8, depth - 4.8, height, align=SEAT)
    for x, tall in ((-38, 7.6), (-6, 7.6), (11, 25.6), (29, 25.6)):
        body += Pos(x, 0, 2.4) * Box(5, 14, tall, align=SEAT)
    return body
