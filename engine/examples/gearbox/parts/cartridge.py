from system import HELIX, MODULE, PLANET_TEETH, PLANETS, SUN_TEETH, THICKNESS

from nurb import *


@part
def cartridge(gap=0.3):
    """The ring, planets and sun printed already assembled, held captive by their herringbone teeth.

    gap: space kept open between every pair of gears, mm
    """
    stage = planetary(SUN_TEETH, PLANET_TEETH, PLANETS, MODULE)
    sun, planets, _, ring = stage.poses(0)
    # The gap is measured square to the flank, so the teeth carry three times it as play.
    play = gap * 3
    bodies = [ring * ring_gear(stage.ring, MODULE, THICKNESS, rim=4.0, helix=-HELIX, herringbone=True, backlash=play)]
    bodies += [p * gear(PLANET_TEETH, MODULE, THICKNESS, helix=-HELIX, herringbone=True, backlash=play) for p in planets]
    bodies.append(sun * gear(SUN_TEETH, MODULE, THICKNESS, helix=HELIX, herringbone=True, backlash=play))
    return print_in_place(*bodies, gap=gap)
