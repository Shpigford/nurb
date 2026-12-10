"""Lamps: a base that holds a bought socket, a shade around the bulb, and the bulb drawn.

A printed lamp never carries mains current. It holds a socket and cord set someone
bought UL listed or CE marked, by the threaded pipe every lamp socket screws onto, and it
keeps its plastic far enough from the bulb that the bulb cannot soften it.

So the numbers that decide a fit are the pipe's, and those are standards:

- 1/8 IPS, the US lamp pipe E26 and E12 sockets thread onto: NPS 1/8 (ASME B1.20.1),
  0.405 in (10.29 mm) across with 27 threads an inch, straight rather than tapered.
  Grand Brass's thread size chart, grandbrass.zendesk.com/hc/en-us/articles/203607534.
- M10x1, the European lamp nipple E27, E14, B22 and GU10 holders thread onto: ISO
  metric fine, 10 mm with a 1 mm pitch. CEF's M10 x 1mm E27 lampholder listing, 936858.
- 1/4-27, the stud on top of a lamp harp that a spider fitter sits on and the finial
  screws down: Grand Brass's chart again.

The bulb and the socket's body are drawn and never fitted. A bulb's name gives its
diameter (ANSI names count eighths of an inch, so A19 is 19/8 in; IEC names are mm, so
A60 is 60), and an A19 is at most 112.7 mm long (ANSI C79.1). The other lengths and the
socket bodies are allowances, drawn generously so the clearance check errs safe.

The shade ring a shade sits on is not standard: its shell runs from 33 to 41 mm across
depending on who made the socket. So a ring fitter's hole is always a measurement.
"""

import math

import numpy as np
from build123d import Align, Axis, Box, Cone, Cylinder, Location, Polyline, Pos, Rot, make_face, revolve

from .holes import HARDWARE

_SEATED = (Align.CENTER, Align.CENTER, Align.MIN)

# Across each pipe, mm. The hole is this plus a clearance, since a printed hole comes out small.
PIPES = {"1/8 IPS": 10.29, "M10x1": 10.0}
# The harp's 1/4-27 stud is 6.35 mm across; a spider fitter's hub slides over it.
HARP_STUD_HOLE = 6.8

# Each socket's pipe, and its body (across, tall) as drawn: an allowance, never a fit.
# `cap` is how deep the bulb's cap sits in it, so the glass starts that far below the top.
SOCKETS = {
    "E26": dict(pipe="1/8 IPS", body=(36.0, 58.0), cap=22.0),
    "E12": dict(pipe="1/8 IPS", body=(24.0, 45.0), cap=18.0),
    "E27": dict(pipe="M10x1", body=(40.0, 58.0), cap=22.0),
    "E14": dict(pipe="M10x1", body=(30.0, 45.0), cap=18.0),
    "B22": dict(pipe="M10x1", body=(36.0, 50.0), cap=16.0),
    "GU10": dict(pipe="M10x1", body=(36.0, 34.0), cap=14.0),
}

# Bulbs by name: the sockets each fits (the first is the one assumed), across, long, and
# the outline it is drawn with. Diameters come from the name; only the A19's length is
# a standard's maximum, the rest are allowances on the long side.
BULBS = {
    "A19": dict(caps=("E26",), dia=60.3, length=112.7, form="pear"),
    "A60": dict(caps=("E27", "B22"), dia=60.0, length=112.7, form="pear"),
    "G25": dict(caps=("E26",), dia=79.4, length=125.0, form="globe"),
    "G95": dict(caps=("E27",), dia=95.0, length=140.0, form="globe"),
    "B10": dict(caps=("E12",), dia=31.75, length=100.0, form="candle"),
    "C35": dict(caps=("E14",), dia=35.0, length=100.0, form="candle"),
    "MR16": dict(caps=("GU10",), dia=50.8, length=58.0, form="reflector"),
}

# Air between a bulb's glass and the plastic around it. No standard gives one: this is the
# shop practice QIDI's lamp shade guide gives for LED bulbs, which run 30 to 60°C at the
# glass. PLA softens from 55°C, so the gap matters more than the bulb's own temperature.
BULB_GAP = 20.0

# The puck lights a part can hold: across, thick, as the maker lists them.
PUCKS = {
    # Bambu Lab's EU store lists it D59 x H8 mm, with a 1.5 m cable.
    "bambu-lamp-kit": dict(name="Bambu Lab LED Lamp Kit 001", dia=59.0, thick=8.0),
}

