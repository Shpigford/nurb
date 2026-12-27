from nurb import *


@part
def face():
    """Open behind, with an opening at the front for the wires."""
    body = Pos(0, 0, 40) * Box(60, 20, 80) - Pos(0, 3, 40) * Box(54, 20, 74)
    body -= Pos(30, 2, 35) * Box(12, 8, 14)  # the USB plug goes in here
    return body - Pos(0, -10, 25) * Box(40, 20, 30)
