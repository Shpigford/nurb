from nurb import *
from system import *


def leaf(turn):
    shape = make_face(ThreePointArc((0, 0), (9, 12), (4, 30)) + ThreePointArc((4, 30), (-6, 14), (0, 0)))
    return Pos(0, 4.0, H - 3) * Rot(0, -turn, 0) * Rot(90, 0, 0) * extrude(shape, 4.0)


@part
def face(draft=False):
    """The plant's little helper: the CLUE's screen is its face, the two buttons are its cheeks. Nothing on it shows what holds them."""
    front = Rot(90, 0, 0) * Pos(0, H / 2, -D)
    outer = front * extrude(RectangleRounded(W, H, 12), D)
    body = outer - Rot(90, 0, 0) * Pos(0, H / 2, -D) * extrude(RectangleRounded(W - 2 * WALL, H - 2 * WALL, 12 - WALL), D - WALL)
    body = hold_board(body, CLUE, CLUE_AT, wall="front")
    # the pump board's terminal stands right above the CLUE, where the seat has its rim
    body -= block(-26, -12, WALL, 20, CLUE_Z + 21.05, CLUE_Z + 32)
    # the back's frame, which reaches into the walls
    rim, opening, _ = snap_cover(OPEN_W, OPEN_H, rim=5.0)
    body += (COVER_AT * rim) & outer
    body -= COVER_AT * opening
    body -= block(-6.2, 6.2, WALL + 10, D + 1, WALL, 16)  # the cable lies on the floor and leaves under the cover
    # the cheeks: a fingertip reaches each button
    for x in (-19.9, 19.9):
        body -= Pos(x, WALL / 2, CLUE_Z) * Rot(90, 0, 0) * Cylinder(5.0, WALL + 1)
    # a smile under the screen
    ring = Cylinder(9, 1.2) - Cylinder(7.2, 1.3)
    body -= Pos(0, 0.6, 51) * Rot(90, 0, 0) * (ring & Pos(0, -7, 0) * Box(20, 6, 1.2))
    leaves = leaf(-28) + leaf(40)
    body = add_color(PRINTS * (body + leaves), YELLOW)
    return add_color(body, GREEN, PRINTS * (leaves - outer))
