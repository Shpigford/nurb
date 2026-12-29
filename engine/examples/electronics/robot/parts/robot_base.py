from nurb import *
from robot_shapes import plan, block, rod, _DECK_SCREWS, _BOARD_SCREWS


@part
def robot_base(length=135.4, base_color: FilamentColor = "#1a1a1a"):
    """The lowest piece: board, servo and front foot sit in it. Drawn as it stands on the robot, 5 mm over the floor."""
    back = length - 12.0
    tub = plan(-12.0, back, 5.0, 24.0) - plan(-9.6, back - 2.4, 7.5, 25.0, half=33.6, corner=4.0)
    shell = plan(-12.0, back, 5.0, 24.0)
    for x, y in _DECK_SCREWS:
        s = 1 if x > 0 else -1
        e = 1 if y > 50 else -1
        tub += (rod(x, y, 5.0, 24.0, 3.4) + block(min(x, x + s * 5), max(x, x + s * 5), y - 3.4, y + 3.4, 5.0, 24.0)
                + block(x - 3.4, x + 3.4, min(y, y + e * 5), max(y, y + e * 5), 5.0, 24.0)) & shell
    for x, y in _BOARD_SCREWS:
        tub += rod(x, y, 5.0, 12.0, 4.0)
    # the servo stands in a window of the floor, and its ears rest here
    tub += block(-12.0, -6.4, 2.8, 5.9, 5.0, 21.5) + block(-12.0, -6.4, -5.9, -2.8, 5.0, 21.5)
    tub += block(17.5, 23.0, -5.9, 5.9, 5.0, 21.5)
    tub += rod(0, 12.5, 5.0, 10.5, 5.7)
    tub -= block(-6.1, 17.2, -6.1, 6.1, 4.0, 22.0)
    tub -= rod(0, 12.5, 4.0, 11.0, 3.55)
    for x, y in _DECK_SCREWS:
        tub -= rod(x, y, 14.0, 25.0, 1.25)
    for x, y in _BOARD_SCREWS:
        tub -= rod(x, y, 4.0, 13.0, 1.25)
    tub -= block(33.0, 37.0, 11.8, 24.0, 19.5, 25.0)             # the wake tab moves down in here
    tub -= block(-4.8, 8.7, back - 4, back + 1, 10.8, 19.8)       # USB
    tub -= block(11.0, 21.2, back - 4, back + 1, 10.8, 19.8)      # the board's own switch
    return add_color(Pos(0, 0, -5.0) * tub, base_color)