SHADE_PATTERNS = ("plain", "ribs", "waves", "holes")
FITTERS = ("ring", "spider", "none")


def _bulb(bulb, socket=None):
    if bulb not in BULBS:
        raise ValueError(f"no bulb {bulb!r}. Pick one of {', '.join(BULBS)}: the shape and size printed on the box, like A19.")
    b = BULBS[bulb]
    if socket is None:
        socket = b["caps"][0]
    if socket not in SOCKETS:
        raise ValueError(f"no socket {socket!r}. Pick one of {', '.join(SOCKETS)}.")
    if socket not in b["caps"]:
        fits = [name for name, other in BULBS.items() if socket in other["caps"]]
        raise ValueError(f"an {bulb} bulb has a {' or '.join(b['caps'])} cap, not {socket}. An {socket} socket takes {', '.join(fits)}.")
    return b, socket


def lamp_socket(at, bulb="A19", socket=None, depth=20.0, clearance=0.4):
    """Cut the hole for a lamp socket's threaded pipe at `at`, and record the socket and bulb.

    `at` is where the socket stands on the part, its bulb pointing along `at`'s z:
    `Pos(0, 0, top)` for a base whose socket stands on its top face. The pipe goes down
    into the part `depth` mm, a hole `clearance` wider than the pipe, so a nut and washer
    clamp it from inside the base. `bulb` is the bulb's shape and size, like "A19", and
    `socket` its cap when the bulb takes more than one (an A60 is E27, or B22).

    The pipe is the socket's standard thread: 1/8 IPS for E26 and E12, M10x1 for E27,
    E14, B22 and GU10. The socket and a ghost of the bulb are drawn, the socket, pipe and
    bulb are listed in the hardware, and the part's checks warn when its plastic comes
    within 20 mm of the bulb. Returns the placed cutter to subtract.
    """
    _, socket = _bulb(bulb, socket)
    if depth <= 0:
        raise ValueError(f"depth must be positive, got {depth:g}")
    if not 0 <= clearance <= 2:
        raise ValueError(f"clearance is a gap from 0 to 2 mm, got {clearance:g}")
    if not isinstance(at, Location):
        at = Pos(*at)
    s = SOCKETS[socket]
    across = PIPES[s["pipe"]] + clearance
    placed = HARDWARE.get()
    if placed is not None:
        placed.append((dict(kind="lamp_socket", size=socket, pipe=s["pipe"], depth=float(depth)), at))
        placed.append((dict(kind="bulb", size=bulb, socket=socket), at * Pos(0, 0, s["body"][1] - s["cap"])))
    return at * Pos(0, 0, -depth) * Cylinder(across / 2, depth + 1.0, align=_SEATED)


def lamp_bulb(at, bulb="A19", socket=None):
    """Draw a bulb at `at` for a part that surrounds one, like a shade, and check its gap.

    `at` is the bottom of the bulb's cap, the bulb pointing along `at`'s z, and `socket`
    its cap when it takes more than one. Nothing is cut: the bulb is drawn as a ghost
    and the part's checks warn when its plastic comes within 20 mm of the glass. It is
    not listed in the hardware, since the base that holds the socket lists it.
    """
    _, socket = _bulb(bulb, socket)
    if not isinstance(at, Location):
        at = Pos(*at)
    placed = HARDWARE.get()
    if placed is not None:
        placed.append((dict(kind="bulb", size=bulb, socket=socket, listed=False), at))


def lamp_puck(at, kind="bambu-lamp-kit", slack=0.4, cable=6.0):
    """Cut a pocket for an LED puck light at `at`, and record the puck.

    `at` is the face the light shines from, the pocket going down from it, like
    `Pos(0, 0, top)`. The pocket is `slack` wider than the puck and as deep as it is
    thick, with a trench `cable` wide from its centre out along x, sunk under its floor,
    for the cable wherever on the puck the cable leaves. Low voltage, so no listed socket
    and no gap to keep. Returns the placed cutter to subtract.
    """
    if kind not in PUCKS:
        raise ValueError(f"no puck {kind!r}. Known: {', '.join(PUCKS)}. For another, cut its pocket from measured() sizes.")
    if not isinstance(at, Location):
        at = Pos(*at)
    p = PUCKS[kind]
    deep = p["thick"] + 0.2
    pocket = Pos(0, 0, -deep) * Cylinder((p["dia"] + slack) / 2, deep + 1.0, align=_SEATED)
    reach = p["dia"] * 2
    # Open 20 mm above the face, so it is a trench through any rim there rather than a
    # tunnel whose roof prints on air.
    channel = Pos(0, -cable / 2, -deep - cable * 0.6) * Box(reach, cable, deep + cable * 0.6 + 20.0, align=(Align.MIN, Align.MIN, Align.MIN))
    placed = HARDWARE.get()
    if placed is not None:
        placed.append((dict(kind="lamp_puck", size=kind), at * Pos(0, 0, -deep)))
    return at * (pocket + channel)


