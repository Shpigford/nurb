from nurb import *

# Seat and clip: SKÅDIS T-Clip System, copyright Line Arc Line, drawn anew by nurb.
# License: CC BY 4.0, printables.com/model/256896-skadis-t-clip-system


@part
def tool_holder(
    width=120.0,
    height=70.0,
    shelf=36.0,
    holes=4,
    hole=12.0,
    seats: Literal["two", "stable", "all"] = "two",
):
    """A holder for heavy tools, clamped to an IKEA SKÅDIS board by T-clips, that prints on its back.

    width: across the board, mm
    height: of the back, up the board, mm
    shelf: how far the shelf stands out from the back, mm
    holes: across the shelf
    hole: across each hole, mm
    seats: which of the board's holes get a clip
    """
    thick = 4.0
    pitch = width / holes
    if hole > min(pitch - 3, shelf - 2 * thick):
        reject(f"a {hole:g}mm hole does not fit here: use fewer or smaller holes, or a deeper shelf", param="hole")
    # The back lies on the bed, so the layers of the shelf's root run into it. +y is up the board.
    back = Box(width, height, thick, align=(Align.CENTER, Align.CENTER, Align.MIN))
    ledge = Pos(0, -height / 2, 0) * Box(width, 5, thick + shelf, align=(Align.CENTER, Align.MIN, Align.MIN))
    holder = back + ledge
    for i in range(holes):
        holder -= Pos(-width / 2 + pitch * (i + 0.5), -height / 2 + 2.5, thick + shelf / 2) * Rot(90, 0, 0) * Cylinder(hole / 2, 6)
    return skadis_clip_seats(holder, (0, 0, 0), seats=seats)
