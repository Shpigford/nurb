from nurb import *

@assembly
def tool_tote(length=457.2, width=228.6, height=279.4, plywood=18.25625):
    """Open tool tote

    length: Outside length across both ends.
    width: Full width of the wide end panels.
    height: Floor to the tops of the ends.
    plywood: Actual thickness of your plywood.
    """
    t = plywood
    if not 15 <= t <= 22:
        reject("Use plywood 19/32 to 27/32 in thick for the edge pilots and 2 in screws.", param="plywood")
    span = length - 2*t
    if span < 200:
        reject(f"Allow room for a gloved hand. Set length to at least {(200+2*t)/25.4+0.005:.2f} in.", param="length")
    if width < 160:
        reject("Use at least 6-5/16 in across the ends for the corner screws.", param="width")
    if height < 228:
        reject("Use at least 9 in of height to leave room under the grip.", param="height")

    w = width/2
    b = w - 9.525
    rail = max(80, height*4/11)
    rim = t + rail
    grip = height - 38.1
    bottom = Pos(0,0,t/2)*Box(span,2*b,t)
    handle = Pos(0,0,grip)*Cylinder(15.875,length,rotation=(0,90,0))
    sides, ends, screws = [], [], []
    base = (Align.CENTER,)*2 + (Align.MIN,)

    screw = Cone(4.55,1.5,3.05/0.869287,align=base) + Cylinder(1.5,50.8,align=base)
    def fastener(at):
        return made(at*screw,"bought","#8 × 2 in flat head wood screw")

    def joint(face, edge, at):
        # Flush 82 degree flat head, clearance through the face only.
        d = 2.3/0.869287
        sink = Cone(4.55,2.25,d,align=base)
        face -= at * (sink + Cylinder(2.25,t,align=base))
        edge -= at * Pos(0,0,t)*Cylinder(1.5,53-t,align=base)
        screws.append(fastener(at))
        return face, edge

    for s in (-1,1):
        y = s*(b-t/2)
        side = Pos(0,y,t+rail/2)*Box(span,t,rail)
        for i in range(5):
            bottom, side = joint(bottom, side, Pos((span/2-60)*(i-2)/2,y,0))
        sides.append(side)

    locks = []
    shoulder = rim + 9.525
    outline = Plane.YZ * Polygon((-w,0),(w,0),(w,shoulder),(44.45,height),
                                 (-44.45,height),(-w,shoulder),align=None)
    for s in (-1,1):
        end = Pos(s*span/2,0,0)*extrude(outline,amount=s*t)
        def inward(y,z):
            return Pos(s*length/2,y,z)*Rot(0,-90*s,0)
        for y in (30-b,0,b-30):
            end, bottom = joint(end,bottom,inward(y,t/2))
        for i,y in enumerate((t/2-b,b-t/2)):
            for z in (t+28,rim-28):
                end, sides[i] = joint(end,sides[i],inward(y,z))
        down = Pos(s*(length-t)/2,0,height)*Rot(180,0,0)
        pilot = down*Cylinder(1.5,52,align=base)
        ends.append(end - handle - pilot - down*screw)
        handle -= pilot
        locks.append(fastener(down))

    def panel(body,name):
        return made(body,"sheet",name,material="3/4 in plywood")
    whole, n = divmod(round(length*16/25.4),16)
    den = 16
    while n and n % 2 == 0:
        n, den = n//2, den//2
    inches = str(whole) + (f"-{n}/{den}" if n else "")
    rod = made(add_color(handle,"#EAC28B"),"bought",
               f"1-1/4 in wood closet rod, cut {inches} in long")
    panels = [panel(bottom,"Bottom"), *(panel(p,"Side") for p in sides),
              *(panel(p,"End") for p in ends)]
    glued(*panels, rod)
    return [*panels, *screws, rod, *locks]
