from nurb import *

@assembly
def slatted_crate(inside_width=330.2, inside_length=406.4, inside_height=254.0,
                  end_thickness=18.25625, slat_thickness=11.90625):
    """A plywood record crate.
    inside_width: Clear space across the record sleeves.
    inside_length: Space for the stack between the ends.
    inside_height: From the floor to the top rim.
    end_thickness: Measured thickness of the 3/4 in ends and handles.
    slat_thickness: Measured thickness of the 1/2 in bottom and sides.
    """
    w, l, h = inside_width, inside_length, inside_height
    e, t = end_thickness, slat_thickness
    if not 17.5 <= e <= 19.5:
        raise ValueError("Use ends 0.69 to 0.76 in thick for the handle screws.")
    if not 10.5 <= t <= 13:
        raise ValueError("Use slats 0.42 to 0.51 in thick for enough screw grip.")
    if h < 165 or w < 235 or l < 150:
        raise ValueError("Allow 9-5/16 in across, 6-1/2 in high and 6 in long for the grips and slats.")
    span = l + 2*e
    # The floor opening is one of the side gaps. Keep it tall enough
    # for the first side screw to clear the bottom screw tip.
    target = 69.85
    floor_gap = max(9.525, 38.1-t+11.9-25.4)
    choices = []
    for nb in range(2, int((w+9.525)/(target+9.525))+1):
        for ns in range(2, int(h/(target+floor_gap))+1):
            width = max(target, (w-(nb-1)*25.4)/nb, h/ns-25.4)
            bottom_gap = (w-nb*width)/(nb-1)
            side_gap = h/ns-width
            if bottom_gap >= 9.525-1e-6 and side_gap >= floor_gap-1e-6:
                choices.append((width, nb, ns, side_gap))
    if not choices:
        raise ValueError("Adjust the width or height to fit matching slats with room for the corner screws.")
    width, nb, ns, lift = min(choices)
    pitch = min(25.4, width-50.8)

    def pin(r, depth, start=0):
        return Pos(0,0,start+depth/2)*Cylinder(r,depth)
    seat = Pos(0,0,1.25)*Cone(4.5,2.25,2.5)
    def joint(stock, length):
        clear = seat + pin(2.25,stock)
        pilot = pin(1.5,length-stock,stock)
        screw = Pos(0,0,1.25)*Cone(4.5,2.25,2.5) + pin(2.1,stock-2.5,2.5) + pilot
        return clear, pilot, screw
    face, bore, handle_screw = joint(e,50.8)
    hole, drill, long = joint(t,38.1)
    pieces = []
    def panel(body,name,heavy=False):
        pieces.append(made(body,"sheet",name,material="3/4 in plywood" if heavy else "1/2 in plywood"))
    def fasten(places, screw, size):
        for loc in places:
            pieces.append(made(loc*screw,"bought","#8 × "+size+" in flat head wood screw"))

    ends = [Pos(0,d*(l+e)/2,h/2)*Box(w,e,h) for d in (-1,1)]
    rows = []
    for count, size, side in [(nb,w,0), (ns,h,-1), (ns,h,1)]:
        for i in range(count):
            start = lift if side else 0
            mid = start+width/2+i*(size-start-width)/(count-1)
            if side:
                board = Pos(side*(w+t)/2,0,mid)*Box(t,span,width)
            else:
                board = Pos(mid-w/2,0,-t/2)*Box(width,span,t)
            places = []
            for j,d in enumerate((-1,1)):
                y = d*(l+e)/2
                for p in (mid-pitch/2, mid+pitch/2):
                    loc = (Pos(side*(w/2+t),y,p)*Rot(0,-90*side,0) if side
                           else Pos(p-w/2,y,-t))
                    places.append(loc)
                    board -= loc*hole
                    ends[j] -= loc*drill
            rows.append((board,places))

    for board, _ in rows[:nb]:
        panel(board,"Bottom slat")
    handles = []
    for j,d in enumerate((-1,1)):
        grips = [Pos(0,d*(span+k*e)/2,h-50.8)*Box(w-76.2,e,63.5) for k in (1,3)]
        places = [Pos(x,d*l/2,h-50.8+z)*Rot(-90*d,0,0)
                  for x in (63.5-w/2,0,w/2-63.5) for z in (-14,14)]
        for loc in places:
            ends[j] -= loc*face
            grips = [g - loc*bore for g in grips]
        handles.append((grips,places))
        panel(ends[j],"End",True)
    for _, places in rows[:nb]:
        fasten(places,long,"1 1/2")
    for grips, places in handles:
        for grip,layer in zip(grips,("Inner","Outer")):
            panel(grip,layer+" handle",True)
        fasten(places,handle_screw,"2")
    for board,places in rows[nb:]:
        panel(board,"Side slat")
        fasten(places,long,"1 1/2")
    glued(*(p for p in pieces if p.label in ("End","Inner handle","Outer handle")))
    return pieces
