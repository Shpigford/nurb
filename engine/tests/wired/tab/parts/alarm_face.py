from nurb import *
import math
@part
def alarm_face():
    body = extrude(RectangleRounded(92,76,10),3)
    seats = [(x,y,6,1.05) for x in (-34.1,4.1) for y in (-23.6,23.4)] + [(x,y,15,1.4) for x in (14.8,35.2) for y in (-10.2,10.2)]
    for x,y,h,r in seats:
        end = 30-h-2
        post = Pos(x,-y,(end+2.9)/2)*Cylinder(3.1,end-2.9)
        if h==6:
            post -= Pos(-15,0,15)*Box(35.5,60,30)
        body += post
        body -= Pos(x,-y,end)*Cylinder(r+0.4,4)
    for x in (-38,38):
        for y in (-30,30):
            body -= fasten((x,y,0),"M3","clearance",depth=3,screw=10)
    for i in range(6):
        a=i*math.pi/3
        body -= Pos(25+3.2*math.cos(a),-2.5+3.2*math.sin(a),1.5)*Cylinder(1.1,5)
    return add_color(body,"#f4bc62")
