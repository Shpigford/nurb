from nurb import *


@part
def weighted_base(
    diameter=90.0,
    height=16.0,
    weights=3,
    weight_size: Literal["25x3", "20x5"] = "25x3",
    screw: Literal["M5", "M6"] = "M5",
    draft=False,
):
    """A heavy round base for a lamp or a stand, a rod screwed into its middle.

    The weights and the nut are closed in as it prints, so the 3MF pauses for them. The
    nut sits low, so the rod pulls it against the whole base rather than a thin cover,
    and the plastic around it gets more walls and infill.
    """
    body = Cylinder(diameter / 2, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    body -= fasten(Pos(0, 0, 0), screw, kind="nut", depth=height, embed=True)
    for i in range(weights):
        body -= weight(Rot(0, 0, 360 * i / weights) * Pos(diameter / 4 + 4, 0, 0), weight_size)
    print_settings(Cylinder(9, height, align=(Align.CENTER, Align.CENTER, Align.MIN)), walls=6, infill=50)
    if draft:
        return body
    return chamfer(body.edges().group_by(Axis.Z)[-1], length=1.0)
