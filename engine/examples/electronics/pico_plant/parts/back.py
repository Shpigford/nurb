from nurb import *
from system import *


@part
def back(draft=False):
    """The back: presses the board against the face, and lets air through."""
    body = Pos(0, H / 2, 0) * extrude(RectangleRounded(W, H, 12), WALL)
    # inside up. four feet on the board's corners, a hair short, so the screws close it
    for x in (-26.5, 26.5):
        for y in (UNDER + 2.5, UNDER + BOARD_H - 2.5):
            body += Pos(x, y, 0) * Box(5, 5, WALL + TAILS - 0.2, align=SEAT)
        body += Pos(x, UNDER - 1.6, 0) * Box(5, 2.4, WALL + TAILS + 1.2, align=SEAT)  # and a ledge that the board stands on
    for y in range(-3, 4):
        body -= Pos(0, MIDDLE + 9 * y, -1) * extrude(SlotOverall(34, 3.2), WALL + 2)
    for x, y in CORNERS:
        body -= fasten(Pos(x, y, 0), "M3", "clearance", depth=WALL, screw=12)
    return add_color(body, YELLOW)
