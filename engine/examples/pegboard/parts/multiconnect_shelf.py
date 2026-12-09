from nurb import *


@part
def multiconnect_shelf(
    width=110.0,
    height=60.0,
    ledge=40.0,
    board: Literal["openGrid", "Multiboard"] = "openGrid",
):
    """A small shelf that hangs on an openGrid or Multiboard wall by Multiconnect slots.

    width: across the wall, mm
    height: of the back up the wall, mm
    ledge: how far the shelf stands out from the wall, mm
    board: which wall, which sets how far apart the slots are
    """
    back = 6.5
    # The back on the bed, +y up the wall; the ledge stands up from its bottom edge.
    plate = Box(width, height, back, align=(Align.CENTER, Align.CENTER, Align.MIN))
    shelf = Pos(0, -height / 2, 0) * Box(width, 4, back + ledge, align=(Align.CENTER, Align.MIN, Align.MIN))
    return multiconnect_slots(plate + shelf, (0, 0, 0), board=board)
