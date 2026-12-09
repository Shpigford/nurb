"""A printed bolt and the nut that screws onto it."""

from nurb import *


@part
def bolt_and_nut(diameter=12.0, length=30.0, head=8.0, nut=10.0):
    """A hex-headed bolt and a matching hex nut, printed side by side, head and nut flat on the bed.

    diameter: across the thread, 8mm or more
    length: of the thread, under the head
    head: height of the bolt's hex head
    nut: height of the nut
    """
    rod, _ = thread(diameter, length)
    _, cutter = thread(diameter, nut)
    across = diameter * 1.6
    hexagon = RegularPolygon(across / 2, 6)
    bolt = extrude(hexagon, head) + Pos(0, 0, head) * rod
    hex_nut = extrude(hexagon, nut) - cutter
    return print_in_place(bolt, Pos(across + 8, 0, 0) * hex_nut)
