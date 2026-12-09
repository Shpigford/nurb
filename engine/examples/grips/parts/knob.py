from nurb import *


@part
def knob(
    diameter=30.0,
    height=18.0,
    shaft=6.0,
    pitch=2.0,
    pattern: Literal["diamond", "straight"] = "diamond",
    draft=False,
):
    """A knob for a 6mm D-shaft, printed standing on its skirt, knurled all round.

    diameter: across the knurl's ridges, mm
    height: overall, mm
    shaft: the shaft's diameter, mm
    pitch: ridge to ridge round the knurl, mm
    pattern: diamond grips both ways, straight only round
    """
    skirt = 3.0
    depth = pitch / 3
    body = Cylinder(diameter / 2 + 2, skirt, align=(Align.CENTER, Align.CENTER, Align.MIN))
    # The core stops just inside the knurl's valleys, so the knurl is the surface.
    body += Cylinder(diameter / 2 - depth - 0.1, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    if not draft:
        rim = body.edges().filter_by(GeomType.CIRCLE).filter_by(lambda e: abs(e.center().Z - skirt) < 1e-6)
        body = chamfer(rim.sort_by(lambda e: -e.radius)[0], length=1.0)
    grip = Mesh(body) + Pos(0, 0, skirt) * knurl(diameter, height - skirt, pattern=pattern, pitch=pitch, depth=depth)
    # The knurl is solid through, so the shaft is cut after it: a D, round with one flat
    # 1.5mm off centre, 0.15mm of slip, and a pointed roof that needs no support.
    radius = shaft / 2 + 0.15
    reach = height - 4
    bore = Cylinder(radius, reach, align=(Align.CENTER, Align.CENTER, Align.MIN))
    bore += Pos(0, 0, reach) * Cone(radius, 0, radius, align=(Align.CENTER, Align.CENTER, Align.MIN))
    bore -= Pos(0, 1.5 + 0.15, 0) * Box(shaft, shaft, height, align=(Align.CENTER, Align.MIN, Align.MIN))
    return grip - bore
