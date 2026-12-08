from nurb import *


@part
def thread_plug(diameter=10.0, length=12.0, head=6.0):
    """A hex-headed threaded plug, printed head down, to try in the fit test's holes.

    diameter: across the thread, mm
    length: of the thread, mm
    head: height of the hex head, mm
    """
    rod, _ = thread(diameter, length)
    hexagon = extrude(RegularPolygon(diameter * 0.85, 6), head)
    return hexagon + Pos(0, 0, head) * rod
