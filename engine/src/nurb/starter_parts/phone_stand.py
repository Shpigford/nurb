"""A desk stand that holds a phone at a reading angle."""

import math

from nurb import *


@part
def phone_stand(width=70.0, angle=65.0, back_height=90.0, phone_thickness=12.0, lip=10.0, thickness=5.0, cable_slot=True):
    """A stand that prints upright: a base, an open frame leaning back at `angle`, and a lip that holds the phone.

    width: how wide the stand is
    angle: how far up the back leans, from flat on the desk
    back_height: length of the leaning back
    phone_thickness: room in the cradle, case included
    lip: how high the lip stands in front of the phone
    thickness: of the base, back and lip
    cable_slot: a slot through the lip and floor for a charging cable
    """
    if not 50 <= angle <= 80:
        reject(f"at {angle:g} degrees the phone slides out or tips the stand: keep it between 50 and 80", param="angle")
    t = thickness
    lean = math.radians(angle)
    # The side profile, x running back from the front edge and y up from the desk.
    foot = t + phone_thickness
    run, rise = back_height * math.cos(lean), back_height * math.sin(lean)
    # A strut runs from the top of the back down to the rear of the base, so the frame
    # is a triangle that a phone pressing on its face cannot fold.
    back = foot + run + rise * 0.4
    frame = Polygon((foot, t), (back, t), (foot + run, t + rise), align=None)
    frame -= offset(frame, -t)
    side = Rectangle(back, t, align=Align.MIN) + Rectangle(t, t + lip, align=Align.MIN) + frame
    stand = extrude(Plane.XZ * side, width)
    stand = Pos(-back / 2, width / 2, 0) * stand
    if cable_slot:
        slot = min(14.0, width / 3)
        stand -= Pos(-back / 2 + foot / 2, 0, 0) * Box(foot + 2, slot, 2 * (t + lip), align=(Align.CENTER, Align.CENTER, Align.MIN))
    return stand
