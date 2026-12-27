from nurb import *


@part
def clip(gap=26.0):
    """A clamp for the edge of a desk, its open side to +y."""
    return Pos(0, 0, 0) * (Pos(0, 20, 0) * Box(30, 40, gap + 10) - Pos(0, 25, 0) * Box(32, 40, gap))
