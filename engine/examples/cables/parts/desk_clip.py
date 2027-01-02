from nurb import *


@part
def desk_clip(cable=6.0, width=8.0, base: Literal["Screw", "Adhesive"] = "Screw"):
    """A clip that snaps over a cable and holds it to a wall or the underside of a desk.

    cable: the cable's diameter, mm
    width: how long the clip is along the cable, mm
    base: screwed on, or stuck on with double-sided foam tape
    """
    return cable_clip(cable, width=width, base=base.lower(), material="pla")
