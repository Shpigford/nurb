"""A night light's base: a pocket for a USB LED puck, and a step the shade sits on."""

from nurb import *


@part
def night_light_base(diameter=90.0, height=16.0, shade=80.0):
    """A round base for the Bambu Lab LED Lamp Kit, its cable out the back.

    diameter: across the base, mm
    height: how tall, mm
    shade: the shade's outside across its open end, mm; the step is cut to take it
    """
    base = Cylinder(diameter / 2, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    # A 3 mm step the shade's rim drops into, 0.4 mm loose.
    step = Pos(0, 0, height - 3) * Cylinder(shade / 2 + 0.4, 3.0, align=(Align.CENTER, Align.CENTER, Align.MIN))
    base = base - step
    return base - lamp_puck(Pos(0, 0, height - 3))
