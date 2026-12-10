"""One piece of a cable channel run, with a lid that snaps on."""

from nurb import *


@part
def cable_channel_piece(
    piece: Literal["Straight", "Corner", "Tee", "Cross", "Wye", "Bend"] = "Straight",
    length=100.0,
    width=22.0,
    height=15.0,
    angle=45.0,
    mount: Literal["Adhesive", "Screws", "openGrid", "Multiboard"] = "Adhesive",
):
    """One piece of a cable channel run, its lid printed beside it. Pieces butt end to end.

    piece: the shape of the piece
    length: end to end across the piece, mm
    width: inside, mm
    height: inside, mm
    angle: how far a bend or each branch of a wye turns, degrees
    mount: tape, wood screws, or Multiconnect slots for a grid wall
    """
    base, lid = cable_channel(piece.lower(), length, width, height, angle=angle, mount=mount)
    return channel_print(base, lid)
