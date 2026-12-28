from nurb import *
from guard_sizes import *


@part
def guard_base(body_color: FilamentColor = YELLOW):
    """The plate the jar stands on, so the jar's own weight holds the box up. The jar's middle is at 0, 0."""
    inner = JAR / 2 + 1.5
    outer = inner + 2.5
    face = JAR / 2 + JAR_GAP
    back = face + SHELL + COVER
    up = (Align.CENTER, Align.CENTER, Align.MIN)
    body = Cylinder(outer, BASE, align=up)
    body += Pos(0, (back + 4) / 2, 0) * extrude(RectangleRounded(WIDTH + 8, back + 4, 8), BASE)
    lip = Cylinder(outer, BASE + 3, align=up) - Cylinder(inner, BASE + 4, align=up)
    # no lip where the box stands
    lip -= Pos(0, outer, 0) * Box(WIDTH + 8, 40, 40)
    body += lip
    for x, z in BASE_SCREWS:
        body -= Pos(-x, face + z, 0) * Cylinder(3.56, 2 * SINK)
        body -= fasten(Pos(-x, face + z, SINK), "M3", "countersink", depth=BASE + 1, screw=12)
    return add_color(body, body_color)
