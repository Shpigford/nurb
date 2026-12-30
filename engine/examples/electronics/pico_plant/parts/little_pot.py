from nurb import *
from system import *


@part
def little_pot(draft=False):
    """The flower pot the face looks out of. It covers the pins, and snaps in: a coin at its lower edge takes it off."""
    low, high, rim, edge = W / 2 - 7, W / 2 - 3, W / 2, POT_H - 13
    outline = make_face(Polyline((-low, 0), (low, 0), (high, edge), (rim, edge), (rim, POT_H), (-rim, POT_H), (-rim, edge), (-high, edge), close=True))
    # lying on its front, the side that snaps in up. Solid but for the room over the pins, so that side prints on something
    body = extrude(outline, POT_D) + Pos(0, 0, POT_D) * POT_AT * snap_cover(PINS_W, PINS_H)[2]
    body -= block(-PINS_W / 2 + 2, PINS_W / 2 - 2, PINS_Y - PINS_H / 2 + 1, PINS_Y + PINS_H / 2 - 1, WALL, POT_D + 5)
    # both cables low down, one on each side
    for x0, x1 in ((-W, -PINS_W / 2 + 4), (PINS_W / 2 - 4, W)):
        body -= block(x0, x1, PINS_Y - 5, PINS_Y + 5, POT_D - 5, POT_D + 1)
    return add_color(body, CLAY)
