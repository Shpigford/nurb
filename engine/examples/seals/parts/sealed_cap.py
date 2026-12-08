import math

from nurb import *


@part
def sealed_cap(diameter=64.0, thickness=6.5, seal=40.0, screws=4):
    """A round cover screwed down over an opening, printed with its sealing face up.

    diameter: outside diameter, mm
    thickness: mm
    seal: inside diameter of the O-ring groove, which should clear the opening, mm
    screws: how many M3 screws hold it down, on a circle outside the seal
    """
    cap = Cylinder(diameter / 2, thickness, align=(Align.CENTER, Align.CENTER, Align.MIN))
    cap -= oring_groove(Pos(0, 0, thickness) * Rot(180, 0, 0), seal)
    # Heads on the outside face, which prints on the bed, so the counterbores print clean.
    circle = (seal / 2 + 3.6 + diameter / 2) / 2
    for i in range(screws):
        a = 2 * math.pi * i / screws + math.pi / screws
        cap -= fasten(Pos(circle * math.cos(a), circle * math.sin(a), 0), "M3", kind="counterbore", depth=thickness, screw=10)
    return cap