def shade_fitter(reach, kind="ring", hole=None, spokes=3, thick=3.0):
    """The hub a shade hangs on, on the bed at z=0: a ring round `hole` and spokes to `reach`.

    "ring" sits on a socket's shade ring, so `hole` is the ring's shell plus a little,
    always from measured(). "spider" sits on a harp's 1/4-27 stud, a 6.8 mm hole. The
X
    """
    if kind == "spider":
        hole = HARP_STUD_HOLE
    elif kind != "ring":
        raise ValueError(f'shade_fitter() has no kind {kind!r}. Pick "ring" or "spider".')
    elif hole is None:
        raise ValueError(
            'a ring fitter needs hole=: the shade ring\'s shell differs from socket to socket, so '
            'measure it, or read it off the socket\'s listing as a provisional measurement, and pass measured("shade_ring_hole").'
        )
    band = 6.0 if kind == "spider" else 5.0
    outer = hole / 2 + band
    if reach <= outer + 2:
        raise ValueError(f"the shade is too narrow for its fitter: {reach:g} mm from the middle, and the hub needs {outer + 2:g}")
    if not isinstance(spokes, int) or not 2 <= spokes <= 8:
        raise ValueError(f"spokes is a count from 2 to 8, got {spokes!r}")
    hub = Cylinder(outer, thick, align=_SEATED) - Cylinder(hole / 2, thick, align=_SEATED)
    width = 6.0
    for i in range(spokes):
        arm = Pos(0, -width / 2, 0) * Box(reach - outer + 0.5, width, thick, align=(Align.MIN, Align.MIN, Align.MIN))
        hub = hub + Rot(0, 0, i * 360 / spokes) * Pos(outer - 0.5, 0, 0) * arm
    return hub


def _frustum(r0, r1, height):
    """A cone standing on z=0, or a cylinder when its ends match, which a Cone refuses."""
    if abs(r0 - r1) < 1e-6:
        return Cylinder(r0, height, align=_SEATED)
    return Cone(r0, r1, height, align=_SEATED)


