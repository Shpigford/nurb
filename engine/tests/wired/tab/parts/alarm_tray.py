from nurb import *
@part
def alarm_tray():
    body = extrude(RectangleRounded(92,76,10),27)
    body -= Pos(0,0,2.6)*extrude(RectangleRounded(87,71,7.5),26)
    body -= Pos(-15,-37,16)*Box(15,8,13)
    body -= Pos(21,37,18)*Box(6,8,5)
    seats = [(x,y,6,1.05) for x in (-34.1,4.1) for y in (-23.6,23.4)] + [(x,y,15,1.4) for x in (14.8,35.2) for y in (-10.2,10.2)]
    for x,y,h,r in seats:
        body += Pos(x,y,(h+2.5)/2)*Cylinder(3.35 if h>10 else 2.45,h-2.5)
        body += Pos(x,y,h+1.1)*Cylinder(r,2.4)
    for x in (-38,38):
        for y in (-30,30):
            body += Pos(x,y,14.75)*Cylinder(4,24.5)
            body -= Pos(x,y,22)*Cylinder(1.2,12)
    return add_color(body,"#24645f")
