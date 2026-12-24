from nurb import *

@assembly
def planter(
    length: Annotated[float, Main]=609.6,  # Overall length across the posts.
    depth: Annotated[float, Main]=254.0,  # Front to back across the posts.
    height: Annotated[float, Main]=254.0,  # From the patio to the post tops.
    thickness: Annotated[float, Main]=18.25625,  # Actual thickness of the plywood sheet.
):
    """Patio herb planter
    length: Overall length including the corner posts.
    depth: Outside distance from front to back.
    height: Distance from the patio to the post tops.
    thickness: Measured thickness of the plywood sheet.
    """
    u=25.4
    t=thickness
    a,b=length/2,depth/2
    x,y=a-2*t,b-2*t
    foot=u
    high=height-u/2
    h=high-foot
    rail=1.75*u
    seat=foot+rail
    trim=2.5*u
    gap=u/8
    if not 15<=t<=19.4 or depth<8*u or length<12*u or height<7.5*u:
        raise ValueError("Use plywood 19/32 to 3/4 in thick, and make the planter at least 12 in long, 8 in deep and 7-1/2 in high.")
    panels={}
    stages=("face","wrap","side","rail","end","base")
    hardware={k:[] for k in stages}
    def board(key,name,at,size):
        panels[key]=[name,Pos(*at)*Box(*size)]
    def fasten(first,second,point,turn,edge=False):
        size,reach=("1 3/4 in",1.75*u) if edge else ("1 1/4 in",1.25*u)
        # Cut the short stock screws to finished length before fitting thin sheet.
        if not edge and t<17:
            size,reach="1 1/8 in",1.125*u
        at=Pos(*point)*Rot(*turn)
        up=(Align.CENTER,Align.CENTER,Align.MIN)
        head=at*Cone(4.15,2.1,2.05,align=up)
        screw=head+at*Cylinder(2.1,t,align=up)+at*Cylinder(1.5,reach,align=up)
        bore=at*Cylinder(2.25,t,align=up)
        panels[first][1]=panels[first][1]-bore-head
        panels[second][1]=panels[second][1]-at*Cylinder(1.5,reach,align=up)
        hardware["base" if first=="base" else first[0]].append(made(screw,"bought","#8 x "+size+" flat head stainless exterior screw"))
    for s in (-1,1):
        board(('side',s),"Long wall",(0,s*(y+t/2),foot+h/2),(2*(a-t),t,h))
        panels['end',s]=["End wall",Pos(s*(x+t/2),0,foot+h/2)*Box(t,2*y,h)]
        panels['rail',s]=["Bottom cleat",Pos(0,s*(y-t/2),foot+rail/2)*Rot(90,0,0)*Box(2*x,rail,t)]
        for j in (-1,1):
            wing=trim-t
            panels['face',s,j]=["Long face post strip",Pos(s*(a-t-wing/2),j*(b-t/2),height/2)*Rot(0,90,0)*Box(height,t,wing)]
            board(('wrap',s,j),"End face post strip",(s*(a-t/2),j*(b-trim/2),height/2),(t,trim,height))
    count=max(3,round(2*x/(5*u))+1)
    board("base","Bottom",(0,0,seat+t/2),(2*(x-gap),2*(y-gap),t))
    for k in range(count+2):
        dx=(x-u)*(2*k/(count+1)-1)
        panels["base"][1]-=Pos(dx,0,seat+t/2)*Cylinder(u/4,t+2)
    for i in (-1,1):
        for j in (-1,1):
            for z in (seat+t+0.625*u,high-1.75*u):
                fasten(('side',j),('face',i,j),(i*(x-17.0),j*y,z),(-90*j,0,0))
                fasten(('end',i),('wrap',i,j),(i*x,j*(b-(trim+2*t)/2),z),(0,90*i,0))
            for z in (1.5*u,height-1.5*u):
                fasten(('wrap',i,j),('face',i,j),(i*a,j*(b-t/2),z),(0,-90*i,0),True)
        for k in range(count):
            dx=(x-1.5*u)*(2*k/(count-1)-1)
            fasten(('rail',i),('side',i),(dx,i*(y-t),foot+rail/2),(-90*i,0,0))
        for k in range(count-1):
            dx=(x-1.5*u)*((2*k+1)/(count-1)-1)
            fasten('base',('rail',i),(dx,i*(y-(t+gap)/2),seat+t),(180,0,0),True)
    pieces=[]
    def put(key):
        name,shape=panels[key]
        pieces.append(made(shape,"sheet",name,material="3/4 in exterior plywood",grain="long"))
    for j in (-1,1):
        for i in (-1,1):
            put(('face',i,j))
            put(('wrap',i,j))
            glued(*pieces[-2:], glue="waterproof wood glue")
    pieces.extend(hardware["wrap"])
    for stage in ("side","rail","end"):
        for s in (-1,1):
            put((stage,s))
        pieces.extend(hardware[stage])
    put("base")
    return pieces+hardware["base"]