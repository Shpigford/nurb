from nurb import *
from robot_shapes import plan, block, rod, _DECK_SCREWS, _PLATE_SCREWS, _AXLE_Y


@part
def motor_deck(length=135.4, base_color: FilamentColor = "#1a1a1a"):
    """Closes the base, keeps the servo down, carries both motors, and has the springy tab that presses the wake button."""
    back = length - 12.0
    a = _AXLE_Y
    whole = plan(-12.0, back, 24.0, 38.6)
    deck = plan(-12.0, back, 24.0, 26.4)
    walls = whole - plan(20.0, back - 2.0, 23.0, 40.0, half=34.0, corner=4.0) - block(-40, 40, -20, 33.6, 23, 40)
    deck += walls - block(-22.0, 25.5, 30.0, 36.5, 26.4, 40.0)
    for x, y in _PLATE_SCREWS:
        deck += rod(x, y, 24.0, 38.6, 3.3)
        s = 1 if x > 0 else -1
        if y < 50:
            deck += block(min(x, x + s * 6), max(x, x + s * 6), y - 3.3, y + 3.3, 24.0, 38.6)
        else:
            deck += block(x - 3.3, x + 3.3, y, back - 1, 24.0, 38.6)
    # seats of the two motors
    for s in (-1, 1):
        deck += block(min(8 * s, 34.5 * s), max(8 * s, 34.5 * s), a + 5.2, a + 7.6, 24.0, 37.6)
        deck += block(min(12.5 * s, 34.5 * s), max(12.5 * s, 34.5 * s), a - 7.6, a - 5.2, 24.0, 37.6)
        deck -= block(min(33.9 * s, 37 * s), max(33.9 * s, 37 * s), a - 3.5, a + 3.5, 29.0, 40.0)
    deck += block(-2.6, 2.6, a - 2, a + 4, 24.0, 37.6)
    # the servo's top, the cables, and the slits that set the wake tab free
    deck -= block(-6.2, 17.3, -6.2, 6.2, 23, 40)
    deck -= block(-24.0, 13.5, 11.8, 60.0, 23, 26.4)
    deck -= block(-24.0, 22.0, 104.0, 112.0, 23, 26.4)
    deck -= block(13.0, 25.4, 11.8, 60.0, 23, 26.4) + block(13.0, 37.0, 11.8, 24.0, 23, 26.4)
    deck += block(14.5, 24.4, 12.8, 62.0, 24.0, 26.4)
    deck += extrude(Plane.XY.offset(24.0) * Pos(30.25, 17.9) * RectangleRounded(31.5, 10.2, 3.0), 2.4)
    deck -= rod(19.0, 18.4, 23, 28, 2.05)
    for x, y in _DECK_SCREWS:
        deck -= rod(x, y, 23, 28, 1.7)
    for x, y in _PLATE_SCREWS:
        deck -= rod(x, y, 27.0, 40, 1.25)
    return add_color(Pos(0, 0, -24.0) * deck, base_color)
