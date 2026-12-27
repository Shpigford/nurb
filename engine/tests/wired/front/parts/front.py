from nurb import *


@part
def front():
    """Covers the opening. The wires come out through gaps at its edges."""
    body = Pos(0, 0, 25) * Box(56, 12, 50) - Pos(0, 3, 25) * Box(50, 12, 44)
    return body - Pos(0, 5, 20) * Box(80, 8, 8)
