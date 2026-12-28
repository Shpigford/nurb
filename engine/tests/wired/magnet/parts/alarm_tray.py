from nurb import *

@part
def alarm_tray(draft=False):
    body=extrude(RectangleRounded(96,72,10),25)
    body-=Pos(0,0,2.4)*extrude(RectangleRounded(91.2,67.2,7.6),24)
    body-=Pos(-17,35,20)*Box(16,8,18)
    body-=Pos(-30,-35,18)*Box(7,8,18)
    for cx,cy,dx,dy,pin in [(-17,0.1,19.1,23.5,1.05),(26,5,10.2,10.2,1.4)]:
        for i in (-1,1):
            for j in (-1,1):
                x,y=cx+i*dx,cy+j*dy
                body+=Pos(x,y,4.1)*Cylinder(2.55,3.8)
                body+=Pos(x,y,7.5)*Cylinder(pin,3.4)
    if not draft:
        body=polish(body,body.edges().filter_by_position(Axis.Z,24.99,25.01),0.45)
    return add_color(body,"#faf9f6")

