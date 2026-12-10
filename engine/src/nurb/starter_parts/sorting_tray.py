"""A sorting tray split into compartments, for a drawer, a desk or a workbench."""

from nurb import *


@part
def sorting_tray(
    layout: Annotated[Layout, Main] = "AAB/CDB/EEB",
    space_width: Annotated[float, Group("Space it fills")] = 162.0,
    space_depth: Annotated[float, Group("Space it fills")] = 112.0,
    clearance: Annotated[float, Group("Space it fills")] = 1.0,
    height: Annotated[float, Group("Space it fills")] = 32.0,
    scoop: Annotated[float, Group("Walls")] = 8.0,
    wall: Annotated[float, Group("Walls")] = 1.6,
    divider: Annotated[float, Group("Walls")] = 1.2,
    floor: Annotated[float, Group("Walls")] = 1.2,
):
    """A tray with a compartment for each letter of its layout.

    layout: the compartments, seen from above with the back at the top
    space_width: the inside of the drawer or box it goes in, left to right
    space_depth: the inside of the drawer or box it goes in, front to back
    clearance: the gap left on each side, so the tray drops in and lifts out
    height: outside, from the table to the rim
    scoop: how far each floor curves up into its walls, so small parts slide out
    wall: the outer wall
    divider: the walls between compartments
    floor: the floor under every compartment
    """
    if clearance < 0:
        reject("clearance cannot be negative: 0 is a tight fit, 1 drops in easily", param="clearance")
    return compartments(layout, space_width - 2 * clearance, space_depth - 2 * clearance, height, wall=wall, divider=divider, floor=floor, scoop=scoop)
