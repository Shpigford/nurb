"""A low tray for what lies around."""

from nurb import *

from system import FLOOR, STEP, box, stand

IN_USE = {"up": "+Z", "on": "desk"}


@part
def tray(across=4, along=2, height=26.0, wall=2.5):
    """across: how many small squares wide
    along: how many small squares deep
    height: how tall its rim is
    wall: how thick its walls are"""
    wide, deep = across * STEP - 2, along * STEP - 2
    body = box(1, 1, 0, wide, deep, height)
    body -= box(1 + wall, 1 + wall, FLOOR, wide - 2 * wall, deep - 2 * wall, height)
    return stand(body, across, along)
