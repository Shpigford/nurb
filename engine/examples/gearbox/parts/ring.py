from system import HELIX, MODULE, PLANET_TEETH, SUN_TEETH, THICKNESS

from nurb import *


@part
def ring(rim=4.0):
    """The fixed outer gear.

    rim: wall outside the tooth roots, mm
    """
    # A gear inside a ring takes the ring's helix, so the ring matches the planets.
    return ring_gear(SUN_TEETH + 2 * PLANET_TEETH, MODULE, THICKNESS, rim=rim, helix=-HELIX, herringbone=True)
