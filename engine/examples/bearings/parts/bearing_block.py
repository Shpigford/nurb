from nurb import *


@part
def bearing_block(
    bearing_size: Literal["608", "625", "688", "6001"] = "608",
    wall=3.0,
    base=6.0,
    screw: Literal["M3", "M4"] = "M4",
    draft=False,
):
    """A block that holds a ball bearing flat for a spinning shaft: a spool roller, a turntable, a pulley.

    bearing_size: the number on the bearing's box; a 608 is the skateboard one
    wall: plastic around the bearing, mm
    base: height of the block under the bearing, mm
    screw: size of the two screws that hold the block down
    """
    from nurb.bearings import BALL

    _, outside, width = BALL[bearing_size]
    if wall < 2:
        reject(f"wall {wall:g} is too thin to hold a pressed bearing: give it 2mm or more", param="wall")
    # The pocket is 0.1 over the race, so the wall is measured from there.
    across = outside + 0.1 + 2 * wall
    height = base + width
    reach = across / 2 + 4 + float(screw[1:])
    block = Cylinder(across / 2, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    foot = Box(2 * reach + 8, across * 0.6, 4, align=(Align.CENTER, Align.CENTER, Align.MIN))
    body = block + foot
    # The bearing presses in from the top, and the shaft runs on down through the base.
    body -= bearing(Pos(0, 0, height) * Rot(180, 0, 0), bearing_size, through=base + 1)
    for x in (-reach, reach):
        body -= fasten(Pos(x, 0, 4) * Rot(180, 0, 0), screw, "clearance", depth=5, screw=12)
    if draft:
        return body
    return polish(body, body.edges().filter_by(lambda e: e.bounding_box().min.Z > 0.1 and e.bounding_box().max.Z > height - 0.1), 0.6)
