from nurb import *


@part
def thread_fit_test(diameter=10.0, length=8.0):
    """One threaded hole at each clearance in a row, labelled, for the plug to try.

    diameter: across the thread, the same as the plug's, mm
    length: thickness of the strip, mm
    """
    side = diameter + 8
    tab = 10.0
    steps = fit_steps("thread_clearance", count=3, floor=0.3)
    strip = Box(side * len(steps), side + tab, length, align=(Align.MIN, Align.MIN, Align.MIN))
    # Each step's clearance on the tab beside its hole, so the one that fit can be named.
    for i, clearance in enumerate(steps):
        label = (Plane.XY.offset(length) * Pos((i + 0.5) * side, side + tab / 2) * Rectangle(side, tab)).face()
        strip = add_text(strip, f"{clearance:g}", label, size=7.5)
    # In one cut: one at a time, each would work through the threads of the last.
    holes = [Pos((i + 0.5) * side, side / 2, 0) * thread(diameter, length, clearance=c)[1] for i, c in enumerate(steps)]
    return strip.cut(*holes)
