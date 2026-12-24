from nurb import *
from math import sqrt, tan, radians

@assembly
def birdhouse(floor_size=101.6, entrance: Annotated[float, Main]=28.575, entrance_height=152.4, plywood=18.25625):
    """Chickadee and wren house with a swing-out right side.

    floor_size: Inside width and depth of the nesting space.
    entrance: Diameter of the round opening.
    entrance_height: Floor surface to the middle of the opening.
    plywood: Actual thickness of the exterior plywood.
    """
    t, a = plywood, floor_size/2
    if not 15 <= t <= 20:
        reject("Use plywood 19/32 to 25/32 in thick so the pivot screws hold.", param="plywood")
    if a > 100:
        reject("Keep the floor at 7-3/4 in or less for this roof and screw layout.", param="floor_size")
    if a < 44:
        reject("Allow at least 3-1/2 in across the floor for the opposing screws.", param="floor_size")
    if not 12 <= entrance <= min(60, floor_size-24):
        reject("Keep the opening between 1/2 and 2-5/16 in and leave 1/2 in on each side.", param="entrance")
    if entrance_height < 106+entrance/2-t:
        reject(f"Raise the entrance center to at least {(106+entrance/2-t)/25.4+0.005:.2f} in to keep the climbing cuts above the lock.", param="entrance_height")

    b, rail = a+t, a+t/2
    seat = 12.7+t
    eye = seat+entrance_height
    eave = eye+31.75
    peak = eave+b
    side = eave-6.35
    def wall(y,low):
        outline = Plane.XZ * Polygon((-b,low),(b,low),(b,eave),(0,peak),(-b,eave),align=None)
        return Pos(0,y,0)*extrude(outline,amount=t)

    front, back = wall(-a,0), wall(b,-133.35)
    left = Pos(-rail,0,side/2)*Box(t,2*a,side)
    gap = 0.49
    door = Pos(rail,0,side/2)*Box(t,2*a-2*gap,side)
    floor = Pos(0,0,seat-t/2)*Box(2*a,2*a,t)
    for x in (-a+12,a-12):
        for y in (-12,12):
            floor -= Pos(x,y,seat-t/2)*Cylinder(3.175,t+2)
    front -= Pos(0,-rail,eye)*Rot(90,0,0)*Cylinder(entrance/2,t+2)

    for i in range(3):
        z = eye-entrance/2-19.05*(i+1)
        front -= Pos(0,-a,z)*Box(2*b+2,3.175,3.175)

    length = 50.8
    sink = (4.5-2.25)/tan(radians(41))
    def bore(r,start,end):
        return Pos(0,0,(start+end)/2)*Cylinder(r,end-start)
    cone = Pos(0,0,sink/2)*Cone(4.5,2.25,sink)
    hole = cone + bore(2.25,-1,t+1)
    pilot = bore(1.5,t-1,length+2)
    screw = cone + bore(2.25,sink,t) + bore(1.5,t,length)
    screws = []
    pivot = side-40
    mounts = []
    wall_screw = cone + bore(2.25,sink,t) + bore(1.5,t,60.5) + Pos(0,0,62)*Cone(1.5,0,3)
    for z in (-44.45,-107.95):
        at = Pos(0,a,z)*Rot(-90,0,0)
        back -= at*hole
        mounts.append(at*wall_screw)
    for sign in (1,-1):
        face = back if sign==1 else front
        def drill(x,z):
            return Pos(x,sign*b,z)*Rot(90*sign,0,0)
        for x in (-a/3,a/3):
            at = drill(x,seat-t/2)
            face -= at*hole
            floor -= at*pilot
            screws.append(at*screw)
        for z in (55,pivot):
            at = drill(-rail,z)
            face -= at*hole
            left -= at*pilot
            screws.append(at*screw)
        for z in ([pivot] if sign==1 else [pivot,55]):
            at = drill(rail,z)
            face -= at*hole
            door -= at*pilot
            screws.append(at*screw)
        if sign==1:
            back = face
        else:
            front = face

    reach = (b+25.4)*sqrt(2)
    slope = b*sqrt(2)
    inner = slope-47.625 if slope >= 101.6 else 44.45
    roofs = []
    for sign in (1,-1):
        frame = Pos(0,0,peak)*Rot(0,45*sign,0)
        start = 0 if sign == 1 else -reach
        width = reach if sign == 1 else reach+t
        roof = Pos(start,-b-38.1,0)*Box(width,2*b+38.1,t,align=(Align.MIN,)*3)
        for distance in (inner,max(56.5,slope-31.75)):
            for y in (-rail,rail):
                local = Pos(sign*distance,y,t)*Rot(180,0,0)
                roof -= local*hole
                at = frame*local
                if y < 0:
                    front -= at*pilot
                else:
                    back -= at*pilot
                screws.append(at*screw)
        roofs.append(frame*roof)
    boards = [("Back",back),("Floor",floor),("Left side",left),("Cleaning door",door),("Front",front),("Right roof",roofs[0]),("Left roof",roofs[1])]
    return [made(p,"sheet",name,material="3/4 in exterior plywood") for name,p in boards] + [
        made(s,"bought","#8 × 2 in exterior flat-head screw") for s in screws] + [
        made(s,"bought","#8 × 2-1/2 in exterior wall screw") for s in mounts]
