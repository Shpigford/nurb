from nurb import *


@part
def skadis_rack(
    width=100.0,
    height=70.0,
    shelf=40.0,
    holes=5,
    hole=9.0,
    pegs: Literal["stable", "top", "all"] = "stable",
    shift_across=0.0,
    shift_up=0.0,
):
    """A screwdriver rack that hangs on an IKEA SKÅDIS board: a shelf with holes along the top of a back.

    width: across the board, mm
    height: of the back, up the board, mm
    shelf: how far the shelf stands out from the board, mm
    holes: across the shelf
    hole: across each hole, mm
    pegs: which of the board's holes get a hook
    shift_across: moves the hooks along the board, mm
    shift_up: moves the hooks up the board, mm
    """
    thick = 4.0
    if hole > shelf - 2 * thick:
        reject(f"a {hole:g}mm hole does not fit a {shelf:g}mm shelf: make the shelf {hole + 2 * thick:g}mm or more", param="hole")
    pitch = width / holes
    if hole > pitch - 3:
        reject(f"{holes} holes of {hole:g}mm leave too little between them across {width:g}mm: use fewer or smaller holes", param="holes")
    # Printed upside down from how it hangs: the shelf flat on the bed, the back rising
    # from it with its board side at y=0 facing -y. Up the wall is -z, so every hook
    # grows from the back at 45 degrees.
    back = Box(width, thick, height, align=(Align.CENTER, Align.MIN, Align.MIN))
    ledge = Box(width, shelf, thick, align=(Align.CENTER, Align.MIN, Align.MIN))
    rack = back + ledge
    for i in range(holes):
        rack -= Pos(-width / 2 + pitch * (i + 0.5), thick + (shelf - thick) / 2, 0) * Cylinder(hole / 2, thick, align=(Align.CENTER, Align.CENTER, Align.MIN))
    return skadis_pegs(
        rack,
        (0, 0, height / 2),
        pegs=pegs,
        shift=(shift_across, shift_up),
        board_thickness=measured("skadis_thickness"),
        up=(0, 0, -1),
    )
