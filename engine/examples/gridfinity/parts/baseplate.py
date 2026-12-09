from nurb import *


@part
def baseplate(
    grid_x=3,
    grid_y=2,
    magnets: Literal["None", "Press-fit", "Embedded"] = "None",
):
    """A gridfinity baseplate for a drawer or a shelf, one socket per 42mm cell.

    grid_x: sockets across
    grid_y: sockets deep
    magnets: 6x2mm magnets under each bin's corners, on a 3.6mm floor
    """
    method = {"None": None, "Press-fit": "press", "Embedded": "embed"}[magnets]
    return gridfinity_baseplate(grid_x, grid_y, magnets=method)
