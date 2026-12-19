import math

from nurb import *


@part
def s_hook(height=48.0, opening=11.0, thickness=5.0, draft=False):
    # Printed flat, so the layers run along the hook instead of across the bend.
    bend = opening / 2 + thickness / 2
    reach = height / 2 - thickness / 2 - bend

    def curl(side):
        # From the spine over the bend, then a short way back down past it.
        over = [(side * (bend - bend * math.cos(math.radians(a))), side * (reach + bend * math.sin(math.radians(a)))) for a in (0, 90, 180)]
        return ThreePointArc(*over) + Line(over[2], (over[2][0], over[2][1] - side * bend * 0.5))

    spine = Line((0, -reach), (0, reach))
    outline = Sketch()
    for edge in (spine + curl(1) + curl(-1)).edges():
        outline += trace(edge, thickness)
        for end in (0, 1):
            at = edge @ end
            outline += Pos(at.X, at.Y) * Circle(thickness / 2)
    body = extrude(outline, thickness)
    if draft:
        return body
    return polish(body, body.edges().group_by(Axis.Z)[-1], thickness * 0.14)
