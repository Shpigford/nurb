from nurb import *
from system import *

T = 2.4
SOCKET = 17.3 + 0.6    # the battery box, thick way


@part
def back(draft=False):
    """The back: holds the boards against the front, carries the battery box, and lets the wires out high up."""
    body = Pos(0, H / 2, 0) * extrude(RectangleRounded(W, H, 12), T)
    # modelled inside up. Inside face is z = T; the front wall's inside is at D - FLOOR
    reach = D - (FRONT + 1.6 + 4.0 + 1.6)      # to the back of the pump board
    low = D - (FRONT + 1.6)                    # to the back of the CLUE
    # the gap between the boards isn't published, only that it is under 4.8 mm. So the CLUE is held by its own
    # back, and these two only stop the pump board from swinging, with room for any gap
    for x in (-15, 15):
        body += block(x - 3, x + 3, 3.6, 6.6, 0, reach - 1.0)
    for side in (-1, 1):
        x0, x1 = sorted((side * 23.9, side * 26.4))
        body += block(x0, x1, 52, 57.5, 0, low - 0.2)
    # a tray for the battery box, 66 wide with its bumps
    bx, by = 66.6, 37.6
    y0 = 13.5
    fence = block(-bx / 2 - 1.2, bx / 2 + 1.2, y0 - 1.2, y0 + by + 1.2, 0, T + 7) - block(-bx / 2, bx / 2, y0, y0 + by, T, T + 8)
    body += fence - block(-20, 20, y0 - 2, y0 + by + 2, T, T + 8)
    # wires out, higher than any puddle: pump and sensor in the hole, and the USB cable in the slot. Its whole plug goes
    # through there before the box is closed, and one by Molex is 10.8 x 6.4 mm
    body -= block(-6.2, 6.2, 77, 86.5, -1, T + 1)
    body -= Pos(22, 66, -1) * Cylinder(5, T + 2, align=SEAT)
    # an eave over the hole
    for x, y in CORNERS:
        body -= fasten(Pos(x, y, 0), "M3", "clearance", depth=T, screw=12)
    return add_color(body, "#f4c542")
