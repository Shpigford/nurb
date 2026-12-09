from nurb import *


@part
def centering_mount(travel=1.5, bore=46.0, hub=16.0, rod=8.0, arms=3, height=5.0, wall=3.0):
    """A ring that holds a rod in its middle and lets it rock off centre and back, on curved arms.

    travel: how far the rod moves off centre, mm
    bore: inside the ring, mm
    hub: across, mm
    rod: the hole in the hub, mm
    arms: how many arms hold the hub
    height: mm
    wall: of the ring, mm
    """
    base = (Align.CENTER, Align.CENTER, Align.MIN)
    ring = Cylinder(bore / 2 + wall, height, align=base) - Cylinder(bore / 2, height, align=base)
    center = Cylinder(hub / 2, height, align=base) - Cylinder(rod / 2 + 0.2, height, align=base)
    return ring + center + centering_spring(bore, hub, travel, arms=arms, height=height)
