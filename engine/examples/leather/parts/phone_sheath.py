from nurb import *


@assembly
def phone_sheath(wide=76.0, tall=150.0, deep=9.0, corner=10.0, thick=2.0, rim=9.0):
    """A pocket formed over a phone, on a flat back."""
    rounded = lambda body: fillet(body.faces().sort_by(Axis.Z)[-1].edges(), 1.5)
    phone = RectangleRounded(wide, tall, corner)
    front = leather_mold(phone, deep, thick, rim)
    back = leather_back(front, thick)
    back, front, thread = leather_stitch(back, front, along=leather_edge(back, 4, open="top"), spacing=4, thread=0.8)
    held = obstacle(Pos(0, 0, 0.15) * rounded(extrude(phone, deep)), "Phone")
    return [held, made(back, "leather", "Back", material="vegetable-tanned leather"), made(front, "leather", "Front", material="vegetable-tanned leather"), thread]
