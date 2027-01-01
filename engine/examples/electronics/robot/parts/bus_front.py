from nurb import *
from robot_shapes import head_cover, round_top, front_prism, lying_on_its_face


@part
def bus_front(width=56.0, bus_color: FilamentColor = "#f4c430", window_color: FilamentColor = "#1a1a1a",
              light_color: FilamentColor = "#c8312a"):
    head = head_cover(round_top(width / 2, 31.4, 86.0, 7.0), round_top(width / 2 - 2.4, 30.0, 83.6, 4.6))
    glass = front_prism(Pos(0, 72.5) * RectangleRounded(46.0, 17.0, 3.0), -24.0, -23.2)
    bumper = front_prism(Pos(0, 36.0) * RectangleRounded(50.0, 4.4, 2.0), -24.0, -23.2)
    head = add_color(lying_on_its_face(head), bus_color)
    head = add_color(head, window_color, lying_on_its_face(glass))
    return add_color(head, light_color, lying_on_its_face(bumper))
