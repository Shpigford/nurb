from nurb import *


@part
def card_holder(card=0.8, leaf_length=40.0, travel=2.0, height=14.0, wall=3.0):
    """A stand that grips a card against its front wall with a leaf spring.

    card: how thick the card is, mm
    leaf_length: mm
    travel: how far a card pushes the leaf back, mm
    height: of the stand, mm
    wall: mm
    """
    thickness = 1.6
    # The leaf rests half a card short of the wall, so a card pushes it back and is held.
    front = thickness + card / 2
    back = -(travel + 1.0)
    run = leaf_length + 4
    base = (Align.MIN, Align.MIN, Align.MIN)
    frame = Pos(-wall, front, 0) * Box(run + wall, wall, height, align=base)
    frame += Pos(-wall, back - wall, 0) * Box(run + wall, wall, height, align=base)
    frame += Pos(-wall, back - wall, 0) * Box(wall, front - back + 2 * wall, height, align=base)
    return frame + leaf_spring(leaf_length, travel, thickness=thickness, height=height)
