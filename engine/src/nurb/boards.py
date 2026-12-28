"""Common circuit boards: where their holes are, the posts they stand on, the ports to open.

A board is fitted from numbers the maker publishes, so the table below copies them out
of the official mechanical drawings, each cited where it sits. A maker's STEP model,
brought in as an object, stays the way to fit a board this table does not know, or to
read a part the drawing leaves out; the table is for the boards people put in a case
every day, so the common case needs no download.

Each board is drawn flat in its own frame: x along its length, y across it, the origin
at the front left corner of the board and z up from its underside. "front" is the edge
at y = 0, "back" the edge at y = width, "left" the edge at x = 0 and "right" the edge at
x = length. A port is (name, kind, edge, how far along that edge its centre is from the
origin's end, its centre's height above the board's top face).

Port centre heights are half the connector's height where the drawing gives one (the
Raspberry Pi 4's Z labels), and read off the part elsewhere. The openings in PORTS are
sized with room to spare, so a millimetre either way does not matter.
"""

from build123d import Align, Box, Cylinder, Location, Pos, RectangleRounded, Rot, extrude

from .holes import FASTENERS, HARDWARE, LEAD, PILOT_HOLES, STOCK_LENGTHS, _bore, _local_up, fasten, insert_stock, insert_wall

_SEATED = (Align.CENTER, Align.CENTER, Align.MIN)

_PI4 = "Raspberry Pi 4 Model B mechanical drawing, datasheets.raspberrypi.com/rpi4/raspberry-pi-4-mechanical-drawing.pdf"
_PI5 = "Raspberry Pi 5 mechanical drawing, datasheets.raspberrypi.com/rpi5/raspberry-pi-5-mechanical-drawing.pdf"

