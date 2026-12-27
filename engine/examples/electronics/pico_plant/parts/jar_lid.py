from nurb import *
from system import *


@part
def jar_lid(mouth=56.0, tube=7.0, draft=False):
    """Sits in the mouth of the water glass. Keeps splashes in, and holds the tube and the pump's wire."""
    body = Cylinder(mouth / 2 + 5, 3, align=SEAT)
    body += Cylinder(mouth / 2 - 0.5, 11, align=SEAT) - Cylinder(mouth / 2 - 2.9, 11, align=SEAT)
    body -= Pos(0, 17, -1) * Cylinder(tube / 2 + 0.3, 6, align=SEAT)
    body -= block(-tube / 2 + 0.6, tube / 2 - 0.6, 17, mouth, -1, 14)
    body -= Pos(15, 15, -1) * Cylinder(2.2, 6, align=SEAT)
    body -= Pos(15, 15, -1) * Rot(0, 0, -45) * block(-1.6, 1.6, 0, mouth, 0, 15)
    # the hat's two feet
    for x in (-15.6, 15.6):
        body -= Pos(x, -4, -1) * Cylinder(2.6, 6, align=SEAT)
    return add_color(body, GREEN)
