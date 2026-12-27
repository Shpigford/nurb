from nurb import *
from system import *


@part
def little_pot(draft=False):
    """The flower pot the face looks out of. It covers the pins, and comes off with two screws."""
    def outline(less):
        low, high, rim = W / 2 - 2 - less, W / 2 - less, W / 2 + 2.5 - less
        top = POT_H - less
        return make_face(Polyline((-low, less), (low, less), (high, 70 + less), (rim, 70 + less), (rim, top), (-rim, top), (-rim, 70 + less), (-high, 70 + less), close=True))

    body = extrude(outline(0), POT_D) - Pos(0, 0, WALL) * extrude(outline(WALL), POT_D)
    # lying on its front, the open side up
    for x, y in BUTTONS:
        body += (Pos(x, y, 0) * Cylinder(4.2, POT_D, align=SEAT)) & extrude(outline(0), POT_D)
        body -= fasten(Pos(x, y, 0), "M3", "clearance", depth=POT_D, screw=20)
    # the plug from the side, and both cables low down
    body -= block(W / 2 - 9, W, MIDDLE - 7, MIDDLE + 7, POT_D - 1, POT_D + 1)
    for x0, x1 in ((-W, -W / 2 + 9), (W / 2 - 9, W)):
        body -= block(x0, x1, PINS_Y - 5, PINS_Y + 5, POT_D - 4.5, POT_D + 1)
    return add_color(body, CLAY)
