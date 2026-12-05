from system import MODULE, PIN, PLANET_TEETH, PLANETS, SUN_TEETH, THICKNESS

from nurb import *


@part
def carrier(plate=3.0, gap=0.5):
    """The output: a plate under the planets with a pin through each.

    plate: thickness of the plate, mm
    gap: space between the plate and the gears above it, mm
    """
    stage = planetary(SUN_TEETH, PLANET_TEETH, PLANETS, MODULE)
    disc = Cylinder(stage.orbit + PIN, plate, align=(Align.CENTER, Align.CENTER, Align.MAX))
    disc = Pos(0, 0, -gap) * disc
    pins = [
        Rot(0, 0, 360 * i / PLANETS) * Pos(stage.orbit, 0, -gap - 1)
        * Cylinder(PIN / 2, THICKNESS + gap + 1, align=(Align.CENTER, Align.CENTER, Align.MIN))
        for i in range(PLANETS)
    ]
    body = disc
    for pin in pins:
        body = body + pin
    # Prints plate down, pins up, so each pin's load runs along its strands.
    return Pos(0, 0, plate + gap) * body
