from nurb import *
from nurb.jobs import *


@assembly
def tipping_bridge(arm=70.0, back=30.0):
    """A bridge on a pin. A marble rolls onto its long end, tips it over and drops into the tray below.

    arm: how far the bridge reaches over the tray
    back: how far it reaches behind the pin, which brings it back up
    """
    wide, high = 26.0, 44.0
    base = Pos(40, 0, 1.5) * Box(150, 50, 3)
    posts = [Pos(0, side * (wide / 2 + 5), high / 2) * Box(12, 6, high + 12) - Pos(0, side * (wide / 2 + 5), high) * Rot(90, 0, 0) * Cylinder(2.2, 8) for side in (-1, 1)]
    stop = Pos(-back + 3, 0, (high - 4) / 2) * Box(5, 20, high - 5)
    tray = Pos(80, 0, 9) * (Box(68, 48, 18) - Pos(0, 0, 3) * Box(62, 42, 18))
    frame = base + posts[0] + posts[1] + stop + tray
    deck = Pos((arm - back) / 2, 0, high) * Box(arm + back, wide, 3)
    rails = [Pos((arm - back) / 2, side * (wide / 2 - 1.5), high + 4) * Box(arm + back, 3, 8) for side in (-1, 1)]
    pin = Pos(0, 0, high) * Rot(90, 0, 0) * Cylinder(1.9, wide + 15)
    weight = Pos(-back + 6, 0, high + 5) * Box(12, wide, 10)
    bridge = deck + rails[0] + rails[1] + pin + weight
    return [frame, hinge(bridge, Axis((0, 0, high), (0, 1, 0)), through=(0, 26), name="bridge")]


@job(tipping_bridge, vary=dict(arm=(50, 95), back=(20, 40)))
def tips(p):
    """The marble has to tip the bridge and land in the tray."""
    marble = ball(16)
    return play(let_go(marble, at=(12, 0, 54.5), spread=(2, 1, 0.5), speed=(140, 0, 0)),
                must=settles_in(marble, Pos(80, 0, 14) * Box(62, 42, 20)), seconds=4)
