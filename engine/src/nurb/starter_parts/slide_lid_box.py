"""A box with a lid that slides in along a track in its walls."""

from nurb import *


@part
def slide_lid_box(length=90.0, width=60.0, height=35.0, wall=2.4, lid=3.0, clearance=0.3):
    """A box whose lid slides in through a slot in the front wall. Box and lid print side by side.

    length: outside length, along the way the lid slides
    width: outside width
    height: outside height, lid included
    wall: thickness of the walls and floor
    lid: thickness of the lid
    clearance: play in the lid's track; raise it if the lid sticks
    """
    box = Box(width, length, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    box -= Pos(0, 0, wall) * Box(width - 2 * wall, length - 2 * wall, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    box, cover = sliding_lid(box, wall, lid, clearance=clearance)
    # Laid flat beside the box, its wide side down, as it prints.
    cover = Pos(width + 10, 0, -cover.bounding_box().min.Z) * cover
    return print_in_place(box, cover)
