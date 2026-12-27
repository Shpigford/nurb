from nurb import *
from system import *


def leaf(turn):
    shape = make_face(ThreePointArc((0, 0), (9, 12), (4, 30)) + ThreePointArc((4, 30), (-6, 14), (0, 0)))
    return Pos(0, H - 3, 0) * Rot(0, 0, turn) * extrude(shape, 4.0)


@part
def face(draft=False):
    """The front of the plant's little helper: the screen is its face, the stick and the buttons are its cheeks."""
    outer = Pos(0, H / 2, 0) * extrude(RectangleRounded(W, H, 12), D - WALL)
    inner = Pos(0, H / 2, WALL) * extrude(RectangleRounded(W - 2 * WALL, H - 2 * WALL, 12 - WALL), D)
    body = outer - inner
    body += leaf(-28) + leaf(40)
    # posts for the back's screws, above and below the board
    for x, y in CORNERS:
        body += (Pos(x, y, 0) * Cylinder(3.8, D - WALL, align=SEAT)) & outer
    # the board's four corners rest on these, so the screen stays just behind its window
    for side in (-1, 1):
        for y0, y1 in ((UNDER - 2.5, UNDER + 3.5), (UNDER + BOARD_H - 3.5, UNDER + BOARD_H + 2.5)):
            x0, x1 = sorted((side * 24.0, side * (W / 2 - 1)))
            body += block(x0, x1, y0, y1, 0, FRONT) & outer
    # the screen, and a fingertip's way to the stick and the buttons
    body -= Pos(0, SCREEN_Y, -1) * extrude(RectangleRounded(24.4, 24.4, 2), 9)
    for x, _ in (STICK, PRESS):
        body -= Pos(x, SCREEN_Y, -1) * Cylinder(4.8, 9, align=SEAT)
    # behind the little pot: the row of pins, with every name beside it, and the Pico's own button
    body -= Pos(0, (UNDER + 4.5 + MIDDLE + 13) / 2, -1) * extrude(RectangleRounded(53, MIDDLE + 13 - UNDER - 4.5, 3), 9)
    # the USB plug goes in from the side, also when the box is closed. It is thicker than the port, so its way starts at the port
    body -= block(26, W, MIDDLE - 7, MIDDLE + 7, -1, 11.5)
    # and the sensor's and the pump's cable come out there
    for x0, x1 in ((-W, -W / 2 + 4), (W / 2 - 4, W)):
        body -= block(x0, x1, PINS_Y - 5, PINS_Y + 5, -1, 5)
    for x, y in CORNERS:
        body -= Pos(x, y, D - WALL) * Rot(180, 0, 0) * hole("M3", 12, "self-tap")
    for x, y in BUTTONS:
        body -= Pos(x, y, 0) * Rot(180, 0, 0) * hole("M3", 10, "self-tap")
    body = add_color(body, YELLOW)
    return add_color(body, GREEN, (leaf(-28) + leaf(40)) - outer)
