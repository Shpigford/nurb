from system import MODULE, PLANET_TEETH, PLANETS, SUN_TEETH

from nurb import *


@assembly
def gearbox(turn=0.0):
    """The sun turning the planets around the fixed ring, and the carrier with them.

    turn: how far the input has turned, degrees
    """
    # A tooth on the sun passes in 30 degrees; a 3 degree step cannot jump a clash.
    drive("turn", through=(0, 120), step=3)
    stage = planetary(SUN_TEETH, PLANET_TEETH, PLANETS, MODULE)
    sun, planets, carrier, ring = stage.poses(turn)
    parts = [sun * use("sun"), ring * use("ring"), carrier * Pos(0, 0, -3.5) * use("carrier")]
    return parts + [p * use("planet") for p in planets]
