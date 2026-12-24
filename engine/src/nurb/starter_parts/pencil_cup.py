from nurb import *

@assembly
def pencil_cup(width=82.55, depth=82.55, height=101.60, thickness=3.0):
    """Four-pocket birch pencil cup.
    width: Outside from left to right.
    depth: Outside from front to back.
    height: Desk to rim.
    thickness: Measured plywood thickness.
    """
    t, h = thickness, height
    if not 2 <= t <= 6:
        reject("Use plywood 3/32 to 7/32 in thick for these joints.", param="thickness")
    for key, size in (("width", width), ("depth", depth), ("height", h)):
        minimum = max(72 if key == "height" else 50, 12*t)
        if size < minimum:
            reject(f"Increase {key} to at least {minimum/25.4+0.005:.2f} in for the joints and leaves.", param=key)

    def pitch(span):
        return span / (2 * int(span / max(21, 4*t)) + 1)

    light, honey = "#EBD0A5", "#DCB889"
    def panel(body, name, tone):
        return made(add_color(body, tone), "laser", name, material="1/8 in birch plywood")

    floor = Pos(0, 0, t/2) * Box(width, depth, t)
    walls, dividers = [], []
    for angle, span, run, names, tone in (
        (0, width, depth, ("Front", "Back"), light),
        (90, depth, width, ("Right", "Left"), honey)):
        turn = Rot(0, 0, angle)
        inner = span - 2*t
        edge = (run-t)/2
        # The front and back own the four bottom corners.
        length = inner if angle else span
        step = pitch(length)
        tooth = pitch(h)
        cuts = []
        for sign in (-1, 1):
            x = sign*(span-t)/2
            for i in range(0 if angle else 1, round(h/tooth), 2):
                cuts.append(Pos(x, 0, (i+.5)*tooth) * Box(t, t, tooth))
        for i in range(round(length/step)):
            block = Pos((i+.5)*step-length/2, 0, t/2) * Box(step, t, t)
            if i % 2:
                cuts.append(block)
            else:
                for y in (-edge, edge):
                    floor -= turn * Pos(0,y,0) * block

        # Two circular arcs meet at the tips of each leaf.
        def leaf(long, wide):
            radius = (long**2 + wide**2)/(4*wide)
            offset = radius - wide/2
            lens = (Pos(offset,0)*Circle(radius)) & (Pos(-offset,0)*Circle(radius))
            return extrude(Plane.XZ * lens, t, both=True)

        pairs = 4 if h >= 98 else 3
        rise = .55*h/(pairs-1)
        stem = t/2 + 2
        reach = min(.34*inner, inner/2-stem-4, .21*h)
        breadth = min(.51*reach, rise/2**.5-3.6)
        blade = leaf(reach*2**.5, breadth)
        for i in range(pairs):
            z = (h+t)/2 + (i-(pairs-1)/2)*rise
            for sign in (-1,1):
                x = sign*(stem + reach/2)
                cuts.append(Pos(x,0,z) * Rot(0,sign*45,0) * blade)
        wall = (Pos(0,0,h/2) * Box(span,t,h)).cut(*cuts)
        for y,name in zip((-edge,edge), names):
            walls.append(panel(turn * Pos(0,y,0) * wall, name, tone))

        tall = .91*h-t
        divider = Pos(0,0,t+tall/2) * Box(inner,t,tall)
        divider -= Pos(0,0,t+tall*(.25 if angle else .75)) * Box(t,t,tall/2)
        for x in (-inner/4, inner/4):
            foot = Pos(x,0,t/2) * Box(inner/7,t,t)
            divider += foot
            floor -= turn * foot
        dividers.append(panel(turn * divider, "Front to back divider" if angle else "Cross divider", tone))
    pieces = [panel(floor,"Base",honey), *dividers, *walls]
    glued(*pieces)
    return pieces
