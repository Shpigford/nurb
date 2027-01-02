from nurb import *

# Seat and clip: SKÅDIS T-Clip System, copyright Line Arc Line, drawn anew by nurb.
# License: CC BY 4.0, printables.com/model/256896-skadis-t-clip-system


@part
def tool_holder_clip(style: Literal["standard", "flush"] = "standard"):
    """The clip that holds the tool holder on the board. Print one for each seat.

    style: with a handle, or level with the seat and turned with pliers
    """
    return skadis_clip(style, board_thickness=measured("skadis_thickness"))
