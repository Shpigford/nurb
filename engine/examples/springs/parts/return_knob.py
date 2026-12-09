from nurb import *


@part
def return_knob(turn=180.0, bore=44.0, hub=12.0, height=5.0, wall=3.0):
    """A knob that turns back on its own: a spiral spring between a hub and a ring with two screw tabs.

    turn: how far the knob turns, degrees
    bore: inside the ring, mm
    hub: across, mm
    height: of the spring and the ring, mm
    wall: of the ring, mm
    """
    base = (Align.CENTER, Align.CENTER, Align.MIN)
    ring = Cylinder(bore / 2 + wall, height, align=base) - Cylinder(bore / 2, height, align=base)
    tabs = Box(bore + 2 * wall + 20, 10, 3, align=base) - Cylinder(bore / 2 + wall / 2, 3, align=base)
    for side in (-1, 1):
        tabs -= Pos(side * (bore / 2 + wall + 5), 0, 0) * Cylinder(1.7, 3, align=base)
    # A grip on the hub, taller than the ring so a finger can turn it, with a pointer.
    knob = Cylinder(hub / 2, height + 8, align=base) + Pos(0, hub / 4, 0) * Box(2, hub / 2, height + 8, align=base)
    return ring + tabs + knob + spiral_spring(bore, hub, turn, height=height)
