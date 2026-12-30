"""The sizes the pieces share. The boards' own are from their makers' drawings, and what no maker says is marked."""
from nurb import *
from nurb.electronics import snap_cover

SEAT = (Align.CENTER, Align.CENTER, Align.MIN)
YELLOW, GREEN, CLAY = "#f4c542", "#4f9d4a", "#d9704f"
WALL = 2.4

# Waveshare's Pico-Dual-Expander, standing on one end, so that the screen on it is at the top
BOARD_W, BOARD_H, BOARD_T = 59.0, 103.5, 1.6
ROW = 33.37                 # from the middle of the board to the middle of each free set of pins
STACK = 16.2                # room in front of the board for the screen on its plug. nobody publishes it: 15 by the parts' usual sizes
TAILS = 4.0                 # room behind it for the ends of its pins
UNDER = 14.0                # the board stands this much higher than the desk, out of a puddle

FRONT = WALL + STACK        # from the outside of the face to the front of the board
W, H = 78.0, 128.0          # the board, with the frame round the back that snaps in
D = FRONT + BOARD_T + TAILS + WALL
MIDDLE = UNDER + BOARD_H / 2
SCREEN_Y = MIDDLE + ROW     # the middle of the screen
PINS_Y = MIDDLE - ROW       # the middle of the row that takes the wires

# The back snaps in, and the whole board goes through its opening.
BACK_W, BACK_H = 60.0, 104.5
BACK_AT = Pos(0, MIDDLE, D)
# The little pot in front of the pins snaps in from the front. Nothing on it shows what holds it.
POT_H, POT_D = 58.0, 14.0
PINS_W, PINS_H = 53.0, 25.0
POT_AT = Pos(0, PINS_Y, 0) * Rot(0, 180, 0)


# The pieces of the helper are drawn as they print, front down. So x runs from the right to the left of whoever looks at it.
STICK = (19.9, SCREEN_Y)
PRESS = (-22.2, SCREEN_Y)


def block(x0, x1, y0, y1, z0, z1):
    return Pos((x0 + x1) / 2, (y0 + y1) / 2, z0) * Box(x1 - x0, y1 - y0, z1 - z0, align=SEAT)


def expander():
    """The board with its free pins, as it lies in the face: front towards the face, z away from it."""
    z = FRONT
    body = Pos(0, MIDDLE, z) * Box(BOARD_W, BOARD_H, BOARD_T, align=SEAT)
    for y in (PINS_Y - 8.89, PINS_Y + 8.89):
        body += block(-25.4, 25.4, y - 1.27, y + 1.27, z - 2.5, z) + block(-24.5, 24.5, y - 0.3, y + 0.3, z - 8.5, z)
    for y in (MIDDLE - 8.89, MIDDLE + 8.89):
        body += block(-25.4, 25.4, y - 1.27, y + 1.27, z - 8.5, z)
    return body


def pico():
    """A Pico in the middle, its USB plug to the left as you look at it."""
    z = FRONT - 11.0
    return block(-25.5, 25.5, MIDDLE - 10.5, MIDDLE + 10.5, z - 1.0, z) + block(21.2, 26.8, MIDDLE - 4, MIDDLE + 4, z - 3.6, z - 1.0) + block(-5, 2, MIDDLE - 3.5, MIDDLE + 3.5, z - 2.0, z - 1.0)


def screen():
    """The screen on the upper pins: the stick to the left, four buttons to the right."""
    z = FRONT - 11.0
    body = block(-26, 26, SCREEN_Y - 13.25, SCREEN_Y + 13.25, z - 1.6, z)
    body += block(-16.0, 13.2, SCREEN_Y - 13.0, SCREEN_Y + 13.0, z - 4.0, z - 1.6)
    body += Pos(*STICK, z - 4.0) * Box(7.4, 7.4, 2.4, align=SEAT) + Pos(*STICK, z - 6.0) * Cylinder(1.6, 2.5, align=SEAT)
    for y in (8.75, 3.2, -2.6, -8.3):
        body += block(PRESS[0] - 2.4, PRESS[0] + 2.4, SCREEN_Y + y - 1.7, SCREEN_Y + y + 1.7, z - 3.6, z - 1.6)
    for y in (-8.89, 8.89):
        body += block(-25.4, 25.4, SCREEN_Y + y - 1.27, SCREEN_Y + y + 1.27, z, z + 8.5)
    return body
