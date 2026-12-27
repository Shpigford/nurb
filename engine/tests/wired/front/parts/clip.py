from nurb import *


@part
def clip():
    """Hangs on the rim. The sensor goes down through it, and so does the end of the tube."""
    body = Pos(0, 4, 2.5) * Box(46, 20, 5) + Pos(0, -4, -8) * Box(30, 3, 20)
    return body - Pos(0, 8.5, 0) * Box(15, 3, 20) - Pos(16, 8.5, 0) * Cylinder(3.3, 20)
