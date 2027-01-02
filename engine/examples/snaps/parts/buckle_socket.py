from nurb import *


@part
def buckle_socket(arm_length=28.0, arm_thickness=2.0, height=6.0, wall=2.0):
    """The socket buckle_tongue clicks into, with a window each side for its hooks.

    arm_length: of each snap arm on the tongue, mm
    arm_thickness: of each arm at its root, mm
    height: of the tongue, mm
    wall: of the socket, mm
    """
    spread, gap = 8.0, 0.5  # the tongue's arms, and the room round it: the catches' own clearance
    inside = 2 * (spread + arm_thickness + gap)
    length = arm_length + 6
    body = Pos(1, 0, -gap - wall) * Box(length, inside + 2 * wall, height + 2 * (gap + wall), align=(Align.MIN, Align.CENTER, Align.MIN))
    body -= Pos(0, 0, -gap) * Box(length + 1, inside, height + 2 * gap, align=(Align.MIN, Align.CENTER, Align.MIN))
    # The tongue's snaps, for their catches only: the arms are on the tongue.
    left = Plane((0, spread, 0), x_dir=(1, 0, 0), z_dir=(0, 0, 1))
    right = Plane((0, -spread, height), x_dir=(1, 0, 0), z_dir=(0, 0, -1))
    for at in (left, right):
        _, catch = snap_arm(arm_length, arm_thickness, width=height, at=at, opens="press", on_this_part=False)
        # Through the wall, so a thumb can press the hook in to let go.
        body -= catch + Pos(0, wall if at is left else -wall, 0) * catch
    # Standing on its mouth: every wall prints upright and each window's top is a short bridge.
    body = Rot(0, -90, 0) * body
    return Pos(0, 0, -body.bounding_box().min.Z) * body
