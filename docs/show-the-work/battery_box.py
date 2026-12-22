from nurb import *

ROWS, COLUMNS = 4, 2
HINGE_DIA = 8.0
BACK = 2.5  # hinge line to each half's back face
RIM_GAP = 0.3  # between the closed rims, so the hinge never holds the box open
BOW_SPAN, BOW_THICK = 60.0, 1.8
TONGUE_WIDTH, TONGUE_THICK, TONGUE_GAP = 20.0, 2.4, 0.4
NUB_FLAT, NUB_REST = 0.6, 0.6


@part
def aa_battery_box(
    battery_diameter=14.5,
    battery_length=50.5,
    battery_room=0.5,
    wall=2.4,
    floor=2.5,
    snap_catch=0.6,
    draft=False,
):
    """Hinged case for 8 AA batteries that prints open, in one go.

    battery_diameter: battery diameter, sets the round cradles
    battery_length: battery length including the raised contact
    battery_room: extra room around each battery
    wall: thickness of the walls and the webs between batteries
    floor: thickness under and over the batteries
    snap_catch: how deep the latch catches, more holds harder
    """
    # A bow held at both ends: root strain is 12 * bend * thickness / span^2.
    # The lid's arc adds about 0.2 to the catch as it closes.
    strain = 12 * (snap_catch + 0.2) * BOW_THICK / BOW_SPAN**2
    if strain > 0.0061:
        reject("snap_catch bends the PLA latch too far: keep it at 0.8 or less", param="snap_catch")

    bore = battery_diameter + battery_room
    slot = battery_length + 2 * battery_room
    # The knuckles cut notches in the back wall, so the batteries start past them.
    first = HINGE_DIA / 2 + 0.3 + wall
    width = COLUMNS * slot + (COLUMNS + 1) * wall
    front = first + ROWS * (bore + wall)
    rim = floor + bore / 2
    pivot = rim + RIM_GAP / 2

    xs = [(i - (COLUMNS - 1) / 2) * (slot + wall) for i in range(COLUMNS)]
    ys = [first + bore / 2 + i * (bore + wall) for i in range(ROWS)]

    def tray(front_width, reach):
        """A half drawn on the +Y side, with a 45 degree sided block at its front."""
        half, corner, block = width / 2, 3.0, front_width / 2
        right = [
            (half, BACK),
            (half, front - corner),
            (half - corner, front),
            (block + reach, front),
            (block, front + reach),
        ]
        outline = right + [(-x, y) for x, y in reversed(right)]
        body = extrude(Polygon(*outline, align=None), rim)
        for x in xs:
            for y in ys:
                body -= Pos(x, y, rim) * Rot(0, 90, 0) * Cylinder(bore / 2, slot)
        if draft:
            return body
        # The rim's sides and corners; the latch and hinge edges stay as fitted.
        edges = body.edges().filter_by(
            lambda e: e.bounding_box().min.Z > rim - 0.01
            and abs(e.center().X) > half - corner - 0.01
            and e.center().Y > BACK + 0.01
        )
        return polish(body, edges, 1.0)

    nub = (snap_catch + 1.8) / 2  # nub and bump share the 1.8 channel
    channel = 1.8
    slot_y = TONGUE_GAP + TONGUE_THICK + channel

    def ridge(y, z, out, length):
        """A 45 degree ridge along X on a face at y, standing out by `out`."""
        h = NUB_FLAT / 2
        s = 1 if out > 0 else -1
        size = abs(out)
        profile = Polygon(
            (y - s * 0.4, z - h - size),
            (y, z - h - size),
            (y + out, z - h),
            (y + out, z + h),
            (y, z + h + size),
            (y - s * 0.4, z + h + size),
            align=None,
        )
        return extrude(Plane.YZ * profile, length / 2, both=True)

    # Lid: the bow is the strip of front left outside a slot cut right through.
    lid = tray(BOW_SPAN + 12, slot_y + BOW_THICK)
    opening = Pos(0, front + slot_y / 2, rim / 2) * Box(BOW_SPAN, slot_y, rim + 2)
    opening = fillet(opening.edges().filter_by(Axis.Z), 1.5)
    lid -= opening
    bump_down = NUB_FLAT / 2 + nub + 0.2
    lid += ridge(front + slot_y, rim - bump_down, -nub, 12.0)

    # Base: the same tray mirrored, with a stiff tongue standing off its front.
    base = tray(TONGUE_WIDTH, TONGUE_GAP + TONGUE_THICK)
    nub_z = rim + RIM_GAP + bump_down + NUB_FLAT + snap_catch + 0.3
    tongue_top = nub_z + NUB_FLAT / 2 + nub + NUB_REST
    face = front + TONGUE_GAP + TONGUE_THICK
    base += Pos(0, face - TONGUE_THICK / 2, 0) * Box(
        TONGUE_WIDTH, TONGUE_THICK, tongue_top, align=(Align.CENTER, Align.CENTER, Align.MIN)
    )
    base += ridge(face, nub_z, nub, 14.0)
    base = mirror(base, about=Plane.XZ)

    base, lid = add_hinge(
        base,
        lid,
        Axis((0, 0, pivot), (1, 0, 0)),
        length=width - 10,
        diameter=HINGE_DIA,
        knuckles=5,
        kind="in_place",
        through=(0, 180),
    )

    cells = [
        Pos(x, -y, rim - battery_room / 2) * Rot(0, 90, 0) * Cylinder(battery_diameter / 2, battery_length)
        for x in xs
        for y in ys
    ]
    for cell in cells:
        cell.label = "AA battery"
    return show_with(print_in_place(base, lid), *cells)
