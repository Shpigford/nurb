from nurb import *


@part
def cable_chain(
    links=12,
    width=12.0,
    height=10.0,
    bend_radius=40.0,
    mount: Literal["screws", "multiconnect"] = "screws",
    screw: Literal["M3", "M4"] = "M3",
):
    """A cable drag chain that prints already joined, for a printer bed, a laser gantry or a desk that rises.

    links: how many links between the two ends
    width: of the space inside for the cables, mm
    height: of the space inside for the cables, mm
    bend_radius: the tightest the chain curls, to the pins, mm
    mount: screws through each end, or Multiconnect slots to hang it on an openGrid wall
    screw: size of the flat head screws that hold each end
    """
    return drag_chain(
        links, width, height, bend_radius, gap=measured("chain_gap"), mount=mount, screw=screw
    )
