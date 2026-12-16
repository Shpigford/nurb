"""Local calibration references. Only the requests and two starters go to the agent."""

from math import hypot, sqrt

from build123d import (
    Axis, Box, Circle, Cylinder, Plane, Polygon, Pos, RectangleRounded, RegularPolygon, Rot,
    Solid, extrude, revolve,
)


def disk(radius, bottom, height):
    return Pos(0, 0, bottom + height / 2) * Cylinder(radius, height)


def sector(radius, start, angle, bottom, height):
    return Pos(0, 0, bottom) * Rot(0, 0, start) * Solid.make_cylinder(radius, height, angle=angle)


def bayonet(travel=42.0):
    body = disk(32, 0, 4) + disk(24, 4, 26) - disk(20, -1, 32)
    for a in (0, 120, 240):
        body -= Rot(0, 0, a + 60) * Pos(28, 0, 0) * disk(2, -1, 6)
        body -= sector(26, a - 6, 12, 20, 11)
        body -= sector(26, a - 6, travel + 6, 20, 4)
    return body


def lid():
    def profile(offset, z, height):
        face = RectangleRounded(76 - 2 * offset, 48 - 2 * offset, 6 - offset)
        return Pos(0, 0, z) * extrude(face, amount=height)

    base = profile(0, 0, 22) - profile(2, 2, 21)
    cover = profile(0, 22, 3) + (profile(2.3, 18, 4) - profile(3.9, 17, 6))
    for x in (-30, 30):
        for y in (-16, 16):
            base += Pos(x, y, 0) * (disk(4, 2, 14) - disk(1.3, 1, 16))
            cover -= Pos(x, y, 0) * (disk(1.7, 21, 5) + disk(3, 23.5, 3))
    return {"case_body": base, "lid": cover}


def duct(offset=0.0):
    def path(r, extension):
        inlet = Pos(9 - extension / 2, 0, 0) * Rot(0, 90, 0) * Cylinder(r, 18 + extension)
        first = revolve(Pos(18, 0, 0) * (Plane.YZ * Circle(r)), Axis((18, 0, 26), (0, -1, 0)), 90)
        middle = Pos(44, 0, 34) * Cylinder(r, 16)
        second = revolve(Pos(44, 0, 42) * Circle(r), Axis((44, 22, 42), (-1, 0, 0)), 90)
        outlet = Pos(44, 32 + extension / 2, 64) * Rot(90, 0, 0) * Cylinder(r, 20 + extension)
        return inlet + first + middle + second + outlet

    # Grow material outwards on every face, including both shoulders and both grooves.
    groove = Cylinder(14, 2 - 2 * offset) - Cylinder(12 + offset, 4)
    collar = Cylinder(13 + offset, 8 + 2 * offset) - groove
    outside = path(10 + offset, offset) + Pos(4, 0, 0) * Rot(0, 90, 0) * collar
    outside += Pos(44, 38, 64) * Rot(90, 0, 0) * collar
    return outside - path(8 - offset, 1)


def rack(count=4, diameter=16.0):
    pitch = diameter + 4
    length = count * pitch + 8
    body = Pos(0, 0, 7) * Box(length, 34, 14)
    for i in range(count):
        body -= Pos((i - (count - 1) / 2) * pitch, 0, 0) * disk(diameter / 2, 2, 13)
    for side in (-1, 1):
        body -= Pos(side * (length / 2 - 3), 0, 7) * Rot(90, 0, 0) * Cylinder(1.5, 36)
    return body


def dovetail():
    def prism(z, half, length):
        section = Polygon((-half, z), (half, z), (half + 3, z + 5), (-half - 3, z + 5), align=None)
        return extrude(Plane.XZ * section, both=True, amount=length / 2)

    guide = Pos(0, 0, 3) * Box(38, 72, 6) + prism(6, 6, 72)
    for x in (-14, 14):
        for y in (-26, 26):
            guide -= Pos(x, y, 0) * (disk(2, -1, 8) + disk(3.5, -1, 3.5))
    slide = Pos(0, 0, 11.625) * Box(32, 28, 10.75) - prism(6.25, 6.4, 30)
    return {"guide": guide, "slide": slide}


def indexer():
    def slot(radius, z):
        arc = sector(34 + radius, -20, 60, z, 8) - disk(34 - radius, z - 1, 10)
        for angle in (-20, 40):
            arc += Rot(0, 0, angle) * Pos(34, 0, 0) * disk(radius, z, 8)
        return arc

    body = disk(48, 0, 6) + disk(14, 6, 9)
    body -= disk(7, -1, 18) + Pos(4.5, 0, 7) * Box(9, 4, 18)
    tool = slot(3, -1) + slot(5, 4)
    for angle in (0, 120, 240):
        body -= Rot(0, 0, angle) * tool
        body -= Rot(0, 0, angle + 70) * Pos(42, 0, 0) * disk(2.5, -1, 8)
    return body


def hinge():
    def along_x(x, r, length):
        return Pos(x, 0, 0) * Rot(0, 90, 0) * Cylinder(r, length)

    def leaf(side, positions):
        body = Pos(0, side * 15.25, 0) * Box(60, 19.5, 4)
        for x in positions:
            web = Pos(x, side * 2.75, 0) * Box(11.6, 5.5, 4)
            body += web + along_x(x, 5, 11.6)
        for x in (-18, 18):
            body -= Pos(x, side * 16, 0) * (Cylinder(2, 6) + disk(3.5, 0.5, 2))
        return body - along_x(0, 2.2, 64)

    return {"leaf_a": leaf(1, (-24, 0, 24)), "leaf_b": leaf(-1, (-12, 12)),
            "pin": along_x(0, 2, 62) + along_x(-32.5, 4, 3)}


def dock(tilt=20.0):
    body = Pos(0, 0, 3) * Box(84, 44, 6) - Pos(0, -22, 3) * Cylinder(5, 8)
    for x in (-34, 34):
        for y in (-16, 16):
            body -= Pos(x, y, 3) * Cylinder(2.4, 8)
    holder = (disk(10, -10, 36) + disk(12, 26, 6)) - disk(7, -11, 45)
    above = Pos(0, 0, 36) * Box(160, 100, 60)
    for side in (-1, 1):
        body += (Pos(side * 18, 0, 6) * Rot(0, side * tilt, 0) * holder) & above
    return body


def vent(width=92.0):
    body = extrude(RectangleRounded(width, 64, 6), amount=3)
    x_limit = width / 2
    for x in (8 - x_limit, x_limit - 8):
        for y in (-24, 24):
            body -= Pos(x, y, 0) * disk(2, -1, 5)
    tool = extrude(RegularPolygon(8 / sqrt(3), 6), amount=5)
    for j in range(-2, 3):
        for i in range(-6, 7):
            x, y = abs(11 * i + (j % 2) * 5.5), abs(9 * j)
            if x_limit - x >= 9 and hypot(x_limit - 8 - x, 24 - y) >= 11:
                body -= Pos(11 * i + (j % 2) * 5.5, 9 * j, -1) * tool
    return body


def branch(bore=18.0):
    def pipe(r):
        return Rot(0, 90, 0) * Cylinder(r, 84)

    # A 30-degree rotation of +Z gives a rise of 60 degrees above +X.
    along = Rot(0, 30, 0)
    r = bore / 2
    flange = disk(26, 42, 6)
    for angle in range(0, 360, 90):
        flange -= Rot(0, 0, angle) * Pos(21, 0, 0) * disk(2, 41, 8)
    outside = pipe(r + 3) + along * (disk(r + 3, 0, 48) + flange)
    return outside - pipe(r) - along * disk(r, 0, 49)
