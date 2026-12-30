from nurb import *


@assembly
def belt(size=900.0, width=35.0, thick=3.4, bar=4.0):
    """A belt, its size measured from the buckle's bar to the middle hole."""
    tip, apart, seam, lap = 100.0, 25.0, 18.0, 50.0
    below = size + 2 * apart + tip - seam
    path = leather_loop(bar, seam, below, lap, thick=thick)
    across = width / 2
    hole = lambda n: Pos(below + seam - size + (n - 2) * apart - path[0] / 2, 0) * Circle(2)
    flat = leather_length(path, thick, {3: 2.2})
    strip = make_face(Polyline((25, -across), (flat, -across), (flat, across), (25, across), (0, 0), (25, -across)))
    body = leather_fold(path, width, thick, skive={3: 2.2}, outline=strip, cut=[*((0, hole(n)) for n in range(5)), (3, SlotOverall(25, 6))])
    rivets = []
    for y in (-9, 9):
        for x in (below - 8, below - 38):
            body, rivet = leather_rivet(body, at=(x, y, 0), kind="rivet")
            rivets.append(rivet)
    frame = Pos(below + seam + 12, 0, 0) * (Box(24 + bar, width + 14, bar) - Box(24 - bar, width + 6, 2 * bar))
    return [made(body, "leather", "Belt", material="vegetable-tanned leather"), *rivets, made(frame, "bought", f"Belt buckle for a {width:g} mm strap")]
