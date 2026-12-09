from nurb import *


@part
def pencil_box(length=200.0, width=60.0, height=30.0, wall=2.4, lid=3.0):
    """A pencil box whose lid slides in along a track in its walls. Box and lid print side by side.

    length: outside length, along the way the lid slides, mm
    width: outside width, mm
    height: outside height, lid included, mm
    wall: thickness of the walls and floor, mm
    lid: thickness of the lid, mm
    """
    box = Box(width, length, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    box -= Pos(0, 0, wall) * Box(width - 2 * wall, length - 2 * wall, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    box, cover = sliding_lid(box, wall, lid, clearance=measured("lid_fit"))
    # Laid flat beside the box, its wide side down, as it prints.
    cover = Pos(width + 10, 0, -cover.bounding_box().min.Z) * cover
    return print_in_place(box, cover)
