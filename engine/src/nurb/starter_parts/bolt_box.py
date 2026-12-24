from nurb import *

@assembly
def bolt_box(length=152.4, depth=101.6, height=76.2, thickness=3.0, text="BOLTS"):
    """Length: Outside distance from left to right.
    Depth: Outside distance from front to back.
    Height: Distance from the underside to the rim.
    Thickness: Actual plywood thickness for all joints.
    """
    L,D,H,t = length,depth,height,thickness
    if not 1.5 <= t <= 6 or min(L,D,H) < 55:
        raise ValueError("Use plywood 1/16 to 7/32 in thick and outside sizes of at least 2-3/16 in.")
    def pattern(span):
        n = max(3,2*int(span/(2*max(11.0,3*t)))+1)
        w = span/n
        return w, [i*w for i in range(1,n,2)]
    a,xs = pattern(L)
    b,ys = pattern(D-2*t)
    c,zs = pattern(H)
    if min(a-t,b,c-t) < 3.175:
        raise ValueError("Leave at least 1/8 in of wood beside the corner cuts.")
    # Both long walls own the full corner at the floor and rim.
    wall = Pos(0,0,H/2)*Box(L,t,H)
    end = Pos(0,0,H/2)*Box(t,D,H)
    wall = wall.cut(*[Pos(s*(L-t)/2,0,z+c/2)*Box(t,t+2,c) for s in (-1,1) for z in zs],
                    *[Pos(x+a/2-L/2,0,t/2)*Box(a,t+2,t) for x in xs])
    end = end.cut(*[Pos(0,s*(D-t)/2,z+c/2)*Box(t+2,t,c) for s in (-1,1) for z in [0]+[z+c for z in zs]],
                  *[Pos(0,y+b/2-D/2+t,t/2)*Box(t+2,b,t) for y in ys])
    walls = [Pos(0,s*(D-t)/2,0)*wall for s in (-1,1)]
    ends = [Pos(s*(L-t)/2,0,0)*end for s in (-1,1)]
    base = (Pos(0,0,t/2)*Box(L,D,t)).cut(*walls,*ends)
    width = min(60.0,max(38.0,D/2),D-2*t-18)
    rise = min(19.0,max(13.0,H*5/24))
    rim = max(14.0,3*t)
    slot = Pos(0,0,H-rim-rise/2)*extrude(Plane.YZ*SlotCenterToCenter(width-rise,rise),amount=L,both=True)
    ends = [add_color(e-slot,"#dcb580") for e in ends]
    base = add_color(base,"#eac994")
    walls = [add_color(w,"#f6dbad") for w in walls]
    if text.strip():
        face = walls[0].faces().filter_by(Axis.Y).sort_by(Axis.Y)[0]
        walls[0] = add_text(walls[0],text.strip(),face,style="engraved",font="Heavy",depth=0.3,margin=min(L*0.145,H*0.29))
    pieces = [made(panel,"laser",name,material="1/8 in birch plywood") for panel,name in zip([base,*walls,*ends],["Bottom","Front","Back","Left","Right"])]
    glued(*pieces)
    return pieces
