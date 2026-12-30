from nurb import *


@assembly
def plier_sheath(long=150.0, head=22.0, waist=16.0, grips=48.0, deep=11.0, thick=2.4, rim=11.0):
    """A sheath formed over a pair of pliers, their jaws down, the grips standing out of it."""
    rounded = lambda body: fillet(body.faces().sort_by(Axis.Z)[-1].edges(), 1.5)
    half = [(5, -long / 2), (head / 2, -long / 2 + 38), (waist / 2, -long / 2 + 54), (grips / 2, 0), (grips / 2, long / 2 - 45)]
    pliers = make_face(Polyline(*half, *((-x, y) for x, y in reversed(half)), half[0]))
    pliers = fillet(pliers.vertices().filter_by(lambda v: v.Y < 1), 4)
    front = leather_mold(pliers, deep, thick, rim)
    back = leather_back(front, thick)
    back, front, thread = leather_stitch(back, front, along=leather_edge(back, 5, open="top"), spacing=5, thread=1.0)
    held = obstacle(Pos(0, 0, 0.15) * rounded(extrude(pliers, deep)), "Pliers")
    return [held, made(back, "leather", "Back", material="vegetable-tanned leather"), made(front, "leather", "Front", material="vegetable-tanned leather"), thread]
