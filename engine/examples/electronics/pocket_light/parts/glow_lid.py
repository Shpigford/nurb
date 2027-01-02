from nurb import *
from system import *


@part
def glow_lid(draft=False):
    """The lid that glows. Print it in white or natural filament. Four soft feet on it keep the battery in its bay, and press on nothing."""
    cover = snap_cover(OPEN_W, OPEN_D)
    low = H - (WALL + CELL_THICK + SWELLS)
    for x in (-10, 10):
        for y in (-9, 9):
            cover += Pos(CELL_AT.position.X + x, CELL_AT.position.Y + y, -low) * extrude(RectangleRounded(5, 5, 1), low - 1)
    return add_color(Rot(180, 0, 0) * cover, GLOW)
