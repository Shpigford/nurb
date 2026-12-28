from nurb import *

@part
def time_dial(draft=False):
    b=extrude(Circle(8),10)
    for n in range(12):
        b-=Rot(0,0,30*n)*Pos(8.6,0,5)*Cylinder(1.2,14)
    b-=Pos(0,0,2)*extrude(Circle(3.13)&Pos(-1.35,0)*Rectangle(7,8),10)
    if not draft:
        b=polish(b,b.edges().group_by(Axis.Z)[-1],.5)
    return add_color(b,"#ffb852")

