from nurb import *

SEAT = (Align.CENTER, Align.CENTER, Align.MIN)


@part
def lid(width=94.0, depth=66.0):
    return Box(width + 4, depth + 4, 2.6, align=SEAT)
