"""Short bins at widths around the measured one, to drop into the case before printing a set."""

from nurb import *


@part
def organizer_bins_fit_test(height=8.0):
    """One short bin per width around the measured one, its width raised on its floor.

    height: each test bin, enough to lift out with a fingertip
    """
    widths = fit_steps("organizer_bin_width", by=1.0, count=3)
    apart = max(widths) + 4
    # Three in an L so they fit a 256mm bed, tied by thin tabs that snap off before trying them.
    spots = [(0, 0), (apart, 0), (0, apart)]
    out = None
    for (x, y), width in zip(spots, widths):
        step = Pos(x, y, 0) * compartment_bins("A", width, width, height, clearance=0.0, wall=1.6, floor=1.2, radius=8.0)
        out = step if out is None else out + step
    # Centre to centre, so each end is buried in a floor rather than meeting a wall edge on.
    out += Pos(apart / 2, 0, 0) * Box(apart, 3, 1.0, align=(Align.CENTER, Align.CENTER, Align.MIN))
    out += Pos(0, apart / 2, 0) * Box(3, apart, 1.0, align=(Align.CENTER, Align.CENTER, Align.MIN))
    # Lettered last, on the joined print, so each number stays lettering rather than plain solid.
    for (x, y), width in zip(spots, widths):
        out = add_text(out, f"{width:g}", (Plane.XY.offset(1.2) * Pos(x, y) * Rectangle(width - 20, 24)).face(), size=12)
    return out
