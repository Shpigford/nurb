from nurb import *


@part
def wall_plate(
    width=100.0,
    height=70.0,
    thickness=8.0,
    mount: Literal["Keyholes", "Adhesive strips", "French cleat"] = "Keyholes",
    screw: Literal["#6", "#8", "#10"] = "#8",
):
    """A plate that hangs on a wall, the back of a sign or a key rack.

    width: across, mm
    height: up the wall, mm
    thickness: mm
    mount: how it hangs: two keyholes on screws, two adhesive strips, or a French cleat for heavy loads
    screw: the wall screws the keyholes hang on
    """
    # Modelled back down on the bed, +y up the wall.
    plate = Box(width, height, thickness, align=(Align.CENTER, Align.CENTER, Align.MIN))
    if mount == "Keyholes":
        for x in (-width / 3, width / 3):
            plate -= keyhole(Pos(x, height / 4 - 10, 0), screw)
        return plate
    if mount == "Adhesive strips":
        # Tab end on the bottom edge, so each pull tab hangs out below the plate.
        for x in (-width / 4, width / 4):
            plate -= strip_recess(Pos(x, -height / 2, 0), "medium")
        return plate
    # The cleat's frame has the wall at y=0 and z up; this turns it onto the plate's back.
    cleat = Pos(0, height / 2 - 24, 0) * Rot(0, 0, 180) * Rot(90, 0, 0) * Pos(0, -8, 0) * french_cleat(width, "part")
    # A spacer at the bottom the cleat's depth, so the plate hangs plumb.
    spacer = Pos(0, -height / 2, -8) * Box(width, 8, 8, align=(Align.CENTER, Align.MIN, Align.MIN))
    # Prints face down: the cleat's bevel is a 45 degree overhang that needs no support.
    return Pos(0, 0, thickness) * Rot(180, 0, 0) * (plate + cleat + spacer)
