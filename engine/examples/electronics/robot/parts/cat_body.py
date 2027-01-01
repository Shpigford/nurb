from nurb import *
from robot_shapes import body_cover, front_prism, side_prism, block, lying_on_its_back


def _back(half, low, shoulder, top):
    return make_face([Line((-half, low), (half, low)), Line((half, low), (half, shoulder)),
                      ThreePointArc((half, shoulder), (0, top), (-half, shoulder)), Line((-half, shoulder), (-half, low))])


@part
def cat_body(width=72.0, fur_color: FilamentColor = "#f2752e", stripe_color: FilamentColor = "#1a1a1a"):
    half = width / 2
    body = body_cover(_back(half, 41.0, 62.0, 77.0), _back(half - 2.6, 40.0, 60.5, 74.0))
    tail = side_prism(make_face(Polyline(
        (116.2, 72.0), (116.2, 97.0), (109.2, 104.0), (94.0, 104.0), (90.0, 100.0), (90.0, 95.0), (103.0, 95.0),
        (106.0, 92.0), (106.0, 72.0), (116.2, 72.0))), -4.5, 4.5)
    body += tail - front_prism(_back(half - 2.6, 40.0, 60.5, 74.0), 33.0, 113.8)
    stripes = body & (block(-40, 40, 46, 53, 66, 90) + block(-40, 40, 63, 70, 66, 90) + block(-40, 40, 80, 87, 66, 90)
                      + block(-5, 5, 89, 97.5, 94, 105))
    return add_color(add_color(lying_on_its_back(body), fur_color), stripe_color, lying_on_its_back(stripes))
