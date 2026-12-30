from nurb import *
from system import *


@part
def back(draft=False):
    """The back: it snaps in, presses both boards against the face, and lets the cables out. A coin at its lower edge opens it."""
    cover = COVER_AT * snap_cover(OPEN_W, OPEN_H)[2]
    inside = D - 2.0
    # two posts end just behind the CLUE's lower corners, and two behind the pump board
    for x in (-22.5, 22.5):
        for z, y in ((CLUE_Z - 18.5, BEHIND), (CLUE_Z + 20.0, BEHIND + GAP + 1.6)):
            long = inside - y - 0.3
            cover += Pos(x, inside - long / 2, z) * Box(4, long, 4)
    # the USB cable, low. Open at the edge, so it is laid in and not threaded
    cover -= block(-6.2, 6.2, 0, D + 1, 0, 14)
    # the pump's and the sensor's wires, higher than any puddle
    cover -= Pos(0, D, 92) * Rot(90, 0, 0) * extrude(RectangleRounded(12.4, 9.5, 2), 40, both=True)
    return add_color(Rot(-90, 0, 0) * cover, YELLOW)
