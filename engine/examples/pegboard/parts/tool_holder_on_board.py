from nurb import *


@assembly
def tool_holder_on_board():
    """The tool holder clamped to the board by its clips."""
    # It prints on its back and hangs upright.
    return skadis_hung(Rot(90, 0, 0) * use("tool_holder"), use("tool_holder_clip"))
