from nurb import *


@part
def jar_lid(diameter=60.0, height=50.0, wall=2.0):
    """The lid for jar, printed top down, its skirt grooved for the jar's bead.

    diameter: of the jar, mm
    height: of the jar, mm
    wall: of the lid, mm
    """
    fit = 0.2  # on the radius, so the skirt slides over the rim
    bore = diameter / 2 + fit
    skirt = 9.0
    lid = Pos(0, 0, height - skirt) * Cylinder(bore + wall, skirt + wall, align=(Align.CENTER, Align.CENTER, Align.MIN))
    lid -= Pos(0, 0, height - skirt) * Cylinder(bore, skirt, align=(Align.CENTER, Align.CENTER, Align.MIN))
    _, groove = snap_ring(diameter, at=Plane.XY.offset(height - 6), on_this_part=False)
    lid -= groove
    # Top down on the bed, so the skirt rises from a flat face.
    return Pos(0, 0, height + wall) * Rot(180, 0, 0) * lid
