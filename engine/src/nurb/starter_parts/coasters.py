from nurb import *

def rounded(w, h, t, r):
    block = Box(w, h, t)
    return fillet(block.edges().filter_by(Axis.Z), r)

def patterns(u):
    def ring(r):
        return Cylinder(r*u, 1) - Cylinder((r-3)*u, 2)
    rings = [ring(r) for r in (9, 16, 23, 30)]
    dots = [Pos(i*13.5*u, j*13.5*u) * Cylinder(3*u, 1)
            for i in range(-2, 3) for j in range(-2, 3)]
    ray = Pos(22*u, 0, 0) * rounded(16*u, 3*u, 1, 1.4*u)
    sun = [Cylinder(10*u, 1)] + [Rot(0, 0, i*18) * ray for i in range(20)]
    # Trim the arc on radii so its round cap meets both edges smoothly.
    crest = Pos(-14.25*u, -19*u, 0) * ring(25.25)
    for sign in (-1, 1):
        wedge = Rot(0, 0, -sign*36.86989765) * Pos(-sign*35*u, 0, 0) * Box(70*u, 100*u, 3)
        crest = crest & (Pos(-14.25*u, -19*u, 0) * wedge)
    crest += Pos(-28.5*u, 0, 0) * Cylinder(1.5*u, 1)
    wave = crest + Rot(0, 0, 180) * crest
    return [("Rings", rings), ("Waves", [Pos(0, i*11.875*u, 0) * wave for i in range(-2, 3)]),
            ("Dots", dots), ("Sunburst", sun)]

@assembly
def coasters(coaster_size=95.25, thickness=3.0, clearance=1.0):
    """Four engraved coasters in an open birch tray.
    coaster_size: Width of each square coaster.
    thickness: Measured thickness of the plywood.
    clearance: Space between the stack and each wall.
    """
    s, t = coaster_size, thickness
    if s < 75:
        reject("Use at least 3 in so the patterns have room.")
    if not 2 <= t <= 6:
        reject("Use plywood 3/32 to 7/32 in thick.")
    if not 0.3 <= clearance <= 5:
        reject("Leave 0.012 to 0.19 in around the stack.")

    def birch(piece, name, tint="#F1D3A2"):
        return made(add_color(piece, tint), "laser", name, material="1/8 in birch plywood")

    inside = s + 2*clearance
    outside = inside + 2*t
    reach = (inside+t)/2
    motifs = patterns(s/95.25)
    height = len(motifs)*t + 2
    base = Pos(0, 0, t/2) * Box(outside, outside, t)
    base -= Pos(0, 0, t/2) * Cylinder(12.7, t+2)
    sill = 4.0
    wall = Pos(0, 0, t+height/2) * Box(inside, t, height)
    opening = s*0.52
    wall -= Pos(0, 0, t+sill+height/2) * Box(opening, t+2, height)
    shoulders = wall.edges().filter_by(Axis.Y).filter_by(
        lambda e: abs(abs(e.center().X)-opening/2) < 0.01)
    wall = fillet(shoulders, min(5, (height-sill)*0.45))

    # The base owns all four bottom corners.
    pitch = outside/11
    for i in (-4, -2, 0, 2, 4):
        wall += Pos(i*pitch, 0, t/2) * Box(pitch, t, t)
    front, side = wall, wall
    step = height/3
    for x in (-reach, reach):
        finger = Box(t, t, step)
        front = front + Pos(x, 0, t+step/2)*finger + Pos(x, 0, t+2.5*step)*finger
        side = side + Pos(x, 0, t+1.5*step)*finger

    walls = []
    for angle, name in [(0,"Front"), (180,"Back"), (90,"Right"), (270,"Left")]:
        across = angle % 180 == 0
        panel = Rot(0, 0, angle) * Pos(0, -reach, 0) * (front if across else side)
        base -= panel
        walls.append(birch(panel, name, "#D7AE79" if across else "#C79A66"))
    pieces = [birch(base, "Base", "#D1A572")] + walls
    u = s/95.25
    blank = rounded(s, s, t, 14*u)
    glued(*pieces)
    border = rounded(s-10*u, s-10*u, 1, 9*u) - rounded(s-14*u, s-14*u, 2, 7*u)
    gap = 19.05
    for i, (name, marks) in enumerate(motifs):
        face = Pos(0, 0, t/2+0.2)
        tile = blank.cut(face * border, *[face * mark for mark in marks])
        x = (outside+s)/2 + gap + (i%2)*(s+gap)
        at = Pos(x, (0.5-i//2)*(s+gap), t/2)
        pieces.append(birch(at * tile, name + " coaster"))
    return pieces
