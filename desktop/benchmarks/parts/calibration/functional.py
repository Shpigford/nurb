"""Check fit and capacity on the exported solid across different valid designs."""

from itertools import combinations
from math import atan2, cos, dist, pi, radians, sin

from build123d import Box, Cylinder, GeomType, Polygon, Pos, extrude

MOUNTS = ((-18, 12), (0, -10), (18, 12))


def sockets(shape):
    # Infer a proposal from the cylindrical faces, then reconstruct it on the
    # exact jig grid. Comparing the full solid catches depths and off-grid cuts.
    centers = set()
    for face in shape.faces():
        if face.geom_type == GeomType.CYLINDER and abs(face.radius - 6) < 0.01:
            pos = face.axis_of_rotation.position
            centers.add((4 * round(pos.X / 4), 4 * round(pos.Y / 4)))
    valid = all(abs(x) <= 24 and abs(y) <= 16 for x, y in centers)
    valid &= all(dist(p, q) >= 10 for p in centers for q in MOUNTS)
    valid &= all(dist(p, q) >= 14 for p, q in combinations(centers, 2))
    checks = {
        "At least 2 mm of material around each socket": valid,
        f"Maximum of 10 sockets · found {len(centers)}": len(centers) == 10,
    }
    if valid:
        tray = Pos(0, 0, 5) * Box(64, 48, 10)
        for x, y in MOUNTS:
            tray -= Pos(x, y, 5) * Cylinder(2, 12)
        for x, y in centers:
            tray -= Pos(x, y, 7) * Cylinder(6, 10)
        checks["Jig grid, socket depths, mounting holes and block"] = (
            (tray - shape).volume < 0.01 and (shape - tray).volume < 0.01
        )
    return checks


def swept_pin(throw, radius):
    # Work in the translating plate's frame. Follow both normals to the
    # centerline and join them with a semicircle at each end.
    rate = 18 / radians(120)
    path = []
    for degree in range(0, 121, 2):
        t = radians(degree)
        angle = atan2(throw * sin(t) + rate, throw * cos(t))
        path.append((throw * cos(t) - rate * t, throw * sin(t), angle))

    def point(frame, angle):
        x, y, normal = frame
        return x + radius * cos(normal + angle), y + radius * sin(normal + angle)

    loop = [point(frame, 0) for frame in path]
    loop += [point(path[-1], radians(i)) for i in range(3, 180, 3)]
    loop += [point(frame, pi) for frame in reversed(path)]
    loop += [point(path[0], radians(i)) for i in range(183, 360, 3)]
    return Pos(0, 0, -1) * extrude(Polygon(*loop, align=None), amount=8)


def linkage(shape, throw=28):
    plate = Pos(0, 0, 3) * Box(104, 86, 6)
    # The 2-degree chords deviate by less than 0.01 mm. Give the candidate
    # that margin on both boundaries, including around the ends.
    allow = plate - swept_pin(throw, 4.25 - 0.01)
    keep = plate - swept_pin(throw, 4.60 + 0.01)
    return {
        "Pin clears the full stroke inside the original blank": (shape - allow).volume < 0.01,
        "Material kept outside the permitted slot": (keep - shape).volume < 0.01,
    }


def pencup(shape):
    well = Pos(0, 0, 49) * Cylinder(28, 92)
    minimum = Pos(0, 0, 47) * Cylinder(30, 94) - well
    envelope = Pos(0, 0, 47) * Box(86, 86, 94) - well
    return {
        "Flat base and continuous wall to the rim": (minimum - shape).volume < 0.01,
        "Clear well and outside size": (shape - envelope).volume < 0.01,
    }


CASES = {
    "sockets": (sockets, {}, []),
    "linkage": (linkage, {"throw": 28}, [{"throw": 22}, {"throw": 31.5}]),
    "pencup": (pencup, {}, []),
}
