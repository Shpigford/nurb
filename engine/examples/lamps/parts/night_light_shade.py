"""A night light's shade, printed in vase mode: one spiraling wall that glows."""

from nurb import *


@part
def night_light_shade(
    pattern: Literal["Waves", "Ribs", "Plain"] = "Waves",
    height=120.0,
    diameter=80.0,
    count=16,
):
    """A sleeve over a puck light, printed upside down with its closed end on the bed.

    pattern: what the outside wears
    height: how tall, mm
    diameter: across, mm, matching the base's shade size
    count: how many ribs or waves
    """
    return lamp_shade(height, diameter, diameter, pattern=pattern.lower(), count=count, depth=3.0, fitter="none", vase=True)
