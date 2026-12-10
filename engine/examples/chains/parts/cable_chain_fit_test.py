from nurb import *


@part
def cable_chain_fit_test():
    """Two links and their ends at each pivot gap around the measured one, labelled, to find the one that turns freely."""
    bodies = []
    for i, gap in enumerate(fit_steps("chain_gap", by=0.1, floor=0.3)):
        chain = Pos(0, i * 30.0, 0) * drag_chain(2, gap=gap)
        first, *rest = chain.solids()
        box = first.bounding_box()
        # A label plate ahead of the fixed end, so the screw holes keep their room.
        plate = Pos(box.min.X, box.center().Y, 0) * Box(16, box.size.Y, 2, align=(Align.MAX, Align.CENTER, Align.MIN))
        plate = add_text(plate, f"{gap:g}", size=7.5)
        bodies += [first + plate, *rest]
    return print_in_place(*bodies)
