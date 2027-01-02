from nurb import *
from system import *


@part
def tray(draft=False):
    """The lower half: the board on its posts, a bay with soft edges for the battery, and a hole for the charging cable."""
    body = extrude(RectangleRounded(W, D, 6), H) - Pos(0, 0, WALL) * extrude(RectangleRounded(W - 2 * WALL, D - 2 * WALL, 6 - WALL), H)
    bay = Pos(CELL_AT.position.X, CELL_AT.position.Y, WALL)
    long, wide = CELL_LONG + 2 * ROOM, CELL_WIDE + 2 * ROOM
    rim = bay * (extrude(RectangleRounded(long + 3.2, wide + 3.2, 2), 5.0) - extrude(RectangleRounded(long, wide, 0.6), 5.0))
    rim -= bay * Pos(-long / 2, 0, 0) * Box(8, 14, 20)    # the wires leave here
    body += rim
    body = snap_opening(body, OPEN_W, OPEN_D, LID_AT)     # first, because the board's socket opens the wall below it
    body = hold_board(body, FEATHER, FEATHER_AT, wall="behind")
    return add_color(body, BLUE)
