from nurb import *
from system import *


@part
def pot_clip(rim=5.0, tube=7.0, draft=False):
    """Hangs on the pot's rim. Holds the tube's end above the soil, and the sensor upright in it."""
    gap = rim + 0.6
    body = block(-21, 21, -20, gap + 3, 0, 5) + block(-13, 13, gap, gap + 3, 0, 26) + block(-13, 13, -3, 0, 0, 20)
    body += Pos(13, -11, 0) * Cylinder(tube / 2 + 3, 16, align=SEAT)
    body -= Pos(13, -11, -1) * Cylinder(tube / 2 + 0.2, 20, align=SEAT)
    # the sensor is 14 mm wide and slides down through this. its plug is thicker, and stays on top
    body -= block(-18.1, -3.5, -11.6, -9.2, -1, 8)
    if draft:
        return body
    body = polish(body, body.edges().filter_by(Axis.Z).filter_by(lambda e: abs(e.center().X) > 20), 2.0)
    return add_color(body, GREEN)
