from nurb import *


@part
def canister_lid(bore=50.0, wall=3.0, plug=8.0, top=2.4, slip=0.4):
    """The canister's push-in lid, printed top down: an O-ring around its plug seals the bore.

    bore: the canister's inside diameter, mm
    wall: the canister's wall, which the lid's rim covers, mm
    plug: how far the plug reaches into the canister, mm
    top: thickness of the lid's top, mm
    slip: how much narrower the plug is than the bore, mm
    """
    seated = (Align.CENTER, Align.CENTER, Align.MIN)
    lid = Cylinder(bore / 2 + wall, top, align=seated)
    # A ring rather than a solid plug: the groove needs plastic behind it, not a puck.
    ring = Cylinder((bore - slip) / 2, plug, align=seated) - Cylinder(bore / 2 - 7, plug, align=seated)
    lid += Pos(0, 0, top) * ring
    return lid - oring_groove(Pos(0, 0, top + plug / 2), bore, seal="piston")
