from nurb import *
from robot_shapes import body_cover, round_top, side_prism, front_prism, block, lying_on_its_back


@part
def bus_body(width=72.0, bus_color: FilamentColor = "#f4c430", window_color: FilamentColor = "#1a1a1a",
             light_color: FilamentColor = "#c8312a"):
    half = width / 2
    # wide where the batteries lie, a little narrower above them, so they stay down
    inside = round_top(half - 5.0, 40.0, 83.4, 3.0) + Pos(0, 50.7) * Rectangle(2 * half - 5.2, 21.4)
    body = body_cover(round_top(half, 41.0, 86.0, 7.0), inside)
    glass = front_prism(Pos(0, 72.5) * RectangleRounded(46.0, 13.0, 3.0), 115.4, 116.2)
    for y in (45.0, 66.0, 87.0, 106.0):
        wide = 11.0 if y > 100 else 16.0
        pane = Pos(y, 73.0) * RectangleRounded(wide, 11.0, 2.5)
        glass += side_prism(pane, half - 0.8, half) + side_prism(pane, -half, 0.8 - half)
    lights = front_prism(Pos(-27, 55) * Circle(4.0) + Pos(27, 55) * Circle(4.0), 115.4, 116.2)
    body = add_color(lying_on_its_back(body), bus_color)
    body = add_color(body, window_color, lying_on_its_back(glass))
    return add_color(body, light_color, lying_on_its_back(lights))
