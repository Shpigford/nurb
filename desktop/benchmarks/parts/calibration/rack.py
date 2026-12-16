from nurb import *


@part
def rack(count=4, diameter=16.0):
    pitch = 20
    length = count * pitch + 8
    body = Pos(0, 0, 7) * Box(length, 34, 14)
    for i in range(count):
        body -= Pos((i - 1.5) * pitch, 0, 7) * Cylinder(diameter / 2, 16)
    for x in (-41, 41):
        body -= Pos(x, 0, 7) * Rot(90, 0, 0) * Cylinder(1.5, 36)
    return body
