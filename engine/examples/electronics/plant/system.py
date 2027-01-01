"""The sizes the pieces share. All of it stands as it will on the desk: x to the right, y to the back, z up."""
from nurb import *
from nurb.electronics import *

CLUE, BUCKAROO = known("clue"), known("buckaroo")
YELLOW, GREEN = "#f4c542", "#4f9d4a"
WALL = 2.4
W, H, D = 76.0, 112.0, 40.0
SEAT = (Align.CENTER, Align.CENTER, Align.MIN)

# The CLUE stands on its head, so its USB port looks down: the plug and the bend of its cable need 50 mm there, and then
# the cable leaves low at the back. Its gold edge is at the top, with the pump board screwed on behind it.
BEHIND = 8.6                # from the outside of the face to the back of the CLUE: the pump board's terminal reaches past it to the front
CLUE_Z = 75.0               # its middle
CLUE_AT = Pos(0, BEHIND, CLUE_Z) * Rot(90, 0, 0) * Rot(0, 0, 180)
GAP = 4.0                   # between the two boards. nobody publishes it, only that it is under 4.8 mm
BUCKAROO_AT = Pos(0, BEHIND + GAP + 1.6, CLUE_Z + 14.0 + 7.5) * Rot(90, 0, 0) * Rot(0, 0, 180)

# the opening in the back, and the cover that snaps into it
OPEN_W, OPEN_H, OPEN_Z = 56.0, 92.0, H / 2
COVER_AT = Pos(0, D, OPEN_Z) * Rot(-90, 0, 0) * Rot(0, 0, 180)
PRINTS = Rot(90, 0, 0)      # how the face prints: its front down


def block(x0, x1, y0, y1, z0, z1):
    return Pos((x0 + x1) / 2, (y0 + y1) / 2, z0) * Box(x1 - x0, y1 - y0, z1 - z0, align=SEAT)
