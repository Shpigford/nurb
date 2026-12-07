from nurb import *


@part
def door_hinge(
    length=40.0,
    diameter=9.0,
    knuckles=5,
    leaf=18.0,
    screw: Literal["M3", "M4"] = "M3",
    kind: Literal["in_place", "pin", "snap"] = "in_place",
):
    """A hinge for a cabinet door or a box lid, two leaves flat on the bed.

    length: along the pin, mm
    diameter: of the knuckles, mm
    knuckles: how many
    leaf: width of each leaf from the pin, mm
    screw: size of the flat head screws that hold it
    kind: in_place prints already pinned, pin takes a length of filament, snap clips apart
    """
    # As thick as folding flat allows, up to 4mm, so a countersink leaves floor under it.
    thickness = min(4.0, diameter / 2 - 0.5)
    if screw == "M4" and thickness < 3.5:
        reject(
            f"an M4 countersink is 2.4mm deep and a {diameter:g}mm hinge has {thickness:g}mm leaves: "
            "raise diameter to 8 or more, or use M3",
            param="diameter",
        )
    plate = Box(length, leaf, thickness, align=(Align.CENTER, Align.MIN, Align.MIN))
    fixed = Rot(0, 0, 180) * plate
    moving = plate
    axis = Axis((0, 0, diameter / 2), (1, 0, 0))
    fixed, moving = add_hinge(fixed, moving, axis, length, diameter, knuckles, kind=kind)
    countersink = Rot(180, 0, 0) * hole(screw, thickness + 1, kind="countersink")
    # The holes sit in the outer half of each leaf, clear of the notches the knuckles swing through.
    reach = leaf * 0.7
    for x in (-length / 4, length / 4):
        fixed -= Pos(x, -reach, thickness) * countersink
        moving -= Pos(x, reach, thickness) * countersink
    return print_in_place(fixed, moving)
