from nurb import *


@part
def buckle_tongue(arm_length=28.0, arm_thickness=2.0, height=6.0):
    """The tongue of a side-release buckle: two snap arms that click into buckle_socket.

    arm_length: of each snap arm, mm
    arm_thickness: of each arm at its root, mm
    height: of the buckle, which is each arm's width, mm
    """
    spread = 8.0  # each arm's inner face from the middle
    tongue = Box(12, 2 * (spread + arm_thickness) + 10, height, align=(Align.MAX, Align.CENTER, Align.MIN))
    # A strap passes through the slot.
    tongue -= Pos(-6, 0, 0) * Box(3, 2 * spread + 8, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    # Lying on the bed, bending sideways, hooks facing out. A buckle opens often, and its
    # square backed hooks hold until a thumb presses them in through the socket's windows.
    left = Plane((0, spread, 0), x_dir=(1, 0, 0), z_dir=(0, 0, 1))
    right = Plane((0, -spread, height), x_dir=(1, 0, 0), z_dir=(0, 0, -1))
    for at in (left, right):
        arm, _ = snap_arm(arm_length, arm_thickness, width=height, at=at, opens="press")
        tongue += arm
    return tongue
