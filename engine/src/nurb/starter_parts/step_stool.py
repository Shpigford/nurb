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
    pieces, panels = [], []
    def pin(at,r,a,b):
        return at * Pos(0,0,(a+b)/2) * Cylinder(r,b-a)
    def sheet(body,name):
        panels.append(made(body,"sheet",name,material="3/4 in plywood"))
        pieces.append(panels[-1])
    def pan(at,length,size,seat):
        screw = pin(at,4,-2.8,0) + pin(at,2,0,seat) + pin(at,1.5,seat,length)
        pieces.append(made(screw,"bought","#8 × "+size+" in pan head wood screw"))
    top = Pos(0,0,height-t/2)*Box(width,depth,t)
    rails = [Pos(0,j*y,z-44.45)*Box(2*(end-t),t,88.9) for j in (-1,1)]
    half = y-t/2-3.175
    for i in (-1,1):
        side = Pos(i*x,0,(z+base)/2)*Box(t,2*edge,z-base)
        strip = Pos(i*(end-t-38.1),0,z-t/2)*Box(76.2,2*half,t)
        for j in (-1,1):
            k = (j+1)//2
            for drop in (25.4,63.5):
                at = Pos(i*end,j*y,z-drop)*Rot(0,-90*i,0)
                head = at*Pos(0,0,1.25)*Cone(4.5,2,2.5)
                side = side - pin(at,2.3,-1,t+1) - head
                rails[k] = rails[k] - pin(at,1.5,t-1,50.8)
                pieces.append(made(head+pin(at,2,2.5,t)+pin(at,1.5,t,50.8),"bought","#8 × 2 in flat head wood screw"))
            at = Pos(i*end,j*(half-25.4),z-t/2)*Rot(0,-90*i,0)
            head = at*Pos(0,0,0.75)*Cone(3.25,1.75,1.5)
            side = side - pin(at,2.0,-1,t+1) - head
            strip = strip - pin(at,1.25,t-1,50.8)
            pieces.append(made(head+pin(at,1.75,1.5,t)+pin(at,1.25,t,50.8),"bought","#6 × 2 in trim head wood screw"))
            up = Pos(i*(end-t-50.8),j*(half-44.45),z-12.7)
            strip = strip - pin(up,5,-10,0) - pin(up,2.3,-1,13)
            top = top - pin(up,1.5,12,25.4)
            pan(up,25.4,"1",12.7)
            if printed_feet:
                try:
                    foot = use("step_stool_foot",plywood=t)
                except FileNotFoundError:
                    reject("Ask in the chat to add the printed feet.", param="printed_feet")
                pieces.append(Pos(i*x,j*edge,lift)*Rot(0,0,180 if j==1 else 0)*foot)
                toe = Pos(i*x,j*(edge+3.2),lift+33.3375)*Rot(90*j,0,0)
                side = side - pin(toe,1.5,3,31.75)
                pan(toe,31.75,"1-1/4",3.2)
        sheet(side,"Side")
        sheet(strip,"Top support")
    for rail in rails:
        sheet(rail,"Rail")
    sheet(top,"Top")
    for i in (-1,1):
        for j in (-1,1):
            pad = Pos(i*x,j*(edge-10),bumper_height/2)*Cylinder(6.35,bumper_height)
            pieces.append(made(pad,"bought","1/2 in stick-on rubber bumper"))
    glued(*panels)
    return pieces
