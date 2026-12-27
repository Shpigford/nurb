from nurb import *


@part
def jar_lid():
    """The tube and the wires go into slots that are open at the edge."""
    body = Pos(0, 0, 1.5) * Cylinder(34, 3)
    return body - Pos(0, -24, 0) * Box(6.6, 28, 10) - Pos(26, 10, 0) * Box(20, 3, 10)
