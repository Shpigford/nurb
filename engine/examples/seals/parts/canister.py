from nurb import *


@part
def canister(bore=50.0, wall=3.0, height=70.0, floor=2.4):
    """A round canister, printed open end up. Its lid's O-ring seals against the bore.

    bore: inside diameter, which the lid's plug seals against, mm
    wall: side wall thickness, mm
    height: outside height, mm
    floor: bottom thickness, mm
    """
    body = Cylinder(bore / 2 + wall, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    return body - Pos(0, 0, floor) * Cylinder(bore / 2, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
