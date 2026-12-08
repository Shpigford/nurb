from nurb import *


@part
def wall_cleat(length=100.0, depth=8.0, screws=2, screw: Literal["#6", "#8", "#10"] = "#8"):
    """The wall half of a French cleat, which the wall plate's cleat drops over.

    length: across, mm
    depth: out from the wall, mm
    screws: how many go into the wall
    screw: the wall screws
    """
    # Printed on its back, the wall face on the bed, so the bevel and the screw holes need no support.
    return Rot(90, 0, 0) * french_cleat(length, "wall", depth=depth, screws=screws, screw=screw)
