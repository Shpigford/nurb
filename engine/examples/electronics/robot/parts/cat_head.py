from nurb import *
from robot_shapes import head_cover, round_top, front_prism, lying_on_its_face


@part
def cat_head(width=56.0, fur_color: FilamentColor = "#f2752e", stripe_color: FilamentColor = "#1a1a1a",
             nose_color: FilamentColor = "#f0a0a8"):
    head = head_cover(round_top(width / 2, 31.4, 67.0, 8.0), round_top(width / 2 - 2.4, 30.0, 64.5, 5.6))
    inner = []
    for s in (-1, 1):
        ear = make_face(Polyline((s * 7.0, 65.0), (s * 27.6, 57.0), (s * 24.5, 86.0), (s * 21.5, 86.0), (s * 7.0, 65.0)))
        head += front_prism(ear, -24.0, -16.0)
        pink = make_face(Polyline((s * 14.5, 68.5), (s * 24.0, 65.0), (s * 22.6, 79.5), (s * 14.5, 68.5)))
        inner.append(front_prism(pink, -24.0, -23.2))
    nose = front_prism(make_face(Polyline((-3.6, 43.0), (3.6, 43.0), (0, 38.6), (-3.6, 43.0))), -24.0, -23.2)
    pinks = nose + inner[0] + inner[1]
    marks = None
    for x, low in ((-6.0, 63.2), (0.0, 60.5), (6.0, 63.2)):
        bar = Pos(x, -23.6, (low + 66.9) / 2) * Box(2.4, 0.8, 66.9 - low)
        marks = bar if marks is None else marks + bar
    for s in (-1, 1):
        for z in (34.6, 38.4):
            marks += Pos(s * 19.5, -23.6, z) * Box(12.0, 0.8, 1.4)
    head, pinks, marks = (lying_on_its_face(piece) for piece in (head, pinks, marks))
    head = add_color(head, fur_color)
    head = add_color(head, nose_color, pinks)
    return add_color(head, stripe_color, marks)
