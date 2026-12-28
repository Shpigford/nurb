from nurb import *
from guard_sizes import *


@part
def guard_cover(body_color: FilamentColor = YELLOW):
    """The back of the box, printed on its outer side. Its ribs hold the boards on their seats."""
    body = outline(COVER)

    def rib(x, y, w, h, stops_at):
        # x is mirrored, because the cover is turned over to close the box
        tall = SHELL - stops_at - 0.4
        return Pos(-x, y, COVER - 0.5) * Box(w, h, tall + 0.5, align=(Align.CENTER, Align.CENTER, Align.MIN))

    for x, y in EARS:
        out = 1 if y > BOARD_Y else -1
        body += rib(x, y + out * 0.6, 5.0, 3.2, SEAT + 1.6)
    for x, y in BEEPER_HOLES:
        body += rib(x, y, 4.5, 4.5, BEEPER_BACK + 1.6)
    for y in (BUTTON_Y - 11.0, BUTTON_Y + 11.0):
        body += rib(0, y, 22, 2.4, BUTTON_BACK)
    body += rib(0, SWITCH_Y, 24, 3.0, WALL + 14.0)

    for x, y in COVER_SCREWS:
        body -= Pos(-x, y, 0) * Cylinder(3.56, 2 * SINK)
        body -= fasten(Pos(-x, y, SINK), "M3", "countersink", depth=COVER + 1, screw=12)
    body -= Pos(0, BEEPER_Y + 2.5, COVER / 2) * grille(14, 14, COVER + 2, shape="hex", cell=3.0, margin=0)
    return add_color(body, body_color)
