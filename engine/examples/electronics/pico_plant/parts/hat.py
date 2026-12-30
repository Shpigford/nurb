from nurb import *
from system import *

L, B, TALL = 41.0, 23.0, 13.0      # outside
DRIVER = (25.4, 17.7, 7.2)         # Adafruit's MOSFET driver, by its maker


@part
def hat(draft=False):
    """A little hat on the glass's lid. The pump's driver sits dry under it."""
    body = extrude(RectangleRounded(L, B, 5), TALL) - Pos(0, 0, 1.6) * extrude(RectangleRounded(L - 3.6, B - 3.6, 3.2), TALL)
    # lying on its top, the open side up. ribs hold the driver at its long sides
    for y in (-1, 1):
        y0, y1 = sorted((y * (DRIVER[1] / 2 + 0.15), y * (B / 2 - 1)))
        for x in (-7, 7):
            body += block(x - 1, x + 1, y0, y1, 0, TALL - 1)
    # and four posts end just over its corners, so it can't rise
    for x in (-10.9, 10.9):
        for y in (-7, 7):
            body += block(x - 1.4, x + 1.4, y - 1.4, y + 1.4, 0, TALL - 1.6 - 0.3)
    # two feet that go into the lid
    for x in (-15.6, 15.6):
        body += Pos(x, 0, 0) * Cylinder(2.8, TALL, align=SEAT) + Pos(x, 0, TALL) * Cone(2.4, 2.0, 2.6, align=SEAT)
    # the plug's cable to one side, the pump's wires to the other
    body -= block(-L, -L / 2 + 3, -5, 5, TALL - 6, TALL + 1)
    body -= block(L / 2 - 3, L, -3.5, 3.5, TALL - 5, TALL + 1)
    return add_color(body, CLAY)
