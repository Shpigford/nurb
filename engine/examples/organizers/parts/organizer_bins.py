"""Bins for an organizer case that takes removable bins, laid out as one set."""

from nurb import *


@part
def organizer_bins(
    layout: Annotated[Layout, Main] = "AB/CC/DE/FF",
    height: Annotated[float, Group("Size")] = 45.0,
    scoop: Annotated[float, Group("Walls")] = 6.0,
    wall: Annotated[float, Group("Walls")] = 1.6,
    floor: Annotated[float, Group("Walls")] = 1.6,
):
    """A bin for each compartment of the layout, sized to fit a Milwaukee PACKOUT organizer.

    layout: the bins, seen from above with the back of the case at the top
    height: from the table to the rim, at most what fits under the closed lid
    scoop: how far each floor curves up into its walls
    wall: each bin's wall
    floor: each bin's floor
    """
    cell = measured("organizer_cell")
    clearance = cell - measured("organizer_bin_width")
    if height > measured("organizer_bin_height"):
        reject(f"bins taller than {measured('organizer_bin_height'):g}mm stop the lid closing", param="height")
    # Corners rounder than a bought bin's still drop in, and a curved corner does not peel off the bed.
    return compartment_bins(layout, cell, cell, height, clearance=clearance, wall=wall, floor=floor, radius=8.0, scoop=scoop)
