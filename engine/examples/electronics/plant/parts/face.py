from nurb import *
from system import *


def leaf(turn):
    shape = make_face(ThreePointArc((0, 0), (9, 12), (4, 30)) + ThreePointArc((4, 30), (-6, 14), (0, 0)))
    return Pos(0, H - 3, 0) * Rot(0, 0, turn) * extrude(shape, 4.0)


@part
def face(draft=False):
    """The front of the plant's little helper: the CLUE's screen is its face, the two buttons are its cheeks."""
    outer = Pos(0, H / 2, 0) * extrude(RectangleRounded(W, H, 12), D - WALL)
    inner = Pos(0, H / 2, FLOOR) * extrude(RectangleRounded(W - 2 * WALL, H - 2 * WALL, 12 - WALL), D)
    body = outer - inner
    body += leaf(-28) + leaf(40)
    # posts for the back's screws
    for x, y in CORNERS:
        body += Pos(x, y, 0) * Cylinder(3.6, D - WALL, align=SEAT)
    # four ledges and corner guides for the CLUE
    for side in (-1, 1):
        for y0, y1 in ((CLUE_Y, CLUE_Y + 2.6), (CLUE_Y + 38.5, CLUE_Y + 42)):
            x0, x1 = sorted((side * 20.5, side * 26.1))
            body += block(x0, x1, y0, y1, 0, FRONT)
        x0, x1 = sorted((side * 26.1, side * 28.5))
        body += block(x0, x1, CLUE_Y + 30, CLUE_Y + 44.4, 0, FRONT + 1.4)
        x0, x1 = sorted((side * 14, side * 28.5))
        body += block(x0, x1, CLUE_Y + 42.4, CLUE_Y + 44.4, 0, FRONT + 1.4)
    # the screen
    screen = Pos(-0.6, CLUE_Y + 24.75, 0)
    body -= screen * extrude(RectangleRounded(24.4, 24.4, 2), 10, both=True)
    # the cheeks: a fingertip reaches each button
    for x in (-19.8, 19.8):
        body -= Pos(x, CLUE_Y + 21, 0) * Cylinder(4.6, 6, align=(Align.CENTER, Align.CENTER, Align.CENTER))
    # a smile under the screen
    ring = Cylinder(9, 1.2, align=SEAT) - Cylinder(7.2, 1.2, align=SEAT)
    body -= Pos(0, 25, 0) * (ring & block(-10, 10, -10, -4, 0, 1.2))
    for x, y in CORNERS:
        body -= Pos(x, y, D - WALL) * Rot(180, 0, 0) * hole("M3", 12, "self-tap")
    body = add_color(body, "#f4c542")
    body = add_color(body, "#4f9d4a", (leaf(-28) + leaf(40)) - outer)
    return show_with(body, clue_at() * scanned_box(), insert="-Z", access={})
