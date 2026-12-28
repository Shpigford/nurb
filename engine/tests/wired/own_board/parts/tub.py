from nurb import *

from sizes import *

SEAT = (Align.CENTER, Align.CENTER, Align.MIN)


@part
def tub(color: FilamentColor = "#4a90d9"):
    wide, deep, x = X1 - X0, Y1 - Y0, (X0 + X1) / 2
    body = extrude(RectangleRounded(wide + 2 * WALL, deep + 2 * WALL, 6), HEIGHT) - Pos(0, 0, FLOOR) * extrude(RectangleRounded(wide, deep, 3.6), HEIGHT)
    body = Pos(x, 0, 0) * body
    body = mount_board(body, BOARD, at=Pos(*UNDER) * Rot(0, 0, -90), standoff=POST, kind="self-tap", ports=False)
    for dx in (-1, 1):  # the driver lies on four posts, between eight little walls
        for dy in (-1, 1):
            at = Pos(DRIVER[0], DRIVER[1], FLOOR)
            body += at * Pos(dx * 10.2, dy * 6.3, 0) * Box(5, 5, POST, align=SEAT)
            body += at * Pos(dx * 10.2, dy * 10.15, 0) * Box(5, 2, POST + 3, align=SEAT) + at * Pos(dx * 14.0, dy * 7.6, 0) * Box(2, 2.4, POST + 3, align=SEAT)
    for cx, cy in CORNERS:
        post = Pos(cx, cy, FLOOR) * Box(9, 9, HEIGHT - FLOOR, align=SEAT)
        body += post - Pos(cx, cy, HEIGHT - 10) * Cylinder(1.05, 20, align=SEAT)
    body -= Pos(-5.8, Y1 + WALL / 2, FLOOR + POST + 1.6 + 11 + 3.2) * Box(14, 3 * WALL, 11)  # the USB plug
    body -= Pos(15, Y0 - WALL / 2, HEIGHT - 5) * Box(16, 3 * WALL, 12)  # the cables, laid in from above
    return add_color(body, color)
