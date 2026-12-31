"""A cup for pens that takes two squares by two."""

from nurb import *

from system import FLOOR, STEP, box, stand

IN_USE = {"up": "+Z", "on": "desk"}


@part
def pen_cup(squares=2, height=90.0, wall=2.5):
    """squares: how many small squares it takes each way
    height: how tall the cup is
    wall: how thick its wall is"""
    side = squares * STEP
    body = box(1, 1, 0, side - 2, side - 2, FLOOR)
    middle = Pos(side / 2, side / 2, 0)
    body += middle * Pos(0, 0, height / 2) * Cylinder(side / 2 - 2, height)
    body -= middle * Pos(0, 0, FLOOR + height / 2) * Cylinder(side / 2 - 2 - wall, height)
    return stand(body, squares, squares)
