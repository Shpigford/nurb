from nurb import *

@part
def clock_cover(draft=False):
    b=Pos(-25,103)*extrude(RectangleRounded(188,68,9),3.6)
    b-=Pos(0,0,2)*Cylinder(70.4,8)
    b-=Pos(5.5,90,2)*Box(24,13,8)
    for x,y in [(-110,128),(6,128),(-32,78),(49,76)]:
        b-=fasten(Pos(x,y,1.3)*Rot(180,0,0),"M2","clearance",depth=1.3,screw=8)
        b-=Pos(x,y,3.6)*Cylinder(2.7,4.6)
    if not draft:
        b=polish(b,b.edges().group_by(Axis.Z)[-1].filter_by(lambda e:e.length>25),.45)
    return add_color(b,"#24635e")

