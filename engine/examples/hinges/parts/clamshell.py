from nurb import *


@part
def clamshell(width=40.0, depth=30.0, height=12.0, wall=1.6, diameter=6.0, knuckles=3):
    """A case in two halves, printed open side by side, that folds shut on its hinge.

    width: along the hinge, mm
    depth: of each half, front to back, mm
    height: of each half, mm
    wall: thickness of the walls and floors, mm
    diameter: of the hinge knuckles, mm
    knuckles: how many
    """
    r = diameter / 2
    # The halves stand apart by enough that each knuckle ends inside its own back wall.
    apart = r - wall + 0.2

    def half(side):
        shell = Box(width, depth, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
        shell -= Pos(0, 0, wall) * Box(width - 2 * wall, depth - 2 * wall, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
        return Pos(0, side * (apart + depth / 2), 0) * shell

    # On the rim, so the halves fold rim onto rim.
    axis = Axis((0, 0, height), (1, 0, 0))
    base, lid = add_hinge(half(-1), half(1), axis, width / 2, diameter, knuckles)
    return print_in_place(base, lid)
