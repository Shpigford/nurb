"""A removable lid with a choice of rigid or flexible contacts."""

from nurb import *


@part
def grip_lid(length=60.0, width=40.0, style: Literal["rim", "lands", "fingers"] = "fingers", gap=0.2):
    """A non-sealing lid for a rectangular opening. The flat outside face prints on the bed.

    length: inside length of the opening, at least 60 mm
    width: inside width of the opening, at least 26 mm
    style: continuous rim, short pads or flexible fingers with open slots
    gap: clearance per long side in mm, negative for a tighter grip with fingers
    """
    if length < 60 or width < 26:
        raise ValueError("The fingers need an opening at least 60 mm long and 26 mm wide.")
    if not -0.3 <= gap <= 0.4 or (gap < 0 and style != "fingers"):
        raise ValueError("Use 0 to 0.4 mm clearance. Only fingers can take up to 0.3 mm of interference.")
    lid = Pos(0, 0, 1) * Box(length + 8, width + 8, 2)
    if style == "rim":
        rim = Box(length - 0.4, width - 2 * gap, 5) - Box(length - 4.4, width - 4 - 2 * gap, 7)
        return lid + Pos(0, 0, 4.5) * rim

    half = width / 2
    for side in (-1, 1):
        lid += Pos(side * (length / 2 - 1.2), 0, 4.5) * Box(2, 10, 5)
        if style == "lands":
            lid += Pos(0, side * (half - 1 - gap), 4.5) * Box(10, 2, 5)
            continue

        # The slot goes through the cover so the finger is free down to the bed.
        lid -= Pos(-8.5, side * (half - 1.5), 1) * Box(27, 6, 4)
        lid += Pos(-24, side * (half - 2.5), 4.5) * Box(4, 4, 5)
        plane = Plane(origin=(-22, side * (half - 1.4), 7 if side > 0 else 0),
                      x_dir=(1, 0, 0), z_dir=(0, 0, -side))
        lid += leaf_spring(22, travel=0.3, height=7, at=plane, taper=False)

        # The top edge slopes in to guide the lid onto the rim.
        edge = half - gap
        tip = Polygon((half - 3, 0), (edge, 0), (edge, 6.2), (edge - 0.8, 7), (half - 3, 7), align=None)
        pad = extrude(Plane.YZ * tip, amount=4)
        lid += pad if side > 0 else pad.mirror(Plane.XZ)
    return lid
