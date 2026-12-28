"""Sizes the pieces of the cookie guard share, in mm.

The box is drawn lying on its face: x across, y up the box, z from its face to its back.
"""
from nurb import *

WIDTH = 70.0
WALL = 2.5
SHELL = 29.5       # face to the open back, without the cover
COVER = 3.0
SINK = 0.6         # screw heads sit this deep, so the first layer keeps straight edges
CORNER = 10.0
BASE = 4.0
JAR_GAP = 2.0      # jar to the face of the box
PILOT = 2.6        # an M3 screw cuts its own thread in this
YELLOW = "#f4c430"
BLACK = "#1a1a1a"

LID = measured("jar_height")
JAR = measured("jar_diameter")
if LID < 140:
    reject("The jar has to be at least 140 mm tall for the boards to fit behind it.")

HEIGHT = LID + 40.0
SWITCH_Y = LID + 4.25     # level with the magnet on its tape
BUTTON_Y = LID + 22.6
BOARD_X, BOARD_Y = 5.0, LID - 40.0
BEEPER_Y = LID - 110.0
SEAT = 6.5                # back of the screw board
BUTTON_BACK = 9.1
BEEPER_BACK = 20.0

COVER_SCREWS = [(sx * 28.0, y) for y in (6.5, LID - 82.0, HEIGHT - 6.5) for sx in (-1, 1)]
BASE_SCREWS = [(-16.0, 13.0), (16.0, 13.0)]    # x, z
EARS = [(BOARD_X - by, BOARD_Y + bx) for bx in (-19.1, 19.1) for by in (23.6, -23.4)]
BEEPER_HOLES = [(sx * 10.2, BEEPER_Y + sy * 10.2) for sx in (-1, 1) for sy in (-1, 1)]


def outline(thick):
    """The box from the front: round shoulders and a straight foot."""
    top = Pos(0, HEIGHT - 20) * RectangleRounded(WIDTH, 40, CORNER)
    low = Pos(0, (HEIGHT - 20) / 2) * Rectangle(WIDTH, HEIGHT - 20)
    return extrude(top + low, thick)
