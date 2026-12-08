from nurb import *


@part
def board_case(
    board: Literal[
        "Raspberry Pi 4 Model B",
        "Raspberry Pi 5",
        "Raspberry Pi Zero 2 W",
        "Raspberry Pi Pico",
        "Arduino Uno R3",
        "Arduino Nano",
        "ESP32-DevKitC V4",
    ] = "Raspberry Pi 4 Model B",
    fixing: Literal["Heat-set insert", "Self-tapping screw"] = "Heat-set insert",
    wall=2.0,
    floor=2.0,
    gap=1.0,
    standoff=6.0,
    draft=False,
):
    """An open case for a circuit board: posts to screw it to, and its ports opened."""
    length, width, height = board_size(board)
    outside = (length + 2 * (gap + wall), width + 2 * (gap + wall), floor + standoff + height + 2.0)
    body = Box(*outside, align=(Align.CENTER, Align.CENTER, Align.MIN))
    body -= Pos(0, 0, floor) * Box(length + 2 * gap, width + 2 * gap, outside[2], align=(Align.CENTER, Align.CENTER, Align.MIN))
    body = mount_board(body, board, at=(0, 0, floor), standoff=standoff, kind="insert" if fixing == "Heat-set insert" else "self-tap")
    if draft:
        return body
    return polish(body, body.edges().group_by(Axis.Z)[-1], 0.6)
