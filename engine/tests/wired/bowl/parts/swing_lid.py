from nurb import *

@part
def swing_lid(diameter=139.0,draft=False):
    b=extrude(Circle(diameter/2),1.8)
    b+=Pos(0,80)*extrude(RectangleRounded(33,59,12),1.8)
    b+=Pos(0,79,1.7)*extrude(RectangleRounded(23,60,9),2.5)
    b+=Pos(0,0,1.7)*extrude(Circle(diameter/2-2)-Circle(diameter/2-4),1.4)
    b-=Pos(0,90,2)*Cylinder(6.4,7)
    b-=Pos(0,90,1.6)*extrude(RectangleRounded(5.6,34,2),4)
    if not draft:
        b=polish(b,b.edges().group_by(Axis.Z)[-1].filter_by(lambda e:e.length>18),.45)
    return add_color(b,"#ffb852")

