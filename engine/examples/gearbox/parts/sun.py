import math

from system import HELIX, MODULE, SUN_TEETH, THICKNESS

from nurb import *


@part
def sun(hex_shaft=6.0, snug=0.2):
    """The input gear.

    hex_shaft: across the flats of the shaft that turns it, mm
    """
    body = gear(SUN_TEETH, MODULE, THICKNESS, helix=HELIX, herringbone=True)
    # A hex carries torque where a round bore would slip on its shaft.
    socket = RegularPolygon((hex_shaft + snug) / 2 / math.cos(math.pi / 6), 6)
    return body - extrude(socket, THICKNESS)
