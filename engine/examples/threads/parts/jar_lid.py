from nurb import *


@part
def jar_lid(diameter=60.0, neck=16.0, wall=2.0, top=2.0):
    """The jar's screw-on lid, printed upside down on its top.

    diameter: across the jar's thread, mm
    neck: height of the jar's threaded neck, mm
    wall: thickness of the side wall outside the thread, mm
    top: thickness of the lid's top, mm
    """
    clearance = measured("thread_clearance")
    _, threaded = thread(diameter, neck, clearance=clearance)
    outer = diameter / 2 + clearance / 2 + wall
    # The cutter runs 1mm past the thread at both ends, so the lid is 1mm deeper than the neck.
    height = top + neck + 1
    lid = Cylinder(outer, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    return lid - Pos(0, 0, height) * Rot(180, 0, 0) * threaded
