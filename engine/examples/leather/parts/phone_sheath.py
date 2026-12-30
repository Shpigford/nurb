from nurb import *


@assembly
def phone_sheath(wide=76.0, tall=150.0, deep=9.0, corner=10.0, thick=2.0, rim=9.0):
    """A pocket formed over a phone, on a flat back."""
    phone = RectangleRounded(wide, tall, corner)
    front = Pos(0, 0, thick) * leather_mold(phone, deep, thick, rim)
    box = front.bounding_box()
    back = leather(Pos(0, (box.min.Y + box.max.Y) / 2) * fillet(Rectangle(box.size.X, box.size.Y).vertices().group_by(Axis.Y)[0], rim + corner), thick)
    back, front, thread = leather_stitch(back, front, along=leather_edge(back, 4, open="top"), spacing=4, thread=0.8)
    obstacle(Pos(0, 0, thick + 0.15) * extrude(phone, deep), "Phone")
    return [made(back, "leather", "Back", material="vegetable-tanned leather"), made(front, "leather", "Front", material="vegetable-tanned leather"), thread]
