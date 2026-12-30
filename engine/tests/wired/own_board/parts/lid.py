from nurb import *

from sizes import *

SEAT = (Align.CENTER, Align.CENTER, Align.MIN)


@part
def lid(color: FilamentColor = "#f2f4f7"):
    wide, deep, x = X1 - X0, Y1 - Y0, (X0 + X1) / 2
    body = Pos(x, 0, 0) * extrude(RectangleRounded(wide + 2 * WALL, deep + 2 * WALL, 6), 2.4)
    body += Pos(X0 + 2.2, 0, 2.4) * Box(3.6, 30, 3, align=SEAT)  # printed on its outside, and turned over in the assembly
    for dx, dy in ((-4, -7.4), (-4, 7.4), (6, -7.4), (6, 7.4)):  # down over the driver, so that it can't rise out of its little walls
        body += Pos(DRIVER[0] + dx, -dy, 2.4) * Box(4, 2.4, HEIGHT - FLOOR - POST - 1.6 - 0.3, align=SEAT)
    for cx, cy in CORNERS:
        body -= Pos(cx, cy, -1) * Cylinder(1.4, 6, align=SEAT)
    return add_color(body, color)
