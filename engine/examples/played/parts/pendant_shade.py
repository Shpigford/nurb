"""A lamp that hangs over a dining table, and a job that looks whether somebody at the table looks into its bulb."""

from nurb import *
from nurb.jobs import *


@part
def pendant_shade(height=130.0, wide=200.0, wall=1.6, draft=False):
    """A shade that hangs round its socket on a cord, open below.

    height: how tall, mm
    wide: across its lower edge, mm
    wall: how thick, mm
    """
    low = (Align.CENTER, Align.CENTER, Align.MIN)
    shade = Cone(wide / 2, 34, height, align=low) - Cone(wide / 2 - wall, 34 - wall, height, align=low)
    lamp_bulb(Pos(0, 0, height + 20) * Rot(180, 0, 0), "A19")
    return shade


@job(pendant_shade, vary=dict(height=(110, 220)))
def no_glare(p):
    """Nobody at the table should look into the bulb."""
    return hides_bulb(over="table", high=600)
