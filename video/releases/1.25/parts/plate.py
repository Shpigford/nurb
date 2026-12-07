from nurb import *


@part
def plate(length=96.0, width=30.0, thickness=10.0):
    """A plate with one of each screw hole, cut in half along the holes to show them."""
    body = Box(length, width, thickness, align=(Align.CENTER, Align.CENTER, Align.MIN))
    body = chamfer(body.edges().group_by(Axis.Z)[-1], length=1.0)
    kinds = [("M3", "clearance"), ("M4", "countersink"), ("M5", "counterbore"), ("M5", "nut")]
    for i, (size, kind) in enumerate(kinds):
        body -= Pos(-length / 2 + 15 + i * 22, 0, thickness) * Rot(180, 0, 0) * hole(size, thickness + 2, kind)
    return body - Box(length + 2, width, thickness * 3, align=(Align.CENTER, Align.MAX, Align.CENTER))