BOARDS = {
    # Holes 58 x 49 on a 3.5 inset, 2.7 across, 3mm corners. USB-C at 11.2 (Z=3.2), micro
    # HDMI at 26 and 39.5 (Z=3.0), audio at 54 (Z=6.0, at the end of the 7.5 dimension);
    # USB at 9 and 27 (Z=16), Ethernet at 45.75 (Z=13.5) on the right edge.
    "pi4": dict(
        name="Raspberry Pi 4 Model B", source=_PI4, size=(85.0, 56.0), thick=1.4, corner=3.0, top=16.0,
        holes=[(3.5, 3.5), (61.5, 3.5), (3.5, 52.5), (61.5, 52.5)], screw="M2.5",
        ports=[
            ("usb-c", "usb-c", "front", 11.2, 1.6),
            ("hdmi0", "micro-hdmi", "front", 26.0, 1.5),
            ("hdmi1", "micro-hdmi", "front", 39.5, 1.5),
            ("audio", "audio", "front", 54.0, 3.0),
            ("usb", "usb-a-stack", "right", 9.0, 8.0),
            ("usb2", "usb-a-stack", "right", 27.0, 8.0),
            ("ethernet", "rj45", "right", 45.75, 6.75),
        ],
    ),
    # The same holes as the Pi 4. USB-C at 11.2, micro HDMI at 25.8 and 39.2; Ethernet at
    # 10.2, USB at 29.1 and 47 on the right edge. The drawing gives no heights, and the
    # connectors are the Pi 4's, so their heights are the Pi 4's.
    "pi5": dict(
        name="Raspberry Pi 5", source=_PI5, size=(85.0, 56.0), thick=1.4, corner=3.0, top=16.0,
        holes=[(3.5, 3.5), (61.5, 3.5), (3.5, 52.5), (61.5, 52.5)], screw="M2.5",
        ports=[
            ("usb-c", "usb-c", "front", 11.2, 1.6),
            ("hdmi0", "micro-hdmi", "front", 25.8, 1.5),
            ("hdmi1", "micro-hdmi", "front", 39.2, 1.5),
            ("ethernet", "rj45", "right", 10.2, 6.75),
            ("usb", "usb-a-stack", "right", 29.1, 8.0),
            ("usb2", "usb-a-stack", "right", 47.0, 8.0),
        ],
    ),
    # 65 x 30, holes 58 x 23 on a 3.5 inset. Mini HDMI at 12.4, micro USB at 41.4 (data)
    # and 54 (power). The drawing gives no hole size; it is the Pi family's M2.5.
    "zero2w": dict(
        name="Raspberry Pi Zero 2 W",
        source="Raspberry Pi Zero 2 W mechanical drawing, datasheets.raspberrypi.com/rpizero2/raspberry-pi-zero-2-w-mechanical-drawing.pdf",
        size=(65.0, 30.0), thick=1.0, corner=3.0, top=3.5,
        holes=[(3.5, 3.5), (61.5, 3.5), (3.5, 26.5), (61.5, 26.5)], screw="M2.5",
        ports=[
            ("hdmi", "mini-hdmi", "front", 12.4, 1.6),
            ("usb", "micro-usb", "front", 41.4, 1.3),
            ("power", "micro-usb", "front", 54.0, 1.3),
        ],
    ),
    # 51 x 21 x 1mm, four 2.1mm holes 47 x 11.4 apart, 2.0 from the short edges. Micro USB
    # centred on the short edge, overhanging it.
    "pico": dict(
        name="Raspberry Pi Pico",
        source="Raspberry Pi Pico datasheet, section 2, figure 3, datasheets.raspberrypi.com/pico/pico-datasheet.pdf",
        size=(51.0, 21.0), thick=1.0, corner=0.0, top=3.0,
        holes=[(2.0, 4.8), (49.0, 4.8), (2.0, 16.2), (49.0, 16.2)], screw="M2",
        ports=[("usb", "micro-usb", "right", 10.5, 1.3)],
    ),
    # 2700 x 2100 mil. Four 3.2mm holes: 15.24 in and 2.54 down from the top left, two at
    # 66.04 across, 17.78 and 45.72 down from the top; the fourth at 13.97 along the bottom
    # edge is read off the same drawing at its 1:1 scale. USB-B and the 5.5 x 2.1 power
    # jack overhang the left edge.
    "uno": dict(
        name="Arduino Uno R3",
        source="Arduino UNO R3 datasheet, 5.4 Board Outline & Mounting Holes, docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf",
        size=(68.58, 53.34), thick=1.6, corner=0.0, top=11.0,
        holes=[(13.97, 2.54), (15.24, 50.8), (66.04, 7.62), (66.04, 35.56)], screw="M3",
        ports=[("usb", "usb-b", "left", 38.1, 5.5), ("power", "barrel", "left", 7.6, 5.5)],
    ),
    # 43.2 x 18 x 1.6. Its four holes are 1.8 across, too small for an M2 screw, so it
    # sits in corner cradles instead. Mini USB centred on the right edge.
    "nano": dict(
        name="Arduino Nano",
        source="Arduino Nano datasheet, 6 Mechanical Information, docs.arduino.cc/resources/datasheets/A000005-datasheet.pdf",
        size=(43.2, 18.0), thick=1.6, corner=0.0, top=4.0,
        holes=[], screw=None,
        ports=[("usb", "mini-usb", "right", 9.0, 2.0)],
    ),
    # 27.94 wide, 48.26 between the end pins plus 1.30 and 1.29 to the edges, and the
    # module's antenna 6.04 past the far end, which this counts as board so nothing sits
    # under it. No mounting holes, so corner cradles. Micro USB centred on the near end.
    "esp32-devkitc": dict(
        name="ESP32-DevKitC V4",
        source="ESP32-DevKitC V4 dimensions, dl.espressif.com/dl/schematics/esp32_devkitc_v4_dimensions.pdf",
        size=(56.89, 27.94), thick=1.6, corner=0.0, top=3.5,
        holes=[], screw=None,
        ports=[("usb", "micro-usb", "left", 13.97, 1.3)],
    ),
}

