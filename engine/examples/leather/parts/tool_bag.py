from nurb import *


@assembly
def tool_bag(wide=220.0, tall=160.0, deep=60.0, thick=2.0, side=1.6, corner=40.0, tape=62.0, tape_deep=30.0):
    """An open bag, its two panels joined by a gusset, with a pocket in front that stands off for a tape measure."""
    panel = leather(fillet(Rectangle(wide, tall).vertices().group_by(Axis.Y)[0], corner), thick)
    path = leather_pocket(tape, tape_deep, 12, thick=side)
    pocket = leather_fold(path, 70, side, grain="in")
    across = pocket.bounding_box().size.X
    front = Pos(0, 0, deep + thick) * panel
    pocket = Pos(-across / 2, 10, deep + 2 * thick + side) * pocket
    threads = []
    for x in (-1, 1):
        at = x * (across / 2 - 5)
        front, pocket, thread = leather_stitch(front, pocket, along=[(at, 42, deep + 2 * thick), (at, -22, deep + 2 * thick)], spacing=4, thread=0.8)
        threads.append(thread)
    gusset = leather_gusset(panel, deep, side, flange=9)
    back, gusset, thread = leather_stitch(panel, gusset, along=leather_edge(panel, 4, open="top"), spacing=4, thread=0.8)
    front, gusset, other = leather_stitch(front, gusset, along=leather_edge(Pos(0, 0, deep + thick) * panel, 4, open="top"), spacing=4, thread=0.8)
    soft = "vegetable-tanned leather"
    return [made(back, "leather", "Back", material=soft), made(front, "leather", "Front", material=soft), made(pocket, "leather", "Tape pocket", material=soft), made(gusset, "leather", "Gusset", material=soft), *threads, thread, other]
