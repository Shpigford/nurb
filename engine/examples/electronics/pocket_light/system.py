"""A small light that is charged by USB, on a lithium battery. All of it lies as it does on the table: x to the right, y to the back, z up."""
from nurb import *
from nurb.electronics import *

FEATHER, CELL = known("adafruit_feather_rp2040"), known("lithium", mah=500)
BLUE, GLOW = "#2f6fa8", "#f6efdc"
SEAT = (Align.CENTER, Align.CENTER, Align.MIN)
W, D, H, WALL = 72.0, 80.0, 25.0, 2.4

# Side by side, so nothing lies on the battery: the board at the back, its USB socket to the left, and the battery in a bay in front.
FEATHER_AT = Pos(-4.5, 17.5, 6.4)
CELL_LONG, CELL_WIDE, CELL_THICK = 36.0, 30.1, 5.1
CELL_AT = Pos(6, -16.5, WALL) * Rot(0, 0, 90)            # its wires come out on the left
ROOM = 0.3                                               # round its narrow sides
SWELLS = 1.0                                             # and over it, more than 15 % of its thickness
LID_AT = Pos(0, 0, H)
OPEN_W, OPEN_D = 57.0, 65.0
