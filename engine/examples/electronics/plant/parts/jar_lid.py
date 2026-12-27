from nurb import *
from system import *


@part
def jar_lid(mouth=70.0, tube=8.0, draft=False):
    """Sits in the mouth of the water glass. Keeps splashes in and holds the tube and the pump's wire."""
    body = Cylinder(mouth / 2 + 5, 3, align=SEAT)
    body += Cylinder(mouth / 2 - 0.5, 11, align=SEAT) - Cylinder(mouth / 2 - 2.9, 11, align=SEAT)
    body -= Pos(0, 14, -1) * Cylinder(tube / 2 + 0.3, 6, align=SEAT)
    body -= Pos(14, 14, -1) * Cylinder(2.2, 6, align=SEAT)
    body -= block(14 - 1.6, 14 + 1.6, 14, mouth, -1, 14)
    return add_color(body, "#4f9d4a")
