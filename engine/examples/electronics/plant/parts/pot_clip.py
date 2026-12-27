from nurb import *
from system import *


@part
def pot_clip(rim=5.0, tube=8.0, draft=False):
    """Hangs on the pot's rim. Holds the tube's end above the soil and the sensor upright in it."""
    gap = rim + 0.6
    top = block(-19, 19, -26, gap + 3, 0, 5)
    outside = block(-12, 12, gap, gap + 3, 0, 28)
    inside = block(-12, 12, -3, 0, 0, 22)
    collar = Pos(0, -10.5, 0) * Cylinder(tube / 2 + 3, 16, align=SEAT)
    body = top + outside + inside + collar
    body -= Pos(0, -10.5, -1) * Cylinder(tube / 2 + 0.2, 20, align=SEAT)
    # the sensor board is 23 mm wide and slides down through this
    body -= block(-11.8, 11.8, -23, -20.6, -1, 8)
    if draft:
        return body
    body = polish(body, body.edges().filter_by(Axis.Z).filter_by(lambda e: abs(e.center().X) > 18), 2.0)
    return add_color(body, "#4f9d4a")
