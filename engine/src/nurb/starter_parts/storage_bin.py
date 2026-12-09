"""A gridfinity bin for any gridfinity baseplate."""

from nurb import *


@part
def storage_bin(
    grid_x=2,
    grid_y=1,
    height_units=6,
    lip=True,
    magnets: Literal["None", "Press-fit", "Embedded"] = "None",
):
    """A gridfinity bin that drops into any gridfinity baseplate.

    grid_x: cells across, 42mm each
    grid_y: cells deep, 42mm each
    height_units: height in 7mm units, not counting the stacking lip
    lip: the rim another bin stacks on
    magnets: 6x2mm magnets in the bottom, pressed in after printing or dropped in mid-print
    """
    method = {"None": None, "Press-fit": "press", "Embedded": "embed"}[magnets]
    return gridfinity_bin(grid_x, grid_y, height_units, lip=lip, magnets=method)
