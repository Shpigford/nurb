from nurb import *


@part
def hinged_box(size=25.4, wall=1.6, diameter=6.0, knuckles=3):
    """A small box whose lid prints hanging behind it, already hinged, and swings up and over to close.

    size: outside width, depth and height of the box, mm
    wall: thickness of the walls, floor and lid, mm
    diameter: of the hinge knuckles, mm
    knuckles: how many
    """
    box = Box(size, size, size, align=(Align.CENTER, Align.CENTER, Align.MIN))
    box -= Pos(0, 0, wall) * Box(size - 2 * wall, size - 2 * wall, size, align=(Align.CENTER, Align.CENTER, Align.MIN))
    r = diameter / 2
    # The axis sits behind the back wall with each knuckle inside its own wall's
    # thickness, and as far above the rim as the lid hangs out from it, so the lid
    # swung 270 degrees lands flat on the rim.
    behind = r - wall + 0.1
    hang = r - wall + 0.4
    axis_y = size / 2 + behind
    axis_z = size + hang + wall
    lid = Pos(0, axis_y + hang + wall / 2, 0) * Box(size, wall, axis_z, align=(Align.CENTER, Align.CENTER, Align.MIN))
    axis = Axis((0, axis_y, axis_z), (1, 0, 0))
    box, lid = add_hinge(box, lid, axis, size - 2 * wall, diameter, knuckles, through=(0, 270))
    return print_in_place(box, lid)
