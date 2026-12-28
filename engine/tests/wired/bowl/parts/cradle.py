from nurb import *



def slab(x,y,z,w,d,h,r):
    return Pos(x,y,z)*extrude(RectangleRounded(w,d,r),h)
def block(x,y,z,w,d,h):
    return Pos(x,y,z+h/2)*Box(w,d,h)
@part
def cradle(bowl_diameter=130.0, draft=False):
    r=bowl_diameter/2+2
    b=Cylinder(r+3,44,align=(Align.CENTER,Align.CENTER,Align.MIN))
    b+=slab(-25,103,0,188,68,42,9)
    b+=block(0,67,0,54,8,42)
    b-=slab(-25,103,3,183,63,42,6.5)
    b-=Pos(0,0,26)*Cylinder(r,46)
    b-=block(-95,70,15,25,10,14)
    b-=block(-53,70,22,8.6,12,24)
    for x in (-68,68):
        b-=Pos(x,0,44)*Rot(0,90,0)*Cylinder(15,14)
    b-=Pos(-53,70,22)*Rot(90,0,0)*Cylinder(4.3,12)
    b-=block(43,136,16,15,9,13)
    for x,y in [(-110,128),(6,128),(-32,78),(49,76)]:
        b+=Pos(x,y,22)*Cylinder(4,40)
        b-=Pos(x,y,39)*Cylinder(.82,10)
    for x in (23.9,62.1):
        for y in (84.1,131.1):
            b+=Pos(x,y,6)*Cylinder(3.1,10)
            b-=Pos(x,y,8)*Cylinder(.82,9)
    for x,y,w,h in [(-95,78.5,29.2,31.8),(-53,80,25.4,25.4)]:
        for sign in (-1,1):
            u=x+sign*(w/2-1.5)
            b+=block(u,y+1.6,2,4,2.5,39)
            b+=block(u,y-1,2,4,5,20-h/2)
            for z,ht in [(2,12)]:
                b+=block(u,(71+y-1.9)/2,z,3,y-1.9-71,ht)
            b+=block(x+sign*(w/2+1.4),y-1,2,2,5,11)
    for sign in (-1,1):
        b+=block(5.5+sign*13.1,90,2,2.5,16,29)
        b+=block(5.5,90+sign*7.4,2,23,2.4,28)
    b+=block(5.5,90,2,24,12.6,16.5)
    b-=block(16,90,16,11,7,10)
    if not draft:
        b=polish(b,b.edges().group_by(Axis.Z)[-1],.55)
    return add_color(b,"#24635e")

