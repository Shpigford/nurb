from nurb import *

@part
def lantern_back():
    back = extrude(RectangleRounded(140,90,10),2.4)
    for s in [-1,1]:
        for y in [-25,25]:
            back += Pos(s*66.39,y,5)*Box(2.4,14,7)
        back += Pos(s*24,41.3,5)*Box(16,2.2,7)
        back += Pos(s*51,-41.3,5)*Box(12,2.2,7)
    for x,y,z,w in [(-38,9,12.8,12),(6,17,7.3,10),(48,11,11.3,6),(48,30,11.3,6),(-44,-23,34.7,5),(44,-23,34.7,5)]:
        h=52.4-z
        back += Pos(-x,y,h/2)*Box(w,5 if y!=-23 else 1.8,h)
    return add_color(back,"#70948a")