def lamp_shade(height, bottom, top, wall=1.6, pattern="plain", count=24, depth=2.0, twist=45.0,
               fitter="ring", hole=None, vase=False):
    """A revolved lamp shade standing on its `bottom` end, with a pattern and a fitter.

    `bottom` and `top` are the outside diameters at each end, mm, at the tips of any ribs.
    The wall is `wall` thick where it is thinnest. `pattern` is on the outside:

    - "plain": a smooth cone.
    - "ribs": `count` rounded ribs, their valleys `depth` under the diameter, straight up.
    - "waves": the same ribs turned `twist` degrees from bottom to top.
    - "holes": `count` columns of diamond holes through the wall, staggered row to row; a
      draft build leaves them out.

    Ribs, waves and holes come back as a Mesh, since a solid pays for every rib and hole.

    `fitter` is what it hangs on, on the bed so its spokes print flat: "ring" over a
    socket's shade ring (`hole` from measured()), "spider" on a harp's 1/4-27 stud, or
    "none". With `vase=True` the shade is a solid the slicer prints as one spiraling wall,
    for a sleeve over a puck light; it takes no fitter and no holes.
    """
    if pattern not in SHADE_PATTERNS:
        raise ValueError(f"lamp_shade() has no pattern {pattern!r}. Pick one of {', '.join(SHADE_PATTERNS)}.")
    if fitter not in FITTERS:
        raise ValueError(f"lamp_shade() has no fitter {fitter!r}. Pick one of {', '.join(FITTERS)}.")
    if vase and (fitter != "none" or pattern == "holes"):
        raise ValueError('a vase shade is one wall, so it takes fitter="none" and no holes')
    if min(height, bottom, top) <= 0 or wall <= 0:
        raise ValueError("height, bottom, top and wall must be positive")
    if not isinstance(count, int) or not 3 <= count <= 120:
        raise ValueError(f"count is a whole number from 3 to 120, got {count!r}")
    r0, r1 = bottom / 2, top / 2
    from .meshpart import Mesh

    if pattern in ("ribs", "waves"):
        shade = Mesh(_ribbed(height, r0, r1, wall, count, depth, twist if pattern == "waves" else 0.0, vase))
        if vase:
            from .printsettings import print_settings

            print_settings(vase=True)
            return shade
        return shade + shade_fitter(r0 - depth - wall / 2, fitter, hole) if fitter != "none" else shade
    outside = _frustum(r0, r1, height)
    if vase:
        from .printsettings import print_settings

        print_settings(vase=True)
        return outside
    inside = Pos(0, 0, -1) * _frustum(r0 - wall + (r0 - r1) / height, r1 - wall - (r0 - r1) / height, height + 2)
    shade = outside - inside
    if fitter != "none":
        shade = shade + shade_fitter(r0 - wall / 2, fitter, hole)
    if pattern == "holes":
        from .grip import DRAFT

        holes = None if DRAFT.get() else _perforations(height, r0, r1, wall, count, fitter != "none")
        shade = Mesh(shade) if holes is None else Mesh(shade) - Mesh(holes)
    return shade


def _ribbed(height, r0, r1, wall, count, depth, twist, solid):
    """A ribbed or twisted shade as closed triangles: the ribs outside, a smooth cone inside.

    As a lofted B-spline the same shade took 3s to build and 12s for the wall check to walk;
    as a grid of triangles it is milliseconds, the way grip textures are."""
    import trimesh

    steps = count * 8
    rows = 2 if twist == 0 else max(8, int(height / 4))
    a = np.linspace(0, 2 * math.pi, steps, endpoint=False)
    f = np.linspace(0, 1, rows)
    z = height * f
    r = r0 + (r1 - r0) * f
    # A rib is a raised cosine, so its flanks are smooth enough to print as one line. The
    # tips stand at the diameter asked for and the valleys sink `depth` under it, so a
    # ribbed sleeve still drops into a step cut for its size.
    rho = r[:, None] - depth * (0.5 - 0.5 * np.cos(count * a))[None, :]
    turn = a[None, :] + np.radians(twist) * f[:, None]
    outer = np.stack([rho * np.cos(turn), rho * np.sin(turn), np.repeat(z[:, None], steps, 1)], -1).reshape(-1, 3)
    ring = lambda k: k * steps + np.arange(steps)  # noqa: E731
    nxt = lambda idx: np.roll(idx, -1)  # noqa: E731
    faces = []
    for k in range(rows - 1):
        lo, hi = ring(k), ring(k + 1)
        faces += [np.stack([lo, nxt(lo), nxt(hi)], 1), np.stack([lo, nxt(hi), hi], 1)]
    if solid:
        n = len(outer)
        centres = np.array([[0, 0, 0], [0, 0, height]], dtype=float)
        verts = np.vstack([outer, centres])
        lo, hi = ring(0), ring(rows - 1)
        faces += [np.stack([np.full(steps, n), nxt(lo), lo], 1), np.stack([np.full(steps, n + 1), hi, nxt(hi)], 1)]
    else:
        # The inside turns with the ribs row by row, so each of its quads spans a sliver of
        # the twist; one quad from bottom to top would cut a chord through the wall.
        ri = (r - depth - wall)[:, None]
        inner = np.stack([ri * np.cos(turn), ri * np.sin(turn), np.repeat(z[:, None], steps, 1)], -1).reshape(-1, 3)
        n = len(outer)
        verts = np.vstack([outer, inner])
        for k in range(rows - 1):
            lo, hi = n + ring(k), n + ring(k + 1)
            faces += [np.stack([lo, nxt(hi), nxt(lo)], 1), np.stack([lo, hi, nxt(hi)], 1)]
        lo, hi, i0, i1 = ring(0), ring(rows - 1), n + ring(0), n + ring(rows - 1)
        faces += [
            np.stack([lo, i0, nxt(i0)], 1), np.stack([lo, nxt(i0), nxt(lo)], 1),  # the bottom rim, facing down
            np.stack([hi, nxt(hi), nxt(i1)], 1), np.stack([hi, nxt(i1), i1], 1),  # the top rim, facing up
        ]
    mesh = trimesh.Trimesh(vertices=verts, faces=np.vstack(faces), process=True)
    trimesh.repair.fix_normals(mesh)
    return mesh


