from nurb import *


@part
def pull_plate(
    length=80.0,
    width=26.0,
    thickness=5.0,
    pitch=3.0,
    pattern: Literal["ribs", "hex"] = "ribs",
    draft=False,
):
    """A plate to pull a sliding panel by, two M3 screws, a grip between them.

    length: end to end, mm
    width: across, mm
    thickness: of the plate, mm
    pitch: from one rib or bump to the next, mm
    pattern: ribs for a thumb pushing one way, hex for any direction
    """
    plate = Box(length, width, thickness, align=(Align.CENTER, Align.CENTER, Align.MIN))
    countersink = Rot(180, 0, 0) * hole("M3", thickness + 1, kind="countersink")
    reach = length / 2 - 7
    for x in (-reach, reach):
        plate -= Pos(x, 0, thickness) * countersink
    if not draft:
        plate = chamfer(plate.edges().group_by(Axis.Z)[-1], length=1.0)
    # The patch stops short of the screw heads and the chamfer.
    patch = grip_pattern(2 * reach - 14, width - 6, pattern=pattern, pitch=pitch)
    return Mesh(plate) + Pos(0, 0, thickness) * patch
