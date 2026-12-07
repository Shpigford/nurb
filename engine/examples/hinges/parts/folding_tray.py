from nurb import *

CORNER = 8.0  # radius of the trays' outside corners, mm


@part
def folding_tray(width=60.0, depth=40.0, floor=1.6, rim=8.0, hinge=0.5):
    """A tray that folds in half along a bendy strip, for printing in PP.

    width: along the fold, mm
    depth: of each half, mm
    floor: thickness of the floor, mm
    rim: height of the walls, mm
    hinge: thickness of the bending strip, mm
    """
    def half(side):
        # PP shrinks hard as it cools, so every outside corner is rounded: a sharp one
        # is where the first layer peels.
        tray = Box(width, depth, rim, align=(Align.CENTER, Align.CENTER, Align.MIN))
        tray = fillet(tray.edges().filter_by(Axis.Z), CORNER)
        # The pocket follows the same curve, or the wall thins to nothing at each corner.
        pocket = Box(width - 2 * floor, depth - 2 * floor, rim, align=(Align.CENTER, Align.CENTER, Align.MIN))
        tray -= Pos(0, 0, floor) * fillet(pocket.edges().filter_by(Axis.Z), CORNER - floor)
        return Pos(0, side * (depth / 2 + 1.5), 0) * tray

    # The strip runs along the straight stretch between the rounded corners.
    return living_hinge(half(-1), half(1), Axis((0, 0, 0), (1, 0, 0)), width - 2 * CORNER, span=3.0, thickness=hinge)
