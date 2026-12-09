from nurb import *


@part
def tie_down_plate(length=70.0, cable=8.0, plate=3.0, tie: Literal["2.5", "3.6", "4.8"] = "3.6"):
    """A plate that holds a cable along it with zip ties: two through-slot pairs and an anchor.

    length: along the cable, mm
    cable: the cable's diameter, mm
    plate: thickness, mm
    tie: the zip ties' width as sold, mm
    """
    body = Box(cable + 22, length, plate, align=(Align.CENTER, Align.CENTER, Align.MIN))
    for y in (-length / 3, length / 3):
        body -= zip_tie_slot(Pos(0, y, plate) * Rot(180, 0, 0), plate, width=tie, cable=cable)
    body += zip_tie_anchor(Pos(0, 0, plate), width=tie)
    return body
