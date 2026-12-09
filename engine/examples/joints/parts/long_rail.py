from nurb import *


@part
def long_rail(length=420.0, joint: Literal["dovetail", "puzzle", "pins"] = "dovetail"):
    """A wall rail longer than most beds, printed in pieces that join where they are cut.

    length: overall length, mm
    joint: how the pieces line up: dovetails or puzzle tabs slide together from above, pins take short lengths of filament
    """
    rail = Box(length, 40, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))
    rail -= Pos(0, 0, 4) * Box(length + 2, 16, 10, align=(Align.CENTER, Align.CENTER, Align.MIN))
    return split_for_bed(rail, joint=joint)
