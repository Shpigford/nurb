from nurb import *


@part
def street_case():
    body = Pos(0, 0, 7) * Box(60, 56, 14) - Pos(0, 0, 8.2) * Box(39, 51.2, 12)
    for x in (-24.5, 24.5):
        body -= Pos(x, 0, 10) * Cylinder(1.05, 9)
    return body