# What has to pass through the wall, width by height in mm. For a small connector that is
# the cable's plug, which is bigger than the socket; these fit common cables, and the
# cable in the drawer outranks them. A big socket that stands past the board's edge (USB-A,
# Ethernet, USB-B, the Uno's power jack) passes through the wall itself, so its opening is
# the socket's size with room around it. A round one is one number.
PORTS = {
    "usb-c": (12.5, 7.0),
    "micro-usb": (11.0, 7.5),
    "mini-usb": (11.5, 8.0),
    "micro-hdmi": (11.5, 8.0),
    "mini-hdmi": (13.0, 8.0),
    "hdmi": (20.0, 11.0),
    "usb-a": (14.5, 7.5),
    "usb-a-stack": (14.5, 16.5),
    "rj45": (16.5, 14.0),
    "usb-b": (12.5, 11.5),
    "barrel": (9.5, 11.5),
    "audio": (7.0,),
}

# How far a corner cradle's lip stands over a board with no holes, and its slack around it.
CRADLE_LIP = 1.0
CRADLE_GAP = 0.3


def _board(name):
    key = str(name).strip().lower()
    # A board's own name works too, so a part can offer the names a person knows as its picker.
    key = next((k for k, b in BOARDS.items() if b["name"].lower() == key), key)
    if key not in BOARDS:
        raise ValueError(
            f"no board {name!r}. nurb knows {', '.join(BOARDS)}. For another board, add the maker's "
            "STEP model as an object and fit holes and openings to it with hole() and port_cutout()."
        )
    return key, BOARDS[key]


def board_size(board):
    """A board's (length, width, height) in mm.

    The height runs from its underside to its tallest part or port opening. Size the inside
    of a case from it."""
    _, b = _board(board)
    openings = [high + (PORTS[kind] * 2)[1] / 2 for _, kind, _, _, high in b["ports"]]
    return (*b["size"], round(b["thick"] + max([b["top"], *openings]), 2))


def port_cutout(kind, at, depth=10.0, size=None):
    """A connector's opening through a wall.

    `at` is the centre of the opening on the wall's outside face and which way it goes in,
    like fasten(): `Pos(x, y, z) * Rot(0, 90, 0) * Rot(0, 0, 90)` for a wall facing -x, the last
    turn laying the opening's width flat. The opening's width lies along the cutter's own x. `kind` is one of PORTS, sized for a common cable's plug;
    pass `size=(width, height)` to fit the plug in hand. A round one sideways gets a 45
    degree roof so it prints without support. Returns the placed cutter to subtract."""
    if not isinstance(at, Location):
        at = Pos(*at)
    if size is None:
        if kind not in PORTS:
            raise ValueError(f"port_cutout() has no kind {kind!r}. Pick one of: {', '.join(PORTS)}, or pass size=(width, height).")
        size = PORTS[kind]
    if any(n <= 0 for n in size) or depth <= 0:
        raise ValueError("port_cutout() needs a positive size and depth")
    if len(size) == 1:
        return at * _bore(size[0], depth, _local_up(at))
    w, h = size
    return at * Pos(0, 0, -LEAD) * extrude(RectangleRounded(w, h, min(1.0, min(w, h) / 2 - 0.01)), depth + LEAD)


def _edge(b, edge, along):
    """(point on the edge, Rot that turns a cutter's +z outward through it, width along)."""
    length, width = b["size"]
    return {
        "front": ((along, 0.0), Rot(90, 0, 0)),
        "back": ((along, width), Rot(-90, 0, 0)),
        "left": ((0.0, along), Rot(0, -90, 0)),
        "right": ((length, along), Rot(0, 90, 0)),
    }[edge]


def _ports(b, frame, reach, only):
    """The port cutters of a board placed by `frame`, its underside's front left corner."""
    cuts = None
    for name, kind, edge, along, high in b["ports"]:
        if only is not None and name not in only:
            continue
        (x, y), turn = _edge(b, edge, along)
        # Starts at the board's edge and runs outward, so it never cuts what holds the board.
        at = frame * Pos(x, y, b["thick"] + high) * turn * Rot(0, 0, 90 if edge in ("left", "right") else 0)
        out = at * Pos(0, 0, reach) * Rot(180, 0, 0)
        cut = port_cutout(kind, out, depth=reach)
        cuts = cut if cuts is None else cuts + cut
    return cuts


