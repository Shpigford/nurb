from nurb import *
from guard_sizes import *


@part
def guard_box(body_color: FilamentColor = YELLOW, eye_color: FilamentColor = BLACK):
    """The box behind the jar, printed on its face."""
    room_inside = (Pos(0, HEIGHT - 20) * RectangleRounded(WIDTH - 2 * WALL, 40 - 2 * WALL, CORNER - WALL)
                   + Pos(0, (HEIGHT - 20 + WALL) / 2) * Rectangle(WIDTH - 2 * WALL, HEIGHT - 20 - WALL))
    body = outline(SHELL) - Pos(0, 0, WALL) * extrude(room_inside, SHELL)

    def post(x, y, r, top):
        return Pos(x, y, WALL - 0.5) * Cylinder(r, top - WALL + 0.5, align=(Align.CENTER, Align.CENTER, Align.MIN))

    def pin_on(x, y, r, top):
        return Pos(x, y, top - 0.5) * Cylinder(r, 1.9, align=(Align.CENTER, Align.CENTER, Align.MIN))

    # cover screws, in posts that grow into the side walls
    for x, y in COVER_SCREWS:
        sx = 1 if x > 0 else -1
        body += post(x, y, 4.5, SHELL)
        body += Pos(sx * 31, y, SHELL / 2) * Box(5, 7, SHELL)
    # two blocks the foot screws into
    for x, z in BASE_SCREWS:
        body += Pos(x, 6.5, (WALL + z + 5) / 2) * Box(11, 13, z + 5 - WALL + 1)

    # seats: screw board, beeper, button
    for x, y in EARS:
        body += post(x, y, 2.5, SEAT) + pin_on(x, y, 1.05, SEAT)
    for x, y in BEEPER_HOLES:
        body += post(x, y, 3.0, BEEPER_BACK) + pin_on(x, y, 1.45, BEEPER_BACK)
    for sx in (-1, 1):
        body += post(sx * 10.2, BUTTON_Y + 10.2, 2.5, BUTTON_BACK - 1.6)
        body += pin_on(sx * 10.2, BUTTON_Y + 10.2, 1.45, BUTTON_BACK - 1.6)
        body += post(sx * 10.2, BUTTON_Y - 10.2, 2.4, BUTTON_BACK - 1.6)

    # pocket of the lid switch, open towards the cover
    for y in (SWITCH_Y - 3.55 - 1.0, SWITCH_Y + 3.55 + 1.0):
        body += Pos(0, y, WALL + 4.5) * Box(38.6, 2.0, 10)
    for sx in (-1, 1):
        body += Pos(sx * 18.3, SWITCH_Y, WALL + 1.5) * Box(2.0, 9, 4)

    for x, y in COVER_SCREWS:
        body -= Pos(x, y, SHELL - 11) * Cylinder(PILOT / 2, 12, align=(Align.CENTER, Align.CENTER, Align.MIN))
    for x, z in BASE_SCREWS:
        body -= Pos(x, 5.5, z) * Rot(90, 0, 0) * Cylinder(PILOT / 2, 12)

    # the button is its nose, the USB plug goes in at the side
    body -= Pos(0, BUTTON_Y + 5.1, 0) * Cylinder(4.0, 12)
    body -= Pos(-WIDTH / 2, BOARD_Y, 19.55) * Box(12, 13, 9)

    eyes = Pos(-19, BUTTON_Y + 9, 0) * Cylinder(4.5, 0.8, align=(Align.CENTER, Align.CENTER, Align.MIN))
    eyes += Pos(19, BUTTON_Y + 9, 0) * Cylinder(4.5, 0.8, align=(Align.CENTER, Align.CENTER, Align.MIN))
    body = add_color(body, body_color)
    return add_color(body, eye_color, eyes)
