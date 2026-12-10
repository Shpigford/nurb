from nurb import *


@part
def table_lamp_base_fit_test():
    """The top of the base around the pipe hole, to try the pipe through before the whole base prints."""
    return cut_from("table_lamp_base", Pos(0, 0, 82) * Box(40, 40, 8, align=(Align.CENTER, Align.CENTER, Align.MIN)))
