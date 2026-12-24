from nurb import *

@assembly
def step_stool(width=406.4, depth=279.4, height=228.6, plywood=18.25625, printed_feet=True):
    """width: Full length of the top from left to right.
    depth: Full distance from the front of the top to the back.
    height: Floor to the top surface, including the rubber bumpers.
    plywood: Actual thickness of one sheet, also used for the foot opening.
    printed_feet: Fit printed shoes between the side panels and rubber bumpers.
    """
    t = plywood
    if not (15 <= t <= 21 and width >= 260 and depth >= 228.6 and 165 <= height <= 500):
        reject("Use plywood 19/32 to 13/16 in thick, and make the stool at least 10-1/4 in wide, 9 in deep and 6-1/2 to 19-1/2 in high.")
    end = width/2-12.7
    edge = depth/2-12.7
    x = end-t/2
    y = edge-19.05-t/2
    z = height-t
    bumper_height = 3.6
    lift = bumper_height - 1.44
    base = lift + 4.7625 if printed_feet else bumper_height
    def pin(at,r,a,b):
        return at * Pos(0,0,(a+b)/2) * Cylinder(r,b-a)
    def sheet(body,name):
        return made(body,"sheet",name,material="3/4 in plywood")
    def joint(first,second,at,seat,group):
        head = at*Pos(0,0,1.25)*Cone(4.5,2,2.5)
        if first is not None:
            first = first - pin(at,2.3,-1,seat+1) - head
        second = second - pin(at,1.5,seat-1,50.8)
        group.append(made(head+pin(at,2,2.5,seat)+pin(at,1.5,seat,50.8),"bought","#8 × 2 in flat head wood screw"))
        return first,second
    sides, supports, frame, up_screws, shoes = [], [], [], [], []
    top = Pos(0,0,height-t/2)*Box(width,depth,t)
    rails = [Pos(0,j*y,z-44.45)*Box(2*(end-t),t,88.9) for j in (-1,1)]
    half = y-t/2-3.175
    # Thin plywood takes a third layer, so a 2 in screw never comes out of the top.
    count = 3 if t < 17.8 else 2
    seat = min(count*t, max(38.1,(count-1)*t+4))
    for i in (-1,1):
        side = Pos(i*x,0,(z+base)/2)*Box(t,2*edge,z-base)
        layers = [Pos(i*(end-t-38.1),0,z-(n+0.5)*t)*Box(76.2,2*half,t) for n in range(count)]
        for j in (-1,1):
            k = (j+1)//2
            for drop in (25.4,63.5):
                at = Pos(i*end,j*y,z-drop)*Rot(0,-90*i,0)
                side, rails[k] = joint(side,rails[k],at,t,frame)
            at = Pos(i*end,j*(half-25.4),z-1.5*t)*Rot(0,-90*i,0)
            side, layers[1] = joint(side,layers[1],at,t,frame)
            up = Pos(i*(end-t-50.8),j*(half-44.45),z-seat)
            layers[-1] = layers[-1] - pin(up,5,-t,0)
            layers[-1], top = joint(layers[-1],top,up,seat,up_screws)
            for n in range(count-1):
                layers[n] = layers[n] - pin(up,2.3,-1,seat+1)
            if printed_feet:
                try:
                    foot = use("step_stool_foot",plywood=t)
                except FileNotFoundError:
                    reject("Ask in the chat to add the printed feet.", param="printed_feet")
                shoes.append(Pos(i*x,j*edge,lift)*Rot(0,0,180 if j==1 else 0)*foot)
                toe = Pos(i*x,j*(edge+5),lift+33.3375)*Rot(90*j,0,0)
                _,side = joint(None,side,toe,5,shoes)
        sides.append(sheet(side,"Side"))
        for layer,name in zip(layers,("Top support","Side cleat","Lower support")):
            supports.append(sheet(layer,name))
    panels = [sheet(top,"Top"), *supports, *(sheet(rail,"Rail") for rail in rails), *sides]
    pieces = panels[:1+2*count] + up_screws + panels[1+2*count:] + frame + shoes
    for i in (-1,1):
        for j in (-1,1):
            pad = Pos(i*x,j*(edge-10),bumper_height/2)*Cylinder(6.35,bumper_height)
            pieces.append(made(pad,"bought","1/2 in stick-on rubber bumper"))
    glued(*panels)
    return pieces
