"""Five holes for one tab, each with a little more room, to find the one that fits."""

from nurb import *
from nurb.systems import fit_at, room_steps

from system import HIGH, box, tab, tab_hole


@part
def fit_test():
    rooms = room_steps("edge")
    body = box(0, 0, 0, 40.0 * len(rooms), 24, HIGH)
    for n, gap in enumerate(rooms):
        at = Pos(20 + 40 * n, 0, 0) * Rot(0, 0, 90)
        body -= at * tab_hole(gap)
        body = fit_at(body, "edge", "takes", at)
    # The tab to try them with, beside the row and joined to it by a thin strip that snaps off.
    grip = box(6, -34, 0, 28, 14, HIGH) + Pos(20, -34, 0) * Rot(0, 0, -90) * tab()
    body += grip + box(6, -21, 0, 3, 22, 1.2)
    for n in range(len(rooms)):
        body = add_text(body, str(n + 1), (Pos(20 + 40 * n, 16, HIGH) * Rectangle(20, 9)).face(), size=7.5)
    return body
