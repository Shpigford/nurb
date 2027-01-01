import math

from nurb import *
from robot_shapes import side_prism, front_prism, block

_MID = 74.9


def _dome(less):
    """Two arches crossing: round from the side and round from the front."""
    r, h = 41.3 - less, 36.0 - less
    low = 41.0
    side = make_face([Line((_MID - r, low), (_MID + r, low)), Line((_MID + r, low), (_MID + r, 62.0)),
                      ThreePointArc((_MID + r, 62.0), (_MID, 62.0 + r), (_MID - r, 62.0)), Line((_MID - r, 62.0), (_MID - r, low))])
    front = make_face([Line((-h, low), (h, low)), Line((h, low), (h, 66.0)),
                       ThreePointArc((h, 66.0), (0, 66.0 + h), (-h, 66.0)), Line((-h, 66.0), (-h, low))])
    return side_prism(side, -40, 40) & front_prism(front, 20, 130)


@part
def snail_shell(width=72.0, shell_color: FilamentColor = "#f2752e", spiral_color: FilamentColor = "#7a4a2a"):
    body = Pos(0, 0, 0) * _dome((72.0 - width) / 2)
    room = block(-33.4, 33.4, 36.0, 113.8, 40.0, 61.6)
    roof = loft([Plane.XY.offset(61.6) * Pos(0, _MID) * Rectangle(66.8, 77.8),
                 Plane.XY.offset(91.6) * Pos(0, _MID) * Rectangle(6.8, 17.8)])
    body -= room + roof
    for s in (-1, 1):
        x0, x1 = sorted((s * 25.0, s * 33.4))
        body -= block(x0, x1, 33.0, 37.0, 40.0, 45.0)          # over the screw heads
    outer, inner = [], []
    for n in range(0, 97):
        t = n / 96
        turn = math.radians(-90 + 900 * t)
        r = 5.0 + 31.0 * t
        y, z = math.cos(turn), math.sin(turn)
        outer.append((_MID + (r + 2.2) * y, 66.0 + (r + 2.2) * z))
        inner.append((_MID + (r - 2.2) * y, 66.0 + (r - 2.2) * z))
    band = make_face(Polyline(*outer, *reversed(inner), outer[0]))
    skin = _dome((72.0 - width) / 2) - _dome((72.0 - width) / 2 + 1.0)
    spiral = (side_prism(band, -40, -14) + side_prism(band, 14, 40)) & skin & body
    down = Pos(0, 0, -41.0)
    return add_color(add_color(down * body, shell_color), spiral_color, down * spiral)