def mount_board(body, board, at=(0, 0, 0), standoff=6.0, kind="insert", ports=True, reach=10.0):
    """`body` with a circuit board on posts and its ports cut.

    Returns the new body.

    `board` is one of BOARDS ("pi4", "pi5", "zero2w", "pico", "uno", "nano",
    "esp32-devkitc"), or its name, like "Raspberry Pi 4 Model B". `at` is the floor under the board's centre, the top of the
    case's floor, and a Rot about z turns the board. The board's underside sits
    `standoff` above it, room for the pins soldered through it.

    - kind="insert": each post holds a heat-set insert (the one saved in Settings for that
      thread, else a common one) and a screw through the board, sized to reach it.
    - kind="self-tap": each post has a pilot hole a self-tapping screw cuts its thread in.

    A board without screw holes (the Nano, the ESP32 DevKitC) sits in four corner cradles
    that hold it in place, and the lid holds it down. `ports` True cuts an opening for
    every connector on the board's edge, `reach` mm out from the edge, so through any
    wall that close; False cuts none, and a list of names cuts those ("usb-c", "hdmi0"
    and so on, from BOARDS). The board, its screws and inserts are drawn in the viewer
    and listed in the part's hardware.
    """
    if own := isinstance(board, (tuple, list)):
        from . import own_board

        if not own_board.OPEN:
            raise ValueError(own_board.NOT_YET)
        size = own_board.size_ok(board)
        key, b = None, dict(name="circuit board", size=size, thick=own_board.THICK, holes=own_board.screws(size), screw=own_board.SCREW, ports=[])
    else:
        key, b = _board(board)
    if kind not in ("insert", "self-tap"):
        raise ValueError(f'mount_board() has no kind {kind!r}. Pick "insert" or "self-tap".')
    if standoff <= 0:
        raise ValueError(f"standoff must be positive, got {standoff:g}")
    if not isinstance(at, Location):
        at = Pos(*at)
    length, width = b["size"]
    corner = at * Pos(-length / 2, -width / 2, 0)
    frame = corner * Pos(0, 0, standoff)
    if ports:
        cuts = _ports(b, frame, reach, None if ports is True else set(ports))
        if cuts is not None:
            body = body - cuts
    placed = HARDWARE.get()
    if not b["holes"]:
        body = body + _cradles(b, corner, standoff)
    else:
        body = _posts(body, b, corner, standoff, kind)
    if placed is not None and not own:  # the assembly draws one of the person's own
        placed.append((dict(kind="board", size=key), frame))
    return body


def _cradles(b, corner, standoff):
    length, width = b["size"]
    side = 6.0
    lip = standoff + b["thick"] + CRADLE_LIP
    room = Pos(-CRADLE_GAP, -CRADLE_GAP, standoff) * Box(length + 2 * CRADLE_GAP, width + 2 * CRADLE_GAP, lip, align=(Align.MIN, Align.MIN, Align.MIN))
    blocks = None
    for x in (0.0, length):
        for y in (0.0, width):
            block = Pos(x, y, 0) * Box(side, side, lip, align=_SEATED)
            blocks = block if blocks is None else blocks + block
    return corner * (blocks - room)


def _posts(body, b, corner, standoff, kind):
    size, thick = b["screw"], b["thick"]
    nominal = float(size[1:])
    if kind == "insert":
        stock = insert_stock(size)
        depth = stock["length"] + 1.0
        across = stock["od"] + 2 * insert_wall(size)
        low, high = stock["length"] / 2, depth - 0.5
        # The pocket runs a millimetre past the post into the floor, never further.
        if depth > standoff + 1.0:
            raise ValueError(
                f"a {standoff:g}mm standoff is too short for the {stock['length']:g}mm {size} insert: its pocket would "
                f"go through the floor. Make the standoff at least {stock['length']:g}mm, or use kind=\"self-tap\"."
            )
    else:
        # Into the floor a millimetre, like an insert's pocket, so the screw has more to bite.
        depth = standoff + 1.0
        # At least 5.2mm across, so a tall post is not a skinny pin that snaps.
        across = max(PILOT_HOLES[size] + 2 * insert_wall(size), 5.2)
        low, high = 1.5 * nominal, depth - 0.5
    fits = [n for n in STOCK_LENGTHS if low <= n - thick <= high]
    if not fits:
        raise ValueError(
            f"no stock {size} screw both holds and fits a {standoff:g}mm standoff with this board. "
            "Make the standoff taller."
        )
    screw = fits[-1]
    posts = None
    for x, y in b["holes"]:
        post = Pos(x, y, 0) * Cylinder(across / 2, standoff, align=_SEATED)
        posts = post if posts is None else posts + post
    body = body + corner * posts
    placed = HARDWARE.get()
    for x, y in b["holes"]:
        mouth = corner * Pos(x, y, standoff) * Rot(180, 0, 0)
        if kind == "insert":
            body = body - fasten(mouth, size, "insert")
        else:
            body = body - mouth * _pilot(size, depth)
        if placed is not None:
            head = "socket" if kind == "insert" else "tapping"
            placed.append((dict(kind="screw", size=size, length=float(screw), head=head, seat="clearance"), corner * Pos(x, y, standoff + thick) * Rot(180, 0, 0)))
    return body