def _perforations(height, r0, r1, wall, count, fitted):
    """Diamond holes in columns as one mesh, each row turned half a column, clear of the rim and the fitter.

    A B-rep pays for every hole meeting a cone: 126 holes took 21s to cut. As triangles
    they go in one manifold cut in well under a second, so a perforated shade is a Mesh."""
    import trimesh

    across = min(10.0, 2 * math.pi * min(r0, r1) / count * 0.5)
    pitch = across * 2.0
    low = (12.0 if fitted else 8.0) + across / 2
    cutters = []
    j = 0
    while (z := low + j * pitch) <= height - 8.0 - across / 2:
        r = r0 + (r1 - r0) * z / height
        for i in range(count):
            a = math.radians((i + 0.5 * (j % 2)) * 360 / count)
            # A diamond, taller than wide, so its roof rises steeper than 45° and needs no support.
            hole = trimesh.creation.cylinder(radius=across / 2, height=wall + 8.0, sections=4)
            hole.apply_transform(trimesh.transformations.rotation_matrix(math.pi / 2, (0, 1, 0)))
            hole.vertices[:, 2] *= 1.4
            hole.apply_translation((r - wall / 2, 0, z))
            hole.apply_transform(trimesh.transformations.rotation_matrix(a, (0, 0, 1)))
            cutters.append(hole)
        j += 1
    return trimesh.util.concatenate(cutters) if cutters else None


def bulb_profile(bulb, socket=None):
    """The bulb's outline in its (radius, height) half plane, from the bottom of its cap up.

    A cap and neck, then the glass: a sphere for a pear or a globe, met by a straight
    flank; a cylinder with a long round tip for a candle; a cone with a flat face for a
    reflector. Drawn to the bulb's named diameter and length, never fitted to."""
    b = BULBS[bulb]
    socket = socket or b["caps"][0]
    cap = SOCKETS[socket]
    R, L = b["dia"] / 2, b["length"]
    neck_r = {"E26": 13.0, "E27": 13.5, "E12": 6.0, "E14": 7.0, "B22": 11.0, "GU10": 10.0}[socket]
    neck = cap["cap"] + 2.0
    foot = [(0.0, 0.0), (neck_r, 0.0), (neck_r, neck)]
    if b["form"] == "reflector":
        return [*foot, (R, L - 4.0), (R, L), (0.0, L)]
    if b["form"] == "candle":
        tip = L - 1.6 * R
        arc = [(R * math.cos(t), tip + 1.6 * R * math.sin(t)) for t in np.linspace(0, math.pi / 2, 12)]
        return [*foot, (R, neck + 6.0), *arc[:-1], (0.0, L)]
    centre = L - R
    # A pear's flank meets its sphere well below the middle, a globe's nearer the bottom.
    t0 = math.radians(-50 if b["form"] == "pear" else -60)
    arc = [(R * math.cos(t), centre + R * math.sin(t)) for t in np.linspace(t0, math.pi / 2, 16)]
    return [*foot, *arc[:-1], (0.0, L)]


def bulb_solid(spec):
    """The bulb revolved from its outline, in its frame. The outline stands a hair off the
    axis, since a face with an edge on the axis revolves into an invalid solid."""
    outline = Polyline(*[(max(x, 0.01), 0, z) for x, z in bulb_profile(spec["size"], spec.get("socket"))], close=True)
    return revolve(make_face(outline), axis=Axis.Z)


def socket_solid(spec):
    """The socket's body standing on the part and its pipe going into it, in its frame."""
    s = SOCKETS[spec["size"]]
    across, tall = s["body"]
    pipe = PIPES[spec["pipe"]]
    body = Cylinder(across / 2, tall, align=_SEATED)
    return body + Pos(0, 0, -spec["depth"]) * Cylinder(pipe / 2, spec["depth"], align=_SEATED)


def puck_solid(spec):
    p = PUCKS[spec["size"]]
    return Cylinder(p["dia"] / 2, p["thick"], align=_SEATED)


