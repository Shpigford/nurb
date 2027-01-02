import math
from nurb import *
from nurb.jobs import *

def way(high, angle, bend=40.0, nose=6.0):
    """Where the middle of the marble goes, as (out, up): down a slope of 52 degrees, round a bend and up to where it leaves, at (0, 0)."""
    dn, a = math.radians(52), math.radians(angle)
    pts = [(0.0, 0.0)]
    p = (-nose * math.cos(a), -nose * math.sin(a)); pts.append(p)
    c = (p[0] - bend * math.sin(a), p[1] + bend * math.cos(a))
    n = 28
    for i in range(1, n + 1):
        t = a - (a + dn) * i / n
        pts.append((c[0] + bend * math.sin(t), c[1] - bend * math.cos(t)))
    x, z = pts[-1]; rise = high - z
    pts.append((x - rise / math.tan(dn), high))
    return pts[::-1]

@part
def marble_jump(high=122.0, angle=34.0, back=16.0, draft=False):
    """A marble rolls down a ramp, jumps over a gap and lands in a cup, in one piece. nurb found these sizes by playing it out.

    high: how far the marble comes down before it jumps
    angle: how steep it jumps
    back: how much higher the cup is on its far side
    """
    gap, cup, deep = 120.0, 38.0, 18.0
    w, r, floor = 24.0, 8.6, 30.0
    line = [Vector(x, 0, z + floor) for x, z in way(high, angle)]
    first, last = line[0], line[-1]
    ang = math.radians(angle)
    d1 = Vector(math.cos(ang), 0, math.sin(ang))
    low, high_ = line[1], line[-2]
    mid = line[1 + 12]
    path = Wire([Edge.make_line(first, low), Edge.make_three_point_arc(low, mid, high_), Edge.make_line(high_, last + d1 * 12)])
    d0 = (low - first).normalized()
    up = lambda p: (p.X, p.Z + 3)
    edges = [Edge.make_line(Vector(*up(first)), Vector(*up(low))), Edge.make_three_point_arc(*(Vector(*up(p)) for p in (low, mid, high_))), Edge.make_line(Vector(*up(high_)), Vector(last.X + 1.5, last.Z + 3 + 1.5 * math.tan(ang)))]
    ring = [(last.X + 1.5, last.Z + 3 + 1.5 * math.tan(ang)), (last.X + 1.5, 0), (first.X - 12, 0), (first.X - 12, first.Z + 11), (first.X, first.Z + 11), up(first)]
    side = Face(Wire(edges + [Edge.make_line(Vector(*a), Vector(*b)) for a, b in zip(ring, ring[1:])]))
    body = Rot(90, 0, 0) * extrude(side, w / 2, both=True)
    tube = sweep(Plane(first, x_dir=(0, 1, 0), z_dir=d0) * Circle(r), path=path)
    body -= tube + Pos(*first) * Sphere(r) + Pos(*first) * Cylinder(r, 30, align=(Align.CENTER, Align.CENTER, Align.MIN))
    far = last.X + gap
    body += Pos((first.X - 12 + far + cup / 2 + 4) / 2, 0, 0) * Box(far + cup / 2 + 4 - first.X + 12, 34, 3, align=(Align.CENTER, Align.CENTER, Align.MIN))
    body += Pos(far, 0, 0) * (Cylinder(cup / 2 + 2, 3 + deep, align=(Align.CENTER, Align.CENTER, Align.MIN)) - Pos(0, 0, 3) * Cylinder(cup / 2, deep + 1, align=(Align.CENTER, Align.CENTER, Align.MIN)))
    if back:
        ring = Cylinder(cup / 2 + 2, 3 + deep + back, align=(Align.CENTER, Align.CENTER, Align.MIN)) - Cylinder(cup / 2, 400)
        body += Pos(far, 0, 0) * (ring & Box(cup, 2 * cup, 400, align=(Align.MIN, Align.CENTER, Align.MIN)))
    return body

@job(marble_jump, vary=dict(high=(60, 145), angle=(25, 50), back=(0, 40)))
def lands(p):
    """The marble has to land in the cup and stay there."""
    x, z = way(p.high, p.angle)[0]
    marble = ball(16)
    return play(let_go(marble, at=(x + 0.7, 0, z + 30.8), spread=(1.2, 0.4, 0.7)), must=settles_in(marble, Pos(120, 0, 13) * Cylinder(19, 24)))
