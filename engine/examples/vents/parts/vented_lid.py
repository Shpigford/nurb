from nurb import *


@part
def vented_lid(
    width=120.0,
    length=80.0,
    thickness=2.5,
    lip=5.0,
    vent_width=80.0,
    vent_length=50.0,
    cell=6.0,
    vent: Literal["hex", "round", "slot"] = "hex",
    draft=False,
):
    """A lid for a box, printed top face down, with a vent cut through its middle."""
    plate = Box(width, length, thickness, align=(Align.CENTER, Align.CENTER, Align.MIN))
    # The lip sits inside the box's walls: 2mm walls and 0.3mm of slip on each side.
    inset = 2.0 + 0.3
    ring = Box(width - 2 * inset, length - 2 * inset, lip, align=(Align.CENTER, Align.CENTER, Align.MIN))
    ring -= Box(width - 2 * inset - 4, length - 2 * inset - 4, lip, align=(Align.CENTER, Align.CENTER, Align.MIN))
    body = plate + Pos(0, 0, thickness) * ring
    body -= Pos(0, 0, thickness / 2) * grille(vent_width, vent_length, thickness + 2, shape=vent, cell=cell)
    if draft:
        return body
    return chamfer(body.edges().group_by(Axis.Z)[-1], length=0.6)
