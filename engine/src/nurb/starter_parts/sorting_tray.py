"""A sorting tray split into compartments, for a drawer, a desk or a workbench."""

from nurb import *


@part
def sorting_tray(
    layout: Annotated[Layout, Main] = "AAB/CDB/EEB",
    width: Annotated[float, Group("Size")] = 160.0,
    depth: Annotated[float, Group("Size")] = 110.0,
    height: Annotated[float, Group("Size")] = 32.0,
    scoop: Annotated[float, Group("Walls")] = 8.0,
    wall: Annotated[float, Group("Walls")] = 1.6,
    divider: Annotated[float, Group("Walls")] = 1.2,
    floor: Annotated[float, Group("Walls")] = 1.2,
):
    """A tray with a compartment for each letter of its layout.

    layout: the compartments, seen from above with the back at the top
    width: outside, left to right
    depth: outside, front to back
    height: outside, from the table to the rim
    scoop: how far each floor curves up into its walls, so small parts slide out
    wall: the outer wall
    divider: the walls between compartments
    floor: the floor under every compartment
    """
    return compartments(layout, width, depth, height, wall=wall, divider=divider, floor=floor, scoop=scoop)
