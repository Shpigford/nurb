from nurb import *


@part
def skadis_rack_fit_test(block=16.0):
    """One SKÅDIS hook for each board thickness around the measured one, labelled, to try on the board.

    block: across each step's block, mm
    """
    steps = fit_steps("skadis_thickness", by=0.5, floor=3.0)
    gap = 6.0
    tall = 24.0
    strip = None
    for i, thickness in enumerate(steps):
        x = i * (block + gap)
        # Upside down like the rack: the board side at y=0 facing -y, up the board is -z.
        step = Pos(x, 0, 0) * Box(block, 10, tall, align=(Align.MIN, Align.MIN, Align.MIN))
        label = (Plane.XY.offset(tall) * Pos(x + block / 2, 5) * Rectangle(block, 10)).face()
        step = add_text(step, f"{thickness:g}", label, size=7.3)
        step = skadis_pegs(step, (x + block / 2, 0, tall / 2), pegs="top", board_thickness=thickness, up=(0, 0, -1))
        strip = step if strip is None else strip + step
    # A foot along the backs of the blocks holds the steps together as one print.
    foot = Box(len(steps) * (block + gap) - gap, 6, 2, align=(Align.MIN, Align.MIN, Align.MIN))
    return strip + Pos(0, 10, 0) * foot
