from nurb import *


@part
def pivot_arm(
    length=60.0,
    thickness=6.0,
    axle: Literal["Screw", "Dowel pin"] = "Screw",
    peg_height=8.0,
):
    """An arm that swings on a steel axle and carries a steel peg at its tip.

    length: between the axle and the peg, mm
    thickness: of the arm, mm
    axle: an M4 screw with a nut on the far side, or a 4mm dowel pin
    peg_height: how far the 3mm peg stands out of the arm, mm
    """
    width = 14.0
    arm = Box(length, width, thickness, align=(Align.MIN, Align.CENTER, Align.MIN))
    arm += Cylinder(width / 2, thickness, align=(Align.CENTER, Align.CENTER, Align.MIN))
    arm += Pos(length, 0, 0) * Cylinder(width / 2, thickness, align=(Align.CENTER, Align.CENTER, Align.MIN))
    # The arm turns on its axle, so a moving fit there; the peg is pressed in and stays.
    if axle == "Screw":
        arm -= pin((0, 0, 0), "M4", 20, fit="moving", depth=thickness)
    else:
        arm -= pin((0, 0, 0), 4, 20, fit="moving", depth=thickness)
    arm -= pin(Pos(length, 0, thickness) * Rot(180, 0, 0), 3, thickness - 1 + peg_height, depth=thickness - 1)
    return arm
