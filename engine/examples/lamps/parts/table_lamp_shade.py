"""A table lamp's shade, sitting on the socket's shade ring with the bulb inside it."""

from nurb import *


@part
def table_lamp_shade(
    bulb: Literal["A19", "A60", "G25", "G95"] = "A19",
    pattern: Literal["Waves", "Ribs", "Holes", "Plain"] = "Waves",
    height=170.0,
    bottom=180.0,
    top=120.0,
    count=24,
):
    """A shade wide at the bottom, its fitter printed flat on the bed.

    bulb: the bulb inside it, drawn so the gap to the shade shows; a shade ring is on E26 and E27 sockets
    pattern: what the outside wears
    height: how tall, mm
    bottom: across the bottom, mm
    top: across the top, mm
    count: how many ribs, waves or columns of holes
    """
    shade = lamp_shade(height, bottom, top, pattern=pattern.lower(), count=count, fitter="ring", hole=measured("shade_ring_hole"))
    # The shade ring stands about 10 mm below the socket's rim, so the bulb's cap starts
    # about 12 mm under the fitter: an allowance for drawing, not a fit.
    lamp_bulb(Pos(0, 0, -12), bulb)
    return shade
