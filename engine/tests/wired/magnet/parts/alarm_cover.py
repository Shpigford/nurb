from nurb import *
from math import sin,cos,pi

@part
def alarm_cover(draft=False):
    lid=extrude(RectangleRounded(96,72,10),2.4)
    for i in range(6):
        a=i*pi/3
        lid-=Pos(-26+3.4*cos(a),7.5+3.4*sin(a),1.2)*Cylinder(1.1,5)
    for side in (-1,1):
        lid+=Pos(side*44.5,0,5.2)*Box(2,42,6)
        lid+=Pos(-10,side*32.5,5.2)*Box(36,2,6)
    for cx,cy,dx,dy,r in [(17,0.1,19.1,23.5,1.35),(-26,5,10.2,10.2,1.75)]:
        for i in (-1,1):
            for j in (-1,1):
                x,y=cx+i*dx,cy+j*dy
                if cx>0:
                    lid+=Pos(x+i*1.65,y,10.05)*Cylinder(3.1,15.7)
                    continue
                lid+=Pos(x,y,10.9)*Cylinder(2.95,17.4)
                lid-=Pos(x,y,19)*Cylinder(r,5)
    if not draft:
        lid=polish(lid,lid.edges().filter_by_position(Axis.Z,8.19,8.21).filter_by(lambda e:e.length>10),0.5)
    return add_color(lid,"#faf9f6")

