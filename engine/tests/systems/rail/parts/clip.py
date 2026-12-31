from nurb import *
from nurb.systems import fit_at
from system import HIGH, clip_space


@part
def clip(width=20.0, wall=2.4, mouth=0.0, arm=25.0):
    """Printed on its side, so the two jaws bend in the layers."""
    body = Pos(0, 0, 7) * Box(width, HIGH + 2 * wall, 9) + Pos(0, 0, 11 + arm / 2) * Box(width, 6, arm)
    body -= clip_space(width + 2)
    if mouth:  # jaws that reach too far
        body += Pos(0, HIGH / 2 - mouth / 2, 4) * Box(width, mouth, 2) + Pos(0, -HIGH / 2 + mouth / 2, 4) * Box(width, mouth, 2)
    body = fit_at(body, "rail", "takes", (0, 0, 0))
    return Rot(0, 90, 0) * body
