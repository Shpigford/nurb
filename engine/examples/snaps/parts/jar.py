from nurb import *


@part
def jar(diameter=60.0, height=50.0, wall=2.0):
    """A jar whose lid snaps on all round, over a bead below its rim.

    diameter: outside, mm
    height: mm
    wall: mm
    """
    body = Cylinder(diameter / 2, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    body -= Pos(0, 0, wall) * Cylinder(diameter / 2 - wall, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    bead, _ = snap_ring(diameter, at=Plane.XY.offset(height - 6))
    return body + bead
