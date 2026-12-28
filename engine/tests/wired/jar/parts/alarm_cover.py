from nurb import *

@part
def alarm_cover():
    cover = extrude(RectangleRounded(60, 96, 7), 3)
    for x in (-25.5, 25.5):
        for y in (-43, 43):
            cover -= fasten(Pos(x, y, 3) * Rot(180, 0, 0), "M2", "clearance", depth=3, screw=6)

    for x in (-3, 0, 3):
        for y in (29, 32):
            cover -= Pos(x, y, 1.5) * Cylinder(1, 5)
    return add_color(cover, "#f2f2ef")