def _pilot(size, depth):
    from .holes import hole

    return hole(size, depth, "self-tap")


def board_solid(spec):
    """The board as a flat slab with its holes and a block for each port, in its frame."""
    b = BOARDS[spec["size"]]
    length, width = b["size"]
    plate = Pos(length / 2, width / 2, 0) * extrude(RectangleRounded(length, width, b["corner"]) if b["corner"] else _rect(length, width), b["thick"])
    for x, y in b["holes"]:
        plate = plate - Pos(x, y, 0) * Cylinder(FASTENERS[b["screw"]]["clearance"] / 2 - 0.3, b["thick"], align=_SEATED)
    for _, kind, edge, along, high in b["ports"]:
        (x, y), _ = _edge(b, edge, along)
        w, h = (PORTS[kind] * 2)[:2]
        w, h = w - 3.0, h - 3.0
        deep = 6.0
        sideways = edge in ("left", "right")
        block = Box(deep if sideways else w, w if sideways else deep, h, align=_SEATED)
        inward = {"front": (0, deep / 2), "back": (0, -deep / 2), "left": (deep / 2, 0), "right": (-deep / 2, 0)}[edge]
        plate = plate + Pos(x + inward[0], y + inward[1], b["thick"] + high - h / 2) * block
    return plate


def _rect(length, width):
    from build123d import Rectangle

    return Rectangle(length, width)


def findings(shape, placed):
    """A board the part runs into, and a port that faces solid wall."""
    from .checks import WARN, Finding, inside
    from .holes import _once

    found = []
    for spec, frame in placed:
        if spec["kind"] != "board":
            continue
        b = BOARDS[spec["size"]]
        length, width = b["size"]
        slab = frame * Box(length, width, b["thick"], align=(Align.MIN, Align.MIN, Align.MIN))
        try:
            hit = inside(slab, shape) * slab.volume
        except Exception:  # a kernel refusal here must not hide the rest of the checks
            hit = 0.0
        if hit > 0.05:
            where = (frame * Pos(length / 2, width / 2, b["thick"])).position
            found.append(Finding(
                "board", WARN,
                f"The {b['name']} runs into the part: its {length:g} x {width:g}mm board needs that much room inside.",
                value=round(hit, 2), where=tuple(round(v, 2) for v in where),
                plain=f"The {b['name']} doesn't fit inside. It needs {length:g} x {width:g}mm of room.",
            ))
        for name, kind, edge, along, high in b["ports"]:
            (x, y), turn = _edge(b, edge, along)
            at = frame * Pos(x, y, b["thick"] + high) * turn
            w, h = (PORTS[kind] * 2)[:2]
            probe = at * Pos(0, 0, 0.5) * Box(w / 2, h / 2, 6.0, align=_SEATED)
            try:
                blocked = inside(probe, shape)
            except Exception:
                continue
            if blocked > 0.2:
                found.append(Finding(
                    "board", WARN,
                    f"The {b['name']}'s {name} port ({kind}) faces solid wall. Cut it with mount_board(ports=True) or port_cutout(), or accept this if it stays closed on purpose.",
                    value=round(blocked, 2), where=tuple(round(v, 2) for v in at.position),
                    plain=f"The {b['name']}'s {name} port is behind a solid wall, so nothing can plug in.",
                ))
    return _once(found, "boards")
