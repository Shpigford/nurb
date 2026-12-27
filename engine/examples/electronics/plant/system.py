from nurb import *

WALL = 2.4
W, H, D = 76.8, 94.0, 35.0
FLOOR = WALL
CLUE_Y = 16.6      # where the CLUE's bottom edge sits, from the desk
LEDGE = 4.0        # room in front of the board for the screw heads
FRONT = FLOOR + LEDGE
CORNERS = [(-29.9, 8.5), (29.9, 8.5), (-29.9, 85.5), (29.9, 85.5)]
SEAT = (Align.CENTER, Align.CENTER, Align.MIN)


def block(x0, x1, y0, y1, z0, z1):
    return Pos((x0 + x1) / 2, (y0 + y1) / 2, z0) * Box(x1 - x0, y1 - y0, z1 - z0, align=SEAT)


def clue_at():
    """The CLUE, screen towards the front wall, right way up."""
    return Location(Plane((0, CLUE_Y, FRONT + 0.8 - 0.1), x_dir=(-1, 0, 0), z_dir=(0, 1, 0)))


def buckaroo():
    """The pump board behind the CLUE, from the maker's board file. The 4 mm gap is a guess."""
    y = CLUE_Y - 13.2
    z = FRONT + 1.6 + 4.0
    pcb = block(-25.7, 25.7, y, y + 25.4, z, z + 1.6)
    motor = block(-24.5, -12.0, y + 3, y + 12, z - 4.5, z)
    beeper = block(16, 24, y + 3.5, y + 11.5, z - 3, z)
    return pcb + motor + beeper


def scanned_box():
    """The CLUE as simple blocks at the maker's sizes, for the assembly."""
    pcb = Pos(0, 0, 0) * Box(51.4, 1.6, 42, align=SEAT)
    glass = Pos(-1.55, -1.5, 11.6) * Box(29.3, 1.4, 26.3, align=SEAT)
    buttons = Pos(-19.8, -3.3, 18) * Box(6, 5, 6, align=SEAT) + Pos(19.8, -3.3, 18) * Box(6, 5, 6, align=SEAT)
    usb = Pos(0, 2.1, 37) * Box(8, 2.8, 5.6, align=SEAT)
    return Pos(0, 0.1, 0) * (pcb + glass + buttons + usb)
