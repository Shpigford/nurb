from nurb import *


@assembly
def knife_sheath(blade=115.0, wide=28.0, spine=3.4, thick=2.8, welt=11.0):
    """A sheath folded round the back of a knife, with a strip of leather between its layers that the edge rests against."""
    # As it is finished: x runs from the sewn edge to the fold, y from the tip up to the mouth.
    gap = spine + 0.6
    across = wide + welt
    path = [across, (180, gap / 2), across]
    middle = leather_length(path, thick) / 2
    point, straight = (across - 12, -blade - welt), (0, -blade + 45)
    half = make_face(Polyline((0, 0), straight, point, (middle, -blade - welt), (middle, 0), (0, 0)))
    body = leather_fold(path, 2 * (blade + welt), thick, outline=half + mirror(half, about=Plane.YZ.offset(middle)))
    strip = leather(make_face(Polyline((0, 0), straight, point, (across, -blade - welt), (across, -blade - 1), (across - 7, -blade - 1), (welt, -blade + 48), (welt, 0), (0, 0))), gap)
    line = [(4, -4, 0), (4, -blade + 44, 0), (across - 9.5, -blade - welt + 4.5, 0), (across - 5, -blade - welt + 4.5, 0)]
    body, strip, thread = leather_stitch(body, strip, along=line, spacing=5, thread=1.0)
    steel = make_face(Polyline((welt + 0.5, 0), (welt + 0.5, -blade + 48), (across - 3, -blade + 1), (across + 1, -blade + 1), (across + 1, 0), (welt + 0.5, 0)))
    knife = obstacle(Pos(0, 0, 0.3) * extrude(steel, spine), "Knife")
    return [knife, made(body, "leather", "Sheath", material="vegetable-tanned leather"), made(strip, "leather", "Welt", material="vegetable-tanned leather"), thread]
