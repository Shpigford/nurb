from nurb import *
from robot_shapes import block, rod


@part
def face_holder(width=50.6, base_color: FilamentColor = "#1a1a1a"):
    """The eyes slide into it from above. It lies on the servo, whose arm holds it down, and each head slides down over it."""
    half = width / 2
    # From just above the servo's body to the top of its arm, which goes down no further than the end of the shaft, at 34.6.
    floor = extrude(Plane.XY.offset(30.6) * Pos(0, -3.8) * RectangleRounded(width, 35.0, 2.0), 5.6)
    body = floor
    for s in (-1, 1):
        x0, x1 = sorted((s * 20.5, s * half))
        body += block(x0, x1, -13.0, -4.3, 32.0, 60.3)
        x0, x1 = sorted((s * 19.0, s * 22.45))
        body -= block(x0, x1, -9.4, -7.4, 38.5, 62.0)
    body -= block(-17.2, 17.2, -2.9, 2.9, 34.6, 38.0) + rod(0, 0, 29.0, 38.0, 4.0)      # the servo's arm
    # the cable, and the slit it comes in by: the eyes hang on it already, and they are wider than the hole
    body -= block(-14.0, -6.0, -13.0, -5.0, 29.0, 38.0) + block(-12.5, -7.5, -23.0, -12.0, 29.0, 38.0)
    return add_color(Pos(0, 0, -30.6) * body, base_color)
