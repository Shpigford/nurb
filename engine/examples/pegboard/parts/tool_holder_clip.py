from nurb import *

# Clip sizes from the SKÅDIS T-Clip System, copyright Line Arc Line.
# License: CC BY, printables.com/model/256896


@part
def tool_holder_clip(style: Literal["standard", "flush"] = "standard"):
    """The clip that holds the tool holder on the board. Print one for each seat.

    style: with a handle, or level with the seat and turned with pliers
    """
    return skadis_clip(style, board_thickness=measured("skadis_thickness"))
