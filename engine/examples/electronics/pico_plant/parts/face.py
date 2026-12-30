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
    # the board's four corners rest on these, so the screen stays just behind its window, and ribs keep it from sliding
    for side in (-1, 1):
        for y0, y1 in ((UNDER - 3, UNDER + 1.0), (UNDER + BOARD_H - 3.5, UNDER + BOARD_H + 3)):
            x0, x1 = sorted((side * 24.0, side * (W / 2 - 1)))
            body += block(x0, x1, y0, y1, 0, FRONT) & outer
            x0, x1 = sorted((side * (BOARD_W / 2 + 0.2), side * (W / 2 - 1)))
            body += block(x0, x1, y0, y1, 0, FRONT + BOARD_T) & outer
        x0, x1 = sorted((side * 24.0, side * (W / 2 - 1)))
        body += block(x0, x1, UNDER - 3, UNDER - 0.2, 0, FRONT + BOARD_T) & outer
        body += block(x0, x1, UNDER + BOARD_H + 0.2, UNDER + BOARD_H + 3, 0, FRONT + BOARD_T) & outer
    # the back snaps in here, with solid plastic under its frame, or a pocket stays shut in there
    body = snap_opening(body, BACK_W, BACK_H, BACK_AT)
    body += block(-W / 2 + 1, W / 2 - 1, 1, 15.0, 0, D - 10) & outer
    # two feet at the back, because its cable leaves high up and would tip it over. Between them a coin still gets to the back
    body += block(-27, -13, 0, 7, D - 4, D + 8) + block(13, 27, 0, 7, D - 4, D + 8)
    # and the little pot here, in the side that lies on the bed
    body = snap_opening(body, PINS_W, PINS_H, POT_AT, down=True)
    # the screen, and a fingertip's way to the stick and the buttons
    body -= Pos(0, SCREEN_Y, -1) * extrude(RectangleRounded(24.4, 24.4, 2), 9)
    for x, _ in (STICK, PRESS):
        body -= Pos(x, SCREEN_Y, -1) * Cylinder(4.8, 9, align=SEAT)
    # the USB plug goes in from the side, also when the box is closed. It is thicker than the port, so its way starts at the port
    body -= block(26, W, MIDDLE - 7, MIDDLE + 7, -1, 11.5)
    body = add_color(body, YELLOW)
    return add_color(body, GREEN, (leaf(-28) + leaf(40)) - outer)
