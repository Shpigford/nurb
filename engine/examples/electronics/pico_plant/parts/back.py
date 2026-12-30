from nurb import *
from system import *


@part
def back(draft=False):
    """The back: it snaps in, presses the board against the face, and lets air through. A coin at its lower edge opens it."""
    cover = BACK_AT * snap_cover(BACK_W, BACK_H)[2]
    inside = D - 2.0
    # four feet on the board's corners, a hair short
    long = inside - FRONT - BOARD_T - 0.3
    for x in (-26.5, 26.5):
        for y in (UNDER + 3.0, UNDER + BOARD_H - 3.0):
            cover += Pos(x, y, inside - long / 2) * Box(5, 5, long)
    for y in range(-3, 4):
        cover -= Pos(0, MIDDLE + 9 * y, D - 5) * extrude(SlotOverall(34, 3.2), 8)
    return add_color(Pos(0, 0, D) * Rot(0, 180, 0) * cover, YELLOW)