def lamp_name(spec):
    """What a socket, bulb or puck is called in a hardware list."""
    if spec["kind"] == "lamp_socket":
        return f"{spec['size']} lamp socket and cord set, on {spec['pipe']} pipe"
    if spec["kind"] == "lamp_puck":
        return PUCKS[spec["size"]]["name"]
    return f"{spec['size']} LED bulb"


def lamp_note(kind):
    """The line under a lamp row: what makes it safe."""
    if kind == "lamp_socket":
        return "Buy it pre-wired, UL listed or CE marked. The print only holds it: a nut and washer clamp the pipe inside"
    if kind == "bulb":
        return f"LED only, never incandescent or halogen. Keep it {BULB_GAP:g} mm from the plastic; PLA softens at 55°C, PETG is safer"
    return None


def _distance(points, outline):
    """Each (radius, height) point's distance to the outline's region; zero inside it."""
    poly = np.asarray(outline, dtype=float)
    a, b = poly, np.roll(poly, -1, axis=0)
    ab = b - a
    ap = points[:, None, :] - a[None, :, :]
    t = np.clip((ap * ab).sum(-1) / np.maximum((ab * ab).sum(-1), 1e-12), 0, 1)
    near = a[None] + t[..., None] * ab[None]
    dist = np.linalg.norm(points[:, None, :] - near, axis=-1).min(axis=1)
    # Inside by crossing count, along +radius.
    x, y = points[:, 0:1], points[:, 1:2]
    crosses = ((a[:, 1] > y) != (b[:, 1] > y)) & (x < a[:, 0] + (y - a[:, 1]) * ab[:, 0] / np.where(ab[:, 1] == 0, 1e-12, ab[:, 1]))
    inside = crosses.sum(axis=1) % 2 == 1
    return np.where(inside, 0.0, dist)


def bulb_findings(shape, placed):
    """Each bulb with plastic of this part closer than BULB_GAP to its glass."""
    from .checks import WARN, Finding

    bulbs = [(spec, at) for spec, at in placed if spec["kind"] == "bulb"]
    if not bulbs:
        return []
    verts = _vertices(shape)
    if verts is None or not len(verts):
        return []
    found = []
    for spec, at in bulbs:
        inverse = at.inverse()
        local = _apply(inverse, verts)
        socket = spec.get("socket") or BULBS[spec["size"]]["caps"][0]
        glass_from = SOCKETS[socket]["cap"]
        # Only the glass is hot; plastic level with the cap is the socket's business.
        keep = local[:, 2] >= glass_from - 1.0
        if not keep.any():
            continue
        pts = np.column_stack([np.hypot(local[keep, 0], local[keep, 1]), local[keep, 2]])
        dist = _distance(pts, bulb_profile(spec["size"], socket))
        i = int(np.argmin(dist))
        if dist[i] >= BULB_GAP:
            continue
        where = (at * Pos(*local[keep][i])).position
        found.append(Finding(
            "bulb_clearance", WARN,
            f"Plastic comes {dist[i]:.0f}mm from the {spec['size']} bulb's glass, under the {BULB_GAP:g}mm an LED bulb needs. PLA softens from 55°C. Widen the shade or move the bulb.",
            where=tuple(round(v, 2) for v in where),
            plain=f"This part comes within {dist[i]:.0f}mm of the bulb. Keep it {BULB_GAP:g}mm away so the heat cannot soften it.",
        ))
    return found


def _vertices(shape):
    """Points over the part's surface no more than 4 mm apart, so a tall flat wall whose
    triangles run its whole height is still measured partway up."""
    import trimesh

    from .builder import to_mesh
    from .meshpart import Mesh

    mesh = shape.trimesh if isinstance(shape, Mesh) else to_mesh(shape, 0.5)
    verts, _ = trimesh.remesh.subdivide_to_size(mesh.vertices, mesh.faces, max_edge=4.0, max_iter=12)
    return np.asarray(verts, dtype=float)


def _apply(location, points):
    """`points` moved by `location`."""
    m = location.wrapped.Transformation()
    rot = np.array([[m.Value(r, c) for c in (1, 2, 3)] for r in (1, 2, 3)])
    move = np.array([m.Value(r, 4) for r in (1, 2, 3)])
    return points @ rot.T + move
