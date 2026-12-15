"""Reference solids for the multi-feature challenges."""

from math import sqrt

from build123d import (
    Axis, Box, Circle, Cylinder, Plane, Pos, RectangleRounded, RegularPolygon, Rot, extrude, revolve,
)


def enclosure(width):
    body = extrude(RectangleRounded(width + 6, 44, 5), amount=18)
    body -= Pos(0, 0, 2) * extrude(RectangleRounded(width + 2, 40, 3), amount=17)
    for x in (4 - width / 2, width / 2 - 4):
        for y in (-15, 15):
            body += Pos(x, y, 5) * (Cylinder(3, 6) - Cylinder(1.2, 8))
    return body - Pos(width / 2 - 12, -21, 8.5) * Box(10, 4, 7)


def clevis(gap):
    body = Pos(0, 0, 3) * Box(64, 40, 6)
    for side in (-1, 1):
        body -= Pos(side * 24, 0, 3) * Cylinder(3, 8)
        y = side * (gap / 2 + 4)
        body += Pos(0, y, 19) * Box(24, 8, 26)
        body += Pos(0, y, 32) * Rot(90, 0, 0) * Cylinder(12, 8)
    outer = gap / 2 + 8
    body -= Pos(0, 0, 32) * Rot(90, 0, 0) * Cylinder(4, 44)
    body -= Pos(0, 1 - outer, 32) * Rot(90, 0, 0) * Cylinder(7, 4)
    nut = extrude(RegularPolygon(13 / sqrt(3), 6), amount=5)
    return body - Pos(0, outer + 1, 32) * Rot(90, 0, 0) * nut


def elbow():
    def tube(radius):
        start = Pos(10, 0, 0) * Rot(0, 90, 0) * Cylinder(radius, 20)
        arc = revolve(Pos(20, 0, 0) * (Plane.YZ * Circle(radius)), Axis((20, 0, 32), (0, -1, 0)), 90)
        return start + arc + Pos(52, 0, 39) * Cylinder(radius, 14)

    return (tube(12) + Pos(52, 0, 41) * Cylinder(15, 10)) - tube(10)
