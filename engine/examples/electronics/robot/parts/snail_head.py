from nurb import *
from robot_shapes import head_cover, round_top, front_prism, lying_on_its_face


@part
def snail_head(width=56.0, skin_color: FilamentColor = "#f4c430", spiral_color: FilamentColor = "#7a4a2a"):
    head = head_cover(round_top(width / 2, 31.4, 67.0, 8.0), round_top(width / 2 - 2.4, 30.0, 64.5, 5.6))
    tips = None
    for s in (-1, 1):
        stalk = make_face(Polyline((s * 9.0, 65.5), (s * 18.0, 65.5), (s * 21.0, 90.0), (s * 14.0, 90.0), (s * 9.0, 65.5)))
        head += front_prism(stalk, -24.0, -17.0)
        tip = front_prism(Pos(s * 17.6, 91.0) * Circle(6.0), -24.0, -17.0)
        head += tip
        tips = tip if tips is None else tips + tip
    smile = make_face([ThreePointArc((-11, 39.6), (0, 34.4), (11, 39.6)), Line((11, 39.6), (9.6, 41.2)),
                       ThreePointArc((9.6, 41.2), (0, 36.6), (-9.6, 41.2)), Line((-9.6, 41.2), (-11, 39.6))])
    marks = tips + front_prism(smile, -24.0, -23.2)
    return add_color(add_color(lying_on_its_face(head), skin_color), spiral_color, lying_on_its_face(marks))
