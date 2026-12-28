from nurb import *


@part
def clip_cover():
    cover = Pos(0, 12, -18.5) * Box(46, 24, 3)
    for x in (-19.5, 19.5):
        cover -= Pos(x, 12, -18.5) * Cylinder(1.7, 4)
    return cover
