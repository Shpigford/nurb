from nurb import *

@part
def lantern():
    shell = extrude(RectangleRounded(140,90,10),50)
    shell -= Pos(0,0,2.4)*extrude(RectangleRounded(135.2,85.2,7.6),50)
    shell -= Pos(0,-42,28)*Box(86,3.6,51.2)
    for x in [-57,57]:
        shell += Pos(x,-51,0)*extrude(RectangleRounded(12,18,4),50)
    for x,y,d in [(-38,24.3,12.4),(6,24,8.5)]:
        shell -= Pos(x,y,1)*Cylinder(d/2,6)
    for cx,dy,h,r in [(-38,10.2,10.9,1.35),(6,6.4,5.4,1)]:
        for s in [-1,1]:
            x = cx+s*10.2
            for t in [-1,1]:
                y = 18+t*dy
                shell += Pos(x,y,h/2)*Box(5,5,h)
                if t==1 or cx==6:
                    shell += Pos(x,y,h+1.0)*Cylinder(r,2.2)
            shell += Pos(cx+s*9,4 if cx<0 else 8,4)*Box(4,2,8)
    shell -= Pos(48,44,8.5)*Box(14,8,10)
    for s in [-1,1]:
        shell += Pos(48+s*11.8,18.5,7)*Box(2,32,14)
        for y in [-4,39]:
            shell += Pos(48+s*6,y,4.7)*Box(3,3,9.4)
    shell += Pos(48,-9.8,7)*Box(16,2,14)
    for x in [-44,44]:
        for y in [-25.05,-20.95]:
            shell += Pos(x,y,19)*Box(5,2,38)
        shell += Pos(x,-23,4.5)*Box(5,4,9)
        shell += Pos(x*47/44,-23,19)*Box(2,6,38)
    return add_color(shell,"#fff5df")

