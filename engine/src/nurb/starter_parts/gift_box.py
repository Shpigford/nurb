from nurb import *

@assembly
def gift_box(
    width: Annotated[float, "Across the front of the box."] = 76.2,
    depth: Annotated[float, "From the front to the lid hinge."] = 76.2,
    height: Annotated[float, "From the base to the rim."] = 50.8,
):
    """A folding gift box.
    width: Across the front of the box.
    depth: From the front to the lid hinge.
    height: From the base to the rim.
    """
    x,y,h = width/2,depth/2,height
    c = .3
    a = x-c
    front = y+h
    back = front+.55
    lip = back+depth-.65
    tab = min(14.,depth*.21,h*.36)
    tuck = min(20.32,h-5.)
    t = a-1.0
    if min(width,depth)<57:
        raise ValueError("Make the width and depth at least 2-1/4 in to leave room between petals.")
    if height<22:
        raise ValueError("Make the box at least 7/8 in tall for the glue tabs and tuck.")
    def sheet(points):
        return extrude(Polygon(*points,align=None),amount=c,dir=(0,0,1))
    def symmetric(right):
        return right+[(-u,v) for u,v in reversed(right)]
    lo = -front+1.8
    hi = -y-1.8
    end = back-1.8
    start = y+1.8
    ftab = [(a,lo),(a+tab,lo+tab*.35),(a+tab,hi-tab*.32),(a,hi)]
    btab = [(a,start),(a+tab,start+tab*.32),(a+tab,end-tab*.32),(a,end)]
    lid = [(a,back),(x+.45,back+2),(x+.45,lip-2),(x-.45,lip)]
    tongue = [(t,lip),(t,lip+tuck)]
    def round_tip(card):
        corners = card.edges().filter_by(Axis.Z).group_by(Axis.Y)[-1]
        return fillet(corners, radius=6.0)
    side = [(x,-y),(x+h,-y+.45),(x+h,y-.45),(x,y)]
    outline = symmetric([(a,-front)]+ftab+side+btab+lid+tongue)
    net = round_tip(sheet(outline))
    folds = [((-x,v),(x,v)) for v in (-y,y)]
    folds += [((-a,back),(a,back)),((-t,lip),(t,lip))]
    for s in (-1,1):
        folds.extend([((s*x,-y),(s*x,y)),((s*a,start),(s*a,end)),((s*a,lo),(s*a,hi))])
    r = min(width,depth)*.38
    mid = (back+lip)/2
    petals = [Circle(.16*r)]
    for i in range(8):
        turn = Rot(0,0,45*i)
        petals += [turn * Pos(.58*r,0) * Ellipse(.31*r,.145*r),
                   turn * Rot(0,0,22.5) * Pos(.84*r,0) * Ellipse(.15*r,.10*r)]
    cutters = [Pos(0,mid,-1)*extrude(p,2) for p in petals]
    net = net.cut(*cutters)
    top = sheet(symmetric(lid)).cut(*cutters)
    bounds = net.bounding_box()
    # Folded sample, with the outside of the sheet facing up on the lid.
    sample = [Pos(0,0,-c/2)*Box(width,depth,c),
              Pos(0,-y,0)*Rot(-90,0,0)*Pos(0,y,-c)*sheet(symmetric([(a,-front),(a,hi),(x,-y)])),
              Pos(0,y,0)*Rot(90,0,0)*Pos(0,-y,-c)*sheet(symmetric([(x,y),(a,start),(a,back)])),
              Pos(0,y,h+.55)*Rot(180,0,0)*Pos(0,-back,-c)*top,
              Pos(0,-y+.65,h+.55)*Rot(-90,0,0)*Pos(0,-lip,0)*round_tip(sheet(symmetric(tongue)))]
    for s in (-1,1):
        sample.append(Pos(s*x,0,0)*Rot(0,-90,0)*Pos(-x,0,-c if s==1 else 0)*sheet(side))
        for pts,sign in [(ftab,-1),(btab,1)]:
            sample.append(Pos(s*a,sign*y,0)*Rot(0,0,-sign*90)*Rot(sign*90,0,0)*Pos(-a,-sign*y,0 if s==-1 else -c)*sheet(pts))
    # In the color of the card, so that a picture of the thing shows what it becomes.
    folded = add_color(Pos(bounds.max.X+x+45,bounds.center().Y,c)*Compound(children=sample),"#1E8C8C")
    preview = obstacle(folded,"Folded gift box")
    card = made(score(net,*folds),"cutter","Gift box",material="teal 65 lb cardstock")
    glued(card)
    return [card,preview]
