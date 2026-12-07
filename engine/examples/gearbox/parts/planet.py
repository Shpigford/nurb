from system import HELIX, MODULE, MOVING, PIN, PLANET_TEETH, THICKNESS

from nurb import *


@part
def planet():
    # An idler on the carrier's pin: a round bore at the moving fit. Its helix is the
    # sun's reversed, because the two mesh outside each other.
    body = gear(PLANET_TEETH, MODULE, THICKNESS, helix=-HELIX, herringbone=True)
    return body - Cylinder((PIN + MOVING) / 2, THICKNESS, align=(Align.CENTER, Align.CENTER, Align.MIN))
