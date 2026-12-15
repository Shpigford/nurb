"""Exact reference geometry, in millimeters. Never sent to the agent."""
from build123d import Box, Cylinder, Pos, Rot

from . import benchmark_advanced


# Public parameter name, default, two independent rebuilds.
VARIANTS = {
    "tray": ("count", 3, 2, 5),
    "rail": ("count", 4, 2, 7),
    "spacer": ("bore", 6, 4, 9),
    "pocket": ("wall", 2, 1.5, 3),
    "enclosure": ("board_width", 60, 44, 86),
    "clevis": ("gap", 18, 12, 22),
}

FIXED_POSITION = {"bracket", "riser", "mount", "pocket", "enclosure", "clevis", "elbow"}

LABELS = {
    "enclosure": "Rounded shell, bored posts and front port follow the board",
    "clevis": "Ears, pivot bore, counterbore and hex recess at the specified gap",
    "elbow": "Continuous hollow bend with a stepped outlet",
    "spacer": "Through bore and outside diameter",
    "counterbore": "5 mm bore and 3 mm deep top recess",
    "slot": "Centered 42 × 8 mm slot with round ends",
    "socket": "14 mm deep socket with the flat on +X",
    "riser": "Only the upright grew 8 mm",
    "saddle": "Continuous 12 mm radius pipe seat",
    "pocket": "Floor and sides match the wall setting",
    "flange": "3 mm flange and 12 mm through bore",
    "drain": "Center hole and eight holes on a 44 mm circle",
    "rail": "Peg spacing, height and end margins",
    "cap": "Post clearance, wall and closed top",
    "mount": "Two new holes through the upright only",
}


def _base(x, y, z):
    return Pos(0, 0, z / 2) * Box(x, y, z)


def _bracket(case):
    height = 32 if case == "riser" else 24
    body = _base(80, 36, 4) + Pos(0, 16, 0) * _base(80, 4, height)
    offset = 4 if case == "bracket" else 0
    for side in (-1, 1):
        body -= Pos(side * 26 + offset, -3, 2) * Cylinder(3, 6)
        if case == "mount":
            body -= Pos(side * 20, 16, 14) * Rot(90, 0, 0) * Cylinder(2, 6)
    return body


def reference(case, value=None):
    if case in VARIANTS and value is None:
        value = VARIANTS[case][1]
    if case == "enclosure":
        return benchmark_advanced.enclosure(value)
    if case == "clevis":
        return benchmark_advanced.clevis(value)
    if case == "elbow":
        return benchmark_advanced.elbow()
    if case in {"bracket", "mount", "riser"}:
        return _bracket(case)
    if case == "tray":
        body = _base(22 * value + 2, 34, 12)
        for i in range(value):
            body -= Pos(22 * i - 11 * (value - 1), 0, 8) * Box(20, 30, 12)
        return body
    if case == "plate":
        return _base(80, 40, 4) - Pos(-30, 0, 2) * Cylinder(2.5, 6) - Pos(30, 0, 2) * Cylinder(2.5, 6)
    if case == "spacer":
        return Cylinder(8, 12) - Cylinder(value / 2, 14)
    if case == "counterbore":
        return _base(50, 30, 8) - Pos(0, 0, 4) * Cylinder(2.5, 10) - Pos(0, 0, 7) * Cylinder(5, 4)
    if case == "slot":
        slot = Box(34, 8, 7) + Pos(-17, 0, 0) * Cylinder(4, 7) + Pos(17, 0, 0) * Cylinder(4, 7)
        return Box(70, 24, 5) - slot
    if case == "socket":
        cutter = Cylinder(5, 16) - Pos(8, 0, 0) * Box(10, 12, 18)
        return Pos(0, 0, 9) * Cylinder(15, 18) - Pos(0, 0, 6) * cutter
    if case == "saddle":
        return _base(48, 30, 18) - Pos(0, 0, 18) * Rot(90, 0, 0) * Cylinder(12, 32)
    if case == "pocket":
        return Box(50, 32, 12) - Pos(0, 0, value) * Box(50 - 2 * value, 32 - 2 * value, 12)
    if case == "flange":
        return (Cylinder(10, 16) + Pos(0, 0, -6.5) * Cylinder(16, 3)) - Cylinder(6, 18)
    if case == "drain":
        body = Cylinder(32, 4) - Cylinder(3, 6)
        for angle in range(0, 360, 45):
            body -= Rot(0, 0, angle) * Pos(22, 0, 0) * Cylinder(3, 6)
        return body
    if case == "rail":
        body = _base(16 * (value - 1) + 20, 20, 4)
        for i in range(value):
            body += Pos(16 * i - 8 * (value - 1), 0, 10) * Cylinder(4, 12)
        return body
    if case == "cap":
        return Cylinder(14.25, 18) - Pos(0, 0, -2) * Cylinder(12.25, 16)
    raise ValueError(case)
