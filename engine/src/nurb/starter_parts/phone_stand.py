"""A desk stand that holds a phone at a reading angle, steady enough to swipe on."""

import math

from nurb import *


@part
def phone_stand(width=80.0, angle=65.0, back_height=115.0, phone_thickness=12.0, lip=10.0, thickness=5.0, cable_slot=True):
    """A stand that prints upright: a foot, a back leaning at `angle` with a strut behind it, and a seat with a lip for the phone.

    width: how wide the stand is
    angle: how far up the back leans, from flat on the desk
    back_height: length of the leaning back. One that ends far below a finger lets the phone rock over it
    phone_thickness: room in the seat, case included
    lip: how high the lip stands in front of the phone
    thickness: of the foot, back, strut and lip
    cable_slot: a higher seat with a slot, so a straight charging plug fits under the phone. Without it the stand is 25 mm lower
    """
    if not 50 <= angle <= 80:
        reject(f"at {angle:g} degrees the phone slides out or tips the stand: keep it between 50 and 80", param="angle")
    t = thickness
    lean = math.radians(angle)
    cos, sin = math.cos(lean), math.sin(lean)
    plug = 25.0 if cable_slot else 0.0
    # The side profile, x running back from the front of the lip and y up from the desk.
    seat, back = t + plug, t + phone_thickness

    def along(way):
        """A point in the middle of the back, `way` up from the seat."""
        return back + way * cos + t / 2 * sin, seat + way * sin - t / 2 * cos

    def bar(a, b):
        """A strip from a to b, round at both ends."""
        turn = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
        return Pos((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) * Rot(0, 0, turn) * SlotCenterToCenter(math.dist(a, b), t)

    # A finger near the top of a phone that stands upright tips a shorter foot over backward.
    end = max(120.0, back_height + t) + plug / 3
    # The strut meets the back high enough to lean less than 45 degrees, so it prints without supports.
    held = min(max(0.7 * back_height, (end - back - plug) / (cos + sin) + t), back_height - t)
    end = min(end, back + held * (cos + sin) + plug - t)
    foot = (t / 2 * (1 + cos) - seat) / sin  # where the back meets it
    front = min(0.0, along(foot)[0] - t)
    side = Pos(front, 0) * Rectangle(end - front, t, align=Align.MIN)
    side += bar(along(foot), along(back_height - t / 2)) + bar(along(held), (end - t / 2, t / 2))
    side += bar((t / 2, seat - t / 2), (t / 2, seat + lip - t / 2)) + Pos(0, seat - t) * Rectangle(back, t, align=Align.MIN)
    if cable_slot:
        # Under the seat it goes down to the back at 45 degrees.
        meets = max(foot, -(t + back + t / 2 * (sin - cos)) / (sin + cos))
        side += make_face(Polyline((0, seat - t), (0, seat - t / 2), along(0), along(meets), close=True))
    stand = Pos(-(front + end) / 2, width / 2, 0) * extrude(Plane.XZ * side, width, dir=(0, -1, 0))
    if cable_slot:
        slot = min(14.0, width / 3)
        room = make_face(Polyline((front - 1, t), (back - plug / math.tan(lean), t), (back, seat), (back, seat + lip + 1), (front - 1, seat + lip + 1), close=True))
        stand -= Pos(-(front + end) / 2, slot / 2, 0) * extrude(Plane.XZ * room, slot, dir=(0, -1, 0))
    return stand
